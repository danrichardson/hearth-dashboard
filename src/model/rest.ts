import type { HearthConfig } from "./config";
import type { ForecastDay, HassLike, RestView, TileView } from "./types";
import { attrNum, deg, hour12, list, live, use24 } from "./read";
import { favoriteOn, favoritesFor, sonosOf } from "./music";
import type { FavItem } from "./favs";

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

const COND: Record<string, string> = {
  "clear-night": "Clear",
  cloudy: "Cloudy",
  exceptional: "Severe",
  fog: "Fog",
  hail: "Hail",
  lightning: "Storms",
  "lightning-rainy": "Storms",
  partlycloudy: "Partly cloudy",
  pouring: "Heavy rain",
  rainy: "Rain",
  snowy: "Snow",
  "snowy-rainy": "Sleet",
  sunny: "Sunny",
  windy: "Windy",
  "windy-variant": "Windy",
};

const GLYPH: Record<string, string> = {
  sunny: "sun",
  "clear-night": "moon",
  partlycloudy: "part",
  cloudy: "cloud",
  fog: "fog",
  rainy: "rain",
  pouring: "pour",
  snowy: "snow",
  "snowy-rainy": "sleet",
  hail: "hail",
  lightning: "bolt",
  "lightning-rainy": "boltrain",
  windy: "wind",
  "windy-variant": "windcloud",
  exceptional: "alert",
};

export function skyOf(c: unknown, night = false): string | null {
  if (typeof c !== "string") return null;
  if (c === "partlycloudy" && night) return "partnight";
  return GLYPH[c] ?? null;
}

export function condition(c: unknown): string {
  return typeof c === "string" ? (COND[c] ?? c.charAt(0).toUpperCase() + c.slice(1)) : "";
}

export function restClock(d: Date, h24 = false): string {
  const h = h24 ? String(d.getHours()).padStart(2, "0") : String(((d.getHours() + 11) % 12) + 1);
  return `${h}:${String(d.getMinutes()).padStart(2, "0")}`;
}

export function restDate(d: Date): string {
  return `${DAYS[d.getDay()]}, ${MONTHS[d.getMonth()]} ${d.getDate()}`;
}

export function restView(hass: HassLike, cfg: HearthConfig, now: Date, music: TileView | undefined, basic?: FavItem[], at?: { lead: string; rooms: string[] }): RestView {
  const lead = at?.lead ?? cfg.play_room;
  const player = live(hass, lead);
  const roomName = at ? list(at.rooms) : (cfg.entities.players.find((p) => p.entity === cfg.play_room)?.name ?? "");
  const musicHere = !!music && music.entity === lead && music.tone !== "idle";
  const favorites =
    lead && !sonosOf(hass, cfg, lead)
      ? (basic ?? []).slice(0, 6).map((f) => ({ name: f.name, loaded: false }))
      : favoritesFor(hass, cfg, lead)
          .slice(0, 6)
          .map((name) => ({ name, loaded: musicHere && favoriteOn(player, name) }));
  const w = live(hass, cfg.entities.weather);
  const t = attrNum(w, "temperature");
  const feels = attrNum(w, "apparent_temperature");
  const night = live(hass, cfg.entities.sun)?.state === "below_horizon";
  return {
    clock: restClock(now, use24(hass)),
    date: restDate(now),
    playIn: roomName ? `Play in ${roomName}` : "Play",
    player: lead,
    favorites,
    loadedTone: music?.tone ?? "idle",
    temp: t !== null ? deg(t) : "",
    cond: w ? condition(w.state) : "No data",
    sky: w ? w.state : "",
    glyph: w ? skyOf(w.state, night) : null,
    feels: feels !== null ? `Feels like ${deg(feels)}` : "",
    weather: cfg.entities.weather,
  };
}

interface RawForecast {
  datetime?: string;
  temperature?: number;
  templow?: number;
  condition?: string;
  is_daytime?: boolean;
  precipitation_probability?: number;
  precipitation?: number;
  wind_speed?: number;
  humidity?: number;
}

export interface HourCell {
  time: string;
  temp: string;
  sky: string;
  cond: string;
  glyph: string | null;
  rain: string;
}

export interface DayDetail {
  hours: HourCell[];
  facts: string[];
}

const num = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) ? v : null);

