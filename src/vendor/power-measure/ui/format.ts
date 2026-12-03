
import { parseValue, type UnitInfo } from "../math/units";

export function zoneOffsetMs(utcMs: number, timeZone?: string): number {
  const parts = partsInZone(utcMs, timeZone);
  const asUtc = Date.UTC(
    parts.year,
    parts.month - 1,
    parts.day,
    parts.hour,
    parts.minute,
    parts.second,
  );
  return asUtc - Math.floor(utcMs / 1000) * 1000;
}

interface ZonedParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
}

const formatterCache = new Map<string, Intl.DateTimeFormat>();
function partsInZone(utcMs: number, timeZone?: string): ZonedParts {
  const key = timeZone ?? "";
  let fmt = formatterCache.get(key);
  if (!fmt) {
    fmt = new Intl.DateTimeFormat("en-US", {
      ...(timeZone ? { timeZone } : {}),
      hourCycle: "h23",
      year: "numeric",
      month: "numeric",
      day: "numeric",
      hour: "numeric",
      minute: "numeric",
      second: "numeric",
    });
    formatterCache.set(key, fmt);
  }
  const map: Record<string, number> = {};
  for (const p of fmt.formatToParts(new Date(utcMs))) {
    if (p.type !== "literal") map[p.type] = Number(p.value);
  }
  return {
    year: map.year!,
    month: map.month!,
    day: map.day!,
    hour: map.hour === 24 ? 0 : map.hour!,
    minute: map.minute!,
    second: map.second!,
  };
}

const pad = (n: number, w = 2): string => String(n).padStart(w, "0");

export function utcMsToLocalInput(utcMs: number, timeZone?: string): string {
  const p = partsInZone(utcMs, timeZone);
  return `${pad(p.year, 4)}-${pad(p.month)}-${pad(p.day)}T${pad(p.hour)}:${pad(p.minute)}:${pad(p.second)}`;
}

const LOCAL_INPUT = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/;

export function localInputToUtcMs(value: string, timeZone?: string): number | null {
  const m = LOCAL_INPUT.exec(value.trim());
  if (!m) return null;
  const [, y, mo, d, h, mi, s] = m;
  const guess = Date.UTC(Number(y), Number(mo) - 1, Number(d), Number(h), Number(mi), Number(s ?? 0));
  if (!Number.isFinite(guess)) return null;
  const DAY = 86_400_000;
  const offsets = new Set([zoneOffsetMs(guess - DAY, timeZone), zoneOffsetMs(guess + DAY, timeZone)]);
  const valid: number[] = [];
  const all: number[] = [];
  for (const offset of offsets) {
    const candidate = guess - offset;
    all.push(candidate);
    if (zoneOffsetMs(candidate, timeZone) === offset) valid.push(candidate);
  }
  return valid.length > 0 ? Math.min(...valid) : Math.max(...all);
}

export function formatHour(utcMs: number, timeZone?: string, locale?: string): string {
  return new Intl.DateTimeFormat(locale, { ...(timeZone ? { timeZone } : {}), hour: "numeric" }).format(new Date(utcMs));
}

