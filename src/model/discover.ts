import { friendlyName, type Floor } from "./config";
import type { ClimateYaml, EnergyYaml, HearthYaml, PlaceYaml, ThingYaml } from "./input";
import type { HassEntity, HassLike } from "./types";

export interface EnergyFound {
  prefs: { energy_sources?: unknown[]; device_consumption?: unknown[] } | null;
  info: { cost_sensors?: Record<string, string> } | null;
}

export const FOUND_SECTIONS = ["places", "weather", "climate", "energy"] as const;
export type FoundSection = (typeof FOUND_SECTIONS)[number];

const SPEAKER_PLATFORMS = ["sonos", "cast", "music_assistant", "mass"];
const DEG = String.fromCharCode(176);

type Kind = "doors" | "windows" | "garage" | "lights" | "lock" | "speakers" | "temperature";
type Rec = Record<string, unknown>;

const isRec = (v: unknown): v is Rec => !!v && typeof v === "object" && !Array.isArray(v);
const s = (v: unknown): string => (typeof v === "string" ? v : "");

interface Ent {
  id: string;
  domain: string;
  st: HassEntity | undefined;
  platform: string;
  device: string;
  area: string;
}

function entities(hass: HassLike): Ent[] {
  const reg = hass.entities;
  const ids = reg ? Object.keys(reg) : Object.keys(hass.states);
  const out: Ent[] = [];
  for (const id of ids) {
    const r = reg?.[id] ?? {};
    if (r.hidden || r.entity_category) continue;
    const device = s(r.device_id);
    let area = s(r.area_id) || s(hass.devices?.[device]?.area_id);
    if (area && !hass.areas?.[area]) area = "";
    out.push({ id, domain: id.slice(0, id.indexOf(".")), st: hass.states[id], platform: s(r.platform), device, area });
  }
  return out;
}

const dcOf = (e: Ent) => s(e.st?.attributes["device_class"]);

function kindOf(e: Ent): Kind | null {
  const dc = dcOf(e);
  switch (e.domain) {
    case "binary_sensor":
      return dc === "door" || dc === "garage_door" || dc === "opening" ? "doors" : dc === "window" ? "windows" : null;
    case "cover":
      return dc === "garage" ? "garage" : null;
    case "lock":
      return "lock";
    case "light":
      return e.platform === "group" || Array.isArray(e.st?.attributes["entity_id"]) ? null : "lights";
    case "media_player":
      return dc === "speaker" || dc === "receiver" || (SPEAKER_PLATFORMS.includes(e.platform) && dc !== "tv") ? "speakers" : null;
    case "sensor": {
      const u = s(e.st?.attributes["unit_of_measurement"]);
      return dc === "temperature" && (u === `${DEG}C` || u === `${DEG}F`) ? "temperature" : null;
    }
    default:
      return null;
  }
}

function shortName(hass: HassLike, e: Ent, kind: Kind): string | undefined {
  const word = kind === "lights" ? /\s+lights?$/i : kind === "lock" ? /\s+lock$/i : null;
  const full = friendlyName(hass.states, e.id) ?? s(hass.entities?.[e.id]?.name);
  if (!word || !full) return undefined;
  const short = full.replace(word, "").trim();
  return short && short !== full ? short : undefined;
}

function floorMap(hass: HassLike): Map<string, Floor> {
  const fs = Object.values(hass.floors ?? {})
    .filter((f): f is NonNullable<typeof f> => !!f && !!f.floor_id)
    .map((f, i) => ({ id: f.floor_id, level: typeof f.level === "number" ? f.level : 0, i }))
    .sort((a, b) => b.level - a.level || a.i - b.i);
  const out = new Map<string, Floor>();
  if (!fs.length) return out;
  let main = fs.findIndex((f) => f.level <= 0);
  if (main < 0) main = fs.length - 1;
  fs.forEach((f, i) => out.set(f.id, i < main ? "upstairs" : i === main ? "main" : "basement"));
  return out;
}

const PER_FLOOR = 30;

