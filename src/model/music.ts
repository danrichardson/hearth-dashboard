import type { HearthConfig } from "./config";
import type { HassEntity, HassLike } from "./types";
import { attrNum, attrStr, live, lost, uniq } from "./read";

export const INPUTS = new Set(["TV", "Line-in"]);


export const FEAT = { PAUSE: 1, VOLUME_SET: 4, PREVIOUS: 16, NEXT: 32, PLAY_MEDIA: 512, STOP: 4096, PLAY: 16384, BROWSE: 131072, GROUPING: 524288 } as const;

export function sonosOf(hass: HassLike, cfg: HearthConfig, id: string): boolean {
  const p = cfg.music?.provider ?? "auto";
  if (p !== "auto") return p === "sonos";
  return hass.entities?.[id]?.platform === "sonos";
}

export function platformOf(hass: HassLike, cfg: HearthConfig, id: string): string {
  return sonosOf(hass, cfg, id) ? "sonos" : (hass.entities?.[id]?.platform ?? "");
}

export function can(hass: HassLike, id: string, bit: number): boolean {
  const f = hass.states[id]?.attributes["supported_features"];
  return typeof f === "number" && (f & bit) !== 0;
}

export function canGroup(hass: HassLike, cfg: HearthConfig, id: string): boolean {
  return sonosOf(hass, cfg, id) || can(hass, id, FEAT.GROUPING);
}

export function joinable(hass: HassLike, cfg: HearthConfig, lead: string, id: string): boolean {
  return canGroup(hass, cfg, lead) && canGroup(hass, cfg, id) && platformOf(hass, cfg, lead) === platformOf(hass, cfg, id);
}

export interface MGroup {
  lead: HassEntity;
  ids: string[];
  rooms: string[];
  playing: boolean;
}

export function musicGroups(hass: HassLike, cfg: HearthConfig, now: Date): { playing: MGroup[]; paused: MGroup[] } {
  const players = cfg.entities.players;
  const room = (id: string) => players.find((p) => p.entity === id)?.name ?? id;
  const groups = new Map<string, MGroup>();
  for (const p of players) {
    const e = live(hass, p.entity);
    if (!e || (e.state !== "playing" && e.state !== "paused")) continue;
    const members = Array.isArray(e.attributes["group_members"]) ? (e.attributes["group_members"] as string[]) : [p.entity];
    const leadId = members[0] ?? p.entity;
    const lead = live(hass, leadId) ?? e;
    if (!groups.has(leadId)) groups.set(leadId, { lead, ids: members.length ? members : [p.entity], rooms: uniq(members.map(room)), playing: lead.state === "playing" });
  }
  const all = [...groups.values()];
  const fresh = (e: HassEntity) => now.getTime() - Date.parse(e.last_changed) < cfg.paused_hours * 3600_000;
  return {
    playing: all.filter((g) => g.playing).sort((a, b) => b.rooms.length - a.rooms.length),
    paused: all.filter((g) => !g.playing && fresh(g.lead)).sort((a, b) => Date.parse(b.lead.last_changed) - Date.parse(a.lead.last_changed)),
  };
}

export function chosenName(e: HassEntity | undefined, sonos = true): string | null {
  const ch = attrStr(e, "media_channel");
  if (ch) return ch;
  if (!sonos) return null;
  const pl = attrStr(e, "media_playlist");
  return pl && favoritesOf(e).includes(pl) ? pl : null;
}

export function mediaTitle(e: HassEntity, sonos = true): string {
  return chosenName(e, sonos) ?? attrStr(e, "media_title") ?? attrStr(e, "media_playlist") ?? attrStr(e, "source") ?? "Something";
}

export function favoritesOf(e: HassEntity | undefined): string[] {
  const list = Array.isArray(e?.attributes["source_list"]) ? (e!.attributes["source_list"] as unknown[]) : [];
  return list.filter((s): s is string => typeof s === "string" && !INPUTS.has(s));
}

export function favoriteOn(e: HassEntity | undefined, name: string): boolean {
  if (!e || (e.state !== "playing" && e.state !== "paused")) return false;
  return ["source", "media_channel", "media_playlist"].some((k) => attrStr(e, k) === name);
}

export function favoritesFor(hass: HassLike, cfg: HearthConfig, first: string): string[] {
  for (const id of [first, cfg.play_room, ...cfg.entities.players.map((p) => p.entity)]) {
    if (!sonosOf(hass, cfg, id)) continue;
    const f = favoritesOf(live(hass, id));
    if (f.length) return f;
  }
  return [];
}

