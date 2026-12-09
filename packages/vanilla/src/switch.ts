import {
  TOGGLE_SLOTS,
  createSwitchController,
  visuallyHiddenStyle,
  type SwitchController,
  type SwitchOptions,
} from "@zealakit/toggle";
import { attachSwitch } from "@zealakit/toggle/attach";
import { parseBoolAttr, syncElementProps } from "./dom.js";

export type SwitchInstance = {
  readonly root: HTMLElement;
  readonly button: HTMLButtonElement;
  readonly controller: SwitchController;
  readonly setChecked: (checked: boolean) => void;
  readonly update: (options: SwitchOptions) => void;
  readonly destroy: () => void;
};

const SWITCH_KEYS = [
  "type",
  "role",
  "aria-checked",
  "disabled",
  "aria-readonly",
  "aria-required",
  "aria-invalid",
  "aria-label",
  "aria-labelledby",
  "aria-describedby",
  "data-slot",
  "data-state",
  "data-checked",
  "data-disabled",
  "data-readonly",
  "data-required",
  "data-invalid",
  "data-hovered",
  "data-pressed",
  "data-focus-visible",
] as const;

const THUMB_KEYS = [
  "aria-hidden",
  "data-slot",
  "data-state",
  "data-checked",
  "data-disabled",
  "data-readonly",
  "data-required",
  "data-invalid",
  "data-hovered",
  "data-pressed",
] as const;

const INPUT_KEYS = [
  "type",
  "tabindex",
  "aria-hidden",
  "checked",
  "value",
  "data-slot",
  "name",
  "form",
  "required",
  "disabled",
] as const;

function readDeclarativeOptions(root: HTMLElement): SwitchOptions {
  const defaultChecked = parseBoolAttr(root, "data-default-checked");
  const disabled = parseBoolAttr(root, "data-disabled");
  const readOnly = parseBoolAttr(root, "data-readonly");
  const required = parseBoolAttr(root, "data-required");
  const invalid = parseBoolAttr(root, "data-invalid");
  const name = root.getAttribute("data-name") ?? undefined;
  const value = root.getAttribute("data-value") ?? undefined;
  const form = root.getAttribute("data-form") ?? undefined;

  return {
    ...(defaultChecked !== undefined ? { defaultChecked } : {}),
    ...(disabled !== undefined ? { disabled } : {}),
    ...(readOnly !== undefined ? { readOnly } : {}),
    ...(required !== undefined ? { required } : {}),
    ...(invalid !== undefined ? { invalid } : {}),
    ...(name !== undefined ? { name } : {}),
    ...(value !== undefined ? { value } : {}),
    ...(form !== undefined ? { form } : {}),
  };
}

export function initSwitch(
  root: HTMLElement,
  options: SwitchOptions = {},
): SwitchInstance {
  const mergedOptions: SwitchOptions = {
    ...readDeclarativeOptions(root),
    ...options,
  };
  const button =
    root instanceof HTMLButtonElement
      ? root
      : (root.querySelector<HTMLButtonElement>(
          `[data-slot="${TOGGLE_SLOTS.switch}"]`,
        ) ?? (root as HTMLButtonElement));
  const thumb = root.querySelector<HTMLElement>(
    `[data-slot="${TOGGLE_SLOTS.switchThumb}"]`,
  );

  const controller = createSwitchController(mergedOptions);
  let input: HTMLInputElement | null = null;
  let createdInput = false;
  let detach: (() => void) | null = null;

  const ensureInput = (): HTMLInputElement | null => {
    const inputProps = controller.getSwitchInputProps();
    if (inputProps === null) {
      if (createdInput && input !== null) {
        input.remove();
        input = null;
        createdInput = false;
      }
      return null;
    }
    if (input === null) {
      const existing = root.querySelector<HTMLInputElement>(
        `[data-slot="${TOGGLE_SLOTS.switchInput}"]`,
      );
      if (existing !== null) {
        input = existing;
      } else {
        input = root.ownerDocument.createElement("input");
        Object.assign(input.style, visuallyHiddenStyle);
        if (root === button) {
          button.after(input);
        } else {
          root.appendChild(input);
        }
        createdInput = true;
      }
    }
    return input;
  };

  const syncDom = (): void => {
    syncElementProps(button, controller.getSwitchProps(), SWITCH_KEYS);
    if (thumb !== null) {
      syncElementProps(thumb, controller.getSwitchThumbProps(), THUMB_KEYS);
    }
    const currentInput = ensureInput();
    const inputProps = controller.getSwitchInputProps();
    if (currentInput !== null && inputProps !== null) {
      syncElementProps(currentInput, inputProps, INPUT_KEYS);
    }
  };

  const reattach = (): void => {
    detach?.();
    syncDom();
    detach = attachSwitch({ button, input, controller });
  };

  const unsub = controller.store.subscribe(syncDom);
  reattach();

  let destroyed = false;
  return {
    root,
    button,
    controller,
    setChecked: (checked) => controller.setChecked(checked),
    update(nextOptions) {
      if (destroyed) return;
      const hadInput = input !== null;
      controller.sync(nextOptions);
      const needsInput = controller.shouldRenderInput();
      if (hadInput !== needsInput) {
        reattach();
      } else {
        syncDom();
      }
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      detach?.();
      detach = null;
      unsub();
      if (createdInput && input !== null) {
        input.remove();
        input = null;
      }
    },
  };
}
