import assert from "node:assert/strict";
import { afterEach, describe, test } from "node:test";
import { createToggle, initSwitch, initToggleGroup } from "../dist/index.js";

afterEach(() => {
  document.body.innerHTML = "";
});

describe("@zealakit/toggle-vanilla", () => {
  test("createToggle initializes declarative switch, toggle-button, and toggle-group", () => {
    const root = document.createElement("div");

    const sw = document.createElement("button");
    sw.setAttribute("data-toggle-switch", "");
    sw.setAttribute("data-default-checked", "true");
    sw.setAttribute("aria-label", "Wifi");

    const tb = document.createElement("button");
    tb.setAttribute("data-toggle-button", "");
    tb.textContent = "Pin";

    const grp = document.createElement("div");
    grp.setAttribute("data-toggle-group", "");
    grp.setAttribute("data-type", "single");
    grp.setAttribute("data-deselectable", "false");
    grp.setAttribute("data-default-value", "list");

    const i1 = document.createElement("button");
    i1.setAttribute("data-toggle-group-item", "");
    i1.setAttribute("data-value", "list");
    i1.textContent = "List";

    const i2 = document.createElement("button");
    i2.setAttribute("data-toggle-group-item", "");
    i2.setAttribute("data-value", "grid");
    i2.textContent = "Grid";

    grp.append(i1, i2);
    root.append(sw, tb, grp);
    document.body.appendChild(root);

    const toggle = createToggle({ root });

    assert.equal(sw.getAttribute("role"), "switch");
    assert.equal(sw.getAttribute("aria-checked"), "true");
    sw.click();
    assert.equal(sw.getAttribute("aria-checked"), "false");

    assert.equal(tb.getAttribute("aria-pressed"), "false");
    tb.click();
    assert.equal(tb.getAttribute("aria-pressed"), "true");
    assert.equal(tb.getAttribute("data-state"), "on");

    assert.equal(i1.getAttribute("aria-pressed"), "true");
    i1.click();
    // deselectable=false keeps list active
    assert.equal(i1.getAttribute("aria-pressed"), "true");
    i2.click();
    assert.equal(i1.getAttribute("aria-pressed"), "false");
    assert.equal(i2.getAttribute("aria-pressed"), "true");

    toggle.destroy();
  });

  test("initSwitch integrates with FormData and form.reset(); initToggleGroup supports refresh()", async () => {
    const form = document.createElement("form");
    const sw = document.createElement("button");
    sw.setAttribute("aria-label", "Alerts");
    form.appendChild(sw);
    document.body.appendChild(form);

    const swInst = initSwitch(sw, { name: "alerts", defaultChecked: false });
    assert.equal(new FormData(form).get("alerts"), null);
    sw.click();
    assert.equal(new FormData(form).get("alerts"), "on");

    form.reset();
    await new Promise((r) => queueMicrotask(() => r(undefined)));
    assert.equal(new FormData(form).get("alerts"), null);
    swInst.destroy();

    const grpEl = document.createElement("div");
    const b1 = document.createElement("button");
    b1.setAttribute("data-slot", "toggle-group-item");
    b1.setAttribute("data-value", "a");
    b1.textContent = "A";
    grpEl.appendChild(b1);
    document.body.appendChild(grpEl);

    const grpInst = initToggleGroup(grpEl);
    const b2 = document.createElement("button");
    b2.setAttribute("data-slot", "toggle-group-item");
    b2.setAttribute("data-value", "b");
    b2.textContent = "B";
    grpEl.appendChild(b2);
    grpInst.refresh();

    b1.focus();
    b1.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "ArrowRight",
        bubbles: true,
        cancelable: true,
      }),
    );
    assert.equal(document.activeElement, b2);

    // Disabling then re-enabling the group must not permanently disable non-disabled items
    grpInst.update({ disabled: true });
    assert.equal(b1.disabled, true);
    assert.equal(b2.disabled, true);
    grpInst.update({ disabled: false });
    assert.equal(b1.disabled, false);
    assert.equal(b2.disabled, false);

    grpInst.destroy();
  });

  test("createToggle initializes nested primitives when scope itself matches selector", () => {
    const outer = document.createElement("div");
    outer.setAttribute("data-toggle-group", "");
    outer.innerHTML = `
      <button data-toggle-group-item data-value="o1">O1</button>
      <div data-toggle-group>
        <button data-toggle-group-item data-value="i1">I1</button>
        <button data-toggle-group-item data-value="i2">I2</button>
      </div>
    `;
    document.body.appendChild(outer);

    const ctrl = createToggle(outer);
    const innerButtons = outer.querySelectorAll<HTMLButtonElement>(
      "[data-toggle-group] [data-toggle-group-item]",
    );
    innerButtons[0]?.click();
    assert.equal(innerButtons[0]?.getAttribute("aria-pressed"), "true");
    ctrl.destroy();
  });
});
