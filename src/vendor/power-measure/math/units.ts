
export const MS_PER_HOUR = 3_600_000;
export const WATT_MS_PER_KWH = 3_600_000_000;

export type Kind = "rate" | "level" | "counter";

export interface UnitInfo {
  kind: Kind;
  unit: string;
  factor: number;
  qtyUnit: string | null;
  unitMsPerQty: number | null;
  isEnergy: boolean;
  qtyLabel: string;
}

export function normalizeUnit(unit: string | null | undefined): string {
  if (unit == null) return "";
  return unit.trim().split(String.fromCharCode(179)).join("3");
}

const WATT_FACTORS: Record<string, number> = {
  W: 1,
  kW: 1000,
  MW: 1_000_000,
};

export function unitFactor(unit: string | null | undefined): number | null {
  if (unit == null) return null;
  const factor = WATT_FACTORS[unit.trim()];
  return factor === undefined ? null : factor;
}

export function isSupportedPowerUnit(unit: string | null | undefined): boolean {
  return unitFactor(unit) !== null;
}

const TIME_MS: Record<string, number> = { s: 1000, min: 60_000, h: 3_600_000, d: 86_400_000 };
const AUTO_FLOW_QTY = new Set(["L", "mL", "m3", "ft3", "gal", "kg", "g"]);
const MASS = new Set(["kg", "g"]);

function parseFlow(raw: string, auto: boolean): { qty: string; ms: number } | null {
  const trimmed = raw.trim();
  const slash = trimmed.lastIndexOf("/");
  if (slash <= 0) return null;
  const numerator = trimmed.slice(0, slash).trim();
  const denominator = trimmed.slice(slash + 1).trim();
  const ms = TIME_MS[denominator];
  if (ms === undefined || numerator === "") return null;
  if (auto && !AUTO_FLOW_QTY.has(normalizeUnit(numerator))) return null;
  return { qty: numerator, ms };
}

const ENERGY_COUNTER_FACTORS: Record<string, number> = { Wh: 0.001, kWh: 1, MWh: 1000 };

export interface ClassifyInput {
  unit?: string | null;
  stateClass?: string | null;
  kind?: string | null;
}

function asRate(rawUnit: string, auto: boolean): UnitInfo | null {
  const w = unitFactor(rawUnit);
  if (w !== null) {
    return { kind: "rate", unit: "W", factor: w, qtyUnit: "kWh", unitMsPerQty: WATT_MS_PER_KWH, isEnergy: true, qtyLabel: "Energy" };
  }
  const flow = parseFlow(rawUnit, auto);
  if (!flow) return null;
  const q = normalizeUnit(flow.qty);
  return {
    kind: "rate",
    unit: rawUnit.trim(),
    factor: 1,
    qtyUnit: flow.qty,
    unitMsPerQty: flow.ms,
    isEnergy: false,
    qtyLabel: MASS.has(q) ? "Mass" : AUTO_FLOW_QTY.has(q) ? "Volume" : "Total",
  };
}

function asCounter(rawUnit: string): UnitInfo {
  const unit = rawUnit.trim();
  const energy = ENERGY_COUNTER_FACTORS[unit];
  if (energy !== undefined) {
    return { kind: "counter", unit: "kWh", factor: energy, qtyUnit: "kWh", unitMsPerQty: null, isEnergy: true, qtyLabel: "Energy" };
  }
  return { kind: "counter", unit, factor: 1, qtyUnit: unit, unitMsPerQty: null, isEnergy: false, qtyLabel: "Increase" };
}

function asLevel(rawUnit: string): UnitInfo {
  return { kind: "level", unit: rawUnit.trim(), factor: 1, qtyUnit: null, unitMsPerQty: null, isEnergy: false, qtyLabel: "" };
}

export function classifySeries(input: ClassifyInput): UnitInfo | null {
  const rawUnit = input.unit ?? "";
  const kind = input.kind === "rate" || input.kind === "level" || input.kind === "counter" ? input.kind : null;
  if (kind === "level") return asLevel(rawUnit);
  if (kind === "counter") return asCounter(rawUnit);
  if (kind === "rate") return asRate(rawUnit, false);
  if (input.stateClass === "total" || input.stateClass === "total_increasing") return asCounter(rawUnit);
  return asRate(rawUnit, true) ?? asLevel(rawUnit);
}

export function resetsOnDecrease(stateClass: string | null | undefined, hasLastReset: boolean): boolean {
  if (stateClass === "total") return hasLastReset;
  return true;
}
const DECIMAL = /^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/;

export function parseValue(raw: unknown, factor: number): number | null {
  let n: number;
  if (typeof raw === "number") {
    n = raw;
  } else if (typeof raw === "string") {
    const trimmed = raw.trim();
    if (!DECIMAL.test(trimmed)) return null;
    n = Number(trimmed);
  } else {
    return null;
  }
  if (!Number.isFinite(n)) return null;
  const converted = n * factor;
  return Number.isFinite(converted) ? converted : null;
}

export function wattsMsToKwh(value: number, ms: number): number {
  return (value * ms) / WATT_MS_PER_KWH;
}

export const POWER_INFO: UnitInfo = classifySeries({ unit: "W" }) as UnitInfo;
