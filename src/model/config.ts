import type { TileKey } from "./types";
import { isObj, merge, readLayer, warn, type HearthYaml, type PlaceRead, type Thing, type OldPlace } from "./input";
import { DEFAULTS, DEFAULT_PRESET, PRESETS } from "./presets";
import { FOUND_SECTIONS, type FoundSection } from "./discover";
import { tariffFromTou, touOf, type Tariff, type TariffBand, type Tou } from "./tariff";

export type ColorToken = "grid" | "solar" | "battery" | "heat" | "cool" | "music" | "trouble" | "idle";

export interface Named {
  entity: string;
  name: string;
}

export interface NightLight {
  entity: string;
  before_sunset: number;
  after_sunrise: number;
}

export interface Room {
  name: string;
  entity: string[];
}

export type Floor = "upstairs" | "main" | "basement";

export interface Place {
  name: string;
  floor: Floor;
  row: number;
  col: number;
  things: string[];
}

export interface Pack {
  entity: string;
  energy: string;
  name: string;
  cycles: string;
  temperature: string;
  capacity: number;
}

export interface CostBand {
  cost: string;
  used: string;
}

export interface Entities {
  plan: string;
  gauge: string;
  grid_in: string;
  inverter_out: string;
  solar_in: string;
  usable: string;
  packs: Pack[];
  ac500_pack: { name: string; capacity: number };
  mains: string;
  solar_forecast_now: string;
  solar_tomorrow: string;
  solar_left: string;
  solar_forecast: string;
  grid_today: string;
  cost_today: string;
  cost: { off_peak: CostBand; mid_peak: CostBand; peak: CostBand };
  circuits: Named[];
  thermostat: string[];
  acs: Named[];
  rooms: Room[];
  outside: string;
  air: { co2: string; humidity: string; aqi: string };
  players: Named[];
  doors: Named[];
  windows: Named[];
  lock: Named;
  locks: Named[];
  lights: Named[];
  night_lights: NightLight[];
  sun: string;
  weather: string;
}

export type MeterKind = "daily_total" | "cumulative";

export interface EnergyCfg {
  topology: "inline_inverter" | "grid_tied";
  grid: string;
  grid_import: string;
  grid_export: string;
  home: string;
  battery_power: string;
  battery: boolean;
  today: { grid: MeterKind; cost: MeterKind; solar: "integrate" | "meter"; solar_meter: string };
  forecast: "sensors" | "energy" | "none";
  tariff: Tariff | null;
  peak: { health: string; forecast: string; summary: string };
}

export interface Zone {
  name: string;
  thermostat: string[];
}

export interface ClimateCfg {
  zones: Zone[];
  from_mode: string[];
}

export interface MusicCfg {
  provider: "auto" | "sonos" | "basic";
}

export interface HearthConfig {
  type: string;
  theme: "auto" | "dark" | "light";
  wall: boolean;
  colors: Record<ColorToken, string>;
  sky_colors: Record<string, string>;
  play_room: string;
  unlock: boolean;
  rest_after: number;
  paused_hours: number;
  silent_hours: number;
  rail_min_stage: number;
  height: string;
  waits: { lock: number; light: number; media_player: number };
  hold: number;
  backgrounds: string;
  bg: boolean;
  bg_minutes: number;
  entities: Entities;
  energy: EnergyCfg;
  climate: ClimateCfg;
  music: MusicCfg;
  places: Place[];
  speaker_places: Place[];
  show: Record<TileKey, boolean>;
}

export type Namer = (entity: string) => string | null;

export function readable(id: string): string {
  const s = id.slice(id.indexOf(".") + 1).replace(/_/g, " ").trim();
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : id;
}

export function friendlyName(states: Record<string, { attributes: Record<string, unknown> } | undefined> | undefined, id: string): string | null {
  const f = states?.[id]?.attributes["friendly_name"];
  return typeof f === "string" && f.trim() ? f.trim() : null;
}


function dig(o: unknown, ...ks: string[]): unknown {
  let x = o;
  for (const k of ks) {
    if (!isObj(x)) return undefined;
    x = x[k];
  }
  return x === null ? undefined : x;
}

const str = (o: unknown, ...ks: string[]): string => {
  const x = dig(o, ...ks);
  return typeof x === "string" ? x : "";
};

