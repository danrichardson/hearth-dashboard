
export interface HRow {
  s: string;
  a?: Record<string, unknown>;
  lc?: number;
  lu?: number;
}

export interface Span {
  from: number;
  to: number | null;
}

const DEAD = new Set(["unavailable", "unknown", ""]);

export const isOn = (r: HRow): boolean => r.s === "on";

export function isRunning(r: HRow, last?: HRow): boolean {
  const act = r.a?.["hvac_action"] ?? last?.a?.["hvac_action"];
  if (typeof act === "string") return act === "heating" || act === "cooling";
  return !DEAD.has(r.s) && r.s !== "off";
}

export function spans(rows: HRow[] | undefined, from: number, to: number, active: (r: HRow, last?: HRow) => boolean): Span[] {
  const out: Span[] = [];
  let cur: Span | null = null;
  let last: HRow | undefined;
  for (const r of rows ?? []) {
    const t = Math.max(from, (r.lu ?? r.lc ?? 0) * 1000);
    if (t > to) break;
    const on = active(r, last);
    if (r.a) last = r;
    if (on && !cur) cur = { from: t, to: null };
    else if (!on && cur) {
      cur.to = t;
      if (cur.to > cur.from) out.push(cur);
      cur = null;
    }
  }
  if (cur) out.push(cur);
  return out;
}

export function total(s: Span[], now: number): number {
  return s.reduce((t, x) => t + Math.max(0, (x.to ?? now) - x.from), 0);
}

export function duration(ms: number): string {
  const min = Math.max(1, Math.round(ms / 60000));
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m ? `${h} h ${m} min` : `${h} h`;
}

export interface DayStrip {
  day: number;
  today: boolean;
  on: Array<[number, number]>;
}

const known = (rows: HRow[] | null | undefined): HRow[] => (rows ?? []).filter((r) => !DEAD.has(r.s));

export function weekStrips(rowsIn: HRow[] | null | undefined, now: Date, back = 6): DayStrip[] {
  const rows = known(rowsIn);
  const T = now.getTime();
  const out: DayStrip[] = [];
  for (let k = back; k >= 0; k--) {
    const a = new Date(now);
    a.setHours(0, 0, 0, 0);
    a.setDate(a.getDate() - k);
    const b = new Date(a);
    b.setDate(b.getDate() + 1);
    const from = a.getTime();
    const len = b.getTime() - from;
    const to = Math.min(T, b.getTime());
    const on = spans(rows, from, to, isOn).map((s): [number, number] => [(s.from - from) / len, ((s.to ?? to) - from) / len]);
    out.push({ day: from, today: k === 0, on });
  }
  return out;
}

export function openSince(rows: HRow[] | null | undefined, from: number, now: number): { open: boolean; since: number | null; last: number | null } {
  const s = spans(known(rows), from, now, isOn);
  const end = s[s.length - 1];
  const open = !!end && end.to === null;
  const begun = (x: Span) => (x.from <= from ? null : x.from);
  if (open) return { open, since: begun(end!), last: begun(end!) };
  return { open, since: null, last: end ? begun(end) : null };
}
