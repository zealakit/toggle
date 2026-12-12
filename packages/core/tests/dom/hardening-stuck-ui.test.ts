import assert from "node:assert/strict";
import { afterEach, describe, mock, test } from "node:test";
import {
  createSwitchController,
  createToggleButtonController,
  createToggleGroupController,
} from "../../dist/index.js";
import {
  attachSwitch,
  attachToggleButton,
  attachToggleGroup,
} from "../../dist/attach/index.js";

afterEach(() => {
  document.body.innerHTML = "";
});

describe("Plan 06 — Stuck-UI Edge Cases (TEST-TG-STUCK-01..08)", () => {
  test("[TEST-TG-STUCK-01] pointercancel, contextmenu, and blur during held Space clear data-pressed without phantom toggle", () => {
    const swBtn = document.createElement("button");
    swBtn.setAttribute("aria-label", "Mode");
    document.body.appendChild(swBtn);
    const swCtrl = createSwitchController();
    const detachSw = attachSwitch({ button: swBtn, controller: swCtrl });

    swBtn.dispatchEvent(
      new PointerEvent("pointerdown", {
        button: 0,
        isPrimary: true,
        bubbles: true,
      }),
    );
    assert.equal(swCtrl.getSwitchProps()["data-pressed"], "");
    swBtn.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true }));
    assert.equal(swCtrl.getSwitchProps()["data-pressed"], undefined);

    // Hold Space then blur before keyup
    swBtn.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: " ",
        bubbles: true,
        cancelable: true,
      }),
    );
    assert.equal(swCtrl.getSwitchProps()["data-pressed"], "");
    swBtn.dispatchEvent(new FocusEvent("blur"));
    assert.equal(swCtrl.getSwitchProps()["data-pressed"], undefined);
    swBtn.dispatchEvent(
      new KeyboardEvent("keyup", { key: " ", bubbles: true, cancelable: true }),
    );
    assert.equal(swCtrl.store.get().checked, false);
    detachSw();

    // ToggleButton pointercancel & contextmenu
    const tbBtn = document.createElement("button");
    tbBtn.textContent = "Pin";
    document.body.appendChild(tbBtn);
    const tbCtrl = createToggleButtonController();
    const detachTb = attachToggleButton({ button: tbBtn, controller: tbCtrl });
    tbBtn.dispatchEvent(
      new PointerEvent("pointerdown", {
        button: 0,
        isPrimary: true,
        bubbles: true,
      }),
    );
    assert.equal(tbCtrl.getProps()["data-pressed"], "");
    tbBtn.dispatchEvent(new PointerEvent("pointercancel", { bubbles: true }));
    assert.equal(tbCtrl.getProps()["data-pressed"], undefined);
    detachTb();
  });

  test("[TEST-TG-STUCK-02] mid-press transition to disabled or readOnly clears transient pressed/hovered flags", () => {
    const swCtrl = createSwitchController();
    swCtrl.dispatch({ type: "POINTER_ENTER", pointerType: "mouse" });
    swCtrl.dispatch({ type: "POINTER_DOWN", primary: true });
    assert.equal(swCtrl.getSwitchProps()["data-hovered"], "");
    assert.equal(swCtrl.getSwitchProps()["data-pressed"], "");

    swCtrl.sync({ readOnly: true });
    assert.equal(swCtrl.getSwitchProps()["data-pressed"], undefined);

    swCtrl.sync({ disabled: true });
    assert.equal(swCtrl.getSwitchProps()["data-hovered"], undefined);
    assert.equal(swCtrl.getSwitchProps()["data-pressed"], undefined);
  });

  test("[TEST-TG-STUCK-03] touch tap never leaves sticky data-hovered", () => {
    const tbBtn = document.createElement("button");
    tbBtn.textContent = "Star";
    document.body.appendChild(tbBtn);
    const tbCtrl = createToggleButtonController();
    const detach = attachToggleButton({ button: tbBtn, controller: tbCtrl });

    tbBtn.dispatchEvent(
      new PointerEvent("pointerenter", { pointerType: "touch", bubbles: true }),
    );
    tbBtn.dispatchEvent(
      new PointerEvent("pointerdown", {
        pointerType: "touch",
        button: 0,
        isPrimary: true,
        bubbles: true,
      }),
    );
    tbBtn.dispatchEvent(
      new PointerEvent("pointerup", { pointerType: "touch", bubbles: true }),
    );
    tbBtn.click();
    assert.equal(tbCtrl.getProps()["data-hovered"], undefined);
    assert.equal(tbCtrl.getProps()["data-state"], "on");
    detach();
  });

  test("[TEST-TG-STUCK-04] ToggleGroup never locks out tabindex=-1 when active item disables/unmounts or all disable then re-enable", () => {
    const container = document.createElement("div");
    container.setAttribute("data-slot", "toggle-group");
    const items = ["a", "b", "c"].map((val) => {
      const btn = document.createElement("button");
      btn.setAttribute("data-slot", "toggle-group-item");
      btn.setAttribute("data-value", val);
      btn.textContent = val;
      container.appendChild(btn);
      return btn;
    });
    document.body.appendChild(container);

    const ctrl = createToggleGroupController({ defaultValue: "missing" });
    const handle = attachToggleGroup({ container, controller: ctrl });
    assert.equal(items[0]?.tabIndex, 0);

    // Disable active item "a" -> refresh promotes "b"
    if (items[0]) items[0].disabled = true;
    handle.refresh();
    assert.equal(items[1]?.tabIndex, 0);

    // Disable ALL items -> no throw, then re-enable "c" -> "c" gets tabIndex 0
    if (items[1]) items[1].disabled = true;
    if (items[2]) items[2].disabled = true;
    handle.refresh();
    assert.equal(items[0]?.tabIndex, -1);
    assert.equal(items[1]?.tabIndex, -1);
    assert.equal(items[2]?.tabIndex, -1);

    if (items[2]) items[2].disabled = false;
    handle.refresh();
    assert.equal(items[2]?.tabIndex, 0);
    handle.destroy();
  });

  test("[TEST-TG-STUCK-05] controlled Switch resyncs hidden input after form.reset() and clears internal invalid", async () => {
    const form = document.createElement("form");
    const button = document.createElement("button");
    button.setAttribute("aria-label", "Consent");
    const input = document.createElement("input");
    input.type = "checkbox";
    input.name = "consent";
    input.checked = true;
    input.defaultChecked = false;
    form.append(button, input);
    document.body.appendChild(form);

    const onCheckedChange = mock.fn();
    // Controlled Switch stays checked=true even if reset requests false
    const ctrl = createSwitchController({
      checked: true,
      defaultChecked: false,
      name: "consent",
      onCheckedChange,
    });
    const detach = attachSwitch({ button, input, controller: ctrl });

    ctrl.setInvalid(true);
    assert.equal(ctrl.getSwitchProps()["aria-invalid"], "true");

    form.reset();
    await new Promise((r) => queueMicrotask(() => r(undefined)));
    assert.equal(onCheckedChange.mock.calls.length, 1);
    assert.equal(onCheckedChange.mock.calls[0]?.arguments[0], false);
    // Hidden input must match controlled checked=true, not drift to browser's false!
    assert.equal(input.checked, true);
    assert.equal(ctrl.getSwitchProps()["aria-invalid"], undefined);
    detach();
  });

  test("[TEST-TG-STUCK-06] label wrapping switch and repeated Space/Enter toggle cleanly without double-toggle", () => {
    const label = document.createElement("label");
    const button = document.createElement("button");
    button.id = "wrapped-sw";
    label.htmlFor = "wrapped-sw";
    label.append("Enable ", button);
    document.body.appendChild(label);

    const onCheckedChange = mock.fn();
    const ctrl = createSwitchController({
      id: "wrapped-sw",
      onCheckedChange,
    });
    const detach = attachSwitch({ button, controller: ctrl });

    label.click();
    assert.equal(onCheckedChange.mock.calls.length, 1);

    for (let i = 0; i < 4; i += 1) {
      button.dispatchEvent(
        new KeyboardEvent("keydown", {
          key: "Enter",
          repeat: i > 0,
          bubbles: true,
          cancelable: true,
        }),
      );
    }
    assert.equal(onCheckedChange.mock.calls.length, 2);
    detach();
  });

  test("[TEST-TG-STUCK-07] forced single ToggleGroup allows switching away when active item becomes disabled", () => {
    const container = document.createElement("div");
    container.setAttribute("data-slot", "toggle-group");
    const a = document.createElement("button");
    a.setAttribute("data-slot", "toggle-group-item");
    a.setAttribute("data-value", "a");
    a.setAttribute("aria-pressed", "true");
    const b = document.createElement("button");
    b.setAttribute("data-slot", "toggle-group-item");
    b.setAttribute("data-value", "b");
    b.setAttribute("aria-pressed", "false");
    container.append(a, b);
    document.body.appendChild(container);

    const ctrl = createToggleGroupController({
      type: "single",
      deselectable: false,
      defaultValue: "a",
    });
    const handle = attachToggleGroup({ container, controller: ctrl });

    a.disabled = true;
    handle.refresh();
    assert.equal(b.tabIndex, 0);
    b.click();
    assert.equal(ctrl.store.get().singleValue, "b");
    handle.destroy();
  });

  test("[TEST-TG-STUCK-08] ToggleGroup inside <form> does not submit form on Enter", () => {
    const form = document.createElement("form");
    let submitted = false;
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      submitted = true;
    });
    const container = document.createElement("div");
    container.setAttribute("data-slot", "toggle-group");
    const item = document.createElement("button");
    item.setAttribute("data-slot", "toggle-group-item");
    item.setAttribute("data-value", "x");
    container.appendChild(item);
    form.appendChild(container);
    document.body.appendChild(form);

    const ctrl = createToggleGroupController();
    const handle = attachToggleGroup({ container, controller: ctrl });

    item.focus();
    item.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "Enter",
        bubbles: true,
        cancelable: true,
      }),
    );
    assert.equal(submitted, false);
    assert.equal(ctrl.store.get().singleValue, "x");
    handle.destroy();
  });
});