const nr = (o: unknown, ...ks: string[]): number | undefined => {
  const x = dig(o, ...ks);
  return typeof x === "number" ? x : undefined;
};

function ordered<T>(xs: T[], key: (x: T) => string, order: unknown): T[] {
  const o = Array.isArray(order) ? (order as string[]) : [];
  if (!o.length) return xs;
  const rank = (x: T) => {
    const i = o.indexOf(key(x));
    return i < 0 ? o.length : i;
  };
  return xs
    .map((x, i) => ({ x, i }))
    .sort((a, b) => rank(a.x) - rank(b.x) || a.i - b.i)
    .map((p) => p.x);
}

function once<T extends { entity: string }>(xs: Array<T & { at: string }>, what: string): T[] {
  const first = new Map<string, string>();
  const out: T[] = [];
  for (const x of xs) {
    const was = first.get(x.entity);
    if (was !== undefined) {
      if (was !== x.at) warn(`${x.entity} is in two places (${was}, ${x.at}): ${what} uses the first`);
      continue;
    }
    first.set(x.entity, x.at);
    const { at: _at, ...rest } = x;
    out.push(rest as unknown as T);
  }
  return out;
}

function settleCells(places: PlaceRead[]): PlaceRead[] {
  const cell = (f: string, r: number, c: number) => `${f} ${r} ${c}`;
  const first = new Map<string, string>();
  for (const p of places) if (!first.has(cell(p.floor, p.row, p.col))) first.set(cell(p.floor, p.row, p.col), p.name);
  const used = new Set(first.keys());
  const kept = new Set<string>();
  return places.map((p) => {
    const k = cell(p.floor, p.row, p.col);
    if (!kept.has(k)) {
      kept.add(k);
      return p;
    }
    let i = p.row * 3 + p.col;
    while (used.has(cell(p.floor, Math.floor(i / 3), i % 3))) i++;
    const row = Math.floor(i / 3);
    const col = i % 3;
    used.add(cell(p.floor, row, col));
    warn(`places ${first.get(k)} and ${p.name} are in one cell (${p.floor}, row ${p.row}, col ${p.col}): ${p.name} moves to row ${row}, col ${col}`);
    return { ...p, row, col };
  });
}

const ENERGY_IDS = ["plan", "gauge", "grid_in", "inverter_out", "solar_in", "usable", "mains", "solar_forecast_now", "solar_tomorrow", "solar_left", "solar_forecast", "grid_today", "cost_today"] as const;

function tariffOf(raw: unknown): Tariff | null {
  if (!isObj(raw)) return null;
  const xs = (Array.isArray(raw["bands"]) ? raw["bands"] : []) as Array<Record<string, unknown>>;
  if (!xs.length) return null;
  const rates = [...new Set(xs.map((b) => b["rate"] as number))].sort((a, b) => a - b);
  const bands: TariffBand[] = xs.map((b) => {
    const r = b["rate"] as number;
    const name = typeof b["name"] === "string" && b["name"] ? b["name"] : r === rates[0] ? "Off-peak" : r === rates[rates.length - 1] ? "Peak" : "Mid-peak";
    return { name, rate: r, from: nr(b, "from") ?? null, to: nr(b, "to") ?? null, days: Array.isArray(b["days"]) ? [...(b["days"] as number[])] : [] };
  });
  const h = dig(raw, "holidays");
  return {
    bands,
    daily_charge: nr(raw, "daily_charge") ?? 0,
    daily_charge_in_bands: dig(raw, "daily_charge_in_bands") === true,
    holidays: isObj(h) && typeof h["entity"] === "string" && h["entity"] ? { entity: h["entity"], attribute: typeof h["attribute"] === "string" ? h["attribute"] : "" } : null,
  };
}

function layTou(under: Tariff | null, raw: unknown, planner: string): Tariff {
  const t = touOf(under);
  const x = isObj(raw) ? raw : {};
  const n = (v: unknown, d: number) => (v === undefined ? d : typeof v === "number" ? v : 0);
  const r = x["rates"] === null ? { off_peak: 0, mid_peak: 0, peak: 0 } : isObj(x["rates"]) ? x["rates"] : {};
  const tou: Tou = {
    midpeak_start: n(x["midpeak_start"], t.midpeak_start),
    peak_start: n(x["peak_start"], t.peak_start),
    peak_end: n(x["peak_end"], t.peak_end),
    rates: { off_peak: n(r["off_peak"], t.rates.off_peak), mid_peak: n(r["mid_peak"], t.rates.mid_peak), peak: n(r["peak"], t.rates.peak) },
    daily_charge: n(x["daily_charge"], t.daily_charge),
  };
  return tariffFromTou(tou, under?.holidays ?? (planner ? { entity: planner, attribute: "holiday_today" } : null));
}

