import {
  TOGGLE_SLOTS,
  createToggleGroupController,
  type ToggleGroupController,
  type ToggleGroupOptions,
  type ToggleGroupOrientation,
  type ToggleGroupType,
} from "@zealakit/toggle";
import { attachToggleGroup } from "@zealakit/toggle/attach";
import {
  parseBoolAttr,
  parseListAttr,
  readAriaAttrs,
  syncElementProps,
} from "./dom.js";

export type ToggleGroupInstance = {
  readonly root: HTMLElement;
  readonly controller: ToggleGroupController;
  readonly refresh: () => void;
  readonly update: (options: ToggleGroupOptions) => void;
  readonly destroy: () => void;
};

const GROUP_KEYS = [
  "role",
  "aria-label",
  "aria-labelledby",
  "aria-describedby",
  "data-slot",
  "data-orientation",
  "data-disabled",
] as const;

const ITEM_KEYS = [
  "type",
  "aria-pressed",
  "disabled",
  "data-slot",
  "data-state",
  "data-orientation",
  "data-value",
  "data-disabled",
  "data-hovered",
  "data-pressed",
  "data-focus-visible",
] as const;

const ITEM_SELECTOR = `[data-slot="${TOGGLE_SLOTS.toggleGroupItem}"], [data-toggle-group-item]`;
const GROUP_SELECTOR = `[data-slot="${TOGGLE_SLOTS.toggleGroup}"]`;

function readDeclarativeOptions(
  root: HTMLElement,
  overrideType?: ToggleGroupType,
): ToggleGroupOptions {
  const attrType = (root.getAttribute("data-type") ?? undefined) as
    | ToggleGroupType
    | undefined;
  const type = overrideType ?? attrType;
  const sameType = overrideType === undefined || attrType === overrideType;
  const orientation = (root.getAttribute("data-orientation") ?? undefined) as
    | ToggleGroupOrientation
    | undefined;
  const disabled = parseBoolAttr(root, "data-disabled");
  const deselectable = parseBoolAttr(root, "data-deselectable");
  const wrap = parseBoolAttr(root, "data-wrap");
  const rovingFocus = parseBoolAttr(root, "data-roving-focus");
  const dir = (root.getAttribute("data-dir") ?? undefined) as
    | "ltr"
    | "rtl"
    | "auto"
    | undefined;
  const base = {
    ...(disabled !== undefined ? { disabled } : {}),
    ...(orientation !== undefined ? { orientation } : {}),
    ...(wrap !== undefined ? { wrap } : {}),
    ...(rovingFocus !== undefined ? { rovingFocus } : {}),
    ...(dir !== undefined ? { dir } : {}),
    ...readAriaAttrs(root),
  };

  if (type === "multiple") {
    const defaultValue = sameType
      ? parseListAttr(root, "data-default-value")
      : undefined;
    return {
      type: "multiple",
      ...(defaultValue !== undefined ? { defaultValue } : {}),
      ...base,
    };
  }

  const defaultValue = sameType
    ? root.getAttribute("data-default-value")
    : null;
  return {
    ...(type !== undefined ? { type } : {}),
    ...(defaultValue !== null ? { defaultValue } : {}),
    ...(deselectable !== undefined ? { deselectable } : {}),
    ...base,
  };
}

export function initToggleGroup(
  root: HTMLElement,
  options: ToggleGroupOptions = {},
): ToggleGroupInstance {
  let currentOptions = {
    ...readDeclarativeOptions(root, options.type),
    ...options,
  } as ToggleGroupOptions;
  const controller = createToggleGroupController(currentOptions);

  const getOwnedItems = (): HTMLButtonElement[] =>
    Array.from(root.querySelectorAll<HTMLButtonElement>(ITEM_SELECTOR)).filter(
      (el) => {
        const closestGroup = el.closest(
          `${GROUP_SELECTOR}, [data-toggle-group]`,
        );
        return closestGroup === root;
      },
    );

  const intrinsicDisabled = new WeakMap<HTMLButtonElement, boolean>();

  const syncDom = (): void => {
    syncElementProps(root, controller.getGroupProps(), GROUP_KEYS);
    for (const item of getOwnedItems()) {
      const value =
        item.getAttribute("data-value") ??
        item.getAttribute("value") ??
        item.textContent?.trim() ??
        "";
      const explicitDisabled = parseBoolAttr(item, "data-item-disabled");
      if (!intrinsicDisabled.has(item)) {
        intrinsicDisabled.set(item, item.hasAttribute("disabled"));
      }
      const itemDisabled =
        explicitDisabled ?? intrinsicDisabled.get(item) ?? false;
      syncElementProps(
        item,
        controller.getItemProps({ value, disabled: itemDisabled }),
        ITEM_KEYS,
      );
    }
  };

  syncDom();
  const unsub = controller.store.subscribe(syncDom);
  const attachHandle = attachToggleGroup({
    container: root,
    controller,
    getItems: getOwnedItems,
  });

  let destroyed = false;
  return {
    root,
    controller,
    refresh() {
      if (destroyed) return;
      syncDom();
      attachHandle.refresh();
    },
    update(nextOptions) {
      if (destroyed) return;
      currentOptions = {
        ...currentOptions,
        ...nextOptions,
      } as ToggleGroupOptions;
      controller.sync(currentOptions);
      syncDom();
      attachHandle.refresh();
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      attachHandle.destroy();
      unsub();
    },
  };
}
