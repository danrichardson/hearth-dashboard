import { collectWarnings, isObj, merge, readLayer } from "./input";
import { COLORS, PRESET_NAMES, PRESETS, SKY_COLORS } from "./presets";

type Rec = Record<string, unknown>;

export interface FormField {
  name: string;
  type?: "expandable";
  title?: string;
  flatten?: boolean;
  schema?: FormField[];
  selector?: Rec;
  required?: boolean;
  default?: unknown;
}

interface ObjField {
  selector: Rec;
  label: string;
  description?: string;
  required?: boolean;
}


const TEXT = new WeakMap<object, { label: string; helper?: string }>();

export const computeLabel = (s: FormField): string => TEXT.get(s)?.label ?? s.title ?? s.name;
export const computeHelper = (s: FormField): string => TEXT.get(s)?.helper ?? "";

function field(name: string, selector: Rec, label: string, helper?: string, extra: Partial<FormField> = {}): FormField {
  const f: FormField = { name, selector, ...extra };
  TEXT.set(f, { label, ...(helper ? { helper } : {}) });
  return f;
}

function section(name: string, title: string, helper: string, schema: FormField[], flatten = false): FormField {
  const f: FormField = { name, type: "expandable", title, schema, ...(flatten ? { flatten: true } : {}) };
  TEXT.set(f, { label: title, helper });
  return f;
}


type Filter = { domain: string | string[]; device_class?: string | string[] };

const ent = (filter: Filter | Filter[] | null, multiple = false): Rec => ({ entity: { ...(filter ? { filter } : {}), ...(multiple ? { multiple: true } : {}) } });
const sensor = (device_class?: string | string[]): Filter => ({ domain: "sensor", ...(device_class ? { device_class } : {}) });
const POWER = sensor("power");
const ENERGY = sensor("energy");
const TEMP = sensor("temperature");
const DOOR: Filter[] = [{ domain: "binary_sensor", device_class: ["door", "garage_door", "opening"] }, { domain: "cover" }];
const WINDOW: Filter[] = [{ domain: "binary_sensor", device_class: ["window", "opening"] }];
const GARAGE: Filter[] = [{ domain: "cover" }, { domain: "binary_sensor", device_class: ["garage_door", "door", "opening"] }];
const LIGHT: Filter[] = [{ domain: "light" }, { domain: "switch" }];
const PLAYER: Filter = { domain: "media_player" };
const CLIMATE: Filter = { domain: "climate" };
const num = (min: number, max?: number, step = 1, unit?: string): Rec => ({ number: { min, ...(max !== undefined ? { max } : {}), step, mode: "box", ...(unit ? { unit_of_measurement: unit } : {}) } });
const select = (options: Array<[string, string]>, extra: Rec = {}): Rec => ({ select: { mode: "dropdown", options: options.map(([value, label]) => ({ value, label })), ...extra } });
const TEXT_SEL: Rec = { text: {} };
const BOOL: Rec = { boolean: {} };

const objects = (fields: Record<string, ObjField>, label_field?: string, description_field?: string, multiple = true): Rec => ({
  object: { fields, multiple, ...(label_field ? { label_field } : {}), ...(description_field ? { description_field } : {}) },
});
const of = (selector: Rec, label: string, description?: string, required = false): ObjField => ({ selector, label, ...(description ? { description } : {}), ...(required ? { required } : {}) });


const THINGS = "Each is drawn with Home Assistant's name for it (a name written in YAML is kept).";

const ROOMS = section(
  "rooms",
  "Rooms",
  "Where things are. Each room carries its doors, windows, lights, locks, temperature and speakers, and House, Climate and Music draw from them. Rooms set here replace the ones Hearth has, unless Change, not replace is on.",
  [
    field(
      "places",
      objects(
        {
          name: of(TEXT_SEL, "Name", undefined, true),
          floor: of(select([["main", "Main floor"], ["upstairs", "Upstairs"], ["basement", "Basement"]]), "Floor", "Empty: the main floor (or, changing a room, its own)."),
          row: of(num(0, 9), "Row", "0 is the front of the house, counting back."),
          col: of(num(0, 2), "Column", "Facing the front door: 0 left, 1 middle, 2 right."),
          doors: of(ent(DOOR, true), "Doors", `Door sensors, and covers that open like a door. ${THINGS}`),
          windows: of(ent(WINDOW, true), "Windows", "Window sensors."),
          garage: of(ent(GARAGE, true), "Garage doors", "A garage door's cover or sensor; it counts as a door."),
          lights: of(ent(LIGHT, true), "Lights", "Lights, and switches that work a light."),
          lock: of(ent({ domain: "lock" }, true), "Locks", "The House tile's lock is the first."),
          temperature: of(ent(TEMP, true), "Temperature", "The room's temperature for Climate; with several, the first that reads."),
          speakers: of(ent(PLAYER, true), "Speakers", "Its speakers for Music (a speaker's room is this room)."),
          remove: of(BOOL, "Remove", "With Change, not replace: take this room away."),
        },
        "name",
        "floor",
      ),
      "Rooms",
      "Two rooms in one spot: the later moves to the next free one on its floor.",
    ),
  ],
  true,
);

