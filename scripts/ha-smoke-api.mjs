// HK: the clean Home Assistant's API for the install test (scripts/ha-test.sh runs it; Node 22+: fetch, WebSocket).
//   node scripts/ha-smoke-api.mjs <step>     wait | onboard | house | add | check | options | remove | gone | stopped
// HA_TEST_URL (default http://127.0.0.1:18123). The test's own throwaway login and token are kept in
// .ha-smoke/state.json (git-ignored). Every check prints one line; any failure exits 1. ASCII only.
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";

const URL_ = (process.env.HA_TEST_URL ?? "http://127.0.0.1:18123").replace(/\/$/, "");
const STATE = ".ha-smoke/state.json";
export const USER = { name: "Hearth test", username: "hearth", password: "hearth-test-only" };
const state = () => (existsSync(STATE) ? JSON.parse(readFileSync(STATE, "utf8")) : {});
const save = (s) => {
  mkdirSync(".ha-smoke", { recursive: true });
  writeFileSync(STATE, JSON.stringify(s, null, 1));
};
let failed = 0;
const ok = (cond, what) => {
  console.log(`${cond ? "ok  " : "FAIL"} ${what}`);
  if (!cond) failed++;
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function http(path, { method = "GET", body, form, token = state().token } = {}) {
  const headers = {};
  if (token) headers.authorization = `Bearer ${token}`;
  let data;
  if (form) {
    headers["content-type"] = "application/x-www-form-urlencoded";
    data = new URLSearchParams(form).toString();
  } else if (body !== undefined) {
    headers["content-type"] = "application/json";
    data = JSON.stringify(body);
  }
  const r = await fetch(`${URL_}${path}`, { method, headers, body: data, redirect: "manual", signal: AbortSignal.timeout(60000) });
  const text = await r.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {}
  return { status: r.status, text, json };
}

/** a file's status and type; the body is read to its end (an unread body keeps Node alive after the step) */
async function head(path) {
  const r = await fetch(`${URL_}${path}`, { signal: AbortSignal.timeout(60000) });
  await r.arrayBuffer();
  return { status: r.status, type: r.headers.get("content-type") };
}

/** One websocket session: call(msg) answers the result (throws on an error). */
async function ws(token = state().token) {
  const sock = new WebSocket(`${URL_.replace(/^http/, "ws")}/api/websocket`);
  const waiting = new Map();
  let id = 0;
  await new Promise((res, rej) => {
    sock.onerror = () => rej(new Error("websocket failed"));
    sock.onmessage = (ev) => {
      const m = JSON.parse(ev.data);
      if (m.type === "auth_required") sock.send(JSON.stringify({ type: "auth", access_token: token }));
      else if (m.type === "auth_ok") res();
      else if (m.type === "auth_invalid") rej(new Error("auth_invalid"));
      else if (m.type === "result" && waiting.has(m.id)) {
        const w = waiting.get(m.id);
        waiting.delete(m.id);
        m.success ? w.res(m.result) : w.rej(Object.assign(new Error(m.error?.message ?? "error"), { code: m.error?.code }));
      }
    };
  });
  return {
    call: (msg) =>
      new Promise((res, rej) => {
        const n = ++id;
        waiting.set(n, { res, rej });
        sock.send(JSON.stringify({ ...msg, id: n }));
      }),
    close: () => sock.close(),
  };
}

const steps = {
  /** until HA answers (after a start or restart), at most 4 minutes */
  async wait() {
    for (let i = 0; i < 120; i++) {
      try {
        const r = await head("/manifest.json");
        if (r.status === 200) {
          if (state().token) {
            const c = await http("/api/config");
            if (c.status === 200 && c.json?.state === "RUNNING") return ok(true, `HA is running (${c.json.version})`);
          } else return ok(true, "HA answers");
        }
      } catch {}
      await sleep(2000);
    }
    ok(false, "HA did not come up in 4 minutes");
  },

  /** onboarding by API: the owner, the core config, analytics, the frontend's integration step; a long-lived token */
  async onboard() {
    const client_id = `${URL_}/`;
    const u = await http("/api/onboarding/users", { method: "POST", body: { client_id, ...USER, language: "en" }, token: null });
    ok(u.status === 200 && !!u.json?.auth_code, `onboarding: the owner made (${u.status})`);
    const t = await http("/auth/token", { method: "POST", form: { grant_type: "authorization_code", code: u.json.auth_code, client_id }, token: null });
    ok(!!t.json?.access_token, "onboarding: logged in");
    const token = t.json.access_token;
    for (const step of ["core_config", "analytics"]) {
      const r = await http(`/api/onboarding/${step}`, { method: "POST", body: {}, token });
      ok(r.status === 200, `onboarding: ${step} (${r.status})`);
    }
    const i = await http("/api/onboarding/integration", { method: "POST", body: { client_id, redirect_uri: `${URL_}/?auth_callback=1` }, token });
    ok(i.status === 200, `onboarding: integration (${i.status})`);
    const s = await ws(token);
    const llat = await s.call({ type: "auth/long_lived_access_token", client_name: "hearth install test", lifespan: 30 });
    s.close();
    save({ token: llat });
    const o = await http("/api/onboarding", { token: null });
    ok(Array.isArray(o.json) && o.json.every((x) => x.done), "onboarding: every step done");
  },

  /** two floors, four areas, the fake things in them; the grid in the Energy dashboard */
  async house() {
    const s = await ws();
    const floors = {};
    const fl = await s.call({ type: "config/floor_registry/list" });
    for (const [name, level] of [["Ground floor", 0], ["Upstairs", 1]])
      floors[name] = fl.find((f) => f.name === name)?.floor_id ?? (await s.call({ type: "config/floor_registry/create", name, level })).floor_id;
    // onboarding made a few areas already (Living room, Kitchen, Bedroom): those are put on a floor
    const had = await s.call({ type: "config/area_registry/list" });
    const areas = {};
    for (const [name, floor] of [["Hall", "Ground floor"], ["Kitchen", "Ground floor"], ["Study", "Upstairs"], ["Bedroom", "Upstairs"]]) {
      const old = had.find((a) => a.name === name);
      areas[name] = old
        ? (await s.call({ type: "config/area_registry/update", area_id: old.area_id, floor_id: floors[floor] })).area_id
        : (await s.call({ type: "config/area_registry/create", name, floor_id: floors[floor] })).area_id;
    }
    const states = await s.call({ type: "get_states" });
    const ids = states.map((x) => x.entity_id);
    const first = (re) => ids.find((x) => re.test(x));
    const put = {
      Hall: ["binary_sensor.hall_door", "sensor.hall_temperature", "climate.hall_thermostat", "lock.hall_lock"],
      Kitchen: ["media_player.kitchen_speaker", first(/^light\.ceiling/) ?? first(/^light\./)],
      Study: ["binary_sensor.study_window", "sensor.study_temperature", "media_player.study_speaker"],
      Bedroom: [first(/^light\.bed/) ?? first(/^light\./)],
    };
    for (const [area, list] of Object.entries(put))
      for (const entity_id of list) {
        if (!entity_id || !ids.includes(entity_id)) {
          ok(false, `house: ${entity_id ?? "an entity"} for ${area} is missing`);
          continue;
        }
        try {
          // an entity named by its device (HA's demo lights) takes the area from that device
          await s.call({ type: "config/entity_registry/update", entity_id, area_id: areas[area] }).catch(async (e) => {
            if (!/on its device/.test(e.message)) throw e;
            const reg = await s.call({ type: "config/entity_registry/get", entity_id });
            await s.call({ type: "config/device_registry/update", device_id: reg.device_id, area_id: areas[area] });
          });
        } catch (e) {
          ok(false, `house: ${entity_id} into ${area}: ${e.message}`);
        }
      }
    await s.call({
      type: "energy/save_prefs",
      energy_sources: [{ type: "grid", stat_energy_from: "sensor.grid_energy", power_config: { stat_rate: "sensor.grid_power" }, cost_adjustment_day: 0 }],
    });
    const prefs = await s.call({ type: "energy/get_prefs" });
    s.close();
    ok(Object.keys(floors).length === 2 && Object.keys(areas).length === 4, "house: two floors, four areas");
    ok(prefs.energy_sources?.length === 1, "house: the grid in the Energy dashboard");
  },

  /** Settings > Add integration > Hearth, through the config flow API (the dashboard ticked) */
  async add() {
    const f = await http("/api/config/config_entries/flow", { method: "POST", body: { handler: "hearth_dashboard", show_advanced_options: false } });
    ok(f.json?.type === "form" && f.json?.step_id === "user", `config flow: the form (${f.json?.type ?? f.status}: ${f.text.slice(0, 120)})`);
    const fields = (f.json?.data_schema ?? []).map((x) => x.name).join(",");
    ok(fields === "dashboard", `config flow: one question (${fields})`);
    const d = await http(`/api/config/config_entries/flow/${f.json.flow_id}`, { method: "POST", body: { dashboard: true } });
    ok(d.json?.type === "create_entry", `config flow: entry made (${d.json?.type})`);
    save({ ...state(), entry: d.json?.result?.entry_id });
    const again = await http("/api/config/config_entries/flow", { method: "POST", body: { handler: "hearth_dashboard" } });
    ok(again.json?.type === "abort", `config flow: a second one is refused (${again.json?.reason})`);
  },

  async no_dashboard() {
    const f = await http("/api/config/config_entries/flow", { method: "POST", body: { handler: "hearth_dashboard" } });
    const d = await http(`/api/config/config_entries/flow/${f.json.flow_id}`, { method: "POST", body: { dashboard: false } });
    ok(d.json?.type === "create_entry", "entry made without an owned dashboard");
    save({ ...state(), entry: d.json?.result?.entry_id });
    await steps.remove();
  },

  /** what the integration added: served files, the frontend's module, the panel, the dashboard's card, the actions */
  async check() {
    const s = await ws();
    const entries = await s.call({ type: "config_entries/get", domain: "hearth_dashboard" });
    ok(entries.length === 1 && entries[0].state === "loaded", `entry loaded (${entries[0]?.state})`);
    const panels = await s.call({ type: "get_panels" });
    const p = panels["hearth"];
    ok(p?.component_name === "lovelace" && p?.title === "Hearth" && p?.config?.mode === "storage", `panel /hearth: ${JSON.stringify(p && { c: p.component_name, t: p.title, i: p.icon, m: p.config?.mode })}`);
    const cfg = await s.call({ type: "lovelace/config", url_path: "hearth" });
    const card = cfg?.views?.[0]?.cards?.[0];
    ok(cfg?.views?.[0]?.type === "panel" && card?.type === "custom:hearth-card" && Object.keys(card).length === 1, `dashboard: one panel view, the card with no YAML (${JSON.stringify(card)})`);
    const services = await s.call({ type: "get_services" });
    const mine = Object.keys(services["hearth_dashboard"] ?? {}).sort().join(",");
    ok(mine === "fav_remove,ma_move,ma_play,ma_queue,ma_remove,move,sleep", `actions: hearth_dashboard.${mine}`);
    const res = await s.call({ type: "lovelace/resources" });
    ok(!res.some((r) => /hearth/.test(r.url)), `no dashboard resource added by hand (${res.length} resources)`);
    s.close();
    const index = await http("/hearth", { token: null });
    const mod = /\/hearth_files\/hearth\.js\?v=[0-9.]+/.exec(index.text)?.[0];
    ok(!!mod, `the frontend loads ${mod}`);
    for (const f of [mod, "/hearth_files/fonts/bricolage-latin.woff2", "/hearth_files/fonts/bricolage-latin-ext.woff2"]) {
      const r = await head(f);
      ok(r.status === 200, `served ${f} (${r.status}, ${r.type})`);
    }
    const v = await http("/api/config/config_entries/entry?domain=hearth_dashboard");
    save({ ...state(), entry: entries[0]?.entry_id ?? v.json?.[0]?.entry_id });
  },

  /** Hearth's options: the dashboard off (the card and the actions stay), then on again with the same saved card */
  async options() {
    const entry = state().entry;
    const set = async (dashboard) => {
      const f = await http("/api/config/config_entries/options/flow", { method: "POST", body: { handler: entry } });
      const d = await http(`/api/config/config_entries/options/flow/${f.json?.flow_id}`, { method: "POST", body: { dashboard } });
      ok(d.json?.type === "create_entry", `options: dashboard ${dashboard} (${d.json?.type ?? d.status})`);
      await sleep(3000); // the entry reloads
    };
    await set(false);
    let s = await ws();
    let panels = await s.call({ type: "get_panels" });
    let services = await s.call({ type: "get_services" });
    s.close();
    const index = await http("/", { token: null });
    ok(!panels["hearth"] && !!services["hearth_dashboard"]?.["move"] && /hearth_files\/hearth\.js/.test(index.text), "options off: no panel; the card's module and the actions stay");
    await set(true);
    s = await ws();
    panels = await s.call({ type: "get_panels" });
    const cfg = await s.call({ type: "lovelace/config", url_path: "hearth" });
    s.close();
    ok(!!panels["hearth"] && cfg?.views?.[0]?.cards?.[0]?.type === "custom:hearth-card", "options on: the panel is back with its saved card");
  },

  /** Settings > Devices and services > Hearth > Delete */
  async remove() {
    const id = state().entry;
    const r = await http(`/api/config/config_entries/entry/${id}`, { method: "DELETE" });
    ok(r.status === 200, `entry deleted (${r.status})`);
  },

  /** nothing left: entry, panel, dashboard, module, actions (the static path stays until a restart: HA cannot drop one) */
  async gone() {
    const s = await ws();
    const entries = await s.call({ type: "config_entries/get", domain: "hearth_dashboard" });
    ok(entries.length === 0, "no entry");
    const panels = await s.call({ type: "get_panels" });
    ok(!panels["hearth"], "no panel /hearth");
    let err = null;
    try {
      await s.call({ type: "lovelace/config", url_path: "hearth" });
    } catch (e) {
      err = e.code;
    }
    ok(err === "config_not_found", `no dashboard (${err})`);
    const services = await s.call({ type: "get_services" });
    ok(!services["hearth_dashboard"], "no hearth actions");
    const res = await s.call({ type: "lovelace/resources" });
    ok(!res.some((r) => /hearth/.test(r.url)), "no resource");
    s.close();
    const index = await http("/", { token: null });
    ok(!/hearth_files/.test(index.text), "the frontend no longer loads the card");
    const f = await head("/hearth_files/hearth.js");
    console.log(`note /hearth_files/hearth.js answers ${f.status} until HA restarts (a static path cannot be removed)`);
  },

  /** after the folder is deleted and HA restarted: not even the files */
  async stopped() {
    const f = await head("/hearth_files/hearth.js");
    ok(f.status === 404, `/hearth_files/hearth.js: ${f.status}`);
    const s = await ws();
    const panels = await s.call({ type: "get_panels" });
    const services = await s.call({ type: "get_services" });
    s.close();
    ok(!panels["hearth"] && !services["hearth_dashboard"], "no panel, no actions");
  },
};

export { http, ws, state, save };
if (resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const step = process.argv[2];
  if (!steps[step]) {
    console.error(`usage: node scripts/ha-smoke-api.mjs ${Object.keys(steps).join("|")}`);
    process.exit(2);
  }
  await steps[step]();
  process.exit(failed ? 1 : 0); // not exitCode: a socket left open must never hold the step
}
