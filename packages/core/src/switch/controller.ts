import { createControllable, createStore, type Store } from "../store/index.js";
import {
  resolveSwitchOptions,
  type ResolvedSwitchOptions,
  type SwitchOptions,
} from "./options.js";
import {
  getSwitchInputProps,
  getSwitchProps,
  getSwitchThumbProps,
  type SwitchButtonProps,
  type SwitchInputProps,
  type SwitchThumbProps,
} from "./prop-getters.js";
import { switchReducer, type SwitchEvent } from "./reducer.js";
import { createSwitchState, type SwitchState } from "./state.js";

export type SwitchController = {
  readonly store: Store<SwitchState>;
  readonly getResolved: () => ResolvedSwitchOptions;
  readonly dispatch: (event: SwitchEvent) => void;
  readonly toggle: () => void;
  readonly setChecked: (checked: boolean) => void;
  readonly reset: () => void;
  readonly setInvalid: (invalid: boolean) => void;
  readonly sync: (options: SwitchOptions) => void;
  readonly getSwitchProps: () => SwitchButtonProps;
  readonly getSwitchThumbProps: () => SwitchThumbProps;
  readonly getSwitchInputProps: () => SwitchInputProps | null;
  readonly isControlled: () => boolean;
  readonly shouldRenderInput: () => boolean;
  readonly resolveAnnouncement: (nextChecked: boolean) => string | null;
};

export function createSwitchController(
  options: SwitchOptions = {},
): SwitchController {
  let resolved = resolveSwitchOptions(options);
  const store = createStore<SwitchState>(createSwitchState(resolved));

  const controllable = createControllable<boolean>({
    value: resolved.checked,
    defaultValue: resolved.defaultChecked,
    onChange(next) {
      if (!controllable.isControlled()) {
        store.set(
          switchReducer(
            store.get(),
            { type: "SET_CHECKED", checked: next },
            resolved,
          ),
        );
      }
      resolved.onCheckedChange?.(next);
    },
  });

  const applyValueProposal = (nextChecked: boolean, clearInvalid: boolean) => {
    if (clearInvalid && !controllable.isControlled()) {
      store.set({ invalid: false });
    }
    controllable.set(nextChecked);
  };

  const dispatch = (event: SwitchEvent): void => {
    const prev = store.get();
    const next = switchReducer(prev, event, resolved);

    if (
      event.type === "TOGGLE" ||
      event.type === "KEY_SPACE_UP" ||
      event.type === "KEY_ENTER_DOWN"
    ) {
      store.batch(() => {
        if (event.type === "KEY_SPACE_UP" && prev.pressed !== next.pressed) {
          store.set({ pressed: next.pressed });
        }
        if (next.checked !== prev.checked) {
          applyValueProposal(next.checked, next.checked);
        }
      });
      return;
    }

    if (event.type === "SET_CHECKED") {
      store.batch(() => {
        applyValueProposal(event.checked, event.checked);
      });
      return;
    }

    if (event.type === "RESET") {
      store.batch(() => {
        if (controllable.isControlled()) {
          store.set({ invalid: false });
        }
        applyValueProposal(event.defaultChecked, true);
      });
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
    setChecked: (checked) => dispatch({ type: "SET_CHECKED", checked }),
    reset: () =>
      dispatch({ type: "RESET", defaultChecked: resolved.defaultChecked }),
    setInvalid: (invalid) => dispatch({ type: "SET_INVALID", invalid }),
    sync(nextOptions) {
      const prevChecked = store.get().checked;
      resolved = resolveSwitchOptions(nextOptions);
      store.batch(() => {
        controllable.sync(resolved.checked);
        const synced = switchReducer(
          store.get(),
          {
            type: "SYNC_OPTIONS",
            ...(resolved.checked !== undefined
              ? { checked: resolved.checked }
              : {}),
            invalid: resolved.invalid,
            disabled: resolved.disabled,
            readOnly: resolved.readOnly,
          },
          resolved,
        );
        if (
          resolved.checked !== undefined &&
          resolved.checked !== prevChecked &&
          nextOptions.invalid === undefined
        ) {
          store.set({ ...synced, invalid: false });
        } else {
          store.set(synced);
        }
      });
    },
    getSwitchProps: () => getSwitchProps(store.get(), resolved),
    getSwitchThumbProps: () => getSwitchThumbProps(store.get(), resolved),
    getSwitchInputProps: () => getSwitchInputProps(store.get(), resolved),
    isControlled: controllable.isControlled,
    shouldRenderInput: () => resolved.hasFormControl,
    resolveAnnouncement(nextChecked) {
      const cfg = resolved.announce;
      if (!cfg) {
        return null;
      }
      if (cfg === true) {
        return nextChecked ? "On" : "Off";
      }
      if (typeof cfg === "string") {
        return cfg;
      }
      return cfg(nextChecked);
    },
  };
}
