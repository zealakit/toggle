import { createControllable, createStore, type Store } from "../store/index.js";
import {
  resolveToggleButtonOptions,
  type ResolvedToggleButtonOptions,
  type ToggleButtonOptions,
} from "./options.js";
import {
  getToggleButtonProps,
  type ToggleButtonProps,
} from "./prop-getters.js";
import { toggleButtonReducer, type ToggleButtonEvent } from "./reducer.js";
import { createToggleButtonState, type ToggleButtonState } from "./state.js";

export type ToggleButtonController = {
  readonly store: Store<ToggleButtonState>;
  readonly getResolved: () => ResolvedToggleButtonOptions;
  readonly dispatch: (event: ToggleButtonEvent) => void;
  readonly toggle: () => void;
  readonly setPressed: (pressed: boolean) => void;
  readonly sync: (options: ToggleButtonOptions) => void;
  readonly getProps: () => ToggleButtonProps;
  readonly isControlled: () => boolean;
  readonly resolveAnnouncement: (nextPressed: boolean) => string | null;
};

export function createToggleButtonController(
  options: ToggleButtonOptions = {},
): ToggleButtonController {
  let resolved = resolveToggleButtonOptions(options);
  const store = createStore<ToggleButtonState>(
    createToggleButtonState(resolved),
  );

  const controllable = createControllable<boolean>({
    value: resolved.pressed,
    defaultValue: resolved.defaultPressed,
    onChange(next) {
      if (!controllable.isControlled()) {
        store.set(
          toggleButtonReducer(
            store.get(),
            { type: "SET_PRESSED", pressed: next },
            resolved,
          ),
        );
      }
      resolved.onPressedChange?.(next);
    },
  });

  const dispatch = (event: ToggleButtonEvent): void => {
    const prev = store.get();
    const next = toggleButtonReducer(prev, event, resolved);

    if (
      event.type === "TOGGLE" ||
      event.type === "KEY_SPACE_UP" ||
      event.type === "KEY_ENTER_DOWN"
    ) {
      store.batch(() => {
        if (
          event.type === "KEY_SPACE_UP" &&
          prev.activePress !== next.activePress
        ) {
          store.set({ activePress: next.activePress });
        }
        if (next.pressed !== prev.pressed) {
          controllable.set(next.pressed);
        }
      });
      return;
    }

    if (event.type === "SET_PRESSED") {
      controllable.set(event.pressed);
      return;
    }

    if (next !== prev) {
      store.set(next);
    }
  };

  return {
    store,
    getResolved: () => resolved,
    dispatch,
    toggle: () => dispatch({ type: "TOGGLE" }),
    setPressed: (pressed) => dispatch({ type: "SET_PRESSED", pressed }),
    sync(nextOptions) {
      resolved = resolveToggleButtonOptions(nextOptions);
      store.batch(() => {
        controllable.sync(resolved.pressed);
        const synced = toggleButtonReducer(
          store.get(),
          {
            type: "SYNC_OPTIONS",
            ...(resolved.pressed !== undefined
              ? { pressed: resolved.pressed }
              : {}),
            disabled: resolved.disabled,
          },
          resolved,
        );
        store.set(synced);
      });
    },
    getProps: () => getToggleButtonProps(store.get(), resolved),
    isControlled: controllable.isControlled,
    resolveAnnouncement(nextPressed) {
      const cfg = resolved.announce;
      if (!cfg) {
        return null;
      }
      if (cfg === true) {
        return nextPressed ? "Pressed" : "Not pressed";
      }
      if (typeof cfg === "string") {
        return cfg;
      }
      return cfg(nextPressed);
    },
  };
}
