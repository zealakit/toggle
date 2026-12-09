import assert from "node:assert/strict";
import { describe, mock, test } from "node:test";
import {
  ToggleOptionsError,
  createToggleButtonController,
} from "../dist/index.js";

describe("@zealakit/toggle ToggleButton (pure)", () => {
  test("distinguishes persistent pressed state from transient activePress", () => {
    const onPressedChange = mock.fn();
    const ctrl = createToggleButtonController({ onPressedChange });

    assert.equal(ctrl.getProps()["aria-pressed"], "false");
    assert.equal(ctrl.getProps()["data-state"], "off");
    assert.equal(ctrl.getProps()["data-pressed"], undefined);

    ctrl.dispatch({ type: "KEY_SPACE_DOWN", repeat: false, composing: false });
    assert.equal(ctrl.getProps()["data-pressed"], "");
    assert.equal(ctrl.getProps()["data-state"], "off");

    ctrl.dispatch({ type: "KEY_SPACE_UP" });
    assert.equal(ctrl.getProps()["data-pressed"], undefined);
    assert.equal(ctrl.getProps()["data-state"], "on");
    assert.equal(ctrl.getProps()["aria-pressed"], "true");
    assert.equal(onPressedChange.mock.calls.length, 1);
  });

  test("disabled blocks toggle and clears transient hovered/activePress", () => {
    const ctrl = createToggleButtonController();
    ctrl.dispatch({ type: "POINTER_ENTER", pointerType: "mouse" });
    ctrl.dispatch({ type: "POINTER_DOWN", primary: true });
    assert.equal(ctrl.getProps()["data-hovered"], "");
    assert.equal(ctrl.getProps()["data-pressed"], "");

    ctrl.sync({ disabled: true });
    assert.equal(ctrl.getProps()["data-hovered"], undefined);
    assert.equal(ctrl.getProps()["data-pressed"], undefined);
    assert.equal(ctrl.getProps()["data-disabled"], "");

    ctrl.toggle();
    assert.equal(ctrl.getProps()["data-state"], "off");
  });

  test("throws ToggleOptionsError on invalid pressed/defaultPressed", () => {
    assert.throws(
      () =>
        createToggleButtonController({
          defaultPressed: "yes" as unknown as boolean,
        }),
      (err: unknown) =>
        err instanceof ToggleOptionsError &&
        err.code === "INVALID_DEFAULT_VALUE",
    );
  });
});
