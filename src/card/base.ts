import { LitElement, html, nothing, svg, type TemplateResult } from "lit";
import { repeat } from "lit/directives/repeat.js";
import { type HearthConfig } from "../model/config";
import { dayDetail, forecastDays, forecastType, skyOf, type ForecastType } from "../model/rest";
import { BIN, castPoints, dayChanges, dayStart, dayTotals, midnight, statPoints, type Chart, type CostDay, type EDetail, type EnergyOpen, type EPanel, type ERow, type Figure, type Point, type StatRow } from "../model/energy";
import { type ClimateOpen } from "../model/climate";
import { type HouseOpen } from "../model/house";
import { type MStep } from "../model/music";
import { onSig, type Back, type BrowseItem, type FavItem } from "../model/favs";
import type { MaKind, Who } from "../model/ma";
import { arrange, type CardMemory, type CardMove, type MCard } from "../model/cards";
import type { Floor } from "../model/config";
import { isOn, spans, type HRow } from "../model/history";
import { houseTemp, lost, timeOf, use24 } from "../model/read";
import type { ForecastDay, HassEntity, HassLike, TileKey, TileView } from "../model/types";
import { flat, skyDay, theme, type Skin, type Theme } from "../language/tokens";
import { skyGlyph, type Sky } from "./icons";
import { styles } from "./styles";


export const RAIL = 360;
export const TALL_MIN = 700;
export const RUNGS = ["k1", "k2", "k3", "kp", "kr", "k4", "kz", "kf", "kq"];
export const DAY = 86_400_000;
export const FRESH = 5 * 60_000;

export interface Hist {
  at: number;
  pts: Point[] | null;
  by?: Record<string, Point[]> | null;
}

export interface Log {
  at: number;
  rows: HRow[] | null;
}

export type Step = (MStep | { domain: string; service: string; data: Record<string, unknown>; done: MStep["done"] }) & { also?: Array<Record<string, unknown>> };

export type Lv = "X" | "L" | "W" | "M" | "F";

export interface Gesture {
  id: number;
  x: number;
  y: number;
  room: string | null;
  fav?: number;
  card: string;
  drag: boolean;
  group?: boolean;
  target: string | null;
  onown: boolean;
  inside: boolean;
  w: number;
  h: number;
  px?: number;
  py?: number;
  field?: boolean;
}

export interface MMenu {
  id: number;
  x: number;
  y: number;
  items: Array<{ label: string; act: () => void; sub?: string; on?: boolean; sep?: true }>;
  head?: string;
}

export interface Move extends CardMove {
  key: string;
  was?: CardMemory;
  back?: boolean;
}

export const SLOP = 8;
export const SLIDE = 14;

export interface Pend {
  entity: string;
  want: string;
  failed: boolean;
  timer?: number;
  done?: MStep["done"];
  steps?: Step[];
}

export const domainOf = (s: Step) => ("domain" in s && s.domain) || "media_player";

export interface Took {
  id: string | null;
  name: string;
  back: Back | null;
  sig: string | null;
  key: string;
}

export const isPlaying = (e: HassEntity | undefined) => e?.state === "playing";
export const isStopped = (e: HassEntity | undefined) => e?.state === "paused" || e?.state === "idle";

export interface Opened {
  key: TileKey;
  figures: Figure[];
  panels: Record<string, EPanel>;
  first: string | null;
  energy?: EnergyOpen;
  climate?: ClimateOpen;
  house?: HouseOpen;
  music?: boolean;
}


export function numUnit(v: string): TemplateResult {
  const m = /^(-?[\d.,]+) (\S+)$/.exec(v);
  return m ? html`<b>${m[1]} <small>${m[2]}</small></b>` : html`<b class="none">${v}</b>`;
}

