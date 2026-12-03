
export const SLEEP_LENGTHS = [15, 30, 45, 60, 120] as const;
export const SLEEP_FIRST = 30;
export const SLEEP_ASK = 60_000;

export function sleepLeft(until: number | undefined, now: number): number | null {
  if (until === undefined) return null;
  const ms = until - now;
  return ms > 0 ? Math.ceil(ms / 60_000) : null;
}

export function sleepSays(min: number): string {
  return min <= 60 ? String(min) : `${Math.floor(min / 60)}:${String(min % 60).padStart(2, "0")}`;
}

export function lengthName(min: number): string {
  return min < 60 ? `${min} minutes` : min === 60 ? "1 hour" : min % 60 ? `${sleepSays(min)} hours` : `${min / 60} hours`;
}

export function parseSleep(resp: unknown, now: number): Record<string, number | null> {
  const left = (resp as { left?: unknown } | null | undefined)?.left;
  const out: Record<string, number | null> = {};
  if (!left || typeof left !== "object") return out;
  for (const [id, s] of Object.entries(left as Record<string, unknown>)) {
    if (s === null) out[id] = null;
    else if (typeof s === "number" && Number.isFinite(s)) out[id] = s > 0 ? now + s * 1000 : null;
  }
  return out;
}

export function keptSleep(raw: string | null, now: number): Record<string, number> {
  const out: Record<string, number> = {};
  try {
    const v = JSON.parse(raw ?? "null") as unknown;
    if (v && typeof v === "object") for (const [id, t] of Object.entries(v as Record<string, unknown>)) if (typeof t === "number" && t > now) out[id] = t;
  } catch {
  }
  return out;
}