const kindOf = (o: unknown, ...ks: string[]): MeterKind => (dig(o, ...ks, "kind") === "cumulative" ? "cumulative" : "daily_total");

function derive(v: Record<string, unknown>, nameOf: (id: string) => string): HearthConfig {
  const D = DEFAULTS;
  const sec = (k: string) => (isObj(v[k]) ? (v[k] as Record<string, unknown>) : null);
  const E = sec("energy");
  const C = sec("climate");
  const M = sec("music");
  const H = sec("house");
  const R = sec("rest");
  const named = (t: Thing): Named => ({ entity: t.entity, name: t.name ?? nameOf(t.entity) });
  const things = (o: unknown, k: string): Named[] => ((dig(o, k) as Thing[] | undefined) ?? []).map(named);

  const places = settleCells((Array.isArray(v["places"]) ? v["places"] : []) as PlaceRead[]);
  const kind = (k: "doors" | "windows" | "lights" | "locks") =>
    ordered(
      once(places.flatMap((p) => p[k].map((t) => ({ ...named(t), at: p.name }))), "House"),
      (x) => x.entity,
      dig(H, "order"),
    );
  const locks = kind("locks");
  const lock: Named = locks[0] ? { entity: locks[0].entity, name: locks[0].name } : { entity: "", name: "" };
  const rooms: Room[] = ordered(
    places.filter((p) => p.temperature.length).map((p) => ({ name: p.name, entity: [...p.temperature] })),
    (r) => r.name,
    dig(C, "order"),
  );
  const players = ordered(
    once(places.flatMap((p) => p.speakers.map((s) => ({ entity: s.entity, name: s.name ?? p.name, at: p.name }))), "Music"),
    (x) => x.entity,
    dig(M, "order"),
  );
  const speaker_places: Place[] = [];
  for (const p of places) {
    for (const s of p.speakers) {
      const room = s.name ?? p.name;
      if (!speaker_places.some((x) => x.name === room)) speaker_places.push({ name: room, floor: p.floor, row: p.row, col: p.col, things: [] });
    }
  }

  const B = dig(E, "battery");
  const gauge = str(B, "soc");
  const packs = ((dig(B, "packs") as Array<Record<string, unknown>> | undefined) ?? []).map((p) => ({
    entity: p["soc"] as string,
    energy: str(p, "energy"),
    name: typeof p["name"] === "string" && p["name"] ? p["name"] : nameOf(p["soc"] as string),
    cycles: str(p, "cycles"),
    temperature: str(p, "temperature"),
    capacity: nr(p, "capacity") ?? 0,
  }));
  const band = (k: string): CostBand => ({ cost: str(E, "today", "bands", k, "cost"), used: str(E, "today", "bands", k, "used") });
  const planner = str(E, "planner");
  const written = tariffOf(dig(E, "tariff"));
  const tariff = dig(E, "tou") !== undefined ? layTou(written, dig(E, "tou"), planner) : written;
  const GP = dig(E, "grid_power");
  const solarT = dig(E, "today", "solar");
  const meterT = typeof solarT === "string" && solarT !== "integrate" ? solarT : "";
  const zw = (dig(C, "zones") as Array<Record<string, unknown>> | undefined) ?? [];
  const tw = (dig(C, "thermostat") as string[] | undefined) ?? [];
  const zones: Zone[] = (zw.length ? zw : tw.length ? [{ thermostat: tw }] : []).map((z) => {
    const t = [...(z["thermostat"] as string[])];
    return { name: typeof z["name"] === "string" && z["name"] ? z["name"] : nameOf(t[0]!), thermostat: t };
  });
  const acsRaw = (dig(C, "acs") as Array<Thing & { running_from_mode?: boolean }> | undefined) ?? [];

  return {
    type: typeof v["type"] === "string" ? v["type"] : D.type,
    theme: (dig(v, "theme") as HearthConfig["theme"] | undefined) ?? D.theme,
    wall: (dig(v, "wall") as boolean | undefined) ?? D.wall,
    colors: { ...D.colors, ...((dig(v, "colors") as Record<string, string> | undefined) ?? {}) },
    sky_colors: { ...D.sky_colors, ...((dig(v, "sky_colors") as Record<string, string> | undefined) ?? {}) },
    play_room: str(M, "play_room"),
    unlock: (dig(v, "unlock") as boolean | undefined) ?? D.unlock,
    rest_after: nr(v, "rest_after") ?? D.rest_after,
    paused_hours: nr(M, "paused_hours") ?? D.paused_hours,
    silent_hours: nr(H, "silent_hours") ?? D.silent_hours,
    rail_min_stage: nr(v, "rail_min_stage") ?? D.rail_min_stage,
    height: (dig(v, "height") as string | undefined) ?? D.height,
    waits: { lock: nr(v, "waits", "lock") ?? D.waits.lock, light: nr(v, "waits", "light") ?? D.waits.light, media_player: nr(v, "waits", "media_player") ?? D.waits.media_player },
    hold: nr(v, "hold") ?? D.hold,
    backgrounds: v["rest"] === null || (R && R["backgrounds"] === null) ? "" : ((dig(R, "backgrounds") as string | undefined) ?? D.backgrounds),
    bg: (dig(v, "bg") as boolean | undefined) ?? D.bg,
    bg_minutes: nr(R, "bg_minutes") ?? D.bg_minutes,
    entities: {
      plan: planner,
      gauge,
      grid_in: str(E, "inverter", "ac_in"),
      inverter_out: str(E, "inverter", "ac_out"),
      solar_in: str(E, "solar_power") || str(E, "inverter", "dc_in"),
      usable: str(B, "usable"),
      packs,
      ac500_pack: { name: typeof dig(B, "name") === "string" ? (dig(B, "name") as string) : gauge ? nameOf(gauge) : "", capacity: nr(B, "capacity") ?? 0 },
      mains: str(E, "mains"),
      solar_forecast_now: str(E, "forecast", "now"),
      solar_tomorrow: str(E, "forecast", "tomorrow"),
      solar_left: str(E, "forecast", "remaining"),
      solar_forecast: str(E, "forecast", "today"),
      grid_today: str(E, "today", "grid", "entity"),
      cost_today: str(E, "today", "cost", "entity"),
      cost: { off_peak: band("off_peak"), mid_peak: band("mid_peak"), peak: band("peak") },
      circuits: things(E, "circuits"),
      thermostat: [...(zones[0]?.thermostat ?? [])],
      acs: acsRaw.map((t) => named({ entity: t.entity, ...(t.name ? { name: t.name } : {}) })),
      rooms,
      outside: str(C, "outside"),
      air: { co2: str(C, "air", "co2"), humidity: str(C, "air", "humidity"), aqi: str(C, "air", "aqi") },
      players,
      doors: kind("doors"),
      windows: kind("windows"),
      lock,
      locks,
      lights: kind("lights"),
      night_lights: ((dig(H, "night_lights") as NightLight[] | undefined) ?? []).map((x) => ({ ...x })),
      sun: v["sun"] === undefined ? "sun.sun" : str(v, "sun"),
      weather: str(v, "weather"),
    },
    energy: {
      topology: (dig(E, "topology") as EnergyCfg["topology"] | undefined) ?? ("" as EnergyCfg["topology"]),
      grid: typeof GP === "string" ? GP : "",
      grid_import: str(GP, "import"),
      grid_export: str(GP, "export"),
      home: str(E, "home_power"),
      battery_power: str(B, "power"),
      battery: false,
      today: { grid: kindOf(E, "today", "grid"), cost: kindOf(E, "today", "cost"), solar: meterT ? "meter" : "integrate", solar_meter: meterT },
      forecast: dig(E, "forecast") === "energy" ? "energy" : "none",
      tariff,
      peak: { health: str(E, "peak_shaver", "health"), forecast: str(E, "peak_shaver", "peak_end_forecast"), summary: str(E, "peak_shaver", "plan_summary") },
    },
    climate: { zones, from_mode: acsRaw.filter((a) => a.running_from_mode).map((a) => a.entity) },
    music: { provider: (dig(M, "provider") as MusicCfg["provider"] | undefined) ?? "auto" },
    places: places.map((p) => ({
      name: p.name,
      floor: p.floor,
      row: p.row,
      col: p.col,
      things: [...new Set([...p.doors, ...p.windows, ...p.locks, ...p.lights].map((t) => t.entity))],
    })),
    speaker_places,
    show: { energy: true, climate: true, music: true, house: true },
  };
}

