import type { CostBand, HearthConfig } from "./config";
import type { HassLike, TileView } from "./types";
import { currencyOf, hour12, kwh, kwhOf, live, money, num, perKwh, tempOf, timeOf, use24, watt } from "./read";
import { baseBand, holidayOf, levelOf, stretches } from "./tariff";
import { peakNow, type PeakPill } from "./peak";

export type EPart = "solar" | "grid" | "battery" | "house" | "cost";

export interface Chart {
  entity: string;
  unit: "W" | "%" | "deg" | "ppm";
}

export interface Act {
  kind: "more" | "mode" | "light";
  entity: string;
  value?: string;
}

export interface EDetail {
  chart?: Chart;
  strip?: { entity: string; verb: string };
  lines: Array<[string, string]>;
  rows?: ERow[];
  entity?: string;
}

export interface ERow {
  name: string;
  value: string;
  bar: number | null;
  go?: string;
  act?: Act;
  detail?: EDetail;
}

export interface EPanel {
  title: string;
  now: string;
  rows: ERow[];
  chart?: Chart;
  lines?: Array<[string, string]>;
}

export interface Pill {
  key: Exclude<EPart, "cost">;
  label: string;
  value: string;
  note?: string;
}

export interface Figure {
  key: string;
  big: string;
  unit: string;
  note: string;
  known: boolean;
  glyph?: string | null;
  sky?: string;
}

export interface Flows {
  solarBattery: boolean;
  gridBattery: boolean;
  gridHouse: boolean;
  batteryHouse: boolean;
  solarHouse?: boolean;
}

export interface CostDay {
  label: string;
  cost: number | null;
  value: string;
  today: boolean;
  ahead?: boolean;
  more?: number;
  day?: number;
}

export interface PriceBand {
  from: number;
  to: number;
  rate: number;
  level: 0 | 1 | 2;
}

export interface Plot {
  key: string;
  ids: string[];
  from: number;
  t0: number;
  t1: number;
  unit: "W" | "%";
  ticks: Array<[number, string]>;
  calc?: (v: Record<string, number>) => number | null;
  faint?: { id: string; label: string; pts?: Point[] };
  strip?: PriceBand[];
  price?: boolean;
  entity: string;
}

export interface ELine {
  key: string;
  name: string;
  value: string;
  q?: string;
  bar?: number;
  sw?: number;
  plot?: Plot;
  note?: string;
  yet?: boolean;
}

export interface EDet {
  plot?: Plot;
  split?: number[];
  splitOpens?: boolean;
  lines: ELine[];
  gridTo?: boolean;
  gridOut?: boolean;
  week?: "cost" | "solar";
  group?: boolean;
}

export interface EnergyMore {
  cost?: number | null;
  grid?: number | null;
  forecast?: SolarCast | null;
}

export interface SolarCast {
  today: number | null;
  left: number | null;
  tomorrow: number | null;
  line: Point[];
}

export interface EnergyOpen {
  pills: Pill[];
  flows: Flows;
  figures: Figure[];
  panels: Record<EPart, EPanel>;
  details: Record<EPart, EDet>;
  week: CostDay[];
  first: EPart | null;
  sparks: Partial<Record<EPart, Plot>>;
  peak?: PeakPill;
}

const NO = "No data";
const HOUR = 3_600_000;
const DAY_MS = 86_400_000;

export function watts(v: number | null): string {
  if (v === null) return NO;
  if (Math.abs(v) >= 995) return `${(v / 1000).toFixed(1)} kW`;
  return `${Math.round(v / 10) * 10} W`;
}

export function dollars(v: number | null, code = "USD"): string {
  return v === null ? NO : money(v, code);
}

const MIDNIGHT = (h24: boolean) => (h24 ? "00:00" : "Midnight");
const NOON = (h24: boolean) => (h24 ? "12:00" : "Noon");

const kwhOr = (v: number | null) => (v === null ? NO : `${kwh(v)} kWh`);
const r2 = (v: number) => Math.round(v * 100) / 100;

export function clockAt(h: number, h24 = false): string {
  if (h >= 24) return h24 ? "00:00" : "midnight";
  let hh = Math.floor(h);
  let m = Math.round((h - hh) * 60);
  if (m === 60) {
    hh += 1;
    m = 0;
  }
  return hour12(hh % 24, m, h24);
}

export interface TiedNow {
  solar: number | null;
  net: number | null;
  battery: number | null;
  home: number | null;
  solarToBattery: number;
  gridToBattery: number;
}