export function contentHeight(tile: HTMLElement): number {
  tile.classList.add("fit");
  let bottom = 0;
  for (const c of tile.children) bottom = Math.max(bottom, (c as HTMLElement).offsetTop + (c as HTMLElement).offsetHeight);
  const h = bottom + parseFloat(getComputedStyle(tile).paddingBottom);
  tile.classList.remove("fit");
  return h;
}

export function niceMax(v: number): number {
  const p = Math.pow(10, Math.floor(Math.log10(v)));
  for (const m of [1, 2, 5, 10]) if (m * p >= v) return m * p;
  return 10 * p;
}


export abstract class CardBase extends LitElement {
  protected abstract _model(views: TileView[], key?: TileKey | null): Opened | null;
  protected abstract _detail(m: Opened | null): EDetail | undefined;
  protected abstract _week(week: CostDay[]): TemplateResult | typeof nothing;
  protected abstract _letGo(): void;
  protected abstract _pdown: (e: PointerEvent) => void;
  protected abstract _tslide: (e: TouchEvent) => void;
  protected abstract _ctx: (e: MouseEvent) => void;

  static override styles = styles;
  static override properties = {
    hass: { attribute: false },
    _cfg: { state: true },
    _w: { state: true },
    _h: { state: true },
    _now: { state: true },
    _forecast: { state: true },
    _open: { state: true },
    _sel: { state: true },
    _row: { state: true },
    _eday: { state: true },
    _hist: { state: true },
    _log: { state: true },
    _pend: { state: true },
    _asked: { state: true },
    _vol: { state: true },
    _mark: { state: true },
    _mfavs: { state: true },
    _mf: { state: true },
    _drag: { state: true },
    _menu: { state: true },
    _rng: { state: true },
    _wday: { state: true },
    _ms: { state: true },
    _mq: { state: true },
  };
  declare hass?: HassLike;
  declare _cfg: HearthConfig;
  declare _w: number;
  declare _h: number;
  declare _now: Date;
  declare _forecast: ForecastDay[];
  declare _open: TileKey | null;
  declare _sel: string | null;
  declare _row: number | null;
  declare _eday: number | null;
  declare _hist: Record<string, Hist>;
  declare _log: Record<string, Log>;
  declare _pend: Record<string, Pend>;
  declare _asked: string[];
  declare _vol: string | null;
  declare _mark: string | null;
  declare _mfavs: boolean;
  declare _mf: { lv: Lv; rows: number; bar: number; hide?: boolean };
  declare _drag: { room: string; target: string | null; fav?: number; group?: string; label?: string } | null;
  declare _menu: MMenu | null;
  declare _rng: { key: string; sig: string; ranges: Array<{ startMs: number; endMs: number }>; add: boolean } | null;
  declare _wday: number | null;
  declare _ms: { q: string; who: Who | null; kind: MaKind | null; rows: Array<{ kind: MaKind; items: FavItem[] }> | null; failed?: boolean; busy?: boolean } | null;
  declare _mq: { key: string } | null;
  protected _hourly: unknown[] = [];
  protected _g: Gesture | null = null;
  protected _holdT?: number;
  protected _menuFrom: { x: number; y: number } | null = null;
  protected _menuSeq = 0;
  protected _suppress = 0;
  protected _moves: Move[] = [];
  protected _favIds: { sig: string; at: number; items: BrowseItem[] | null } | null = null;
  protected _favNext: typeof this._favIds = null;
  protected _took: Record<string, Took> = {};
  protected _mfavList: FavItem[] = [];
  protected _mLevel: string | null | undefined = undefined;
  protected _mKeep: string | null = null;
  protected _flipOver: Map<string, DOMRect> | null = null;
  protected _mlast: MCard[] = [];
  protected _outside = false;
  protected _pinchOn = false;
  protected _p0 = 0;
  protected _pclose = false;
  protected _markPrev: string | null = null;
  protected _markNow: string | null = null;
  protected _mmem: CardMemory | null = null;
  protected _mfSig = "";
  protected _mfSize = "";
  protected _mfProbe: number | null = null;
  protected _mfHold: { rows: number; bar: number; bars: boolean } | null = null;
  protected _mModelSig = "";
  protected _mbox = { mu: 500, cell: 38 };
  protected _focusDots = false;
  protected _flip: Map<string, DOMRect> | null = null;
  protected _raw: unknown = [];
  protected _fcType: ForecastType = "daily";
  protected _ro?: ResizeObserver;
  protected _tick?: number;
  protected _unsub?: () => unknown;
  protected _unsubH?: () => unknown;
  protected _subFor = "";
  protected _frozen = false;
  protected _inflight = new Set<string>();
  protected _focusHead = false;
  protected _focusBack = false;

