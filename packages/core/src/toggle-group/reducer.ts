import type { Modality } from "@zealakit/ui-engine";
import type { ResolvedToggleGroupOptions } from "./options.js";
import type { ToggleGroupState } from "./state.js";
import {
  multipleValuesEqual,
  nextMultipleToggleValue,
  nextSingleToggleValue,
  normalizeMultipleValues,
} from "./value.js";

export type ToggleGroupEvent =
  | {
      readonly type: "PRESS_ITEM";
      readonly itemValue: string;
      readonly itemDisabled?: boolean;
    }
  | {
      readonly type: "SET_VALUE";
      readonly value: string | null | readonly string[];
    }
  | {
      readonly type: "ITEM_POINTER_ENTER";
      readonly itemValue: string;
      readonly pointerType: string;
      readonly itemDisabled?: boolean;
    }
  | { readonly type: "ITEM_POINTER_LEAVE"; readonly itemValue: string }
  | {
      readonly type: "ITEM_POINTER_DOWN";
      readonly itemValue: string;
      readonly primary: boolean;
      readonly itemDisabled?: boolean;
    }
  | { readonly type: "ITEM_POINTER_UP"; readonly itemValue: string }
  | { readonly type: "ITEM_POINTER_CANCEL"; readonly itemValue: string }
  | {
      readonly type: "ITEM_KEY_SPACE_DOWN";
      readonly itemValue: string;
      readonly repeat: boolean;
      readonly composing: boolean;
      readonly itemDisabled?: boolean;
    }
  | {
      readonly type: "ITEM_KEY_SPACE_UP";
      readonly itemValue: string;
      readonly itemDisabled?: boolean;
    }
  | {
      readonly type: "ITEM_KEY_ENTER_DOWN";
      readonly itemValue: string;
      readonly repeat: boolean;
      readonly composing: boolean;
      readonly itemDisabled?: boolean;
    }
  | {
      readonly type: "ITEM_FOCUS";
      readonly itemValue: string;
      readonly modality: Modality;
    }
  | { readonly type: "ITEM_BLUR"; readonly itemValue: string }
  | { readonly type: "MODALITY_CHANGE"; readonly modality: Modality }
  | {
      readonly type: "SYNC_OPTIONS";
      readonly singleValue?: string | null;
      readonly multipleValue?: readonly string[];
      readonly disabled: boolean;
    };