function applyOld(cfg: HearthConfig, old: Record<string, unknown>, nameOf: (id: string) => string): HearthConfig {
  const out: HearthConfig = { ...cfg, entities: { ...cfg.entities } };
  const named = (t: Thing): Named => ({ entity: t.entity, name: t.name ?? nameOf(t.entity) });
  const over = (cur: unknown, x: unknown, empty: unknown): unknown => {
    if (x === undefined) return cur;
    if (x === null) return empty;
    if (isObj(cur) && isObj(x) && isObj(empty)) {
      const o: Record<string, unknown> = { ...cur };
      for (const k of Object.keys(empty)) o[k] = over(cur[k], x[k], empty[k]);
      return o;
    }
    return x;
  };
  const E0 = emptyEntities();
  const ents = old["entities"];
  const things = ["circuits", "acs", "players", "doors", "windows", "lights"];
  for (const k of Object.keys(E0) as Array<keyof Entities>) {
    const x = ents === null ? null : isObj(ents) ? ents[k] : undefined;
    if (x === undefined) continue;
    let val: unknown = x;
    if (x !== null && things.includes(k)) val = (x as Thing[]).map(named);
    else if (x !== null && k === "lock") val = named(x as Thing);
    else if (x !== null && k === "packs") val = (x as Array<Record<string, unknown>>).map((p) => ({ entity: p["soc"] as string, energy: str(p, "energy"), name: typeof p["name"] === "string" && p["name"] ? p["name"] : nameOf(p["soc"] as string), cycles: str(p, "cycles"), temperature: str(p, "temperature"), capacity: nr(p, "capacity") ?? 0 }));
    else if (x !== null && k === "rooms") val = (x as Array<{ name: string | null; entity: string[] }>).map((r) => ({ name: r.name ?? nameOf(r.entity[0]!), entity: r.entity }));
    else if (x !== null && k === "night_lights") val = (x as NightLight[]).map((n) => ({ ...n }));
    (out.entities as unknown as Record<string, unknown>)[k] = over(cfg.entities[k], val, E0[k]);
  }
  if (ents === null || (isObj(ents) && ents["thermostat"] !== undefined)) {
    const t = out.entities.thermostat;
    out.climate = { ...out.climate, zones: t.length ? [{ name: nameOf(t[0]!), thermostat: [...t] }] : [] };
  }
  if (ents === null || (isObj(ents) && ents["acs"] !== undefined)) out.climate = { ...out.climate, from_mode: out.entities.acs.map((a) => a.entity) };
  if (ents === null || (isObj(ents) && ents["lock"] !== undefined)) out.entities.locks = out.entities.lock.entity ? [{ ...out.entities.lock }] : [];
  if (old["tou"] !== undefined) out.energy = { ...cfg.energy, tariff: old["tou"] === null ? null : layTou(cfg.energy.tariff, old["tou"], out.entities.plan) };
  const placed = (x: unknown): Place[] => ((x as OldPlace[] | null) ?? []).map((p) => ({ name: p.name, floor: p.floor, row: p.row, col: p.col, things: [...p.things] }));
  if (old["places"] !== undefined) out.places = placed(old["places"]);
  if (old["speaker_places"] !== undefined) out.speaker_places = placed(old["speaker_places"]);
  const D = DEFAULTS;
  if (old["play_room"] !== undefined) out.play_room = (old["play_room"] as string | null) ?? "";
  if (old["paused_hours"] !== undefined) out.paused_hours = (old["paused_hours"] as number | null) ?? D.paused_hours;
  if (old["silent_hours"] !== undefined) out.silent_hours = (old["silent_hours"] as number | null) ?? D.silent_hours;
  if (old["backgrounds"] !== undefined) out.backgrounds = (old["backgrounds"] as string | null) ?? "";
  if (old["bg_minutes"] !== undefined) out.bg_minutes = (old["bg_minutes"] as number | null) ?? D.bg_minutes;
  return out;
}

