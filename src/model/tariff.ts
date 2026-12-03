import type { HassLike } from "./types";
import { live } from "./read";

export interface TariffBand {
  name: string;
  rate: number;
  from: number | null;
  to: number | null;
  days: number[];
}

export interface Tariff {
  bands: TariffBand[];
  daily_charge: number;
  daily_charge_in_bands: boolean;
  holidays: { entity: string; attribute: string } | null;
}

export interface Tou {
  midpeak_start: number;
  peak_start: number;
  peak_end: number;
  rates: { off_peak: number; mid_peak: number; peak: number };
  daily_charge: number;
}

export interface Stretch {
  from: number;
  to: number;
  band: TariffBand;
  level: 0 | 1 | 2;
}

const WEEKDAYS = [1, 2, 3, 4, 5];
const timed = (b: TariffBand) => b.from !== null && b.to !== null;

export function baseBand(t: Tariff): TariffBand {
  return t.bands.find((b) => !timed(b)) ?? [...t.bands].sort((a, b) => a.rate - b.rate)[0]!;
}

export function ratesOf(t: Tariff): number[] {
  return [...new Set(t.bands.map((b) => b.rate))].sort((a, b) => a - b);
}

export function levelOf(t: Tariff, rate: number): 0 | 1 | 2 {
  const rs = ratesOf(t);
  const i = rs.indexOf(rate);
  return i <= 0 ? 0 : i === rs.length - 1 ? 2 : 1;
}

function pieces(b: TariffBand): Array<[number, number]> {
  const f = b.from!;
  const to = b.to!;
  if (to === f) return [];
  return to > f ? [[f, to]] : [[f, 24], [0, to]];
}

const holds = (b: TariffBand, weekday: number) => !b.days.length || b.days.includes(weekday);

export function stretches(t: Tariff, day: Date, holiday = false): Stretch[] {
  const wd = holiday ? 0 : day.getDay();
  const base = baseBand(t);
  const on = t.bands.filter((b) => b !== base && timed(b) && holds(b, wd));
  const cuts = new Set<number>([0, 24]);
  for (const b of on) for (const [a, z] of pieces(b)) cuts.add(a).add(z);
  const at = [...cuts].sort((a, b) => a - b);
  const out: Stretch[] = [];
  for (let i = 0; i + 1 < at.length; i++) {
    const a = at[i]!;
    const z = at[i + 1]!;
    let band = base;
    for (const b of on) if (pieces(b).some(([p, q]) => a >= p && z <= q)) band = b;
    const last = out[out.length - 1];
    if (last && last.band === band) last.to = z;
    else out.push({ from: a, to: z, band, level: levelOf(t, band.rate) });
  }
  return out;
}

export function isTariffDay(t: Tariff | null, d: Date): boolean {
  if (!t) return false;
  const base = baseBand(t);
  return t.bands.some((b) => b !== base && timed(b) && b.rate !== base.rate && holds(b, d.getDay()));
}

export function peakBand(t: Tariff | null): TariffBand | null {
  if (!t) return null;
  const base = baseBand(t);
  let top: TariffBand | null = null;
  for (const b of t.bands) if (timed(b) && b !== base && b.rate > base.rate && (!top || b.rate > top.rate)) top = b;
  return top;
}

export function firstPaid(t: Tariff | null): number | null {
  if (!t) return null;
  const base = baseBand(t);
  const xs = t.bands.filter((b) => timed(b) && b !== base && b.rate > base.rate).map((b) => b.from!);
  return xs.length ? Math.min(...xs) : null;
}

export function holidayOf(hass: HassLike, t: Tariff | null): string | null {
  const h = t?.holidays;
  if (!h?.entity) return null;
  const e = live(hass, h.entity);
  if (!e) return null;
  if (h.attribute) {
    const v = e.attributes[h.attribute];
    if (typeof v !== "string" || !v.trim()) return null;
    return v.replace(/^\d{4}-\d{2}-\d{2}\s*/, "").trim() || "Holiday";
  }
  if (e.state !== "on") return null;
  const m = e.attributes["message"];
  return typeof m === "string" && m.trim() ? m.trim() : "Holiday";
}

export function tariffFromTou(tou: Tou, holidays: Tariff["holidays"]): Tariff {
  return {
    bands: [
      { name: "Off-peak", rate: tou.rates.off_peak, from: null, to: null, days: [] },
      { name: "Mid-peak", rate: tou.rates.mid_peak, from: tou.midpeak_start, to: tou.peak_start, days: [...WEEKDAYS] },
      { name: "Peak", rate: tou.rates.peak, from: tou.peak_start, to: tou.peak_end, days: [...WEEKDAYS] },
    ],
    daily_charge: tou.daily_charge,
    daily_charge_in_bands: true,
    holidays,
  };
}

export function touOf(t: Tariff | null): Tou {
  if (!t) return { midpeak_start: 0, peak_start: 0, peak_end: 0, rates: { off_peak: 0, mid_peak: 0, peak: 0 }, daily_charge: 0 };
  const base = baseBand(t);
  const [mid, peak] = t.bands.filter((b) => b !== base && timed(b));
  return {
    midpeak_start: mid?.from ?? 0,
    peak_start: peak?.from ?? mid?.to ?? 0,
    peak_end: peak?.to ?? 0,
    rates: { off_peak: base.rate, mid_peak: mid?.rate ?? 0, peak: peak?.rate ?? 0 },
    daily_charge: t.daily_charge,
  };
}