export function toggleGroupReducer(
  state: ToggleGroupState,
  event: ToggleGroupEvent,
  resolved: ResolvedToggleGroupOptions,
): ToggleGroupState {
  switch (event.type) {
    case "PRESS_ITEM": {
      if (resolved.disabled || event.itemDisabled) {
        return state;
      }
      if (resolved.type === "multiple") {
        const next = nextMultipleToggleValue(
          state.multipleValue,
          event.itemValue,
        );
        return { ...state, multipleValue: next };
      }
      const next = nextSingleToggleValue(
        state.singleValue,
        event.itemValue,
        resolved.deselectable,
      );
      return next === state.singleValue
        ? state
        : { ...state, singleValue: next };
    }

    case "SET_VALUE": {
      if (resolved.type === "multiple") {
        const next = Array.isArray(event.value)
          ? normalizeMultipleValues(event.value)
          : [];
        return multipleValuesEqual(next, state.multipleValue)
          ? state
          : { ...state, multipleValue: next };
      }
      const next =
        typeof event.value === "string" || event.value === null
          ? event.value
          : null;
      return next === state.singleValue
        ? state
        : { ...state, singleValue: next };
    }

    case "ITEM_POINTER_ENTER": {
      if (
        resolved.disabled ||
        event.itemDisabled ||
        event.pointerType === "touch"
      ) {
        return state;
      }
      return state.hoveredValue === event.itemValue
        ? state
        : { ...state, hoveredValue: event.itemValue };
    }

    case "ITEM_POINTER_LEAVE": {
      const nextHovered =
        state.hoveredValue === event.itemValue ? null : state.hoveredValue;
      const nextPress =
        state.activePressValue === event.itemValue
          ? null
          : state.activePressValue;
      if (
        nextHovered === state.hoveredValue &&
        nextPress === state.activePressValue
      ) {
        return state;
      }
      return {
        ...state,
        hoveredValue: nextHovered,
        activePressValue: nextPress,
      };
    }

    case "ITEM_POINTER_DOWN": {
      if (resolved.disabled || event.itemDisabled || !event.primary) {
        return state;
      }
      return state.activePressValue === event.itemValue
        ? state
        : { ...state, activePressValue: event.itemValue };
    }

    case "ITEM_POINTER_UP":
    case "ITEM_POINTER_CANCEL": {
      return state.activePressValue === event.itemValue
        ? { ...state, activePressValue: null }
        : state;
    }

    case "ITEM_KEY_SPACE_DOWN": {
      if (
        resolved.disabled ||
        event.itemDisabled ||
        event.repeat ||
        event.composing
      ) {
        return state;
      }
      return state.activePressValue === event.itemValue
        ? state
        : { ...state, activePressValue: event.itemValue };
    }

    case "ITEM_KEY_SPACE_UP": {
      const wasPressed = state.activePressValue === event.itemValue;
      if (resolved.disabled || event.itemDisabled || !wasPressed) {
        return wasPressed ? { ...state, activePressValue: null } : state;
      }
      const pressed = toggleGroupReducer(
        { ...state, activePressValue: null },
        { type: "PRESS_ITEM", itemValue: event.itemValue },
        resolved,
      );
      return pressed;
    }

    case "ITEM_KEY_ENTER_DOWN": {
      if (
        resolved.disabled ||
        event.itemDisabled ||
        event.repeat ||
        event.composing
      ) {
        return state;
      }
      return toggleGroupReducer(
        state,
        { type: "PRESS_ITEM", itemValue: event.itemValue },
        resolved,
      );
    }

    case "ITEM_FOCUS": {
      return {
        ...state,
        focusedValue: event.itemValue,
        focusVisibleValue:
          event.modality === "keyboard" ? event.itemValue : null,
      };
    }

    case "ITEM_BLUR": {
      if (
        state.focusedValue !== event.itemValue &&
        state.focusVisibleValue !== event.itemValue &&
        state.activePressValue !== event.itemValue
      ) {
        return state;
      }
      return {
        ...state,
        focusedValue:
          state.focusedValue === event.itemValue ? null : state.focusedValue,
        focusVisibleValue:
          state.focusVisibleValue === event.itemValue
            ? null
            : state.focusVisibleValue,
        activePressValue:
          state.activePressValue === event.itemValue
            ? null
            : state.activePressValue,
      };
    }

    case "MODALITY_CHANGE": {
      if (state.focusedValue === null) {
        return state;
      }
      const nextFocusVisible =
        event.modality === "keyboard" ? state.focusedValue : null;
      return state.focusVisibleValue === nextFocusVisible
        ? state
        : { ...state, focusVisibleValue: nextFocusVisible };
    }

    case "SYNC_OPTIONS": {
      const nextHovered = event.disabled ? null : state.hoveredValue;
      const nextPress = event.disabled ? null : state.activePressValue;
      const nextSingle =
        event.singleValue !== undefined ? event.singleValue : state.singleValue;
      const nextMultiple =
        event.multipleValue !== undefined &&
        !multipleValuesEqual(event.multipleValue, state.multipleValue)
          ? event.multipleValue
          : state.multipleValue;
      if (
        nextHovered === state.hoveredValue &&
        nextPress === state.activePressValue &&
        nextSingle === state.singleValue &&
        nextMultiple === state.multipleValue
      ) {
        return state;
      }
      return {
        ...state,
        hoveredValue: nextHovered,
        activePressValue: nextPress,
        singleValue: nextSingle,
        multipleValue: nextMultiple,
      };
    }
  }
}
