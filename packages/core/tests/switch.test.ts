import assert from "node:assert/strict";
import { describe, mock, test } from "node:test";
import {
  ToggleOptionsError,
  createSwitchController,
} from "../dist/index.js";

describe("@zealakit/toggle Switch (pure)", () => {
  test("uncontrolled toggle and reset", () => {
    const onCheckedChange = mock.fn();
    const ctrl = createSwitchController({
      defaultChecked: false,
      onCheckedChange,
    });

    assert.equal(ctrl.getSwitchProps()["aria-checked"], "false");
    assert.equal(ctrl.getSwitchProps()["data-state"], "unchecked");
    assert.equal(ctrl.getSwitchProps()["data-checked"], undefined);

    ctrl.toggle();
    assert.equal(ctrl.getSwitchProps()["aria-checked"], "true");
    assert.equal(ctrl.getSwitchProps()["data-state"], "checked");
    assert.equal(ctrl.getSwitchProps()["data-checked"], "");
    assert.equal(ctrl.getSwitchThumbProps()["data-state"], "checked");
    assert.equal(onCheckedChange.mock.calls.length, 1);
    assert.equal(onCheckedChange.mock.calls[0]?.arguments[0], true);

    ctrl.reset();
    assert.equal(ctrl.getSwitchProps()["aria-checked"], "false");
    assert.equal(onCheckedChange.mock.calls.length, 2);
  });

  test("controlled mode ignores internal toggle until sync()", () => {
    const onCheckedChange = mock.fn();
    const ctrl = createSwitchController({
      checked: false,
      onCheckedChange,
    });

    ctrl.toggle();
    assert.equal(ctrl.getSwitchProps()["aria-checked"], "false");
    assert.equal(onCheckedChange.mock.calls.length, 1);
    assert.equal(onCheckedChange.mock.calls[0]?.arguments[0], true);

    ctrl.sync({ checked: true, onCheckedChange });
    assert.equal(ctrl.getSwitchProps()["aria-checked"], "true");
  });

  test("disabled and readOnly block toggles; readOnly preserves hidden input without disabled", () => {
    const onCheckedChange = mock.fn();
    const disabledCtrl = createSwitchController({
      disabled: true,
      name: "opt",
      checked: true,
      onCheckedChange,
    });
    disabledCtrl.toggle();
    assert.equal(onCheckedChange.mock.calls.length, 0);
    assert.equal(disabledCtrl.getSwitchInputProps()?.disabled, true);

    const readOnlyCtrl = createSwitchController({
      readOnly: true,
      name: "opt",
      checked: true,
      onCheckedChange,
    });
    readOnlyCtrl.toggle();
    assert.equal(onCheckedChange.mock.calls.length, 0);
    assert.equal(readOnlyCtrl.getSwitchProps()["aria-readonly"], "true");
    assert.equal(readOnlyCtrl.getSwitchProps()["data-readonly"], "");
    assert.equal(readOnlyCtrl.getSwitchInputProps()?.disabled, undefined);
    assert.equal(readOnlyCtrl.getSwitchInputProps()?.checked, true);
  });

  test("getSwitchInputProps returns null without form attributes and respects custom value", () => {
    const noForm = createSwitchController();
    assert.equal(noForm.getSwitchInputProps(), null);

    const emptyValue = createSwitchController({ name: "flag", value: "" });
    assert.equal(emptyValue.getSwitchInputProps()?.value, "");

    const defaultValue = createSwitchController({ name: "flag" });
    assert.equal(defaultValue.getSwitchInputProps()?.value, "on");
  });

  test("touch hover is ignored and disabling clears hovered/pressed", () => {
    const ctrl = createSwitchController();
    ctrl.dispatch({ type: "POINTER_ENTER", pointerType: "touch" });
    assert.equal(ctrl.getSwitchProps()["data-hovered"], undefined);

    ctrl.dispatch({ type: "POINTER_ENTER", pointerType: "mouse" });
    ctrl.dispatch({ type: "POINTER_DOWN", primary: true });
    assert.equal(ctrl.getSwitchProps()["data-hovered"], "");
    assert.equal(ctrl.getSwitchProps()["data-pressed"], "");

    ctrl.sync({ disabled: true });
    assert.equal(ctrl.getSwitchProps()["data-hovered"], undefined);
    assert.equal(ctrl.getSwitchProps()["data-pressed"], undefined);
  });

  test("KEY_SPACE_UP without KEY_SPACE_DOWN does not toggle", () => {
    const ctrl = createSwitchController();
    ctrl.dispatch({ type: "KEY_SPACE_UP" });
    assert.equal(ctrl.getSwitchProps()["aria-checked"], "false");
  });

  test("invalid checked/defaultChecked throws ToggleOptionsError", () => {
    assert.throws(
      () =>
        createSwitchController({
          checked: "true" as unknown as boolean,
        }),
      (err: unknown) =>
        err instanceof ToggleOptionsError && err.code === "INVALID_CHECKED",
    );
  });
});
