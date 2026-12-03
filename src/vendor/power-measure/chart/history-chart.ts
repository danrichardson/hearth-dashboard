
import { css, html, LitElement, nothing, svg, type PropertyValues, type TemplateResult } from "lit";
import type { TimeRange } from "../data/types";
import { splitByTier, tierAt, type TierSpan, type TouSchedule } from "../math/tou";
import { formatClock, formatDateTime, formatHour, zoneOffsetMs } from "../ui/format";
import { decimate, nearestPointIndex, timeTicks, valueAxis, type ChartSeries, type ValueAxis } from "./scales";
import {
  applyDragToRanges,
  beginDrag,
  beginMove,
  beginPan,
  beginResize,
  cancelDrag,
  clipToView,
  displayBands,
  dragIntent,
  endDrag,
  hitBandEdge,
  hitRect,
  IDLE,
  MIN_DRAG_PX,
  liveBand,
  moveDrag,
  moveHandleRect,
  panShiftMs,
  pixelToTimeMs,
  removeRange,
  shiftView,
  timeToPixel,
  zoomAbout,
  type Edge,
  type Gesture,
  type Mode,
  type PlotGeometry,
  type Rect,
} from "./selection-model";

export interface RangesChangedDetail {
  ranges: TimeRange[];
}
export interface ZoomSelectedDetail {
  range: TimeRange;
}
export interface ViewChangedDetail {
  view: TimeRange;
}

const TAB = { w: 34, h: 16, top: 4 };

const MARGIN = { left: 54, right: 14, top: 26, bottom: 28 };
const RIGHT_AXIS_MARGIN = 56;

interface ChartScene {
  leftAxis: { unit: string; axis: ValueAxis };
  rightAxis: { unit: string; axis: ValueAxis } | null;
  paths: Array<{ s: ChartSeries; d: string; bridge: string }>;
  xTicks: number[];
  yOfAxis: (idx: 0 | 1, v: number) => number;
}

interface TipRow {
  name: string;
  color: string;
  text: string;
  px: number;
  py: number;
}

export class PowerMeasureChart extends LitElement {
  static override properties = {
    series: { attribute: false },
    view: { attribute: false },
    selections: { attribute: false },
    bounds: { attribute: false },
    addArmed: { type: Boolean },
    mode: { type: String },
    tou: { attribute: false },
    touZone: { attribute: false },
    timeZone: { attribute: false },
    locale: { attribute: false },
    strokeWidth: { type: Number },
    fixedHeight: { attribute: false },
    compact: { type: Boolean },
    holdMs: { attribute: false },
    timeLabels: { attribute: false },
    now: { attribute: false },
    _width: { state: true },
    _gesture: { state: true },
    _hover: { state: true },
    _hoverEdge: { state: true },
    _hoverMove: { state: true },
    _hoverTab: { state: true },
  };

  declare series: ChartSeries[];
  declare view: TimeRange | null;
  declare selections: TimeRange[];
  declare bounds: TimeRange | null;
  declare addArmed: boolean;
  declare mode: Mode;
  declare tou: TouSchedule | null;
  declare touZone: string | undefined;
  declare timeZone: string | undefined;
  declare locale: string | undefined;
  declare strokeWidth: number;
  declare fixedHeight: number | null;
  declare compact: boolean;
  declare holdMs: number | null;
  private _held: { id: number; x: number; y: number; timer: number; live: boolean } | null = null;
  declare timeLabels: boolean;
  declare now: number | null;
  declare _width: number;
  declare _gesture: Gesture;
  declare _hover: { x: number } | null;
  declare _hoverEdge: Edge | null;
  declare _hoverMove: boolean;
  declare _hoverTab: number;

  private _observer: ResizeObserver | null = null;
  private _raf = 0;

  constructor() {
    super();
    this.series = [];
    this.view = null;
    this.selections = [];
    this.bounds = null;
    this.addArmed = false;
    this.mode = "measure";
    this.tou = null;
    this.touZone = undefined;
    this.timeZone = undefined;
    this.locale = undefined;
    this.strokeWidth = 2;
    this.fixedHeight = null;
    this.compact = false;
    this.holdMs = null;
    this.timeLabels = true;
    this.now = null;
    this._width = 600;
    this._gesture = IDLE;
    this._hover = null;
    this._hoverEdge = null;
    this._hoverMove = false;
    this._hoverTab = -1;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this._observer = new ResizeObserver((entries) => {
      const w = Math.floor(entries[0]?.contentRect.width ?? 0);
      cancelAnimationFrame(this._raf);
      this._raf = requestAnimationFrame(() => {
        if (w > 0 && w !== this._width) this._width = w;
      });
    });
    this._observer.observe(this);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this._observer?.disconnect();
    this._observer = null;
    cancelAnimationFrame(this._raf);
    this._gesture = IDLE; // no stale gesture after a popup is closed
  }

