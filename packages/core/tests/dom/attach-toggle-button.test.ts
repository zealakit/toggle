import assert from "node:assert/strict";
import { afterEach, describe, test } from "node:test";
import { createToggleButtonController } from "../../dist/index.js";
import { attachToggleButton } from "../../dist/attach/index.js";

function syncButton(
  ctrl: ReturnType<typeof createToggleButtonController>,
  button: HTMLButtonElement,
) {
  const props = ctrl.getProps();
  button.type = props.type;
  button.setAttribute("aria-pressed", props["aria-pressed"]);
  button.setAttribute("data-state", props["data-state"]);
  button.disabled = Boolean(props.disabled);
  if (props["data-hovered"] !== undefined)
    button.setAttribute("data-hovered", "");
  else button.removeAttribute("data-hovered");
  if (props["data-pressed"] !== undefined)
    button.setAttribute("data-pressed", "");
  else button.removeAttribute("data-pressed");
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("@zealakit/toggle attachToggleButton (DOM)", () => {
  test("Space, Enter, and click toggle once; non-primary pointer and touch hover ignored", () => {
    const button = document.createElement("button");
    button.textContent = "Bold";
    document.body.appendChild(button);

    const ctrl = createToggleButtonController();
    syncButton(ctrl, button);
    const unsub = ctrl.store.subscribe(() => syncButton(ctrl, button));
    const detach = attachToggleButton({ button, controller: ctrl });

    button.dispatchEvent(
      new PointerEvent("pointerenter", { pointerType: "touch", bubbles: true }),
    );
    assert.equal(button.getAttribute("data-hovered"), null);

    button.dispatchEvent(
      new PointerEvent("pointerdown", {
        button: 2,
        isPrimary: true,
        bubbles: true,
      }),
    );
    assert.equal(button.getAttribute("data-pressed"), null);

    button.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: " ",
        bubbles: true,
        cancelable: true,
      }),
    );
    assert.equal(button.getAttribute("data-pressed"), "");
    button.dispatchEvent(
      new KeyboardEvent("keyup", { key: " ", bubbles: true, cancelable: true }),
    );
    assert.equal(button.getAttribute("aria-pressed"), "true");
    assert.equal(button.getAttribute("data-state"), "on");
    assert.equal(button.getAttribute("data-pressed"), null);

    button.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "Enter",
        bubbles: true,
        cancelable: true,
      }),
    );
    assert.equal(button.getAttribute("aria-pressed"), "false");

    button.click();
    assert.equal(button.getAttribute("aria-pressed"), "true");

    detach();
    unsub();
  });
});
