import type { HearthConfig, Zone } from "./config";
import type { HassEntity, HassLike, TileView } from "./types";
import { age, attrNum, attrStr, deg, ent, hour12, isOpen, kwh, list, live, lost, metric, num, silentSince, tempOf, use24, watt } from "./read";
import { nightExpected } from "./house";
import { clockAt, packsNow, tiedNow } from "./energy";
import { firstPaid, holidayOf, isTariffDay, peakBand, ratesOf, stretches } from "./tariff";
import { mediaTitle, musicGroups, roomOffline, sonosOf } from "./music";
import type { MCard } from "./cards";

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function nextMorning(now: Date, cfg: HearthConfig, h24 = false): string {
  const t = cfg.energy.tariff;
  const h = firstPaid(t) ?? 7;
  const at = clockAt(h, h24);
  if (isTariffDay(t, now) && now.getHours() + now.getMinutes() / 60 < h) return at;
  const d = new Date(now);
  for (let i = 0; i < 8; i++) {
    d.setDate(d.getDate() + 1);
    if (isTariffDay(t, d)) return `${DAYS[d.getDay()]} ${at}`;
  }
  return at;
}

function priceNow(hass: HassLike, cfg: HearthConfig, now: Date): { peak: boolean; cheap: boolean } {
  const t = cfg.energy.tariff;
  if (!t || ratesOf(t).length < 2) return { peak: false, cheap: false };
  const h = now.getHours() + now.getMinutes() / 60;
  const s = stretches(t, now, !!holidayOf(hass, t)).find((x) => h >= x.from && h < x.to);
  return { peak: !!s && s.level === 2, cheap: !!s && s.level === 0 };
}


const WAS: Record<string, string> = {
  charge: "Was charging from the grid.",
  discharge: "Was running the house.",
  hold: "Was holding its charge.",
};

export function energyView(hass: HassLike, cfg: HearthConfig, now: Date): TileView {
  const E = cfg.entities;
  const P = cfg.energy;
  const plan = live(hass, E.plan);
  const gaugeEnt = ent(hass, E.gauge);
  const gauge = num(hass, E.gauge);
  const meter = E.gauge || E.packs.length ? { meter: packsNow(hass, cfg)?.pct ?? gauge } : {};
  const base = { key: "energy" as const, name: "Energy", entity: E.plan || E.gauge || P.grid || P.grid_import || E.mains || E.grid_in || P.home || E.solar_in, ...meter };
  const h24 = use24(hass);
  const pk = peakBand(P.tariff);
  const peak = pk ? `the ${clockAt(pk.from!, h24)} peak` : "the peak";
  const frozen = plan?.attributes["battery_data_stale"] === true;
  if (P.battery && ((!!E.gauge && gauge === null && !lost(hass, E.gauge)) || frozen)) {
    const since = gaugeEnt ? age(gaugeEnt.last_changed, now) : null;
    const last = gauge ?? lastNumber(gaugeEnt);
    return {
      ...base,
      tone: "trouble",
      head: since ? `Battery silent for ${since}` : "Battery not answering",
      sub: WAS[plan?.state ?? ""] ?? "",
      meter: last,
    };
  }

  const mode = plan?.state ?? "";
  const phase = attrStr(plan, "phase") ?? "";
  const short = attrNum(plan, "shortfall_kwh");
  let gridIn: number;
  let out: number;
  let solar: number;
  let charging: boolean;
  let known: boolean;
  if (P.topology === "grid_tied") {
    const p = tiedNow(hass, cfg);
    gridIn = Math.max(0, p.net ?? 0);
    out = p.home ?? 0;
    solar = p.solar ?? 0;
    charging = p.gridToBattery > 150;
    known = p.net !== null || p.solar !== null;
  } else {
    const g = watt(hass, E.grid_in);
    gridIn = g ?? 0;
    out = watt(hass, E.inverter_out) ?? 0;
    solar = watt(hass, E.solar_in) ?? 0;
    charging = gridIn > out + 150;
    known = g !== null || watt(hass, E.solar_in) !== null;
  }
  if (short !== null && short > 0.05 && (phase === "mid-peak" || phase === "top-up")) {
    const s = kwh(short);
    if (mode === "charge") {
      return { ...base, tone: "trouble", head: "Charging from the grid", sub: `${s} kWh short for ${peak}, charging to cover it.` };
    }
    const lead = attrNum(plan, "lead_hours");
    let when = "";
    if (lead !== null && pk) {
      const t = pk.from! - lead;
      const h = Math.floor(t);
      const m = Math.round(((t - h) * 60) / 15) * 15;
      when = ` A top-up starts around ${hour12(m === 60 ? h + 1 : h, m === 60 ? 0 : m, h24)}.`;
    }
    return { ...base, tone: "trouble", head: "On battery", sub: `${s} kWh short for ${peak}.${when}` };
  }
  const tariffNow = E.plan ? null : priceNow(hass, cfg, now);
  const offPeak = tariffNow ? tariffNow.cheap : phase === "night" || phase === "off-peak" || (!!P.tariff && !isTariffDay(P.tariff, now));
  const inPeak = tariffNow ? tariffNow.peak : phase === "peak";
  let tone: TileView["tone"];
  let head: string;
  if (gridIn > 50) {
    tone = "grid";
    head = charging ? "Charging from the grid" : offPeak ? "On the grid, off-peak" : "On the grid";
  } else if (solar > 30 && solar >= out * 0.5) {
    tone = "solar";
    head = solar >= out || !P.battery ? "On solar" : "On solar and battery";
  } else if (P.battery) {
    tone = "battery";
    head = inPeak ? "On battery through peak" : "On battery";
  } else if (known) {
    tone = "grid";
    head = offPeak ? "On the grid, off-peak" : "On the grid";
  } else {
    tone = "idle";
    head = "No data";
  }
  return { ...base, tone, head, sub: E.plan ? energySub(hass, plan, mode, phase, now, cfg, h24) : tariffSub(hass, cfg, now, h24) };
}