export function tiedNow(hass: HassLike, cfg: HearthConfig): TiedNow {
  const E = cfg.entities;
  const P = cfg.energy;
  const solar = E.solar_in ? watt(hass, E.solar_in) : null;
  let net: number | null = null;
  if (P.grid) net = watt(hass, P.grid);
  else if (P.grid_import || P.grid_export) {
    const i = P.grid_import ? watt(hass, P.grid_import) : 0;
    const x = P.grid_export ? watt(hass, P.grid_export) : 0;
    net = i === null || x === null ? null : Math.max(0, i) - Math.max(0, x);
  }
  const battery = P.battery_power ? watt(hass, P.battery_power) : null;
  const whole = net !== null && (!E.solar_in || solar !== null) && (P.battery_power ? battery !== null : !P.battery);
  const home = P.home ? watt(hass, P.home) : whole ? Math.max(0, net! + (solar ?? 0) + (battery ?? 0)) : null;
  const charge = Math.max(0, -(battery ?? 0));
  const solarToBattery = Math.min(Math.max(0, solar ?? 0), charge);
  return { solar, net, battery, home, solarToBattery, gridToBattery: Math.max(0, charge - solarToBattery) };
}

function tiedGrid(cfg: HearthConfig): { ids: string[]; imp: (v: Record<string, number>) => number | null; out: (v: Record<string, number>) => number | null } {
  const P = cfg.energy;
  if (P.grid) {
    const g = P.grid;
    return { ids: [g], imp: (v) => (v[g] === undefined ? null : Math.max(0, v[g]!)), out: (v) => (v[g] === undefined ? null : Math.max(0, -v[g]!)) };
  }
  const i = P.grid_import;
  const x = P.grid_export;
  return { ids: [i, x].filter(Boolean), imp: (v) => (i && v[i] !== undefined ? Math.max(0, v[i]!) : null), out: (v) => (x && v[x] !== undefined ? Math.max(0, v[x]!) : null) };
}

export function exportToday(by: Record<string, Point[]>, cfg: HearthConfig, from: number): number | null {
  const g = tiedGrid(cfg);
  const k = kwhFromBins(combine(by, g.ids, g.out), from);
  return k !== null && k >= 0.05 ? k : null;
}

export function gridSeries(cfg: HearthConfig): Pick<Plot, "key" | "ids" | "calc" | "entity"> {
  const E = cfg.entities;
  if (cfg.energy.topology === "grid_tied") {
    const g = tiedGrid(cfg);
    return { key: `today:grid:${g.ids.join(",")}`, ids: g.ids, calc: g.imp, entity: g.ids[0] ?? "" };
  }
  return { key: `today:${E.mains}`, ids: [E.mains, E.grid_in, E.inverter_out], calc: (v) => v[E.mains] ?? null, entity: E.mains };
}

export function importToday(by: Record<string, Point[]>, p: Plot, from: number): number | null {
  return kwhFromBins(combine(by, p.ids, p.calc), from);
}

export function packsNow(hass: HassLike, cfg: HearthConfig): { kwh: number; pct: number } | null {
  const E = cfg.entities;
  const g = num(hass, E.gauge);
  if (g === null) return null;
  const a = E.ac500_pack.capacity;
  let k = (g / 100) * a;
  let w = g * a;
  let cap = a;
  for (const p of E.packs) {
    const pct = num(hass, p.entity);
    const stored = kwhOf(hass, p.energy, "Wh");
    if (pct === null || stored === null) return null;
    k += stored;
    w += pct * p.capacity;
    cap += p.capacity;
  }
  if (cap <= 0) return null;
  return { kwh: k, pct: w / cap };
}

export function priceBands(cfg: HearthConfig, now: Date, holiday = false): PriceBand[] {
  const t = cfg.energy.tariff;
  if (!t) return [];
  const at = (h: number) => {
    if (h >= 24) return dayStart(now, -1);
    const d = new Date(now);
    const hh = Math.floor(h);
    d.setHours(hh, Math.round((h - hh) * 60), 0, 0);
    return d.getTime();
  };
  return stretches(t, now, holiday).map((s) => ({ from: at(s.from), to: at(s.to), rate: s.band.rate, level: s.level }));
}

