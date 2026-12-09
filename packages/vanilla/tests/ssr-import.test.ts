import assert from "node:assert/strict";
import { test } from "node:test";

test("@zealakit/toggle-vanilla imports safely without DOM globals", async () => {
  const g = globalThis as unknown as Record<string, unknown>;
  const savedWindow = g.window;
  const savedDocument = g.document;
  delete g.window;
  delete g.document;

  try {
    const mod = await import("../dist/index.js");
    assert.equal(typeof mod.createToggle, "function");
    const ctrl = mod.createToggle(null);
    ctrl.refresh();
    ctrl.destroy();
  } finally {
    if (savedWindow !== undefined) g.window = savedWindow;
    if (savedDocument !== undefined) g.document = savedDocument;
  }
});
