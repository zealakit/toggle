import {
  createToggleButtonController,
  type ToggleButtonController,
  type ToggleButtonOptions,
} from "@zealakit/toggle";
import { attachToggleButton } from "@zealakit/toggle/attach";
import { parseBoolAttr, readAriaAttrs, syncElementProps } from "./dom.js";

export type ToggleButtonInstance = {
  readonly root: HTMLButtonElement;
  readonly controller: ToggleButtonController;
  readonly setPressed: (pressed: boolean) => void;
  readonly update: (options: ToggleButtonOptions) => void;
  readonly destroy: () => void;
};

const BUTTON_KEYS = [
  "type",
  "aria-pressed",
  "disabled",
  "aria-label",
  "aria-labelledby",
  "aria-describedby",
  "data-slot",
  "data-state",
  "data-hovered",
  "data-pressed",
  "data-focus-visible",
  "data-disabled",
] as const;

function readDeclarativeOptions(root: HTMLElement): ToggleButtonOptions {
  const defaultPressed = parseBoolAttr(root, "data-default-pressed");
  const disabled = parseBoolAttr(root, "data-disabled");
  return {
    ...(defaultPressed !== undefined ? { defaultPressed } : {}),
    ...(disabled !== undefined ? { disabled } : {}),
    ...readAriaAttrs(root),
  };
}

export function initToggleButton(
  root: HTMLButtonElement,
  options: ToggleButtonOptions = {},
): ToggleButtonInstance {
  let currentOptions: ToggleButtonOptions = {
    ...readDeclarativeOptions(root),
    ...options,
  };
  const controller = createToggleButtonController(currentOptions);

  const syncDom = (): void => {
    syncElementProps(root, controller.getProps(), BUTTON_KEYS);
  };

  syncDom();
  const unsub = controller.store.subscribe(syncDom);
  const detach = attachToggleButton({ button: root, controller });

  let destroyed = false;
  return {
    root,
    controller,
    setPressed: (pressed) => controller.setPressed(pressed),
    update(nextOptions) {
      if (destroyed) return;
      currentOptions = { ...currentOptions, ...nextOptions };
      controller.sync(currentOptions);
      syncDom();
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      detach();
      unsub();
    },
  };
}
