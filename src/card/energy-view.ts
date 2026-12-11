import { html, nothing, svg, type TemplateResult } from "lit";
import { tiles } from "../model/tiles";
import {
  BIN,
  combine,
  costRows,
  dayStart,
  dollars,
  exportToday,
  gridSeries,
  gridSplit,
  importToday,
  kwhFromBins,
  measureSpan,
  midnight,
  priceBands,
  rateAt,
  solarCast,
  solarWeek,
  watts,
  type CostDay,
  type EDet,
  type ELine,
  type EnergyMore,
  type EnergyOpen,
  type EPart,
  type Figure,
  type Flows,
  type Plot,
  type SolarCast,
} from "../model/energy";
import { currencyOf, kwh, kwhOf, perKwh, timeOf, use24 } from "../model/read";
import type { PeakPill, PeakRow } from "../model/peak";
import { fade, spanOf, type ChartSeries, type TimeRange } from "./graph";
import { type Skin } from "../language/tokens";
import { CardBase } from "./base";
import { DAY, Opened, numUnit } from "./base";

const HOLD_MS = 350;

const shade = (i: number) => (1 - i * 0.17).toFixed(2);

const NONE: TimeRange[] = [];

function lasting(ms: number): string {
  const m = Math.round(ms / 60_000);
  return m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ""}` : `${m} min`;
}

export abstract class EnergyView extends CardBase {
  protected _wantStats(): void {
    if (!this.hass) return;
    const now = this._now.getTime();
    const views = tiles(this.hass, this._cfg, this._now, this._asked);
    const m = this._model(views);
    if (this._open === "energy") {
      const E = this._cfg.entities;
      const P = this._cfg.energy;
      const day0 = midnight(this._now);
      if (P.today.solar === "meter") this._change(`chg:${P.today.solar_meter}`, P.today.solar_meter, day0, now);
      else this._fetch(`today:${E.solar_in}`, E.solar_in, day0, now);
      if (P.today.cost === "cumulative") {
        this._fetch(`week:${E.cost_today}`, E.cost_today, dayStart(this._now, 6), day0, "day", true);
        this._change(`chg:${E.cost_today}`, E.cost_today, day0, now);
      } else this._fetch(`week:${E.cost_today}`, E.cost_today, dayStart(this._now, 6), day0, "day");
      if (E.grid_today && P.today.grid === "cumulative") this._change(`chg:${E.grid_today}`, E.grid_today, day0, now);
      else if (!E.grid_today) {
        const g = gridSeries(this._cfg);
        this._fetchBy(g.key, g.ids, day0, now);
      }
      if (P.forecast === "energy") this._fetchCast();
      const d = m?.energy && this._sel ? m.energy.details[this._sel as EPart] : undefined;
      const dp = d ? this._dplot(d) : undefined;
      if (dp && !(d!.group && this._rail)) this._fetchPlot(dp);
      if (d?.week === "cost") for (const k of ["off_peak", "mid_peak", "peak"] as const) for (const id of [E.cost[k].cost, E.cost[k].used]) if (id) this._fetch(`days:${id}`, id, dayStart(this._now, 6), day0, "day");
      if (d && this._rail && m?.energy) for (const [k, p] of Object.entries(m.energy.sparks)) if (k !== this._sel) this._fetchPlot(p);
      const pk = this._sel === "peak" && m?.energy?.peak ? this._peakPlot(m.energy, m.energy.peak) : null;
      if (pk) this._fetchBy(pk.key, pk.ids, pk.from, Math.min(now, pk.t1), pk.from < now - 9 * DAY ? "hour" : "5minute");
      if (this._sel === "peak" && this._rail && m?.energy) for (const p of Object.values(m.energy.sparks)) this._fetchPlot(p);
      if (d?.group && this._rail) for (const l of d.lines) if (l.plot) this._fetchPlot(l.plot);
      const line = d && this._row !== null ? d.lines[this._row] : undefined;
      if (line?.plot) this._fetchPlot(line.plot);
      if (d?.week === "solar") {
        if (P.today.solar === "meter") this._fetch(`days:${P.today.solar_meter}`, P.today.solar_meter, dayStart(this._now, 5), day0, "day", true);
        else this._fetchBy(`days:${E.solar_in}`, [E.solar_in], dayStart(this._now, 5), midnight(this._now), "day");
      }
    }
    const cv = views.find((v) => v.key === "climate");
    if (this._open === "climate" && cv) {
      this._fetchLog(`day:${cv.entity}`, cv.entity, midnight(this._now), now, true);
      if (cv.entity.startsWith("climate.")) this._fetchLog(this._wkKey(cv.entity), cv.entity, dayStart(this._now, 6), midnight(this._now), true, Infinity);
      const rooms = m?.climate?.floors.flatMap((f) => f.rooms.map((r) => r.entity)).filter(Boolean) ?? [];
      if ((this._sel?.startsWith("room:") || this._rail) && rooms.length) this._fetchBy("rooms:24h", rooms, now - DAY, now);
      const A = this._cfg.entities.air;
      const air = [A.co2, A.humidity, A.aqi].filter(Boolean);
      if (this._sel?.startsWith("room:") && air.length) this._fetchBy("air:24h", air, now - DAY, now);
      const oc = m?.panels["outside"]?.chart;
      if (this._rail && oc) this._fetch(`24h:${oc.entity}`, oc.entity, now - DAY, now);
    }
    const panel = this._sel ? m?.panels[this._sel] : undefined;
    if (panel?.chart && !(this._open === "climate" && this._sel?.startsWith("room:"))) this._fetch(`24h:${panel.chart.entity}`, panel.chart.entity, now - DAY, now);
    if (this._open === "house" && this._sel) this._fetchLog(`wk7:${this._sel}`, this._sel, dayStart(this._now, 6), now, false);
    const d = this._detail(m);
    if (d?.chart) this._fetch(`24h:${d.chart.entity}`, d.chart.entity, now - DAY, now);
    if (d?.strip) this._fetchLog(`24h:${d.strip.entity}`, d.strip.entity, now - DAY, now, false);
  }

  protected _wkKey(entity: string): string {
    return `wk:${entity}:${midnight(this._now)}`;
  }

  protected _fetchPlot(p: Plot): void {
    const ids = p.faint ? [...new Set([...p.ids, p.faint.id])] : p.ids;
    this._fetchBy(p.key, ids, p.from, this._now.getTime());
  }

  protected _solarToday(): number | null {
    const P = this._cfg.energy;
    if (P.today.solar === "meter") return this._hist[`chg:${P.today.solar_meter}`]?.pts?.[0]?.v ?? null;
    const h = this._hist[`today:${this._cfg.entities.solar_in}`];
    return h?.pts ? kwhFromBins(h.pts, midnight(this._now)) : null;
  }

  protected _cast(): SolarCast | null {
    const h = this._hist["cast:energy"];
    return this._cfg.energy.forecast === "energy" && h?.pts ? solarCast(h.pts, this._now) : null;
  }

  protected _energyMore(): EnergyMore {
    const E = this._cfg.entities;
    const P = this._cfg.energy;
    const more: EnergyMore = {};
    const chg = (id: string) => this._hist[`chg:${id}`]?.pts?.[0]?.v ?? null;
    if (E.cost_today && P.today.cost === "cumulative") more.cost = chg(E.cost_today);
    if (E.grid_today && P.today.grid === "cumulative") more.grid = chg(E.grid_today);
    else if (!E.grid_today) {
      const g = gridSeries(this._cfg);
      const by = this._hist[g.key]?.by;
      more.grid = by ? importToday(by, g as Plot, midnight(this._now)) : null;
    }
    if (P.forecast === "energy") more.forecast = this._cast();
    return more;
  }
  protected _eskin: Skin | null = null;

  protected _energy(m: Opened, _skin: Skin): TemplateResult {
    this._eskin = _skin;
    const e = m.energy!;
    const pk = e.peak;
    const sel = !!this._sel && (!!e.details[this._sel as EPart] || (this._sel === "peak" && !!pk));
    const cost = m.figures.find((f) => f.key === "cost");
    const rest = m.figures.filter((f) => f.key !== "cost");
    const top = ["etop", cost ? "" : "nc", rest.length === 1 ? "one" : "", pk ? "pk" : ""].filter(Boolean).join(" ");
    return html`<div class="eview ${sel ? `cpt s-${this._sel}` : ""}">
      ${m.figures.length || pk ? html`<div class=${top}>${cost ? this._costFig(cost, e.week) : nothing}${pk ? this._peakFig(pk) : nothing}${rest.map((f) => this._figure(f))}</div>` : nothing}
      ${this._flow(e)} ${sel ? (this._sel === "peak" ? this._pdet(e, pk!) : this._edet(e, this._sel as EPart)) : nothing}
    </div>`;
  }

  protected _peakFig(p: PeakPill): TemplateResult {
    const on = this._sel === "peak";
    return html`<button class="fig pk ${p.attn ? "attn" : ""} ${on ? "sel" : ""}" data-k="f-peak" style=${p.attn ? `--redink:${this._theme().dark ? "#ffb3a8" : "#b3261e"}` : ""} aria-pressed=${String(on)} aria-label=${p.words} @click=${() => this._pick("peak")}>
      <span class="cw">
        <b class="big">${p.big}</b><span class="note">${p.note}</span>
      </span>
      ${p.marks.length ? html`<span class="wk pkm" aria-hidden="true">${p.marks.map((g) => html`<i class=${`g-${g ?? "none"}`}></i>`)}</span>` : nothing}
    </button>`;
  }

  protected _pdet(e: EnergyOpen, p: PeakPill): TemplateResult {
    const day0 = midnight(this._now);
    const row = this._eday !== null && this._eday !== day0 ? p.rows.find((r) => r.at === this._eday) : undefined;
    const red = this._theme().dark ? "#ffb3a8" : "#b3261e";
    const lines: ELine[] = row
      ? [
          { key: "end", name: `${row.day}, ended peak at`, ...(row.pred !== null ? { q: `predicted ${Math.round(row.pred)}%` } : {}), value: row.ended },
          { key: "c", name: "Bought at peak prices", q: row.bought, value: row.cost },
          ...row.reasons.map((r, i) => ({ key: `r${i}`, name: r, value: "" })),
        ]
      : [];
    const plot = this._peakPlot(e, p);
    const mark = this._peakMark(p, row ?? (p.graded ? p.rows[p.rows.length - 1] : undefined), red);
    return html`<div class="det edet pdet" role="region" data-title="Peak" aria-label=${`Peak ${p.big} ${p.note}`} style="--redink:${red}">
      <div class="pwords">${row ? html`<div class="elines">${lines.map((l, i) => this._eline(l, i))}</div>` : p.summary ? html`<p class="psum">${p.summary}</p>` : nothing}</div>
      ${plot ? this._pmGraph(plot.key, [{ plot, name: "Battery", sw: 0 }], mark) : nothing} ${this._pbars(p, row)}
    </div>`;
  }

  protected _peakPlot(e: EnergyOpen, p: PeakPill): Plot | null {
    const bp = e.details.battery.plot;
    const gauge = this._cfg.entities.gauge;
    if (!bp || !gauge) return null;
    const day0 = midnight(this._now);
    const shown = this._eday ?? day0;
    const ds = shown === day0 || p.rows.some((r) => r.at === shown) ? shown : day0;
    const strip = priceBands(this._cfg, new Date(ds + 12 * 3_600_000));
    const { strip: _s, price: _p, calc: _c, ...rest } = bp;
    return { ...rest, ids: [gauge], key: `peak:${ds}`, from: ds, t0: ds + (this._rail ? 0 : 60_000), t1: ds + DAY, ticks: [], ...(strip.length ? { strip } : {}) };
  }

  protected _peakMark(p: PeakPill, row: PeakRow | undefined, red: string): ChartSeries[] {
    const v = row ? row.pred : p.fc;
    if (v === null || p.endHour === null) return [];
    const at = (row?.at ?? midnight(this._now)) + p.endHour * 3_600_000;
    const ink = this._eskin?.ink ?? "#ffffff";
    const w = 25 * 60_000;
    return [
      {
        id: "peak|mark",
        name: row ? "predicted" : "expected",
        color: row ? red : fade(ink, 0.8),
        unit: "%",
        axis: 0,
        anchorZero: true,
        width: 3,
        ...(row ? {} : { dash: true }),
        points: [
          { t: at - w, v },
          { t: at + w, v },
        ],
      },
    ];
  }

  protected _pbars(p: PeakPill, row: PeakRow | undefined): TemplateResult | typeof nothing {
    const day0 = midnight(this._now);
    const bars = [
      ...p.rows.map((r) => ({ k: r.day, v: r.end, pred: r.pred, at: r.at, fc: false, bad: r.g === "fair" || r.g === "poor", g: r.grade })),
      ...(p.graded ? [] : [{ k: "Today", v: p.fc, pred: null, at: day0, fc: true, bad: false, g: "" }]),
    ];
    if (!bars.length) return nothing;
    const pc = (v: number) => Math.max(0, Math.min(100, v));
    const shown = row?.at ?? day0;
    return html`<div class="week pkw" role="group" aria-label="Peak by day" style="grid-template-columns:repeat(${bars.length},minmax(0,1fr))">
      ${bars.map((b) => {
        const on = b.at === shown;
        const top = Math.max(b.v ?? 0, b.pred ?? 0);
        const words = `${b.k} ${b.v === null ? (b.fc ? "no forecast" : "not said") : `${Math.round(b.v)}%${b.fc ? " expected" : ""}`}${b.pred !== null ? `, predicted ${Math.round(b.pred)}%` : ""}${b.g ? `, ${b.g}` : ""}`;
        return html`<button
          class="wd ${on ? "on" : ""} ${b.fc ? "fc" : ""} ${b.bad ? "bad" : ""}"
          aria-pressed=${String(on)}
          aria-label=${words}
          ?disabled=${b.at === null}
          @click=${() => (this._eday = on || b.at === day0 ? null : b.at)}
        >
          <span class="wb"
            >${b.v !== null ? html`<i style="height:${pc(b.v)}%"></i>` : nothing}${b.pred !== null ? html`<b class="pt" style="bottom:${pc(b.pred)}%"></b>` : nothing}<span class="wv" style="bottom:calc(${pc(top)}% + 3px)"
              >${b.fc ? "" : b.v === null ? "-" : `${Math.round(b.v)}%`}</span
            ></span
          >
          <span class="wl"><span>${b.k.split(" ")[0]}</span> <span>${b.k.split(" ")[1] ?? ""}</span></span>
        </button>`;
      })}
    </div>`;
  }

  protected _costFig(f: Figure, week: CostDay[]): TemplateResult {
    const top = Math.max(0.01, ...week.map((d) => d.cost ?? 0));
    const said = week.length ? `. Last 7 days: ${week.map((d) => `${d.label} ${d.value}`).join(", ")}` : "";
    return html`<button class="fig cost ${this._sel === f.key ? "sel" : ""}" data-k=${`f-${f.key}`} aria-pressed=${String(this._sel === f.key)} aria-label=${`${f.big} ${f.note}${said}`} @click=${() => this._pick(f.key)}>
      <span class="cw">
        <b class=${f.known ? "big" : "big none"}>${f.big}</b><span class="note">${f.note}</span>
      </span>
      ${week.length
        ? html`<span class="wk" aria-hidden="true">
            ${week.map(
              (d) => html`<i class="${d.today ? "today" : ""}" style="height:${d.cost === null ? 0 : Math.max(4, Math.round(((d.cost ?? 0) / top) * 100))}%"></i>`,
            )}
          </span>`
        : nothing}
    </button>`;
  }

  protected override _week(week: CostDay[]): TemplateResult | typeof nothing {
    return this._bars(week, "", "Days before today", this._dayOf("cost"));
  }

  protected _bars(days: CostDay[], unit: string, words: string, shown: number): TemplateResult | typeof nothing {
    if (!days.length) return nothing;
    const top = Math.max(0.01, ...days.map((d) => (d.cost ?? 0) + (d.more ?? 0)));
    const pc = (v: number) => Math.round((v / top) * 100);
    const bar = (d: CostDay) => {
      if (!d.more) return html`<i style="height:${d.cost === null ? 0 : Math.max(3, pc(d.cost ?? 0))}%"></i>`;
      const all = (d.cost ?? 0) + d.more;
      return html`<i class="more" style="height:${pc(all)}%;--done:${Math.round(((d.cost ?? 0) / all) * 100)}%"></i>`;
    };
    return html`<div
      class="week ${unit ? "u" : ""}"
      role="group"
      aria-label=${words}
      style="grid-template-columns:repeat(${days.length},minmax(0,1fr))${unit ? " auto" : ""}"
    >
      ${days.map((d) => {
        const on = d.day !== undefined && d.day === shown;
        const inner = html`<span class="wv">${d.today ? html`&nbsp;` : d.cost === null ? "-" : d.value}</span>
          <span class="wb">${bar(d)}</span>
          <span class="wl">${d.today ? "Today" : d.label}</span>`;
        if (d.ahead || d.day === undefined) return html`<span class="wd ahead" aria-label=${`${d.label} ${d.value}${unit ? ` ${unit}` : ""} forecast`}>${inner}</span>`;
        return html`<button
          class="wd ${on ? "on" : ""}"
          aria-pressed=${String(on)}
          aria-label=${`${d.today ? "Today" : d.label} ${d.value}${unit ? ` ${unit}` : ""}`}
          @click=${() => (this._eday = on && this._eday !== null ? null : d.day!)}
        >
          ${inner}
        </button>`;
      })}
      ${unit ? html`<span class="wu">${unit}</span>` : nothing}
    </div>`;
  }

  protected _dayOf(part: "solar" | "cost"): number {
    if (this._eday !== null) return this._eday;
    if (part === "solar" && (this._solarToday() ?? 0) < 0.01) return dayStart(this._now, 1);
    return midnight(this._now);
  }

  protected _dplot(d: EDet): Plot | undefined {
    const p = d.plot;
    if (!p || d.week !== "solar") return p;
    const day0 = midnight(this._now);
    const ds = this._dayOf("solar");
    if (ds === day0) return p;
    const key = `day:${ds}:${p.key}`;
    const id = p.faint && !p.faint.pts ? p.faint.id : "";
    const fc = id ? (this._hist[key]?.by?.[id] ?? []).filter((x) => x.t >= ds && x.t < ds + DAY) : [];
    const k = fc.length ? kwhFromBins(fc, ds) : null;
    return {
      ...p,
      key,
      from: ds,
      t0: ds + (p.t0 - day0),
      t1: ds + (p.t1 - day0),
      ...(id ? { faint: { id, label: k === null ? "forecast" : `forecast ${kwh(k)} kWh` } } : { faint: undefined }),
    };
  }

  protected _dayRows(d: EDet): Pick<EDet, "split" | "lines" | "splitOpens"> {
    if (d.week !== "cost") return d;
    const ds = this._dayOf("cost");
    if (ds === midnight(this._now)) return d;
    const E = this._cfg.entities;
    const at = (id: string) => (id ? (this._hist[`days:${id}`]?.pts?.find((x) => x.t >= ds && x.t < ds + DAY)?.v ?? null) : null);
    const vals = (["off_peak", "mid_peak", "peak"] as const).map((k) => ({ c: at(E.cost[k].cost), used: at(E.cost[k].used) }));
    const r = costRows(this._cfg, new Date(ds + 12 * 3_600_000), vals, null, null, currencyOf(this.hass), use24(this.hass));
    return { split: r.split, lines: r.lines };
  }

  protected _flow(m: EnergyOpen): TemplateResult {
    const f: Flows = m.flows;
    const line = (d: string, on: boolean) => svg`<path class=${on ? "on" : "off"} d=${d}></path>`;
    const has = (k: string) => m.pills.some((p) => p.key === k);
    const sol = has("solar");
    const bat = has("battery");
    const tied = this._cfg.energy.topology === "grid_tied";
    const pos: Record<string, [number, number]> = { solar: [0, 0], grid: sol || bat ? [0, 70] : [0, 35], battery: [36, 0], house: [72, 35] };
    const words = m.pills.map((p) => `${p.label} ${p.value}`).join(", ");
    const lines =
      !tied && sol && bat
        ? svg`${line("M28 15H36", f.solarBattery)} ${line("M28 80C44 80 50 62 50 30", f.gridBattery)}
          ${line("M28 92C56 92 58 58 72 58", f.gridHouse)} ${line("M64 15C70 15 68 42 72 42", f.batteryHouse)}`
        : svg`${sol && bat ? line("M28 15H36", f.solarBattery) : nothing}
          ${sol ? line(bat ? "M28 24C34 24 34 48 50 48H72" : "M28 15C52 15 56 46 72 46", !!f.solarHouse) : nothing}
          ${!tied && bat ? line("M28 80C44 80 50 62 50 30", f.gridBattery) : nothing}
          ${line(sol || bat ? "M28 92C56 92 58 58 72 58" : "M28 50H72", f.gridHouse)} ${bat ? line("M64 15C70 15 68 42 72 42", f.batteryHouse) : nothing}`;
    const col = ["solar", "battery", "house", "grid"].filter(has);
    const links: Array<[string, string, boolean]> = [];
    if (sol && bat) links.push(["solar", "battery", f.solarBattery]);
    if (sol && (!bat || tied)) links.push(["solar", "house", !!f.solarHouse]);
    if (bat) links.push(["battery", "house", f.batteryHouse]);
    links.push(["house", "grid", f.gridHouse]);
    if (!tied && bat) links.push(["battery", "grid", f.gridBattery]);
    const cl = links
      .map(([a, b, on]) => [col.indexOf(a), col.indexOf(b), on] as const)
      .filter(([a, b]) => a >= 0 && b >= 0)
      .map(([a, b, on]) => html`<i class="cl ${Math.abs(a - b) === 1 ? "v" : "g"} ${on ? "on" : "off"}" style="--a:${Math.min(a, b)};--b:${Math.max(a, b)}" aria-hidden="true"></i>`);
    return html`<div class="flow" role="group" aria-label=${words} style="--n:${col.length}">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${lines}</svg>
      ${cl}
      ${m.pills.map((p) => {
        const [x, y] = pos[p.key]!;
        const sp = this._sel && this._sel !== p.key && this._rail ? m.sparks[p.key as EPart] : undefined;
        return html`<button class="pill ${this._sel === p.key ? "sel" : ""} ${p.note ? "hn" : ""}" data-k=${`p-${p.key}`} aria-pressed=${String(this._sel === p.key)} style="left:${x}%;top:${y}%;--i:${col.indexOf(p.key)}" aria-label=${`${p.label} ${p.value}${p.note ? `, ${p.note}` : ""}`} @click=${() => this._pick(p.key)}>
          <span>${p.label}</span>${sp ? this._spark(sp) : nothing}${p.note ? html`<span class="bv">${numUnit(p.value)}<em class="bn">${p.note}</em></span>` : numUnit(p.value)}
        </button>`;
      })}
    </div>`;
  }

  protected _spark(p: Plot): TemplateResult | typeof nothing {
    const got = this._pts(p);
    if (!got || got.pts.length < 2) return nothing;
    const pct = p.unit === "%";
    const peak = Math.max(...got.pts.map((q) => q.v));
    const top = pct ? 100 : peak;
    if (!(top > 0)) return nothing;
    const X = (t: number) => ((t - p.t0) / (p.t1 - p.t0)) * 100;
    const Y = (v: number) => (1 - Math.max(0, Math.min(top, v)) / top) * 100;
    let d = "";
    let prev = -Infinity;
    for (const q of got.pts) {
      d += `${q.t - prev > 2 * BIN ? "M" : "L"}${X(q.t).toFixed(2)} ${Y(q.v).toFixed(1)}`;
      prev = q.t;
    }
    return html`<i class="spk" aria-hidden="true"
      ><svg viewBox="0 0 100 100" preserveAspectRatio="none">${svg`<path d=${d}></path>`}</svg><b>${pct ? "100%" : `peak ${watts(peak)}`}</b></i
    >`;
  }
  protected _eRects: Map<string, DOMRect> | null = null;

  protected _eBefore(): void {
    const v = this.renderRoot.querySelector<HTMLElement>(".eview");
    this._eRects = null;
    if (!v || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const at = new Map<string, DOMRect>();
    for (const el of v.querySelectorAll<HTMLElement>("[data-k]")) at.set(el.dataset["k"]!, el.getBoundingClientRect());
    const d = v.querySelector<HTMLElement>(".edet");
    if (d) at.set("", d.getBoundingClientRect());
    this._eRects = at;
  }

  protected _eAfter(): void {
    const was = this._eRects;
    this._eRects = null;
    const v = this.renderRoot.querySelector<HTMLElement>(".eview");
    if (!was || !v) return;
    const ease = "cubic-bezier(.2,.7,.2,1)";
    const glide = (el: HTMLElement, a: DOMRect, fade: boolean): void => {
      const b = el.getBoundingClientRect();
      if (!b.width || !b.height) return;
      const dx = a.left - b.left;
      const dy = a.top - b.top;
      const sx = a.width / b.width;
      const sy = a.height / b.height;
      if (!fade && Math.abs(dx) < 1 && Math.abs(dy) < 1 && Math.abs(sx - 1) < 0.01 && Math.abs(sy - 1) < 0.01) return;
      el.animate(
        [
          { transformOrigin: "0 0", transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`, ...(fade ? { opacity: 0 } : {}) },
          { transformOrigin: "0 0", transform: "none", ...(fade ? { opacity: 1 } : {}) },
        ],
        { duration: 320, easing: ease },
      );
    };
    for (const el of v.querySelectorAll<HTMLElement>("[data-k]")) {
      const a = was.get(el.dataset["k"]!);
      if (a) glide(el, a, false);
    }
    const d = v.querySelector<HTMLElement>(".edet");
    const from = this._sel ? (was.get(`p-${this._sel}`) ?? was.get(`f-${this._sel}`)) : undefined;
    if (d && from && !was.has("")) glide(d, from, true);
    for (const el of v.querySelectorAll<Element>(".flow svg, .flow .cl")) el.animate([{ opacity: 0 }, { opacity: 0, offset: 0.6 }, { opacity: 1 }], { duration: 420, easing: "ease-out" });
  }
  protected _edet(e: EnergyOpen, part: EPart): TemplateResult {
    const d = e.details[part];
    const p = e.panels[part];
    const E = this._cfg.entities;
    const P = this._cfg.energy;
    const pm = this._rail;
    const group = pm && d.group ? d.lines.flatMap((l, i) => (l.plot ? [{ plot: l.plot, name: l.name, sw: l.sw ?? 0, i }] : [])) : [];
    const gk = `group:${part}`;
    const r = this._pmRanges(gk);
    const dp = this._dplot(d);
    const rows = this._dayRows(d);
    return html`<div class="det edet" role="region" data-title=${p.title} aria-label=${`${p.title} ${p.now}`}>
      ${group.length ? this._pmGraph(gk, group) : nothing}
      ${dp && !group.length ? this._pmGraph(dp.key, [{ plot: dp, name: p.title, sw: 0 }]) : nothing} ${d.gridTo && d.plot ? this._gridTo(d.plot) : nothing}
      ${d.gridOut && d.plot ? this._gridOut(d.plot) : nothing}
      ${rows.split ? this._split(rows) : nothing}
      ${rows.lines.length
        ? html`<div class="elines">
            ${r && group.length ? html`<div class="erow emhd"><span class="rn"></span><span class="rm">In it</span><span class="rm">Average</span><b class="rv">Now</b><span class="chev"></span></div>` : nothing}
            ${rows.lines.map((l, i) => this._eline(l, i, r && l.plot ? this._pmSum(l.plot, r, true) : null, group.length > 1))}
          </div>`
        : nothing}
      ${d.week === "cost"
        ? E.cost_today
          ? this._week(e.week)
          : nothing
        : d.week === "solar"
          ? this._solarDays()
          : nothing}
    </div>`;
  }

  protected _solarDays(): TemplateResult | typeof nothing {
    const E = this._cfg.entities;
    const P = this._cfg.energy;
    const meter = P.today.solar === "meter";
    const days = meter ? (this._hist[`days:${P.today.solar_meter}`]?.pts ?? []) : (this._hist[`days:${E.solar_in}`]?.by?.[E.solar_in] ?? []);
    const tomorrow = P.forecast === "energy" ? (this._cast()?.tomorrow ?? null) : kwhOf(this.hass!, E.solar_tomorrow);
    const ahead = P.forecast === "energy" || !!E.solar_tomorrow;
    const left = P.forecast === "energy" ? (this._cast()?.left ?? null) : kwhOf(this.hass!, E.solar_left);
    return this._bars(solarWeek(days, this._now, this._solarToday(), tomorrow, 5, meter, ahead, left), "kWh", "Solar by day", this._dayOf("solar"));
  }

  protected _gridOut(p: Plot): TemplateResult | typeof nothing {
    const by = this._hist[p.key]?.by;
    const k = by ? exportToday(by, this._cfg, midnight(this._now)) : null;
    if (k === null) return nothing;
    return html`<div class="elines">${this._eline({ key: "out", name: "To the grid", value: `${kwh(k)} kWh` }, 0)}</div>`;
  }

  protected _split(d: EDet): TemplateResult {
    const total = d.split!.reduce((t, v) => t + Math.max(0, v), 0);
    return html`<div class="split" aria-hidden=${d.splitOpens ? "false" : "true"}>
      ${d.split!.map((v, i) => {
        if (v <= 0 || total <= 0) return nothing;
        const st = `flex:${v};opacity:${shade(i)}`;
        if (!d.splitOpens) return html`<i style=${st}></i>`;
        const l = d.lines.find((x) => x.sw === i);
        const k = d.lines.indexOf(l!);
        return html`<button class="sl" style=${st} aria-label=${l ? `${l.name} ${l.value}` : ""} tabindex="-1" @click=${() => (this._row = this._row === k ? null : k)}></button>`;
      })}
    </div>`;
  }

  protected _eline(l: ELine, i: number, got: string[] | null = null, lights = false): TemplateResult {
    const inner = html`${l.sw !== undefined ? html`<span class="sw" style="opacity:${shade(l.sw)}"></span>` : nothing}<span class="rn">${l.name}</span
      >${l.bar !== undefined ? html`<span class="pb"><i style="width:${Math.round(Math.max(0, Math.min(1, l.bar)) * 100)}%"></i></span>` : nothing}${l.q !== undefined
        ? html`<span class="rq">${l.q}</span>`
        : nothing}${got ? got.map((g) => html`<span class="rm">${g}</span>`) : nothing}<b class="rv">${l.value}</b>`;
    if (!l.plot) return html`<div class="erow ${l.yet ? "yet" : ""}">${inner}<span class="chev"></span></div>`;
    const open = this._row === i;
    const lit = lights && this._lit === i;
    const on = lights
      ? {
          enter: (e: PointerEvent) => e.pointerType === "mouse" && this._light(i),
          down: (e: PointerEvent) => e.pointerType !== "mouse" && this._light(i),
          off: (e: PointerEvent) => (e.type === "pointerleave" || e.pointerType !== "mouse") && this._light(null),
        }
      : null;
    return html`<button
        class="erow tap ${open ? "on" : ""} ${lit ? "lit" : ""}"
        aria-expanded=${String(open)}
        @click=${() => (this._row = open ? null : i)}
        @pointerenter=${on ? on.enter : null}
        @pointerdown=${on ? on.down : null}
        @pointerup=${on ? on.off : null}
        @pointercancel=${on ? on.off : null}
        @pointerleave=${on ? on.off : null}
      >
        ${inner}<span class="chev">\u203a</span>
      </button>
      ${open ? html`<div class="emore">${this._pmGraph(l.plot.key, [{ plot: l.plot, name: l.name, sw: 0 }])}${l.note ? html`<span class="enote">${l.note}</span>` : nothing}</div>` : nothing}`;
  }

  protected _lit: number | null = null;

  protected _light(i: number | null): void {
    if (this._lit === i) return;
    this._lit = i;
    this.requestUpdate();
  }
  protected _pmView = new Map<string, TimeRange>();

  protected _pmRanges(key: string): TimeRange[] | null {
    const r = this._rng;
    return r && r.key === key && r.sig === this._msig() ? r.ranges : null;
  }

  protected _pmGraph(key: string, items: Array<{ plot: Plot; name: string; sw: number; i?: number }>, marks: ChartSeries[] = []): TemplateResult {
    const p0 = items[0]!.plot;
    const ink = this._eskin?.ink ?? "#ffffff";
    const series: ChartSeries[] = [];
    let asked = true;
    for (const it of items) {
      if (!this._hist[it.plot.key]) asked = false;
      const got = this._pts(it.plot);
      if (!got) continue;
      const one = (name: string, a: number, pts: Point2[]): ChartSeries => ({ id: `${key}|${name}`, name, color: fade(ink, a), unit: p0.unit, axis: 0, anchorZero: true, points: pts.map((q) => ({ t: q.t, v: q.v })) });
      const lit = items.length > 1 && this._lit !== null ? (it.i === this._lit ? 1 : 0.18) : null;
      series.push(one(it.name, lit ?? Number(shade(it.sw)), got.pts));
      if (it.plot.faint && got.faint.length) series.push(one(it.plot.faint.label, 0.5, got.faint));
    }
    const has = series.some((s) => s.points.length);
    if (has) series.push(...marks);
    const ranges = this._pmRanges(key);
    const bounds = { startMs: p0.t0, endMs: p0.t1 };
    const view = this._pmView.get(key) ?? bounds;
    const per = perKwh(currencyOf(this.hass));
    const now = this._now.getTime();
    return html`<div class="ech pm" tabindex="-1">
      <div class="pmw">
        ${has
          ? html`<hearth-chart
              .series=${series}
              .dashboardView=${view}
              .bounds=${bounds}
              .selections=${ranges ?? NONE}
              .mode=${"measure"}
              .holdMs=${HOLD_MS}
              .compact=${!this._rail}
              .now=${now}
              .strokeWidth=${2}
              .locale=${this.hass?.locale?.language}
              .addArmed=${!!ranges && !!this._rng?.add}
              @ranges-changed=${(e: CustomEvent<{ ranges: TimeRange[] }>) => this._pmSet(key, e.detail.ranges, e.currentTarget as HTMLElement)}
              @chart-tap=${() => this._pmTap(key, p0.entity)}
              @view-changed=${(e: CustomEvent<{ view: TimeRange }>) => this._pmZoom(key, e.detail.view)}
              @zoom-selected=${(e: CustomEvent<{ range: TimeRange }>) => this._pmZoom(key, e.detail.range)}
              @zoom-back=${() => this._pmZoom(key, null)}
              @contextmenu=${(e: Event) => {
                e.preventDefault();
                e.stopPropagation();
              }}
            ></hearth-chart>`
          : asked
            ? html`<span class="pmsg">No history</span>`
            : nothing}
      </div>
      ${p0.strip
        ? html`<span class="pstrip"
            ><span class="pu">${per.unit}</span>${p0.strip.map((b) => {
              const l = ((b.from - p0.t0) / (p0.t1 - p0.t0)) * 100;
              const w = ((b.to - b.from) / (p0.t1 - p0.t0)) * 100;
              return html`<i class="lv${b.level}" style="left:calc(${l.toFixed(2)}% + 1px);width:calc(${w.toFixed(2)}% - 2px)">${per.text(b.rate)}</i>`;
            })}<span class="pnow" style="left:${(((now - p0.t0) / (p0.t1 - p0.t0)) * 100).toFixed(2)}%"></span
          ></span>`
        : nothing}
      ${p0.faint && series.length > items.length ? html`<span class="pmkey"><i></i>${p0.faint.label}</span>` : nothing}
      ${ranges ? this._pmHead(ranges, items.length === 1 ? this._pmSum(p0, ranges, false) : null) : nothing}
    </div>`;
  }

  protected _pmHead(ranges: TimeRange[], got: string[] | null): TemplateResult {
    const h24 = use24(this.hass);
    const when = ranges.map((r) => `${timeOf(r.startMs, h24)} to ${timeOf(r.endMs, h24)}`).join(", ");
    const add = !!this._rng?.add;
    return html`<div class="emh">
      <span class="ew">${when}<i>${lasting(spanOf(ranges))}</i></span>${got ? html`<b class="er">${got.join(", ")}</b>` : nothing}
      <button class="${add ? "on" : ""}" aria-pressed=${String(add)} aria-label="Add a stretch" @click=${() => this._rng && (this._rng = { ...this._rng, add: !add })}>+</button>
      <button @click=${() => (this._rng = null)}>Clear</button>
    </div>`;
  }

  protected _pmSum(p: Plot, ranges: TimeRange[], row: boolean): string[] | null {
    const got = this._pts(p);
    if (!got) return null;
    if (p.unit === "%") {
      const inside = got.pts.filter((q) => ranges.some((r) => q.t >= r.startMs && q.t <= r.endMs));
      if (!inside.length) return null;
      return [`${Math.round(inside[0]!.v)}% to ${Math.round(inside[inside.length - 1]!.v)}%`];
    }
    const rate = p.price ? (t: number) => rateAt(this._cfg, t) : undefined;
    let k = 0;
    let ms = 0;
    let cost = 0;
    for (const r of ranges) {
      const m = measureSpan(got.pts, Math.floor(r.startMs / BIN) * BIN, Math.ceil(r.endMs / BIN) * BIN, rate);
      k += m.kwh;
      ms += m.covered;
      cost += m.cost ?? 0;
    }
    const avg = ms ? `${Math.round((k * 1000 * 3_600_000) / ms).toLocaleString()} W` : "";
    const kw = `${k < 1 ? k.toFixed(2) : kwh(k)} kWh`;
    if (row) return [kw, avg];
    return [kw, ...(avg ? [`${avg} avg`] : []), ...(rate ? [dollars(cost, currencyOf(this.hass))] : [])];
  }

  protected _pmSet(key: string, ranges: TimeRange[], chart?: HTMLElement): void {
    this._suppress = Date.now() + 400;
    chart?.closest<HTMLElement>(".ech")?.focus({ preventScroll: true });
    this._rng = ranges.length ? { key, sig: this._msig(), ranges, add: false } : null;
  }

  protected _pmTap(key: string, entity: string): void {
    this._suppress = Date.now() + 400;
    if (this._pmRanges(key)) this._rng = null;
    else this._more(entity);
  }

  protected _pmZoom(key: string, view: TimeRange | null): void {
    if (view) this._pmView.set(key, view);
    else this._pmView.delete(key);
    this.requestUpdate();
  }

  protected _pmFit(): void {
    const ws = this.renderRoot.querySelectorAll<HTMLElement>(".pmw");
    for (const w of this._pmSeen) {
      if (w.isConnected) continue;
      this._pmRO?.unobserve(w);
      this._pmSeen.delete(w);
    }
    for (const w of ws) {
      if (!this._pmSeen.has(w) && typeof ResizeObserver !== "undefined") {
        this._pmRO ??= new ResizeObserver(() => this._pmFit());
        this._pmRO.observe(w);
        this._pmSeen.add(w);
      }
      const c = w.querySelector<HTMLElement & { fixedHeight: number | null }>("hearth-chart");
      const h = Math.floor(w.clientHeight);
      if (c && h > 0 && c.fixedHeight !== h) c.fixedHeight = h;
    }
  }

  protected _pmRO: ResizeObserver | null = null;
  protected _pmSeen = new Set<HTMLElement>();

  protected _pts(p: Plot): { pts: Point2[]; faint: Point2[] } | null {
    const by = this._hist[p.key]?.by;
    if (!by) return null;
    const keep = (t: number) => t >= p.t0 - BIN && t <= p.t1 + BIN;
    return {
      pts: combine(by, p.ids, p.calc).filter((x) => keep(x.t)),
      faint: p.faint ? (p.faint.pts ?? by[p.faint.id] ?? []).filter((x) => keep(x.t)) : [],
    };
  }
  protected _msig(): string {
    return `${this._open}|${this._sel}|${this._row}`;
  }

  protected _mclick(e: Event): boolean {
    if (this._rng) {
      const t = e.target as Element;
      if (t.closest?.(".emh, hearth-chart")) return false;
      this._rng = null;
      e.stopPropagation();
      e.preventDefault();
      return true;
    }
    return false;
  }

  protected _gridTo(p: Plot): TemplateResult | typeof nothing {
    const E = this._cfg.entities;
    const by = this._hist[p.key]?.by;
    const s = by ? gridSplit(by, E.mains, E.grid_in, E.inverter_out, midnight(this._now)) : null;
    if (!s) return nothing;
    const lines: ELine[] = [
      { key: "b", name: "Battery", value: `${kwh(s.battery)} kWh`, sw: 0 },
      { key: "h", name: "House", value: `${kwh(s.house)} kWh`, sw: 1 },
    ];
    return html`${this._split({ split: [s.battery, s.house], lines })}
      <div class="elines">${lines.map((l, i) => this._eline(l, i))}</div>`;
  }
}

interface Point2 {
  t: number;
  v: number;
}
