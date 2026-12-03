import { discoverable, mergePlaces } from "./config";
import { fromView, SCHEMA, type FormField } from "./editor";
import { isObj, merge } from "./input";
import { PRESETS } from "./presets";

type Rec = Record<string, unknown>;
const own = (r: Rec, k: string) => Object.prototype.hasOwnProperty.call(r, k);
const equal = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);
const presetOf = (c: Rec): Rec => typeof c["preset"] === "string" && own(PRESETS, c["preset"])
  ? PRESETS[c["preset"]] as Rec : {};

export const EDIT_SCHEMA: FormField[] = [
  ...SCHEMA.filter((f) => f.name === "rooms"),
  ...SCHEMA.filter((f) => !["rooms", "preset", "merge", "discover"].includes(f.name)),
  ...SCHEMA.filter((f) => f.name === "discover"),
].map((f) => f.name !== "rooms" ? f : {
  ...f,
  schema: f.schema?.map((p) => {
    if (p.name !== "places") return p;
    const object = p.selector!["object"] as Rec;
    const { remove: _remove, ...fields } = object["fields"] as Rec;
    return { ...p, selector: { object: { ...object, fields } } };
  }),
});

export function editorValues(config: Rec, found: Rec | null): Rec {
  const preset = presetOf(config);
  const under: Rec = { ...preset };
  for (const k of discoverable(config)) {
    if (found?.[k] !== undefined && found[k] !== null) under[k] = merge(found[k], under[k]);
  }
  const out = merge(under, config) as Rec;
  if (config["merge"] === true && config["places"] != null) {
    out["places"] = mergePlaces(under["places"], config["places"]);
  }
  if (Array.isArray(out["places"])) out["places"] = out["places"].filter((p) => !isObj(p) || p["remove"] !== true);
  return out;
}

function patch(explicit: unknown, before: unknown, after: unknown): unknown {
  if (equal(before, after)) return explicit;
  if (after === undefined) return null;
  if (!isObj(before) || !isObj(after)) return after;
  const out: Rec = isObj(explicit) ? { ...explicit } : {};
  for (const k of new Set([...Object.keys(before), ...Object.keys(after)])) {
    if (!equal(before[k], after[k])) out[k] = patch(out[k], before[k], after[k]);
  }
  return out;
}

const roomKey = (p: Rec) => String(p["name"] ?? "").trim().toLowerCase();

function roomOverrides(under: unknown, desired: unknown): Rec[] {
  const base = Array.isArray(under) ? under.filter(isObj) : [];
  const rooms = Array.isArray(desired) ? desired.filter(isObj) : [];
  return [
    ...base.filter((p) => !rooms.some((x) => x["name"] === p["name"])).map((p) => ({ name: p["name"], remove: true })),
    ...rooms.map((p) => {
      const had = base.find((x) => roomKey(x) === roomKey(p));
      return { ...Object.fromEntries(Object.keys(had ?? {}).filter((k) => !own(p, k)).map((k) => [k, null])), ...p };
    }),
  ];
}

export function writeEditor(config: Rec, effective: Rec, was: Rec, now: Rec, found: Rec | null): Rec {
  const edited = fromView(effective, was, now);
  const out = { ...config };
  const preset = presetOf(config);
  const discovered = discoverable(config);
  for (const k of new Set([...Object.keys(was), ...Object.keys(now)])) {
    if (equal(was[k], now[k])) continue;
    if (k === "places") {
      const desired = Array.isArray(edited[k]) ? edited[k].map((p) => isObj(p) ? { ...p, lights: p["lights"] ?? [] } : p) : [];
      if (config["merge"] === true) {
        const { places: _places, ...rest } = config;
        out[k] = roomOverrides(editorValues(rest, found)[k], desired);
      } else out[k] = desired;
    } else if (discovered.some((key) => key === k) && preset[k] === undefined && config["merge"] !== true) {
      out[k] = patch(effective[k], effective[k], edited[k]);
    } else out[k] = patch(config[k], effective[k], edited[k]);
  }
  return out;
}
