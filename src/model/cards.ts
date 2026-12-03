import type { HearthConfig } from "./config";
import type { HassEntity, HassLike } from "./types";
import { attrNum, attrStr, live, lost } from "./read";
import { FEAT, INPUTS, can, favoriteOn, favoritesFor, groupOf, mediaTitle, roomIds, sonosOf } from "./music";

export type CardKind = "music" | "tv" | "idle";

export interface CardRoom {
  name: string;
  ids: string[];
  live: string[];
  offline: boolean;
  asked: boolean;
  lost?: true;
  volume: number | null;
  moving?: boolean;
  muted?: true;
}

export interface MCard {
  key: string;
  kind: CardKind;
  lead: string;
  ids: string[];
  rooms: CardRoom[];
  title: string;
  artist: string;
  playing: boolean;
  next: boolean;
  prev: boolean;
  cover: string | null;
  on: string | null;
  volume: number | null;
  pp?: false;
  muted?: true;
  col: 0 | 1;
}

export function houseOrder(cfg: HearthConfig): string[] {
  const F = ["upstairs", "main", "basement"];
  const names = [...new Set(cfg.entities.players.map((p) => p.name))];
  const at = (n: string) => cfg.speaker_places.find((p) => p.name === n);
  return names
    .map((n, i) => ({ n, i, p: at(n) }))
    .sort((a, b) => (a.p && b.p ? F.indexOf(a.p.floor) - F.indexOf(b.p.floor) || a.p.row - b.p.row || a.p.col - b.p.col : a.p ? -1 : b.p ? 1 : a.i - b.i))
    .map((x) => x.n);
}

export function musicCards(hass: HassLike, cfg: HearthConfig, now: Date, asked: string[] = []): MCard[] {
  const order = houseOrder(cfg);
  const states = hass.states;
  const leaderOf = (id: string) => groupOf(states, id)[0] ?? id;
  const roomOfId = (id: string) => cfg.entities.players.find((p) => p.entity === id)?.name;
  const byLead = new Map<string, string[]>();
  for (const name of order) {
    const on = roomIds(cfg, name).filter((id) => live(hass, id));
    let lead = on.length ? leaderOf(on[0]!) : `room:${name}`;
    for (const id of on) {
      const l = leaderOf(id);
      if (groupOf(states, l).some((m) => roomOfId(m) !== name && roomOfId(m) !== undefined)) {
        lead = l;
        break;
      }
    }
    byLead.set(lead, [...(byLead.get(lead) ?? []), name]);
  }
  const fresh = (e: HassEntity) => now.getTime() - Date.parse(e.last_changed) < cfg.paused_hours * 3600_000;
  const favs = favoritesFor(hass, cfg, cfg.play_room);
  const cards: MCard[] = [];
  for (const [leadKey, names] of byLead) {
    const rooms: CardRoom[] = names.map((name) => {
      const ids = roomIds(cfg, name);
      const on = ids.filter((id) => live(hass, id));
      const offline = ids.some((id) => !live(hass, id) && !lost(hass, id));
      const gone = ids.some((id) => lost(hass, id)) ? { lost: true as const } : {};
      const vol = on.length && (sonosOf(hass, cfg, on[0]!) || can(hass, on[0]!, FEAT.VOLUME_SET)) ? attrNum(live(hass, on[0]!), "volume_level") : null;
      const hush = on.length && live(hass, on[0]!)?.attributes["is_volume_muted"] === true ? { muted: true as const } : {};
      return { name, ids, live: on, offline, asked: offline && asked.includes(name), volume: vol, ...gone, ...hush };
    });
    const ids = rooms.flatMap((r) => r.live);
    const le = leadKey.startsWith("room:") ? undefined : (live(hass, leadKey) ?? live(hass, ids[0] ?? ""));
    const lead = le?.entity_id ?? ids[0] ?? rooms[0]!.ids[0] ?? "";
    const active = !!le && (le.state === "playing" || (le.state === "paused" && fresh(le)));
    const sonos = !lead || sonosOf(hass, cfg, lead);
    const input = sonos && INPUTS.has(attrStr(le, "source") ?? "");
    const kind: CardKind = !active ? "idle" : input ? "tv" : "music";
    const title = kind === "music" ? (attrStr(le, "media_title") ?? mediaTitle(le!, sonos)) : kind === "tv" ? "TV" : "";
    const has = (bit: number) => sonos || can(hass, lead, bit);
    const pp = sonos || kind !== "music" || has(le?.state === "playing" ? FEAT.PAUSE : FEAT.PLAY);
    const a = kind === "music" ? attrStr(le, "media_artist") : null;
    const vols = rooms.map((r) => r.volume).filter((v): v is number => v !== null);
    cards.push({
      key: names[0]!,
      kind,
      lead,
      ids,
      rooms,
      title,
      artist: a && a !== title ? a : "",
      playing: kind !== "idle" && le?.state === "playing",
      next: kind === "music" && has(FEAT.NEXT) && !(attrStr(le, "media_channel") && attrNum(le, "media_duration") === null),
      prev: kind === "music" && !attrStr(le, "media_channel") && has(FEAT.PREVIOUS),
      cover: kind === "music" ? (attrStr(le, "entity_picture") ?? null) : null,
      on: kind === "music" && sonos ? (favs.find((f) => favoriteOn(le, f)) ?? null) : null,
      volume: vols.length ? vols.reduce((x, y) => x + y, 0) / vols.length : null,
      col: 0,
      ...(pp ? {} : { pp: false as const }),
      ...(rooms.some((r) => r.live.length) && rooms.every((r) => !r.live.length || r.muted) ? { muted: true as const } : {}),
    });
  }
  return cards;
}

