import type { HassEntity, HassLike } from "./types";

export const DEAD = new Set(["unavailable", "unknown", "", "none"]);

export function ent(hass: HassLike, id: string): HassEntity | undefined {
  return hass.states[id];
}

export function live(hass: HassLike, id: string): HassEntity | undefined {
  const e = hass.states[id];
  return e && !DEAD.has(e.state) ? e : undefined;
}

export function num(hass: HassLike, id: string): number | null {
  const e = live(hass, id);
  if (!e) return null;
  const v = Number(e.state);
  return Number.isFinite(v) ? v : null;
}

export function attrNum(e: HassEntity | undefined, key: string): number | null {
  const v = e?.attributes[key];
  return typeof v === "number" && Number.isFinite(v) ? v : null;
}

export function attrStr(e: HassEntity | undefined, key: string): string | null {
  const v = e?.attributes[key];
  return typeof v === "string" && v.trim() !== "" ? v : null;
}

export function hour12(h: number, m = 0, h24 = false): string {
  if (h24) return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
  const hh = ((h + 11) % 12) + 1;
  return (m ? `${hh}:${String(m).padStart(2, "0")}` : `${hh}`) + (h < 12 ? " AM" : " PM");
}

export function isOpen(e: HassEntity | undefined): boolean {
  if (!e) return false;
  return e.entity_id.startsWith("cover.") ? e.state === "open" || e.state === "opening" || e.state === "closing" : e.state === "on";
}

export function timeOf(t: number, h24 = false): string {
  const d = new Date(t);
  return hour12(d.getHours(), d.getMinutes(), h24);
}


const filled = new WeakMap<object, boolean>();

export function lost(hass: HassLike, id: string): boolean {
  const r = hass.entities;
  if (!id || hass.states[id] || !r) return false;
  let any = filled.get(r);
  if (any === undefined) filled.set(r, (any = Object.keys(r).length > 0));
  return any && !r[id];
}


const unitOf = (hass: HassLike, id: string) => attrStr(hass.states[id], "unit_of_measurement");
const POWER: Record<string, number> = { mW: 0.001, kW: 1000, MW: 1e6, GW: 1e9 };
const ENERGY: Record<string, number> = { mWh: 0.001, Wh: 1, kWh: 1000, MWh: 1e6, GWh: 1e9 };

export function watt(hass: HassLike, id: string): number | null {
  const v = num(hass, id);
  const k = POWER[unitOf(hass, id) ?? ""];
  return v === null || k === undefined ? v : v * k;
}

export function kwhOf(hass: HassLike, id: string, dflt: "kWh" | "Wh" = "kWh"): number | null {
  const v = num(hass, id);
  if (v === null) return null;
  const u = unitOf(hass, id) ?? dflt;
  if (u === "kWh") return v;
  if (u === "Wh") return v / 1000;
  const k = ENERGY[u];
  return k === undefined ? (dflt === "Wh" ? v / 1000 : v) : (v * k) / 1000;
}

export function houseTemp(hass: HassLike): "F" | "C" | null {
  const t = hass.config?.unit_system?.temperature;
  return typeof t !== "string" ? null : t.endsWith("C") ? "C" : t.endsWith("F") ? "F" : null;
}

export const metric = (hass: HassLike): boolean => houseTemp(hass) === "C";

export function tempOf(hass: HassLike, id: string): number | null {
  const v = num(hass, id);
  const to = houseTemp(hass);
  const u = unitOf(hass, id);
  if (v === null || !to || !u) return v;
  const from = u === "K" ? "K" : u.endsWith("C") ? "C" : u.endsWith("F") ? "F" : null;
  if (!from || from === to) return v;
  const c = from === "K" ? v - 273.15 : from === "F" ? ((v - 32) * 5) / 9 : v;
  return to === "C" ? c : (c * 9) / 5 + 32;
}