  protected get _wide(): boolean {
    return this._w - RAIL - 30 >= this._cfg.rail_min_stage;
  }

  protected get _tall(): boolean {
    return this._w >= TALL_MIN && (this._h ?? 0) >= this._w * 1.15;
  }

  protected get _rail(): boolean {
    return this._wide || this._tall;
  }

  protected _theme(): Theme {
    const c = this._cfg;
    const dark = c.theme === "dark" || (c.theme === "auto" && this.hass?.themes?.darkMode !== false);
    return theme(c.colors, dark);
  }
  protected _call(key: string, entity: string, domain: string, service: string, data: Record<string, unknown>, want: string, done?: (e: HassEntity | undefined) => boolean): void {
    const ok = done ?? ((e: HassEntity | undefined) => e?.state === want);
    this._run(key, entity, want, [{ domain, service, data: { entity_id: entity, ...data }, done: (s) => ok(s[entity]) }]);
  }

  protected _run(key: string, entity: string, want: string, steps: Step[]): void {
    const h = this.hass;
    if (!h?.callService) return this._more(entity);
    const cur = this._pend[key];
    if (cur && !cur.failed) return;
    clearTimeout(cur?.timer);
    const [first, ...rest] = steps;
    if (!first) return;
    this._pend = { ...this._pend, [key]: { entity, want, failed: false, timer: this._timer(key, first), done: first.done, steps: rest } };
    this._send(key, first);
  }

  protected _timer(key: string, step: Step): number {
    const waits = this._cfg.waits as unknown as Record<string, number | undefined>;
    return window.setTimeout(() => this._fail(key), (waits[domainOf(step)] ?? this._cfg.waits.media_player) * 1000);
  }

  protected _send(key: string, step: Step): void {
    for (const data of [step.data, ...(step.also ?? [])]) {
      this.hass
        ?.callService?.(domainOf(step), step.service, data)
        .then(() => {
          if ("call" in step && step.call) this._called(key, step);
        })
        .catch(() => {
          if (!("call" in step && step.call)) return this._fail(key);
          const lead = Object.keys(this._took).find((l) => this._took[l]!.key === key);
          if (lead) this._took = { ...this._took, [lead]: { ...this._took[lead]!, back: { how: "pause" } } };
          this._called(key, step);
        });
    }
  }

  protected _called(key: string, step: Step): void {
    const p = this._pend[key];
    if (!p || p.failed || p.done !== step.done) return;
    clearTimeout(p.timer);
    const states = this.hass?.states ?? {};
    const left = [...(p.steps ?? [])];
    while (left.length && !("call" in left[0]! && left[0]!.call) && left[0]!.done(states)) left.shift();
    const [nxt, ...rest] = left;
    const next = { ...this._pend };
    if (nxt) next[key] = { ...p, done: nxt.done, steps: rest, timer: this._timer(key, nxt) };
    else delete next[key];
    this._pend = next;
    if (nxt) this._send(key, nxt);
  }