  protected override willUpdate(changed: PropertyValues): void {
    if ((changed.has("mode") || changed.has("view")) && this._gesture.kind !== "idle") {
      this._gesture = IDLE;
    }
    if (changed.has("selections")) this._hoverTab = -1; // the tab under the pointer may be gone
    if (changed.has("mode") && this.mode !== "measure") {
      this._hoverEdge = null;
      this._hoverMove = false;
      this._hoverTab = -1;
    }
  }

  protected override updated(changed: PropertyValues): void {
    super.updated(changed);
    if (!changed.has("_hover")) return;
    const view = this._shownView ?? this.view;
    const t = this._hover && view ? pixelToTimeMs(this._hover.x, this._geom, view) : null;
    this.dispatchEvent(new CustomEvent("hover-time", { detail: { timeMs: t }, bubbles: true, composed: true }));
  }

  private get _mTop(): number {
    return this.compact ? 8 : MARGIN.top;
  }

  private get _mBottom(): number {
    return this.compact ? 22 : MARGIN.bottom;
  }

  private get _height(): number {
    return this.fixedHeight ?? (this._width < 480 ? 210 : 270);
  }

  private get _geom(): PlotGeometry {
    const right = this.series.some((s) => s.axis === 1) ? RIGHT_AXIS_MARGIN : MARGIN.right;
    return { left: MARGIN.left, width: Math.max(10, this._width - MARGIN.left - right) };
  }

  private _localX(e: MouseEvent): number {
    const rect = (e.currentTarget as SVGGraphicsElement).ownerSVGElement?.getBoundingClientRect();
    const scale = rect && rect.width > 0 ? this._width / rect.width : 1;
    return (e.clientX - (rect?.left ?? 0)) * scale;
  }

  private _localY(e: MouseEvent): number {
    const rect = (e.currentTarget as SVGGraphicsElement).ownerSVGElement?.getBoundingClientRect();
    const scale = rect && rect.height > 0 ? this._height / rect.height : 1;
    return (e.clientY - (rect?.top ?? 0)) * scale;
  }

  private get _shownView(): TimeRange | null {
    const view = this.view;
    if (!view) return null;
    const g = this._gesture;
    if (g.kind === "panning" && this.bounds) {
      return shiftView(view, panShiftMs(g.latestX - g.originX, this._geom, view), this.bounds);
    }
    return view;
  }

  private get _editable(): boolean {
    return this.mode === "measure" && !!this.view;
  }

  private _handles(): (Rect | null)[] {
    const view = this._shownView;
    if (!this._editable || !view) return [];
    return this.selections.map((sel) => moveHandleRect(sel, this._geom, view, this._mTop));
  }

  private _tabRect(range: TimeRange, view: TimeRange): { box: Rect; close: Rect } | null {
    const clipped = clipToView(range, view);
    if (!clipped) return null;
    const x0 = timeToPixel(clipped.startMs, this._geom, view);
    const box: Rect = { x: Math.max(this._geom.left + 2, x0 + 3), y: this._mTop + TAB.top, w: TAB.w, h: TAB.h };
    return { box, close: { x: box.x + TAB.w - 17, y: box.y, w: 17, h: TAB.h } };
  }

  private _hitTab(x: number, y: number): number {
    const view = this._shownView;
    if (!this._editable || !view || this.selections.length < 2) return -1;
    for (let i = 0; i < this.selections.length; i++) {
      const tab = this._tabRect(this.selections[i]!, view);
      if (tab && hitRect(x, y, tab.box, 2)) return i;
    }
    return -1;
  }

  private _edgeAt(x: number, touch: boolean): { index: number; edge: Edge } | null {
    const view = this._shownView;
    if (!this._editable || !view) return null;
    return hitBandEdge(x, this.selections, this._geom, view, touch ? 14 : 8);
  }

  private _emitRanges(ranges: TimeRange[]): void {
    this.dispatchEvent(
      new CustomEvent<RangesChangedDetail>("ranges-changed", { detail: { ranges }, bubbles: true, composed: true }),
    );
  }