export const currencyOf = (hass: HassLike | undefined): string => {
  const c = hass?.config?.currency;
  return typeof c === "string" && /^[A-Z]{3}$/.test(c) ? c : "USD";
};

const fmts = new Map<string, Intl.NumberFormat | null>();
const moneyFmt = (code: string): Intl.NumberFormat | null => {
  if (!fmts.has(code)) {
    let f: Intl.NumberFormat | null = null;
    try {
      f = new Intl.NumberFormat("en", { style: "currency", currency: code });
    } catch {
      f = null;
    }
    fmts.set(code, f);
  }
  return fmts.get(code) ?? null;
};

export function money(v: number, code = "USD"): string {
  if (code === "USD") return `$${v.toFixed(2)}`;
  const f = moneyFmt(code);
  return f ? f.format(v) : `${v.toFixed(2)} ${code}`;
}

export function perKwh(code = "USD"): { unit: string; text: (rate: number) => string } {
  if (code === "USD") return { unit: "\u00a2/kWh", text: (r) => (Math.round(r * 1000 + 1e-6) / 10).toFixed(1) };
  const sym = moneyFmt(code)?.formatToParts(0).find((p) => p.type === "currency")?.value ?? code;
  return { unit: `${sym}/kWh`, text: (r) => r.toFixed(2) };
}

const h24s = new Map<string, boolean>();

export function use24(hass: HassLike | undefined): boolean {
  const l = hass?.locale;
  const f = l?.time_format;
  if (f === "24") return true;
  if (f !== "language" && f !== "system") return false;
  const lang = f === "language" ? l?.language : undefined;
  const key = `${f}|${lang ?? ""}`;
  if (!h24s.has(key)) {
    let s = "10";
    try {
      s = new Date("January 1, 2023 22:00:00").toLocaleString(lang);
    } catch {
      s = "10";
    }
    h24s.set(key, !s.includes("10"));
  }
  return h24s.get(key)!;
}

export function age(fromIso: string, now: Date): string {
  const ms = Math.max(0, now.getTime() - Date.parse(fromIso));
  const min = Math.max(1, Math.floor(ms / 60000));
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  if (h < 48) return `${h} h`;
  return `${Math.floor(h / 24)} days`;
}

export function kwh(v: number): string {
  return v.toFixed(1);
}

export function deg(v: number): string {
  return `${Math.round(v)}\u00b0`;
}

export function list(a: string[]): string {
  return a.length < 2 ? a.join("") : `${a.slice(0, -1).join(", ")} and ${a[a.length - 1]}`;
}

export function uniq<T>(a: T[]): T[] {
  return [...new Set(a)];
}

export function silentSince(hass: HassLike, id: string, now: Date, hours: number): number | null {
  const e = hass.states[id];
  if (!e) return null;
  const at = (x: HassEntity) => Date.parse(x.last_updated || x.last_changed);
  if (DEAD.has(e.state)) return at(e) || 0;
  if (id.startsWith("cover.")) return null;
  const dev = hass.entities?.[id]?.device_id;
  const base = id.slice(id.indexOf(".") + 1).replace(/_contact$/, "") + "_";
  let last = 0;
  for (const [k, x] of Object.entries(hass.states)) {
    if (!x || DEAD.has(x.state)) continue;
    const mine = k === id || (dev ? hass.entities?.[k]?.device_id === dev : k.slice(k.indexOf(".") + 1).startsWith(base));
    if (!mine) continue;
    const t = at(x);
    if (t > last) last = t;
  }
  if (!last) return null;
  return now.getTime() - last > hours * 3_600_000 ? last : null;
}

export function holidayToday(hass: HassLike, plan: string): string | null {
  const h = live(hass, plan)?.attributes["holiday_today"];
  if (typeof h !== "string" || !h.trim()) return null;
  return h.replace(/^\d{4}-\d{2}-\d{2}\s*/, "").trim() || "Holiday";
}