export function costRows(
  cfg: HearthConfig,
  day: Date,
  vals: Array<{ c: number | null; used: number | null }>,
  holiday: string | null,
  now: Date | null,
  cur = "USD",
  h24 = false,
): { lines: ELine[]; split: number[]; bands: Array<{ key: string; own: number | null }> } {
  const E = cfg.entities;
  const tar = cfg.energy.tariff;
  const usd = (v: number | null) => dollars(v, cur);
  const ofDay = tar ? stretches(tar, day, !!holiday) : [];
  const hrs: [number, number, number] = [0, 0, 0];
  for (const x of ofDay) hrs[x.level] += x.to - x.from;
  const daily = tar?.daily_charge ?? 0;
  const inBands = !!tar?.daily_charge_in_bands;
  const named = (level: 0 | 1 | 2, d: string) => (tar ? (tar.bands.find((b) => levelOf(tar, b.rate) === level)?.name ?? d) : d);
  const keys = ["off_peak", "mid_peak", "peak"] as const;
  const words = ["Off-peak", "Mid-peak", "Peak"];
  const h = now ? now.getHours() + now.getMinutes() / 60 : 24;
  const per = perKwh(cur);
  const bands = keys
    .map((key, i) => {
      const v = vals[i] ?? { c: null, used: null };
      const own = v.c === null ? null : inBands ? Math.max(0, r2(v.c - (daily * hrs[i]!) / 24)) : v.c;
      const mine = ofDay.filter((x) => x.level === i);
      const known = v.c !== null && (!E.cost[key].used || v.used !== null);
      const yet = !!now && known && !v.used && !own && !!mine.length && mine[0]!.from > h;
      return { key, i, name: named(i as 0 | 1 | 2, words[i]!), c: v.c, own, used: v.used, mine, yet };
    })
    .filter((b) => !!(E.cost[b.key].cost || E.cost[b.key].used));
  const allKnown = bands.every((b) => b.c !== null);
  const charge = allKnown && inBands && bands.length ? Math.max(0, r2(bands.reduce((t, b) => t + b.c! - b.own!, 0))) : r2(daily);
  const lines: ELine[] = [
    ...bands.map((b, i): ELine =>
      b.yet
        ? { key: b.key, name: b.name, q: b.mine.map((x) => `${clockAt(x.from, h24)} to ${clockAt(x.to, h24)}`).join(", "), value: `${per.text(b.mine[0]!.band.rate)}${per.unit.split("/")[0]}`, sw: i, yet: true }
        : { key: b.key, name: b.name, q: kwhOr(b.used), value: usd(b.own), sw: i },
    ),
    ...(daily > 0 && bands.length ? [{ key: "charge", name: "Daily charge", value: usd(charge), sw: bands.length }] : []),
    ...(holiday ? [{ key: "holiday", name: holiday, value: `${tar ? baseBand(tar).name : "Off-peak"} all day` }] : []),
  ];
  return { lines, split: [...bands.map((b) => b.own ?? 0), ...(daily > 0 ? [charge] : [])], bands };
}

export function priceWindow(cfg: HearthConfig, now: Date, from: number, to: number, holiday = false): PriceBand[] {
  const out: PriceBand[] = [];
  for (let back = 1; back >= -1; back--) {
    const d = new Date(dayStart(now, back) + HOUR);
    for (const b of priceBands(cfg, d, back === 0 && holiday)) {
      const a = Math.max(from, b.from);
      const z = Math.min(to, b.to);
      if (z <= a) continue;
      const last = out[out.length - 1];
      if (last && last.rate === b.rate && last.to === a) last.to = z;
      else out.push({ ...b, from: a, to: z });
    }
  }
  return out;
}

export function hourOfDay(t: number): number {
  const d = new Date(t);
  return d.getHours() + d.getMinutes() / 60;
}

export function rateAt(cfg: HearthConfig, t: number): number {
  const d = new Date(t);
  const tar = cfg.energy.tariff;
  return priceBands(cfg, d).find((b) => t >= b.from && t < b.to)?.rate ?? (tar ? baseBand(tar).rate : 0);
}

export function ticks24(now: Date, h24 = false): Array<[number, string]> {
  const end = now.getTime();
  const start = end - DAY_MS;
  const mid = midnight(now);
  const noon = mid + 12 * HOUR <= end ? mid + 12 * HOUR : mid - 12 * HOUR;
  const out: Array<[number, string]> = [];
  for (const [t, w] of [[mid, MIDNIGHT(h24)], [noon, NOON(h24)]] as Array<[number, string]>) {
    const f = (t - start) / DAY_MS;
    if (f > 0.08 && f < 0.88) out.push([f, w]);
  }
  out.sort((a, b) => a[0] - b[0]);
  out.push([1, "Now"]);
  return out;
}

