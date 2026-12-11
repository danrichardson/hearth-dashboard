import type { ColorToken, Floor } from "./config";


export type ThingYaml = string | { entity: string; name?: string };
export type EntitiesYaml = string | string[];

export interface PlaceYaml {
  name: string;
  floor: Floor;
  row?: number;
  col?: number;
  doors?: ThingYaml[];
  windows?: ThingYaml[];
  garage?: ThingYaml[];
  lights?: ThingYaml[];
  lock?: ThingYaml | ThingYaml[];
  temperature?: EntitiesYaml;
  speakers?: ThingYaml[];
  remove?: boolean;
}

export interface PackYaml {
  soc: string;
  energy?: string;
  name?: string;
  cycles?: string;
  temperature?: string;
  capacity?: number;
}

export interface BandYaml {
  cost?: string;
  used?: string;
}

export interface TouYaml {
  midpeak_start?: number;
  peak_start?: number;
  peak_end?: number;
  rates?: { off_peak?: number; mid_peak?: number; peak?: number };
  daily_charge?: number;
}

export interface TariffBandYaml {
  name?: string;
  rate: number;
  from?: number | string;
  to?: number | string;
  days?: string | string[];
}

export interface TariffYaml {
  bands?: TariffBandYaml[];
  daily_charge?: number;
  daily_charge_in_bands?: boolean;
  holidays?: string | { entity: string; attribute?: string };
}

export type MeterYaml = string | { entity?: string; kind?: "daily_total" | "cumulative" };

export interface EnergyYaml {
  topology?: "inline_inverter" | "grid_tied";
  planner?: string;
  peak_shaver?: { health?: string; peak_end_forecast?: string; plan_summary?: string };
  inverter?: { ac_in?: string; ac_out?: string; dc_in?: string };
  mains?: string;
  grid_power?: string | { import?: string; export?: string };
  solar_power?: string;
  home_power?: string;
  battery?: { soc?: string; power?: string; usable?: string; name?: string; capacity?: number; packs?: PackYaml[] };
  forecast?: { now?: string; today?: string; remaining?: string; tomorrow?: string } | "energy";
  today?: { grid?: MeterYaml; cost?: MeterYaml; solar?: string; bands?: { off_peak?: BandYaml; mid_peak?: BandYaml; peak?: BandYaml } };
  circuits?: ThingYaml[];
  tariff?: TariffYaml;
  tou?: TouYaml;
}

export interface ZoneYaml {
  name?: string;
  thermostat: EntitiesYaml;
}

export type AcYaml = string | { entity: string; name?: string; running_from_mode?: boolean };

export interface ClimateYaml {
  thermostat?: EntitiesYaml;
  zones?: Array<ZoneYaml | string>;
  acs?: AcYaml[];
  outside?: string;
  air?: { co2?: string; humidity?: string; aqi?: string };
  order?: string[];
}

export interface MusicYaml {
  provider?: "auto" | "sonos" | "basic";
  play_room?: string;
  paused_hours?: number;
  order?: string[];
}

export interface NightLightYaml {
  entity: string;
  before_sunset?: number;
  after_sunrise?: number;
}

export interface HouseYaml {
  night_lights?: Array<string | NightLightYaml>;
  silent_hours?: number;
  order?: string[];
}

export interface RestYaml {
  backgrounds?: string;
  bg_minutes?: number;
}

export interface HearthYaml {
  type?: string;
  preset?: string;
  discover?: boolean;
  merge?: boolean;
  theme?: "auto" | "dark" | "light";
  wall?: boolean;
  unlock?: boolean;
  rest_after?: number;
  hold?: number;
  waits?: { lock?: number; light?: number; media_player?: number };
  height?: string;
  colors?: Partial<Record<ColorToken, string>>;
  sky_colors?: Record<string, string>;
  rail_min_stage?: number;
  bg?: boolean;
  places?: PlaceYaml[] | null;
  weather?: string | null;
  sun?: string | null;
  energy?: EnergyYaml | null;
  climate?: ClimateYaml | null;
  music?: MusicYaml | null;
  house?: HouseYaml | null;
  rest?: RestYaml | null;
}


const warned = new Set<string>();
let sink: string[] | null = null;

