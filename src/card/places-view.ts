import { html, nothing, svg, type TemplateResult } from "lit";
import { dayRuns, runDays, setpointSteps, stretchStats, valueAt, type CFloor, type CRoom, type ClimateOpen } from "../model/climate";
import { BIN, dayStart, midnight, ticks24, type Figure, type Point } from "../model/energy";
import { isRunning, openSince, spans, weekStrips, type HRow, type Span } from "../model/history";
import { fade, type ChartSeries, type TimeRange } from "./graph";
import { houseCells, type Cell, type HouseOpen, type Spot } from "../model/house";
import { attrNum, deg, houseTemp, metric, timeOf, use24 } from "../model/read";
import { glyph } from "./icons";
import { type Skin } from "../language/tokens";
import { EnergyView } from "./energy-view";
import { DAY, Opened, type Step } from "./base";

export function houseGround(dark: boolean): string {
  return dark
    ? "--hground:#141420;--room:#1b2436;--room-up:#272138;--room-main:#1b2436;--room-down:#2b221c;--lampink:#ffd48a;--redink:#ffb3a8"
    : "--hground:#eceef4;--room:#d3deef;--room-up:#e0dbee;--room-main:#d3deef;--room-down:#eadfd3;--lampink:#9a5a00;--redink:#b3261e";
}

interface TLine {
  name: string;
  pts: Array<Point | null>;
  a: number;
  w: number;
  dash?: boolean;
  step?: boolean;
}

const NONE: TimeRange[] = [];

const TEMP_WAIT = 700;

export abstract class PlacesView extends EnergyView {
  protected _lockChip(entity: string, name: string, state: "locked" | "unlocked" | "unknown", locks = 1): TemplateResult {
    const p = this._pend[entity];
    const jammed = this.hass?.states[entity]?.state === "jammed";
    let text: string;
    if (p && !p.failed) text = p.want === "locked" ? "Locking" : "Unlocking";
    else if (p?.failed) text = jammed ? "Jammed" : "No answer";
    else if (state === "locked") text = "Locked";
    else if (state === "unlocked") text = jammed ? "Jammed" : "Unlocked";
    else text = "No data";
    const want = state === "locked" ? "unlocked" : "locked";
    const label = state === "locked" ? (this._cfg.unlock ? `${name} locked. Unlock` : `${name} locked`) : state === "unlocked" ? `${name} unlocked. Lock` : `${name} lock: no data. Lock`;
    const more = locks > 1 ? locks - 1 : 0;
    return html`<button
      class="ctl chip ${state === "unlocked" ? "inv" : ""} ${p && !p.failed ? "pend" : ""}"
      aria-label=${more ? `${label}. ${locks} locks` : label}
      aria-busy=${p && !p.failed ? "true" : "false"}
      @click=${() => this._act(entity, want)}
    >
      ${text}${more ? html`<span class="more">+${more}</span>` : nothing}
    </button>`;
  }
  protected _climate(m: Opened, skin: Skin): TemplateResult {
    const c = m.climate!;
    const sel = this._sel;
    const p = sel ? m.panels[sel] : undefined;
    const set = !!p && !this._rail;
    const cols = [0, 1, 2];
    const order = new Map<CRoom, number>();
    if (set) c.floors.forEach((f, i) => f.rooms.forEach((r) => order.set(r, i * 100 + r.row * 10 + r.col)));
    const graph = !!p && !!sel && (sel === "outside" || sel.startsWith("room:"));
    const rest = this._rail && !p;
    const by = rest ? this._hist["rooms:24h"]?.by : undefined;
    const extra = (f: Figure) => {
      if (!rest) return nothing;
      if (f.key === "outside") return this._cspark(this._hist[`24h:${m.panels["outside"]?.chart?.entity ?? ""}`]?.pts ?? undefined, "fsp");
      const th = c.ctl?.entity;
      const rows = th && this._log[this._wkKey(th)] ? this._thermoRows(th) : null;
      if (f.key !== "ran" || !rows) return nothing;
      const week = runDays(rows, this._now);
      const top = Math.max(0.01, ...week.map((d) => d.cost ?? 0));
      return html`<span class="cwk" aria-hidden="true">${week.map((d) => html`<i class=${d.today ? "today" : ""} style="height:${Math.max(3, Math.round(((d.cost ?? 0) / top) * 100))}%"></i>`)}</span>`;
    };
    const air = c.floors.find((f) => f.rooms.some((r) => m.panels[r.key]?.lines?.length));
    const ar = air?.rooms.find((r) => m.panels[r.key]?.lines?.length);
    const free = (k: number) => k >= 0 && k < cols.length && !air!.rooms.some((r) => r !== ar && r.row === ar!.row && cols.indexOf(r.col) === k);
    const ak = ar ? cols.indexOf(ar.col) : -1;
    const w0 = ar ? (free(ak + 1) ? ak : free(ak - 1) ? ak - 1 : null) : null;
    const wide = set ? ar : w0 === null ? undefined : ar;
    this._airWide = !!wide;
    this._airCpt = !!p && !set;
    const place = (f: CFloor) =>
      f.rooms.map((r) => {
        const spark = by ? this._cspark(by[r.entity], "rsp") : nothing;
        const k = order.get(r);
        return r === wide ? this._airRoom(r, w0 ?? 0, spark, k) : this._room(r, cols.indexOf(r.col), spark, k);
      });
    return html`${this._zones(c)}<div class="figs row2">${m.figures.map((f) => this._figure(f, skin, extra(f)))}</div>
      ${c.odd ? html`<div class="odd">${c.odd}</div>` : nothing}
      ${this._floors(c.floors, place, set ? "cmap cset" : p ? "cmap cpt" : "cmap", cols.length)}
      ${p ? (graph ? this._cdet(m, c, sel!, skin) : sel === "ran" ? this._rdet(m, c, skin) : this._panel(m, skin)) : nothing}`;
  }

