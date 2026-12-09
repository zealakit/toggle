import type { Modality } from "@zealakit/ui-engine";
import type { ResolvedToggleButtonOptions } from "./options.js";
import type { ToggleButtonState } from "./state.js";

export type ToggleButtonEvent =
  | { readonly type: "TOGGLE" }
  | { readonly type: "SET_PRESSED"; readonly pressed: boolean }
  | { readonly type: "POINTER_ENTER"; readonly pointerType: string }
  | { readonly type: "POINTER_LEAVE" }
  | { readonly type: "POINTER_DOWN"; readonly primary: boolean }
  | { readonly type: "POINTER_UP" }
  | { readonly type: "POINTER_CANCEL" }
  | {
      readonly type: "KEY_SPACE_DOWN";
      readonly repeat: boolean;
      readonly composing: boolean;
    }
  | { readonly type: "KEY_SPACE_UP" }
  | {
      readonly type: "KEY_ENTER_DOWN";
      readonly repeat: boolean;
      readonly composing: boolean;
    }
  | { readonly type: "FOCUS"; readonly modality: Modality }
  | { readonly type: "BLUR" }
  | { readonly type: "MODALITY_CHANGE"; readonly modality: Modality }
  | {
      readonly type: "SYNC_OPTIONS";
      readonly pressed?: boolean;
      readonly disabled: boolean;
    };

export function toggleButtonReducer(
  state: ToggleButtonState,
  event: ToggleButtonEvent,
  resolved: ResolvedToggleButtonOptions,
): ToggleButtonState {
  switch (event.type) {
    case "TOGGLE": {
      return resolved.disabled ? state : { ...state, pressed: !state.pressed };
    }

    case "SET_PRESSED": {
      return state.pressed === event.pressed
        ? state
        : { ...state, pressed: event.pressed };
    }

    case "POINTER_ENTER": {
      if (resolved.disabled || event.pointerType === "touch") {
        return state;
      }
      return state.hovered ? state : { ...state, hovered: true };
    }

    case "POINTER_LEAVE": {
      if (!state.hovered && !state.activePress) {
        return state;
      }
      return { ...state, hovered: false, activePress: false };
    }

    case "POINTER_DOWN": {
      if (resolved.disabled || !event.primary) {
        return state;
      }
      return state.activePress ? state : { ...state, activePress: true };
    }

    case "POINTER_UP":
    case "POINTER_CANCEL": {
      return state.activePress ? { ...state, activePress: false } : state;
    }

    case "KEY_SPACE_DOWN": {
      if (resolved.disabled || event.repeat || event.composing) {
        return state;
      }
      return state.activePress ? state : { ...state, activePress: true };
    }

    case "KEY_SPACE_UP": {
      if (resolved.disabled || !state.activePress) {
        return state.activePress ? { ...state, activePress: false } : state;
      }
      return { ...state, activePress: false, pressed: !state.pressed };
    }

    case "KEY_ENTER_DOWN": {
      if (resolved.disabled || event.repeat || event.composing) {
        return state;
      }
      return { ...state, pressed: !state.pressed };
    }

    case "FOCUS": {
      return {
        ...state,
        focused: true,
        focusVisible: event.modality === "keyboard",
      };
    }

    case "BLUR": {
      if (!state.focused && !state.focusVisible && !state.activePress) {
        return state;
      }
      return {
        ...state,
        focused: false,
        focusVisible: false,
        activePress: false,
      };
    }

    case "MODALITY_CHANGE": {
      if (!state.focused) {
        return state;
      }
      const focusVisible = event.modality === "keyboard";
      return state.focusVisible === focusVisible
        ? state
        : { ...state, focusVisible };
    }

    case "SYNC_OPTIONS": {
      const nextHovered = event.disabled ? false : state.hovered;
      const nextActivePress = event.disabled ? false : state.activePress;
      const nextPressed =
        event.pressed !== undefined ? event.pressed : state.pressed;
      if (
        nextHovered === state.hovered &&
        nextActivePress === state.activePress &&
        nextPressed === state.pressed
      ) {
        return state;
      }
      return {
        ...state,
        hovered: nextHovered,
        activePress: nextActivePress,
        pressed: nextPressed,
      };
    }
  }
}
