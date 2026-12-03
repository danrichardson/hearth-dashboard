
import type { TierEnergy } from "../math/tou";
import type { UnitInfo } from "../math/units";

export type DataSource = "raw" | "statistics_5minute" | "statistics_hour";

export type DataQuality = "complete" | "estimated" | "partial" | "unavailable";

export interface TimeRange {
  startMs: number; // inclusive
  endMs: number; // exclusive; startMs < endMs
}

export interface ValueState {
  timeMs: number;
  value: number | null; // null = unknown / unavailable / not numeric
}

export interface MeanBin {
  startMs: number;
  endMs: number;
  meanValue: number | null;
  minValue?: number | null;
  maxValue?: number | null;
  source: "statistics_5minute" | "statistics_hour";
}

export interface GapInterval {
  startMs: number;
  endMs: number;
}

export interface QuantityResult {
  range: TimeRange;
  info: UnitInfo;
  signedQty: number | null;
  consumptionQty: number | null;
  averageValue: number | null;
  minValue: number | null;
  maxValue: number | null;
  firstValue: number | null;
  lastValue: number | null;
  durationSeconds: number;
  coveredSeconds: number;
  coverageRatio: number;
  source: DataSource | null;
  quality: DataQuality;
  warnings: string[];
  calculatedFrom: number;
  filledSeconds: number;
  filledGaps: GapInterval[];
  unfilledSeconds: number;
  reliable: boolean;
  partialBins: boolean;
  gaps: GapInterval[];
  parts?: QuantityResult[];
  tiers?: TierEnergy[];
}
