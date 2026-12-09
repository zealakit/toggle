import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../..");

test("[NQ11] every published non-Svelte entry imports without a DOM and creates no page state", async () => {
  const globals = globalThis as unknown as Record<string, unknown>;
  const saved = {
    window: globals.window,
    document: globals.document,
  };
  delete globals.window;
  delete globals.document;
  const statesBefore = Object.getOwnPropertySymbols(globalThis).length;

  try {
    const entries = readdirSync(path.join(root, "packages"))
      .map((name) => path.join(root, "packages", name, "dist", "index.js"))
      .filter((file) => {
        try {
          readFileSync(file);
          return true;
        } catch {
          return false;
        }
      });
    assert.ok(entries.length > 0, "at least one built entry");
    const imported: string[] = [];
    for (const entry of entries) {
      const packageDir = path.dirname(path.dirname(entry));
      const hasSvelte = readdirSync(packageDir, { recursive: true }).some(
        (file) => String(file).endsWith(".svelte"),
      );
      if (hasSvelte) continue;
      await import(pathToFileURL(entry).href);
      imported.push(entry);
    }
    assert.ok(imported.length >= 4, "core, vanilla, react, vue imported");
    const statesAfter = Object.getOwnPropertySymbols(globalThis).length;
    assert.equal(
      statesAfter,
      statesBefore,
      "importing must not create page-global state",
    );
  } finally {
    for (const [key, value] of Object.entries(saved)) {
      if (value !== undefined) {
        Object.defineProperty(globalThis, key, {
          configurable: true,
          writable: true,
          value,
        });
      }
    }
  }
});