  protected _rdet(m: Opened, c: ClimateOpen, skin: Skin): TemplateResult {
    const p = m.panels["ran"]!;
    const th = c.ctl?.entity;
    const rows = th ? this._thermoRows(th) : null;
    const week = th && rows && this._log[this._wkKey(th)] ? runDays(rows, this._now) : null;
    const T = this._now.getTime();
    const day0 = midnight(this._now);
    const today = week?.[week.length - 1]?.cost ?? 0;
    const shown = this._eday ?? (today > 0 || !week ? day0 : dayStart(this._now, 1));
    const next = shown === day0 ? T : dayStart(new Date(shown + 36 * 3_600_000), 0);
    const word = p.title.startsWith("Cooling") ? "cooling" : "heat";
    return html`<div class="det cdet ran" role="region" data-title=${p.title} aria-label=${`${p.title} ${p.now}`}>
      ${p.rows.map((r, i) => this._row_(r, i, skin))}
      ${week ? this._bars(week, "hours", `Hours the ${word} ran, by day`, shown) : nothing}
      ${rows && week ? this._runStrip(dayRuns(rows, shown, Math.min(T, next)), shown, shown === day0) : nothing}
    </div>`;
  }

  protected _runStrip(d: { runs: Span[]; sets: Point[] }, from: number, today: boolean): TemplateResult {
    const pct = (t: number) => Math.max(0, Math.min(100, ((t - from) / DAY) * 100));
    let up = -99;
    const sets = d.sets.map((q) => {
      const x = pct(q.t);
      const above = x - up > 7;
      if (above) up = x;
      return html`<em class="${above ? "up" : "dn"} ${x < 3 ? "l" : ""}" style="left:${x.toFixed(2)}%">${deg(q.v)}</em>`;
    });
    const name = today ? "Today" : new Date(from).toLocaleDateString("en-US", { weekday: "long" });
    const h24 = use24(this.hass);
    return html`<div class="rstrip" aria-label=${`${name}: ${d.runs.length} runs`}>
        <span class="rsn">${name}</span
        ><span class="rsb"
          >${d.runs.map((r) => html`<i style="left:${pct(r.from).toFixed(2)}%;width:${Math.max(0.5, pct(r.to ?? this._now.getTime()) - pct(r.from)).toFixed(2)}%"></i>`)}${sets}</span
        >
      </div>
      <span class="ecap rcap"
        ><span style="left:25%">${h24 ? "06:00" : "6 AM"}</span><span style="left:50%">${h24 ? "12:00" : "Noon"}</span><span style="left:75%">${h24 ? "18:00" : "6 PM"}</span></span
      >`;
  }

  protected _thermoRows(entity: string): HRow[] | null {
    const wk = this._log[this._wkKey(entity)]?.rows;
    const day = this._log[`day:${entity}`]?.rows;
    if (!wk && !day) return null;
    return [...(wk ?? []), ...(day ?? [])];
  }

  protected _cdet(m: Opened, c: ClimateOpen, sel: string, skin: Skin): TemplateResult {
    const p = m.panels[sel]!;
    const T = this._now.getTime();
    const t0 = T - DAY;
    const lines: TLine[] = [];
    let tap = p.chart?.entity ?? "";
    let runs: Span[] | null = null;
    const word = c.figures.find((f) => f.key === "ran")?.note.startsWith("cooling") ? "cooling" : "heat";
    if (sel === "outside") {
      const pts = this._hist[`24h:${tap}`]?.pts;
      if (pts) lines.push({ name: "Outside", pts, a: 1, w: 2 });
    } else {
      const by = this._hist["rooms:24h"]?.by;
      const rooms = c.floors.flatMap((f) => f.rooms);
      const lit = rooms.find((r) => r.key === sel);
      tap = lit?.entity ?? tap;
      if (by) {
        for (const r of rooms) if (r !== lit && by[r.entity]?.length) lines.push({ name: r.name, pts: by[r.entity]!, a: 0.32, w: 1.2 });
        if (lit && by[lit.entity]?.length) lines.push({ name: lit.name, pts: by[lit.entity]!, a: 1, w: 2.2 });
      }
      const th = c.ctl?.entity;
      const rows = th ? this._thermoRows(th) : null;
      if (rows && by) {
        const set = setpointSteps(rows, t0, T);
        if (set.some(Boolean)) lines.push({ name: "Set to", pts: set, a: 0.75, w: 1.5, dash: true, step: true });
        runs = spans(rows, t0, T, isRunning);
      }
    }
    const asked = sel === "outside" ? !!this._hist[`24h:${tap}`] : !!this._hist["rooms:24h"];
    return html`<div class="det cdet ${sel === "outside" ? "out" : ""}" style="--hot:${this._theme().dark ? "#ffb3a8" : "#b3261e"}" role="region" data-title=${p.title} aria-label=${`${p.title} ${p.now}`}>
      ${this._tchart(sel, lines, runs, word, t0, T, tap, skin, asked)}
      ${sel === "outside" && !this._rail && this._forecast.length ? html`<div class="fc pd">${this._forecast.map((d) => this._day(d, this._theme().dark))}</div>` : nothing}
      ${sel === "outside" ? this._lines(p.lines ?? []) : this._airWide ? nothing : this._airLines(p.lines ?? [])}
    </div>`;
  }

