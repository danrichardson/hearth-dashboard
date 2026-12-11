import type { HearthConfig } from "./config";
import type { HassEntity, HassLike } from "./types";
import { attrNum, attrStr, hour12, kwh, money } from "./read";

export type Grade = "good" | "fair" | "poor";

export interface PeakRow {
  day: string;
  grade: string;
  peak: string;
  cost: string;
  ended: string;
  at: number | null;
  end: number | null;
  pred: number | null;
  g: Grade | null;
  bought: string;
  reasons: string[];
}

export interface PeakPill {
  big: string;
  note: string;
  attn: boolean;
  marks: Array<Grade | null>;
  summary: string;
  rows: PeakRow[];
  fc: number | null;
  graded: boolean;
  endHour: number | null;
  words: string;
}

export interface PeakNow {
  pill: PeakPill;
  battery: string | null;
}

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const GRADES = new Set(["good", "fair", "poor"]);

export function peakEntities(hass: HassLike, cfg: HearthConfig): { plan: string; health: string; forecast: string; summary: string } | null {
  const plan = cfg.entities.plan;
  const pe = plan ? hass.states[plan] : undefined;
  if (!pe || pe.state === "unavailable") return null;
  const W = cfg.energy.peak;
  const reg = hass.entities;
  const dev = reg?.[plan]?.device_id;
  const mates = dev && reg ? Object.keys(reg).filter((id) => id !== plan && id.startsWith("sensor.") && reg[id]?.device_id === dev) : [];
  const named = (n: string) => mates.find((id) => (reg?.[id]?.name ?? "").toLowerCase() === n);
  const has = (id: string, keys: string[]) => {
    const a = hass.states[id]?.attributes;
    return !!a && keys.every((k) => k in a);
  };
  const health = W.health || named("health") || mates.find((id) => has(id, ["last_7_days", "days_graded"])) || "";
  const forecast = W.forecast || named("peak end forecast") || mates.find((id) => has(id, ["peak_window", "covered", "for_date"])) || "";
  const summary = W.summary || named("plan summary") || mates.find((id) => id.endsWith("_plan_summary")) || "";
  if (!hass.states[health] && !hass.states[forecast]) return null;
  return { plan, health, forecast, summary };
}

function dateKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function dayOf(s: unknown): Date | null {
  const m = typeof s === "string" ? /^(\d{4})-(\d{2})-(\d{2})$/.exec(s.trim()) : null;
  return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : null;
}

function peakEnd(w: string | null, h24: boolean): string | null {
  const m = w ? /(\d{1,2}):(\d{2})\s*$/.exec(w) : null;
  return m ? hour12(Number(m[1]) % 24, Number(m[2]), h24) : null;
}

const fin = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) ? v : null);
const pct = (v: number) => `${Math.round(v)}%`;

function stateNum(e: HassEntity | undefined): number | null {
  if (!e || e.state === "" || e.state === "unknown" || e.state === "unavailable") return null;
  const v = Number(e.state);
  return Number.isFinite(v) ? v : null;
}

function firstSentence(s: string): string {
  const m = /^(.+?[.!?])(\s|$)/.exec(s.trim());
  return (m ? m[1]! : s).trim();
}

