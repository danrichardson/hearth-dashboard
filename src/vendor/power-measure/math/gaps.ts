
import type { GapInterval } from "../data/types";

export interface Segment {
  startMs: number;
  endMs: number;
  value: number;
}

export interface Ramp {
  startMs: number;
  endMs: number;
  w0: number;
  w1: number;
}

export interface GapFill {
  filledMs: number;
  filledValueMs: number;
  filledGaps: GapInterval[];
  filledRamps: Ramp[];
  unfilledMs: number;
  unfilledGaps: GapInterval[];
}

export function fillGaps(startMs: number, endMs: number, segments: readonly Segment[]): GapFill {
  const out: GapFill = { filledMs: 0, filledValueMs: 0, filledGaps: [], filledRamps: [], unfilledMs: 0, unfilledGaps: [] };
  if (segments.length === 0) {
    out.unfilledMs = endMs - startMs;
    out.unfilledGaps.push({ startMs, endMs });
    return out;
  }
  let cursor = startMs;
  for (let i = 0; i < segments.length; i++) {
    const seg = segments[i]!;
    if (seg.startMs > cursor) {
      const gap = { startMs: cursor, endMs: seg.startMs };
      const ms = gap.endMs - gap.startMs;
      const left = i > 0 ? segments[i - 1]! : null;
      if (left) {
        out.filledMs += ms;
        out.filledValueMs += ((left.value + seg.value) / 2) * ms;
        out.filledGaps.push(gap);
        out.filledRamps.push({ startMs: gap.startMs, endMs: gap.endMs, w0: left.value, w1: seg.value });
      } else {
        out.unfilledMs += ms;
        out.unfilledGaps.push(gap);
      }
    }
    cursor = seg.endMs;
  }
  if (cursor < endMs) {
    out.unfilledMs += endMs - cursor;
    out.unfilledGaps.push({ startMs: cursor, endMs });
  }
  return out;
}