function places(hass: HassLike, ents: Ent[]): PlaceYaml[] {
  const floors = floorMap(hass);
  const byArea = new Map<string, Ent[]>();
  const loose: Ent[] = [];
  for (const e of ents) {
    if (!kindOf(e)) continue;
    if (e.area) byArea.set(e.area, [...(byArea.get(e.area) ?? []), e]);
    else if (kindOf(e) !== "temperature") loose.push(e);
  }
  const carry = (xs: Ent[], area: Rec | undefined, loose: boolean): Omit<PlaceYaml, "name" | "floor" | "row" | "col"> => {
    const of = (k: Kind): ThingYaml[] =>
      xs
        .filter((e) => kindOf(e) === k)
        .map((e) => {
          const name = k === "speakers" ? (loose ? (friendlyName(hass.states, e.id) ?? undefined) : undefined) : shortName(hass, e, k);
          return name ? { entity: e.id, name } : e.id;
        });
    const own = s(area?.["temperature_entity_id"]);
    const temps = own && (hass.states[own] || hass.entities?.[own]) ? [own] : of("temperature").slice(0, 1).map((t) => (typeof t === "string" ? t : t.entity));
    const out: Omit<PlaceYaml, "name" | "floor" | "row" | "col"> = {};
    for (const k of ["doors", "windows", "garage", "lights", "speakers"] as const) {
      const v = of(k);
      if (v.length) out[k] = v;
    }
    const locks = of("lock");
    if (locks.length) out.lock = locks;
    if (temps.length && !loose) out.temperature = temps;
    return out;
  };
  const rows: Record<Floor, PlaceYaml[]> = { upstairs: [], main: [], basement: [] };
  const areas = Object.values(hass.areas ?? {}).filter((a): a is NonNullable<typeof a> => !!a && !!a.area_id);
  const ordered = [...[...floors.keys()].flatMap((f) => areas.filter((a) => a.floor_id === f)), ...areas.filter((a) => !a.floor_id || !floors.has(a.floor_id))];
  const more: Ent[] = [];
  for (const a of ordered) {
    const xs = byArea.get(a.area_id) ?? [];
    const c = carry(xs, a as unknown as Rec, false);
    if (!Object.keys(c).length) continue;
    const floor = (a.floor_id && floors.get(a.floor_id)) || "main";
    const list = rows[floor];
    if (list.length >= PER_FLOOR - (floor === "main" ? 1 : 0)) {
      more.push(...xs.filter((e) => kindOf(e) !== "temperature"));
      continue;
    }
    list.push({ name: a.name || a.area_id, floor, row: 0, col: 0, ...c });
  }
  const rest = carry([...more, ...loose], undefined, true);
  if (Object.keys(rest).length) rows.main.push({ name: "Elsewhere", floor: "main", row: 0, col: 0, ...rest });
  return (["upstairs", "main", "basement"] as const).flatMap((f) => rows[f].map((p, i) => ({ ...p, row: Math.floor(i / 3), col: i % 3 })));
}

function weather(ents: Ent[]): string {
  return ents.find((e) => e.domain === "weather" && (Number(e.st?.attributes["supported_features"]) & 7) > 0)?.id ?? "";
}

const onDevice = (ents: Ent[], device: string, dc: string) => (device ? (ents.find((e) => e.domain === "sensor" && e.device === device && dcOf(e) === dc)?.id ?? "") : "");

function climate(hass: HassLike, ents: Ent[], found: PlaceYaml[], wx: string): ClimateYaml | null {
  const zones: Array<{ key: string; ids: Ent[] }> = [];
  const acs: string[] = [];
  for (const e of ents) {
    if (e.domain !== "climate") continue;
    const modes = e.st?.attributes["hvac_modes"];
    if (!Array.isArray(modes)) continue;
    if (modes.includes("heat") || modes.includes("heat_cool")) {
      const dev = hass.devices?.[e.device];
      const name = (s(dev?.name_by_user) || s(dev?.name) || friendlyName(hass.states, e.id) || e.id).toLowerCase();
      const key = `${e.area} ${name}`;
      const z = zones.find((x) => x.key === key);
      if (z) z.ids.push(e);
      else zones.push({ key, ids: [e] });
    } else if (modes.includes("cool")) acs.push(e.id);
  }
  const chains = zones.map((z) => [...z.ids].sort((a, b) => Number(a.platform === "homekit_controller") - Number(b.platform === "homekit_controller")));
  const thermostatIds = chains.map((chain) =>
    chain[0]?.platform === "ecobee" && chain.every((e) => e.platform === "ecobee" || e.platform === "homekit_controller")
      ? [...chain.filter((e) => e.platform === "homekit_controller"), ...chain.filter((e) => e.platform === "ecobee")].map((e) => e.id)
      : chain.map((e) => e.id),
  );
  const out: ClimateYaml = {};
  if (thermostatIds.length === 1) out.thermostat = thermostatIds[0]!;
  else if (thermostatIds.length > 1) out.zones = thermostatIds.map((thermostat) => ({ thermostat }));
  if (acs.length) out.acs = acs;
  const wdev = ents.find((e) => e.id === wx)?.device ?? "";
  const outside = ents.some((e) => e.domain === "climate" && e.device === wdev) ? "" : onDevice(ents, wdev, "temperature");
  if (outside) out.outside = outside;
  const first = chains[0]?.[0];
  const area = first?.area ? hass.areas?.[first.area] : undefined;
  const room = area ? found.find((p) => p.name === (area.name || area.area_id) && p.temperature?.length) : undefined;
  if (first && room) {
    const air: NonNullable<ClimateYaml["air"]> = {};
    const co2 = onDevice(ents, first.device, "carbon_dioxide");
    const hum = onDevice(ents, first.device, "humidity") || s(area?.humidity_entity_id);
    const aqi = onDevice(ents, first.device, "aqi");
    if (co2) air.co2 = co2;
    if (hum) air.humidity = hum;
    if (aqi) air.aqi = aqi;
    if (Object.keys(air).length) {
      out.air = air;
      out.order = [room.name];
    }
  }
  return out.thermostat || out.zones || out.acs || out.outside ? out : null;
}