export function dayDetail(
  hourly: unknown,
  raw: unknown,
  type: ForecastType,
  index: number,
  now: Date,
  h24 = false,
  units: { wind?: string; rain?: string } = {},
): DayDetail | null {
  const days = (type === "daily" ? (Array.isArray(raw) ? (raw as RawForecast[]) : []) : foldDays(raw)).filter((f) => typeof f.datetime === "string");
  const d = days[index];
  if (!d) return null;
  const date = new Date(d.datetime!).toDateString();
  const all = (Array.isArray(hourly) ? (hourly as RawForecast[]) : []).filter(
    (f) => typeof f.datetime === "string" && new Date(f.datetime).toDateString() === date && Date.parse(f.datetime) > now.getTime() - 1800_000,
  );
  const step = Math.ceil(all.length / 8) || 1;
  const hours = all
    .filter((_, i) => i % step === 0)
    .map((f) => {
      const t = new Date(f.datetime!);
      const h = t.getHours();
      const night = typeof f.is_daytime === "boolean" ? !f.is_daytime : h < 6 || h >= 18;
      const pp = num(f.precipitation_probability);
      return {
        time: hour12(h, 0, h24),
        temp: num(f.temperature) !== null ? deg(f.temperature!) : "",
        sky: f.condition ?? "",
        cond: condition(f.condition),
        glyph: skyOf(f.condition, night),
        rain: pp !== null && pp >= 20 ? `${Math.round(pp)}%` : "",
      };
    });
  const facts: string[] = [];
  if (type === "daily") {
    const pp = num(d.precipitation_probability);
    const amt = num(d.precipitation);
    const wind = num(d.wind_speed);
    const hum = num(d.humidity);
    if (pp !== null) facts.push(pp > 0 ? `Rain ${Math.round(pp)}%${amt ? `, ${amt} ${units.rain ?? ""}`.trimEnd() : ""}` : "No rain");
    if (wind !== null) facts.push(`Wind ${Math.round(wind)}${units.wind ? ` ${units.wind}` : ""}`);
    if (hum !== null) facts.push(`Humidity ${Math.round(hum)}%`);
  }
  return hours.length || facts.length ? { hours, facts } : null;
}

export type ForecastType = "daily" | "twice_daily" | "hourly";
export function forecastType(features: unknown): ForecastType {
  if (typeof features !== "number" || features & 1) return "daily";
  return features & 4 ? "twice_daily" : features & 2 ? "hourly" : "daily";
}

const SIGNIFICANT = ["exceptional", "lightning-rainy", "lightning", "hail", "snowy-rainy", "snowy", "pouring", "rainy", "fog", "windy-variant", "windy", "cloudy", "partlycloudy", "sunny", "clear-night"];

export function foldDays(raw: unknown): RawForecast[] {
  const arr = (Array.isArray(raw) ? (raw as RawForecast[]) : []).filter((f) => typeof f.datetime === "string" && Number.isFinite(Date.parse(f.datetime)));
  const days = new Map<string, RawForecast[]>();
  for (const f of arr) {
    const k = new Date(f.datetime!).toDateString();
    days.set(k, [...(days.get(k) ?? []), f]);
  }
  return [...days.values()].map((parts) => {
    const temps = parts.flatMap((p) => [p.temperature, p.templow]).filter((t): t is number => typeof t === "number" && Number.isFinite(t));
    const day = parts.filter((p) => p.is_daytime !== false);
    const night = parts.filter((p) => p.is_daytime === false);
    const skies = (day.length ? day : parts).map((p) => (p.condition === "clear-night" ? "sunny" : p.condition)).filter((c): c is string => typeof c === "string");
    const sky = [...skies].sort((a, b) => (SIGNIFICANT.indexOf(a) + 99) % 99 - ((SIGNIFICANT.indexOf(b) + 99) % 99))[0];
    const twice = parts.every((p) => typeof p.is_daytime === "boolean") && parts.length <= 2;
    const out: RawForecast = { datetime: parts[0]!.datetime! };
    if (temps.length && day.length) out.temperature = Math.max(...temps);
    if (temps.length && (!twice || night.length)) out.templow = Math.min(...temps);
    if (sky) out.condition = sky;
    return out;
  });
}

export function forecastDays(raw: unknown, now: Date, type: ForecastType = "daily"): ForecastDay[] {
  const arr = type === "daily" ? (Array.isArray(raw) ? (raw as RawForecast[]) : []) : foldDays(raw);
  const today = now.toDateString();
  return arr
    .filter((f) => typeof f.datetime === "string")
    .slice(0, 5)
    .map((f) => {
      const d = new Date(f.datetime!);
      return {
        day: d.toDateString() === today ? "Today" : DAYS[d.getDay()]!.slice(0, 3),
        hi: typeof f.temperature === "number" ? deg(f.temperature) : "",
        lo: typeof f.templow === "number" ? deg(f.templow) : "",
        cond: condition(f.condition),
        sky: typeof f.condition === "string" ? f.condition : "",
      };
    });
}