export interface CardMemory {
  rank: Record<string, number>;
  col: Record<string, 0 | 1>;
  key?: Record<string, string>;
}

export interface CardMove {
  room: string;
  to: string | null;
}

export function applyMoves(cards: MCard[], moves: CardMove[], order: string[]): MCard[] {
  let out = cards.map((c) => ({ ...c, rooms: [...c.rooms] }));
  const at = (room: string) => out.find((c) => c.rooms.some((r) => r.name === room));
  const rank = (n: string) => order.indexOf(n);
  for (const m of moves) {
    const from = at(m.room);
    const to = m.to === null ? null : at(m.to);
    if (!from || to === from || to === undefined) continue;
    const room = { ...from.rooms.find((r) => r.name === m.room)!, moving: true };
    from.rooms = from.rooms.filter((r) => r.name !== m.room);
    from.ids = from.ids.filter((id) => !room.ids.includes(id));
    if (room.ids.includes(from.lead)) from.lead = from.ids[0] ?? from.lead;
    if (to) {
      to.rooms = [...to.rooms, room].sort((a, b) => rank(a.name) - rank(b.name));
      to.ids = [...to.ids, ...room.live];
    } else {
      out.push({ key: room.name, kind: "idle", lead: room.live[0] ?? room.ids[0] ?? "", ids: [...room.live], rooms: [room], title: "", artist: "", playing: false, next: false, prev: false, cover: null, on: null, volume: room.volume, col: 0 });
    }
    out = out.filter((c) => c.rooms.length);
  }
  for (const c of out) {
    const vols = c.rooms.map((r) => r.volume).filter((v): v is number => v !== null);
    c.volume = vols.length ? vols.reduce((x, y) => x + y, 0) / vols.length : null;
    c.key = c.rooms[0]!.name;
  }
  return out;
}

export function placeBack(mem: CardMemory, was: CardMemory, rooms: string[]): CardMemory {
  const key = { ...(mem.key ?? {}) };
  const rank = { ...mem.rank };
  const col = { ...mem.col };
  const stayed = (n: string) => !rooms.includes(n) && mem.rank[n] !== undefined && was.key?.[n] !== undefined && mem.key?.[n] === was.key[n];
  const known = Object.keys(mem.rank);
  if (was.key && known.length === Object.keys(was.rank).length && known.every((n) => rooms.includes(n) || stayed(n))) {
    return { rank: { ...was.rank }, col: { ...was.col }, key: { ...was.key } };
  }
  const then = Object.keys(was.rank).sort((a, b) => was.rank[a]! - was.rank[b]!);
  const back = rooms.filter((r) => was.rank[r] !== undefined).sort((a, b) => was.rank[a]! - was.rank[b]!);
  const end = Math.max(-1, ...Object.values(mem.rank)) + 1;
  back.forEach((r, k) => {
    if (was.key?.[r] !== undefined) key[r] = was.key[r]!;
    if (was.col[r] !== undefined) col[r] = was.col[r]!;
    const mate = then.find((n) => stayed(n) && was.key![n] === was.key?.[r]);
    if (mate !== undefined) {
      rank[r] = mem.rank[mate]!;
      return;
    }
    const after = then.find((n) => was.rank[n]! > was.rank[r]! && stayed(n));
    rank[r] = (after !== undefined ? mem.rank[after]! - 0.5 : end) + k / 1000;
  });
  return { rank, col, key };
}

export function level(cards: MCard[], keep: string | null): MCard[] {
  const out = cards.map((c) => ({ ...c }));
  for (let guard = 0; guard < 6; guard++) {
    const h: [number, number] = [0, 0];
    out.forEach((c) => (h[c.col] += cardWeight(c) + 8));
    const t: 0 | 1 = h[0] >= h[1] ? 0 : 1;
    const col = out.filter((c) => c.col === t);
    const last = col[col.length - 1];
    if (!last || col.length < 2 || last.key === keep || h[1 - t]! + cardWeight(last) + 8 >= h[t]) break;
    last.col = (1 - t) as 0 | 1;
    out.splice(out.indexOf(last), 1);
    out.push(last);
  }
  return out;
}