function energy(hass: HassLike, e: EnergyFound | null): EnergyYaml | null {
  const src = (e?.prefs?.energy_sources ?? []).filter(isRec);
  const ok = (v: unknown): string => (typeof v === "string" && /^[a-z_]+\.[a-z0-9_]+$/.test(v) && (!!hass.states[v] || !!hass.entities?.[v]) ? v : "");
  const of = (t: string) => src.filter((x) => x["type"] === t);
  const rate = (x: Rec) => ok(x["stat_rate"]) || (isRec(x["power_config"]) ? ok(x["power_config"]["stat_rate"]) : "");
  const out: EnergyYaml = { topology: "grid_tied" };
  for (const g of of("grid")) {
    const pc = isRec(g["power_config"]) ? g["power_config"] : {};
    const legacy = Array.isArray(g["power"]) && isRec(g["power"][0]) ? ok(g["power"][0]["stat_rate"]) : "";
    const one = rate(g) || legacy;
    if (one) out.grid_power = one;
    else if (ok(pc["stat_rate_from"]) && ok(pc["stat_rate_to"])) out.grid_power = { import: ok(pc["stat_rate_from"]), export: ok(pc["stat_rate_to"]) };
    if (out.grid_power) break;
  }
  const solars = of("solar");
  const solar = solars.map(rate).find(Boolean);
  if (solar) out.solar_power = solar;
  const home = of("home").map(rate).find(Boolean);
  if (home) out.home_power = home;
  const b = of("battery")[0];
  if (b) {
    const soc = ok(b["stat_soc"]);
    const power = rate(b);
    if (soc || power) {
      out.battery = {};
      if (soc) out.battery.soc = soc;
      if (power) out.battery.power = power;
      if (typeof b["capacity"] === "number" && b["capacity"] > 0) out.battery.capacity = b["capacity"];
      out.battery.name = typeof b["name"] === "string" && b["name"] ? b["name"] : "Battery";
    }
  }
  const circuits: ThingYaml[] = (e?.prefs?.device_consumption ?? []).filter(isRec).flatMap((d) => {
    const id = ok(d["stat_rate"]);
    if (!id || d["included_in_stat"]) return [];
    return [typeof d["name"] === "string" && d["name"] ? { entity: id, name: d["name"] } : id];
  });
  if (circuits.length) out.circuits = circuits;
  if (!out.grid_power && !out.solar_power && !out.battery && !out.home_power && !out.circuits) return null;
  const meters = of("grid").filter((g) => ok(g["stat_energy_from"]));
  const today: NonNullable<EnergyYaml["today"]> = {};
  if (meters.length === 1) {
    const from = ok(meters[0]!["stat_energy_from"]);
    today.grid = { entity: from, kind: "cumulative" };
    const cost = ok(meters[0]!["stat_cost"]) || ok(e?.info?.cost_sensors?.[from]);
    if (cost) today.cost = { entity: cost, kind: "cumulative" };
  }
  const sm = solars.filter((x) => ok(x["stat_energy_from"]));
  if (out.solar_power && sm.length === 1) today.solar = ok(sm[0]!["stat_energy_from"]);
  if (Object.keys(today).length) out.today = today;
  if (out.solar_power && solars.some((x) => Array.isArray(x["config_entry_solar_forecast"]) && x["config_entry_solar_forecast"].length)) out.forecast = "energy";
  return out;
}

export function discover(hass: HassLike, prefs: EnergyFound | null = null): HearthYaml {
  const ents = entities(hass);
  const found = places(hass, ents);
  const wx = weather(ents);
  const out: HearthYaml = {};
  if (found.length) out.places = found;
  if (wx) out.weather = wx;
  const c = climate(hass, ents, found, wx);
  if (c) out.climate = c;
  const en = energy(hass, prefs);
  if (en) out.energy = en;
  return out;
}