const KIND = select([
  ["cumulative", "Only grows (most energy meters)"],
  ["daily_total", "Starts again at midnight"],
]);
const meter = (name: string, title: string, filter: Filter, helper: string) =>
  section(name, title, helper, [field("entity", ent(filter), "Sensor"), field("kind", KIND, "How it counts", "Empty: starts again at midnight.")]);
const band = (name: string, title: string) =>
  section(name, title, "Cost sensors, one per price band.", [
    field("cost", ent(sensor()), "Spent today"),
    field("used", ent(ENERGY), "Bought today"),
  ]);
const DAYS: Array<[string, string]> = [
  ["weekdays", "Weekdays"],
  ["weekends", "Weekends"],
  ["mon", "Monday"],
  ["tue", "Tuesday"],
  ["wed", "Wednesday"],
  ["thu", "Thursday"],
  ["fri", "Friday"],
  ["sat", "Saturday"],
  ["sun", "Sunday"],
];

const ENERGY_SECTION = section("energy", "Energy", "Power now and what today cost. Anything set here replaces what Hearth finds in the Energy dashboard.", [
  field(
    "topology",
    select([
      ["grid_tied", "Grid-tied: the grid, panels and battery all feed the house"],
      ["inline_inverter", "An inverter between the grid and the house"],
    ]),
    "How power flows",
    "Empty: grid-tied, unless an inverter is set below.",
  ),
  section("grid_power", "Grid", "One sensor, plus while buying and minus while selling; or two sensors, one each way.", [
    field("entity", ent(POWER), "Grid power"),
    field("import", ent(POWER), "Buying", "Only with two sensors."),
    field("export", ent(POWER), "Selling", "Only with two sensors."),
  ]),
  field("solar_power", ent(POWER), "Solar power", "What the panels make now."),
  field("home_power", ent(POWER), "House power", "What the house uses now. Empty: the grid, solar and battery added up."),
  section("battery", "Battery", "No charge and no power: no battery is drawn.", [
    field("soc", ent(sensor("battery")), "Charge", "The battery's charge, in %."),
    field("power", ent(POWER), "Battery power", "Plus while it gives power, minus while it charges."),
    field("capacity", num(0, undefined, 0.1, "kWh"), "Size", "kWh when full."),
    field("name", TEXT_SEL, "Name", "What its row is called."),
    field("usable", ent(sensor()), "Energy left", "kWh still to use, if a sensor says so."),
    field(
      "packs",
      objects(
        {
          soc: of(ent(sensor("battery")), "Charge", undefined, true),
          name: of(TEXT_SEL, "Name"),
          capacity: of(num(0, undefined, 0.01, "kWh"), "Size", "kWh when full."),
          energy: of(ent(sensor()), "Stored energy"),
          cycles: of(ent(sensor()), "Cycles"),
          temperature: of(ent(TEMP), "Temperature"),
        },
        "name",
        "soc",
      ),
      "More packs",
      "Other batteries, each with its own charge.",
    ),
  ]),
  field(
    "circuits",
    objects({ entity: of(ent(POWER), "Power sensor", undefined, true), name: of(TEXT_SEL, "Name", "Empty: Home Assistant's name.") }, "entity", "name"),
    "Circuits",
    "What single circuits or devices use now.",
  ),
  section("today", "Today so far", "Meters for today's totals.", [
    meter("grid", "Bought from the grid", ENERGY, "An energy meter for what came from the grid."),
    meter("cost", "Spent", sensor(), "A sensor for what the grid cost."),
    field("solar", ent(ENERGY), "Solar made", "An energy meter for the panels. Empty: Hearth adds up the panels' power."),
    section("bands", "By price band", "Cost and energy sensors per band.", [band("off_peak", "Off-peak"), band("mid_peak", "Mid-peak"), band("peak", "Peak")]),
  ]),
  section("forecast", "Solar forecast", "Home Assistant's own forecast, or four forecast sensors (Solcast's).", [
    field("energy", BOOL, "Use the Energy dashboard's forecast"),
    field("now", ent(POWER), "Power now"),
    field("today", ent(ENERGY), "Today"),
    field("remaining", ent(ENERGY), "Still to come today"),
    field("tomorrow", ent(ENERGY), "Tomorrow"),
  ]),
  section("tariff", "Prices", "None: no prices and no cost words.", [
    field(
      "bands",
      objects(
        {
          name: of(TEXT_SEL, "Name"),
          rate: of(num(0, undefined, 0.0001), "Price per kWh", undefined, true),
          from: of(num(0, 24, 0.25), "From", "An hour (16.5 is 4:30 PM). No hours: every hour no other band holds."),
          to: of(num(0, 24, 0.25), "To", "Before From: it runs past midnight."),
          days: of(select(DAYS, { multiple: true, mode: "list" }), "Days", "None: every day."),
        },
        "name",
        "rate",
      ),
      "Price bands",
    ),
    field("daily_charge", num(0, undefined, 0.01), "Daily charge", "A fixed charge each day."),
    field("daily_charge_in_bands", BOOL, "The band sensors include it", "The cost sensors by band already carry the daily charge."),
    section("holidays", "Holidays", "A holiday is priced as a Sunday.", [
      field("entity", ent(null), "Entity", "On on a holiday, or with an attribute naming it."),
      field("attribute", TEXT_SEL, "Attribute", "The attribute that names today's holiday (empty: the entity on)."),
    ]),
  ]),
  section("inverter", "Inverter", "Only for an inverter between the grid and the house.", [
    field("ac_in", ent(POWER), "From the grid"),
    field("ac_out", ent(POWER), "To the house"),
    field("dc_in", ent(POWER), "From the panels"),
  ]),
  field("mains", ent(POWER), "Whole house at the meter", "Only with an inverter: what the whole house draws at the meter."),
  field("planner", ent(sensor()), "Peak Shaver plan", "A planner sensor: its sentences, warnings and holidays."),
]);

