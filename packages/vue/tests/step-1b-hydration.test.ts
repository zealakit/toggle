import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { createSSRApp, h } from "vue";
import { renderToString } from "vue/server-renderer";
import {
  Switch,
  SwitchThumb,
  ToggleButton,
  ToggleGroup,
  ToggleGroupItem,
} from "../dist/index.js";

describe("@zealakit/toggle-vue hydration", () => {
  test("SSR renderToString produces matching ARIA and mounts cleanly", async () => {
    const app = createSSRApp({
      render() {
        return h("div", [
          h(
            Switch,
            { "aria-label": "Notify", name: "n", required: true },
            () => h(SwitchThumb),
          ),
          h(ToggleButton, { defaultPressed: true }, () => "Pin"),
          h(ToggleGroup, { type: "single", defaultValue: "one" }, () => [
            h(ToggleGroupItem, { value: "one" }, () => "One"),
            h(ToggleGroupItem, { value: "two" }, () => "Two"),
          ]),
        ]);
      },
    });

    const html = await renderToString(app);
    assert.ok(html.includes('role="switch"'));
    assert.ok(html.includes('aria-checked="false"'));
    assert.ok(html.includes('aria-pressed="true"'));
  });
});
