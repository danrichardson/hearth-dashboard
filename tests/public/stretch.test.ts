import { describe, expect, it } from "vitest";
import { stretchStats, valueAt } from "../../src/model/climate";

const H = 3_600_000;
const pts = [{ t: 0, v: 64 }, { t: 2 * H, v: 68 }, null, { t: 3 * H, v: 66 }];

describe("a held stretch's average, low and high", () => {
  it("weighs each reading by how long it held", () => {
    const s = stretchStats(pts, [{ startMs: 1 * H, endMs: 4 * H }])!;
    expect(s.avg).toBeCloseTo(66);
    expect([s.lo, s.hi]).toEqual([64, 68]);
  });
  it("takes the stretch either way round, and several stretches as one", () => {
    const s = stretchStats(pts, [{ startMs: 1 * H, endMs: 0 }, { startMs: 3 * H, endMs: 4 * H }])!;
    expect(s.avg).toBeCloseTo(65);
    expect([s.lo, s.hi]).toEqual([64, 66]);
  });
  it("is nothing before the first reading", () => {
    expect(stretchStats([{ t: 5 * H, v: 60 }], [{ startMs: 0, endMs: H }])).toBeNull();
  });
  it("reads the value holding at a time", () => {
    expect(valueAt(pts, 2.5 * H)).toBe(68);
    expect(valueAt(pts, -1)).toBeNull();
  });
});
