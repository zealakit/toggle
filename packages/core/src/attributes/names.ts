export const TOGGLE_SLOTS = {
  switch: "switch",
  switchThumb: "switch-thumb",
  switchInput: "switch-input",
  toggle: "toggle",
  toggleGroup: "toggle-group",
  toggleGroupItem: "toggle-group-item",
} as const;

export type ToggleSlot = (typeof TOGGLE_SLOTS)[keyof typeof TOGGLE_SLOTS];

export const ATTR_SLOT = "data-slot";
export const ATTR_STATE = "data-state";
export const ATTR_ORIENTATION = "data-orientation";
export const ATTR_CHECKED = "data-checked";
export const ATTR_DISABLED = "data-disabled";
export const ATTR_READONLY = "data-readonly";
export const ATTR_REQUIRED = "data-required";
export const ATTR_INVALID = "data-invalid";
export const ATTR_HOVERED = "data-hovered";
export const ATTR_PRESSED = "data-pressed";
export const ATTR_FOCUS_VISIBLE = "data-focus-visible";

/** Boolean attributes are `""` when true and omitted (`undefined`) when false. */
export function boolAttr(value: boolean): "" | undefined {
  return value ? "" : undefined;
}