const CLIMATE_SECTION = section("climate", "Climate", "Heating, cooling and the rooms' temperatures. Anything set here replaces what Hearth finds.", [
  field("thermostat", ent(CLIMATE, true), "Thermostat", "One zone. Several: the first that answers (one thermostat seen through two integrations)."),
  field(
    "zones",
    objects({ name: of(TEXT_SEL, "Name", "Empty: Home Assistant's name."), thermostat: of(ent(CLIMATE, true), "Thermostat", "Several: the first that answers.", true) }, "name"),
    "Zones",
    "Several zones, each with its own thermostat (instead of Thermostat).",
  ),
  field(
    "acs",
    objects(
      {
        entity: of(ent(CLIMATE), "Air conditioner", undefined, true),
        name: of(TEXT_SEL, "Name", "Empty: Home Assistant's name."),
        running_from_mode: of(BOOL, "Cooling when set to cool", "For one that never says whether it is running."),
      },
      "entity",
      "name",
    ),
    "Air conditioners",
  ),
  field("outside", ent(TEMP), "Outside temperature", "Empty: the weather's."),
  section("air", "Air", "Readings shown under the first room.", [
    field("co2", ent(sensor("carbon_dioxide")), "CO2"),
    field("humidity", ent(sensor("humidity")), "Humidity"),
    field("aqi", ent(sensor("aqi")), "Air quality index"),
  ]),
  field("order", { text: { multiple: true } }, "Room order", "Room names in the order Climate lists them; the first shows the air."),
]);

const MUSIC_SECTION = section("music", "Music", "The speakers themselves are in Rooms.", [
  field(
    "provider",
    select([
      ["auto", "Found out for each speaker"],
      ["sonos", "Sonos: favorites, groups, the TV's sound"],
      ["basic", "Other: play, pause, next and volume"],
    ]),
    "Speakers are",
  ),
  field("play_room", ent(PLAYER), "Plays first in", "Where the resting screen's favorites play. Empty: the first speaker."),
  field("paused_hours", num(0, undefined, 0.5, "h"), "Paused counts for", "How long a paused speaker still shows as paused.", { default: 6 }),
  field("order", ent(PLAYER, true), "Speaker order", "Which speakers Music names first."),
]);

