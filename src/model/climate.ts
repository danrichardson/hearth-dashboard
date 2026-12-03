import type { Floor, HearthConfig } from "./config";
import { dayStart, type CostDay, type EPanel, type ERow, type Figure, type Point } from "./energy";
import type { HassLike, TileView } from "./types";
import { attrNum, attrStr, deg, live, metric, num, tempOf, timeOf, use24 } from "./read";
import { duration, isRunning, spans, total, type HRow, type Span } from "./history";
import { climateNow } from "./tiles";

export interface CZone {
  name: string;
  entity: string;
  setpoint: number | null;
  word: string;
}
import { condition, skyOf } from "./rest";

export interface CRoom {
  name: string;
  row: number;
  col: number;
  temp: number | null;
  value: string;
  odd: boolean;
  key: string;
  entity: string;
}

export interface CFloor {
  floor: Floor;
  rows: number;
  rooms: CRoom[];
}

export interface ClimateOpen {
  ctl: { entity: string; setpoint: number | null } | null;
  figures: Figure[];
  floors: CFloor[];
  odd: string;
  panels: Record<string, EPanel>;
  first: string | null;
  zones?: CZone[];
}

const NO = "No data";
export const ODD = 3;
const GAP = 2;
const ODD_C = 2;
const GAP_C = 1;

const MODES: Record<string, string> = {
  heat: "Heat",
  cool: "Cool",
  heat_cool: "Heat and cool",
  auto: "Auto",
  dry: "Dry",
  fan_only: "Fan",
  off: "Off",
};
export const modeName = (m: string): string => MODES[m] ?? m;

const mean = (a: number[]) => a.reduce((s, v) => s + v, 0) / a.length;
const median = (a: number[]) => {
  const s = [...a].sort((x, y) => x - y);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m]! : (s[m - 1]! + s[m]!) / 2;
};

const FLOOR_WORDS: Record<Floor, string> = { upstairs: "Upstairs", main: "The main floor", basement: "The basement" };
const FLOORS: Floor[] = ["upstairs", "main", "basement"];

export function oddOne(rooms: Array<{ name: string; floor: Floor; temp: number | null }>, celsius = false): { text: string; names: string[] } {
  const ODDS = celsius ? ODD_C : ODD;
  const GAPS = celsius ? GAP_C : GAP;
  const known = rooms.filter((r): r is { name: string; floor: Floor; temp: number } => r.temp !== null);
  const none = { text: "", names: [] };
  if (known.length < 3) return none;
  const word = (d: number) => `${deg(Math.abs(d))} ${d > 0 ? "warmer" : "colder"} than the rest`;
  for (const f of FLOORS) {
    const on = known.filter((r) => r.floor === f);
    const off = known.filter((r) => r.floor !== f);
    if (on.length < 2 || !off.length) continue;
    const a = on.map((r) => r.temp);
    const b = off.map((r) => r.temp);
    const apart = Math.min(...a) - Math.max(...b) >= GAPS || Math.min(...b) - Math.max(...a) >= GAPS;
    const d = Math.round(mean(a) - mean(b));
    if (apart && Math.abs(d) >= ODDS) return { text: `${FLOOR_WORDS[f]} is ${word(d)}`, names: on.map((r) => r.name) };
  }
  let best: { name: string; d: number } | null = null;
  for (const r of known) {
    const d = Math.round(r.temp - median(known.filter((o) => o !== r).map((o) => o.temp)));
    if (Math.abs(d) >= ODDS && (!best || Math.abs(d) > Math.abs(best.d))) best = { name: r.name, d };
  }
  return best ? { text: `${best.name} is ${word(best.d)}`, names: [best.name] } : none;
}

