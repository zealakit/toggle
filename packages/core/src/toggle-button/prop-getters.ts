import { TOGGLE_SLOTS, boolAttr } from "../attributes/index.js";
import type { ResolvedToggleButtonOptions } from "./options.js";
import type { ToggleButtonState } from "./state.js";

export type ToggleButtonProps = {
  readonly type: "button";
  readonly "aria-pressed": "true" | "false";
  readonly id?: string;
  readonly disabled?: true;
  readonly "aria-label"?: string;
  readonly "aria-labelledby"?: string;
  readonly "aria-describedby"?: string;
  readonly "data-slot": "toggle";
  readonly "data-state": "on" | "off";
  readonly "data-hovered"?: "";
  readonly "data-pressed"?: "";
  readonly "data-focus-visible"?: "";
  readonly "data-disabled"?: "";
};

export function getToggleButtonProps(
  state: ToggleButtonState,
  resolved: ResolvedToggleButtonOptions,
): ToggleButtonProps {
  const dataHovered = boolAttr(state.hovered);
  const dataPressed = boolAttr(state.activePress);
  const dataFocusVisible = boolAttr(state.focusVisible);
  const dataDisabled = boolAttr(resolved.disabled);

  return {
    type: "button",
    "aria-pressed": state.pressed ? "true" : "false",
    ...(resolved.id !== undefined ? { id: resolved.id } : {}),
    ...(resolved.disabled ? { disabled: true as const } : {}),
    ...(resolved.ariaLabel !== undefined
      ? { "aria-label": resolved.ariaLabel }
      : {}),
    ...(resolved.ariaLabelledBy !== undefined
      ? { "aria-labelledby": resolved.ariaLabelledBy }
      : {}),
    ...(resolved.ariaDescribedBy !== undefined
      ? { "aria-describedby": resolved.ariaDescribedBy }
      : {}),
    "data-slot": TOGGLE_SLOTS.toggle,
    "data-state": state.pressed ? "on" : "off",
    ...(dataHovered !== undefined ? { "data-hovered": dataHovered } : {}),
    ...(dataPressed !== undefined ? { "data-pressed": dataPressed } : {}),
    ...(dataFocusVisible !== undefined
      ? { "data-focus-visible": dataFocusVisible }
      : {}),
    ...(dataDisabled !== undefined ? { "data-disabled": dataDisabled } : {}),
  };
}