  protected _airLines(ls: Array<[string, string]>): TemplateResult[] {
    const E = this._cfg.entities.air;
    const t = this._ct;
    const by = this._hist["air:24h"]?.by;
    const at = (id: string, now: string): [string, number | null] => {
      const v = !id ? null : t === null ? Number(this.hass?.states[id]?.state) : valueAt(by?.[id], t);
      return [now, v === null || !Number.isFinite(v) ? null : v];
    };
    const want: Record<string, [string, number, string]> = { CO2: [E.co2, 1000, " ppm"], Humidity: [E.humidity, Infinity, "%"], "Air quality index": [E.aqi, 100, ""] };
    return ls.map(([name, now]) => {
      const w = want[name];
      const [, v] = w ? at(w[0], now) : [now, null];
      const text = w && v !== null ? `${Math.round(v).toLocaleString("en-US")}${w[2]}` : now;
      return html`<div class="row line"><span>${name}</span><b class=${w && v !== null && v >= w[1] ? "hi" : ""}>${text}</b></div>`;
    });
  }

  protected _airRoom(r: CRoom, col: number, extra: TemplateResult | typeof nothing, order?: number): TemplateResult {
    const short = !this._rail || (this._airCpt && this._airShort);
    const E = this._cfg.entities.air;
    const on = this._sel === r.key;
    const t = on ? this._ct : null;
    const by = this._hist["air:24h"]?.by;
    const at = (id: string): number | null => {
      if (!id) return null;
      if (t === null) {
        const v = Number(this.hass?.states[id]?.state);
        return Number.isFinite(v) ? v : null;
      }
      return valueAt(by?.[id], t);
    };
    const hum = at(E.humidity);
    const co2 = at(E.co2);
    const aqi = at(E.aqi);
    const temp = t === null ? r.temp : valueAt(this._hist["rooms:24h"]?.by?.[r.entity], t);
    const unit = r.value.replace(/^[\d.-]+/, "");
    const slot = (name: string, v: number | null, w: number, unit: string, bad: number) =>
      v === null
        ? nothing
        : html`<span class="rv2" aria-label=${name}>${short && unit ? nothing : html`<em>${name}</em>`}<span class=${v >= bad ? "hi" : ""}><span class="v" style="min-width:${short ? 0 : w}ch">${Math.round(v).toLocaleString("en-US")}</span>${unit}</span></span>`;
    const inverted = on || r.odd;
    const hot = this._theme().dark !== inverted ? "#ff9b8f" : "#b3261e";
    return html`<button
      class="place room ${order === undefined ? "wide" : "air"} ${short ? "sh" : ""} ${r.odd ? "inv" : ""} ${on ? "sel" : ""}"
      aria-pressed=${String(on)}
      aria-label=${`${r.name}, ${r.value}. Last 24 hours`}
      style="${order === undefined ? `grid-row:${r.row + 1};grid-column:${col + 1} / span 2` : `order:${order}`};--hot:${hot}"
      @click=${() => this._pick(r.key)}
    >
      <span class="pname">${r.name}</span>
      <span class="rd"
        >${on && !short ? html`<span class="when">${t === null ? "" : timeOf(t, use24(this.hass))}</span>` : nothing}${slot("Humidity", hum, 3, "%", Infinity)}${slot("CO2", co2, 5, " ppm", 1000)}${slot("AQI", aqi, 3, "", 100)}</span
      >
      <b class="temp">${temp === null ? r.value : html`<span class="dg">${Math.round(temp)}</span>${unit}`}</b>${extra}
    </button>`;
  }

