import assert from "node:assert/strict";
import { afterEach, describe, test } from "node:test";
import { createToggle, initSwitch, initToggleGroup } from "../dist/index.js";

afterEach(() => {
  document.body.innerHTML = "";
});

describe("@zealakit/toggle-vanilla hardening edge cases", () => {
  test("createToggle(null), repeated destroy()/refresh(), and destroy() cleans up hidden input", () => {
    const nullCtrl = createToggle(null);
    assert.doesNotThrow(() => {
      nullCtrl.refresh();
      nullCtrl.destroy();
      nullCtrl.destroy();
    });

    const form = document.createElement("form");
    const sw = document.createElement("button");
    sw.setAttribute("aria-label", "Opt");
    form.appendChild(sw);
    document.body.appendChild(form);

    const inst = initSwitch(sw, { name: "opt", defaultChecked: true });
    assert.notEqual(form.querySelector('[data-slot="switch-input"]'), null);
    inst.destroy();
    inst.destroy();
    assert.equal(form.querySelector('[data-slot="switch-input"]'), null);
  });

  test("hostile item values (__proto__, quotes, brackets) work in initToggleGroup", () => {
    const grp = document.createElement("div");
    for (const val of ["__proto__", "constructor", 'x"y[0]:1', "\uD800"]) {
      const b = document.createElement("button");
      b.setAttribute("data-slot", "toggle-group-item");
      b.setAttribute("data-value", val);
      b.textContent = "item";
      grp.appendChild(b);
    }
    document.body.appendChild(grp);
    const inst = initToggleGroup(grp, { type: "multiple" });
    for (const btn of Array.from(grp.querySelectorAll("button"))) {
      btn.click();
    }
    assert.equal(inst.controller.store.get().multipleValue.length, 4);
    inst.destroy();
  });
});
