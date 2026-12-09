import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, test } from "node:test";
import { compile } from "svelte/compiler";

describe("@zealakit/toggle-svelte SSR", () => {
  test("built Svelte components compile cleanly for server target", () => {
    for (const file of [
      "switch.svelte",
      "switch-thumb.svelte",
      "toggle-button.svelte",
      "toggle-group.svelte",
      "toggle-group-item.svelte",
    ]) {
      const source = readFileSync(
        new URL(`../dist/${file}`, import.meta.url),
        "utf8",
      );
      const result = compile(source, { generate: "server", filename: file });
      assert.ok(result.js.code.length > 0, `${file} compiled for server`);
    }
  });
});