function emptyEntities(): Entities {
  const band = { cost: "", used: "" };
  return {
    plan: "",
    gauge: "",
    grid_in: "",
    inverter_out: "",
    solar_in: "",
    usable: "",
    packs: [],
    ac500_pack: { name: "", capacity: 0 },
    mains: "",
    solar_forecast_now: "",
    solar_tomorrow: "",
    solar_left: "",
    solar_forecast: "",
    grid_today: "",
    cost_today: "",
    cost: { off_peak: { ...band }, mid_peak: { ...band }, peak: { ...band } },
    circuits: [],
    thermostat: [],
    acs: [],
    rooms: [],
    outside: "",
    air: { co2: "", humidity: "", aqi: "" },
    players: [],
    doors: [],
    windows: [],
    lock: { entity: "", name: "" },
    locks: [],
    lights: [],
    night_lights: [],
    sun: "",
    weather: "",
  };
}

function settle(cfg: HearthConfig, v2: Record<string, unknown>): HearthConfig {
  const e = cfg.entities;
  if (!e.players.length && cfg.play_room) e.players = [{ entity: cfg.play_room, name: readable(cfg.play_room) }];
  const P = (cfg.energy = { ...cfg.energy, today: { ...cfg.energy.today } });
  if (!P.topology) P.topology = e.grid_in || e.inverter_out ? "inline_inverter" : "grid_tied";
  P.battery = !!(e.gauge || e.packs.length || e.usable || P.battery_power);
  if (P.forecast !== "energy") P.forecast = e.solar_forecast_now || e.solar_forecast || e.solar_left || e.solar_tomorrow ? "sensors" : "none";
  const has: Record<TileKey, boolean> = {
    energy: ENERGY_IDS.some((k) => !!e[k]) || e.packs.length > 0 || e.circuits.length > 0 || !!(P.grid || P.grid_import || P.grid_export || P.home || P.battery_power || P.today.solar_meter),
    climate: e.thermostat.length > 0 || e.acs.length > 0 || e.rooms.length > 0,
    music: e.players.length > 0,
    house: e.doors.length > 0 || e.windows.length > 0 || e.lights.length > 0 || e.locks.length > 0 || !!e.lock.entity,
  };
  const show = {} as Record<TileKey, boolean>;
  for (const k of ["energy", "climate", "music", "house"] as const) show[k] = v2[k] !== null && has[k];
  const E0 = emptyEntities();
  const clear = (...ks: Array<keyof Entities>) => {
    for (const k of ks) (e as unknown as Record<string, unknown>)[k] = E0[k];
  };
  if (!show.energy) {
    clear(...ENERGY_IDS, "packs", "ac500_pack", "cost", "circuits");
    cfg.energy = { ...P, grid: "", grid_import: "", grid_export: "", home: "", battery_power: "", battery: false, today: { grid: "daily_total", cost: "daily_total", solar: "integrate", solar_meter: "" }, forecast: "none", tariff: null };
  }
  if (!show.climate) {
    clear("thermostat", "acs", "rooms", "outside", "air");
    cfg.climate = { zones: [], from_mode: [] };
  }
  if (!show.music) {
    clear("players");
    cfg.speaker_places = [];
    cfg.play_room = "";
  } else if (!cfg.play_room) cfg.play_room = e.players[0]!.entity;
  if (!show.house) clear("doors", "windows", "lock", "locks", "lights", "night_lights");
  cfg.show = show;
  return cfg;
}

