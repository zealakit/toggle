import type { ResolvedSwitchOptions } from "./options.js";

export type SwitchState = {
  readonly checked: boolean;
  readonly hovered: boolean;
  readonly pressed: boolean;
  readonly focused: boolean;
  readonly focusVisible: boolean;
  /** Internal validation flag set by hidden input `invalid` event; cleared when toggled valid. */
  readonly invalid: boolean;
  /** External `invalid` prop from consumer/form library; never cleared internally. */
  readonly invalidProp: boolean;
};

export function createSwitchState(
  resolved: ResolvedSwitchOptions,
): SwitchState {
  return {
    checked:
      resolved.checked !== undefined
        ? resolved.checked
        : resolved.defaultChecked,
    hovered: false,
    pressed: false,
    focused: false,
    focusVisible: false,
    invalid: false,
    invalidProp: resolved.invalid,
  };
}
