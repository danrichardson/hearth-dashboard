
import type { TimeRange } from "../data/types";

export interface ChartSeries {
  id: string; // entity id
  name: string;
  color: string; // any CSS color
  points: ChartPoint[];
  unit: string;
  axis: 0 | 1;
  anchorZero: boolean;
  dash?: boolean;
  width?: number;
}

export interface ChartPoint {
  t: number; // epoch ms
  v: number | null; // value in the series' canonical unit; null breaks the line (unknown / unavailable)
}

export function niceStep(span: number, targetTicks: number): number {
  if (!(span > 0)) return 1;
  const rough = span / Math.max(1, targetTicks);
  const pow = Math.pow(10, Math.floor(Math.log10(rough)));
  const frac = rough / pow;
  const nice = frac <= 1 ? 1 : frac <= 2 ? 2 : frac <= 5 ? 5 : 10;
  return nice * pow;
}

export interface ValueAxis {
  min: number;
  max: number;
  ticks: number[];
}

export function valueAxis(values: readonly number[], targetTicks = 5, anchorZero = true): ValueAxis {
  let lo = Infinity;
  let hi = -Infinity;
  for (const v of values) {
    if (v < lo) lo = v;
    if (v > hi) hi = v;
  }
  if (!Number.isFinite(lo) || !Number.isFinite(hi)) return { min: 0, max: 1, ticks: [0, 1] };
  if (anchorZero) {
    if (lo > 0) lo = 0;
    if (hi < 0) hi = 0;
  } else if (hi > lo) {
    const pad = (hi - lo) * 0.08;
    lo = lo >= 0 && lo - pad < 0 ? 0 : lo - pad;
    hi = hi <= 0 && hi + pad > 0 ? 0 : hi + pad;
  }
  if (hi === lo) hi = lo + 1;
  const step = niceStep(hi - lo, targetTicks);
  const min = Math.floor(lo / step) * step;
  const max = Math.ceil(hi / step) * step;
  const ticks: number[] = [];
  for (let v = min; v <= max + step / 2; v += step) ticks.push(Math.round(v / step) * step);
  return { min, max, ticks };
}

const MIN = 60_000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;
const TIME_STEPS = [
  MIN, 2 * MIN, 5 * MIN, 10 * MIN, 15 * MIN, 30 * MIN,
  HOUR, 2 * HOUR, 3 * HOUR, 6 * HOUR, 12 * HOUR,
  DAY, 2 * DAY, 7 * DAY,
];

export function timeTicks(view: TimeRange, offsetMs: number, targetTicks = 6, minTicks = 4): number[] {
  const span = view.endMs - view.startMs;
  if (!(span > 0)) return [];
  const rough = span / Math.max(1, targetTicks);
  let i = TIME_STEPS.findIndex((s) => s >= rough);
  if (i < 0) i = TIME_STEPS.length - 1;
  const at = (step: number): number[] => {
    const first = Math.ceil((view.startMs + offsetMs) / step) * step - offsetMs;
    const out: number[] = [];
    for (let t = first; t <= view.endMs; t += step) out.push(t);
    return out;
  };
  let out = at(TIME_STEPS[i]!);
  while (out.length < minTicks && i > 0) out = at(TIME_STEPS[--i]!);
  return out;
}

export function decimate(points: readonly ChartPoint[], view: TimeRange, columns: number): ChartPoint[] {
  if (columns <= 0 || points.length <= columns * 4) return points.slice();
  const span = view.endMs - view.startMs;
  const out: ChartPoint[] = [];
  let bucket = -1;
  let first: ChartPoint | null = null;
  let min: ChartPoint | null = null;
  let max: ChartPoint | null = null;
  let last: ChartPoint | null = null;

  const flush = (): void => {
    if (!first || !last) return;
    const picks = [first, min, max, last].filter((p): p is ChartPoint => p !== null);
    const unique = [...new Set(picks)].sort((a, b) => a.t - b.t);
    out.push(...unique);
  };

  for (const p of points) {
    if (p.v === null) {
      flush();
      first = min = max = last = null;
      bucket = -1;
      out.push(p);
      continue;
    }
    const b = Math.floor(((p.t - view.startMs) / span) * columns);
    if (b !== bucket) {
      flush();
      bucket = b;
      first = min = max = last = p;
      continue;
    }
    last = p;
    if (min && p.v < (min.v as number)) min = p;
    if (max && p.v > (max.v as number)) max = p;
  }
  flush();
  return out;
}

export function nearestPointIndex(points: readonly ChartPoint[], t: number): number | null {
  if (points.length === 0) return null;
  let lo = 0;
  let hi = points.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (points[mid]!.t < t) lo = mid + 1;
    else hi = mid;
  }
  const prev = lo > 0 ? lo - 1 : lo;
  return Math.abs(points[prev]!.t - t) <= Math.abs(points[lo]!.t - t) ? prev : lo;
}