function energySub(hass: HassLike, plan: HassEntity | undefined, mode: string, phase: string, now: Date, cfg: HearthConfig, h24: boolean): string {
  const at = (h: number) => clockAt(h, h24);
  if (!plan) return "Peak Shaver: no data";
  const t = cfg.energy.tariff;
  const pk = peakBand(t);
  if (phase === "peak") return pk ? `Peak prices until ${at(pk.to!)}` : "";
  const reason = attrStr(plan, "reason") ?? "";
  if (phase === "mid-peak") {
    const m = /reach (\d\d):00 with ([\d.]+) kWh against ([\d.]+) kWh/.exec(reason);
    if (m) return `Will reach ${at(Number(m[1]))} with ${m[2]} kWh. Peak needs ${m[3]}.`;
    return pk ? `Peak from ${at(pk.from!)} to ${at(pk.to!)}` : "";
  }
  if (phase === "top-up") return pk ? `Topping up before the ${at(pk.from!)} peak` : "Topping up before the peak";
  const morning = nextMorning(now, cfg, h24);
  if (mode === "hold") return `Battery is kept for ${morning}`;
  if (mode === "charge") return `Charging for ${morning}`;
  if (!isTariffDay(t, now) || holidayOf(hass, t)) return "No peak prices today";
  return "";
}

function tariffSub(hass: HassLike, cfg: HearthConfig, now: Date, h24: boolean): string {
  const t = cfg.energy.tariff;
  if (!t || ratesOf(t).length < 2) return "";
  const h = now.getHours() + now.getMinutes() / 60;
  const peaks = stretches(t, now, !!holidayOf(hass, t)).filter((s) => s.level === 2);
  if (!peaks.length) return "No peak prices today";
  const cur = peaks.find((s) => h >= s.from && h < s.to);
  if (cur) return `Peak prices until ${clockAt(cur.to, h24)}`;
  const next = peaks.find((s) => s.from > h);
  return next ? `Peak from ${clockAt(next.from, h24)} to ${clockAt(next.to, h24)}` : "";
}

function lastNumber(e: HassEntity | undefined): number | null {
  const v = e ? Number(e.state) : NaN;
  return Number.isFinite(v) ? v : null;
}


export interface ClimateNow {
  thermostat?: HassEntity;
  heating: boolean;
  cooling: HassEntity[];
  cools?: boolean;
  inside: number | null;
  zones: Array<{ z: Zone; t: HassEntity | undefined }>;
  zone?: Zone;
}

export function zonesOf(cfg: HearthConfig): Zone[] {
  const first = cfg.entities.thermostat;
  const z = cfg.climate?.zones ?? [];
  return first.length ? [{ name: z[0]?.name ?? "", thermostat: first }, ...z.slice(1)] : [];
}

export const runsNow = (t: HassEntity | undefined): boolean => t?.attributes["hvac_action"] === "heating" || t?.attributes["hvac_action"] === "cooling";

