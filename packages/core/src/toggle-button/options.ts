import type { Politeness } from "@zealakit/ui-engine";
import { ToggleOptionsError } from "../shared/index.js";

export type ToggleButtonAnnounce =
  | boolean
  | string
  | ((pressed: boolean) => string);

export type ToggleButtonOptions = {
  /** Controlled active state. `undefined` selects uncontrolled mode. */
  pressed?: boolean | undefined;
  /** Initial active state in uncontrolled mode. Defaults to `false`. */
  defaultPressed?: boolean;
  /** Called when the user activates the toggle button. */
  onPressedChange?: (pressed: boolean) => void;
  /** Disables pointer and keyboard activation. */
  disabled?: boolean;
  id?: string;
  /** Optional announcement on toggle via `@zealakit/ui-engine` `announce()`. */
  announce?: ToggleButtonAnnounce;
  announcePoliteness?: Politeness;
  ariaLabel?: string;
  ariaLabelledBy?: string;
  ariaDescribedBy?: string;
};

export type ResolvedToggleButtonOptions = {
  readonly pressed: boolean | undefined;
  readonly defaultPressed: boolean;
  readonly onPressedChange: ((pressed: boolean) => void) | undefined;
  readonly disabled: boolean;
  readonly id: string | undefined;
  readonly announce: ToggleButtonAnnounce;
  readonly announcePoliteness: Politeness;
  readonly ariaLabel: string | undefined;
  readonly ariaLabelledBy: string | undefined;
  readonly ariaDescribedBy: string | undefined;
};

export function resolveToggleButtonOptions(
  options: ToggleButtonOptions = {},
): ResolvedToggleButtonOptions {
  if (options.pressed !== undefined && typeof options.pressed !== "boolean") {
    throw new ToggleOptionsError(
      "INVALID_VALUE",
      "ToggleButton `pressed` must be a boolean or undefined.",
    );
  }
  if (
    options.defaultPressed !== undefined &&
    typeof options.defaultPressed !== "boolean"
  ) {
    throw new ToggleOptionsError(
      "INVALID_DEFAULT_VALUE",
      "ToggleButton `defaultPressed` must be a boolean or undefined.",
    );
  }

  return {
    pressed: options.pressed,
    defaultPressed: options.defaultPressed ?? false,
    onPressedChange: options.onPressedChange,
    disabled: options.disabled ?? false,
    id: options.id,
    announce: options.announce ?? false,
    announcePoliteness: options.announcePoliteness ?? "polite",
    ariaLabel: options.ariaLabel,
    ariaLabelledBy: options.ariaLabelledBy,
    ariaDescribedBy: options.ariaDescribedBy,
  };
}
