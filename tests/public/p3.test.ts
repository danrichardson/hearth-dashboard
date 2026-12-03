import { describe, expect, it } from "vitest";
import { dayRuns, runDays, setpointSteps } from "../../src/model/climate";
import { openSince, weekStrips, type HRow } from "../../src/model/history";

const H = 3_600_000;
const now = new Date(2026, 11, 1, 1, 20);
const mid = new Date(2026, 11, 1).getTime();
const y0 = mid - 24 * H;
const s = (t: number) => t / 1000;
const row = (t: number, act: string, set: number | null, st = "heat"): HRow => ({ s: st, a: { hvac_action: act, ...(set === null ? {} : { temperature: set }) }, lu: s(t) });

describe("setpointSteps", () => {
  it("draws stairs: a point where each value starts and one where it ends", () => {
    const rows = [row(y0 - H, "idle", 54), row(y0 + 7 * H, "heating", 66), row(y0 + 8 * H, "idle", 66), row(y0 + 9 * H, "idle", 62)];
    expect(setpointSteps(rows, y0, y0 + 12 * H)).toEqual([
      { t: y0, v: 54 },
      { t: y0 + 7 * H, v: 54 },
      { t: y0 + 7 * H, v: 66 },
      { t: y0 + 9 * H, v: 66 },
      { t: y0 + 9 * H, v: 62 },
      { t: y0 + 12 * H, v: 62 },
    ]);
  });
  it("breaks where the thermostat is off or has no setpoint, and skips rows without attributes", () => {
    const rows: HRow[] = [row(y0, "idle", 54), { s: "heat", lu: s(y0 + H) }, row(y0 + 2 * H, "idle", null, "off"), row(y0 + 3 * H, "idle", 62)];
    expect(setpointSteps(rows, y0, y0 + 4 * H)).toEqual([{ t: y0, v: 54 }, { t: y0 + 2 * H, v: 54 }, null, { t: y0 + 3 * H, v: 62 }, { t: y0 + 4 * H, v: 62 }]);
  });
  it("is empty with no history", () => {
    expect(setpointSteps(null, y0, y0 + H)).toEqual([]);
  });
});

describe("runDays", () => {
  it("adds up the hours run on each day, oldest first, today last and named so", () => {
    const rows = [row(y0 - 24 * H, "idle", 54), row(y0 - 18 * H, "heating", 66), row(y0 - 17 * H, "idle", 66), row(y0 + 6 * H, "heating", 66), row(y0 + 8.5 * H, "idle", 62)];
    const d = runDays(rows, now, 2);
    expect(d.map((x) => [x.today, x.value])).toEqual([
      [false, "1.0"],
      [false, "2.5"],
      [true, "0.0"],
    ]);
    expect(d[2]!.label).toBe("Today");
    expect(d[1]!.day).toBe(y0);
  });
  it("says nothing before the history comes", () => {
    expect(runDays(null, now, 1).map((x) => [x.cost, x.value])).toEqual([
      [null, "-"],
      [null, "-"],
    ]);
  });
});

describe("dayRuns", () => {
  it("keeps the setpoint the day starts with and each change that held 10 minutes", () => {
    const rows = [
      row(y0 - H, "idle", 54),
      row(y0 + 7 * H, "idle", 66),
      row(y0 + 9 * H, "idle", 62),
      row(y0 + 16.4 * H, "idle", 65.5),
      row(y0 + 16.41 * H, "heating", 66.5),
      row(y0 + 16.42 * H, "heating", 67),
      row(y0 + 17 * H, "idle", 67),
      row(y0 + 21 * H, "idle", 54),
    ];
    const r = dayRuns(rows, y0, mid);
    expect(r.sets.map((p) => p.v)).toEqual([54, 66, 62, 67, 54]);
    expect(r.runs.map((x) => [(x.from - y0) / H, ((x.to ?? 0) - y0) / H])).toEqual([[16.41, 17]]);
  });

  it("where the days before today and today meet at midnight, the day starts with what holds after", () => {
    const rows = [row(y0 - H, "idle", 54), row(mid - H, "idle", 54), row(mid, "idle", 68), row(mid + 2 * H, "idle", 62)];
    expect(dayRuns(rows, mid, mid + 3 * H).sets.map((p) => p.v)).toEqual([68, 62]);
  });
});

describe("a door's week (4B)", () => {
  const d0 = new Date(2026, 11, 1).getTime();
  const at = (h: number) => s(d0 + h * H);
  const nowD = new Date(2026, 11, 1, 12);
  it("a strip a day, oldest first, where it was open as fractions of the day; today to now", () => {
    const rows: HRow[] = [{ s: "off", lu: s(d0 - 48 * H) }, { s: "on", lu: s(d0 - 18 * H) }, { s: "off", lu: s(d0 - 12 * H) }, { s: "on", lu: at(6) }];
    const w = weekStrips(rows, nowD, 1);
    expect(w.map((x) => [x.today, x.on])).toEqual([
      [false, [[0.25, 0.5]]],
      [true, [[0.25, 0.5]]],
    ]);
  });
  it("open: since when, or before the history (null); closed: when it last opened", () => {
    const from = d0 - 6 * 24 * H;
    expect(openSince([{ s: "on", lu: s(from - H) }], from, nowD.getTime())).toEqual({ open: true, since: null, last: null });
    expect(openSince([{ s: "off", lu: s(from) }, { s: "on", lu: at(6) }], from, nowD.getTime())).toEqual({ open: true, since: d0 + 6 * H, last: d0 + 6 * H });
    expect(openSince([{ s: "off", lu: s(from) }, { s: "on", lu: at(6) }, { s: "off", lu: at(7) }], from, nowD.getTime())).toEqual({ open: false, since: null, last: d0 + 6 * H });
    expect(openSince([{ s: "off", lu: s(from) }], from, nowD.getTime())).toEqual({ open: false, since: null, last: null });
    const blip: HRow[] = [{ s: "on", lu: s(from - H) }, { s: "unavailable", lu: at(-30) }, { s: "on", lu: at(-30) + 2 }];
    expect(openSince(blip, from, nowD.getTime())).toEqual({ open: true, since: null, last: null });
    expect(weekStrips(blip, nowD, 1)[0]!.on).toEqual([[0, 1]]);
  });
});