export function climateNow(hass: HassLike, cfg: HearthConfig): ClimateNow {
  const zones = zonesOf(cfg).map((z) => ({ z, t: z.thermostat.map((id) => live(hass, id)).find((e) => e) }));
  const speak = zones.find((x) => runsNow(x.t)) ?? zones.find((x) => x.t) ?? zones[0];
  const t = speak?.t;
  const from = cfg.climate?.from_mode ?? [];
  const cooling = cfg.entities.acs
    .map((a) => live(hass, a.entity))
    .filter((e): e is HassEntity => !!e && isCooling(e, from.includes(e.entity_id)));
  const heating = t?.attributes["hvac_action"] === "heating";
  const cools = t?.attributes["hvac_action"] === "cooling";
  const inside = (!heating && !cools && cooling[0] ? attrNum(cooling[0], "current_temperature") : null) ?? attrNum(t, "current_temperature");
  return { thermostat: t, heating, cooling, ...(cools ? { cools: true } : {}), inside, zones, ...(speak ? { zone: speak.z } : {}) };
}

function isCooling(e: HassEntity, fromMode: boolean): boolean {
  const act = e.attributes["hvac_action"];
  if (typeof act === "string") return act === "cooling";
  return fromMode && e.state === "cool";
}

export function climateView(hass: HassLike, cfg: HearthConfig, now: Date): TileView {
  const c = climateNow(hass, cfg);
  const base = { key: "climate" as const, name: "Climate" };
  const round = (v: number) => (metric(hass) ? Math.round(v * 2) / 2 : Math.round(v));
  if (!c.zones.length) return roomsView(hass, cfg, c, round);
  const many = c.zones.length > 1;
  const gone = (z: Zone) => z.thermostat.every((id) => lost(hass, id));
  const down = c.zones.filter((x) => !x.t && !gone(x.z));
  const t = c.thermostat;
  if (!t || (many && down.length)) {
    const z = (many ? down[0] : c.zones[0])?.z ?? c.zones[0]!.z;
    const first = z.thermostat[0] ?? "";
    const ids = z.thermostat;
    if (!t && (many ? !down.length : ids.length > 0 && ids.every((id) => lost(hass, id)))) return { ...base, entity: first, tone: "idle", head: "Thermostat: no data", sub: "" };
    const e = ids.map((id) => ent(hass, id)).find((x) => x);
    const since = e ? new Date(e.last_changed) : null;
    return {
      ...base,
      entity: first,
      tone: "trouble",
      head: many ? `${z.name} not answering` : "Thermostat not answering",
      sub: since ? `Since ${sinceText(since, now, use24(hass))}.` : "No data",
    };
  }
  const inside = c.inside !== null ? `${deg(c.inside)} inside` : "Inside: no data";
  const set = attrNum(t, "temperature");
  const step = set !== null ? { setpoint: round(set) } : {};
  const where = (verb: string) => {
    if (!many) return verb;
    const on = c.zones.filter((x) => runsNow(x.t));
    return on.length > 1 ? `${verb} \u00b7 ${on.length} zones` : `${verb} \u00b7 ${c.zone?.name ?? ""}`;
  };
  if (c.heating) return { ...base, entity: t.entity_id, tone: "heat", head: inside, sub: where("Heating"), ...step };
  if (c.cools) return { ...base, entity: t.entity_id, tone: "cool", head: inside, sub: where("Cooling"), ...step };
  if (c.cooling.length) return acView(c, base, inside, round);
  const sub =
    t.state === "off" ? "Thermostat off" : t.state === "heat" ? "Heat, idle" : t.state === "cool" ? "Cool, idle" : "Auto";
  return { ...base, entity: t.entity_id, tone: "idle", head: inside, sub, ...(t.state === "off" ? {} : step) };
}

function acView(c: ClimateNow, base: { key: "climate"; name: string }, inside: string, round: (v: number) => number): TileView {
  const ac = c.cooling[0]!;
  const acSet = attrNum(ac, "temperature");
  return {
    ...base,
    entity: ac.entity_id,
    tone: "cool",
    head: inside,
    sub: c.cooling.length > 1 ? `Cooling, ${c.cooling.length} rooms` : "Cooling",
    ...(acSet !== null ? { setpoint: round(acSet) } : {}),
  };
}

