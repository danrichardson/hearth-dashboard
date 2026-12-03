import type { FavItem } from "./favs";
import type { HassEntity, HassLike } from "./types";
import { mediaKey } from "./music";

export const MA = "music_assistant";
export type MaKind = "artist" | "album" | "playlist" | "track";
export const KINDS: MaKind[] = ["artist", "album", "playlist", "track"];
export const KIND_NAME: Record<MaKind, string> = { artist: "Artists", album: "Albums", playlist: "Playlists", track: "Songs" };
const KEY: Record<MaKind, string> = { artist: "artists", album: "albums", playlist: "playlists", track: "tracks" };

export const RECENT_KEY = "hearth_recent";
export const RECENT_MAX = 12;

export function maEntry(h: HassLike): string | null {
  for (const e of Object.values(h.entities ?? {})) {
    if (e?.platform !== MA || !e.device_id) continue;
    const ce = h.devices?.[e.device_id]?.config_entries?.[0];
    if (ce) return ce;
  }
  return null;
}

export function maPlayer(h: HassLike, lead: string): string | null {
  const own = h.entities?.[lead];
  if (own?.platform === MA) return lead;
  const ids = new Set((h.devices?.[own?.device_id ?? ""]?.identifiers ?? []).map((i) => i[1]));
  const name = h.states[lead]?.attributes["friendly_name"];
  let byName: string | null = null;
  for (const [id, e] of Object.entries(h.entities ?? {})) {
    if (e?.platform !== MA || !id.startsWith("media_player.")) continue;
    const d = h.devices?.[e.device_id ?? ""];
    if (ids.size && d?.identifiers?.some((i) => i[0] === MA && ids.has(i[1]))) return id;
    if (!byName && typeof name === "string" && h.states[id]?.attributes["friendly_name"] === name) byName = id;
  }
  return byName;
}

interface Hit {
  uri?: string;
  name?: string;
  version?: string;
  image?: string | null;
  artists?: Array<{ name?: string }>;
}

export function maDriving(h: HassLike, lead: string): string | null {
  if (h.states[lead]?.attributes["media_playlist"] !== "Music Assistant") return null;
  return maPlayer(h, lead);
}

export function small(url: string | null | undefined): string | undefined {
  if (!url) return undefined;
  if (url.includes("mzstatic.com")) return url.replace(/\/\d+x\d+[a-zA-Z]*(\.[A-Za-z0-9-]+)*\.(jpg|png|webp)/, "/160x160bb.jpg");
  if (url.includes("/imageproxy/")) return url.replace(/([?&])size=\d+/, "$1size=160");
  return url;
}

export function cellsOf(kind: MaKind, hits: Hit[] | undefined): FavItem[] {
  const all = (hits ?? []).filter((x) => x?.uri && x.name);
  const mine = (x: Hit) => x.uri!.startsWith("library://");
  const seen = new Set<string>();
  const out: FavItem[] = [];
  for (const x of [...all.filter(mine), ...all.filter((y) => !mine(y))]) {
    const by = kind === "artist" || kind === "playlist" ? "" : (x.artists ?? []).map((a) => a.name).filter(Boolean).join(", ");
    const k = [x.name!.toLowerCase(), by.toLowerCase(), (x.version ?? "").toLowerCase()].join("|");
    if (seen.has(k)) continue;
    seen.add(k);
    const thumb = small(x.image);
    out.push({ name: x.name!, id: x.uri!, kind: null, ma: { type: kind, by }, ...(thumb ? { thumb } : {}) });
  }
  return out;
}

export function found(resp: unknown): Array<{ kind: MaKind; items: FavItem[] }> {
  const r = (resp && typeof resp === "object" ? resp : {}) as Record<string, Hit[] | undefined>;
  return KINDS.map((kind) => ({ kind, items: cellsOf(kind, Array.isArray(r[KEY[kind]]) ? r[KEY[kind]] : []) })).filter((x) => x.items.length);
}

export function allot(need: number[], height: number, cell: number, head: number, gap: number): number[] {
  const got = need.map(() => 0);
  const used = (g: number[]) => g.reduce((a, n) => a + (n ? head + gap + n * (cell + gap) : 0), 0) - (g.some((n) => n) ? gap : 0);
  for (let i = 0; i < need.length; i++) {
    if (!need[i]) continue;
    got[i] = 1;
    if (used(got) > height) {
      got[i] = 0;
      return got;
    }
  }
  for (let more = true; more; ) {
    more = false;
    for (let i = 0; i < need.length; i++) {
      if (!got[i] || got[i]! >= need[i]!) continue;
      got[i]!++;
      if (used(got) > height) {
        got[i]!--;
        return got;
      }
      more = true;
    }
  }
  return got;
}