export function warn(msg: string): void {
  if (sink) {
    if (!sink.includes(msg)) sink.push(msg);
    return;
  }
  if (warned.has(msg)) return;
  warned.add(msg);
  console.warn(`hearth-card: ${msg}`);
}

export function collectWarnings(fn: () => void): string[] {
  const was = sink;
  const out: string[] = [];
  sink = out;
  try {
    fn();
  } finally {
    sink = was;
  }
  return out;
}

export function resetWarnings(): void {
  warned.clear();
}


export type Reader<T> = (v: unknown, at: string) => T | undefined;

export interface Shape {
  keys?: Record<string, Reader<unknown>>;
  item?: Reader<unknown>;
}

function shaped<R>(r: R, shape: Shape): R {
  (r as { shape?: Shape }).shape = shape;
  return r;
}

export const shapeOf = (r: Reader<unknown>): Shape | undefined => (r as { shape?: Shape }).shape;

export const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);

function bad(at: string, want: string): undefined {
  warn(`${at} should be ${want} (ignored)`);
  return undefined;
}

export const text: Reader<string> = (v, at) => (typeof v === "string" ? v : bad(at, "text"));
export const entity: Reader<string> = (v, at) => (typeof v === "string" ? v : bad(at, "an entity id"));
export const num: Reader<number> = (v, at) => (typeof v === "number" && Number.isFinite(v) ? v : bad(at, "a number"));
export const flag: Reader<boolean> = (v, at) => (typeof v === "boolean" ? v : bad(at, "true or false"));

export function oneOf<T extends string>(...xs: T[]): Reader<T> {
  return (v, at) => (xs.includes(v as T) ? (v as T) : bad(at, `one of ${xs.join(", ")}`));
}

export function atLeast(min: number): Reader<number> {
  return (v, at) => (typeof v === "number" && Number.isFinite(v) && v >= min ? v : bad(at, `a number of at least ${min}`));
}

export function cell(max: number): Reader<number> {
  return (v, at) => (typeof v === "number" && Number.isInteger(v) && v >= 0 && v <= max ? v : bad(at, `a whole number from 0 to ${max}`));
}

export interface Thing {
  entity: string;
  name?: string;
}

export const thing: Reader<Thing> = shaped<Reader<Thing>>((v, at) => {
  if (typeof v === "string") return v ? { entity: v } : bad(at, "an entity id");
  if (isObj(v) && typeof v["entity"] === "string" && v["entity"]) {
    unknown(v, ["entity", "name"], at);
    const name = v["name"];
    if (name !== undefined && name !== null && typeof name !== "string") bad(`${at}.name`, "text");
    return typeof name === "string" && name ? { entity: v["entity"], name } : { entity: v["entity"] };
  }
  return bad(at, "an entity id or {entity, name}");
}, { keys: { entity, name: text } });

export function list<T>(item: Reader<T>): Reader<T[]> {
  return shaped<Reader<T[]>>((v, at) => {
    const xs = Array.isArray(v) ? v : [v];
    const out: T[] = [];
    xs.forEach((x, i) => {
      if (x === null || x === undefined) return;
      const r = item(x, Array.isArray(v) ? `${at}[${i}]` : at);
      if (r !== undefined) out.push(r);
    });
    return out;
  }, { item });
}

export function unknown(v: Record<string, unknown>, keys: string[], at: string): void {
  for (const k of Object.keys(v)) if (!keys.includes(k)) warn(`unknown key ${at ? `${at}.` : ""}${k} (ignored)`);
}

export function group(shape: Record<string, Reader<unknown>>): Reader<Record<string, unknown>> {
  return shaped<Reader<Record<string, unknown>>>((v, at) => {
    if (!isObj(v)) return bad(at, "a group of keys");
    unknown(v, Object.keys(shape), at);
    const out: Record<string, unknown> = {};
    for (const [k, read] of Object.entries(shape)) {
      const x = v[k];
      if (x === undefined) continue;
      if (x === null) {
        out[k] = null;
        continue;
      }
      const r = read(x, at ? `${at}.${k}` : k);
      if (r !== undefined) out[k] = r;
    }
    return out;
  }, { keys: shape });
}