function roomsView(hass: HassLike, cfg: HearthConfig, c: ClimateNow, round: (v: number) => number): TileView {
  const base = { key: "climate" as const, name: "Climate" };
  const E = cfg.entities;
  const temps = E.rooms.map((r) => r.entity.map((id) => tempOf(hass, id)).find((v) => v !== null) ?? null).filter((v): v is number => v !== null);
  const mean = temps.length ? temps.reduce((a, b) => a + b, 0) / temps.length : null;
  if (c.cooling.length) return acView(c, base, mean !== null ? `${deg(mean)} inside` : "Inside: no data", round);
  const out = attrNum(live(hass, E.weather), "temperature") ?? tempOf(hass, E.outside);
  const entity = E.acs[0]?.entity ?? E.rooms[0]?.entity[0] ?? E.weather;
  if (mean === null) return { ...base, entity, tone: "idle", head: out !== null ? `${deg(out)} outside` : "No data", sub: "" };
  return { ...base, entity, tone: "idle", head: `${deg(mean)} inside`, sub: out !== null ? `${deg(out)} outside` : "" };
}

function sinceText(d: Date, now: Date, h24: boolean): string {
  const same = d.toDateString() === now.toDateString();
  const t = hour12(d.getHours(), d.getMinutes(), h24);
  return same ? t : `${DAYS[d.getDay()]} ${t}`;
}


const cover = (e: HassEntity): { cover?: string } => {
  const c = attrStr(e, "entity_picture");
  return c ? { cover: c } : {};
};

export function musicView(hass: HassLike, cfg: HearthConfig, now: Date, asked: string[] = []): TileView {
  const base = { key: "music" as const, name: "Music" };
  const { playing, paused } = musicGroups(hass, cfg, now);
  const off = asked.filter((name) => roomOffline(hass, cfg, name));
  if (off.length) {
    const c = playing[0] ?? paused[0];
    const what = c ? `${c.playing ? "" : "Paused \u00b7 "}${mediaTitle(c.lead, sonosOf(hass, cfg, c.lead.entity_id))} in ${c.rooms.join(", ")}` : "Nothing playing";
    return { ...base, entity: c?.lead.entity_id ?? cfg.play_room, tone: "trouble", head: `${list(off)} not answering`, sub: what, playing: !!c?.playing, loaded: !!c };
  }
  const g = playing[0];
  if (g) {
    const others = playing.length - 1;
    const sub = g.rooms.join(", ") + (others > 0 ? ` \u00b7 ${others === 1 ? "and one more room" : `and ${others} more`}` : "");
    return { ...base, entity: g.lead.entity_id, tone: "music", head: mediaTitle(g.lead, sonosOf(hass, cfg, g.lead.entity_id)), sub, playing: true, loaded: true, ...cover(g.lead) };
  }
  const p = paused[0];
  if (p) {
    return { ...base, entity: p.lead.entity_id, tone: "paused", head: mediaTitle(p.lead, sonosOf(hass, cfg, p.lead.entity_id)), sub: `Paused \u00b7 ${p.rooms.join(", ")}`, playing: false, loaded: true, ...cover(p.lead) };
  }
  return { ...base, entity: cfg.play_room, tone: "idle", head: "Nothing playing", sub: "", playing: false, loaded: false };
}

export function markedMusicView(hass: HassLike, cfg: HearthConfig, now: Date, asked: string[], c: MCard): TileView {
  const v = musicView(hass, cfg, now, asked);
  if (v.tone === "trouble") return v;
  const base = { key: "music" as const, name: "Music", entity: c.lead, ...(c.cover ? { cover: c.cover } : {}) };
  const rooms = c.rooms.map((r) => r.name).join(", ");
  const lead = live(hass, c.lead);
  if (c.kind !== "idle" && lead) {
    const head = mediaTitle(lead, sonosOf(hass, cfg, c.lead));
    if (c.playing) {
      const others = musicGroups(hass, cfg, now).playing.filter((g) => g.lead.entity_id !== c.lead).length;
      const sub = rooms + (others > 0 ? ` \u00b7 ${others === 1 ? "and one more room" : `and ${others} more`}` : "");
      return { ...base, tone: "music", head, sub, playing: true, loaded: true };
    }
    return { ...base, tone: "paused", head, sub: `Paused \u00b7 ${rooms}`, playing: false, loaded: true };
  }
  const elsewhere = musicGroups(hass, cfg, now).playing.length > 0;
  return { key: "music", name: "Music", entity: c.lead, tone: "idle", head: "Nothing playing", sub: rooms + (elsewhere ? " \u00b7 music elsewhere" : ""), playing: false, loaded: false };
}

export function cardSays(hass: HassLike, cfg: HearthConfig, c: MCard, bare = false): string {
  const lead = live(hass, c.lead);
  if (c.kind === "idle" || !lead) return "Quiet";
  const t = mediaTitle(lead, sonosOf(hass, cfg, c.lead));
  return c.playing || bare ? t : `Paused \u00b7 ${t}`;
}