export function climateOpen(hass: HassLike, cfg: HearthConfig, now: Date, tile: TileView, runsIn: Span[] | null): ClimateOpen {
  let runs = runsIn;
  const E = cfg.entities;
  const c = climateNow(hass, cfg);
  const dev = live(hass, tile.entity);
  const cooling = tile.tone === "cool";
  const word = cooling ? "Cooling" : "Heat";
  const h24 = use24(hass);
  const at = (t: number) => timeOf(t, h24);

  const ctl = tile.tone === "trouble" || !dev ? null : { entity: dev.entity_id, setpoint: tile.setpoint ?? null };
  const round = (v: number) => (metric(hass) ? Math.round(v * 2) / 2 : Math.round(v));
  const zones: CZone[] | undefined =
    c.zones.length > 1
      ? c.zones.map((x) => {
          const set = attrNum(x.t, "temperature");
          const sp = x.t && x.t.state !== "off" && set !== null ? round(set) : null;
          return { name: x.z.name, entity: x.t?.entity_id ?? x.z.thermostat[0] ?? "", setpoint: sp, word: x.t ? modeName(x.t.state) : NO };
        })
      : undefined;
  const devicesThere = c.zones.length > 0 || E.acs.length > 0;
  if (!tile.entity.startsWith("climate.")) runs = null;

  const wx = live(hass, E.weather);
  const out = attrNum(wx, "temperature") ?? tempOf(hass, E.outside);
  const feels = attrNum(wx, "apparent_temperature");
  const hum = attrNum(wx, "humidity");
  const wind = attrNum(wx, "wind_speed");
  const windUnit = attrStr(wx, "wind_speed_unit") ?? "mph";
  const night = live(hass, E.sun)?.state === "below_horizon";
  const outLines: Array<[string, string]> = [];
  if (hum !== null) outLines.push(["Humidity", `${Math.round(hum)}%`]);
  if (wind !== null) outLines.push(["Wind", `${Math.round(wind)} ${windUnit}`]);

  const co2 = num(hass, E.air.co2);
  const ah = num(hass, E.air.humidity);
  const aqi = num(hass, E.air.aqi);
  const air: Array<[string, string]> = [];
  if (co2 !== null) air.push(["CO2", `${Math.round(co2)} ppm`]);
  if (ah !== null) air.push(["Humidity", `${Math.round(ah)}%`]);
  if (aqi !== null) air.push(["Air quality index", String(Math.round(aqi))]);
  let spare = 0;
  const rooms = E.rooms.map((r, i) => {
    const id = r.entity.find((e) => num(hass, e) !== null);
    const temp = id ? tempOf(hass, id) : null;
    const p = cfg.places.find((x) => x.name === r.name);
    const where = p ? { floor: p.floor, row: p.row, col: p.col } : { floor: "main" as Floor, row: 99, col: spare++ % 3 };
    return { name: r.name, entity: id ?? r.entity[0] ?? "", temp, key: `room:${i}`, first: i === 0, ...where };
  });
  const odd = oddOne(rooms, metric(hass));
  const floors: CFloor[] = [];
  for (const f of FLOORS) {
    const here = rooms.filter((r) => r.floor === f);
    if (!here.length) continue;
    const used = [...new Set(here.map((r) => r.row))].sort((a, b) => a - b);
    const list = here
      .map((r) => ({ name: r.name, row: used.indexOf(r.row), col: r.col, temp: r.temp, value: r.temp === null ? NO : deg(r.temp), odd: odd.names.includes(r.name), key: r.key, entity: r.entity }))
      .sort((a, b) => a.row - b.row || a.col - b.col);
    floors.push({ floor: f, rows: used.length, rooms: list });
  }

  const nowMs = now.getTime();
  const ranMs = runs ? total(runs, nowMs) : null;
  const onNow = runs?.some((r) => r.to === null) ?? false;
  const devices: ERow[] = [];
  const many = c.zones.length > 1;
  for (const x of many ? c.zones : c.zones.slice(0, 1)) {
    const t = many ? x.t : c.thermostat;
    const tName = many ? x.z.name : "Thermostat";
    if (!t) devices.push({ name: tName, value: NO, bar: null, act: { kind: "more", entity: x.z.thermostat[0] ?? "" } });
    else {
      const set = attrNum(t, "temperature");
      const act = t.attributes["hvac_action"];
      const v =
        t.state === "off"
          ? "Off"
          : act === "heating"
            ? "Heating"
            : act === "cooling"
              ? "Cooling"
              : `${modeName(t.state)}, idle${set !== null ? `, set to ${deg(set)}` : ""}`;
      devices.push({ name: tName, value: v, bar: null, act: { kind: "more", entity: t.entity_id } });
    }
  }
  for (const a of E.acs) {
    const e = live(hass, a.entity);
    const set = attrNum(e, "temperature");
    const v = !e ? NO : e.state === "off" ? "Off" : `${modeName(e.state)}${set !== null ? ` to ${deg(set)}` : ""}`;
    devices.push({ name: a.name, value: v, bar: null, act: { kind: "more", entity: a.entity } });
  }
  const hours = ranMs === null ? null : ranMs / 3_600_000;
  const ranBig = hours === null ? NO : hours < 1 ? String(Math.round(hours * 60)) : hours.toFixed(1);
  const ranUnit = hours === null ? "" : hours < 1 ? "min" : "h";
  const ranNote = onNow ? `${word.toLowerCase()} so far today` : `${word.toLowerCase()} ran today`;

  const figures: Figure[] = [
    out === null ? { key: "outside", big: NO, unit: "", note: "outside", known: false } : { key: "outside", big: deg(out), unit: "", note: feels !== null ? `outside, feels ${deg(feels)}` : "outside", known: true, glyph: wx ? skyOf(wx.state, night) : null, sky: wx ? condition(wx.state) : "" },
    ...(devicesThere ? [{ key: "ran", big: ranBig, unit: ranUnit, note: ranNote, known: hours !== null }] : []),
  ];

  const panels: Record<string, EPanel> = {
    outside: { title: "Outside", now: out === null ? NO : deg(out), rows: [], chart: { entity: E.outside, unit: "deg" }, lines: outLines },
  };
  if (devicesThere) {
    panels["ran"] = {
      title: `${word} today`,
      now: hours === null ? NO : duration(ranMs!),
      rows: devices.filter((d) => many || !ctl || d.act?.kind !== "more" || d.act.entity !== ctl.entity),
    };
  }
  for (const r of rooms) {
    panels[r.key] = { title: r.name, now: r.temp === null ? NO : deg(r.temp), rows: [], chart: { entity: r.entity, unit: "deg" }, lines: r.first ? air : [] };
  }

  return { ctl, figures, floors, odd: odd.text, panels, first: null, ...(zones ? { zones } : {}) };
}

