import type { ColorToken } from "../model/config";
import type { Tone } from "../model/types";

type RGB = [number, number, number];

function hexToRgb(hex: string): RGB {
  const h = hex.replace("#", "");
  return [0, 2, 4].map((i) => parseInt(h.substring(i, i + 2), 16) / 255) as RGB;
}

const toLin = (c: number) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
const toGam = (c: number) => (c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055);

function rgbToOklab([r, g, b]: RGB): RGB {
  const [R, G, B] = [toLin(r), toLin(g), toLin(b)];
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

function oklabToRgb([L, a, b]: RGB): RGB {
  const l = Math.pow(L + 0.3963377774 * a + 0.2158037573 * b, 3);
  const m = Math.pow(L - 0.1055613458 * a - 0.0638541728 * b, 3);
  const s = Math.pow(L - 0.0894841775 * a - 1.291485548 * b, 3);
  const R = 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
  const G = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
  const B = -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s;
  return [R, G, B].map((c) => Math.min(1, Math.max(0, toGam(c)))) as RGB;
}

function rgbToHex(rgb: RGB): string {
  return "#" + rgb.map((c) => Math.round(c * 255).toString(16).padStart(2, "0")).join("");
}

export function mix(a: string, p: number, b: string): string {
  const A = rgbToOklab(hexToRgb(a));
  const B = rgbToOklab(hexToRgb(b));
  return rgbToHex(oklabToRgb([0, 1, 2].map((i) => A[i]! * p + B[i]! * (1 - p)) as RGB));
}

export function atL(hex: string, L: number, k = 1): string {
  const A = rgbToOklab(hexToRgb(hex));
  return rgbToHex(oklabToRgb([L, A[1] * k, A[2] * k]));
}

export function flat(top: string, under: string): string {
  const m = /rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*(?:,\s*([\d.]+))?\s*\)/.exec(top);
  if (!m) return top;
  const a = m[4] === undefined ? 1 : Number(m[4]);
  const B = hexToRgb(under);
  return rgbToHex([1, 2, 3].map((i, k) => (Number(m[i]) / 255) * a + B[k]! * (1 - a)) as RGB);
}

export function skyDay(hex: string, cond: string, dark: boolean): { bg: string; ink: string } {
  const L = cond === "sunny" ? 0.52 : cond === "partlycloudy" ? 0.49 : 0.46;
  return dark ? { bg: atL(hex, L), ink: WHITE } : { bg: atL(hex, 0.9, 0.55), ink: atL(hex, 0.36, 0.8) };
}

export function luminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map(toLin) as RGB;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string): number {
  const [x, y] = [luminance(a), luminance(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

export function isLightFill(hex: string): boolean {
  return 1.05 / (luminance(hex) + 0.05) < 4.5;
}

export interface Skin {
  bg: string;
  ink: string;
  track: string;
  panel: string;
}

export interface Theme {
  dark: boolean;
  ground: string;
  stage: Skin;
  raise: string;
  tone: Record<Tone, Skin>;
}

const WHITE = "#ffffff";
const BLACK = "#000000";

export function theme(colors: Record<ColorToken, string>, dark: boolean): Theme {
  const fill = (t: Tone): string => (t === "paused" ? colors.music : colors[t]);
  const tone = {} as Record<Tone, Skin>;
  for (const t of ["grid", "solar", "battery", "heat", "cool", "music", "paused", "idle", "trouble"] as Tone[]) {
    if (dark) {
      const bg = t === "paused" ? mix(colors.music, 0.45, colors.idle) : fill(t);
      const light = isLightFill(bg);
      tone[t] = {
        bg,
        ink: light ? mix(bg, 0.18, BLACK) : WHITE,
        track: light ? "rgba(0,0,0,.18)" : "rgba(255,255,255,.2)",
        panel: "rgba(0,0,0,.2)",
      };
    } else {
      tone[t] = {
        bg: t === "paused" ? mix(colors.music, 0.1, WHITE) : mix(fill(t), 0.22, WHITE),
        ink: mix(fill(t), 0.45, BLACK),
        track: "rgba(0,0,0,.1)",
        panel: "rgba(255,255,255,.55)",
      };
    }
  }
  return {
    dark,
    ground: dark ? "#0d0f12" : "#eff1f4",
    stage: dark
      ? { bg: colors.idle, ink: "#f3f4f6", track: "rgba(255,255,255,.2)", panel: "rgba(0,0,0,.2)" }
      : { bg: mix(colors.idle, 0.22, WHITE), ink: mix(colors.idle, 0.45, BLACK), track: "rgba(0,0,0,.1)", panel: "rgba(255,255,255,.55)" },
    raise: dark ? "rgba(255,255,255,.07)" : "rgba(0,0,0,.06)",
    tone,
  };
}

export function skinVars(s: Skin): string {
  return `--bg:${s.bg};--ink:${s.ink};--track:${s.track};--panel:${s.panel}`;
}