export function colors(names: string[]): Reader<Record<string, string>> {
  return shaped<Reader<Record<string, string>>>((v, at) => {
    if (!isObj(v)) return bad(at, "a group of colours");
    const out: Record<string, string> = {};
    for (const [k, c] of Object.entries(v)) {
      if (!names.includes(k)) warn(`unknown key ${at}.${k} (ignored)`);
      else if (typeof c === "string" && /^#[0-9a-f]{6}$/i.test(c)) out[k] = c;
      else if (c !== null) bad(`${at}.${k}`, "a colour like #1f4a8a");
    }
    return out;
  }, { keys: Object.fromEntries(names.map((n) => [n, text])) });
}


export const FLOORS: Floor[] = ["upstairs", "main", "basement"];

export interface PlaceRead {
  name: string;
  floor: Floor;
  row: number;
  col: number;
  doors: Thing[];
  windows: Thing[];
  lights: Thing[];
  locks: Thing[];
  temperature: string[];
  speakers: Thing[];
}

const PLACE_SHAPE: Record<string, Reader<unknown>> = {
  name: text,
  floor: oneOf(...FLOORS),
  row: cell(9),
  col: cell(2),
  doors: list(thing),
  windows: list(thing),
  garage: list(thing),
  lights: list(thing),
  lock: list(thing),
  temperature: list(entity),
  speakers: list(thing),
  remove: flag,
};
const PLACE_KEYS = Object.keys(PLACE_SHAPE);
const CARRIES = ["doors", "windows", "garage", "lights", "lock", "temperature", "speakers"];

const place: Reader<PlaceRead> = shaped<Reader<PlaceRead>>((v, at) => {
  if (!isObj(v)) return bad(at, "a place: {name, floor, row, col, ...}");
  unknown(v, PLACE_KEYS, at);
  if (typeof v["name"] !== "string" || !v["name"]) return bad(`${at}.name`, "the place's name");
  if (v["remove"] === true) return undefined;
  const floor = v["floor"] === undefined || v["floor"] === null ? "main" : oneOf(...FLOORS)(v["floor"], `${at}.floor`);
  if (!floor) return undefined;
  const pos = (k: string, max: number, d: number) => (v[k] === undefined || v[k] === null ? d : (cell(max)(v[k], `${at}.${k}`) ?? d));
  const things = (k: string) => (v[k] === undefined || v[k] === null ? [] : (list(thing)(v[k], `${at}.${k}`) ?? []));
  return {
    name: v["name"],
    floor,
    row: pos("row", 9, 0),
    col: pos("col", 2, 1),
    doors: [...things("doors"), ...things("garage")],
    windows: things("windows"),
    lights: things("lights"),
    locks: things("lock"),
    temperature: v["temperature"] === undefined || v["temperature"] === null ? [] : (list(entity)(v["temperature"], `${at}.temperature`) ?? []),
    speakers: things("speakers"),
  };
}, { keys: PLACE_SHAPE });

export interface OldPlace {
  name: string;
  floor: Floor;
  row: number;
  col: number;
  things: string[];
}

const oldPlace: Reader<OldPlace> = (v, at) => {
  if (!isObj(v)) return bad(at, "a place: {name, floor, row, col, things}");
  unknown(v, ["name", "floor", "row", "col", "things"], at);
  if (typeof v["name"] !== "string" || !v["name"]) return bad(`${at}.name`, "the place's name");
  const floor = oneOf(...FLOORS)(v["floor"], `${at}.floor`);
  if (!floor) return undefined;
  const pos = (k: string, max: number, d: number) => (v[k] === undefined || v[k] === null ? d : (cell(max)(v[k], `${at}.${k}`) ?? d));
  return { name: v["name"], floor, row: pos("row", 9, 0), col: pos("col", 2, 1), things: v["things"] === undefined || v["things"] === null ? [] : (list(entity)(v["things"], `${at}.things`) ?? []) };
};

const PACK_SHAPE = { soc: entity, energy: entity, name: text, cycles: entity, temperature: entity, capacity: num };
export const pack: Reader<Record<string, unknown>> = shaped<Reader<Record<string, unknown>>>((v, at) => {
  if (typeof v === "string") return v ? { soc: v } : bad(at, "a pack");
  if (!isObj(v)) return bad(at, "a pack: {soc, energy, name, cycles, temperature, capacity}");
  const soc = v["soc"] ?? v["entity"];
  if (typeof soc !== "string" || !soc) return bad(`${at}.soc`, "the pack's charge (an entity id)");
  const r = group({ ...PACK_SHAPE, entity })(v, at) ?? {};
  delete r["entity"];
  return { ...r, soc };
}, { keys: PACK_SHAPE });

type NightRead = { entity: string; before_sunset: number; after_sunrise: number };
const nightLight: Reader<NightRead> = shaped<Reader<NightRead>>((v, at) => {
  if (typeof v === "string") return v ? { entity: v, before_sunset: 0, after_sunrise: 0 } : bad(at, "a light");
  if (!isObj(v) || typeof v["entity"] !== "string" || !v["entity"]) return bad(at, "{entity, before_sunset, after_sunrise}");
  const r = group({ entity, before_sunset: num, after_sunrise: num })(v, at) ?? {};
  return { entity: v["entity"], before_sunset: (r["before_sunset"] as number | undefined) ?? 0, after_sunrise: (r["after_sunrise"] as number | undefined) ?? 0 };
}, { keys: { entity, before_sunset: num, after_sunrise: num } });

const band = group({ cost: entity, used: entity });
const bands = group({ off_peak: band, mid_peak: band, peak: band });
const tou = group({ midpeak_start: num, peak_start: num, peak_end: num, rates: group({ off_peak: num, mid_peak: num, peak: num }), daily_charge: num });
const air = group({ co2: entity, humidity: entity, aqi: entity });


const METER_SHAPE = { entity, kind: oneOf("daily_total", "cumulative") };
const meter: Reader<Record<string, unknown>> = shaped<Reader<Record<string, unknown>>>((v, at) => {
  if (typeof v === "string") return v ? { entity: v } : bad(at, "an entity id");
  if (!isObj(v)) return bad(at, "an entity id or {entity, kind}");
  return group(METER_SHAPE)(v, at);
}, { keys: METER_SHAPE });

const gridPower: Reader<unknown> = shaped<Reader<unknown>>((v, at) => {
  if (typeof v === "string") return v ? v : bad(at, "an entity id");
  if (!isObj(v)) return bad(at, "an entity id (+ import / - export) or {import, export}");
  return group({ import: entity, export: entity })(v, at);
}, { keys: { import: entity, export: entity } });

const forecast: Reader<unknown> = shaped<Reader<unknown>>((v, at) => {
  if (v === "energy") return v;
  if (!isObj(v)) return bad(at, "{now, today, remaining, tomorrow} or energy");
  return group({ now: entity, today: entity, remaining: entity, tomorrow: entity })(v, at);
}, { keys: { now: entity, today: entity, remaining: entity, tomorrow: entity } });

const solarToday: Reader<string> = (v, at) => (v === "integrate" || (typeof v === "string" && v.includes(".")) ? v : bad(at, "integrate or an energy meter's entity id"));

const DAY_NAMES = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
const FULL_DAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];