const HOUSE_SECTION = section("house", "House", "Doors, windows, locks and lights come from Rooms.", [
  field(
    "night_lights",
    objects(
      {
        entity: of(ent(LIGHT), "Light", undefined, true),
        before_sunset: of(num(0, 12, 0.5, "h"), "On before sunset"),
        after_sunrise: of(num(0, 12, 0.5, "h"), "Off after sunrise"),
      },
      "entity",
    ),
    "Night lights",
    "Lights meant to be on at night (a porch light): on in their hours is not left on.",
  ),
  field("silent_hours", num(1, undefined, 1, "h"), "A silent sensor steps aside after", "A door or window sensor that has not reported for this long is left out until it reports.", { default: 12 }),
  field("order", ent(null, true), "Order", "Which doors, windows and lights House names first."),
]);

const REST_SECTION = section("rest", "Resting screen", "Pictures behind the clock.", [
  field("backgrounds", TEXT_SEL, "Picture folder", "A folder in Home Assistant's Media (media-source://media_source/local/hearth), or starter: the starter set, online."),
  field("bg_minutes", num(1, undefined, 1, "min"), "Each picture stays", undefined, { default: 15 }),
]);

const colorFields = (names: string[]) => names.map((n) => field(n, TEXT_SEL, n, undefined));
const DEVICE_SECTION = section(
  "device",
  "Screen",
  "How the card looks and behaves. A wall tablet can also set some in its address (?wall=1&room=kitchen).",
  [
    field("theme", select([["auto", "As Home Assistant"], ["dark", "Dark"], ["light", "Light"]]), "Theme"),
    field("wall", BOOL, "Wall tablet", "Bigger targets; goes back to rest when left alone."),
    field("unlock", BOOL, "May unlock", "Off: this card never unlocks a lock."),
    field("bg", BOOL, "Pictures", "Off: no pictures behind the clock."),
    field("rest_after", num(5, undefined, 5, "s"), "Rest after", "On a wall tablet: seconds untouched before it rests.", { default: 60 }),
    field("hold", num(0.2, 2, 0.1, "s"), "Hold for a menu", undefined, { default: 0.5 }),
    section("waits", "Waiting for an answer", "Seconds a tapped thing may take before Hearth says it did not answer.", [
      field("lock", num(1, 120, 1, "s"), "Locks", undefined, { default: 20 }),
      field("light", num(1, 120, 1, "s"), "Lights", undefined, { default: 6 }),
      field("media_player", num(1, 120, 1, "s"), "Speakers", undefined, { default: 10 }),
    ]),
    field("height", TEXT_SEL, "Height", "The card's height in CSS (100vh). Empty: down to the bottom of the window."),
    field("rail_min_stage", num(0, undefined, 10, "px"), "Side rail from", "Tiles move to a side rail only when the picture beside them gets this much width.", { default: 540 }),
    section("colors", "Tile colours", "Each as #rrggbb.", colorFields(Object.keys(COLORS))),
    section("sky_colors", "Weather colours", "Each sky's colour, as #rrggbb.", colorFields(Object.keys(SKY_COLORS))),
  ],
  true,
);

const WITH_HOUSES: FormField[] = [
  field("preset", select(Object.entries(PRESET_NAMES)), "Start from", "Empty: nothing, and Hearth finds the house in Home Assistant."),
  field(
    "discover",
    BOOL,
    "Find the rest in Home Assistant",
    "Fill each part left empty from Home Assistant's floors, areas and Energy dashboard; things added there later appear by themselves. On unless a house to start from is chosen.",
  ),
  field("weather", ent({ domain: "weather" }), "Weather", "The days ahead, the sky's colour and the outside temperature."),
  field("sun", ent({ domain: "sun" }), "Sun", "When night lights are meant to be on."),
  field(
    "merge",
    BOOL,
    "Change, not replace",
    "On: what is set here changes what Hearth has (found in Home Assistant, or the house it starts from) instead of replacing it: a section key by key, a room by its name (Remove takes it away, a new name adds one). Off: a section or the rooms set here replace what Hearth has.",
  ),
  ROOMS,
  ENERGY_SECTION,
  CLIMATE_SECTION,
  MUSIC_SECTION,
  HOUSE_SECTION,
  REST_SECTION,
  DEVICE_SECTION,
];

