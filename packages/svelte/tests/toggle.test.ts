import assert from "node:assert/strict";
import { afterEach, describe, mock, test } from "node:test";
import { flushSync, mount, unmount } from "svelte";
import ToggleSuite from "./fixtures/toggle-suite.svelte";

const mounted: Array<Record<string, unknown>> = [];

afterEach(() => {
  while (mounted.length > 0) {
    const inst = mounted.pop();
    if (inst) unmount(inst);
  }
  document.body.innerHTML = "";
});

describe("@zealakit/toggle-svelte", () => {
  test("Switch, ToggleButton, and ToggleGroup work with runes and roving focus", () => {
    const onCheckedChange = mock.fn();
    const target = document.createElement("div");
    document.body.appendChild(target);
    mounted.push(mount(ToggleSuite, { target, props: { onCheckedChange } }));
    flushSync();

    const sw = target.querySelector(
      '[data-slot="switch"]',
    ) as HTMLButtonElement;
    const thumb = target.querySelector(
      '[data-slot="switch-thumb"]',
    ) as HTMLElement;
    assert.equal(sw.getAttribute("aria-checked"), "false");
    assert.equal(thumb.getAttribute("data-state"), "unchecked");

    sw.click();
    flushSync();
    assert.equal(sw.getAttribute("aria-checked"), "true");
    assert.equal(thumb.getAttribute("data-state"), "checked");
    assert.equal(onCheckedChange.mock.calls.length, 1);

    const tb = target.querySelector(
      '[data-slot="toggle"]',
    ) as HTMLButtonElement;
    assert.equal(tb.getAttribute("aria-pressed"), "false");
    tb.click();
    flushSync();
    assert.equal(tb.getAttribute("aria-pressed"), "true");
    assert.equal(tb.getAttribute("data-state"), "on");

    const items = Array.from(
      target.querySelectorAll<HTMLButtonElement>(
        '[data-slot="toggle-group-item"]',
      ),
    );
    assert.equal(items[0]?.getAttribute("aria-pressed"), "true");
    items[0]?.click();
    flushSync();
    // deselectable=false keeps Alpha selected
    assert.equal(items[0]?.getAttribute("aria-pressed"), "true");

    items[0]?.focus();
    items[0]?.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "ArrowRight",
        bubbles: true,
        cancelable: true,
      }),
    );
    assert.equal(document.activeElement, items[2]);

    items[2]?.click();
    flushSync();
    assert.equal(items[0]?.getAttribute("aria-pressed"), "false");
    assert.equal(items[2]?.getAttribute("aria-pressed"), "true");
  });
});