export function formatClock(utcMs: number, timeZone?: string, locale?: string): string {
  return new Intl.DateTimeFormat(locale, {
    ...(timeZone ? { timeZone } : {}),
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(utcMs));
}

export function formatClockWithSeconds(utcMs: number, timeZone?: string, locale?: string): string {
  return new Intl.DateTimeFormat(locale, {
    ...(timeZone ? { timeZone } : {}),
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
  }).format(new Date(utcMs));
}

export function formatDateTime(utcMs: number, timeZone?: string, locale?: string): string {
  return new Intl.DateTimeFormat(locale, {
    ...(timeZone ? { timeZone } : {}),
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(utcMs));
}

export function sameDay(aMs: number, bMs: number, timeZone?: string): boolean {
  const a = partsInZone(aMs, timeZone);
  const b = partsInZone(bMs, timeZone);
  return a.year === b.year && a.month === b.month && a.day === b.day;
}

export function formatRangeLabel(
  startMs: number,
  endMs: number,
  timeZone?: string,
  locale?: string,
): string {
  const fmt = sameDay(startMs, endMs, timeZone) ? formatClock : formatDateTime;
  return `${fmt(startMs, timeZone, locale)} \u2192 ${fmt(endMs, timeZone, locale)}`;
}

export function formatRangeShort(startMs: number, endMs: number, timeZone?: string, locale?: string): string {
  const fmt = new Intl.DateTimeFormat(locale, { ...(timeZone ? { timeZone } : {}), hour: "numeric", minute: "2-digit" });
  const period = (parts: Intl.DateTimeFormatPart[]): string | undefined => parts.find((p) => p.type === "dayPeriod")?.value;
  const a = fmt.formatToParts(new Date(startMs));
  const b = fmt.formatToParts(new Date(endMs));
  const pa = period(a);
  if (pa !== undefined && pa === period(b)) {
    const bare = a.filter((p) => p.type !== "dayPeriod").map((p) => p.value).join("").trim();
    return `${bare}-${fmt.format(new Date(endMs))}`;
  }
  return `${fmt.format(new Date(startMs))}-${fmt.format(new Date(endMs))}`;
}

export function formatDuration(totalSeconds: number): string {
  const s = Math.round(totalSeconds);
  if (s < 60) return `${s} s`;
  const minutes = Math.round(s / 60);
  if (s < 3600) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours < 24) return mins === 0 ? `${hours} h` : `${hours} h ${pad(mins)} min`;
  const days = Math.floor(hours / 24);
  const remH = hours % 24;
  return remH === 0 ? `${days} d` : `${days} d ${remH} h`;
}

export function formatQty(value: number, unit: string, locale?: string): string {
  const abs = Math.abs(value);
  const digits = abs >= 100 ? 1 : abs >= 1 ? 2 : abs >= 0.01 ? 3 : 4;
  const n = new Intl.NumberFormat(locale, { maximumFractionDigits: digits, minimumFractionDigits: Math.min(digits, 2) }).format(value);
  return unit === "" ? n : `${n} ${unit}`;
}

export function formatQtyBrief(value: number, locale?: string): string {
  const abs = Math.abs(value);
  const digits = abs >= 100 ? 0 : abs >= 10 ? 1 : abs >= 1 ? 2 : abs >= 0.01 ? 3 : 4;
  return new Intl.NumberFormat(locale, { maximumFractionDigits: digits, minimumFractionDigits: 0 }).format(value);
}

export function formatKwh(kwh: number, locale?: string): string {
  return formatQty(kwh, "kWh", locale);
}

export function formatValue(value: number, unit: string, locale?: string): string {
  const abs = Math.abs(value);
  const digits = abs >= 1000 ? 0 : abs >= 10 ? 1 : abs >= 1 ? 2 : 3;
  const n = new Intl.NumberFormat(locale, { maximumFractionDigits: digits, minimumFractionDigits: 0 }).format(value);
  return unit === "" ? n : `${n} ${unit}`;
}

export function formatAverage(info: UnitInfo, average: number, locale?: string): string {
  if (info.isEnergy) return formatAveragePower(average, locale);
  if (info.kind === "counter") return formatValue(average, `${info.qtyUnit ?? ""}/h`, locale);
  return formatValue(average, info.unit, locale);
}

export function averageLabel(info: UnitInfo): string {
  if (info.kind === "level") return "Average";
  if (info.isEnergy) return "Average power";
  return info.kind === "rate" ? "Average flow" : "Average per hour";
}

export function formatAveragePower(value: number, locale?: string): string {
  if (Math.abs(value) >= 1000) {
    return `${new Intl.NumberFormat(locale, { maximumFractionDigits: 2, minimumFractionDigits: 2 }).format(value / 1000)} kW`;
  }
  return `${new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(value)} W`;
}

export function formatStateValue(state: string, precision: number | undefined, locale?: string): string {
  const n = parseValue(state, 1);
  if (n === null) return state;
  const opts: Intl.NumberFormatOptions =
    precision === undefined
      ? { maximumFractionDigits: 1 }
      : { minimumFractionDigits: precision, maximumFractionDigits: precision };
  return new Intl.NumberFormat(locale, opts).format(n);
}

export function formatRate(rate: number, currency: string, locale?: string): string {
  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 4,
    }).format(rate);
  } catch {
    return `${rate} ${currency}`;
  }
}

export function formatCost(amount: number, currency: string, locale?: string): string {
  const abs = Math.abs(amount);
  const digits = abs < 0.1 ? 3 : 2;
  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: digits,
    }).format(amount);
  } catch {
    return `${amount.toFixed(digits)} ${currency}`;
  }
}
