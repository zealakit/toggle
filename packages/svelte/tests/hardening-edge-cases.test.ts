import assert from "node:assert/strict";
import { afterEach, describe, test } from "node:test";
import { flushSync, mount, unmount } from "svelte";
import HardeningHostile from "./fixtures/hardening-hostile.svelte";

const mounted: Array<Record<string, unknown>> = [];

afterEach(() => {
  while (mounted.length > 0) {
    const inst = mounted.pop();
    if (inst) unmount(inst);
  }
  document.body.innerHTML = "";
});

describe("@zealakit/toggle-svelte hardening edge cases", () => {
  test("hostile ToggleGroupItem values work safely without crashing", () => {
    const target = document.createElement("div");
    document.body.appendChild(target);
    mounted.push(mount(HardeningHostile, { target }));
    flushSync();

    const items = Array.from(
      target.querySelectorAll<HTMLButtonElement>(
        '[data-slot="toggle-group-item"]',
      ),
    );
    assert.equal(items.length, 3);
    for (const item of items) {
      item.click();
    }
    flushSync();
    for (const item of items) {
      assert.equal(item.getAttribute("aria-pressed"), "true");
    }
  });
});
