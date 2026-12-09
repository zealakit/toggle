import assert from "node:assert/strict";
import { afterEach, describe, test } from "node:test";
import { createElement as h } from "react";
import { cleanup, render } from "@testing-library/react";
import axe from "axe-core";
import { Switch, ToggleButton, ToggleGroup } from "../dist/index.js";

afterEach(() => {
  cleanup();
});

describe("@zealakit/toggle-react axe-core", () => {
  test("Switch, ToggleButton, and ToggleGroup have 0 axe-core violations", async () => {
    const { container } = render(
      h(
        "main",
        null,
        h(
          Switch,
          {
            name: "terms",
            required: true,
            "aria-label": "Accept terms",
          },
          h(Switch.Thumb, null),
        ),
        h(
          Switch,
          {
            defaultChecked: true,
            readOnly: true,
            "aria-label": "Read-only mode",
          },
          h(Switch.Thumb, null),
        ),
        h(ToggleButton, { defaultPressed: true }, "Bold"),
        h(
          ToggleGroup,
          {
            type: "single",
            orientation: "horizontal",
            defaultValue: "left",
            "aria-label": "Alignment",
          },
          h(ToggleGroup.Item, { value: "left" }, "Left"),
          h(ToggleGroup.Item, { value: "center", disabled: true }, "Center"),
          h(ToggleGroup.Item, { value: "right" }, "Right"),
        ),
      ),
    );

    const results = await axe.run(container);
    assert.deepEqual(results.violations, []);
  });
});