export function energyOpen(
  hass: HassLike,
  cfg: HearthConfig,
  now: Date,
  tile: TileView,
  solarToday: number | null,
  days: Point[] | null = null,
  more: EnergyMore = {},
): EnergyOpen {
  const E = cfg.entities;
  const P = cfg.energy;
  const tied = P.topology === "grid_tied";
  const T = now.getTime();
  const h24 = use24(hass);
  const cur = currencyOf(hass);
  const usd = (v: number | null) => dollars(v, cur);
  const hourAt = (h: number) => hour12(h, 0, h24);
  const solar = watt(hass, E.solar_in);
  const gauge = num(hass, E.gauge);
  const s = solar ?? 0;
  const silent = P.battery && ((!!E.gauge && gauge === null) || live(hass, E.plan)?.attributes["battery_data_stale"] === true);

  const circuits: Array<{ name: string; w: number; entity: string }> = [];
  for (const c of E.circuits) {
    const w = watt(hass, c.entity);
    if (w !== null) circuits.push({ name: c.name, w: Math.max(0, w), entity: c.entity });
  }
  const shown = circuits.filter((c) => c.w >= 20).sort((a, b) => b.w - a.w).slice(0, 4);
  const counted = shown.reduce((t, c) => t + c.w, 0);

  let grid: number | null;
  let house: number | null;
  let flows: Flows;
  let exporting = false;
  if (tied) {
    const p = tiedNow(hass, cfg);
    grid = p.net === null ? null : Math.abs(p.net);
    exporting = p.net !== null && p.net < -50;
    house = p.home === null ? null : Math.max(p.home, counted);
    const b = silent ? null : p.battery;
    const toBattery = b === null ? 0 : p.solarToBattery;
    flows = {
      solarBattery: b !== null && solar !== null && toBattery > 30,
      gridBattery: false,
      gridHouse: p.net !== null && Math.abs(p.net) > 50,
      batteryHouse: b !== null && Math.max(0, b) + p.gridToBattery > 50,
      solarHouse: solar !== null && Math.max(0, s) - toBattery > 30,
    };
  } else {
    const acin = watt(hass, E.grid_in);
    const out = watt(hass, E.inverter_out);
    const mains = watt(hass, E.mains);
    const straight = mains === null || acin === null ? null : Math.max(0, mains - acin);
    grid = mains ?? acin;
    house = out === null ? null : Math.max(out + (straight ?? 0), counted);
    const viaInverter = acin === null || out === null ? null : Math.min(acin, out);
    const toBattery = acin === null || out === null ? null : Math.max(0, acin - out);
    flows = {
      solarBattery: !silent && solar !== null && s > 30,
      gridBattery: !silent && (toBattery ?? 0) > 50,
      gridHouse: viaInverter !== null && house !== null && viaInverter + (straight ?? 0) > 50 && house > 0,
      batteryHouse: !silent && viaInverter !== null && out !== null && out > (acin ?? 0) + 50,
      ...(P.battery ? {} : { solarHouse: solar !== null && s > 30 }),
    };
  }

  const packs = silent ? null : packsNow(hass, cfg);
  const usable = silent ? null : kwhOf(hass, E.usable);
  const battKwh = packs?.kwh ?? usable;
  const noKwh = !E.usable && !E.packs.length && !(E.ac500_pack.capacity > 0);
  const battNow = battKwh !== null ? `${kwh(battKwh)} kWh` : noKwh && !silent && gauge !== null ? `${Math.round(gauge)} %` : NO;
  const ps = peakNow(hass, cfg, now, h24, cur);
  const pills: Pill[] = [
    ...(E.solar_in ? [{ key: "solar" as const, label: "Solar", value: watts(solar) }] : []),
    { key: "grid", label: exporting ? "To grid" : "Grid", value: watts(grid) },
    ...(P.battery ? [{ key: "battery" as const, label: "Battery", value: battNow, ...(ps?.battery ? { note: ps.battery } : {}) }] : []),
    { key: "house", label: "House", value: watts(house) },
  ];
  const cast = P.forecast === "energy" ? (more.forecast ?? null) : null;
  const left = P.forecast === "energy" ? (cast?.left ?? null) : kwhOf(hass, E.solar_left);
  const forecast = P.forecast === "energy" ? (cast?.today ?? null) : kwhOf(hass, E.solar_forecast);
  const gridToday = E.grid_today ? (P.today.grid === "cumulative" ? (more.grid ?? null) : kwhOf(hass, E.grid_today)) : (more.grid ?? null);
  const costToday = E.cost_today ? (P.today.cost === "cumulative" ? (more.cost ?? null) : num(hass, E.cost_today)) : null;
  const solarNote = left === null ? "solar today" : left >= 0.05 ? `solar, ${kwh(left)} still to come` : "solar, done for today";
  const fig = (key: EPart, v: number | null, big: string, unit: string, note: string): Figure =>
    v === null ? { key, big: NO, unit: "", note, known: false } : { key, big, unit, note, known: true };
  const tg = tiedGrid(cfg);
  const gridKnown = !!E.grid_today || (tied ? tg.ids.length > 0 : !!(E.mains || E.grid_in));
  const figures: Figure[] = [
    ...(E.cost_today ? [fig("cost", costToday, usd(costToday), "", "spent today")] : []),
    ...(gridKnown ? [fig("grid", gridToday, gridToday === null ? "" : kwh(gridToday), "kWh", "from the grid")] : []),
    ...(E.solar_in || P.today.solar_meter ? [fig("solar", solarToday, solarToday === null ? "" : kwh(solarToday), "kWh", solarNote)] : []),
  ];

  const day0 = midnight(now);
  const ago = T - DAY_MS;
  const t24 = ticks24(now, h24);
  const one = (id: string, unit: "W" | "%"): Plot => ({ key: `24h:${id}`, ids: [id], from: ago, t0: ago, t1: T, unit, ticks: t24, entity: id });

  const tar = P.tariff;
  const holiday = holidayOf(hass, tar);
  const vals = (["off_peak", "mid_peak", "peak"] as const).map((k) => ({ c: num(hass, E.cost[k].cost), used: kwhOf(hass, E.cost[k].used) }));
  const cr = costRows(cfg, now, vals, holiday, now, cur, h24);
  const bands = cr.bands;
  const costLines = cr.lines;

  const strip = tar ? priceWindow(cfg, now, T - DAY_MS, T, !!holiday) : [];
  const cuts = strip.slice(1).map((b): [number, string] => [(b.from - ago) / DAY_MS, clockAt(hourOfDay(b.from), h24)]);
  const gridTicks: Array<[number, string]> = cuts.length && cuts.length <= 4 ? [...cuts.filter(([f]) => f > 0.06 && f < 0.88), [1, "Now"]] : t24;
  const gs = gridSeries(cfg);
  const gridPlot: Plot = { key: `24h:${gs.key}`, ids: gs.ids, from: ago, t0: ago, t1: T, unit: "W", ticks: gridTicks, calc: gs.calc!, ...(tar ? { strip, price: true } : {}), entity: gs.entity };

  const sun = live(hass, E.sun);
  const hourOf = (k: string, d: number) => {
    const v = sun?.attributes[k];
    const t = typeof v === "string" ? new Date(Date.parse(v)) : null;
    return t && Number.isFinite(t.getTime()) ? t.getHours() + t.getMinutes() / 60 : d;
  };
  const h0 = Math.min(6, Math.floor(hourOf("next_rising", 6)));
  const h1 = Math.max(18, Math.ceil(hourOf("next_setting", 18)));
  const at = (h: number) => day0 + h * HOUR;
  const fcLabel = forecast === null ? "forecast" : `forecast ${kwh(forecast)} kWh`;
  const solarPlot: Plot = {
    key: `today:${E.solar_in}+fc`,
    ids: P.forecast === "sensors" ? [E.solar_in, E.solar_forecast_now] : [E.solar_in],
    from: day0,
    t0: at(h0),
    t1: at(h1),
    unit: "W",
    ticks: [[0, hourAt(h0)], [(12 - h0) / (h1 - h0), NOON(h24)], [1, hourAt(h1 % 24)]],
    calc: (v) => v[E.solar_in] ?? null,
    ...(P.forecast === "sensors" ? { faint: { id: E.solar_forecast_now, label: fcLabel } } : P.forecast === "energy" ? { faint: { id: "", label: fcLabel, pts: cast?.line ?? [] } } : {}),
    entity: E.solar_in,
  };

  const packIds = [E.gauge, ...E.packs.map((p) => p.entity)];
  const caps = [E.ac500_pack.capacity, ...E.packs.map((p) => p.capacity)];
  const battPlot: Plot = {
    key: "24h:packs",
    ids: packIds,
    from: ago,
    t0: ago,
    t1: T,
    unit: "%",
    ticks: t24,
    calc: (v) => {
      let w = 0;
      let c = 0;
      let sum = 0;
      for (let i = 0; i < packIds.length; i++) {
        const x = v[packIds[i]!];
        if (x === undefined) return null;
        w += x * caps[i]!;
        c += caps[i]!;
        sum += x;
      }
      return c > 0 ? w / c : sum / packIds.length;
    },
    entity: E.gauge,
  };
  const pct = (v: number | null) => (v === null ? NO : `${Math.round(v)}%`);
  const g0 = silent ? null : gauge;
  const battLines: ELine[] = [
    ...(E.gauge
      ? [
          {
            key: "ac500",
            name: E.ac500_pack.name,
            bar: (g0 ?? 0) / 100,
            q: g0 === null || !(E.ac500_pack.capacity > 0) ? "" : `${kwh((g0 / 100) * E.ac500_pack.capacity)} kWh`,
            value: pct(g0),
          },
        ]
      : []),
    ...E.packs.map((p): ELine => {
      const charge = num(hass, p.entity);
      const stored = kwhOf(hass, p.energy, "Wh");
      const cyc = num(hass, p.cycles);
      const temp = tempOf(hass, p.temperature);
      const note = [cyc === null ? "" : `${Math.round(cyc)} cycles`, temp === null ? "" : `${Math.round(temp)}\u00b0`].filter(Boolean).join(" \u00b7 ");
      return { key: p.entity, name: p.name, bar: (charge ?? 0) / 100, q: stored === null ? "" : `${kwh(stored)} kWh`, value: pct(charge), plot: one(p.entity, "%"), note };
    }),
  ];

  const houseItems: Array<{ name: string; w: number; plot: Plot }> = shown.map((c) => ({ name: c.name, w: c.w, plot: one(c.entity, "W") }));
  if (house !== null && house - counted >= 5) {
    const ids = tied ? [...homeIds(cfg), ...shown.map((c) => c.entity)] : [E.inverter_out, E.mains, E.grid_in, ...shown.map((c) => c.entity)];
    const homeAt = homeBin(cfg);
    houseItems.push({
      name: "Everything else",
      w: house - counted,
      plot: {
        key: `24h:else:${shown.map((c) => c.entity).join(",")}`,
        ids,
        from: ago,
        t0: ago,
        t1: T,
        unit: "W",
        ticks: t24,
        calc: tied
          ? (v) => {
              const h = homeAt(v);
              if (h === null) return null;
              return Math.max(0, h - shown.reduce((t, x) => t + Math.max(0, v[x.entity] ?? 0), 0));
            }
          : (v) => {
              const o = v[E.inverter_out];
              if (o === undefined) return null;
              const m = v[E.mains];
              const a = v[E.grid_in];
              const st = m === undefined || a === undefined ? 0 : Math.max(0, m - a);
              const c = shown.reduce((t, x) => t + Math.max(0, v[x.entity] ?? 0), 0);
              return Math.max(0, o + st - c);
            },
        entity: tied ? (P.home || tg.ids[0] || "") : E.inverter_out,
      },
    });
  }
  houseItems.sort((a, b) => b.w - a.w);
  const houseLines: ELine[] = houseItems.map((h, i) => ({ key: h.name, name: h.name, value: watts(h.w), sw: i, plot: h.plot }));
  const houseIds = tied ? homeIds(cfg) : [E.inverter_out, E.mains, E.grid_in].filter(Boolean);
  const homeAll = tied ? homeBin(cfg) : null;
  const housePlot: Plot | null =
    houseIds.length && (tied || E.inverter_out)
      ? {
          key: `24h:house:${shown.map((c) => c.entity).join(",")}`,
          ids: [...houseIds, ...shown.map((c) => c.entity)],
          from: ago,
          t0: ago,
          t1: T,
          unit: "W",
          ticks: t24,
          calc: (v) => {
            let h: number | null;
            if (homeAll) h = homeAll(v);
            else {
              const o = v[E.inverter_out];
              const m = v[E.mains];
              const a = v[E.grid_in];
              h = o === undefined ? null : o + (m === undefined || a === undefined ? 0 : Math.max(0, m - a));
            }
            return h === null ? null : Math.max(h, shown.reduce((t, x) => t + Math.max(0, v[x.entity] ?? 0), 0));
          },
          entity: tied ? (P.home || tg.ids[0] || "") : E.inverter_out,
        }
      : null;

  const details: Record<EPart, EDet> = {
    cost: { ...(bands.length ? { split: cr.split } : {}), lines: costLines, week: "cost" },
    grid: tied ? { plot: gridPlot, lines: [], gridOut: true } : { plot: gridPlot, lines: [], gridTo: true },
    solar: { ...(E.solar_in ? { plot: solarPlot } : {}), lines: [], week: "solar" },
    battery: { plot: battPlot, lines: battLines },
    house: { ...(housePlot ? { plot: housePlot } : {}), split: houseItems.map((h) => h.w), splitOpens: true, lines: houseLines, group: true },
  };

  const panel = (title: string, v: string): EPanel => ({ title, now: v, rows: [] });
  return {
    pills,
    flows,
    figures,
    details,
    week: days ? costWeek(days, now, costToday, cur) : [],
    first: tile.tone === "trouble" && silent ? "battery" : null,
    sparks: {
      ...(E.solar_in ? { solar: one(E.solar_in, "W") } : {}),
      ...(E.gauge ? { battery: battPlot } : {}),
      ...(housePlot ? { house: housePlot } : {}),
      ...(gs.entity ? { grid: { key: `24h:${gs.key}`, ids: gs.ids, from: ago, t0: ago, t1: T, unit: "W" as const, ticks: t24, calc: gs.calc!, entity: gs.entity } } : {}),
    },
    panels: {
      solar: panel("Solar", watts(solar)),
      grid: panel(exporting ? "To grid" : "Grid", watts(grid)),
      battery: panel("Battery", battNow),
      house: panel("House, using now", watts(house)),
      cost: panel("Spent today", usd(costToday)),
    },
    ...(ps ? { peak: ps.pill } : {}),
  };
}

