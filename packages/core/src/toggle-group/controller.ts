import { devWarn } from "../shared/index.js";
import { createControllable, createStore, type Store } from "../store/index.js";
import {
  resolveToggleGroupOptions,
  type ResolvedToggleGroupOptions,
  type ToggleGroupOptions,
} from "./options.js";
import {
  getToggleGroupItemProps,
  getToggleGroupProps,
  type ToggleGroupItemInput,
  type ToggleGroupItemProps,
  type ToggleGroupProps,
} from "./prop-getters.js";
import { toggleGroupReducer, type ToggleGroupEvent } from "./reducer.js";
import { createToggleGroupState, type ToggleGroupState } from "./state.js";
import {
  isToggleSelected,
  multipleValuesEqual,
  normalizeMultipleValues,
} from "./value.js";

export type ToggleGroupController = {
  readonly store: Store<ToggleGroupState>;
  readonly getResolved: () => ResolvedToggleGroupOptions;
  readonly dispatch: (event: ToggleGroupEvent) => void;
  readonly pressItem: (itemValue: string, itemDisabled?: boolean) => void;
  readonly setValue: (value: string | null | readonly string[]) => void;
  readonly isSelected: (itemValue: string) => boolean;
  readonly sync: (options: ToggleGroupOptions) => void;
  readonly getGroupProps: () => ToggleGroupProps;
  readonly getItemProps: (item: ToggleGroupItemInput) => ToggleGroupItemProps;
  readonly isControlled: () => boolean;
  readonly resolveAnnouncement: (
    next: string | string[] | null,
  ) => string | null;
};

function valuesEqual(
  a: string | null | readonly string[],
  b: string | null | readonly string[],
): boolean {
  if (Array.isArray(a) && Array.isArray(b)) {
    return multipleValuesEqual(a, b);
  }
  return Object.is(a, b);
}

export function createToggleGroupController(
  options: ToggleGroupOptions = {},
): ToggleGroupController {
  let resolved = resolveToggleGroupOptions(options);
  const initialType = resolved.type;
  const store = createStore<ToggleGroupState>(createToggleGroupState(resolved));

  const controllable = createControllable<string | null | readonly string[]>({
    value:
      resolved.type === "multiple"
        ? resolved.multipleValue
        : resolved.singleValue,
    defaultValue:
      resolved.type === "multiple"
        ? resolved.defaultMultipleValue
        : resolved.defaultSingleValue,
    equals: valuesEqual,
    onChange(next) {
      if (!controllable.isControlled()) {
        store.set(
          toggleGroupReducer(
            store.get(),
            { type: "SET_VALUE", value: next },
            resolved,
          ),
        );
      }
      if (resolved.type === "multiple") {
        (resolved.onValueChange as ((v: string[]) => void) | undefined)?.([
          ...(next as readonly string[]),
        ]);
      } else {
        (resolved.onValueChange as ((v: string | null) => void) | undefined)?.(
          next as string | null,
        );
      }
    },
  });

  const dispatch = (event: ToggleGroupEvent): void => {
    const prev = store.get();
    const next = toggleGroupReducer(prev, event, resolved);

    if (
      event.type === "PRESS_ITEM" ||
      event.type === "ITEM_KEY_SPACE_UP" ||
      event.type === "ITEM_KEY_ENTER_DOWN"
    ) {
      store.batch(() => {
        if (
          event.type === "ITEM_KEY_SPACE_UP" &&
          prev.activePressValue !== next.activePressValue
        ) {
          store.set({ activePressValue: next.activePressValue });
        }
        if (resolved.type === "multiple") {
          if (!valuesEqual(prev.multipleValue, next.multipleValue)) {
            controllable.set(next.multipleValue);
          }
        } else if (prev.singleValue !== next.singleValue) {
          controllable.set(next.singleValue);
        }
      });
      return;
    }

    if (event.type === "SET_VALUE") {
      if (resolved.type === "multiple") {
        controllable.set(
          Array.isArray(event.value)
            ? normalizeMultipleValues(event.value)
            : [],
        );
      } else {
        controllable.set(
          typeof event.value === "string" || event.value === null
            ? event.value
            : null,
        );
      }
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
    pressItem: (itemValue, itemDisabled) =>
      dispatch({
        type: "PRESS_ITEM",
        itemValue,
        ...(itemDisabled !== undefined ? { itemDisabled } : {}),
      }),
    setValue: (value) => dispatch({ type: "SET_VALUE", value }),
    isSelected: (itemValue) => {
      const s = store.get();
      return isToggleSelected(
        resolved.type,
        s.singleValue,
        s.multipleValue,
        itemValue,
      );
    },
    sync(nextOptions) {
      const nextResolved = resolveToggleGroupOptions(nextOptions);
      if (nextResolved.type !== initialType) {
        devWarn(
          "toggle-group-type-change",
          `ToggleGroup \`type\` changed from "${initialType}" to "${nextResolved.type}" after mount; keep \`type\` constant for its lifetime.`,
        );
        resolved = {
          ...nextResolved,
          type: initialType,
          singleValue: resolved.singleValue,
          multipleValue: resolved.multipleValue,
          defaultSingleValue: resolved.defaultSingleValue,
          defaultMultipleValue: resolved.defaultMultipleValue,
          deselectable: resolved.deselectable,
        };
      } else {
        resolved = nextResolved;
      }
      store.batch(() => {
        controllable.sync(
          resolved.type === "multiple"
            ? resolved.multipleValue
            : resolved.singleValue,
        );
        const synced = toggleGroupReducer(
          store.get(),
          {
            type: "SYNC_OPTIONS",
            ...(resolved.singleValue !== undefined
              ? { singleValue: resolved.singleValue }
              : {}),
            ...(resolved.multipleValue !== undefined
              ? { multipleValue: resolved.multipleValue }
              : {}),
            disabled: resolved.disabled,
          },
          resolved,
        );
        store.set(synced);
      });
    },
    getGroupProps: () => getToggleGroupProps(resolved),
    getItemProps: (item) =>
      getToggleGroupItemProps(store.get(), resolved, item),
    isControlled: controllable.isControlled,
    resolveAnnouncement(next) {
      const cfg = resolved.announce;
      if (!cfg) {
        return null;
      }
      if (cfg === true) {
        if (Array.isArray(next)) {
          return `${next.length} selected`;
        }
        return next === null ? "None selected" : `${next} selected`;
      }
      return cfg(next);
    },
  };
}
