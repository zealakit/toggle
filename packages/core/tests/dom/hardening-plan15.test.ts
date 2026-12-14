import assert from "node:assert/strict";
import { test } from "node:test";
import { createSwitchController } from "../../dist/switch/controller.js";
import { attachSwitch } from "../../dist/dom/attach-switch.js";

test("[Plan15-§6] 100 idle switches register 0 active window pointer listeners", () => {
  const win = window;
  const origAdd = win.addEventListener.bind(win);
  let windowPointerAdds = 0;
  win.addEventListener = ((type: string, ...args: unknown[]) => {
    if (type === "pointerup" || type === "pointercancel") {
      windowPointerAdds += 1;
    }
    return origAdd(type, ...(args as [EventListenerOrEventListenerObject]));
  }) as typeof win.addEventListener;

  const cleanups: Array<() => void> = [];
  const buttons: HTMLButtonElement[] = [];
  try {
    for (let i = 0; i < 100; i += 1) {
      const button = document.createElement("button");
      document.body.append(button);
      buttons.push(button);
      const controller = createSwitchController({});
      cleanups.push(attachSwitch({ button, input: null, controller }));
    }
    assert.equal(windowPointerAdds, 0);
  } finally {
    for (const c of cleanups) c();
    for (const b of buttons) b.remove();
    win.addEventListener = origAdd;
  }
});
