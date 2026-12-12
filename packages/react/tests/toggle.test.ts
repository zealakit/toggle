import assert from "node:assert/strict";
import { afterEach, describe, mock, test } from "node:test";
import { createElement as h } from "react";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { Switch, ToggleButton, ToggleGroup } from "../dist/index.js";

afterEach(() => {
  cleanup();
});

describe("@zealakit/toggle-react", () => {
  test("Switch + Switch.Thumb supports uncontrolled, controlled, and form integration", async () => {
    const onCheckedChange = mock.fn();
    const { container } = render(
      h(
        "form",
        null,
        h(
          Switch,
          {
            name: "agree",
            required: true,
            "aria-label": "Agree",
            onCheckedChange,
          },
          h(Switch.Thumb, null),
        ),
      ),
    );

    const sw = screen.getByRole("switch", { name: "Agree" });
    const thumb = container.querySelector('[data-slot="switch-thumb"]');
    assert.equal(sw.getAttribute("aria-checked"), "false");
    assert.equal(thumb?.getAttribute("data-state"), "unchecked");

    fireEvent.click(sw);
    assert.equal(sw.getAttribute("aria-checked"), "true");
    assert.equal(thumb?.getAttribute("data-state"), "checked");
    assert.equal(onCheckedChange.mock.calls.length, 1);

    const form = container.querySelector("form") as HTMLFormElement;
    assert.equal(new FormData(form).get("agree"), "on");

    await act(async () => {
      form.reset();
      await new Promise((r) => queueMicrotask(() => r(undefined)));
    });
    assert.equal(sw.getAttribute("aria-checked"), "false");
  });

  test("ToggleButton separates data-state from transient press", () => {
    render(h(ToggleButton, { defaultPressed: true }, "Mute"));
    const btn = screen.getByRole("button", { name: "Mute" });
    assert.equal(btn.getAttribute("aria-pressed"), "true");
    assert.equal(btn.getAttribute("data-state"), "on");
    assert.equal(btn.getAttribute("data-pressed"), null);

    fireEvent.click(btn);
    assert.equal(btn.getAttribute("aria-pressed"), "false");
    assert.equal(btn.getAttribute("data-state"), "off");
  });

  test("ToggleGroup supports single forced choice, multiple, and arrow navigation", () => {
    const onSingle = mock.fn();
    render(
      h(
        ToggleGroup,
        {
          type: "single",
          deselectable: false,
          defaultValue: "a",
          onValueChange: onSingle,
        },
        h(ToggleGroup.Item, { value: "a" }, "Alpha"),
        h(ToggleGroup.Item, { value: "b", disabled: true }, "Beta"),
        h(ToggleGroup.Item, { value: "c" }, "Gamma"),
      ),
    );

    const alpha = screen.getByRole("button", { name: "Alpha" });
    const gamma = screen.getByRole("button", { name: "Gamma" });

    fireEvent.click(alpha);
    assert.equal(onSingle.mock.calls.length, 0);

    alpha.focus();
    fireEvent.keyDown(alpha, { key: "ArrowRight" });
    assert.equal(document.activeElement, gamma);

    fireEvent.click(gamma);
    assert.equal(onSingle.mock.calls[0]?.arguments[0], "c");
    assert.equal(alpha.getAttribute("aria-pressed"), "false");
    assert.equal(gamma.getAttribute("aria-pressed"), "true");
  });
});