export function fill(cards: MCard[], keep: string | null): MCard[] {
  if (cards.length < 2 || !cards.every((c) => c.col === cards[0]!.col)) return cards;
  const from = cards[0]!.col;
  const w = (c: MCard) => cardWeight(c) + 8;
  let tall = cards.reduce((s, c) => s + w(c), 0);
  let short = 0;
  const go = new Set<MCard>();
  for (const c of [...cards].reverse()) {
    if (c.key === keep) continue;
    if (go.size && short + w(c) >= tall - w(c)) break;
    if (go.size + 1 >= cards.length) break;
    go.add(c);
    tall -= w(c);
    short += w(c);
  }
  const to = (1 - from) as 0 | 1;
  return [...cards.filter((c) => !go.has(c)), ...cards.filter((c) => go.has(c)).map((c) => ({ ...c, col: to }))];
}

export function cardWeight(c: MCard): number {
  const n = c.rooms.length;
  return (c.kind === "idle" ? 0 : 45) + (n > 1 ? 37 : 0) + 41 * n + 16;
}

export function arrange(cards: MCard[], mem: CardMemory | null, order: string[], opts: { level?: string | null; fill?: string | null } = {}): { cards: MCard[]; mem: CardMemory } {
  const KIND: Record<CardKind, number> = { music: 0, tv: 1, idle: 2 };
  const keyOf = new Map<MCard, { key: string; from: string | null }>();
  const claimed = new Set<string>();
  if (mem?.key) {
    const bySize = cards.map((c, i) => ({ c, i })).sort((a, b) => b.c.rooms.length - a.c.rooms.length || a.i - b.i);
    for (const { c } of bySize) {
      const n = new Map<string, number>();
      for (const r of c.rooms) {
        if (r.moving) continue;
        const k = mem.key[r.name];
        if (k !== undefined && !claimed.has(k)) n.set(k, (n.get(k) ?? 0) + 1);
      }
      let best: string | null = null;
      for (const [k, m] of n) if (best === null || m > n.get(best)!) best = k;
      if (best === null) continue;
      claimed.add(best);
      keyOf.set(c, { key: best, from: c.rooms.find((r) => mem.key![r.name] === best)!.name });
    }
  }
  for (const c of cards) {
    if (keyOf.has(c)) continue;
    let k = c.key;
    while (claimed.has(k)) k += "+";
    claimed.add(k);
    keyOf.set(c, { key: k, from: null });
  }
  const known = (c: MCard) => {
    const from = keyOf.get(c)!.from;
    if (mem?.key) return from !== null ? (mem.rank[from] ?? Infinity) : Infinity;
    const r = c.rooms.map((x) => mem?.rank[x.name]).filter((x): x is number => x !== undefined);
    return r.length ? Math.min(...r) : Infinity;
  };
  const first = (a: MCard, b: MCard) =>
    KIND[a.kind] - KIND[b.kind] || b.rooms.length - a.rooms.length || order.indexOf(a.key) - order.indexOf(b.key);
  const list = [...cards].sort((a, b) => known(a) - known(b) || first(a, b));
  const h: [number, number] = [0, 0];
  let out = list.map((c) => {
    const from = keyOf.get(c)!.from;
    const seen = [...c.rooms].map((r) => r.name).sort((a, b) => (mem?.rank[a] ?? Infinity) - (mem?.rank[b] ?? Infinity));
    const was = mem?.key ? (from !== null ? mem.col[from] : undefined) : seen.map((n) => mem?.col[n]).find((x) => x !== undefined);
    const col: 0 | 1 = was ?? (h[1] < h[0] ? 1 : 0);
    h[col] += cardWeight(c) + 8;
    return { ...c, key: keyOf.get(c)!.key, col };
  });
  if (opts.level !== undefined) out = level(out, opts.level);
  if (opts.fill !== undefined) out = fill(out, opts.fill);
  const next: CardMemory = { rank: {}, col: {}, key: {} };
  out.forEach((c, i) => c.rooms.forEach((r) => ((next.rank[r.name] = i), (next.col[r.name] = c.col), (next.key![r.name] = c.key))));
  return { cards: out, mem: next };
}

export function groupVolume(c: MCard, level: number): Array<{ ids: string[]; level: number }> {
  const d = level - (c.volume ?? 0);
  return c.rooms
    .filter((r) => r.live.length && r.volume !== null)
    .map((r) => ({ ids: r.live, was: r.volume!, level: Math.max(0, Math.min(1, Math.round((r.volume! + d) * 100) / 100)) }))
    .filter((x) => Math.abs(x.level - x.was) >= 0.005)
    .map(({ ids, level }) => ({ ids, level }));
}

export function favCols(width: number): number {
  return Math.max(3, Math.floor((width - 12 + 5) / 105));
}

export function stripCells(count: number, rows: number, cols: number): { shown: number; dots: boolean } {
  if (rows <= 0 || count <= 0) return { shown: 0, dots: false };
  const n = rows * cols;
  return count <= n ? { shown: count, dots: false } : { shown: n - 1, dots: true };
}
