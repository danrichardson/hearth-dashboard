import type { HassEntity } from "./types";
import { attrStr } from "./read";
import { INPUTS, mediaKey, type MStep } from "./music";
import type { HassLike } from "./types";
import type { MaKind } from "./ma";

export type FavKind = "station" | "queue" | "other";

export interface FavItem {
  name: string;
  id: string | null;
  kind: FavKind | null;
  shared?: boolean;
  nth?: number;
  thumb?: string;
  type?: string;
  ma?: { type: MaKind; by: string; from?: { uri: string; type: MaKind } };
  cell?: "search" | "pad" | "kind" | "past";
}

export interface BrowseItem {
  id: string;
  name: string;
  kind: FavKind;
  thumb?: string;
  type?: string;
}

export function favoritesNode(root: BrowseNode | null | undefined): BrowseNode | null {
  return (root?.children ?? []).find((c) => c.media_content_type === "favorites" || /^favou?rites$/i.test(c.title.trim())) ?? null;
}

export function basicItems(nodes: Array<BrowseNode | null | undefined>): BrowseItem[] {
  const out: BrowseItem[] = [];
  const seen = new Set<string>();
  for (const n of nodes) {
    for (const c of n?.children ?? []) {
      if (!c.can_play || !c.media_content_id || seen.has(c.media_content_id)) continue;
      seen.add(c.media_content_id);
      out.push({ id: c.media_content_id, name: c.title, kind: "other", type: c.media_content_type, ...(c.thumbnail ? { thumb: c.thumbnail } : {}) });
    }
  }
  return out;
}

export interface BrowseNode {
  title: string;
  media_content_id: string;
  media_content_type: string;
  thumbnail?: string | null;
  can_play?: boolean;
  can_expand?: boolean;
  children?: BrowseNode[];
}

const KINDS: Record<string, FavKind> = {
  "object.item.audioItem.audioBroadcast": "station",
  "object.container.album.musicAlbum": "queue",
  "object.container.playlistContainer": "queue",
  "object.item.audioItem.musicTrack": "queue",
};

export function browseItems(folders: Array<{ cls: string; node: BrowseNode | null | undefined }>): BrowseItem[] {
  const out: BrowseItem[] = [];
  for (const f of folders) {
    for (const c of f.node?.children ?? []) {
      if (c.media_content_type !== "favorite_item_id" || !c.media_content_id) continue;
      out.push({ id: c.media_content_id, name: c.title, kind: KINDS[f.cls] ?? "other", ...(c.thumbnail ? { thumb: c.thumbnail } : {}) });
    }
  }
  return out;
}

export function favItems(names: string[], items: BrowseItem[] | null): FavItem[] {
  const seen = new Set<string>();
  const used = new Set<string>();
  const out: FavItem[] = [];
  for (const name of names) {
    if (seen.has(name)) continue;
    seen.add(name);
    const mine = (items ?? []).filter((x) => x.name === name);
    if (!mine.length) {
      out.push({ name, id: null, kind: null });
      continue;
    }
    mine.forEach((it, i) => {
      used.add(it.id);
      out.push({ name, id: it.id, kind: it.kind, ...(it.thumb ? { thumb: it.thumb } : {}), ...(mine.length > 1 ? { shared: true, nth: i + 1 } : {}) });
    });
  }
  for (const it of items ?? []) {
    if (used.has(it.id)) continue;
    const mine = (items ?? []).filter((x) => x.name === it.name);
    mine.forEach((m, i) => {
      if (used.has(m.id)) return;
      used.add(m.id);
      out.push({ name: m.name, id: m.id, kind: m.kind, ...(m.thumb ? { thumb: m.thumb } : {}), ...(m.type ? { type: m.type } : {}), ...(mine.length > 1 ? { shared: true, nth: i + 1 } : {}) });
    });
  }
  return out;
}

