import { PowerMeasureChart } from "../vendor/power-measure/lib";
import type { ChartSeries, TimeRange } from "../vendor/power-measure/lib";

export class HearthChart extends PowerMeasureChart {}

if (!customElements.get("hearth-chart")) customElements.define("hearth-chart", HearthChart);

export type { ChartSeries, TimeRange };

export function fade(hex: string, a: number): string {
  const m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex.trim());
  if (!m) return hex;
  return `rgba(${parseInt(m[1]!, 16)}, ${parseInt(m[2]!, 16)}, ${parseInt(m[3]!, 16)}, ${a})`;
}

export function spanOf(ranges: TimeRange[]): number {
  return ranges.reduce((t, r) => t + (r.endMs - r.startMs), 0);
}