function homeIds(cfg: HearthConfig): string[] {
  const P = cfg.energy;
  if (P.home) return [P.home];
  return [...tiedGrid(cfg).ids, cfg.entities.solar_in, P.battery_power].filter(Boolean);
}

function homeBin(cfg: HearthConfig): (v: Record<string, number>) => number | null {
  const P = cfg.energy;
  const sol = cfg.entities.solar_in;
  if (P.home) return (v) => v[P.home] ?? null;
  const net = (v: Record<string, number>): number | undefined => {
    if (P.grid) return v[P.grid];
    if (!P.grid_import && !P.grid_export) return undefined;
    const i = P.grid_import ? v[P.grid_import] : 0;
    const x = P.grid_export ? v[P.grid_export] : 0;
    return i === undefined || x === undefined ? undefined : Math.max(0, i) - Math.max(0, x);
  };
  return (v) => {
    const g = net(v);
    if (g === undefined) return null;
    if (sol && v[sol] === undefined) return null;
    if (P.battery_power ? v[P.battery_power] === undefined : P.battery) return null;
    return Math.max(0, g + (sol ? v[sol]! : 0) + (P.battery_power ? v[P.battery_power]! : 0));
  };
}


export function combine(by: Record<string, Point[]>, ids: string[], calc?: (v: Record<string, number>) => number | null): Point[] {
  const at = new Map<number, Record<string, number>>();
  for (const id of ids) for (const p of by[id] ?? []) (at.get(p.t) ?? at.set(p.t, {}).get(p.t)!)[id] = p.v;
  const out: Point[] = [];
  for (const [t, v] of [...at.entries()].sort((a, b) => a[0] - b[0])) {
    const x = calc ? calc(v) : (v[ids[0]!] ?? null);
    if (x !== null && Number.isFinite(x)) out.push({ t, v: x });
  }
  return out;
}