  protected _tchart(key: string, lines: TLine[], runs: Span[] | null, word: string, t0: number, t1: number, tap: string, skin: Skin, asked: boolean): TemplateResult {
    const unit = this.hass ? `\u00b0${houseTemp(this.hass) ?? "F"}` : "\u00b0";
    const series: ChartSeries[] = lines.map((l) => {
      const points: Array<{ t: number; v: number | null }> = [];
      let lastT = t0;
      for (const q of l.pts) {
        if (q) {
          points.push({ t: q.t, v: q.v });
          lastT = q.t;
        } else points.push({ t: lastT, v: null });
      }
      return { id: `c|${l.name}`, name: l.name, color: fade(skin.ink, l.a), unit, axis: 0, anchorZero: false, points, ...(l.dash ? { dash: true } : {}), width: l.w };
    });
    const k = `c:${key}`;
    const ranges = this._pmRanges(k);
    const bounds = { startMs: t0, endMs: t1 };
    const view = this._pmView.get(k) ?? bounds;
    const pct = (t: number) => ((Math.max(t0, Math.min(t1, t)) - t0) / (t1 - t0)) * 100;
    return html`<div class="ech pm" tabindex="-1">
      <div class="pmw">
        ${series.length
          ? html`<hearth-chart
              .series=${series}
              .dashboardView=${view}
              .bounds=${bounds}
              .selections=${ranges ?? NONE}
              .mode=${"measure"}
              .holdMs=${350}
              .compact=${!this._rail}
              .now=${t1}
              .strokeWidth=${2}
              .locale=${this.hass?.locale?.language}
              .addArmed=${!!ranges && !!this._rng?.add}
              @ranges-changed=${(e: CustomEvent<{ ranges: TimeRange[] }>) => this._pmSet(k, e.detail.ranges, e.currentTarget as HTMLElement)}
              @chart-tap=${() => this._pmTap(k, tap)}
              @hover-time=${(e: CustomEvent<{ timeMs: number | null }>) => {
                if (this._ct === e.detail.timeMs) return;
                this._ct = e.detail.timeMs;
                this.requestUpdate();
              }}
              @view-changed=${(e: CustomEvent<{ view: TimeRange }>) => this._pmZoom(k, e.detail.view)}
              @zoom-selected=${(e: CustomEvent<{ range: TimeRange }>) => this._pmZoom(k, e.detail.range)}
              @zoom-back=${() => this._pmZoom(k, null)}
              @contextmenu=${(e: Event) => {
                e.preventDefault();
                e.stopPropagation();
              }}
            ></hearth-chart>`
          : asked
            ? html`<span class="pmsg">No history</span>`
            : nothing}
      </div>
      ${runs
        ? html`<span class="hstrip"><span class="pu">${word}</span>${runs.map(
            (r) => html`<i style="left:${pct(r.from).toFixed(2)}%;width:${Math.max(0.2, pct(r.to ?? t1) - pct(r.from)).toFixed(2)}%"></i>`,
          )}</span>`
        : nothing}
      ${ranges ? this._pmHead(ranges, this._tstats(lines, ranges)) : nothing}
    </div>`;
  }

  protected _tstats(lines: TLine[], ranges: TimeRange[]): string[] | null {
    const lit = lines.find((l) => l.a === 1 && !l.dash);
    const s = lit ? stretchStats(lit.pts, ranges) : null;
    const d = (v: number) => `${v.toFixed(1)}\u00b0`;
    return s ? [`average ${d(s.avg)}`, `low ${d(s.lo)}`, `high ${d(s.hi)}`] : null;
  }

  protected _airWide = false;
  protected _airCpt = false;
  protected _airShort = false;
  protected _airNeed: { key: string; w: number } | null = null;

  protected _fitAir(): void {
    const el = this.renderRoot.querySelector<HTMLElement>(".cmap.cpt .place.wide");
    if (!el) return;
    const name = el.querySelector<HTMLElement>(".pname");
    const rd = el.querySelector<HTMLElement>(".rd");
    const temp = el.querySelector<HTMLElement>(".temp");
    if (!name || !rd || !temp) return;
    const key = `${name.textContent}|${[...rd.querySelectorAll(".rv2")].map((x) => x.getAttribute("aria-label")).join()}`;
    if (!el.classList.contains("sh")) {
      const probe = rd.querySelector(".when") ? null : document.createElement("span");
      if (probe) {
        probe.className = "when";
        rd.prepend(probe);
      }
      const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
      this._airNeed = { key, w: name.scrollWidth + rd.getBoundingClientRect().width + temp.getBoundingClientRect().width + 2 * gap };
      probe?.remove();
    } else if (this._airNeed?.key !== key) {
      this._airNeed = null;
      this._airShort = false;
      this.requestUpdate();
      return;
    }
    const short = this._airNeed!.w > el.clientWidth + 0.5;
    if (short !== this._airShort) {
      this._airShort = short;
      this.requestUpdate();
    }
  }
  protected _ct: number | null = null;
  protected _dtip: { e: string; d: number; i: number } | null = null;

  protected _zones(c: ClimateOpen): TemplateResult | typeof nothing {
    if (!c.zones) return nothing;
    return html`<div class="zones">
      ${c.zones.map(
        (z) => html`<div class="zone" role="group" aria-label=${z.name}>
          <span class="zn">${z.name}</span>
          ${z.setpoint === null
            ? html`<button class="zv ${z.word === "No data" ? "none" : ""}" aria-label=${`${z.name}, ${z.word}. Its controls`} @click=${() => this._more(z.entity)}>${z.word}</button>`
            : this._stepper(z.entity, z.setpoint, `${z.name} `)}
        </div>`,
      )}
    </div>`;
  }