const NO_HOUSE: Record<string, string> = {
  discover: "Fill each part left empty from Home Assistant's floors, areas and Energy dashboard; things added there later appear by themselves.",
  merge:
    "On: what is set here changes what Hearth found in Home Assistant instead of replacing it: a section key by key, a room by its name (Remove takes it away, a new name adds one). Off: a section or the rooms set here replace what Hearth found.",
};

export function schemaFor(choices: number): FormField[] {
  if (choices > 1) return WITH_HOUSES;
  return WITH_HOUSES.filter((f) => f.name !== "preset").map((f) =>
    f.name in NO_HOUSE ? field(f.name, f.selector ?? {}, computeLabel(f), NO_HOUSE[f.name]) : f,
  );
}

export const SCHEMA: FormField[] = schemaFor(Object.keys(PRESET_NAMES).length);


const SHORT: Record<string, string> = {
  "climate.zones": "thermostat",
  "climate.acs": "entity",
  "energy.circuits": "entity",
  "energy.battery.packs": "soc",
  "house.night_lights": "entity",
};

const DAY_ALIAS: Record<string, string[]> = {
  sunday: ["sun"],
  monday: ["mon"],
  tuesday: ["tue"],
  wednesday: ["wed"],
  thursday: ["thu"],
  friday: ["fri"],
  saturday: ["sat"],
  "every day": ["mon", "tue", "wed", "thu", "fri", "sat", "sun"],
  daily: ["mon", "tue", "wed", "thu", "fri", "sat", "sun"],
  all: ["mon", "tue", "wed", "thu", "fri", "sat", "sun"],
};
const hourOf = (v: unknown) => {
  const m = typeof v === "string" ? /^(\d{1,2}):(\d{2})$/.exec(v.trim()) : null;
  return m ? Number(m[1]) + Number(m[2]) / 60 : v;
};
const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : [v]);
const strip = (r: Rec): Rec => Object.fromEntries(Object.entries(r).filter(([, x]) => x !== undefined && x !== ""));

interface Codec {
  to?: (v: unknown, root: Rec) => unknown;
  from?: (v: unknown) => unknown;
}
const CODECS: Record<string, Codec> = {
  discover: { to: (v, root) => (typeof v === "boolean" ? v : root["preset"] === undefined || root["preset"] === null) },
  unlock: { to: (v) => (typeof v === "boolean" ? v : true) },
  bg: { to: (v) => (typeof v === "boolean" ? v : true) },
  preset: { from: (v) => (v === "" ? undefined : v) },
  "energy.grid_power": {
    to: (v) => (typeof v === "string" ? { entity: v } : v),
    from: (v) => {
      if (!isObj(v)) return v;
      if (typeof v["entity"] === "string" && v["entity"]) return v["entity"];
      const two = strip({ import: v["import"], export: v["export"] });
      return Object.keys(two).length ? two : undefined;
    },
  },
  "energy.forecast": {
    to: (v) => (v === "energy" ? { energy: true } : v),
    from: (v) => {
      if (!isObj(v)) return v;
      if (v["energy"] === true) return "energy";
      const { energy: _e, ...rest } = v;
      const r = strip(rest);
      return Object.keys(r).length ? r : undefined;
    },
  },
  "energy.today.solar": { to: (v) => (v === "integrate" ? undefined : v) },
  "energy.today.grid": { to: (v) => (typeof v === "string" ? { entity: v } : v) },
  "energy.today.cost": { to: (v) => (typeof v === "string" ? { entity: v } : v) },
  "energy.tariff.holidays": { to: (v) => (typeof v === "string" ? { entity: v } : v) },
  "energy.tariff.bands[].from": { to: hourOf },
  "energy.tariff.bands[].to": { to: hourOf },
  "energy.tariff.bands[].days": {
    to: (v) => [...new Set(arr(v).flatMap((d) => (typeof d === "string" ? (DAY_ALIAS[d.trim().toLowerCase()] ?? [d.trim().toLowerCase()]) : [d])))],
  },
};

const FROM = new WeakMap<object, unknown>();

const isId = (v: unknown): v is string => typeof v === "string" && /^[a-z_]+\.[a-z0-9_]+$/.test(v);
const idOf = (v: unknown): unknown => (isObj(v) && typeof v["entity"] === "string" ? v["entity"] : v);

