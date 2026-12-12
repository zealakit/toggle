import assert from "node:assert/strict";
import { describe, mock, test } from "node:test";
import {
  ATTR_DISABLED,
  ATTR_SLOT,
  ATTR_STATE,
  CONTRACT_VERSION,
  TOGGLE_SLOTS,
  ToggleOptionsError,
  boolAttr,
  createControllable,
  createStore,
  toReactProps,
  visuallyHiddenStyle,
} from "../dist/index.js";

describe("@zealakit/toggle foundation", () => {
  test("attributes and boolAttr return empty string or undefined", () => {
    assert.equal(ATTR_SLOT, "data-slot");
    assert.equal(ATTR_STATE, "data-state");
    assert.equal(ATTR_DISABLED, "data-disabled");
    assert.equal(TOGGLE_SLOTS.switch, "switch");
    assert.equal(boolAttr(true), "");
    assert.equal(boolAttr(false), undefined);
  });

  test("createStore skips shallow-equal writes and coalesces batch updates", () => {
    const store = createStore({ count: 0, label: "a" });
    const calls: number[] = [];
    const unsub = store.subscribe((s) => calls.push(s.count));

    store.set({ count: 0 });
    assert.equal(calls.length, 0);

    store.batch(() => {
      store.set({ count: 1 });
      store.set({ count: 2 });
    });
    assert.deepEqual(calls, [2]);

    unsub();
    store.set({ count: 3 });
    assert.deepEqual(calls, [2]);
  });

  test("createControllable handles uncontrolled and controlled modes", () => {
    const onChange = mock.fn();
    const uncontrolled = createControllable({
      defaultValue: false,
      onChange,
    });
    assert.equal(uncontrolled.isControlled(), false);
    assert.equal(uncontrolled.get(), false);
    uncontrolled.set(true);
    assert.equal(uncontrolled.get(), true);
    assert.equal(onChange.mock.calls.length, 1);

    const onControlledChange = mock.fn();
    const controlled = createControllable({
      value: false,
      defaultValue: false,
      onChange: onControlledChange,
    });
    assert.equal(controlled.isControlled(), true);
    controlled.set(true);
    assert.equal(controlled.get(), false);
    assert.equal(onControlledChange.mock.calls.length, 1);
  });

  test("toReactProps maps DOM attribute names to React props", () => {
    assert.equal(CONTRACT_VERSION, "1.0.0");
    assert.deepEqual(
      toReactProps({ tabindex: 0, readonly: true, "aria-checked": "true" }),
      {
        tabIndex: 0,
        readOnly: true,
        "aria-checked": "true",
      },
    );
  });

  test("ToggleOptionsError and visuallyHiddenStyle are properly shaped", () => {
    const err = new ToggleOptionsError("INVALID_TYPE", "bad type");
    assert.equal(err.name, "ToggleOptionsError");
    assert.equal(err.code, "INVALID_TYPE");
    assert.equal(visuallyHiddenStyle.position, "absolute");
    assert.equal(visuallyHiddenStyle.pointerEvents, "none");
  });
});