export function groupOf(states: HassLike["states"], id: string): string[] {
  const g = states[id]?.attributes["group_members"];
  return Array.isArray(g) && g.length ? (g as string[]) : [id];
}

export function roomIds(cfg: HearthConfig, name: string): string[] {
  return cfg.entities.players.filter((p) => p.name === name).map((p) => p.entity);
}

export function roomOffline(hass: HassLike, cfg: HearthConfig, name: string): boolean {
  const ids = roomIds(cfg, name);
  return ids.length > 0 && ids.some((id) => !live(hass, id) && !lost(hass, id));
}

export function playTarget(hass: HassLike, cfg: HearthConfig): { name: string; target: string; ids: string[] } {
  const home = cfg.entities.players.find((p) => p.entity === cfg.play_room)?.name ?? "";
  const name = home;
  const ids = name ? roomIds(cfg, name) : [];
  const target = name === home ? cfg.play_room : (ids.find((id) => live(hass, id)) ?? ids[0] ?? cfg.play_room);
  return { name, target, ids: ids.length ? ids : [cfg.play_room] };
}

export interface MStep {
  service: "join" | "unjoin" | "select_source" | "media_play" | "media_pause" | "volume_set" | "volume_mute" | "play_media" | "snapshot" | "restore";
  data: Record<string, unknown>;
  done: (s: HassLike["states"]) => boolean;
  domain?: string;
  call?: boolean;
}

const isPlaying = (e: HassEntity | undefined) => e?.state === "playing";
const isStopped = (e: HassEntity | undefined) => e?.state === "paused" || e?.state === "idle";

export function playInSteps(
  hass: HassLike,
  target: string,
  ids: string[],
  favorite: string | { name: string; id: string | null; type?: string },
  may: (id: string) => boolean = () => true,
): MStep[] {
  const fav: { name: string; id: string | null; type?: string } = typeof favorite === "string" ? { name: favorite, id: null } : favorite;
  const steps: MStep[] = [];
  const room = ids.includes(target) ? ids : [target, ...ids];
  const inRoom = (s: HassLike["states"]) => groupOf(s, target).every((id) => room.includes(id));
  if (!inRoom(hass.states)) steps.push({ service: "unjoin", data: { entity_id: target }, done: inRoom });
  const have = steps.length ? [target] : groupOf(hass.states, target);
  const missing = room.filter((id) => id !== target && live(hass, id) && !have.includes(id) && may(id));
  if (missing.length) steps.push(joinStep(target, missing));
  const e = hass.states[target];
  const before = isPlaying(e) ? mediaKey(e) : null;
  steps.push({
    ...(fav.id
      ? { service: "play_media" as const, data: { entity_id: target, media_content_id: fav.id, media_content_type: fav.type ?? "favorite_item_id" } }
      : { service: "select_source" as const, data: { entity_id: target, source: fav.name } }),
    done: (s) => isPlaying(s[target]) && (before === null || mediaKey(s[target]) !== before),
  });
  return steps;
}

export function joinStep(lead: string, ids: string[]): MStep {
  return { service: "join", data: { entity_id: lead, group_members: ids }, done: (s) => ids.every((id) => groupOf(s, lead).includes(id)) };
}

export function unjoinStep(ids: string[]): MStep {
  return { service: "unjoin", data: { entity_id: ids }, done: (s) => ids.every((id) => groupOf(s, id).every((m) => ids.includes(m))) };
}

export function playStep(lead: string, play: boolean, via: string | null = null): MStep {
  return play
    ? { service: "media_play", data: { entity_id: via ?? lead }, done: (s) => isPlaying(s[lead]) }
    : { service: "media_pause", data: { entity_id: lead }, done: (s) => isStopped(s[lead]) };
}

export const VOLUME_STEP = 0.02;

export function volumeStep(ids: string[], level: number): MStep {
  const v = Math.max(0, Math.min(1, Math.round(level * 100) / 100));
  return {
    service: "volume_set",
    data: { entity_id: ids, volume_level: v },
    done: (s) => ids.every((id) => Math.abs((attrNum(s[id], "volume_level") ?? -1) - v) < 0.005),
  };
}

export function muteStep(ids: string[], mute: boolean): MStep {
  return {
    service: "volume_mute",
    data: { entity_id: ids, is_volume_muted: mute },
    done: (s) => ids.every((id) => (s[id]?.attributes["is_volume_muted"] === true) === mute),
  };
}

export function mediaKey(e: HassEntity | undefined): string {
  if (!e) return "";
  return ["media_channel", "media_title", "media_artist", "media_content_id", "media_playlist", "source"].map((k) => String(e.attributes[k] ?? "")).join("|");
}