export function peakNow(hass: HassLike, cfg: HearthConfig, now: Date, h24 = false, cur = "USD"): PeakNow | null {
  const ids = peakEntities(hass, cfg);
  if (!ids) return null;
  const plan = hass.states[ids.plan]!;
  const H = hass.states[ids.health];
  const F = hass.states[ids.forecast];
  const S = hass.states[ids.summary];
  const usd = (v: number) => money(v, cur);

  const raw = Array.isArray(H?.attributes["last_7_days"]) ? (H!.attributes["last_7_days"] as unknown[]) : [];
  const days = raw.filter((d): d is Record<string, unknown> => !!d && typeof d === "object");
  const marks = days.map((d) => (typeof d["grade"] === "string" && GRADES.has(d["grade"]) ? (d["grade"] as Grade) : null));
  const rows: PeakRow[] = days.map((d) => {
    const at = dayOf(d["date"]);
    const pk = fin(d["grid_peak_kwh"]);
    const c = fin(d["cost_usd"]);
    const end = fin(d["gauge_peak_end"]);
    const mid = fin(d["grid_midpeak_kwh"]);
    const why = Array.isArray(d["reasons"]) ? (d["reasons"] as unknown[]).filter((r): r is string => typeof r === "string" && !!r.trim()) : [];
    const today = at && dateKey(at) === dateKey(now);
    return {
      day: today ? "Today" : at ? `${DAYS[at.getDay()]} ${at.getDate()}` : "-",
      grade: typeof d["grade"] === "string" ? d["grade"] : "-",
      peak: pk === null ? "-" : `${kwh(pk)} kWh`,
      cost: c === null ? "-" : usd(c),
      ended: end === null ? "-" : pct(end),
      at: at ? at.getTime() : null,
      end,
      pred: fin(d["pred_gauge_peak_end"]),
      g: typeof d["grade"] === "string" && GRADES.has(d["grade"]) ? (d["grade"] as Grade) : null,
      bought: mid === null && pk === null ? "-" : `${kwh((mid ?? 0) + (pk ?? 0))} kWh`,
      reasons: why,
    };
  });

  const today = dateKey(now);
  const last = days[days.length - 1];
  const fa = F?.attributes ?? {};
  const end = peakEnd(attrStr(F, "peak_window"), h24);
  const forDay = dayOf(fa["for_date"]);
  const forToday = forDay ? dateKey(forDay) === today : fa["for"] === "today";
  const day = forToday ? "" : forDay ? `${DAYS[forDay.getDay()]} ` : fa["for"] === "tomorrow" ? "tomorrow " : "";
  const left = stateNum(F);
  const inPeak = plan.attributes["price_period"] === "peak" || plan.attributes["phase"] === "peak";
  let big: string;
  let note: string;
  if (last && last["date"] === today) {
    const c = fin(last["cost_usd"]);
    if (last["peak_covered"] === false) {
      const pk = fin(last["grid_peak_kwh"]);
      big = pk === null ? "-" : `${kwh(pk)} kWh`;
      note = c === null ? "bought at peak" : `bought at peak, ${usd(c)}`;
    } else {
      big = c === null ? "-" : usd(c);
      note = last["peak_covered"] === true ? "at peak prices, covered" : "at peak prices";
    }
  } else if (left === null) {
    big = "-";
    const why = attrStr(F, "why_none");
    note = why ? firstSentence(why) : "no forecast";
  } else if (fa["covered"] === false) {
    big = "Short";
    const floor = attrNum(F, "floor");
    const when = `${day}${end ?? "peak end"}`;
    note = floor === null ? `battery reaches its floor before ${when}` : `battery reaches ${pct(floor)} before ${when}`;
  } else {
    big = pct(left);
    note = forToday ? `expected at ${end ?? "peak end"}${inPeak ? ", on battery" : ""}` : `expected ${day}${end ?? "at peak end"}`;
  }

  const reasons = Array.isArray(H?.attributes["review_reasons"]) ? (H!.attributes["review_reasons"] as unknown[]).filter((r): r is string => typeof r === "string" && !!r.trim()) : [];
  const attn = H?.state === "review";
  if (attn && reasons.length) note = reasons[0]!;

  const graded = !!last && last["date"] === today;
  const wm = /(\d{1,2}):(\d{2})\s*$/.exec(attrStr(F, "peak_window") ?? "");
  const endHour = wm ? (Number(wm[1]) % 24 || 24) + Number(wm[2]) / 60 : null;
  const said = rows.length ? `. Last ${rows.length} graded days: ${rows.map((r, i) => `${r.day} ${marks[i] ?? "not graded"}`).join(", ")}` : "";
  const summary = S && S.state !== "unknown" && S.state !== "unavailable" ? S.state : "";
  return {
    pill: { big, note, attn, marks, summary, rows, fc: !graded && forToday && left !== null ? left : null, graded, endHour, words: `Peak: ${big} ${note}${said}` },
    battery: batteryLine(plan, F, left, forToday, end, h24),
  };
}

function batteryLine(plan: HassEntity, F: HassEntity | undefined, left: number | null, forToday: boolean, end: string | null, h24: boolean): string | null {
  if (plan.attributes["planner_in_control"] !== "learned") return null;
  if (plan.attributes["battery_data_stale"] === true) return "battery readings frozen";
  const s = plan.state;
  if (s === "charge") {
    const t = attrNum(plan, "target_gauge") ?? (F?.attributes["assumes_charge"] === true ? attrNum(F, "from_gauge") : null);
    return t === null ? "charging" : `charging to ${pct(t)}`;
  }
  if (s === "hold") {
    const h = attrNum(F, "from_hour") ?? firstWindow(attrStr(plan, "price_windows"));
    return h === null ? "holding" : `holding until ${hour12(Math.floor(h) % 24, Math.round((h % 1) * 60), h24)}`;
  }
  if (s === "discharge") return left !== null && forToday && end ? `on battery, ${pct(left)} at ${end}` : "on battery";
  return null;
}

function firstWindow(w: string | null): number | null {
  const hs = [...(w ?? "").matchAll(/(\d{1,2})(?::(\d{2}))?\s*-\s*\d{1,2}/g)].map((m) => Number(m[1]) + Number(m[2] ?? 0) / 60);
  return hs.length ? Math.min(...hs) : null;
}
