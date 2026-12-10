import { TOGGLE_SLOTS, boolAttr } from "../attributes/index.js";
import type {
  ResolvedToggleGroupOptions,
  ToggleGroupOrientation,
} from "./options.js";
import type { ToggleGroupState } from "./state.js";
import { isToggleSelected } from "./value.js";

export type ToggleGroupProps = {
  readonly role: "group";
  readonly id?: string;
  readonly "aria-label"?: string;
  readonly "aria-labelledby"?: string;
  readonly "aria-describedby"?: string;
  readonly "data-slot": "toggle-group";
  readonly "data-orientation": ToggleGroupOrientation;
  readonly "data-disabled"?: "";
};

export type ToggleGroupItemInput = {
  readonly value: string;
  readonly disabled?: boolean;
  readonly rovingTabIndex?: 0 | -1;
};

export type ToggleGroupItemProps = {
  readonly type: "button";
  readonly "aria-pressed": "true" | "false";
  readonly disabled?: true;
  readonly tabindex?: 0 | -1;
  readonly "data-slot": "toggle-group-item";
  readonly "data-state": "on" | "off";
  readonly "data-orientation": ToggleGroupOrientation;
  readonly "data-value": string;
  readonly "data-disabled"?: "";
  readonly "data-hovered"?: "";
  readonly "data-pressed"?: "";
  readonly "data-focus-visible"?: "";
};

export function getToggleGroupProps(
  resolved: ResolvedToggleGroupOptions,
): ToggleGroupProps {
  const dataDisabled = boolAttr(resolved.disabled);
  return {
    role: "group",
    ...(resolved.id !== undefined ? { id: resolved.id } : {}),
    ...(resolved.ariaLabel !== undefined
      ? { "aria-label": resolved.ariaLabel }
      : {}),
    ...(resolved.ariaLabelledBy !== undefined
      ? { "aria-labelledby": resolved.ariaLabelledBy }
      : {}),
    ...(resolved.ariaDescribedBy !== undefined
      ? { "aria-describedby": resolved.ariaDescribedBy }
      : {}),
    "data-slot": TOGGLE_SLOTS.toggleGroup,
    "data-orientation": resolved.orientation,
    ...(dataDisabled !== undefined ? { "data-disabled": dataDisabled } : {}),
  };
}

export function getToggleGroupItemProps(
  state: ToggleGroupState,
  resolved: ResolvedToggleGroupOptions,
  item: ToggleGroupItemInput,
): ToggleGroupItemProps {
  const itemDisabled = Boolean(resolved.disabled || item.disabled);
  const selected = isToggleSelected(
    resolved.type,
    state.singleValue,
    state.multipleValue,
    item.value,
  );
  const dataDisabled = boolAttr(itemDisabled);
  const dataHovered = boolAttr(
    !itemDisabled && state.hoveredValue === item.value,
  );
  const dataPressed = boolAttr(
    !itemDisabled && state.activePressValue === item.value,
  );
  const dataFocusVisible = boolAttr(
    !itemDisabled && state.focusVisibleValue === item.value,
  );

  return {
    type: "button",
    "aria-pressed": selected ? "true" : "false",
    ...(itemDisabled ? { disabled: true as const } : {}),
    ...(item.rovingTabIndex !== undefined
      ? { tabindex: item.rovingTabIndex }
      : {}),
    "data-slot": TOGGLE_SLOTS.toggleGroupItem,
    "data-state": selected ? "on" : "off",
    "data-orientation": resolved.orientation,
    "data-value": item.value,
    ...(dataDisabled !== undefined ? { "data-disabled": dataDisabled } : {}),
    ...(dataHovered !== undefined ? { "data-hovered": dataHovered } : {}),
    ...(dataPressed !== undefined ? { "data-pressed": dataPressed } : {}),
    ...(dataFocusVisible !== undefined
      ? { "data-focus-visible": dataFocusVisible }
      : {}),
  };
}