const OLD_KEYS: Record<FoundSection, string[]> = {
  places: ["doors", "windows", "lock", "lights", "players", "rooms"],
  weather: ["weather"],
  climate: ["thermostat", "acs", "outside", "air"],
  energy: [...ENERGY_IDS, "packs", "ac500_pack", "cost", "circuits"],
};

export function mergePlaces(under: unknown, over: unknown): unknown[] {
  const key = (p: unknown) => (isObj(p) && typeof p["name"] === "string" ? p["name"].trim().toLowerCase() : null);
  const out: unknown[] = (Array.isArray(under) ? under : []).map((p) => (isObj(p) ? { ...p } : p));
  for (const x of Array.isArray(over) ? over : [over]) {
    const k = key(x);
    const i = k ? out.findIndex((p) => key(p) === k) : -1;
    if (i < 0 || !isObj(x)) out.push(x);
    else if (x["remove"] === true) out.splice(i, 1);
    else {
      const { remove: _r, name: _n, ...rest } = x;
      out[i] = { ...(out[i] as Record<string, unknown>), ...rest };
    }
  }
  return out;
}

function layers(raw: Record<string, unknown> | undefined) {
  const r = isObj(raw) ? raw : {};
  const p = r["preset"];
  let preset = DEFAULT_PRESET;
  if (typeof p === "string" && p && Object.prototype.hasOwnProperty.call(PRESETS, p)) preset = p;
  else if (p !== undefined && p !== null) warn(`preset ${JSON.stringify(p)} is not one of ${Object.keys(PRESETS).join(", ")}: ${DEFAULT_PRESET} is used`);
  const d = r["discover"];
  if (d !== undefined && d !== null && typeof d !== "boolean") warn("discover should be true or false (ignored)");
  const discover = d === true || ((d === undefined || d === null || typeof d !== "boolean") && (p === undefined || p === null));
  const colorNames = Object.keys(DEFAULTS.colors);
  const skyNames = Object.keys(DEFAULTS.sky_colors);
  const m = r["merge"];
  if (m !== undefined && m !== null && typeof m !== "boolean") warn("merge should be true or false (ignored)");
  let y = r;
  let pending: unknown;
  if (m === true && r["places"] !== undefined && r["places"] !== null) {
    const under = PRESETS[preset]?.places;
    if (Array.isArray(under) && under.length) y = { ...r, places: mergePlaces(under, r["places"]) };
    else {
      pending = r["places"];
      const { places: _p, ...rest } = r;
      y = rest;
    }
  }
  const base = readLayer(PRESETS[preset], colorNames, skyNames);
  const yaml = readLayer(y, colorNames, skyNames);
  const v2 = merge(base.v2, yaml.v2) as Record<string, unknown>;
  const old = merge(base.old, yaml.old) as Record<string, unknown>;
  const ents = old["entities"];
  const free = (k: FoundSection) =>
    (v2[k] === undefined || (m === true && k !== "places" && base.v2[k] === undefined && isObj(yaml.v2[k]))) &&
    ents !== null &&
    !(isObj(ents) && OLD_KEYS[k].some((x) => ents[x] !== undefined)) &&
    !(k === "places" && (old["places"] !== undefined || old["speaker_places"] !== undefined)) &&
    !(k === "energy" && old["tou"] !== undefined);
  const open: FoundSection[] = discover ? FOUND_SECTIONS.filter(free) : [];
  return { r, colorNames, skyNames, v2, old, open, pending };
}