export type Back =
  | { how: "input"; source: string }
  | { how: "replay"; fav: { name: string; id: string | null } }
  | { how: "restore"; was: "playing" | "paused" }
  | { how: "pause" };

function channelIs(ch: string, name: string): boolean {
  return ch === name || ch.startsWith(`${name} \u2022 `);
}

export function backFor(e: HassEntity | undefined, favs: FavItem[], next: FavItem, quiet: boolean, known: { id: string | null; name: string } | null = null): Back {
  if (quiet || !e || (e.state !== "playing" && e.state !== "paused")) return { how: "pause" };
  const was = e.state;
  const src = attrStr(e, "source");
  if (src && INPUTS.has(src)) return { how: "input", source: src };
  const ch = attrStr(e, "media_channel");
  if (ch) {
    if (was === "playing") {
      if (known && channelIs(ch, known.name) && known.id) return { how: "replay", fav: known };
      const same = favs.filter((f) => channelIs(ch, f.name));
      if (same.length === 1 && !same[0]!.shared && (same[0]!.id || same[0]!.kind === null)) return { how: "replay", fav: { name: same[0]!.name, id: same[0]!.id } };
    }
    return { how: "restore", was };
  }
  const pl = attrStr(e, "media_playlist");
  if (pl && !favs.some((f) => f.name === pl)) return { how: "pause" };
  if ((attrStr(e, "media_content_id") ?? "").startsWith("x-sonos-vli:")) return { how: "pause" };
  if (/^https?:/.test(attrStr(e, "media_content_id") ?? "")) return { how: "pause" };
  if (attrStr(e, "media_title") || attrStr(e, "media_album_name")) return next.kind === "station" ? { how: "restore", was } : { how: "pause" };
  return { how: "pause" };
}

const isPlaying = (e: HassEntity | undefined) => e?.state === "playing";
const isStopped = (e: HassEntity | undefined) => e?.state === "paused" || e?.state === "idle";

export function favStep(target: string, fav: { name: string; id: string | null; type?: string }, before: string | null): MStep {
  const done = (s: HassLike["states"]) => isPlaying(s[target]) && (before === null || mediaKey(s[target]) !== before);
  return fav.id
    ? { service: "play_media", data: { entity_id: target, media_content_id: fav.id, media_content_type: fav.type ?? "favorite_item_id" }, done }
    : { service: "select_source", data: { entity_id: target, source: fav.name }, done };
}

export function snapshotStep(lead: string): MStep {
  return { domain: "sonos", service: "snapshot", data: { entity_id: lead, with_group: false }, call: true, done: () => false };
}

export function backSteps(lead: string, back: Back, now: string): MStep[] {
  switch (back.how) {
    case "input":
      return [{ service: "select_source", data: { entity_id: lead, source: back.source }, done: (s) => attrStr(s[lead], "source") === back.source }];
    case "replay":
      return [{ ...favStep(lead, back.fav, null), done: (s) => isPlaying(s[lead]) && channelIs(attrStr(s[lead], "media_channel") ?? "", back.fav.name) }];
    case "restore":
      return [
        {
          domain: "sonos",
          service: "restore",
          data: { entity_id: lead, with_group: false },
          done: (s) => mediaKey(s[lead]) !== now && (back.was === "playing" ? isPlaying(s[lead]) : isStopped(s[lead])),
        },
      ];
    default:
      return [{ service: "media_pause", data: { entity_id: lead }, done: (s) => isStopped(s[lead]) }];
  }
}

export function onSig(e: HassEntity | undefined): string | null {
  if (!e || (e.state !== "playing" && e.state !== "paused")) return null;
  const ch = (attrStr(e, "media_channel") ?? "").split(" \u2022 ")[0]!;
  const pl = attrStr(e, "media_playlist") ?? "";
  return [attrStr(e, "source") ?? "", ch, pl, ch || pl ? "" : (attrStr(e, "media_album_name") ?? "")].join("|");
}