export function byLine(item: FavItem): string {
  return item.ma?.by ?? "";
}

export interface Saved {
  name: string;
  uri: string;
  type: MaKind;
  by: string;
  thumb?: string;
  from?: { uri: string; type: MaKind };
}

export function toSaved(item: FavItem): Saved | null {
  if (!item.ma || !item.id) return null;
  return { name: item.name, uri: item.id, type: item.ma.type, by: item.ma.by, ...(item.thumb ? { thumb: item.thumb } : {}), ...(item.ma.from ? { from: item.ma.from } : {}) };
}

export function savedItems(v: unknown): FavItem[] {
  if (!Array.isArray(v)) return [];
  const out: FavItem[] = [];
  for (const x of v as Array<Partial<Saved> | null>) {
    if (!x || typeof x.name !== "string" || typeof x.uri !== "string" || !KINDS.includes(x.type as MaKind)) continue;
    const f = x.from && typeof x.from.uri === "string" && KINDS.includes(x.from.type) ? { from: { uri: x.from.uri, type: x.from.type } } : {};
    out.push({ name: x.name, id: x.uri, kind: null, ma: { type: x.type as MaKind, by: typeof x.by === "string" ? x.by : "", ...f }, ...(typeof x.thumb === "string" ? { thumb: x.thumb } : {}) });
  }
  return out.slice(0, RECENT_MAX);
}

export function remember(list: FavItem[], item: FavItem): FavItem[] {
  if (!item.ma || !item.id) return list;
  return [item, ...list.filter((x) => x.id !== item.id)].slice(0, RECENT_MAX);
}

export function stripWith(favs: FavItem[], recent: FavItem[], cols: number, search: boolean): FavItem[] {
  if (!search) return favs;
  const SEARCH: FavItem = { name: "Search", id: null, kind: null, cell: "search" };
  const PAD: FavItem = { name: "", id: null, kind: null, cell: "pad" };
  const first = cols > 1 ? recent.slice(0, cols - 1) : [];
  const pads = first.length && favs.length ? cols - 1 - first.length : 0;
  return [SEARCH, ...first, ...Array.from({ length: Math.max(0, pads) }, () => PAD), ...favs];
}

export function maStep(player: string, target: string, item: FavItem, e: HassEntity | undefined) {
  const before = e?.state === "playing" ? mediaKey(e) : null;
  return {
    domain: MA,
    service: "play_media" as const,
    data: item.ma!.from
      ? { entity_id: player, media_id: item.ma!.from.uri, media_type: item.ma!.from.type, enqueue: "replace", radio_mode: false, start_item: item.id }
      : { entity_id: player, media_id: item.id, media_type: item.ma!.type, enqueue: "replace", radio_mode: false },
    done: (s: HassLike["states"]) => s[target]?.state === "playing" && (before === null || mediaKey(s[target]) !== before),
  };
}
export interface Who {
  name: string;
  type: MaKind;
  uri: string;
  by: string;
}
export interface Past {
  q: string;
  who?: Who;
  kind?: MaKind;
}
export const SEARCHES_KEY = "hearth_searches";

export function pastLabel(p: Past): string {
  return [p.who?.name ?? "", p.kind ? KIND_NAME[p.kind] : "", p.q.trim()].filter(Boolean).join(", ");
}

export function rememberPast(list: Past[], p: Past): Past[] {
  const l = pastLabel(p);
  if (!l) return list;
  const keep: Past = { q: p.q.trim(), ...(p.who ? { who: p.who } : {}), ...(p.kind ? { kind: p.kind } : {}) };
  return [keep, ...list.filter((x) => pastLabel(x) !== l)].slice(0, RECENT_MAX);
}

export function pastItems(v: unknown): Past[] {
  if (!Array.isArray(v)) return [];
  const out: Past[] = [];
  for (const x of v as Array<Partial<Past> | null>) {
    if (!x || typeof x.q !== "string") continue;
    const w = x.who;
    const who = w && typeof w.name === "string" && typeof w.uri === "string" && KINDS.includes(w.type) ? { name: w.name, type: w.type, uri: w.uri, by: typeof w.by === "string" ? w.by : "" } : undefined;
    const kind = x.kind && KINDS.includes(x.kind) ? x.kind : undefined;
    const p: Past = { q: x.q, ...(who ? { who } : {}), ...(kind ? { kind } : {}) };
    if (pastLabel(p)) out.push(p);
  }
  return out.slice(0, RECENT_MAX);
}

