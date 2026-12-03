import type { Floor, HearthConfig, Named, NightLight } from "./config";
import type { HassLike } from "./types";
import { age, isOpen, live, silentSince } from "./read";

export interface Cell {
  kind: "door" | "window" | "lock" | "light";
  entity: string;
  name: string;
  active: boolean;
  quiet: boolean;
  known: boolean;
  age: string;
  state: string;
  silent?: number;
  dialog?: true;
}

export interface Spot {
  name: string;
  row: number;
  col: number;
  cells: Cell[];
}

export interface Level {
  floor: Floor;
  rows: number;
  spots: Spot[];
}

export interface HouseOpen {
  floors: Level[];
}

const FLOORS: Floor[] = ["upstairs", "main", "basement"];

function cells(hass: HassLike, cfg: HearthConfig, now: Date): Map<string, Cell> {
  const E = cfg.entities;
  const out = new Map<string, Cell>();
  const opener = (x: Named, kind: "door" | "window") => {
    const dialog = x.entity.startsWith("cover.") ? { dialog: true as const } : {};
    const quietSince = silentSince(hass, x.entity, now, cfg.silent_hours);
    if (quietSince !== null) {
      out.set(x.entity, { kind, entity: x.entity, name: x.name, active: false, quiet: false, known: false, age: "", state: "no report", silent: quietSince, ...dialog });
      return;
    }
    const e = live(hass, x.entity);
    const open = isOpen(e);
    const a = open && e ? age(e.last_changed, now) : "";
    const moving = e?.state === "opening" || e?.state === "closing" ? e.state : "";
    out.set(x.entity, { kind, entity: x.entity, name: x.name, active: open, quiet: false, known: !!e, age: a, state: !e ? "no data" : moving || (open ? `open for ${a}` : "closed"), ...dialog });
  };
  E.doors.forEach((d) => opener(d, "door"));
  E.windows.forEach((w) => opener(w, "window"));
  for (const l of E.locks) {
    const lockE = live(hass, l.entity);
    out.set(l.entity, {
      kind: "lock",
      entity: l.entity,
      name: `${l.name} lock`,
      active: !!lockE && lockE.state !== "locked",
      quiet: false,
      known: !!lockE,
      age: "",
      state: !lockE ? "no data" : lockE.state,
    });
  }
  const expected = new Set(E.night_lights.filter((n) => nightExpected(hass, n, now, E.sun) === true).map((n) => n.entity));
  for (const l of E.lights) {
    const e = live(hass, l.entity);
    const on = e?.state === "on";
    out.set(l.entity, { kind: "light", entity: l.entity, name: `${l.name} light`, active: on, quiet: on && expected.has(l.entity), known: !!e, age: "", state: !e ? "no data" : on ? "on" : "off" });
  }
  return out;
}

export function houseOpen(hass: HassLike, cfg: HearthConfig, now: Date): HouseOpen {
  const all = cells(hass, cfg, now);
  const placed = new Set<string>();
  const spots: Array<Spot & { floor: Floor }> = [];
  for (const p of cfg.places) {
    const cs = p.things.map((id) => all.get(id)).filter((c): c is Cell => !!c && !placed.has(c.entity));
    cs.forEach((c) => placed.add(c.entity));
    spots.push({ name: p.name, floor: p.floor, row: p.row, col: p.col, cells: cs });
  }
  const rest = [...all.values()].filter((c) => !placed.has(c.entity));
  if (rest.length) {
    const back = Math.max(-1, ...spots.filter((s) => s.floor === "main").map((s) => s.row)) + 1;
    spots.push({ name: "Elsewhere", floor: "main", row: back, col: 1, cells: rest });
  }
  const floors: Level[] = [];
  for (const f of FLOORS) {
    const here = spots.filter((s) => s.floor === f).map(({ floor: _f, ...s }) => s);
    if (!here.length) continue;
    here.sort((a, b) => a.row - b.row || a.col - b.col);
    floors.push({ floor: f, rows: Math.max(...here.map((s) => s.row)) + 1, spots: here });
  }
  return { floors };
}

export const houseCells = (h: HouseOpen): Cell[] => h.floors.flatMap((f) => f.spots.flatMap((s) => s.cells));

export function nightExpected(hass: HassLike, n: NightLight, now: Date, sunId = "sun.sun"): boolean | null {
  const sun = live(hass, sunId);
  if (!sun) return null;
  if (sun.state === "below_horizon") return true;
  const t = now.getTime();
  const set = Date.parse(String(sun.attributes["next_setting"] ?? ""));
  const rise = Date.parse(String(sun.attributes["next_rising"] ?? ""));
  if (Number.isFinite(set) && set - t <= n.before_sunset * 3_600_000) return true;
  if (Number.isFinite(rise) && rise - t >= (24 - n.after_sunrise) * 3_600_000) return true;
  return false;
}
