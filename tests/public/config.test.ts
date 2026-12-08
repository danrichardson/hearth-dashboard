import { describe, expect, it } from "vitest";
import { resolveConfig } from "../../src/model/config";
import { discover } from "../../src/model/discover";
import { editorValues, writeEditor } from "../../src/model/editor-state";
import { toView } from "../../src/model/editor";
import { queueDomain } from "../../src/model/queue";
import type { HassEntity, HassLike } from "../../src/model/types";

describe("public installation", () => {
  it("starts without a private preset and preserves explicit room configuration", () => {
    const config = { type: "custom:hearth-card", places: [{ name: "Studio", floor: "main", row: 0, col: 0, lights: ["light.studio"] }] };
    expect(resolveConfig({ type: "custom:hearth-card" }).places).toEqual([]);
    expect(resolveConfig(config).places[0]?.name).toBe("Studio");
    const effective = editorValues(config, null);
    const before = toView(effective);
    expect(writeEditor(config, effective, before, structuredClone(before), null)).toEqual(config);
    const after = structuredClone(before);
    (after["places"] as Record<string, unknown>[]).push({ name: "Workshop", floor: "main", row: 0, col: 1, lights: ["light.workshop"] });
    const saved = writeEditor(config, effective, before, after, null);
    expect(resolveConfig(saved).places.map(p => p.name)).toEqual(["Studio", "Workshop"]);
    expect(resolveConfig(JSON.parse(JSON.stringify(saved)))).toEqual(resolveConfig(saved));
  });
  it("uses the new domain and never calls the unrelated thermostat integration", () => {
    expect(queueDomain({ services: { hearth: { move: {} } } }, "move")).toBeNull();
    expect(queueDomain({ services: { hearth_dashboard: { move: {} }, hearth_queue: { move: {} } } }, "move")).toBe("hearth_dashboard");
    expect(queueDomain({ services: { hearth_dashboard: { sleep: {} }, hearth_queue: { move: {} } } }, "move")).toBe("hearth_queue");
    expect(queueDomain(undefined, "move")).toBeNull();
  });
  it("prefers a local HomeKit twin to cloud ecobee and keeps the ecobee air sensors", () => {
    const state = (entity_id: string, attributes: HassEntity["attributes"]): HassEntity => ({
      entity_id, state: "heat", attributes, last_changed: "2026-01-01T00:00:00Z", last_updated: "2026-01-01T00:00:00Z",
    });
    const thermostat = { hvac_modes: ["heat", "off"], friendly_name: "Studio thermostat" };
    const hass: HassLike = {
      areas: { studio: { area_id: "studio", name: "Studio" } },
      entities: {
        "climate.studio_cloud": { platform: "ecobee", device_id: "cloud", area_id: "studio" },
        "climate.studio_local": { platform: "homekit_controller", device_id: "local", area_id: "studio" },
        "sensor.studio_temperature": { area_id: "studio" },
        "sensor.studio_humidity": { device_id: "cloud", area_id: "studio" },
      },
      states: {
        "climate.studio_cloud": state("climate.studio_cloud", thermostat),
        "climate.studio_local": state("climate.studio_local", thermostat),
        "sensor.studio_temperature": state("sensor.studio_temperature", { device_class: "temperature", unit_of_measurement: "\u00b0C" }),
        "sensor.studio_humidity": state("sensor.studio_humidity", { device_class: "humidity" }),
      },
    };
    expect(discover(hass).climate).toMatchObject({
      thermostat: ["climate.studio_local", "climate.studio_cloud"],
      air: { humidity: "sensor.studio_humidity" },
    });
    const explicit = { climate: { thermostat: ["climate.studio_cloud", "climate.studio_local"] } };
    expect(resolveConfig(explicit, undefined, discover(hass)).entities.thermostat).toEqual(explicit.climate.thermostat);
  });
});
