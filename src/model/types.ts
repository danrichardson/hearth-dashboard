
export interface HassEntity {
  entity_id: string;
  state: string;
  attributes: Record<string, unknown>;
  last_changed: string;
  last_updated: string;
}

export interface HassConnection {
  subscribeMessage<T>(callback: (msg: T) => void, msg: Record<string, unknown>): Promise<() => Promise<void> | void>;
}

export interface HassLike {
  states: Record<string, HassEntity | undefined>;
  themes?: { darkMode?: boolean };
  dockedSidebar?: "docked" | "auto" | "always_hidden";
  connection?: HassConnection;
  callWS?<T>(msg: Record<string, unknown>): Promise<T>;
  callService?(domain: string, service: string, data?: Record<string, unknown>): Promise<unknown>;
  entities?: Record<string, { device_id?: string | null; platform?: string; area_id?: string | null; hidden?: boolean; entity_category?: string | null; name?: string | null } | undefined>;
  devices?: Record<string, { area_id?: string | null; name?: string | null; name_by_user?: string | null; identifiers?: Array<[string, string]>; config_entries?: string[] } | undefined>;
  areas?: Record<string, { area_id: string; name: string; floor_id?: string | null; temperature_entity_id?: string | null; humidity_entity_id?: string | null } | undefined>;
  floors?: Record<string, { floor_id: string; name: string; level?: number | null } | undefined>;
  config?: { currency?: string; unit_system?: { temperature?: string } };
  locale?: { language?: string; time_format?: string };
  services?: Record<string, Record<string, unknown> | undefined>;
  fetchWithAuth?(path: string, init?: RequestInit): Promise<Response>;
  user?: { is_admin?: boolean; name?: string };
}

export type Tone = "grid" | "solar" | "battery" | "heat" | "cool" | "music" | "paused" | "idle" | "trouble";

export type TileKey = "energy" | "climate" | "music" | "house";

export interface TileView {
  key: TileKey;
  name: string;
  tone: Tone;
  head: string;
  sub: string;
  entity: string;
  meter?: number | null;
  setpoint?: number;
  playing?: boolean;
  loaded?: boolean;
  cover?: string | null;
  lock?: "locked" | "unlocked" | "unknown";
  lockEntity?: string;
  locks?: number;
}

export interface Favorite {
  name: string;
  loaded: boolean;
}

export interface ForecastDay {
  day: string;
  hi: string;
  lo: string;
  cond: string;
  sky: string;
}

export interface RestView {
  clock: string;
  date: string;
  playIn: string;
  player: string;
  favorites: Favorite[];
  loadedTone: Tone;
  temp: string;
  cond: string;
  sky: string;
  glyph: string | null;
  feels: string;
  weather: string;
}