export function whoOf(item: FavItem): Who | null {
  const t = item.ma?.type;
  if (!item.id || !t || t === "track" || item.ma?.from) return null;
  return { name: item.name, type: t, uri: item.id, by: item.ma!.by };
}

export function splitTitle(title: string, by: string): { name: string; by: string } {
  if (by && title.toLowerCase().startsWith(`${by.toLowerCase()} - `)) return { name: title.slice(by.length + 3), by };
  const i = title.indexOf(" - ");
  return i > 0 ? { name: title.slice(i + 3), by: title.slice(0, i) } : { name: title, by };
}

export interface Child {
  title?: string;
  media_content_id?: string;
  thumbnail?: string | null;
}
export type Rows = Array<{ kind: MaKind; items: FavItem[] }>;

export function artistRows(who: Who, lib: Child[] | null, resp: unknown): Rows {
  const by = who.name.toLowerCase();
  const theirs = (x: FavItem) => (x.ma?.by ?? "").toLowerCase().split(", ").includes(by);
  const s = found(resp);
  const get = (k: MaKind) => s.find((r) => r.kind === k)?.items ?? [];
  const seen = new Set<string>();
  const albums: FavItem[] = [];
  for (const c of lib ?? []) {
    if (!c.media_content_id || !c.title) continue;
    const t = splitTitle(c.title, who.name);
    const thumb = small(c.thumbnail);
    seen.add(t.name.toLowerCase());
    albums.push({ name: t.name, id: c.media_content_id, kind: null, ma: { type: "album", by: who.name }, ...(thumb ? { thumb } : {}) });
  }
  for (const a of get("album").filter(theirs)) {
    if (seen.has(a.name.toLowerCase())) continue;
    seen.add(a.name.toLowerCase());
    albums.push(a);
  }
  const rows: Rows = [
    { kind: "album", items: albums },
    { kind: "playlist", items: get("playlist").filter((p) => p.name.toLowerCase().includes(by)) },
    { kind: "track", items: get("track").filter(theirs) },
  ];
  return rows.filter((r) => r.items.length);
}

export function songRows(who: Who, children: Child[] | null): Rows {
  const items: FavItem[] = [];
  for (const c of children ?? []) {
    if (!c.media_content_id || !c.title) continue;
    const t = splitTitle(c.title, who.type === "album" ? who.by : "");
    const thumb = small(c.thumbnail);
    items.push({ name: t.name, id: c.media_content_id, kind: null, ma: { type: "track", by: t.by, from: { uri: who.uri, type: who.type } }, ...(thumb ? { thumb } : {}) });
  }
  return items.length ? [{ kind: "track", items }] : [];
}

export function narrowRows(rows: Rows, kind: MaKind | null, q: string): Rows {
  const w = q.trim().toLowerCase();
  return rows
    .filter((r) => !kind || r.kind === kind)
    .map((r) => ({ kind: r.kind, items: w ? r.items.filter((x) => x.name.toLowerCase().includes(w) || (x.ma?.by ?? "").toLowerCase().includes(w)) : r.items }))
    .filter((r) => r.items.length);
}
export const LIB_PAGE = 500;
export const LETTERS = "#ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

export function isSingle(x: { name?: string; version?: string }): boolean {
  return /^(single|ep)$/i.test((x.version ?? "").trim()) || / - (single|ep)$/i.test(x.name ?? "");
}

export function libCells(kind: MaKind, hits: Hit[] | undefined): FavItem[] {
  return cellsOf(kind, (hits ?? []).filter((x) => x?.name && !(kind === "album" && isSingle(x))));
}

export function sortName(n: string): string {
  return n.trim().replace(/^(the|a|an)\s+/i, "").toLowerCase();
}

export function letterOf(n: string): string {
  const c = sortName(n).charAt(0).toUpperCase();
  return c >= "A" && c <= "Z" ? c : "#";
}

export function byName(items: FavItem[]): FavItem[] {
  const rank = (x: FavItem) => (letterOf(x.name) === "#" ? 0 : 1);
  return [...items].sort((a, b) => rank(a) - rank(b) || sortName(a.name).localeCompare(sortName(b.name), undefined, { numeric: true, sensitivity: "base" }));
}

export function letterStarts(items: FavItem[]): Record<string, number> {
  const at: Record<string, number> = {};
  items.forEach((x, i) => {
    const l = letterOf(x.name);
    if (at[l] === undefined) at[l] = i;
  });
  const out: Record<string, number> = {};
  let next = items.length;
  for (let k = LETTERS.length - 1; k >= 0; k--) {
    const l = LETTERS[k]!;
    if (at[l] !== undefined) next = at[l]!;
    out[l] = next;
  }
  return out;
}
