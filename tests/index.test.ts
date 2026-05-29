import { describe, test, expect } from "bun:test";
describe("agent-interaction-visualizer", () => {
  test("module loads", async () => { const m = await import("./index"); expect(m).toBeDefined(); });
});