  protected _act(entity: string, want: string): void {
    const domain = entity.slice(0, entity.indexOf("."));
    if (!this.hass || lost(this.hass, entity) || !["lock", "light", "switch"].includes(domain)) return this._more(entity);
    const lock = domain === "lock";
    if (lock && want === "unlocked" && !this._cfg.unlock) return;
    const service = lock ? (want === "locked" ? "lock" : "unlock") : want === "on" ? "turn_on" : "turn_off";
    this._call(entity, entity, domain, service, {}, want);
  }

  protected _fail(key: string): void {
    const p = this._pend[key];
    if (!p || p.failed) return;
    clearTimeout(p.timer);
    this._pend = { ...this._pend, [key]: this._failed(key, p) };
  }

  protected _failed(key: string, p: Pend): Pend {
    const timer = window.setTimeout(() => {
      if (this._pend[key] !== undefined && this._pend[key]!.failed) {
        const next = { ...this._pend };
        delete next[key];
        this._pend = next;
      }
    }, 10_000);
    return { entity: p.entity, want: p.want, failed: true, timer };
  }
  protected _subscribe(): void {
    const id = this._cfg.entities.weather;
    const conn = this.hass?.connection;
    if (!conn || this._subFor === id) return;
    this._unsubscribe();
    if (!id) {
      this._forecast = [];
      return;
    }
    this._subFor = id;
    const type = forecastType(this.hass?.states[id]?.attributes["supported_features"]);
    this._fcType = type;
    conn
      .subscribeMessage<{ forecast?: unknown }>(
        (msg) => {
          this._raw = msg.forecast ?? [];
          this._forecast = forecastDays(this._raw, this._now, type);
        },
        { type: "weather/subscribe_forecast", entity_id: id, forecast_type: type },
      )
      .then((u) => (this._unsub = u))
      .catch(() => {
        this._forecast = [];
      });
    this._hourly = [];
    const f = this.hass?.states[id]?.attributes["supported_features"];
    if (type !== "hourly" && typeof f === "number" && f & 2) {
      conn
        .subscribeMessage<{ forecast?: unknown }>(
          (msg) => {
            this._hourly = Array.isArray(msg.forecast) ? msg.forecast : [];
            if (this._wday !== null) this.requestUpdate();
          },
          { type: "weather/subscribe_forecast", entity_id: id, forecast_type: "hourly" },
        )
        .then((u) => (this._unsubH = u))
        .catch(() => (this._hourly = []));
    }
  }

  protected _unsubscribe(): void {
    try {
      void this._unsub?.();
    } catch {
    }
    try {
      void this._unsubH?.();
    } catch {
    }
    this._unsub = undefined;
    this._unsubH = undefined;
    this._subFor = "";
  }

  protected _fetchLog(key: string, id: string, from: number, to: number, attrs: boolean, fresh = FRESH): void {
    const have = this._log[key];
    if ((have && Date.now() - have.at < fresh) || this._inflight.has(key) || !this.hass?.callWS || !id) return;
    this._inflight.add(key);
    this.hass
      .callWS<Record<string, HRow[]>>({
        type: "history/history_during_period",
        start_time: new Date(from).toISOString(),
        end_time: new Date(to).toISOString(),
        entity_ids: [id],
        minimal_response: !attrs,
        no_attributes: !attrs,
        significant_changes_only: false,
      })
      .then((r) => r?.[id] ?? null)
      .catch(() => null)
      .then((rows) => {
        this._inflight.delete(key);
        this._log = { ...this._log, [key]: { at: Date.now(), rows } };
      });
  }

  protected _fetch(key: string, id: string, from: number, to: number, period: "5minute" | "day" = "5minute", change = false): void {
    const have = this._hist[key];
    const wall = Date.now();
    if ((have && wall - have.at < FRESH) || this._inflight.has(key) || !this.hass?.callWS || !id) return;
    this._inflight.add(key);
    this.hass
      .callWS<Record<string, StatRow[]>>({
        type: "recorder/statistics_during_period",
        start_time: new Date(from).toISOString(),
        end_time: new Date(to).toISOString(),
        statistic_ids: [id],
        period,
        types: [period === "day" ? (change ? "change" : "state") : "mean"],
        units: this._units(),
      })
      .then((r) => (period === "day" ? (change ? dayChanges(r?.[id]) : dayTotals(r?.[id])) : statPoints(r?.[id])))
      .catch(() => null)
      .then((pts) => {
        this._inflight.delete(key);
        this._hist = { ...this._hist, [key]: { at: Date.now(), pts: pts && pts.length ? pts : null } };
      });
  }

