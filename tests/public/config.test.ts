import { describe, expect, it } from "vitest";
import { resolveConfig } from "../../src/model/config";
import { editorValues, writeEditor } from "../../src/model/editor-state";
import { toView } from "../../src/model/editor";
import { queueDomain } from "../../src/model/queue";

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
});