export function discoverable(raw: Record<string, unknown> | undefined): FoundSection[] {
  return layers(raw).open;
}

export function resolveConfig(raw: Record<string, unknown> | undefined, names?: Namer, found?: HearthYaml | Record<string, unknown> | null): HearthConfig {
  const { colorNames, skyNames, v2, old, open, pending } = layers(raw);
  if (open.length && found) {
    const f = readLayer(found, colorNames, skyNames).v2;
    for (const k of open) if (f[k] !== undefined && f[k] !== null) v2[k] = v2[k] === undefined ? f[k] : merge(f[k], v2[k]);
  }
  if (pending !== undefined) {
    const under = open.includes("places") && isObj(found) && Array.isArray(found["places"]) ? found["places"] : [];
    const p = readLayer({ places: mergePlaces(under, pending) }, colorNames, skyNames);
    if (p.v2["places"] !== undefined) v2["places"] = p.v2["places"];
    else if (p.old["places"] !== undefined) old["places"] = p.old["places"];
  }
  const nameOf = (id: string) => names?.(id) ?? readable(id);
  return settle(applyOld(derive(v2, nameOf), old, nameOf), v2);
}

const listed = new WeakMap<HearthConfig, Array<{ key: string; id: string }>>();

export function configured(cfg: HearthConfig): Array<{ key: string; id: string }> {
  const had = listed.get(cfg);
  if (had) return had;
  const E = cfg.entities;
  const out: Array<{ key: string; id: string }> = [];
  const seen = new Set<string>();
  const add = (key: string, id: string) => {
    if (!id || seen.has(id)) return;
    seen.add(id);
    out.push({ key, id });
  };
  const place = (id: string, kind: string) => {
    const p = cfg.places.find((x) => x.things.includes(id));
    return p ? `places[${p.name}].${kind}` : `house.${kind}`;
  };
  E.doors.forEach((x) => add(place(x.entity, "doors"), x.entity));
  E.windows.forEach((x) => add(place(x.entity, "windows"), x.entity));
  E.locks.forEach((x) => add(place(x.entity, "lock"), x.entity));
  E.lights.forEach((x) => add(place(x.entity, "lights"), x.entity));
  E.night_lights.forEach((x) => add("house.night_lights", x.entity));
  E.rooms.forEach((r) => r.entity.forEach((id) => add(`places[${r.name}].temperature`, id)));
  E.players.forEach((x) => add(`speakers (${x.name})`, x.entity));
  add("music.play_room", cfg.play_room);
  E.thermostat.forEach((id) => add("climate.thermostat", id));
  cfg.climate.zones.forEach((z, i) => z.thermostat.forEach((id) => add(`climate.zones[${i}].thermostat`, id)));
  E.acs.forEach((x) => add("climate.acs", x.entity));
  add("climate.outside", E.outside);
  for (const k of ["co2", "humidity", "aqi"] as const) add(`climate.air.${k}`, E.air[k]);
  const P = cfg.energy;
  const energy: Array<[string, string]> = [
    ["planner", E.plan],
    ["peak_shaver.health", P.peak.health],
    ["peak_shaver.peak_end_forecast", P.peak.forecast],
    ["peak_shaver.plan_summary", P.peak.summary],
    ["inverter.ac_in", E.grid_in],
    ["inverter.ac_out", E.inverter_out],
    [P.topology === "grid_tied" ? "solar_power" : "inverter.dc_in", E.solar_in],
    ["mains", E.mains],
    ["grid_power", P.grid],
    ["grid_power.import", P.grid_import],
    ["grid_power.export", P.grid_export],
    ["home_power", P.home],
    ["battery.power", P.battery_power],
    ["today.solar", P.today.solar_meter],
    ["tariff.holidays", P.tariff?.holidays?.entity ?? ""],
    ["battery.soc", E.gauge],
    ["battery.usable", E.usable],
    ["forecast.now", E.solar_forecast_now],
    ["forecast.today", E.solar_forecast],
    ["forecast.remaining", E.solar_left],
    ["forecast.tomorrow", E.solar_tomorrow],
    ["today.grid", E.grid_today],
    ["today.cost", E.cost_today],
  ];
  for (const b of ["off_peak", "mid_peak", "peak"] as const) energy.push([`today.bands.${b}.cost`, E.cost[b].cost], [`today.bands.${b}.used`, E.cost[b].used]);
  E.packs.forEach((p, i) => {
    for (const [k, id] of [["soc", p.entity], ["energy", p.energy], ["cycles", p.cycles], ["temperature", p.temperature]] as const) energy.push([`battery.packs[${i}].${k}`, id]);
  });
  E.circuits.forEach((c) => energy.push(["circuits", c.entity]));
  for (const [k, id] of energy) add(`energy.${k}`, id);
  add("weather", E.weather);
  add("sun", E.sun);
  listed.set(cfg, out);
  return out;
}