  protected _fetchBy(key: string, all: string[], from: number, to: number, period: "5minute" | "hour" | "day" = "5minute"): void {
    const ids = all.filter(Boolean);
    const have = this._hist[key];
    if ((have && Date.now() - have.at < FRESH) || this._inflight.has(key) || !this.hass?.callWS || !ids.length) return;
    this._inflight.add(key);
    this.hass
      .callWS<Record<string, StatRow[]>>({
        type: "recorder/statistics_during_period",
        start_time: new Date(from).toISOString(),
        end_time: new Date(to).toISOString(),
        statistic_ids: ids,
        period,
        types: ["mean"],
        units: this._units(),
      })
      .then((r) => {
        const by: Record<string, Point[]> = {};
        for (const id of ids) by[id] = statPoints(r?.[id]);
        return Object.values(by).some((p) => p.length) ? by : null;
      })
      .catch(() => null)
      .then((by) => {
        this._inflight.delete(key);
        this._hist = { ...this._hist, [key]: { at: Date.now(), pts: null, by } };
      });
  }

  protected _change(key: string, id: string, from: number, to: number): void {
    const have = this._hist[key];
    if ((have && Date.now() - have.at < FRESH) || this._inflight.has(key) || !this.hass?.callWS || !id) return;
    this._inflight.add(key);
    this.hass
      .callWS<{ change?: number | null }>({
        type: "recorder/statistic_during_period",
        statistic_id: id,
        fixed_period: { start_time: new Date(from).toISOString(), end_time: new Date(to).toISOString() },
        types: ["change"],
        units: this._units(),
      })
      .then((r) => (typeof r?.change === "number" && Number.isFinite(r.change) ? [{ t: from, v: r.change }] : null))
      .catch(() => null)
      .then((pts) => {
        this._inflight.delete(key);
        this._hist = { ...this._hist, [key]: { at: Date.now(), pts } };
      });
  }

  protected _fetchCast(): void {
    const key = "cast:energy";
    const have = this._hist[key];
    if ((have && Date.now() - have.at < FRESH) || this._inflight.has(key) || !this.hass?.callWS) return;
    this._inflight.add(key);
    const from = dayStart(this._now, 1);
    this.hass
      .callWS<unknown>({ type: "energy/solar_forecast" })
      .then((r) => castPoints(r).filter((p) => p.t >= from))
      .catch(() => null)
      .then((pts) => {
        this._inflight.delete(key);
        this._hist = { ...this._hist, [key]: { at: Date.now(), pts: pts && pts.length ? pts : null } };
      });
  }

  protected _units(): Record<string, string> {
    const t = this.hass ? houseTemp(this.hass) : null;
    return { power: "W", energy: "kWh", ...(t ? { temperature: `\u00b0${t}` } : {}) };
  }

