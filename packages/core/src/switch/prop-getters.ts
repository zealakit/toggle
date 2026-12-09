import {
  TOGGLE_SLOTS,
  boolAttr,
} from "../attributes/index.js";
import { visuallyHiddenStyle } from "../shared/index.js";
import type { ResolvedSwitchOptions } from "./options.js";
import type { SwitchState } from "./state.js";

export type SwitchButtonProps = {
  readonly type: "button";
  readonly role: "switch";
  readonly "aria-checked": "true" | "false";
  readonly id?: string;
  readonly disabled?: true;
  readonly "aria-readonly"?: "true";
  readonly "aria-required"?: "true";
  readonly "aria-invalid"?: "true";
  readonly "aria-label"?: string;
  readonly "aria-labelledby"?: string;
  readonly "aria-describedby"?: string;
  readonly "data-slot": "switch";
  readonly "data-state": "checked" | "unchecked";
  readonly "data-checked"?: "";
  readonly "data-disabled"?: "";
  readonly "data-readonly"?: "";
  readonly "data-required"?: "";
  readonly "data-invalid"?: "";
  readonly "data-hovered"?: "";
  readonly "data-pressed"?: "";
  readonly "data-focus-visible"?: "";
};

export type SwitchThumbProps = {
  readonly "aria-hidden": "true";
  readonly "data-slot": "switch-thumb";
  readonly "data-state": "checked" | "unchecked";
  readonly "data-checked"?: "";
  readonly "data-disabled"?: "";
  readonly "data-readonly"?: "";
  readonly "data-required"?: "";
  readonly "data-invalid"?: "";
  readonly "data-hovered"?: "";
  readonly "data-pressed"?: "";
};

export type SwitchInputProps = {
  readonly type: "checkbox";
  readonly tabindex: -1;
  readonly "aria-hidden": "true";
  readonly style: typeof visuallyHiddenStyle;
  readonly checked: boolean;
  readonly value: string;
  readonly "data-slot": "switch-input";
  readonly name?: string;
  readonly form?: string;
  readonly required?: true;
  readonly disabled?: true;
};

export function getSwitchProps(
  state: SwitchState,
  resolved: ResolvedSwitchOptions,
): SwitchButtonProps {
  const isInvalid = state.invalid || state.invalidProp;
  const dataChecked = boolAttr(state.checked);
  const dataDisabled = boolAttr(resolved.disabled);
  const dataReadonly = boolAttr(resolved.readOnly);
  const dataRequired = boolAttr(resolved.required);
  const dataInvalid = boolAttr(isInvalid);
  const dataHovered = boolAttr(state.hovered);
  const dataPressed = boolAttr(state.pressed);
  const dataFocusVisible = boolAttr(state.focusVisible);

  return {
    type: "button",
    role: "switch",
    "aria-checked": state.checked ? "true" : "false",
    ...(resolved.id !== undefined ? { id: resolved.id } : {}),
    ...(resolved.disabled ? { disabled: true as const } : {}),
    ...(resolved.readOnly ? { "aria-readonly": "true" as const } : {}),
    ...(resolved.required ? { "aria-required": "true" as const } : {}),
    ...(isInvalid ? { "aria-invalid": "true" as const } : {}),
    ...(resolved.ariaLabel !== undefined
      ? { "aria-label": resolved.ariaLabel }
      : {}),
    ...(resolved.ariaLabelledBy !== undefined
      ? { "aria-labelledby": resolved.ariaLabelledBy }
      : {}),
    ...(resolved.ariaDescribedBy !== undefined
      ? { "aria-describedby": resolved.ariaDescribedBy }
      : {}),
    "data-slot": TOGGLE_SLOTS.switch,
    "data-state": state.checked ? "checked" : "unchecked",
    ...(dataChecked !== undefined ? { "data-checked": dataChecked } : {}),
    ...(dataDisabled !== undefined ? { "data-disabled": dataDisabled } : {}),
    ...(dataReadonly !== undefined ? { "data-readonly": dataReadonly } : {}),
    ...(dataRequired !== undefined ? { "data-required": dataRequired } : {}),
    ...(dataInvalid !== undefined ? { "data-invalid": dataInvalid } : {}),
    ...(dataHovered !== undefined ? { "data-hovered": dataHovered } : {}),
    ...(dataPressed !== undefined ? { "data-pressed": dataPressed } : {}),
    ...(dataFocusVisible !== undefined
      ? { "data-focus-visible": dataFocusVisible }
      : {}),
  };
}

export function getSwitchThumbProps(
  state: SwitchState,
  resolved: ResolvedSwitchOptions,
): SwitchThumbProps {
  const isInvalid = state.invalid || state.invalidProp;
  const dataChecked = boolAttr(state.checked);
  const dataDisabled = boolAttr(resolved.disabled);
  const dataReadonly = boolAttr(resolved.readOnly);
  const dataRequired = boolAttr(resolved.required);
  const dataInvalid = boolAttr(isInvalid);
  const dataHovered = boolAttr(state.hovered);
  const dataPressed = boolAttr(state.pressed);

  return {
    "aria-hidden": "true",
    "data-slot": TOGGLE_SLOTS.switchThumb,
    "data-state": state.checked ? "checked" : "unchecked",
    ...(dataChecked !== undefined ? { "data-checked": dataChecked } : {}),
    ...(dataDisabled !== undefined ? { "data-disabled": dataDisabled } : {}),
    ...(dataReadonly !== undefined ? { "data-readonly": dataReadonly } : {}),
    ...(dataRequired !== undefined ? { "data-required": dataRequired } : {}),
    ...(dataInvalid !== undefined ? { "data-invalid": dataInvalid } : {}),
    ...(dataHovered !== undefined ? { "data-hovered": dataHovered } : {}),
    ...(dataPressed !== undefined ? { "data-pressed": dataPressed } : {}),
  };
}

export function getSwitchInputProps(
  state: SwitchState,
  resolved: ResolvedSwitchOptions,
): SwitchInputProps | null {
  if (!resolved.hasFormControl) {
    return null;
  }
  return {
    type: "checkbox",
    tabindex: -1,
    "aria-hidden": "true",
    style: visuallyHiddenStyle,
    checked: state.checked,
    value: resolved.value,
    "data-slot": TOGGLE_SLOTS.switchInput,
    ...(resolved.name !== undefined ? { name: resolved.name } : {}),
    ...(resolved.form !== undefined ? { form: resolved.form } : {}),
    ...(resolved.required && !resolved.disabled
      ? { required: true as const }
      : {}),
    // Do NOT set disabled when only readOnly is true so FormData still submits.
    ...(resolved.disabled ? { disabled: true as const } : {}),
  };
}
