import type { ResolvedToggleButtonOptions } from "./options.js";

export type ToggleButtonState = {
  /** Persistent active state (`aria-pressed`, `data-state="on" | "off"`). */
  readonly pressed: boolean;
  /** Transient pointer hover state (non-touch only, `data-hovered`). */
  readonly hovered: boolean;
  /** Transient press while pointer or Space is held (`data-pressed`). */
  readonly activePress: boolean;
  readonly focused: boolean;
  readonly focusVisible: boolean;
};

export function createToggleButtonState(
  resolved: ResolvedToggleButtonOptions,
): ToggleButtonState {
  return {
    pressed:
      resolved.pressed !== undefined
        ? resolved.pressed
        : resolved.defaultPressed,
    hovered: false,
    activePress: false,
    focused: false,
    focusVisible: false,
  };
}