  protected _stepper(entity: string, setpoint: number, who = ""): TemplateResult {
    const p = this._pend[`temp:${entity}`];
    const busy = !!p && !p.failed;
    const shown = busy ? Number(p.want) : setpoint;
    return html`<div class="ctl stepper ${busy ? "pend" : ""}">
      <button aria-label=${`${who}Cooler`.replace(/^(.+ )C/, "$1c")} @click=${() => this._tempTap(entity, -1, setpoint)}>&minus;</button
      ><button class="sv" aria-label=${`${who}${p?.failed ? "No answer" : `Set to ${shown} degrees`}. Thermostat`} aria-busy=${String(busy)} @click=${() => this._more(entity)}
        >${p?.failed ? html`<small>No answer</small>` : html`${shown}&deg;`}</button
      ><button aria-label=${`${who}Warmer`.replace(/^(.+ )W/, "$1w")} @click=${() => this._tempTap(entity, 1, setpoint)}>+</button>
    </div>`;
  }

  protected _tdeb: Record<string, number> = {};

  protected _tempTap(entity: string, dir: 1 | -1, setpoint: number): void {
    const h = this.hass;
    const e = h?.states[entity];
    if (!h?.callService || !e || attrNum(e, "temperature") === null) return this._more(entity);
    const key = `temp:${entity}`;
    const cur = this._pend[key];
    const from = cur && !cur.failed ? Number(cur.want) : setpoint;
    const step = metric(h) ? 0.5 : 1;
    const lo = attrNum(e, "min_temp") ?? -Infinity;
    const hi = attrNum(e, "max_temp") ?? Infinity;
    const next = dir > 0 ? Math.floor(from / step + 1e-9) * step + step : Math.ceil(from / step - 1e-9) * step - step;
    const want = Math.min(hi, Math.max(lo, next));
    const s: Step = {
      domain: "climate",
      service: "set_temperature",
      data: { entity_id: entity, temperature: want },
      done: (st) => Math.abs((attrNum(st[entity], "temperature") ?? NaN) - want) < step / 2,
    };
    clearTimeout(cur?.timer);
    clearTimeout(this._tdeb[entity]);
    this._pend = { ...this._pend, [key]: { entity, want: String(want), failed: false, done: s.done, steps: [] } };
    this._tdeb[entity] = window.setTimeout(() => {
      const p = this._pend[key];
      if (!p || p.failed || p.want !== String(want)) return;
      if (s.done(this.hass?.states ?? {})) {
        const next2 = { ...this._pend };
        delete next2[key];
        this._pend = next2;
        return;
      }
      this._pend = { ...this._pend, [key]: { ...p, timer: this._timer(key, s) } };
      this._send(key, s);
    }, TEMP_WAIT);
  }

  protected _cspark(pts: Point[] | undefined, cls: string): TemplateResult | typeof nothing {
    if (!pts || pts.length < 2) return nothing;
    const T = this._now.getTime();
    const t0 = T - DAY;
    const vs = pts.map((q) => q.v);
    const lo = Math.min(...vs);
    const hi = Math.max(...vs);
    const r = Math.max(1, hi - lo);
    const base = (lo + hi) / 2 - r / 2;
    let d = "";
    let prev = -Infinity;
    for (const q of pts) {
      if (q.t < t0 - BIN) continue;
      d += `${q.t - prev > 2 * BIN ? "M" : "L"}${(((q.t - t0) / DAY) * 100).toFixed(2)} ${((1 - (q.v - base) / r) * 100).toFixed(1)}`;
      prev = q.t;
    }
    const words = Math.round(lo) === Math.round(hi) ? `${deg(lo)} all day` : `${Math.round(lo)} to ${deg(hi)}`;
    return html`<i class="cspk ${cls}" aria-hidden="true"><svg viewBox="0 0 100 100" preserveAspectRatio="none">${svg`<path d=${d}></path>`}</svg></i
      ><span class="crng ${cls}">${words}</span>`;
  }

  protected _room(r: CRoom, col = r.col, extra: TemplateResult | typeof nothing = nothing, order?: number): TemplateResult {
    return html`<button
      class="place room ${r.odd ? "inv" : ""} ${r.temp === null ? "none" : ""} ${this._sel === r.key ? "sel" : ""}"
      aria-pressed=${String(this._sel === r.key)}
      aria-label=${`${r.name}, ${r.value}. Last 24 hours`}
      style=${order === undefined ? `grid-row:${r.row + 1};grid-column:${col + 1}` : `order:${order}`}
      @click=${() => this._pick(r.key)}
    >
      <span class="pname">${r.name}</span><b class="temp">${r.value}</b>${extra}
    </button>`;
  }
  protected _houseMap(h: HouseOpen, cost = false): TemplateResult {
    this._hcost = cost;
    const sel = this._sel ? houseCells(h).find((c) => c.entity === this._sel) : undefined;
    const floors = sel ? h.floors.filter((f) => f.spots.some((s) => s.cells.some((c) => c.entity === sel.entity))) : h.floors;
    const map = this._floors(floors, (f) => f.spots.map((s) => this._spot(s)), sel ? "cpt" : "", 3, this._dimmer());
    return html`${map}${sel
      ? html`<div class="det hdet" role="region" data-title=${sel.name} aria-label=${`${sel.name}, the last 7 days`}>
        <div class="dname"><b>${sel.name}</b>${sel.known || sel.silent !== undefined
            ? sel.silent === undefined ? html`<span>${this._howLong(sel.entity)}</span>` : nothing
            : html`<span>No data</span>`}</div>
        ${sel.silent !== undefined
          ? html`<div class="row line"><span>Last report</span><b>${when(sel.silent, this._now, use24(this.hass))}</b></div>
              <div class="row line"><span>Not counted until it reports again</span><b></b></div>`
          : this._doorWeek(sel.entity)}
        </div>`
      : nothing}`;
  }

