import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { createElement as h } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { Switch, ToggleButton, ToggleGroup } from "../dist/index.js";

describe("@zealakit/toggle-react hydration", () => {
  test("SSR renderToString hydrates with zero warnings and identical ARIA", async () => {
    const app = h(
      "div",
      null,
      h(
        Switch,
        { id: "ssr-sw", name: "n", required: true, "aria-label": "Notify" },
        h(Switch.Thumb, null),
      ),
      h(ToggleButton, { defaultPressed: true }, "Pin"),
      h(
        ToggleGroup,
        { type: "single", defaultValue: "one" },
        h(ToggleGroup.Item, { value: "one" }, "One"),
        h(ToggleGroup.Item, { value: "two" }, "Two"),
      ),
    );

    const html = renderToString(app);
    const container = document.createElement("div");
    container.innerHTML = html;
    document.body.appendChild(container);

    const errors: unknown[] = [];
    const origError = console.error;
    console.error = (...args: unknown[]) => errors.push(args);

    try {
      const root = hydrateRoot(container, app);
      await new Promise((r) => setTimeout(r, 20));
      assert.equal(
        errors.length,
        0,
        `Hydration warnings: ${errors.join(", ")}`,
      );
      assert.equal(
        container
          .querySelector('[data-slot="switch"]')
          ?.getAttribute("aria-checked"),
        "false",
      );
      root.unmount();
    } finally {
      console.error = origError;
      container.remove();
    }
  });
});