const days: Reader<number[]> = (v, at) => {
  const out = new Set<number>();
  for (const x of Array.isArray(v) ? v : [v]) {
    const s = typeof x === "string" ? x.trim().toLowerCase() : "";
    if (s === "weekdays") [1, 2, 3, 4, 5].forEach((d) => out.add(d));
    else if (s === "weekends") [0, 6].forEach((d) => out.add(d));
    else if (s === "every day" || s === "daily" || s === "all") [0, 1, 2, 3, 4, 5, 6].forEach((d) => out.add(d));
    else if (DAY_NAMES.includes(s)) out.add(DAY_NAMES.indexOf(s));
    else if (FULL_DAYS.includes(s)) out.add(FULL_DAYS.indexOf(s));
    else return bad(at, "weekdays, weekends, every day or day names (mon to sun)");
  }
  return [...out].sort((a, b) => a - b);
};

const hour: Reader<number> = (v, at) => {
  if (typeof v === "number" && Number.isFinite(v) && v >= 0 && v <= 24) return v;
  const m = typeof v === "string" ? /^(\d{1,2}):(\d{2})$/.exec(v.trim()) : null;
  if (m) {
    const h = Number(m[1]) + Number(m[2]) / 60;
    if (Number(m[2]) < 60 && h <= 24) return h;
  }
  return bad(at, 'an hour from 0 to 24 (17, 16.5 or "16:30")');
};

