import type { Modality } from "@zealakit/ui-engine";
import type { ResolvedSwitchOptions } from "./options.js";
import type { SwitchState } from "./state.js";

export type SwitchEvent =
  | { readonly type: "TOGGLE" }
  | { readonly type: "SET_CHECKED"; readonly checked: boolean }
  | { readonly type: "RESET"; readonly defaultChecked: boolean }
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
  | { readonly type: "SET_INVALID"; readonly invalid: boolean }
  | {
      readonly type: "SYNC_OPTIONS";
      readonly checked?: boolean;
      readonly invalid?: boolean;
      readonly disabled: boolean;
      readonly readOnly: boolean;
    };

export function switchReducer(
  state: SwitchState,
  event: SwitchEvent,
  resolved: ResolvedSwitchOptions,
): SwitchState {
  switch (event.type) {
    case "TOGGLE": {
      if (resolved.disabled || resolved.readOnly) {
        return state;
      }
      const nextChecked = !state.checked;
      return {
        ...state,
        checked: nextChecked,
        invalid: nextChecked ? false : state.invalid,
      };
    }

    case "SET_CHECKED": {
      return {
        ...state,
        checked: event.checked,
        invalid: event.checked ? false : state.invalid,
      };
    }

    case "RESET": {
      return {
        ...state,
        checked: event.defaultChecked,
        invalid: false,
      };
    }

    case "POINTER_ENTER": {
      if (resolved.disabled || event.pointerType === "touch") {
        return state;
      }
      return state.hovered ? state : { ...state, hovered: true };
    }

    case "POINTER_LEAVE": {
      if (!state.hovered && !state.pressed) {
        return state;
      }
      return { ...state, hovered: false, pressed: false };
    }

    case "POINTER_DOWN": {
      if (resolved.disabled || resolved.readOnly || !event.primary) {
        return state;
      }
      return state.pressed ? state : { ...state, pressed: true };
    }

    case "POINTER_UP":
    case "POINTER_CANCEL": {
      return state.pressed ? { ...state, pressed: false } : state;
    }

    case "KEY_SPACE_DOWN": {
      if (
        resolved.disabled ||
        resolved.readOnly ||
        event.repeat ||
        event.composing
      ) {
        return state;
      }
      return state.pressed ? state : { ...state, pressed: true };
    }

    case "KEY_SPACE_UP": {
      if (resolved.disabled || resolved.readOnly || !state.pressed) {
        return state.pressed ? { ...state, pressed: false } : state;
      }
      const nextChecked = !state.checked;
      return {
        ...state,
        pressed: false,
        checked: nextChecked,
        invalid: nextChecked ? false : state.invalid,
      };
    }

    case "KEY_ENTER_DOWN": {
      if (
        resolved.disabled ||
        resolved.readOnly ||
        event.repeat ||
        event.composing
      ) {
        return state;
      }
      const nextChecked = !state.checked;
      return {
        ...state,
        checked: nextChecked,
        invalid: nextChecked ? false : state.invalid,
      };
    }

    case "FOCUS": {
      return {
        ...state,
        focused: true,
        focusVisible: event.modality === "keyboard",
      };
    }

    case "BLUR": {
      if (!state.focused && !state.focusVisible && !state.pressed) {
        return state;
      }
      return {
        ...state,
        focused: false,
        focusVisible: false,
        pressed: false,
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

    case "SET_INVALID": {
      return state.invalid === event.invalid
        ? state
        : { ...state, invalid: event.invalid };
    }

    case "SYNC_OPTIONS": {
      const nextHovered = event.disabled ? false : state.hovered;
      const nextPressed =
        event.disabled || event.readOnly ? false : state.pressed;
      const nextChecked =
        event.checked !== undefined ? event.checked : state.checked;
      const nextInvalidProp =
        event.invalid !== undefined ? event.invalid : state.invalidProp;
      const nextInvalid = nextChecked ? false : state.invalid;
      if (
        nextHovered === state.hovered &&
        nextPressed === state.pressed &&
        nextChecked === state.checked &&
        nextInvalidProp === state.invalidProp &&
        nextInvalid === state.invalid
      ) {
        return state;
      }
      return {
        ...state,
        hovered: nextHovered,
        pressed: nextPressed,
        checked: nextChecked,
        invalidProp: nextInvalidProp,
        invalid: nextInvalid,
      };
    }
  }
}
