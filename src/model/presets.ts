import type { ColorToken } from "./config";
import type { HearthYaml } from "./input";
import { HOUSES, HOUSE_NAMES } from "./houses";

export const COLORS: Record<ColorToken, string> = {
  grid: "#1f4a8a",
  solar: "#c98500",
  battery: "#1f6b4f",
  heat: "#7a2e1f",
  cool: "#2a6f9a",
  music: "#5a2f5f",
  trouble: "#c2362b",
  idle: "#1c1f24",
};

export const SKY_COLORS: Record<string, string> = {
  sunny: "#e3a21a",
  "clear-night": "#3b3f95",
  partlycloudy: "#b59869",
  cloudy: "#7c8796",
  fog: "#aab1b9",
  rainy: "#3f7cc0",
  pouring: "#2650a8",
  snowy: "#d6e8f6",
  "snowy-rainy": "#9dbdd8",
  hail: "#8fb0c8",
  lightning: "#6a55b0",
  "lightning-rainy": "#6a55b0",
  windy: "#4f9e92",
  "windy-variant": "#4f9e92",
  exceptional: "#6a55b0",
};

export const DEFAULTS = {
  type: "custom:hearth-card",
  theme: "auto" as "auto" | "dark" | "light",
  wall: false,
  colors: COLORS,
  sky_colors: SKY_COLORS,
  unlock: true,
  rest_after: 60,
  paused_hours: 6,
  silent_hours: 12,
  rail_min_stage: 540,
  height: "",
  waits: { lock: 20, light: 6, media_player: 10 },
  hold: 0.5,
  backgrounds: "media-source://media_source/local/hearth",
  bg: true,
  bg_minutes: 15,
};

export const PRESETS: Record<string, HearthYaml> = { ...HOUSES, none: {} };

export const PRESET_NAMES: Record<string, string> = { none: "Nothing: only what is set here", ...HOUSE_NAMES };

export const DEFAULT_PRESET = "none";