function viewValue(sel: Rec, v: unknown, path: string, root: Rec): unknown {
  if (isObj(sel["entity"])) {
    if ((sel["entity"] as Rec)["multiple"]) return arr(v).map(idOf).filter((x) => x !== null && x !== undefined);
    const id = idOf(v);
    return typeof id === "string" && id ? id : undefined;
  }
  if (isObj(sel["select"]) && (sel["select"] as Rec)["multiple"]) return arr(v);
  if (isObj(sel["text"]) && (sel["text"] as Rec)["multiple"]) return arr(v);
  const o = sel["object"];
  if (isObj(o) && isObj(o["fields"])) {
    const fields = objFields(o["fields"] as Record<string, ObjField>);
    const items = o["multiple"] ? arr(v) : [v];
    const out = items
      .filter((x) => x !== null && x !== undefined)
      .map((x) => {
        const item = isObj(x) ? x : SHORT[path] ? { [SHORT[path]!]: x } : {};
        const shown = viewFields(fields, item, `${path}[]`, root);
        FROM.set(shown, x);
        return shown;
      });
    return o["multiple"] ? out : out[0];
  }
  if (isObj(sel["number"])) return typeof v === "number" ? v : undefined;
  if (isObj(sel["boolean"])) return typeof v === "boolean" ? v : undefined;
  if (isObj(sel["text"]) || isObj(sel["select"])) return typeof v === "string" ? v : undefined;
  return v;
}

const objFields = (fields: Record<string, ObjField>): FormField[] => Object.entries(fields).map(([name, f]) => ({ name, selector: f.selector }));

const join = (path: string, k: string) => (path ? `${path}.${k}` : k);

function viewFields(schema: FormField[], data: Rec, path: string, root: Rec): Rec {
  const out: Rec = { ...data };
  for (const f of schema) {
    if (f.type === "expandable") {
      if (f.flatten) {
        Object.assign(out, viewFields(f.schema ?? [], out, path, root));
        continue;
      }
      const p = join(path, f.name);
      const raw = CODECS[p]?.to ? CODECS[p]!.to!(data[f.name], root) : data[f.name];
      if (isObj(raw)) out[f.name] = viewFields(f.schema ?? [], raw, p, root);
      else delete out[f.name];
      continue;
    }
    const p = join(path, f.name);
    const codec = CODECS[p];
    const v = codec?.to ? codec.to(data[f.name], root) : data[f.name];
    const shown = v === undefined || v === null ? undefined : viewValue(f.selector ?? {}, v, p, root);
    if (shown === undefined) delete out[f.name];
    else out[f.name] = shown;
  }
  return out;
}

export function toView(config: Rec): Rec {
  return viewFields(SCHEMA, isObj(config) ? config : {}, "", isObj(config) ? config : {});
}


const PATHS = new WeakMap<FormField, string>();
(function walk(schema: FormField[], path: string) {
  for (const f of schema) {
    if (f.type === "expandable") walk(f.schema ?? [], f.flatten ? path : join(path, f.name));
    else PATHS.set(f, join(path, f.name));
  }
})(SCHEMA, "");

const at = (r: unknown, path: string): unknown => path.split(".").reduce<unknown>((o, k) => (isObj(o) ? o[k] : undefined), r);

function shown(sel: Rec, v: unknown): string {
  const list = (xs: string[], n = 6) => (xs.length > n ? `${xs.slice(0, n).join(", ")} and ${xs.length - n} more` : xs.join(", "));
  const o = sel["object"];
  if (isObj(o)) {
    const lf = typeof o["label_field"] === "string" ? o["label_field"] : "";
    const first = (x: Rec): unknown => [x["name"], lf ? x[lf] : undefined, ...Object.values(x).map((y) => (Array.isArray(y) ? y[0] : y))].find((y) => typeof y === "string" && y);
    const names = arr(v).map((x) => (isObj(x) ? first(x) : x)).filter((x): x is string => typeof x === "string" && !!x);
    return names.length ? list(names) : String(arr(v).length);
  }
  const s = sel["select"];
  if (isObj(s) && Array.isArray(s["options"])) {
    const label = (x: unknown) => (s["options"] as Array<{ value: unknown; label: string }>).find((op) => op.value === x)?.label ?? String(x);
    return list(arr(v).map(label));
  }
  if (isObj(sel["number"])) {
    const u = (sel["number"] as Rec)["unit_of_measurement"];
    return `${typeof v === "number" ? Math.round(v * 1e4) / 1e4 : v}${typeof u === "string" ? " " + u : ""}`;
  }
  if (typeof v === "boolean") return v ? "on" : "off";
  return list(arr(v).map(String));
}

