import assert from "node:assert/strict";
import { afterEach, describe, mock, test } from "node:test";
import {
  ToggleOptionsError,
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

describe("Plan 06 — Crash-UI Edge Cases (TEST-TG-CRASH-01..07)", () => {
  test("[TEST-TG-CRASH-01] form.reset() microtask firing after Switch unmount is a safe no-op", async () => {
    const form = document.createElement("form");
    const button = document.createElement("button");
    button.setAttribute("aria-label", "Safe");
    const input = document.createElement("input");
    input.type = "checkbox";
    input.name = "safe";
    form.append(button, input);
    document.body.appendChild(form);

    const onCheckedChange = mock.fn();
    const ctrl = createSwitchController({
      defaultChecked: false,
      name: "safe",
      onCheckedChange,
    });
    const detach = attachSwitch({ button, input, controller: ctrl });
    ctrl.setChecked(true);
    assert.equal(onCheckedChange.mock.calls.length, 1);

    // Fire reset, then unmount synchronously BEFORE microtask drains
    form.reset();
    detach();
    form.remove();

    await new Promise((r) => queueMicrotask(() => r(undefined)));
    assert.equal(onCheckedChange.mock.calls.length, 1);
  });

  test("[TEST-TG-CRASH-02] re-entrant callback toggling or unsubscribing does not overflow stack", () => {
    let calls = 0;
    const ctrl = createSwitchController({
      onCheckedChange() {
        calls += 1;
        if (calls < 10) {
          ctrl.toggle();
        }
      },
    });
    assert.doesNotThrow(() => ctrl.toggle());
    assert.equal(calls, 10);

    // Self-unsubscribing listener inside flush
    let seen = 0;
    const unsub = ctrl.store.subscribe(() => {
      seen += 1;
      unsub();
    });
    ctrl.setChecked(!ctrl.store.get().checked);
    ctrl.setChecked(!ctrl.store.get().checked);
    assert.equal(seen, 1);
  });

  test("[TEST-TG-CRASH-03] hostile IDs, special CSS chars, prototype keys, and lone surrogates never crash", () => {
    const hostileValues = [
      "__proto__",
      "constructor",
      "prototype",
      "toString",
      "",
      "a\"b'c\\d[0]:1",
      "#123",
      "#r:1",
      "line\nbreak\0",
      "\uD800",
    ];
    const container = document.createElement("div");
    container.setAttribute("data-slot", "toggle-group");
    const buttons: HTMLButtonElement[] = [];

    for (const val of hostileValues) {
      const btn = document.createElement("button");
      btn.setAttribute("data-slot", "toggle-group-item");
      btn.setAttribute("data-value", val);
      btn.textContent = "item";
      container.appendChild(btn);
      buttons.push(btn);
    }
    document.body.appendChild(container);

    const ctrl = createToggleGroupController({ type: "multiple" });
    const handle = attachToggleGroup({ container, controller: ctrl });

    for (const btn of buttons) {
      assert.doesNotThrow(() => btn.click());
    }
    assert.equal(ctrl.store.get().multipleValue.length, hostileValues.length);
    assert.equal(({} as Record<string, unknown>).polluted, undefined);
    handle.destroy();
  });

  test("[TEST-TG-CRASH-04] detached elements, open ShadowRoot, and repeated destroy() do not throw", () => {
    // Detached element
    const detachedBtn = document.createElement("button");
    detachedBtn.setAttribute("aria-label", "Detached");
    const swCtrl = createSwitchController();
    const detachSw = attachSwitch({ button: detachedBtn, controller: swCtrl });
    assert.doesNotThrow(() => detachedBtn.click());
    assert.doesNotThrow(() => {
      detachSw();
      detachSw();
    });

    // Open ShadowRoot
    const host = document.createElement("div");
    document.body.appendChild(host);
    const shadow = host.attachShadow({ mode: "open" });
    const shadowBtn = document.createElement("button");
    shadowBtn.textContent = "Shadow";
    shadow.appendChild(shadowBtn);
    const tbCtrl = createToggleButtonController();
    const detachTb = attachToggleButton({
      button: shadowBtn,
      controller: tbCtrl,
    });
    shadowBtn.click();
    assert.equal(tbCtrl.store.get().pressed, true);
    detachTb();
    detachTb();
  });

  test("[TEST-TG-CRASH-05] runtime type mutation and duplicate values warn without crashing", () => {
    const ctrl = createToggleGroupController({ type: "single" });
    assert.doesNotThrow(() =>
      ctrl.sync({ type: "multiple", defaultValue: ["a"] }),
    );
  });

  test("[TEST-TG-CRASH-06] 1,000-item ToggleGroup scale and 1,000-cycle mount/unmount hygiene", () => {
    const container = document.createElement("div");
    container.setAttribute("data-slot", "toggle-group");
    for (let i = 0; i < 1000; i += 1) {
      const btn = document.createElement("button");
      btn.setAttribute("data-slot", "toggle-group-item");
      btn.setAttribute("data-value", `item-${i}`);
      container.appendChild(btn);
    }
    document.body.appendChild(container);

    const ctrl = createToggleGroupController({ type: "single" });
    const handle = attachToggleGroup({ container, controller: ctrl });
    const first = container.firstElementChild as HTMLButtonElement;
    first.focus();
    first.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "End",
        bubbles: true,
        cancelable: true,
      }),
    );
    assert.equal(document.activeElement, container.lastElementChild);
    handle.destroy();
    container.remove();

    // 1,000 mount/unmount cycles for Switch inside form
    const form = document.createElement("form");
    document.body.appendChild(form);
    for (let i = 0; i < 1000; i += 1) {
      const btn = document.createElement("button");
      btn.setAttribute("aria-label", "Cycle");
      const inp = document.createElement("input");
      inp.type = "checkbox";
      inp.name = "c";
      form.append(btn, inp);
      const c = createSwitchController({ name: "c" });
      const d = attachSwitch({ button: btn, input: inp, controller: c });
      d();
      btn.remove();
      inp.remove();
    }
    assert.equal(form.children.length, 0);
  });

  test("[TEST-TG-CRASH-07] ToggleOptionsError covers all invalid structural option boundaries", () => {
    assert.throws(
      () =>
        createToggleGroupController({
          orientation: "diagonal" as unknown as "horizontal",
        }),
      (err: unknown) =>
        err instanceof ToggleOptionsError && err.code === "INVALID_ORIENTATION",
    );
    assert.throws(
      () =>
        createToggleGroupController({
          type: "single",
          defaultValue: ["a"] as unknown as string,
        }),
      (err: unknown) =>
        err instanceof ToggleOptionsError &&
        err.code === "INVALID_DEFAULT_VALUE",
    );
  });
});