export function deviceSettings(
  query: string,
  saved: string | null,
  players: Named[],
): { over: Record<string, unknown>; keep: string | null | undefined } {
  const q = new URLSearchParams(query);
  let keep: string | null | undefined;
  let src: Record<string, string> = {};
  if (q.get("wall") === "0") keep = null;
  else if (["wall", "room", "unlock", "rest", "bg"].some((k) => q.has(k))) {
    for (const k of ["wall", "room", "unlock", "rest", "bg"]) if (q.has(k)) src[k] = q.get(k) ?? "";
    keep = JSON.stringify(src);
  } else if (saved) {
    try {
      src = JSON.parse(saved) as Record<string, string>;
    } catch {
      src = {};
    }
  }
  const over: Record<string, unknown> = {};
  if (src["wall"] !== undefined) over["wall"] = src["wall"] !== "0";
  if (src["room"]) {
    const want = src["room"].toLowerCase().replace(/[^a-z]/g, "");
    const p = players.find((x) => x.name.toLowerCase().replace(/[^a-z]/g, "") === want);
    if (p) over["play_room"] = p.entity;
  }
  if (src["unlock"] !== undefined) over["unlock"] = src["unlock"] !== "0";
  if (src["rest"] && Number(src["rest"]) > 0) over["rest_after"] = Number(src["rest"]);
  if (src["bg"] !== undefined) over["bg"] = src["bg"] !== "0";
  return { over, keep };
}