const BAND_SHAPE = { name: text, rate: num, from: hour, to: hour, days };
const tariffBand: Reader<Record<string, unknown>> = shaped<Reader<Record<string, unknown>>>((v, at) => {
  if (!isObj(v)) return bad(at, "a band: {name, rate, from, to, days}");
  const r = group(BAND_SHAPE)(v, at) ?? {};
  if (typeof r["rate"] !== "number") return bad(`${at}.rate`, "the band's price per kWh");
  if ((typeof r["from"] === "number") !== (typeof r["to"] === "number")) {
    warn(`${at} needs both from and to, or neither (every hour no other band holds): its hours are ignored`);
    delete r["from"];
    delete r["to"];
  }
  return r;
}, { keys: BAND_SHAPE });

const holidays: Reader<unknown> = shaped<Reader<unknown>>((v, at) => {
  if (typeof v === "string") return v ? { entity: v } : bad(at, "an entity id");
  if (!isObj(v) || typeof v["entity"] !== "string" || !v["entity"]) return bad(at, "an entity id or {entity, attribute}");
  return group({ entity, attribute: text })(v, at);
}, { keys: { entity, attribute: text } });

const tariff = group({ bands: list(tariffBand), daily_charge: num, daily_charge_in_bands: flag, holidays });


const zone: Reader<Record<string, unknown>> = shaped<Reader<Record<string, unknown>>>((v, at) => {
  if (typeof v === "string") return v ? { thermostat: [v] } : bad(at, "a thermostat's entity id");
  if (!isObj(v)) return bad(at, "a zone: {name, thermostat}");
  const r = group({ name: text, thermostat: list(entity) })(v, at) ?? {};
  if (!Array.isArray(r["thermostat"]) || !(r["thermostat"] as string[]).length) return bad(`${at}.thermostat`, "the zone's thermostat (an entity id, or several)");
  return r;
}, { keys: { name: text, thermostat: list(entity) } });

type AcRead = Thing & { running_from_mode?: boolean };
const ac: Reader<AcRead> = shaped<Reader<AcRead>>((v, at) => {
  if (isObj(v) && typeof v["entity"] === "string" && v["entity"]) {
    unknown(v, ["entity", "name", "running_from_mode"], at);
    const t = thing({ entity: v["entity"], ...(v["name"] !== undefined ? { name: v["name"] } : {}) }, at);
    if (!t) return undefined;
    const m = v["running_from_mode"] === undefined || v["running_from_mode"] === null ? undefined : flag(v["running_from_mode"], `${at}.running_from_mode`);
    return m ? { ...t, running_from_mode: true } : t;
  }
  return thing(v, at);
}, { keys: { entity, name: text, running_from_mode: flag } });

export const SECTIONS: Record<string, Reader<Record<string, unknown>>> = {
  energy: group({
    topology: oneOf("inline_inverter", "grid_tied"),
    planner: entity,
    peak_shaver: group({ health: entity, peak_end_forecast: entity, plan_summary: entity }),
    inverter: group({ ac_in: entity, ac_out: entity, dc_in: entity }),
    mains: entity,
    grid_power: gridPower,
    solar_power: entity,
    home_power: entity,
    battery: group({ soc: entity, power: entity, usable: entity, name: text, capacity: num, packs: list(pack) }),
    forecast,
    today: group({ grid: meter, cost: meter, solar: solarToday, bands }),
    circuits: list(thing),
    tariff,
    tou,
  }),
  climate: group({ thermostat: list(entity), zones: list(zone), acs: list(ac), outside: entity, air, order: list(text) }),
  music: group({ provider: oneOf("auto", "sonos", "basic"), play_room: entity, paused_hours: num, order: list(entity) }),
  house: group({ night_lights: list(nightLight), silent_hours: num, order: list(entity) }),
  rest: group({ backgrounds: text, bg_minutes: atLeast(1) }),
};

const oldRoom: Reader<{ name: string | null; entity: string[] }> = (v, at) => {
  if (!isObj(v)) return bad(at, "a room: {name, entity}");
  unknown(v, ["name", "entity"], at);
  const ids = v["entity"] === undefined || v["entity"] === null ? [] : (list(entity)(v["entity"], `${at}.entity`) ?? []);
  if (!ids.length) return bad(`${at}.entity`, "the room's temperature sensor");
  return { name: typeof v["name"] === "string" && v["name"] ? v["name"] : null, entity: ids };
};

