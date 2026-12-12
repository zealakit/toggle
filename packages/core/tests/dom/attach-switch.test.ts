import assert from "node:assert/strict";
import { afterEach, describe, mock, test } from "node:test";
import { createSwitchController } from "../../dist/index.js";
import { attachSwitch } from "../../dist/attach/index.js";

function syncSwitchDom(
  ctrl: ReturnType<typeof createSwitchController>,
  button: HTMLButtonElement,
  input: HTMLInputElement | null,
) {
  const props = ctrl.getSwitchProps();
  button.type = props.type;
  button.setAttribute("role", props.role);
  button.setAttribute("aria-checked", props["aria-checked"]);
  button.disabled = Boolean(props.disabled);
  button.setAttribute("data-state", props["data-state"]);
  if (props["aria-invalid"]) button.setAttribute("aria-invalid", "true");
  else button.removeAttribute("aria-invalid");
  if (props["data-hovered"] !== undefined)
    button.setAttribute("data-hovered", "");
  else button.removeAttribute("data-hovered");
  if (props["data-pressed"] !== undefined)
    button.setAttribute("data-pressed", "");
  else button.removeAttribute("data-pressed");
  if (props["data-focus-visible"] !== undefined)
    button.setAttribute("data-focus-visible", "");
  else button.removeAttribute("data-focus-visible");

  const inputProps = ctrl.getSwitchInputProps();
  if (input && inputProps) {
    input.type = "checkbox";
    input.tabIndex = -1;
    input.checked = inputProps.checked;
    input.value = inputProps.value;
    input.required = Boolean(inputProps.required);
    input.disabled = Boolean(inputProps.disabled);
    if (inputProps.name !== undefined) input.name = inputProps.name;
    if (inputProps.form !== undefined)
      input.setAttribute("form", inputProps.form);
  }
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("@zealakit/toggle attachSwitch (DOM)", () => {
  test("Space, Enter, and click toggle once without submitting parent form", () => {
    const form = document.createElement("form");
    let submitted = false;
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      submitted = true;
    });

    const button = document.createElement("button");
    button.setAttribute("aria-label", "Dark mode");
    form.appendChild(button);
    document.body.appendChild(form);

    const ctrl = createSwitchController();
    syncSwitchDom(ctrl, button, null);
    const unsub = ctrl.store.subscribe(() => syncSwitchDom(ctrl, button, null));
    const detach = attachSwitch({ button, controller: ctrl });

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
    assert.equal(button.getAttribute("aria-checked"), "true");
    assert.equal(button.getAttribute("data-pressed"), null);

    button.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "Enter",
        bubbles: true,
        cancelable: true,
      }),
    );
    assert.equal(button.getAttribute("aria-checked"), "false");
    assert.equal(submitted, false);

    // Held repeat key does not oscillate
    button.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "Enter",
        repeat: true,
        bubbles: true,
        cancelable: true,
      }),
    );
    assert.equal(button.getAttribute("aria-checked"), "false");

    button.click();
    assert.equal(button.getAttribute("aria-checked"), "true");

    detach();
    unsub();
  });

  test("FormData, readOnly preservation, constraint validation, and form.reset()", async () => {
    const form = document.createElement("form");
    const button = document.createElement("button");
    button.setAttribute("aria-label", "Accept");
    const input = document.createElement("input");
    form.append(button, input);
    document.body.appendChild(form);

    const ctrl = createSwitchController({
      name: "accept",
      required: true,
      defaultChecked: false,
    });
    syncSwitchDom(ctrl, button, input);
    const unsub = ctrl.store.subscribe(() =>
      syncSwitchDom(ctrl, button, input),
    );
    const detach = attachSwitch({ button, input, controller: ctrl });

    assert.equal(new FormData(form).get("accept"), null);
    assert.equal(form.checkValidity(), false);
    assert.equal(button.getAttribute("aria-invalid"), "true");
    assert.equal(document.activeElement, button);

    button.click();
    assert.equal(new FormData(form).get("accept"), "on");
    assert.equal(form.checkValidity(), true);
    assert.equal(button.getAttribute("aria-invalid"), null);

    form.reset();
    await new Promise((r) => queueMicrotask(() => r(undefined)));
    assert.equal(button.getAttribute("aria-checked"), "false");
    assert.equal(new FormData(form).get("accept"), null);

    // readOnly checked still submits FormData
    ctrl.setChecked(true);
    ctrl.sync({ name: "accept", required: true, readOnly: true });
    syncSwitchDom(ctrl, button, input);
    assert.equal(new FormData(form).get("accept"), "on");

    detach();
    unsub();
  });

  test("<label for> click toggles switch and cleanup is idempotent", () => {
    const label = document.createElement("label");
    label.htmlFor = "sw-lbl";
    label.textContent = "Notifications";
    const button = document.createElement("button");
    button.id = "sw-lbl";
    document.body.append(label, button);

    const onCheckedChange = mock.fn();
    const ctrl = createSwitchController({ id: "sw-lbl", onCheckedChange });
    syncSwitchDom(ctrl, button, null);
    const detach = attachSwitch({ button, controller: ctrl });

    label.click();
    assert.equal(onCheckedChange.mock.calls.length, 1);

    detach();
    detach();
    label.click();
    assert.equal(onCheckedChange.mock.calls.length, 1);
  });

  test("controlled Switch announces only when parent commits checked change", async () => {
    const announced: boolean[] = [];
    const button = document.createElement("button");
    button.setAttribute("aria-label", "Controlled switch");
    document.body.appendChild(button);

    let accept = false;
    let current = false;
    const announceFn = (next: boolean) => {
      announced.push(next);
      return next ? "On" : "Off";
    };
    const ctrl = createSwitchController({
      checked: current,
      announce: announceFn,
      onCheckedChange: (next) => {
        if (!accept) return;
        current = next;
        queueMicrotask(() => {
          ctrl.sync({ checked: current, announce: announceFn });
        });
      },
    });
    syncSwitchDom(ctrl, button, null);
    const detach = attachSwitch({ button, controller: ctrl });

    // Rejected controlled click: no announcement
    button.click();
    await Promise.resolve();
    assert.deepEqual(announced, []);

    // Accepted controlled click: announces once on commit
    accept = true;
    button.click();
    await Promise.resolve();
    assert.deepEqual(announced, [true]);

    detach();
  });
});