  protected _howLong(entity: string): string {
    const rows = this._log[`wk7:${entity}`]?.rows;
    if (!rows) return "";
    const o = openSince(rows, dayStart(this._now, 6), this._now.getTime());
    const t = (ms: number) => when(ms, this._now, use24(this.hass));
    if (o.open) return o.since === null ? "open more than a week" : `open since ${t(o.since)}`;
    return o.last === null ? "not opened this week" : `last opened ${t(o.last)}`;
  }

  protected _doorWeek(entity: string): TemplateResult {
    const log = this._log[`wk7:${entity}`];
    const h24 = use24(this.hass);
    const days = log?.rows ? weekStrips(log.rows, this._now) : null;
    return html`<button class="dweek" aria-label="The last 7 days. Open the full history" @click=${() => this._more(entity)}>
      ${days
        ? days.map(
            (d, di) => html`<span class="dws"
              ><span class="dwn">${d.today ? "Today" : new Date(d.day).toLocaleDateString("en-US", { weekday: "short" })}</span
              ><span
                class="dwb"
                @pointermove=${(e: PointerEvent) => e.pointerType === "mouse" && this._dtipAt(entity, di, d.on, e, false)}
                @pointerleave=${(e: PointerEvent) => e.pointerType === "mouse" && this._dtip && ((this._dtip = null), this.requestUpdate())}
                @click=${(e: MouseEvent) => this._dtipAt(entity, di, d.on, e, true)}
                >${d.on.map(([a, b], i) => html`<i class=${this._dtip?.e === entity && this._dtip.d === di && this._dtip.i === i ? "hot" : ""} style="left:${(a * 100).toFixed(2)}%;width:${((b - a) * 100).toFixed(2)}%"></i>`)}${this._dtipFor(entity, d, di, h24)}</span
              ></span
            >`,
          )
        : html`<span class="smsg">${log ? "No history" : ""}</span>`}
      <span class="ecap dwcap"
        ><span style="left:25%">${h24 ? "06:00" : "6 AM"}</span><span style="left:50%">${h24 ? "12:00" : "Noon"}</span><span style="left:75%">${h24 ? "18:00" : "6 PM"}</span></span
      >
    </button>`;
  }

  protected _dtipAt(entity: string, di: number, on: Array<[number, number]>, e: MouseEvent, tap: boolean): void {
    const el = e.currentTarget as HTMLElement;
    const r = el.getBoundingClientRect();
    const f = r.width ? (e.clientX - r.left) / r.width : 0;
    const tol = r.width ? 16 / r.width : 0;
    let best = -1;
    let bd = Infinity;
    on.forEach(([a, b], i) => {
      const dist = f < a ? a - f : f > b ? f - b : 0;
      if (dist <= tol && dist < bd) [best, bd] = [i, dist];
    });
    const same = this._dtip?.e === entity && this._dtip.d === di && this._dtip.i === best;
    if (tap) {
      if (best < 0) return;
      e.stopPropagation();
      this._dtip = same && (e as PointerEvent).pointerType !== "mouse" ? null : { e: entity, d: di, i: best };
    } else if (same) return;
    else this._dtip = best < 0 ? null : { e: entity, d: di, i: best };
    this.requestUpdate();
  }