export function setpointSteps(rows: HRow[] | null | undefined, from: number, to: number): Array<Point | null> {
  const out: Array<Point | null> = [];
  let cur: number | null = null;
  for (const r of rows ?? []) {
    const t = Math.max(from, (r.lu ?? r.lc ?? 0) * 1000);
    if (t > to) break;
    if (!r.a) continue;
    const v = typeof r.a["temperature"] === "number" && r.s !== "off" ? (r.a["temperature"] as number) : null;
    if (v === cur) continue;
    if (cur !== null) out.push({ t, v: cur });
    if (v === null) out.push(null);
    else out.push({ t, v });
    cur = v;
  }
  if (cur !== null) out.push({ t: to, v: cur });
  return out;
}

export function runDays(rows: HRow[] | null, now: Date, back = 6): CostDay[] {
  const T = now.getTime();
  const out: CostDay[] = [];
  for (let k = back; k >= 0; k--) {
    const from = dayStart(now, k);
    const to = k ? dayStart(now, k - 1) : T;
    const ms = rows ? total(spans(rows, from, to, isRunning), to) : null;
    const h = ms === null ? null : ms / 3_600_000;
    out.push({ label: k ? new Date(from).toLocaleDateString("en-US", { weekday: "short" }) : "Today", cost: h, value: h === null ? "-" : h.toFixed(1), today: !k, day: from });
  }
  return out;
}

export function dayRuns(rows: HRow[] | null, from: number, to: number): { runs: Span[]; sets: Point[] } {
  const runs = rows ? spans(rows, from, to, isRunning) : [];
  const steps = setpointSteps(rows, from, to).filter((p): p is Point => p !== null);
  const starts: Point[] = [];
  for (const p of steps) {
    if (p.t <= from + 60_000 && starts.length && starts[starts.length - 1]!.t <= from + 60_000) starts.pop();
    if (!starts.length || starts[starts.length - 1]!.v !== p.v) starts.push(p);
  }
  const sets: Point[] = [];
  starts.forEach((p, i) => {
    const next = starts[i + 1];
    if (next && next.t - p.t < 10 * 60_000 && p.t > from) return;
    if (sets.length && sets[sets.length - 1]!.v === p.v) return;
    sets.push(p);
  });
  return { runs, sets };
}

export function stretchStats(
  pts: ReadonlyArray<{ t: number; v: number } | null>,
  ranges: ReadonlyArray<{ startMs: number; endMs: number }>,
): { avg: number; lo: number; hi: number } | null {
  const xs = pts.filter((p): p is { t: number; v: number } => !!p && Number.isFinite(p.v)).sort((a, b) => a.t - b.t);
  let area = 0;
  let span = 0;
  let lo = Infinity;
  let hi = -Infinity;
  for (const r of ranges) {
    const a = Math.min(r.startMs, r.endMs);
    const b = Math.max(r.startMs, r.endMs);
    let i = xs.findIndex((p) => p.t > a);
    if (i === -1) i = xs.length;
    let cur = i > 0 ? xs[i - 1]! : xs[i];
    let c = Math.max(a, cur?.t ?? b);
    if (!cur || c >= b) continue;
    lo = Math.min(lo, cur.v);
    hi = Math.max(hi, cur.v);
    for (let k = i; k < xs.length && xs[k]!.t < b; k++) {
      const p = xs[k]!;
      if (p.t > c) {
        area += cur.v * (p.t - c);
        span += p.t - c;
        c = p.t;
      }
      cur = p;
      lo = Math.min(lo, p.v);
      hi = Math.max(hi, p.v);
    }
    area += cur.v * (b - c);
    span += b - c;
  }
  return span > 0 ? { avg: area / span, lo, hi } : null;
}

export function valueAt(pts: ReadonlyArray<{ t: number; v: number } | null> | undefined, t: number): number | null {
  let v: number | null = null;
  for (const p of pts ?? []) {
    if (!p) continue;
    if (p.t > t) break;
    v = p.v;
  }
  return v;
}