  private _emitView(view: TimeRange): void {
    this.dispatchEvent(
      new CustomEvent<ViewChangedDetail>("view-changed", { detail: { view }, bubbles: true, composed: true }),
    );
  }

  private _onPointerDown(e: PointerEvent): void {
    if (!this.view) return;
    const intent = dragIntent(this.mode, e.pointerType, e.button);
    if (intent === null) return;
    const x = this._localX(e);
    const y = this._localY(e);
    const g = this._geom;
    if (x < g.left || x > g.left + g.width) return; // plot area only
    e.preventDefault();
    try {
      (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
    } catch {
    }
    this._hover = null;
    if (intent === "pan") {
      this._gesture = beginPan(e.pointerId, x);
      return;
    }
    const touch = e.pointerType === "touch";
    if (intent === "measure" && this._editable) {
      const tab = this._hitTab(x, y);
      if (tab >= 0) {
        this._hoverTab = -1;
        this._emitRanges(removeRange(this.selections, tab));
        return;
      }
      const handles = this._handles();
      for (let i = 0; i < handles.length; i++) {
        if (hitRect(x, y, handles[i] ?? null, touch ? 10 : 4)) {
          this._gesture = beginMove(e.pointerId, this.selections[i]!, x, i);
          return;
        }
      }
      const edge = this._edgeAt(x, touch);
      if (edge) {
        this._gesture = beginResize(e.pointerId, edge.edge, this.selections[edge.index]!, x, edge.index);
        return;
      }
    }
    const add = intent === "measure" && (e.ctrlKey || e.metaKey || e.shiftKey || this.addArmed);
    if (this.holdMs !== null && intent === "measure" && e.pointerType !== "mouse") {
      window.clearTimeout(this._held?.timer);
      const held = { id: e.pointerId, x, y, timer: 0, live: false };
      held.timer = window.setTimeout(() => {
        if (this._held !== held) return;
        held.live = true;
        this._gesture = beginDrag(held.id, held.x, "measure", add);
        this._hover = { x: held.x };
      }, this.holdMs);
      this._held = held;
      return;
    }
    this._gesture = beginDrag(e.pointerId, x, intent, add);
  }

  private _emitTap(x: number): void {
    const view = this._shownView ?? this.view;
    if (!view) return;
    this.dispatchEvent(new CustomEvent("chart-tap", { detail: { timeMs: pixelToTimeMs(x, this._geom, view) }, bubbles: true, composed: true }));
  }

  private _onPointerMove(e: PointerEvent): void {
    const x = this._localX(e);
    const held = this._held;
    if (held && held.id === e.pointerId && !held.live) {
      if (Math.hypot(x - held.x, this._localY(e) - held.y) > 8) {
        window.clearTimeout(held.timer);
        this._held = null;
      }
      return;
    }
    if (this._gesture.kind !== "idle") {
      this._gesture = moveDrag(this._gesture, e.pointerId, x); // overlay only, no network
      if (held?.live && held.id === e.pointerId) this._hover = Math.abs(x - held.x) < MIN_DRAG_PX ? { x } : null;
      return;
    }
    if (e.pointerType === "mouse") {
      const g = this._geom;
      const y = this._localY(e);
      this._hover = x >= g.left && x <= g.left + g.width ? { x } : null;
      const overHandle = this._handles().some((h) => hitRect(x, y, h, 4));
      this._hoverTab = this._hitTab(x, y);
      this._hoverMove = overHandle;
      this._hoverEdge = overHandle || this._hoverTab >= 0 ? null : (this._edgeAt(x, false)?.edge ?? null);
    }
  }

  private _onPointerUp(e: PointerEvent): void {
    const view = this.view;
    if (!view) return;
    const el = e.currentTarget as Element;
    if (el.hasPointerCapture?.(e.pointerId)) el.releasePointerCapture(e.pointerId);
    const held = this._held;
    if (held && held.id === e.pointerId) {
      window.clearTimeout(held.timer);
      this._held = null;
      this._hover = null;
      if (!held.live) return this._emitTap(held.x);
    }
    const shown = this._shownView ?? view;
    const fresh = this._gesture.kind === "dragging" && this._gesture.intent === "measure" && this._gesture.pointerId === e.pointerId;
    const result = endDrag(this._gesture, e.pointerId, this._localX(e), this._geom, shown);
    this._gesture = result.gesture;
    if (fresh && result.kind === "none" && !held) this._emitTap(this._localX(e));
    if (result.kind === "zoom" && result.selection) {
      this.dispatchEvent(
        new CustomEvent<ZoomSelectedDetail>("zoom-selected", {
          detail: { range: result.selection },
          bubbles: true,
          composed: true,
        }),
      );
    } else if (result.kind === "back") {
      if (e.pointerType === "mouse") this.dispatchEvent(new CustomEvent("zoom-back", { bubbles: true, composed: true }));
    } else if (result.kind === "pan") {
      if (this.bounds && result.panMs !== 0) this._emitView(shiftView(view, result.panMs, this.bounds));
    } else if (result.kind === "new" || result.kind === "edit") {
      this._emitRanges(applyDragToRanges(this.selections, result));
    }
  }

  private _onPointerCancel(e: PointerEvent): void {
    if (this._held?.id === e.pointerId) {
      window.clearTimeout(this._held.timer);
      this._held = null;
      this._hover = null;
    }
    this._gesture = cancelDrag(this._gesture, e.pointerId);
  }

  private _onPointerLeave(): void {
    this._hover = null;
    this._hoverEdge = null;
    this._hoverMove = false;
    this._hoverTab = -1;
  }

  private _onWheel(e: WheelEvent): void {
    const view = this.view;
    const bounds = this.bounds;
    if (!view || !bounds) return;
    const g = this._geom;
    const x = this._localX(e);
    if (x < g.left || x > g.left + g.width) return;
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      const next = zoomAbout(view, bounds, pixelToTimeMs(x, g, view), Math.exp(e.deltaY * 0.0015));
      if (next.startMs !== view.startMs || next.endMs !== view.endMs) this._emitView(next);
      return;
    }
    const sideways = e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY);
    if (!sideways) return;
    const delta = e.deltaX !== 0 ? e.deltaX : e.deltaY;
    if (view.startMs === bounds.startMs && view.endMs === bounds.endMs) return;
    e.preventDefault();
    const next = shiftView(view, panShiftMs(-delta, g, view), bounds);
    if (next.startMs !== view.startMs || next.endMs !== view.endMs) this._emitView(next);
  }

  private _bandRect(range: TimeRange, view: TimeRange, cls: string, grips: boolean): TemplateResult | typeof nothing {
    const clipped = clipToView(range, view);
    if (!clipped) return nothing;
    const g = this._geom;
    const x0 = timeToPixel(clipped.startMs, g, view);
    const x1 = timeToPixel(clipped.endMs, g, view);
    const top = this._mTop;
    const h = this._height - this._mTop - this._mBottom;
    const midY = top + h / 2;
    const grip = (x: number, real: boolean): TemplateResult | typeof nothing =>
      grips && real
        ? svg`<rect class="grip" x=${x - 3.5} y=${midY - 14} width="7" height="28" rx="3.5"></rect>`
        : nothing;
    if (grips) {
      return svg`${grip(x0, clipped.startMs === range.startMs)}${grip(x1, clipped.endMs === range.endMs)}`;
    }
    return svg`
      <rect class="band ${cls}" x=${x0} y=${top} width=${Math.max(1, x1 - x0)} height=${h}></rect>
      <line class="edge ${cls}" x1=${x0} x2=${x0} y1=${top} y2=${top + h}></line>
      <line class="edge ${cls}" x1=${x1} x2=${x1} y1=${top} y2=${top + h}></line>`;
  }

  private _tab(range: TimeRange, index: number, view: TimeRange): TemplateResult | typeof nothing {
    const tab = this._tabRect(range, view);
    if (!tab) return nothing;
    const { box, close } = tab;
    const cx = close.x + close.w / 2 - 1;
    const cy = box.y + box.h / 2;
    return svg`<g class="tab ${this._hoverTab === index ? "hot" : ""}">
      <rect x=${box.x} y=${box.y} width=${box.w} height=${box.h} rx=${box.h / 2}></rect>
      <text x=${box.x + 9} y=${box.y + 11.5}>${index + 1}</text>
      <path d="M${cx - 3} ${cy - 3}l6 6M${cx + 3} ${cy - 3}l-6 6"></path>
    </g>`;
  }

  private _tierCache: { tou: TouSchedule; zone: string | undefined; start: number; end: number; spans: TierSpan[] } | null = null;

  private _tierSpans(tou: TouSchedule, view: TimeRange): TierSpan[] {
    const c = this._tierCache;
    if (c && c.tou === tou && c.zone === this.touZone && c.start === view.startMs && c.end === view.endMs) return c.spans;
    const spans = splitByTier(view, tou, (ms) => zoneOffsetMs(ms, this.touZone));
    this._tierCache = { tou, zone: this.touZone, start: view.startMs, end: view.endMs, spans };
    return spans;
  }

  private _fmtTick(v: number): string {
    const abs = Math.abs(v);
    return v.toLocaleString(this.locale, { maximumFractionDigits: abs >= 100 ? 0 : abs >= 1 ? 2 : 3 });
  }

  private _fmtTipValue(v: number): string {
    const abs = Math.abs(v);
    return v.toLocaleString(this.locale, { maximumFractionDigits: abs >= 100 ? 0 : abs >= 10 ? 1 : abs >= 1 ? 2 : 3 });
  }

  private _fmtTimeTick(t: number, view: TimeRange): string {
    const span = view.endMs - view.startMs;
    if (span > 36 * 3_600_000) return formatDateTime(t, this.timeZone, this.locale);
    if ((t + zoneOffsetMs(t, this.timeZone)) % 3_600_000 === 0) return formatHour(t, this.timeZone, this.locale);
    return formatClock(t, this.timeZone, this.locale);
  }

  private _sceneCache: { key: readonly unknown[]; scene: ChartScene } | null = null;

  private _scene(view: TimeRange): ChartScene {
    const g = this._geom;
    const key = [this.series, view.startMs, view.endMs, this._width, this._height, this.timeZone];
    const hit = this._sceneCache;
    if (hit && hit.key.every((k, i) => k === key[i])) return hit.scene;

    const plotBottom = this._height - this._mBottom;
    const plotH = plotBottom - this._mTop;
    const span = view.endMs - view.startMs;
    const pad = span * 0.02;
    const axes = ([0, 1] as const).map((idx) => {
      const mine = this.series.filter((s) => s.axis === idx);
      if (mine.length === 0) return null;
      const vals: number[] = [];
      for (const s of mine) {
        for (const p of s.points) {
          if (p.v !== null && p.t >= view.startMs - pad && p.t <= view.endMs + pad) vals.push(p.v);
        }
      }
      if (vals.length === 0) for (const s of mine) for (const p of s.points) if (p.v !== null) vals.push(p.v);
      return { unit: mine[0]!.unit, axis: valueAxis(vals, 5, mine.every((s) => s.anchorZero)) };
    });
    const leftAxis = axes[0] ?? axes[1]!;
    const rightAxis = axes[0] ? (axes[1] ?? null) : null;
    const yOfAxis = (idx: 0 | 1, v: number): number => {
      const a = (idx === 1 && rightAxis ? rightAxis : leftAxis).axis;
      return plotBottom - ((v - a.min) / (a.max - a.min)) * plotH;
    };
    const xOf = (t: number): number => timeToPixel(t, g, view);
    const paths = this.series.map((s) => {
      const drawn = decimate(
        s.points.filter((p) => p.t >= view.startMs - span * 0.05 && p.t <= view.endMs + span * 0.05),
        view,
        Math.floor(g.width),
      );
      let d = "";
      let bridge = "";
      let pen = false;
      let last: { x: number; y: number } | null = null;
      let hole = false;
      for (const p of drawn) {
        if (p.v === null) {
          pen = false;
          hole = last !== null;
          continue;
        }
        const x = xOf(p.t);
        const y = yOfAxis(s.axis, p.v);
        if (hole && last) bridge += `M${last.x.toFixed(1)} ${last.y.toFixed(1)}L${x.toFixed(1)} ${y.toFixed(1)}`;
        hole = false;
        d += `${pen ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
        pen = true;
        last = { x, y };
      }
      return { s, d, bridge };
    });

    const offset = zoneOffsetMs(view.startMs, this.timeZone);
    const xTicks = timeTicks(view, offset, Math.max(3, Math.floor(g.width / 110)));
    const scene: ChartScene = { leftAxis, rightAxis, paths, xTicks, yOfAxis };
    this._sceneCache = { key, scene };
    return scene;
  }

  protected override render(): TemplateResult {
    const W = this._width;
    const H = this._height;
    const g = this._geom;
    const view = this._shownView;
    if (!view) {
      return html`<svg viewBox="0 0 ${W} ${H}" width="100%" height=${H} role="img" aria-label="No data"></svg>`;
    }

    const plotTop = this._mTop;
    const plotBottom = H - this._mBottom;
    const plotH = plotBottom - plotTop;
    const span = view.endMs - view.startMs;

    const { leftAxis, rightAxis, paths, xTicks, yOfAxis } = this._scene(view);
    const live = Math.abs(view.endMs - (this.now ?? Date.now())) <= 5 * 60_000;
    const xOf = (t: number): number => timeToPixel(t, g, view);
    const tou = this.tou;
    const tierStrip = tou && tou.showOnChart ? this._tierSpans(tou, view) : [];
    const gesture = this._gesture;
    const dragBand = gesture.kind === "dragging" ? liveBand(gesture, g, view) : null;
    const bands = displayBands(this.selections, gesture, g, view);
    const editable = this.mode === "measure";
    const handles = editable ? bands.map((b) => moveHandleRect(b, g, view, plotTop)) : [];
    const bandCls = editable ? "measure" : "measure inactive";
    let hover: TemplateResult | typeof nothing = nothing;
    if (this._hover && (this._gesture.kind === "idle" || this._held?.live) && this.series.length > 0) {
      const t = pixelToTimeMs(this._hover.x, g, view);
      const tol = Math.max(span / 40, 20 * 60_000);
      const rows: TipRow[] = [];
      for (const s of this.series) {
        const idx = nearestPointIndex(s.points, t);
        const p = idx === null ? null : s.points[idx]!;
        if (p && p.v !== null && Math.abs(p.t - t) < tol) {
          rows.push({
            name: s.name,
            color: s.color,
            text: `${this._fmtTipValue(p.v)}${s.unit ? ` ${s.unit}` : ""}`,
            px: xOf(p.t),
            py: yOfAxis(s.axis, p.v),
          });
        }
      }
      if (rows.length > 0) {
        const tierName = this.tou ? this.tou.tiers.get(tierAt(this.tou, t, (ms) => zoneOffsetMs(ms, this.touZone)))?.name : undefined;
        const head = formatClock(t, this.timeZone, this.locale) + (tierName ? `  ${tierName}` : "");
        const multi = this.series.length > 1;
        const longest = Math.max(
          head.length,
          ...rows.map((r) => (multi ? r.name.length + r.text.length + 3 : r.text.length)),
        );
        const boxW = longest * 6.6 + (multi ? 34 : 16);
        const boxH = 24 + rows.length * 18;
        const hx = this._hover.x;
        const bx = hx + 14 + boxW > W - 4 ? hx - 14 - boxW : hx + 14;
        const by = plotTop + 4;
        hover = svg`
          <line class="cross" x1=${hx} x2=${hx} y1=${plotTop} y2=${plotBottom}></line>
          ${rows.map((r) => svg`<circle class="dot" cx=${r.px} cy=${r.py} r="3.5" fill=${r.color}></circle>`)}
          <g class="tip" transform="translate(${bx} ${by})">
            <rect width=${boxW} height=${boxH} rx="4"></rect>
            <text class="tip-head" x="8" y="16">${head}</text>
            ${rows.map(
              (r, i) => svg`
                ${multi ? svg`<circle cx="13" cy=${34 + i * 18 - 4} r="4" fill=${r.color}></circle>` : nothing}
                <text x=${multi ? 23 : 8} y=${34 + i * 18}>${multi ? `${r.name}: ${r.text}` : r.text}</text>`,
            )}
          </g>`;
      }
    }
    const saidAt: number[] = [];
    const topY = Math.min(...leftAxis.axis.ticks.map((v) => yOfAxis(0, v)));
    if (this.compact) for (const y of leftAxis.axis.ticks.map((v) => yOfAxis(0, v)).sort((a, b) => a - b)) if (!saidAt.length || y - saidAt[saidAt.length - 1]! >= 13) saidAt.push(y);
    const said = (y: number): boolean => !this.compact || y === topY || saidAt.includes(y);

    const dragging = this._gesture.kind !== "idle";
    const units =[leftAxis.unit, rightAxis?.unit].filter((u): u is string => !!u).join(" and ");
    const ariaLabel =
      `History chart${units ? `, ${units}` : ""}. ` +
      (this.mode === "measure"
        ? "Drag across the chart to measure. Hold Ctrl or Shift to add another range. Right-drag to zoom, right-click to zoom back out."
        : "Drag across the chart to zoom. Click to zoom back out. Right-drag to measure.");

    return html`
      <svg
        viewBox="0 0 ${W} ${H}"
        width="100%"
        height=${H}
        role="img"
        aria-label=${ariaLabel}
        class=${this.mode === "measure" ? "measuring" : "zooming"}
      >
        <defs>
          <clipPath id="plot-clip"><rect x=${g.left} y=${plotTop} width=${g.width} height=${plotH}></rect></clipPath>
        </defs>

        <text class="unit" x=${g.left - 8} y=${this.compact ? plotBottom + 18 : 12} text-anchor="end">${leftAxis.unit}</text>
        ${leftAxis.axis.ticks.map(
          (v) => svg`
            <line class="grid" x1=${g.left} x2=${g.left + g.width} y1=${yOfAxis(0, v)} y2=${yOfAxis(0, v)}></line>
            ${said(yOfAxis(0, v)) ? svg`<text class="tick" x=${g.left - 8} y=${yOfAxis(0, v) + 4} text-anchor="end">${this._fmtTick(v)}</text>` : nothing}`,
        )}
        ${rightAxis
          ? svg`<text class="unit" x=${g.left + g.width + 8} y="12" text-anchor="start">${rightAxis.unit}</text>
              ${rightAxis.axis.ticks.map(
                (v) => svg`<text class="tick" x=${g.left + g.width + 8} y=${yOfAxis(1, v) + 4} text-anchor="start">${this._fmtTick(v)}</text>`,
              )}`
          : nothing}
        ${tou
          ? tierStrip.map((sp) => {
              const def = tou.tiers.get(sp.tier);
              return svg`<rect class="tier" x=${xOf(sp.startMs)} y=${plotBottom + 2} width=${Math.max(1, xOf(sp.endMs) - xOf(sp.startMs))} height="4" fill=${def?.color ?? "#888"}><title>${def?.name ?? sp.tier}</title></rect>`;
            })
          : nothing}
        ${xTicks.map(
          (t) => svg`
            <line class="grid v" x1=${xOf(t)} x2=${xOf(t)} y1=${plotTop} y2=${plotBottom}></line>
            ${this.timeLabels && !(live && xOf(t) > g.left + g.width - 44) ? svg`<text class="tick time" x=${xOf(t)} y=${plotBottom + 18} text-anchor="middle">${this._fmtTimeTick(t, view)}</text>` : nothing}`,
        )}
        ${this.timeLabels && live ? svg`<text class="tick time" x=${g.left + g.width} y=${plotBottom + 18} text-anchor="end">Now</text>` : nothing}

        <g clip-path="url(#plot-clip)">
          ${bands.map((b) => this._bandRect(b, view, bandCls, false))}
          ${paths.map(
            ({ s, d, bridge }) => svg`
              ${bridge ? svg`<path class="bridge" d=${bridge} stroke=${s.color} stroke-width=${this.strokeWidth}></path>` : nothing}
              <path class="line" d=${d} stroke=${s.color} stroke-width=${s.width ?? this.strokeWidth} stroke-dasharray=${s.dash ? "5 4" : nothing}></path>`,
          )}
          ${dragBand && gesture.kind === "dragging"
            ? this._bandRect(dragBand, view, gesture.intent === "zoom" ? "zoom live" : "measure live", false)
            : nothing}
        </g>
        ${editable ? bands.map((b) => this._bandRect(b, view, "measure", true)) : nothing}
        ${handles.map((h, i) =>
          h
            ? svg`<g class="handle ${gesture.kind === "moving" && gesture.index === i ? "active" : ""}">
                <rect x=${h.x} y=${h.y} width=${h.w} height=${h.h} rx=${h.h / 2}></rect>
                <path d="M${h.x + 9} ${h.y + 4}v6M${h.x + 15} ${h.y + 4}v6M${h.x + 21} ${h.y + 4}v6"></path>
              </g>`
            : nothing,
        )}
        ${editable && bands.length > 1 ? bands.map((b, i) => this._tab(b, i, view)) : nothing}
        ${hover}

        <rect
          class="overlay ${dragging ? "dragging" : ""} ${this._gesture.kind === "moving" ? "moving" : ""} ${this._hoverEdge ? "edge" : ""} ${this._hoverMove ? "grab" : ""} ${this._hoverTab >= 0 ? "remove" : ""}"
          x=${g.left}
          y=${plotTop}
          width=${g.width}
          height=${plotH}
          @pointerdown=${(e: PointerEvent) => this._onPointerDown(e)}
          @pointermove=${(e: PointerEvent) => this._onPointerMove(e)}
          @pointerup=${(e: PointerEvent) => this._onPointerUp(e)}
          @pointercancel=${(e: PointerEvent) => this._onPointerCancel(e)}
          @pointerleave=${() => this._onPointerLeave()}
          @wheel=${(e: WheelEvent) => this._onWheel(e)}
          @contextmenu=${(e: Event) => e.preventDefault()}
        ></rect>
      </svg>
    `;
  }

  static override styles = css`
    :host {
      display: block;
      width: 100%;
      user-select: none;
      -webkit-user-select: none;
    }
    svg {
      display: block;
      overflow: visible;
    }
    .grid {
      stroke: var(--divider-color, rgba(127, 127, 127, 0.3));
      stroke-width: 1;
    }
    .grid.v {
      stroke-opacity: 0.6;
    }
    .tick,
    .unit {
      fill: var(--secondary-text-color, #9b9b9b);
      font-size: 11.5px;
      font-family: var(--paper-font-body1_-_font-family, inherit);
    }
    .line {
      fill: none;
      stroke-linejoin: round;
      stroke-linecap: round;
    }
    .band.measure {
      fill: var(--primary-color, #03a9f4);
      fill-opacity: 0.2;
    }
    .band.zoom {
      fill: var(--secondary-text-color, #888);
      fill-opacity: 0.35;
    }
    .band.inactive {
      fill-opacity: 0.1;
    }
    .edge {
      stroke-width: 1.5;
    }
    .edge.measure {
      stroke: var(--primary-color, #03a9f4);
    }
    .edge.zoom {
      stroke: var(--secondary-text-color, #888);
    }
    .edge.inactive {
      stroke-dasharray: 4 3;
      stroke-opacity: 0.6;
    }
    .grip {
      fill: var(--primary-color, #03a9f4);
      stroke: var(--card-background-color, #1c1c1c);
      stroke-width: 1.5;
      pointer-events: none;
    }
    .overlay {
      fill: transparent;
      touch-action: pan-y; /* vertical scroll still works; horizontal drags reach us */
      cursor: zoom-in;
    }
    svg.measuring .overlay {
      cursor: crosshair;
    }
    .overlay.edge,
    .overlay.dragging {
      cursor: ew-resize;
    }
    .overlay.grab {
      cursor: grab;
    }
    .overlay.remove {
      cursor: pointer;
    }
    .overlay.moving {
      cursor: grabbing;
    }
    .bridge {
      fill: none;
      stroke-dasharray: 2 4;
      stroke-linecap: round;
      opacity: 0.7;
    }
    .handle rect {
      fill: var(--primary-color, #03a9f4);
      fill-opacity: 0.55;
      stroke: var(--card-background-color, #1c1c1c);
      stroke-width: 1;
      pointer-events: none;
    }
    .handle path {
      stroke: var(--card-background-color, #1c1c1c);
      stroke-width: 1.5;
      stroke-linecap: round;
      fill: none;
      pointer-events: none;
    }
    .handle.active rect {
      fill-opacity: 0.95;
    }
    .tier {
      fill-opacity: 0.9;
    }
    .tab rect {
      fill: var(--primary-color, #03a9f4);
      fill-opacity: 0.75;
      pointer-events: none;
    }
    .tab.hot rect {
      fill: var(--error-color, #db4437);
      fill-opacity: 0.95;
    }
    .tab text {
      fill: var(--text-primary-color, #fff);
      font-size: 10.5px;
      font-weight: 600;
      pointer-events: none;
    }
    .tab path {
      stroke: var(--text-primary-color, #fff);
      stroke-width: 1.6;
      stroke-linecap: round;
      pointer-events: none;
    }
    .cross {
      stroke: var(--secondary-text-color, #888);
      stroke-width: 1;
      stroke-dasharray: 3 3;
      pointer-events: none;
    }
    .dot {
      stroke: var(--card-background-color, #fff);
      stroke-width: 1.5;
      pointer-events: none;
    }
    .tip {
      pointer-events: none;
    }
    .tip rect {
      fill: var(--secondary-background-color, #333);
      stroke: var(--divider-color, #555);
    }
    .tip text {
      fill: var(--primary-text-color, #fff);
      font-size: 11.5px;
    }
    .tip .tip-head {
      fill: var(--secondary-text-color, #aaa);
    }
  `;
}

declare global {
  interface HTMLElementTagNameMap {
    "ha-power-measure-chart": PowerMeasureChart;
  }
}
