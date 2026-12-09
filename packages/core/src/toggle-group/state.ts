import type { ResolvedToggleGroupOptions } from "./options.js";

export type ToggleGroupState = {
  readonly singleValue: string | null;
  readonly multipleValue: readonly string[];
  readonly hoveredValue: string | null;
  readonly activePressValue: string | null;
  readonly focusedValue: string | null;
  readonly focusVisibleValue: string | null;
};

export function createToggleGroupState(
  resolved: ResolvedToggleGroupOptions,
): ToggleGroupState {
  return {
    singleValue:
      resolved.type === "single"
        ? resolved.singleValue !== undefined
          ? resolved.singleValue
          : resolved.defaultSingleValue
        : null,
    multipleValue:
      resolved.type === "multiple"
        ? resolved.multipleValue !== undefined
          ? resolved.multipleValue
          : resolved.defaultMultipleValue
        : [],
    hoveredValue: null,
    activePressValue: null,
    focusedValue: null,
    focusVisibleValue: null,
  };
}