const oldLock: Reader<Thing | null> = (v, at) => (v === "" || (isObj(v) && v["entity"] === "") ? null : thing(v, at));

const ENTITIES = group({
  plan: entity,
  gauge: entity,
  grid_in: entity,
  inverter_out: entity,
  solar_in: entity,
  usable: entity,
  packs: list(pack),
  ac500_pack: group({ name: text, capacity: num }),
  mains: entity,
  solar_forecast_now: entity,
  solar_tomorrow: entity,
  solar_left: entity,
  solar_forecast: entity,
  grid_today: entity,
  cost_today: entity,
  cost: bands,
  circuits: list(thing),
  thermostat: list(entity),
  acs: list(thing),
  rooms: list(oldRoom),
  outside: entity,
  air,
  players: list(thing),
  doors: list(thing),
  windows: list(thing),
  lock: oldLock,
  lights: list(thing),
  night_lights: list(nightLight),
  sun: entity,
  weather: entity,
});

export const TOP: Record<string, Reader<unknown>> = {
  type: text,
  theme: oneOf("auto", "dark", "light"),
  wall: flag,
  unlock: flag,
  rest_after: num,
  hold: num,
  waits: group({ lock: num, light: num, media_player: num }),
  height: text,
  rail_min_stage: num,
  bg: flag,
  weather: entity,
  sun: entity,
};

export const PLACES: Reader<unknown> = list(place);

const MOVED: Record<string, Reader<unknown>> = {
  play_room: entity,
  paused_hours: num,
  silent_hours: num,
  backgrounds: text,
  bg_minutes: atLeast(1),
};

export const HA_KEYS = ["grid_options", "layout_options", "view_layout", "visibility", "card_mod"];

export interface LayerRead {
  v2: Record<string, unknown>;
  old: Record<string, unknown>;
}

export function readLayer(raw: unknown, colorNames: string[], skyNames: string[]): LayerRead {
  const v2: Record<string, unknown> = {};
  const old: Record<string, unknown> = {};
  if (!isObj(raw)) {
    if (raw !== undefined && raw !== null) warn("the card's config should be a group of keys (ignored)");
    return { v2, old };
  }
  for (const [k, x] of Object.entries(raw)) {
    if (x === undefined || k === "preset" || k === "discover" || k === "merge" || HA_KEYS.includes(k)) continue;
    const into = (out: Record<string, unknown>, read: Reader<unknown>) => {
      if (x === null) out[k] = null;
      else {
        const r = read(x, k);
        if (r !== undefined) out[k] = r;
      }
    };
    if (k === "colors") into(v2, colors(colorNames));
    else if (k === "sky_colors") into(v2, colors(skyNames));
    else if (TOP[k]) into(v2, TOP[k]!);
    else if (SECTIONS[k]) into(v2, SECTIONS[k]!);
    else if (MOVED[k]) into(old, MOVED[k]!);
    else if (k === "entities") into(old, ENTITIES);
    else if (k === "tou") into(old, tou);
    else if (k === "speaker_places") into(old, list(oldPlace));
    else if (k === "places") {
      if (Array.isArray(x) && !x.length) {
        v2[k] = x;
        old[k] = x;
        continue;
      }
      const v2ish = (Array.isArray(x) ? x : [x]).some((p) => isObj(p) && CARRIES.some((c) => p[c] !== undefined));
      const out = v2ish ? v2 : old;
      into(out, v2ish ? PLACES : list(oldPlace));
      if (Array.isArray(out[k]) && !(out[k] as unknown[]).length && !(Array.isArray(x) && !x.length)) delete out[k];
    } else warn(`unknown key ${k} (ignored)`);
  }
  return { v2, old };
}

export function merge(under: unknown, over: unknown): unknown {
  if (over === undefined) return under;
  if (!isObj(under) || !isObj(over)) return over;
  const out: Record<string, unknown> = { ...under };
  for (const [k, v] of Object.entries(over)) out[k] = merge(under[k], v);
  return out;
}