export function hints(config: Rec, found: Rec | null, open: readonly string[]): Map<FormField, string> {
  const out = new Map<FormField, string>();
  const c = isObj(config) ? config : {};
  const p = c["preset"];
  const preset: Rec = typeof p === "string" && Object.prototype.hasOwnProperty.call(PRESETS, p) ? (PRESETS[p] as Rec) : {};
  const under: Rec = { ...preset };
  for (const k of open) if (isObj(found) && found[k] !== undefined && found[k] !== null) under[k] = under[k] === undefined ? found[k] : merge(found[k], under[k]);
  const mine = toView(c);
  const used = toView(merge(under, c) as Rec);
  const walk = (schema: FormField[], parent: FormField | null) => {
    for (const f of schema) {
      if (f.type === "expandable") {
        walk(f.schema ?? [], f);
        continue;
      }
      const path = PATHS.get(f)!;
      const v = at(used, path);
      if (at(mine, path) !== undefined || v === undefined || (Array.isArray(v) && !v.length)) continue;
      if (f.name === "discover" || f.name === "preset") continue;
      const found1 = open.includes(path.split(".")[0]!) && isObj(found) && found[path.split(".")[0]!] !== undefined;
      const what = shown(f.selector ?? {}, v);
      if (isObj((f.selector ?? {})["object"]) && parent) {
        const line = `${computeLabel(f)} ${found1 ? "found" : "from the preset"}: ${what}`;
        out.set(parent, out.has(parent) ? `${out.get(parent)}. ${line}` : line);
      } else out.set(f, `${found1 ? "Found" : "From the preset"}: ${what}`);
    }
  };
  walk(SCHEMA, null);
  return out;
}

export function helperWith(h: Map<FormField, string>): (s: FormField) => string {
  return (s) => {
    const own = computeHelper(s);
    const x = h.get(s);
    return x ? (own ? `${own} ${x}` : x) : own;
  };
}


function same(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((x, i) => same(x, b[i]));
  if (isObj(a) && isObj(b)) {
    const ka = Object.keys(a).filter((k) => a[k] !== undefined);
    const kb = Object.keys(b).filter((k) => b[k] !== undefined);
    return ka.length === kb.length && ka.every((k) => same(a[k], b[k]));
  }
  return false;
}

function back(orig: unknown, was: unknown, now: unknown, path: string): unknown {
  if (same(was, now)) return orig;
  let r: unknown;
  if (now === undefined || now === null || now === "") r = undefined;
  else if (Array.isArray(now)) r = backList(orig, Array.isArray(was) ? was : [], now, path);
  else if (isObj(now)) {
    const base: Rec = isObj(orig) ? { ...orig } : {};
    const w: Rec = isObj(was) ? was : {};
    for (const k of new Set([...Object.keys(w), ...Object.keys(now)])) {
      const x = back(isObj(orig) ? orig[k] : undefined, w[k], now[k], join(path, k));
      if (x === undefined) delete base[k];
      else base[k] = x;
    }
    r = Object.keys(base).length ? base : undefined;
  } else r = now;
  const c = CODECS[path];
  return c?.from ? c.from(r) : r;
}

function backList(orig: unknown, was: unknown[], now: unknown[], path: string): unknown[] | undefined {
  const had = orig === undefined || orig === null ? [] : arr(orig);
  const out = now.map((x, i) => {
    if (isObj(x) && FROM.has(x)) return FROM.get(x);
    if (typeof x === "string") return had.find((h) => isObj(h) && h["entity"] === x) ?? x;
    if (isObj(x)) {
      const key = ["name", "entity", "thermostat", "soc"].find((k) => x[k] !== undefined);
      const j = key ? was.findIndex((w) => isObj(w) && same(w[key], x[key])) : -1;
      if (j >= 0 && isObj(was[j])) return back(FROM.get(was[j] as object) ?? had[j], was[j], x, `${path}[]`);
    }
    if (isObj(x) && now.length === was.length && isObj(was[i])) return back(FROM.get(was[i] as object) ?? had[i], was[i], x, `${path}[]`);
    return back(undefined, undefined, x, `${path}[]`);
  });
  const kept = out.filter((x) => x !== undefined);
  return kept.length ? kept : undefined;
}