export function gridSplit(by: Record<string, Point[]>, mains: string, acin: string, out: string, from: number): { battery: number; house: number } | null {
  const part = (house: boolean) => (v: Record<string, number>) => {
    const m = v[mains];
    const a = v[acin];
    const o = v[out];
    if (m === undefined || a === undefined || o === undefined) return null;
    const b = Math.min(Math.max(0, m), Math.max(0, a - Math.max(0, o)));
    return house ? Math.max(0, m) - b : b;
  };
  const ids = [mains, acin, out];
  const battery = kwhFromBins(combine(by, ids, part(false)), from);
  const house = kwhFromBins(combine(by, ids, part(true)), from);
  return battery === null || house === null ? null : { battery, house };
}

export function solarWeek(days: Point[], now: Date, today: number | null, tomorrow: number | null, back = 5, meter = false, ahead = true, left: number | null = null): CostDay[] {
  const out: CostDay[] = [];
  for (let b = back; b >= 1; b--) {
    const from = dayStart(now, b);
    const to = dayStart(now, b - 1);
    const hit = days.find((p) => p.t >= from && p.t < to);
    const v = hit ? Math.max(0, meter ? hit.v : (hit.v * 24) / 1000) : null;
    out.push({ label: DAYS[new Date(from).getDay()]!, cost: v, value: v === null ? "-" : kwh(v), today: false, day: from });
  }
  out.push({ label: "Today", cost: today, value: today === null ? "-" : kwh(today), today: true, day: dayStart(now, 0), ...(left !== null && left > 0 ? { more: left } : {}) });
  if (!ahead) return out;
  const next = dayStart(now, -1);
  out.push({ label: DAYS[new Date(next).getDay()]!, cost: tomorrow, value: tomorrow === null ? "-" : kwh(tomorrow), today: false, ahead: true });
  return out;
}

