import assert from "node:assert/strict";
import { afterEach, describe, test } from "node:test";
import {
  createToggleGroupController,
  type ToggleGroupOptions,
} from "../../dist/index.js";
import { attachToggleGroup } from "../../dist/attach/index.js";

function mountGroup(
  items: Array<{ value: string; disabled?: boolean }>,
  options: ToggleGroupOptions = {},
) {
  const container = document.createElement("div");
  const ctrl = createToggleGroupController(options);
  const buttons: HTMLButtonElement[] = [];

  const syncDom = () => {
    const gProps = ctrl.getGroupProps();
    container.setAttribute("role", gProps.role);
    container.setAttribute("data-slot", gProps["data-slot"]);
    container.setAttribute("data-orientation", gProps["data-orientation"]);
    for (let i = 0; i < items.length; i += 1) {
      const def = items[i];
      const btn = buttons[i];
      if (!def || !btn) continue;
      const p = ctrl.getItemProps(def);
      btn.type = p.type;
      btn.setAttribute("aria-pressed", p["aria-pressed"]);
      btn.setAttribute("data-slot", p["data-slot"]);
      btn.setAttribute("data-state", p["data-state"]);
      btn.setAttribute("data-value", p["data-value"]);
      btn.disabled = Boolean(p.disabled);
    }
  };

  for (const item of items) {
    const btn = document.createElement("button");
    btn.textContent = item.value;
    buttons.push(btn);
    container.appendChild(btn);
  }
  document.body.appendChild(container);
  syncDom();
  const unsub = ctrl.store.subscribe(syncDom);
  const handle = attachToggleGroup({ container, controller: ctrl });
  return {
    container,
    ctrl,
    buttons,
    syncDom,
    handle,
    destroy: () => {
      handle.destroy();
      unsub();
    },
  };
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("@zealakit/toggle attachToggleGroup (DOM)", () => {
  test("horizontal navigation skips disabled items, wraps, and does not auto-select", () => {
    const { container, buttons, destroy } = mountGroup(
      [
        { value: "left" },
        { value: "center", disabled: true },
        { value: "right" },
      ],
      { orientation: "horizontal", wrap: true, defaultValue: "right" },
    );

    // Initial tab stop prefers selected item ("right")
    assert.equal(buttons[0]?.tabIndex, -1);
    assert.equal(buttons[2]?.tabIndex, 0);

    buttons[2]?.focus();
    buttons[2]?.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "ArrowRight",
        bubbles: true,
        cancelable: true,
      }),
    );
    assert.equal(document.activeElement, buttons[0]);
    // Arrow movement does not change selection
    assert.equal(buttons[0]?.getAttribute("aria-pressed"), "false");
    assert.equal(buttons[2]?.getAttribute("aria-pressed"), "true");

    // ArrowRight skips disabled "center" -> "right"
    buttons[0]?.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "ArrowRight",
        bubbles: true,
        cancelable: true,
      }),
    );
    assert.equal(document.activeElement, buttons[2]);

    // Space toggles focused item
    buttons[2]?.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: " ",
        bubbles: true,
        cancelable: true,
      }),
    );
    buttons[2]?.dispatchEvent(
      new KeyboardEvent("keyup", {
        key: " ",
        bubbles: true,
        cancelable: true,
      }),
    );
    assert.equal(buttons[2]?.getAttribute("aria-pressed"), "false");
    assert.equal(container.getAttribute("role"), "group");

    destroy();
  });

  test("vertical orientation, wrap: false, and Home/End", () => {
    const { buttons, destroy } = mountGroup(
      [{ value: "top" }, { value: "mid" }, { value: "bot" }],
      { orientation: "vertical", wrap: false },
    );

    buttons[0]?.focus();
    buttons[0]?.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "ArrowUp",
        bubbles: true,
        cancelable: true,
      }),
    );
    assert.equal(document.activeElement, buttons[0]);

    buttons[0]?.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "End",
        bubbles: true,
        cancelable: true,
      }),
    );
    assert.equal(document.activeElement, buttons[2]);

    buttons[2]?.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "Home",
        bubbles: true,
        cancelable: true,
      }),
    );
    assert.equal(document.activeElement, buttons[0]);

    destroy();
  });

  test("nested ToggleGroup isolates arrow navigation from ancestor group", () => {
    const outer = mountGroup([{ value: "o1" }, { value: "o2" }]);
    const inner = mountGroup([{ value: "i1" }, { value: "i2" }]);
    outer.container.appendChild(inner.container);
    outer.handle.refresh();

    inner.buttons[0]?.focus();
    inner.buttons[0]?.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "ArrowRight",
        bubbles: true,
        cancelable: true,
      }),
    );
    assert.equal(document.activeElement, inner.buttons[1]);
    assert.equal(outer.buttons[0]?.tabIndex, 0);

    inner.destroy();
    outer.destroy();
  });

  test("multiple mode does not fire spurious announcements when value does not change", () => {
    const announced: Array<string | string[] | null> = [];
    const controlled = mountGroup([{ value: "bold" }, { value: "italic" }], {
      type: "multiple",
      value: ["bold"],
      announce: (next) => {
        announced.push(next);
        return `selected ${Array.isArray(next) ? next.join(",") : String(next)}`;
      },
    });

    // Controlled value is not updated by onValueChange -> store value stays unchanged
    controlled.buttons[0]?.click();
    controlled.buttons[1]?.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "Enter",
        bubbles: true,
        cancelable: true,
      }),
    );
    controlled.buttons[1]?.dispatchEvent(
      new KeyboardEvent("keyup", {
        key: " ",
        bubbles: true,
        cancelable: true,
      }),
    );
    assert.equal(announced.length, 0);
    controlled.destroy();

    const uncontrolled = mountGroup(
      [{ value: "bold" }, { value: "italic", disabled: true }],
      {
        type: "multiple",
        defaultValue: ["bold"],
        announce: (next) => {
          announced.push(next);
          return `selected ${Array.isArray(next) ? next.join(",") : String(next)}`;
        },
      },
    );

    // Disabled item does not change value -> no announcement
    uncontrolled.buttons[1]?.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "Enter",
        bubbles: true,
        cancelable: true,
      }),
    );
    assert.equal(announced.length, 0);

    // Enabled item changes value -> announces once
    uncontrolled.buttons[0]?.click();
    assert.equal(announced.length, 1);
    assert.deepEqual(announced[0], []);
    uncontrolled.destroy();
  });

  test("controlled ToggleGroup announces when parent commits new value", async () => {
    const announced: Array<string | string[] | null> = [];
    let current: string[] = ["bold"];
    const group = mountGroup([{ value: "bold" }, { value: "italic" }], {
      type: "multiple",
      value: current,
      announce: (next) => {
        announced.push(next);
        return `selected ${Array.isArray(next) ? next.join(",") : String(next)}`;
      },
      onValueChange: (next) => {
        current = next;
        queueMicrotask(() => {
          group.ctrl.sync({
            type: "multiple",
            value: current,
            announce: (v) => {
              announced.push(v);
              return `selected ${Array.isArray(v) ? v.join(",") : String(v)}`;
            },
          });
        });
      },
    });

    group.buttons[1]?.click();
    await Promise.resolve();
    assert.equal(announced.length, 1);
    assert.deepEqual(announced[0], ["bold", "italic"]);
    group.destroy();
  });

  test("refresh reconfigures rovingFocus on orientation/rovingFocus change and preserves cross-axis key bubbling", () => {
    const parentReceived: string[] = [];
    const wrapper = document.createElement("div");
    wrapper.addEventListener("keydown", (e) => {
      parentReceived.push(e.key);
    });
    document.body.appendChild(wrapper);

    const group = mountGroup([{ value: "a" }, { value: "b" }], {
      orientation: "horizontal",
      rovingFocus: true,
    });
    wrapper.appendChild(group.container);

    // Horizontal group should NOT swallow ArrowDown from ancestor
    group.buttons[0]?.focus();
    group.buttons[0]?.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "ArrowDown",
        bubbles: true,
        cancelable: true,
      }),
    );
    assert.deepEqual(parentReceived, ["ArrowDown"]);

    // Switch to vertical and refresh: ArrowDown should now move focus and stop propagation
    group.ctrl.sync({ orientation: "vertical", rovingFocus: true });
    group.handle.refresh();
    group.buttons[0]?.focus();
    group.buttons[0]?.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "ArrowDown",
        bubbles: true,
        cancelable: true,
      }),
    );
    assert.equal(document.activeElement, group.buttons[1]);
    assert.deepEqual(parentReceived, ["ArrowDown"]);

    // Disable rovingFocus and refresh: all enabled items become tabIndex=0
    group.ctrl.sync({ orientation: "vertical", rovingFocus: false });
    group.handle.refresh();
    assert.equal(group.buttons[0]?.tabIndex, 0);
    assert.equal(group.buttons[1]?.tabIndex, 0);

    group.destroy();
  });
});