  protected _dtipFor(entity: string, d: { day: number; today: boolean; on: Array<[number, number]> }, di: number, h24: boolean): TemplateResult | typeof nothing {
    const tip = this._dtip;
    if (!tip || tip.e !== entity || tip.d !== di) return nothing;
    const s = d.on[tip.i];
    if (!s) return nothing;
    const len = dayStart(new Date(d.day + 36 * 3_600_000), 0) - d.day;
    const [a, b] = [d.day + s[0] * len, d.day + s[1] * len];
    const still = d.today && this._now.getTime() - b < 60_000;
    const m = Math.max(1, Math.round((b - a) / 60_000));
    const long = m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ""}` : `${m} min`;
    const x = ((s[0] + s[1]) / 2) * 100;
    const day = d.today ? "Today" : new Date(d.day).toLocaleDateString("en-US", { weekday: "long" });
    return html`<b class="dtip" style="left:${x.toFixed(2)}%;transform:translate(-${Math.min(92, Math.max(8, x)).toFixed(0)}%, -100%)"
      >${timeOf(a, h24)} to ${still ? "now" : timeOf(b, h24)}<small>${day}, open ${long}${still ? " so far" : ""}</small></b
    >`;
  }
  protected _dim: { e: string; x: number; y: number; v: number; id: number | null; y0: number; v0: number; abs: boolean } | null = null;
  protected _dimHold: { id: number; x: number; y: number; e: string; t: number } | null = null;
  protected _dimSent = 0;
  protected _dimLast = -1;

  protected _dimmable(entity: string): boolean {
    const a = this.hass?.states[entity]?.attributes ?? {};
    const modes = a["supported_color_modes"];
    return typeof a["brightness"] === "number" || (Array.isArray(modes) && modes.some((m) => m !== "onoff"));
  }

  protected _bright(entity: string): number {
    const e = this.hass?.states[entity];
    if (e?.state !== "on") return 0;
    const b = e.attributes?.["brightness"];
    return typeof b === "number" ? Math.round((b / 255) * 100) : 100;
  }

  protected _dimDown(e: PointerEvent, entity: string): void {
    if (e.button !== 0) return;
    const el = e.currentTarget as HTMLElement;
    const h = { id: e.pointerId, x: e.clientX, y: e.clientY, e: entity, t: window.setTimeout(() => {
      if (this._dimHold !== h) return;
      this._dimHold = null;
      this._dimOpen(entity, h.x, h.y, h.id);
      this._suppress = Date.now() + 60_000;
    }, this._cfg.hold * 1000) };
    clearTimeout(this._dimHold?.t);
    this._dimHold = h;
    try {
      el.setPointerCapture(e.pointerId);
    } catch {
    }
  }

  protected _dimMove = (e: PointerEvent): void => {
    const h = this._dimHold;
    if (h && h.id === e.pointerId && Math.hypot(e.clientX - h.x, e.clientY - h.y) > 8) {
      clearTimeout(h.t);
      this._dimHold = null;
    }
    const d = this._dim;
    if (!d || d.id !== e.pointerId) return;
    const v = d.abs ? this._dimAt(e.clientY) : d.v0 + (d.y0 - e.clientY) / 2;
    this._dimTo(v, false);
  };

  protected _dimUp = (e: PointerEvent): void => {
    if (this._dimHold?.id === e.pointerId) {
      clearTimeout(this._dimHold.t);
      this._dimHold = null;
    }
    const d = this._dim;
    if (d && d.id === e.pointerId) {
      d.id = null;
      this._dimTo(d.v, true);
    }
  };

  protected _dimOpen(entity: string, cx: number, cy: number, id: number | null): void {
    const map = this.renderRoot.querySelector<HTMLElement>(".hmap");
    if (!map) return;
    const r = map.getBoundingClientRect();
    const v = this._bright(entity);
    const x = Math.max(44, Math.min(r.width - 44, cx - r.left));
    const y = Math.max(118, Math.min(r.height - 118, cy - r.top));
    this._dim = { e: entity, x, y, v, id, y0: cy, v0: v, abs: false };
    this._dimLast = v;
    window.addEventListener("pointerdown", this._dimAway, true);
    this.requestUpdate();
  }

  protected _dimAway = (e: PointerEvent): void => {
    if (e.composedPath().some((n) => n instanceof Element && n.classList.contains("dimmer"))) return;
    e.stopPropagation();
    this._dimClose();
    this._suppress = Date.now() + 60_000;
  };

  protected _dimClose(): void {
    window.removeEventListener("pointerdown", this._dimAway, true);
    if (!this._dim) return;
    this._dim = null;
    this.requestUpdate();
  }

  protected _dimAt(cy: number): number {
    const el = this.renderRoot.querySelector<HTMLElement>(".dimmer");
    if (!el) return this._dim?.v ?? 0;
    const r = el.getBoundingClientRect();
    return ((r.bottom - cy) / r.height) * 100;
  }

  protected _dimTo(raw: number, final: boolean): void {
    const d = this._dim;
    if (!d) return;
    const v = Math.round(Math.max(0, Math.min(100, raw)));
    if (v !== d.v) {
      d.v = v;
      this.requestUpdate();
    }
    const now = Date.now();
    if ((!final && now - this._dimSent < 250) || v === this._dimLast) return;
    this._dimSent = now;
    this._dimLast = v;
    if (v === 0) void this.hass?.callService?.("light", "turn_off", { entity_id: d.e });
    else void this.hass?.callService?.("light", "turn_on", { entity_id: d.e, brightness_pct: v });
  }

  protected _dimmer(): TemplateResult | typeof nothing {
    const d = this._dim;
    if (!d) return nothing;
    const name = this.hass?.states[d.e]?.attributes?.["friendly_name"];
    return html`<div
      class="dimmer"
      role="slider"
      tabindex="0"
      aria-label=${`${typeof name === "string" ? name : "Light"}, brightness`}
      aria-valuemin="0"
      aria-valuemax="100"
      aria-valuenow=${d.v}
      style="left:${d.x}px;top:${d.y}px"
      @pointerdown=${(e: PointerEvent) => {
        e.stopPropagation();
        d.id = e.pointerId;
        d.abs = true;
        try {
          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        } catch {
        }
        this._dimTo(this._dimAt(e.clientY), false);
      }}
      @pointermove=${this._dimMove}
      @pointerup=${this._dimUp}
      @pointercancel=${this._dimUp}
      @click=${(e: Event) => e.stopPropagation()}
      @keydown=${(e: KeyboardEvent) => {
        if (e.key === "Escape") return this._dimClose();
        const step = e.key === "ArrowUp" ? 10 : e.key === "ArrowDown" ? -10 : 0;
        if (!step) return;
        e.preventDefault();
        this._dimTo(d.v + step, true);
      }}
    >
      <i style="height:${d.v}%"></i><b class=${d.v > 86 ? "on" : ""}>${d.v}%</b>
    </div>`;
  }

  protected _hcost = false;

  protected _spot(s: Spot): TemplateResult {
    const failed = s.cells.find((c) => this._pend[c.entity]?.failed);
    const jammed = s.cells.some((c) => c.kind === "lock" && c.state === "jammed");
    const name = jammed ? "Jammed" : failed ? "No answer" : s.name;
    const n = s.cells.length;
    const lamps = s.cells.flatMap((c, i) => {
      const sliding = this._dim?.e === c.entity ? this._dim.v : null;
      if (c.kind !== "light" || (sliding === null ? !c.active : sliding === 0)) return [];
      const raw = this.hass?.states[c.entity]?.attributes?.["brightness"];
      const w = 0.08 + 0.92 * (sliding !== null ? sliding / 100 : typeof raw === "number" ? Math.max(0, Math.min(1, raw / 255)) : 1);
      const k = n - 1 - i;
      return [`radial-gradient(150% 170% at calc(100% - ${k + 0.5} * var(--t)) calc(100% - var(--t) / 2), rgba(255,196,110,${(0.62 * w).toFixed(3)}), rgba(255,170,80,${(0.2 * w).toFixed(3)}) 45%, transparent 75%)`];
    });
    const open = s.cells.some((c) => (c.kind === "door" || c.kind === "window") && c.active && c.silent === undefined);
    return html`<div
      class="place ${open ? "open" : ""} ${open && this._hcost ? "red" : ""}"
      role="group"
      aria-label=${s.name}
      style="grid-row:${s.row + 1};grid-column:${s.col + 1};--lamp:${lamps.length ? lamps.join(",") : "none"}"
    >
      <span class="pname">${name}</span>
      ${s.cells.length ? html`<div class="things">${s.cells.map((c) => this._cell(c))}</div>` : nothing}
    </div>`;
  }

  protected _cell(c: Cell): TemplateResult {
    const p = this._pend[c.entity];
    const busy = !!p && !p.failed;
    const look = `spot k-${c.kind} ${c.active ? "act" : ""} ${c.active && !c.quiet ? "inv" : ""} ${busy ? "pend" : ""} ${c.known || c.silent !== undefined ? "" : "none"} ${c.silent !== undefined ? "out" : ""} ${this._sel === c.entity ? "sel" : ""}`;
    let label: string;
    let tap: () => void;
    if (c.kind === "light") {
      label = `${c.name}, ${busy ? (p.want === "on" ? "turning on" : "turning off") : c.state}. ${c.active ? "Turn off" : "Turn on"}${this._dimmable(c.entity) ? ". Hold to dim" : ""}`;
      tap = () => this._act(c.entity, c.active ? "off" : "on");
      if (this._dimmable(c.entity))
        return html`<button
          class=${look}
          aria-label=${label}
          aria-busy=${String(busy)}
          @click=${tap}
          @pointerdown=${(e: PointerEvent) => this._dimDown(e, c.entity)}
          @pointermove=${this._dimMove}
          @pointerup=${this._dimUp}
          @pointercancel=${this._dimUp}
          @contextmenu=${(e: MouseEvent) => {
            e.preventDefault();
            this._dimOpen(c.entity, e.clientX, e.clientY, null);
          }}
        >
          ${glyph(c.kind, c.active)}
        </button>`;
    } else if (c.kind === "lock") {
      const locked = c.state === "locked";
      label = `${c.name}, ${busy ? (p.want === "locked" ? "locking" : "unlocking") : c.state}${locked ? (this._cfg.unlock ? ". Unlock" : "") : ". Lock"}`;
      tap = () => this._act(c.entity, locked ? "unlocked" : "locked");
    } else if (c.dialog) {
      label = `${c.name}, ${c.silent !== undefined ? "no report" : c.state}. Its controls`;
      tap = () => this._more(c.entity);
    } else {
      label = c.silent !== undefined ? `${c.name}, no report since ${when(c.silent, this._now, use24(this.hass))}. Not counted` : `${c.name}, ${c.state}. Its week`;
      tap = () => {
        this._sel = this._sel === c.entity ? null : c.entity;
        this._row = null;
      };
    }
    return html`<button class=${look} aria-label=${label} aria-busy=${String(busy)} @click=${tap}>${glyph(c.kind, c.active)}</button>`;
  }
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
function when(ms: number, now: Date, h24 = false): string {
  if (!ms) return "Unknown";
  const d = new Date(ms);
  const h = d.getHours() % 12 || 12;
  const t = h24 ? timeOf(ms, true) : `${h}:${String(d.getMinutes()).padStart(2, "0")} ${d.getHours() < 12 ? "AM" : "PM"}`;
  const same = d.toDateString() === now.toDateString();
  return same ? t : `${MONTHS[d.getMonth()]} ${d.getDate()}, ${t}`;
}