export function castPoints(r: unknown): Point[] {
  const at = new Map<number, number>();
  if (r && typeof r === "object") {
    for (const entry of Object.values(r as Record<string, unknown>)) {
      const wh = (entry as { wh_hours?: unknown } | null)?.wh_hours;
      if (!wh || typeof wh !== "object") continue;
      for (const [k, v] of Object.entries(wh as Record<string, unknown>)) {
        const t = Date.parse(k);
        if (Number.isFinite(t) && typeof v === "number" && Number.isFinite(v)) at.set(t, (at.get(t) ?? 0) + v);
      }
    }
  }
  return [...at.entries()].sort((a, b) => a[0] - b[0]).map(([t, v]) => ({ t, v }));
}

export function solarCast(wh: Point[], now: Date): SolarCast {
  const day0 = midnight(now);
  const day1 = dayStart(now, -1);
  const day2 = dayStart(now, -2);
  const T = now.getTime();
  const spans = wh.map((p, i) => {
    const next = wh[i + 1];
    const prev = wh[i - 1];
    const dur = Math.min(HOUR, next ? next.t - p.t : prev ? p.t - prev.t : HOUR) || HOUR;
    return { t: p.t, dur, wh: p.v };
  });
  let today: number | null = null;
  let left: number | null = null;
  let tomorrow: number | null = null;
  for (const s of spans) {
    if (s.t >= day0 && s.t < day1) {
      today = (today ?? 0) + s.wh / 1000;
      const end = s.t + s.dur;
      left = (left ?? 0) + (end > T ? ((s.wh / 1000) * (end - Math.max(s.t, T))) / s.dur : 0);
    } else if (s.t >= day1 && s.t < day2) tomorrow = (tomorrow ?? 0) + s.wh / 1000;
  }
  const mids = spans.filter((s) => s.t + s.dur > day0 - HOUR && s.t < day1 + HOUR).map((s) => ({ t: s.t + s.dur / 2, w: s.wh / (s.dur / HOUR) }));
  const line: Point[] = [];
  if (mids.length) {
    let j = 0;
    for (let t = day0 + BIN / 2; t < day1; t += BIN) {
      while (j + 1 < mids.length && mids[j + 1]!.t <= t) j++;
      const a = mids[j]!;
      const b = mids[j + 1];
      if (t < a.t || !b) continue;
      line.push({ t, v: a.w + ((b.w - a.w) * (t - a.t)) / (b.t - a.t) });
    }
  }
  return { today, left, tomorrow, line };
}