export function houseView(hass: HassLike, cfg: HearthConfig, now: Date): TileView {
  const E = cfg.entities;
  const c = climateNow(hass, cfg);
  const hvac = c.heating ? "Heat" : c.cooling.length || c.cools ? "Cooling" : "";
  const counts = (x: { entity: string }) => silentSince(hass, x.entity, now, cfg.silent_hours) === null;
  const openDoors = E.doors.filter((d) => counts(d) && isOpen(live(hass, d.entity)));
  const openWins = E.windows.filter((w) => counts(w) && isOpen(live(hass, w.entity)));
  const lockE = live(hass, E.lock.entity);
  const lock: TileView["lock"] = !lockE ? "unknown" : lockE.state === "locked" ? "locked" : "unlocked";
  const expected = new Set(E.night_lights.filter((n) => nightExpected(hass, n, now, E.sun) === true).map((n) => n.entity));
  const allOn = E.lights.filter((l) => live(hass, l.entity)?.state === "on");
  const lightsOn = allOn.filter((l) => !expected.has(l.entity));
  const dark = E.lights.filter((l) => expected.has(l.entity) && live(hass, l.entity)?.state === "off");
  const lightWords = [
    ...(lightsOn.length === 0 ? [] : lightsOn.length === 1 ? [`${lightsOn[0]!.name} light on`] : [`${lightsOn.length} lights on`]),
    ...dark.map((l) => `${l.name} light off`),
  ];
  const lights = lightWords.join(" \u00b7 ");
  const gone = [...E.doors, ...E.windows].filter((x) => lost(hass, x.entity)).map((x) => x.name);
  const goneLight = E.lights.some((l) => lost(hass, l.entity));

  const issues: string[] = [];
  const opened = (x: { entity: string; name: string }) => {
    const s = live(hass, x.entity)?.state;
    return `${x.name} ${s === "opening" || s === "closing" ? s : "open"}`;
  };
  openDoors.forEach((d) => issues.push(opened(d)));
  openWins.forEach((w) => issues.push(opened(w)));
  const trouble = openDoors.length > 0 || (openWins.length > 0 && hvac !== "");

  const base = { key: "house" as const, name: "House", lock, lockEntity: E.lock.entity, ...(E.locks.length > 1 ? { locks: E.locks.length } : {}) };
  const entity = openDoors[0]?.entity ?? openWins[0]?.entity ?? E.lock.entity;

  if (!issues.length) {
    const sub = [lights || (allOn.length || !E.lights.length || goneLight ? "" : "Lights off")].filter(Boolean).join(" \u00b7 ");
    const head = gone.length ? `${gone.length > 2 ? `${gone[0]} and ${gone.length - 1} more` : list(gone)}: no data` : "All closed";
    if (!gone.length && sub && !E.doors.length && !E.windows.length && !E.locks.length && !E.lock.entity) return { ...base, entity, tone: "idle", head: sub, sub: "" };
    return { ...base, entity, tone: "idle", head, sub };
  }
  const head = issues[0]!;
  let sub: string[];
  if (!openDoors.length && hvac) {
    const verb = hvac === "Heat" ? "Heat is running" : "Cooling is running";
    sub = [`${verb}.${c.inside !== null ? ` ${deg(c.inside)} inside.` : ""}`, ...issues.slice(1)];
    return { ...base, entity, tone: "trouble", head, sub: sub.join(" \u00b7 ") };
  }
  sub = [];
  const firstDoor = openDoors[0] ? live(hass, openDoors[0].entity) : undefined;
  if (firstDoor) sub.push(`For ${age(firstDoor.last_changed, now)}`);
  if (hvac && trouble) sub.push(hvac === "Heat" ? "Heat is running" : "Cooling is running");
  sub.push(...issues.slice(1));
  if (lights) sub.push(lights);
  return { ...base, entity, tone: trouble ? "trouble" : "idle", head, sub: sub.join(" \u00b7 ") };
}

export function tiles(hass: HassLike, cfg: HearthConfig, now: Date, asked: string[] = []): TileView[] {
  const s = cfg.show;
  return [
    ...(s.energy ? [energyView(hass, cfg, now)] : []),
    ...(s.music ? [musicView(hass, cfg, now, asked)] : []),
    ...(s.house ? [houseView(hass, cfg, now)] : []),
    ...(s.climate ? [climateView(hass, cfg, now)] : []),
  ];
}