  protected _more(entityId: string | undefined): void {
    if (!entityId) return;
    this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId }, bubbles: true, composed: true }));
  }

  protected _close = (): void => {
    this._letGo();
    this._menu = null;
    this._open = null;
    this._sel = null;
    this._row = null;
    this._eday = null;
    this._vol = null;
    this._mfavs = false;
    this._ms = null;
  };

  protected _back = (): void => {
    this._sel = null;
    this._row = null;
    this._eday = null;
    this._focusHead = true;
  };

  protected _pick(part: string): void {
    this._sel = this._sel === part ? null : part;
    this._row = null;
    this._eday = null;
  }

  protected _floors<F extends { floor: Floor; rows: number }>(floors: F[], draw: (f: F) => TemplateResult[], cls = "", cols = 3, over: TemplateResult | typeof nothing = nothing): TemplateResult {
    const words: Record<Floor, string> = { upstairs: "Upstairs", main: "Main floor", basement: "Basement" };
    return html`<div class="hmap ${cls}">
      ${repeat(
        floors,
        (f) => f.floor,
        (f) => html`<div
          class="floor f-${f.floor}"
          role="group"
          aria-label=${words[f.floor]}
          style="grid-template-rows:repeat(${f.rows},auto);flex-grow:${f.rows}${cols !== 3 ? `;grid-template-columns:repeat(${cols},minmax(0,1fr))` : ""}"
        >
          ${draw(f)}
        </div>`,
      )}${over}
    </div>`;
  }

  protected _following = false;
  protected _focusMenu = false;

  protected _day(d: ForecastDay, dark: boolean, i?: number): TemplateResult {
    const g = skyOf(d.sky);
    const style = this._skyStyle(d.sky, dark);
    const body = html`<div class="d">${d.day}</div>
      ${g ? skyGlyph(g as Sky, d.cond) : html`<div class="c">${d.cond}</div>`}
      <div class="hi">${d.hi}</div>
      <div class="lo">${d.lo}</div>`;
    if (i === undefined) return html`<div class="dy" style=${style}>${body}</div>`;
    const on = this._wday === i;
    return html`<button class="dy ${on ? "on" : ""}" style=${style} aria-pressed=${String(on)} aria-label=${`${d.day}: ${d.cond}, ${d.hi} ${d.lo}. ${on ? "Hide" : "Show"} its hours`} @click=${() => (this._wday = on ? null : i)}>
      ${body}
    </button>`;
  }

  protected _skyStyle(sky: string, dark: boolean): string {
    const hex = this._cfg.sky_colors[sky];
    const c = hex ? skyDay(hex, sky, dark) : null;
    return c ? `--db:${c.bg};--di:${c.ink};--gbg:${c.bg}` : "";
  }

  protected _dayHours(dark: boolean, i: number | null = this._wday): TemplateResult | typeof nothing {
    const d = i === null ? undefined : this._forecast[i];
    if (i === null || !d) return nothing;
    const w = this.hass?.states[this._cfg.entities.weather]?.attributes;
    const unit = (k: string) => (typeof w?.[k] === "string" ? (w[k] as string) : undefined);
    const hourly = this._fcType === "hourly" ? this._raw : this._hourly;
    const det = dayDetail(hourly, this._raw, this._fcType, i, this._now, use24(this.hass), { wind: unit("wind_speed_unit"), rain: unit("precipitation_unit") });
    const facts = det?.facts.length ? det.facts.join(" \u00b7 ") : det ? "" : "Nothing more for this day";
    return html`<div class="hours" style=${this._skyStyle(d.sky, dark)}>
      ${facts ? html`<div class="hf">${facts}</div>` : nothing}
      ${det?.hours.length
        ? html`<div class="hg">
            ${det.hours.map(
              (h) => html`<div class="hr">
                <span class="ht">${h.time}</span>${h.glyph ? skyGlyph(h.glyph as Sky, h.cond) : html`<span class="c">${h.cond}</span>`}<b>${h.temp}</b><span class="hp">${h.rain}</span>
              </div>`,
            )}
          </div>`
        : nothing}
    </div>`;
  }

  protected _figure(f: Figure, skin?: Skin, extra: TemplateResult | typeof nothing = nothing): TemplateResult {
    const on = this._sel === f.key;
    const gbg = skin ? (on ? skin.ink : flat(skin.panel, skin.bg)) : "";
    return html`<button class="fig ${on ? "sel" : ""}" data-k=${`f-${f.key}`} aria-pressed=${String(on)} @click=${() => this._pick(f.key)}>
      <b class=${f.known ? "big" : "big none"}
        >${f.big}${f.unit ? html` <small>${f.unit}</small>` : nothing}${f.glyph
          ? html`<span class="fsky" style="--gbg:${gbg}">${skyGlyph(f.glyph as Sky, f.sky ?? "")}</span>`
          : nothing}</b
      ><span class="note">${f.note}</span>${extra}
    </button>`;
  }

  protected _panel(m: Opened, skin: Skin): TemplateResult | typeof nothing {
    if (!this._sel) return nothing;
    const p = m.panels[this._sel];
    if (!p) return nothing;
    return html`<div class="det ${this._sel === "outside" ? "out" : ""}" role="region" data-title=${p.title} aria-label=${`${p.title} ${p.now}`}>
      ${p.chart ? this._chart(p.chart, p.chart.entity) : nothing}
      ${this._sel === "outside" && m.climate && !this._rail && this._forecast.length
        ? html`<div class="fc pd">${this._forecast.map((d) => this._day(d, this._theme().dark))}</div>`
        : nothing}
      ${this._lines(p.lines ?? [])}
      ${p.rows.map((r, i) => this._row_(r, i, skin))}
      ${this._sel === "cost" && m.energy ? this._week(m.energy.week) : nothing}
    </div>`;
  }

  protected _lines(ls: Array<[string, string]>): TemplateResult[] {
    return ls.map((l) => html`<div class="row line"><span>${l[0]}</span><b>${l[1]}</b></div>`);
  }

  protected _row_(r: ERow, i: number, skin: Skin): TemplateResult {
    const bar =
      r.bar === null
        ? nothing
        : html`<span class="rbar" style="background:${skin.track}"><i style="width:${Math.round(r.bar * 100)}%"></i></span>`;
    const inner = html`<span class="rn">${r.name}</span>${bar}<b class="rv">${r.value}</b>`;
    const nb = r.bar === null ? "nb" : "";
    const go = r.go;
    if (go) return html`<button class="row ${nb}" @click=${() => this._pick(go)}>${inner}<span class="chev">\u203a</span></button>`;
    if (r.detail) {
      const open = this._row === i;
      const d = r.detail;
      return html`<button class="row ${nb} ${open ? "on" : ""}" aria-expanded=${String(open)} @click=${() => (this._row = open ? null : i)}>
          ${inner}<span class="chev">\u203a</span>
        </button>
        ${open
          ? html`<div class="rdet">
              ${d.chart ? this._chart(d.chart, d.entity) : nothing} ${d.strip ? this._strip(d.strip.entity, d.strip.verb) : nothing}
              ${this._lines(d.lines)} ${(d.rows ?? []).map((x, k) => this._row_(x, -1 - k, skin))}
            </div>`
          : nothing}`;
    }
    const act = r.act;
    if (act?.kind === "light") {
      const p = this._pend[act.entity];
      const on = this.hass?.states[act.entity]?.state === "on";
      const value = p && !p.failed ? (p.want === "on" ? "Turning on" : "Turning off") : p?.failed ? "No answer" : r.value;
      const row = html`<span class="rn">${r.name}</span><b class="rv">${value}</b>`;
      return html`<button
        class="row act nb ${p && !p.failed ? "pend" : ""}"
        aria-label=${`${r.name} ${on ? "on. Turn off" : "off. Turn on"}`}
        aria-busy=${p && !p.failed ? "true" : "false"}
        @click=${() => this._act(act.entity, on ? "off" : "on")}
      >
        ${row}<span></span>
      </button>`;
    }
    if (act) return html`<button class="row act ${nb}" @click=${() => this._more(act.entity)}>${inner}<span></span></button>`;
    return html`<div class="row ${nb}">${inner}<span></span></div>`;
  }

  protected _chart(c: Chart, entity: string | undefined): TemplateResult {
    const h = this._hist[`24h:${c.entity}`];
    const end = this._now.getTime();
    const start = end - DAY;
    let plot: TemplateResult;
    let top = "";
    let low = "";
    if (!h) plot = html`<span class="cmsg"></span>`;
    else if (!h.pts) plot = html`<span class="cmsg">No history</span>`;
    else {
      const pts = h.pts.filter((p) => p.t >= start - BIN && p.t <= end + BIN);
      const vs = pts.map((p) => p.v);
      let min = 0;
      let max: number;
      if (c.unit === "%") max = 100;
      else if (c.unit === "deg") {
        min = Math.floor((Math.min(...vs) - 1) / 5) * 5;
        max = Math.max(min + 5, Math.ceil((Math.max(...vs) + 1) / 5) * 5);
        low = `${min}\u00b0`;
      } else max = niceMax(Math.max(...vs, 1));
      top = c.unit === "%" ? "100%" : c.unit === "deg" ? `${max}\u00b0` : c.unit === "ppm" ? `${max} ppm` : max >= 1000 ? `${max / 1000} kW` : `${max} W`;
      const x = (t: number) => ((t - start) / DAY) * 300;
      const y = (v: number) => 96 - ((Math.max(min, Math.min(max, v)) - min) / (max - min)) * 92;
      let d = "";
      let prev = -Infinity;
      for (const p of pts) {
        d += `${p.t - prev > 2 * BIN ? "M" : "L"}${x(p.t).toFixed(1)} ${y(p.v).toFixed(1)}`;
        prev = p.t;
      }
      plot = html`<svg viewBox="0 0 300 96" preserveAspectRatio="none" aria-hidden="true">
        ${svg`<path class="grid" d="M0 4H300"></path><path class="ln" d=${d}></path>`}
      </svg>`;
    }
    return html`<button class="chart" aria-label="Last 24 hours. Open the full history" @click=${() => this._more(entity)}>
      <span class="ctop">${top}</span>${low ? html`<span class="clow">${low}</span>` : nothing}${plot}
      <span class="caxis"><span>24 hours ago</span><span>Now</span></span>
    </button>`;
  }

  protected _strip(entity: string, verb: string): TemplateResult {
    const log = this._log[`24h:${entity}`];
    const end = this._now.getTime();
    const start = end - DAY;
    let body: TemplateResult;
    let lines: Array<[string, string]> = [];
    if (!log) body = html`<span class="smsg"></span>`;
    else if (!log.rows) body = html`<span class="smsg">No history</span>`;
    else {
      const on = spans(log.rows, start, end, isOn);
      const blocks = on.map((s) => {
        const x = ((s.from - start) / DAY) * 300;
        const w = Math.max(1.5, (((s.to ?? end) - s.from) / DAY) * 300);
        return svg`<rect x=${x.toFixed(1)} y="0" width=${w.toFixed(1)} height="24" rx="1"></rect>`;
      });
      body = html`<svg viewBox="0 0 300 24" preserveAspectRatio="none" aria-hidden="true">${blocks}</svg>`;
      const today = on.filter((s) => s.from > Math.max(start, midnight(this._now)));
      const last = on.filter((s) => s.from > start).pop();
      const t = (ms: number) => timeOf(ms, use24(this.hass));
      lines = [
        [`${verb} today`, today.length === 0 ? "Not yet" : today.length === 1 ? "Once" : `${today.length} times`],
        ...(last ? ([[`Last ${verb.toLowerCase()}`, t(last.from)]] as Array<[string, string]>) : []),
      ];
    }
    return html`<button class="strip" aria-label="Last 24 hours. Open the full history" @click=${() => this._more(entity)}>
      <span class="sbar">${body}</span>
      <span class="caxis"><span>24 hours ago</span><span>Now</span></span>
    </button>
    ${lines.map((l) => html`<div class="row line"><span>${l[0]}</span><b>${l[1]}</b></div>`)}`;
  }
}