export function fromView(config: Rec, was: Rec, now: Rec): Rec {
  const r = back(config, was, now, "");
  return isObj(r) ? r : { type: config["type"] };
}

export function withBackgrounds(config: Rec, value: string): Rec {
  if ("backgrounds" in config) return { ...config, backgrounds: value };
  const was = toView(config);
  const now = JSON.parse(JSON.stringify(was)) as Rec;
  const f = (function find(schema: FormField[]): FormField | undefined {
    for (const x of schema) {
      const y = x.type === "expandable" ? find(x.schema ?? []) : x.name === "backgrounds" ? x : undefined;
      if (y) return y;
    }
    return undefined;
  })(SCHEMA)!;
  const keys = PATHS.get(f)!.split(".");
  let o = now;
  for (const k of keys.slice(0, -1)) o = (isObj(o[k]) ? o[k] : (o[k] = {})) as Rec;
  o[keys[keys.length - 1]!] = value;
  return fromView(config, was, now);
}


const DOMAINS = (sel: Rec): string[] | null => {
  const e = sel["entity"];
  if (!isObj(e) || !e["filter"]) return null;
  return arr(e["filter"]).flatMap((f) => (isObj(f) ? arr(f["domain"]) : [])).filter((d): d is string => typeof d === "string");
};

function kinds(schema: FormField[], data: Rec, at: string, out: string[]): void {
  for (const f of schema) {
    if (f.type === "expandable") {
      if (f.flatten) kinds(f.schema ?? [], data, at, out);
      else if (isObj(data[f.name])) kinds(f.schema ?? [], data[f.name] as Rec, join(at, f.name), out);
      continue;
    }
    const v = data[f.name];
    if (v === undefined) continue;
    const sel = f.selector ?? {};
    const here = join(at, f.name).replace(/^energy\.grid_power\.entity$/, "energy.grid_power");
    const o = sel["object"];
    if (isObj(o) && isObj(o["fields"])) {
      const fields = objFields(o["fields"] as Record<string, ObjField>);
      arr(v).forEach((item, i) => {
        if (!isObj(item)) return;
        const name = typeof item["name"] === "string" && item["name"] ? item["name"] : String(i);
        kinds(fields, item, `${here}[${name}]`, out);
      });
      continue;
    }
    if (!isObj(sel["entity"])) continue;
    const want = DOMAINS(sel);
    for (const id of arr(v)) {
      if (typeof id !== "string") continue;
      if (!isId(id)) out.push(`${here}: ${id} is not an entity id`);
      else if (want && !want.includes(id.slice(0, id.indexOf(".")))) out.push(`${here}: ${id} is a ${id.slice(0, id.indexOf("."))}, not a ${want.join(" or ")}`);
    }
  }
}

export function problems(config: unknown): string[] {
  if (!isObj(config)) return ["The card's config should be a group of keys"];
  const out: string[] = [];
  const p = config["preset"];
  if (p !== undefined && p !== null && !(typeof p === "string" && Object.prototype.hasOwnProperty.call(PRESETS, p))) out.push(`preset ${JSON.stringify(p)} is not one of ${Object.keys(PRESETS).join(", ")}`);
  const d = config["discover"];
  if (d !== undefined && d !== null && typeof d !== "boolean") out.push("discover should be true or false");
  const mp = config["merge"];
  if (mp !== undefined && mp !== null && typeof mp !== "boolean") out.push("merge should be true or false");
  const said = collectWarnings(() => readLayer(config, Object.keys(COLORS), Object.keys(SKY_COLORS)));
  out.push(...said.map((m) => m.replace(/ \(ignored\)$/, "").replace(/: its hours are ignored$/, "")));
  kinds(SCHEMA, toView(config), "", out);
  return out.map((m) => m.replace(/^unknown key/, "Unknown key"));
}

export function assertConfig(config: unknown): void {
  const p = problems(config);
  if (p.length) throw new Error(p.slice(0, 5).join(". ") + (p.length > 5 ? `. And ${p.length - 5} more.` : ""));
}

export function configForm() {
  return { schema: SCHEMA, assertConfig, computeLabel, computeHelper };
}
