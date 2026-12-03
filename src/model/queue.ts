import type { HearthConfig } from "./config";
import type { HassEntity, HassLike } from "./types";
import { attrNum, attrStr } from "./read";
import { INPUTS, sonosOf } from "./music";

export interface QItem {
  title: string;
  artist: string;
  uri: string;
  id?: string;
}

export function queueDomain(h: Pick<HassLike, "services"> | undefined, service: string): string | null {
  for (const d of ["hearth_dashboard", "hearth_queue"]) if (h?.services?.[d]?.[service]) return d;
  return null;
}

export function parseMaQueue(resp: unknown): { items: QItem[]; index: number | null } | null {
  const r = resp as { items?: unknown; index?: unknown } | null | undefined;
  if (!r || !Array.isArray(r.items)) return null;
  const s = (v: unknown) => (typeof v === "string" ? v : "");
  return {
    items: (r.items as Array<Record<string, unknown>>).map((x) => ({ title: s(x["title"]), artist: s(x["artist"]), uri: s(x["uri"]), id: s(x["id"]) })),
    index: typeof r.index === "number" ? r.index : null,
  };
}

export function maPlayingAt(e: HassEntity | undefined, items: QItem[], near: number | null): number {
  const title = attrStr(e, "media_title");
  if (!title) return -1;
  const at = near ?? 0;
  let best = -1;
  items.forEach((x, i) => {
    if (x.title === title && (best < 0 || Math.abs(i - at) < Math.abs(best - at))) best = i;
  });
  return best;
}

const NOT_QUEUE = /^(x-sonosapi-radio|x-sonosapi-stream|x-sonosapi-hls|x-rincon-mp3radio|x-sonos-vli|x-sonos-htastream|x-rincon-stream|aac|hls-radio|https?):/;

export function queueable(hass: HassLike, cfg: HearthConfig, lead: string): boolean {
  const e = hass.states[lead];
  if (!e || (e.state !== "playing" && e.state !== "paused")) return false;
  if (!sonosOf(hass, cfg, lead)) return false;
  if (attrStr(e, "media_channel")) return false;
  const src = attrStr(e, "source");
  if (src && INPUTS.has(src)) return false;
  if (NOT_QUEUE.test(attrStr(e, "media_content_id") ?? "")) return false;
  return (attrNum(e, "queue_size") ?? 0) > 0 && attrNum(e, "queue_position") !== null;
}

export function parseQueue(resp: unknown, lead: string): QItem[] | null {
  const list = (resp as Record<string, unknown> | null | undefined)?.[lead];
  if (!Array.isArray(list)) return null;
  return list.map((x: Record<string, unknown>) => ({
    title: typeof x["media_title"] === "string" ? x["media_title"] : "",
    artist: typeof x["media_artist"] === "string" ? x["media_artist"] : "",
    uri: typeof x["media_content_id"] === "string" ? x["media_content_id"] : "",
  }));
}

export function playingAt(e: HassEntity | undefined, items: QItem[]): number {
  const pos = (attrNum(e, "queue_position") ?? 0) - 1;
  const uri = attrStr(e, "media_content_id");
  const title = attrStr(e, "media_title");
  const is = (i: number) => !!items[i] && ((!!uri && items[i]!.uri === uri) || (!uri && !!title && items[i]!.title === title));
  if (is(pos)) return pos;
  let best = -1;
  items.forEach((_, i) => {
    if (is(i) && (best < 0 || Math.abs(i - pos) < Math.abs(best - pos))) best = i;
  });
  return best;
}

export function moved<T>(items: T[], from: number, to: number): T[] {
  const out = [...items];
  const [x] = out.splice(from, 1);
  if (x !== undefined) out.splice(Math.max(0, Math.min(to, out.length)), 0, x);
  return out;
}

export function findNear(items: QItem[], uri: string, near: number): number {
  let best = -1;
  items.forEach((x, i) => {
    if (x.uri === uri && (best < 0 || Math.abs(i - near) < Math.abs(best - near))) best = i;
  });
  return best;
}
