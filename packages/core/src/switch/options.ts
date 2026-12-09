import type { Politeness } from "@zealakit/ui-engine";
import { ToggleOptionsError } from "../shared/index.js";

export type SwitchAnnounce = boolean | string | ((checked: boolean) => string);

export type SwitchOptions = {
  /** Controlled checked state. `undefined` selects uncontrolled mode. */
  checked?: boolean | undefined;
  /** Initial checked state in uncontrolled mode. Defaults to `false`. */
  defaultChecked?: boolean;
  /** Called when the user or form reset requests a checked-state change. */
  onCheckedChange?: (checked: boolean) => void;
  /** Disables interaction, removes from tab order, and excludes from FormData. */
  disabled?: boolean;
  /** Blocks user changes while keeping focusability and FormData submission. */
  readOnly?: boolean;
  /** Marks the switch required for native HTML constraint validation. */
  required?: boolean;
  /** Externally controlled invalid state. */
  invalid?: boolean;
  /** Form field name for the hidden checkbox. */
  name?: string;
  /** Submitted FormData value when checked. Defaults to `"on"`. */
  value?: string;
  /** Associates the hidden checkbox with an external `<form id>`. */
  form?: string;
  /** Optional explicit element id (used for `<label for>` pairing). */
  id?: string;
  /** Optional announcement on toggle via `@zealakit/ui-engine` `announce()`. */
  announce?: SwitchAnnounce;
  /** Politeness level when `announce` is active. Defaults to `"polite"`. */
  announcePoliteness?: Politeness;
  ariaLabel?: string;
  ariaLabelledBy?: string;
  ariaDescribedBy?: string;
};

export type ResolvedSwitchOptions = {
  readonly checked: boolean | undefined;
  readonly defaultChecked: boolean;
  readonly onCheckedChange: ((checked: boolean) => void) | undefined;
  readonly disabled: boolean;
  readonly readOnly: boolean;
  readonly required: boolean;
  readonly invalid: boolean;
  readonly name: string | undefined;
  readonly value: string;
  readonly form: string | undefined;
  readonly id: string | undefined;
  readonly announce: SwitchAnnounce;
  readonly announcePoliteness: Politeness;
  readonly ariaLabel: string | undefined;
  readonly ariaLabelledBy: string | undefined;
  readonly ariaDescribedBy: string | undefined;
  readonly hasFormControl: boolean;
};

export function resolveSwitchOptions(
  options: SwitchOptions = {},
): ResolvedSwitchOptions {
  if (options.checked !== undefined && typeof options.checked !== "boolean") {
    throw new ToggleOptionsError(
      "INVALID_CHECKED",
      "Switch `checked` must be a boolean or undefined.",
    );
  }
  if (
    options.defaultChecked !== undefined &&
    typeof options.defaultChecked !== "boolean"
  ) {
    throw new ToggleOptionsError(
      "INVALID_CHECKED",
      "Switch `defaultChecked` must be a boolean or undefined.",
    );
  }

  return {
    checked: options.checked,
    defaultChecked: options.defaultChecked ?? false,
    onCheckedChange: options.onCheckedChange,
    disabled: options.disabled ?? false,
    readOnly: options.readOnly ?? false,
    required: options.required ?? false,
    invalid: options.invalid ?? false,
    name: options.name,
    value: options.value ?? "on",
    form: options.form,
    id: options.id,
    announce: options.announce ?? false,
    announcePoliteness: options.announcePoliteness ?? "polite",
    ariaLabel: options.ariaLabel,
    ariaLabelledBy: options.ariaLabelledBy,
    ariaDescribedBy: options.ariaDescribedBy,
    hasFormControl:
      options.name !== undefined ||
      options.required === true ||
      options.form !== undefined,
  };
}