export function measureSpan(pts: Point[], a: number, b: number, rate?: (t: number) => number): { kwh: number; avg: number | null; cost: number | null; covered: number } {
  let wh = 0;
  let ms = 0;
  let cost = 0;
  for (const p of pts) {
    const s0 = p.t - BIN / 2;
    if (s0 < a || s0 + BIN > b) continue;
    const e = (Math.max(0, p.v) * BIN) / 3_600_000;
    wh += e;
    ms += BIN;
    if (rate) cost += (e / 1000) * rate(s0);
  }
  return { kwh: wh / 1000, avg: ms ? wh / (ms / 3_600_000) : null, cost: rate && ms ? cost : null, covered: ms };
}

export function spanWords(pts: Point[], a: number, b: number, unit: "W" | "%", rate?: (t: number) => number, h24 = false, cur = "USD"): string {
  const at = (t: number) => timeOf(t, h24);
  const span = `${at(a)} to ${at(b)}`;
  const inside = pts.filter((p) => p.t - BIN / 2 >= a && p.t + BIN / 2 <= b);
  if (!inside.length) return `${span}, ${NO}`;
  if (unit === "%") return `${span}, ${Math.round(inside[0]!.v)}% to ${Math.round(inside[inside.length - 1]!.v)}%`;
  const m = measureSpan(pts, a, b, rate);
  const k = m.kwh < 1 ? m.kwh.toFixed(2) : kwh(m.kwh);
  return `${span}, ${k} kWh, ${watts(m.avg)} avg${m.cost === null ? "" : `, ${dollars(m.cost, cur)}`}`;
}

export function scaleTop(v: number): number {
  const p = Math.pow(10, Math.floor(Math.log10(Math.max(v, 1))));
  for (const m of [1, 2, 4, 5, 10]) if (m * p >= v) return m * p;
  return 10 * p;
}

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function dayStart(now: Date, back: number): number {
  const d = new Date(now);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - back);
  return d.getTime();
}

export function costWeek(days: Point[], now: Date, today: number | null, cur = "USD"): CostDay[] {
  const out: CostDay[] = [];
  for (let back = 6; back >= 0; back--) {
    const from = dayStart(now, back);
    const to = dayStart(now, back - 1);
    const hit = back === 0 ? null : days.find((p) => p.t >= from && p.t < to);
    const cost = back === 0 ? today : hit ? Math.max(0, hit.v) : null;
    out.push({ label: DAYS[new Date(from).getDay()]!, cost, value: dollars(cost, cur), today: back === 0, day: from });
  }
  return out;
}


export interface Point {
  t: number;
  v: number;
}

export interface StatRow {
  start: number | string;
  mean?: number | null;
  state?: number | null;
  change?: number | null;
}

export const BIN = 300_000;

export function dayTotals(rows: StatRow[] | undefined): Point[] {
  const out: Point[] = [];
  for (const r of rows ?? []) {
    const t = typeof r.start === "number" ? r.start : Date.parse(r.start);
    if (typeof r.state === "number" && Number.isFinite(r.state) && Number.isFinite(t)) out.push({ t, v: r.state });
  }
  return out;
}

export function dayChanges(rows: StatRow[] | undefined): Point[] {
  const out: Point[] = [];
  for (const r of rows ?? []) {
    const t = typeof r.start === "number" ? r.start : Date.parse(r.start);
    if (typeof r.change === "number" && Number.isFinite(r.change) && Number.isFinite(t)) out.push({ t, v: r.change });
  }
  return out;
}

export function statPoints(rows: StatRow[] | undefined): Point[] {
  const out: Point[] = [];
  for (const r of rows ?? []) {
    const t = (typeof r.start === "number" ? r.start : Date.parse(r.start)) + BIN / 2;
    if (typeof r.mean === "number" && Number.isFinite(r.mean) && Number.isFinite(t)) out.push({ t, v: r.mean });
  }
  return out;
}

export function kwhFromBins(points: Point[], from: number): number | null {
  const mine = points.filter((p) => p.t - BIN / 2 >= from);
  if (!mine.length) return null;
  return mine.reduce((t, p) => t + Math.max(0, p.v) * (BIN / 3_600_000), 0) / 1000;
}

export function midnight(now: Date): number {
  const d = new Date(now);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}
