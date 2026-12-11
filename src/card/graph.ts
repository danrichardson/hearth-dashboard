import { PowerMeasureChart } from "../vendor/power-measure/lib";
import type { ChartSeries, TimeRange } from "../vendor/power-measure/lib";

export class HearthChart extends PowerMeasureChart {
  private pointer: number | null = null;
  private latestView: TimeRange | null = null;

  constructor() {
    super();
    this.addEventListener("pointerdown", (e) => {
      if (e.defaultPrevented && this.pointer === null) this.pointer = e.pointerId;
    });
    const finish = (e: PointerEvent) => {
      if (e.pointerId !== this.pointer) return;
      this.pointer = null;
      this.applyView();
    };
    this.addEventListener("pointerup", finish);
    this.addEventListener("pointercancel", finish);
    this.addEventListener("lostpointercapture", finish);
  }

  set dashboardView(view: TimeRange) {
    this.latestView = view;
    if (this.pointer === null) this.applyView();
  }

  private applyView(): void {
    const next = this.latestView;
    if (next && (next.startMs !== this.view?.startMs || next.endMs !== this.view?.endMs)) this.view = next;
  }

  override disconnectedCallback(): void {
    this.pointer = null;
    this.applyView();
    super.disconnectedCallback();
  }
}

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
