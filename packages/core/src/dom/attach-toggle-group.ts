import {
  announce,
  getModality,
  subscribeModality,
  type Cleanup,
} from "@zealakit/ui-engine";
import {
  createRovingFocus,
  isImeComposing,
  type RovingFocusHandle,
} from "@zealakit/ui-engine/keyboard";
import { isPrimaryPointer } from "@zealakit/ui-engine/pointer";
import { TOGGLE_SLOTS } from "../attributes/index.js";
import { devWarn } from "../shared/index.js";
import type { ToggleGroupController } from "../toggle-group/index.js";
import { sortElementsByDomOrder } from "./dom-order.js";

export type AttachToggleGroupOptions = {
  readonly container: HTMLElement;
  readonly controller: ToggleGroupController;
  readonly getItems?: () => readonly HTMLButtonElement[];
};

export type AttachToggleGroupHandle = {
  readonly refresh: () => void;
  readonly destroy: () => void;
};

const ITEM_SELECTOR = `[data-slot="${TOGGLE_SLOTS.toggleGroupItem}"]`;
const GROUP_SELECTOR = `[data-slot="${TOGGLE_SLOTS.toggleGroup}"]`;

function isItemDisabled(el: HTMLElement): boolean {
  return (
    el.hasAttribute("disabled") || el.getAttribute("aria-disabled") === "true"
  );
}

export function attachToggleGroup(
  options: AttachToggleGroupOptions,
): AttachToggleGroupHandle {
  const { container, controller } = options;

  let cachedItems: HTMLButtonElement[] | null = null;

  const getOwnedItems = (): HTMLButtonElement[] => {
    if (cachedItems !== null) {
      return cachedItems;
    }
    const raw = options.getItems
      ? options.getItems()
      : Array.from(
          container.querySelectorAll<HTMLButtonElement>(ITEM_SELECTOR),
        );
    const owned = raw.filter(
      (el) => el.isConnected && el.closest(GROUP_SELECTOR) === container,
    );
    const sorted = sortElementsByDomOrder(owned);

    // Warn once in dev builds if duplicate values exist among owned items.
    const maybeProcess = (
      globalThis as { process?: { env?: { NODE_ENV?: string } } }
    ).process;
    if (maybeProcess?.env?.NODE_ENV !== "production") {
      const seen = new Set<string>();
      for (const el of sorted) {
        const val = el.getAttribute("data-value");
        if (val !== null) {
          if (seen.has(val)) {
            devWarn(
              "toggle-group-duplicate-value",
              `ToggleGroup has duplicate item value "${val}".`,
            );
          } else {
            seen.add(val);
          }
        }
      }
    }

    cachedItems = sorted;
    return sorted;
  };

  let roving: RovingFocusHandle | null = null;
  const resolved = controller.getResolved();

  const initRoving = (): void => {
    const items = getOwnedItems();
    const currentResolved = controller.getResolved();
    if (!currentResolved.rovingFocus) {
      for (const item of items) {
        item.tabIndex = isItemDisabled(item) ? -1 : 0;
      }
      return;
    }

    roving = createRovingFocus({
      container,
      orientation: currentResolved.orientation,
      dir: currentResolved.dir,
      wrap: currentResolved.wrap,
      homeEnd: true,
      items: getOwnedItems,
      isDisabled: isItemDisabled,
    });

    const preferred =
      items.find(
        (el) =>
          !isItemDisabled(el) && el.getAttribute("aria-pressed") === "true",
      ) ?? items.find((el) => !isItemDisabled(el));
    if (preferred !== undefined) {
      roving.setActive(preferred, { focus: false });
    }
  };

  initRoving();

  const findOwnedItem = (
    target: EventTarget | null,
  ): HTMLButtonElement | null => {
    if (target === null || !(target instanceof Element)) {
      return null;
    }
    const item = target.closest<HTMLButtonElement>(ITEM_SELECTOR);
    if (item === null || item.closest(GROUP_SELECTOR) !== container) {
      return null;
    }
    return item;
  };

  const maybeAnnounce = (prevVal: string | readonly string[] | null): void => {
    const currentResolved = controller.getResolved();
    const s = controller.store.get();
    const rawNext =
      currentResolved.type === "multiple" ? s.multipleValue : s.singleValue;
    if (prevVal === rawNext) {
      return;
    }
    const nextVal =
      currentResolved.type === "multiple"
        ? [...s.multipleValue]
        : s.singleValue;
    const message = controller.resolveAnnouncement(nextVal);
    if (message !== null && message.trim() !== "") {
      announce(message, { politeness: currentResolved.announcePoliteness });
    }
  };

  const readCurrentValue = (): string | readonly string[] | null => {
    const s = controller.store.get();
    return controller.getResolved().type === "multiple"
      ? s.multipleValue
      : s.singleValue;
  };

  const stopModality: Cleanup = subscribeModality((modality) => {
    controller.dispatch({ type: "MODALITY_CHANGE", modality });
  });

  const onPointerOver = (event: PointerEvent): void => {
    const item = findOwnedItem(event.target);
    if (item === null) return;
    const itemValue = item.getAttribute("data-value");
    if (itemValue === null) return;
    controller.dispatch({
      type: "ITEM_POINTER_ENTER",
      itemValue,
      pointerType: event.pointerType,
      itemDisabled: isItemDisabled(item),
    });
  };

  const onPointerOut = (event: PointerEvent): void => {
    const item = findOwnedItem(event.target);
    if (item === null) return;
    if (
      event.relatedTarget instanceof Node &&
      item.contains(event.relatedTarget)
    ) {
      return;
    }
    const itemValue = item.getAttribute("data-value");
    if (itemValue === null) return;
    controller.dispatch({ type: "ITEM_POINTER_LEAVE", itemValue });
  };

  const onPointerDown = (event: PointerEvent): void => {
    const item = findOwnedItem(event.target);
    if (item === null) return;
    const itemValue = item.getAttribute("data-value");
    if (itemValue === null) return;
    controller.dispatch({
      type: "ITEM_POINTER_DOWN",
      itemValue,
      primary: isPrimaryPointer(event),
      itemDisabled: isItemDisabled(item),
    });
  };

  const onPointerUpOrCancel = (event: PointerEvent): void => {
    const item = findOwnedItem(event.target);
    const itemValue =
      item?.getAttribute("data-value") ??
      controller.store.get().activePressValue;
    if (itemValue === null) return;
    controller.dispatch({
      type:
        event.type === "pointercancel"
          ? "ITEM_POINTER_CANCEL"
          : "ITEM_POINTER_UP",
      itemValue,
    });
  };

  const onFocusIn = (event: FocusEvent): void => {
    const item = findOwnedItem(event.target);
    if (item === null) return;
    const itemValue = item.getAttribute("data-value");
    if (itemValue === null) return;
    controller.dispatch({
      type: "ITEM_FOCUS",
      itemValue,
      modality: getModality(),
    });
  };

  const onFocusOut = (event: FocusEvent): void => {
    const item = findOwnedItem(event.target);
    if (item === null) return;
    const itemValue = item.getAttribute("data-value");
    if (itemValue === null) return;
    controller.dispatch({ type: "ITEM_BLUR", itemValue });
  };

  const onKeyDown = (event: KeyboardEvent): void => {
    if (event.defaultPrevented || isImeComposing(event)) {
      return;
    }
    const item = findOwnedItem(event.target);
    if (item === null) {
      return;
    }
    const itemValue = item.getAttribute("data-value");
    if (itemValue === null) {
      return;
    }
    const itemDisabled = isItemDisabled(item);

    if (event.key === " ") {
      event.preventDefault();
      controller.dispatch({
        type: "ITEM_KEY_SPACE_DOWN",
        itemValue,
        repeat: event.repeat,
        composing: false,
        itemDisabled,
      });
      return;
    }

    if (event.key === "Enter") {
      event.preventDefault();
      if (event.repeat) return;
      const prevVal = readCurrentValue();
      controller.dispatch({
        type: "ITEM_KEY_ENTER_DOWN",
        itemValue,
        repeat: false,
        composing: false,
        itemDisabled,
      });
      maybeAnnounce(prevVal);
      return;
    }

    if (
      event.key === "ArrowLeft" ||
      event.key === "ArrowRight" ||
      event.key === "ArrowUp" ||
      event.key === "ArrowDown" ||
      event.key === "Home" ||
      event.key === "End"
    ) {
      // Prevent ancestor ToggleGroup from handling keys from a nested ToggleGroup.
      event.stopPropagation();
    }
  };

  const onKeyUp = (event: KeyboardEvent): void => {
    if (event.defaultPrevented || isImeComposing(event)) {
      return;
    }
    const item = findOwnedItem(event.target);
    if (item === null) return;
    const itemValue = item.getAttribute("data-value");
    if (itemValue === null) return;

    if (event.key === " ") {
      event.preventDefault();
      const prevVal = readCurrentValue();
      controller.dispatch({
        type: "ITEM_KEY_SPACE_UP",
        itemValue,
        itemDisabled: isItemDisabled(item),
      });
      maybeAnnounce(prevVal);
    }
  };

  const onClick = (event: MouseEvent): void => {
    if (event.defaultPrevented) {
      return;
    }
    const item = findOwnedItem(event.target);
    if (item === null) {
      return;
    }
    const itemValue = item.getAttribute("data-value");
    if (itemValue === null) {
      return;
    }
    const prevVal = readCurrentValue();
    controller.dispatch({
      type: "PRESS_ITEM",
      itemValue,
      itemDisabled: isItemDisabled(item),
    });
    maybeAnnounce(prevVal);
  };

  container.addEventListener("pointerover", onPointerOver);
  container.addEventListener("pointerout", onPointerOut);
  container.addEventListener("pointerdown", onPointerDown);
  container.addEventListener("pointerup", onPointerUpOrCancel);
  container.addEventListener("pointercancel", onPointerUpOrCancel);
  container.addEventListener("contextmenu", onPointerUpOrCancel);
  container.addEventListener("focusin", onFocusIn);
  container.addEventListener("focusout", onFocusOut);
  container.addEventListener("keydown", onKeyDown);
  container.addEventListener("keyup", onKeyUp);
  container.addEventListener("click", onClick);

  let active = true;
  return {
    refresh() {
      if (!active) {
        return;
      }
      cachedItems = null;
      if (roving !== null) {
        roving.refresh();
      } else if (!resolved.rovingFocus) {
        for (const item of getOwnedItems()) {
          item.tabIndex = isItemDisabled(item) ? -1 : 0;
        }
      }
    },
    destroy() {
      if (!active) {
        return;
      }
      active = false;
      cachedItems = null;
      stopModality();
      roving?.destroy();
      roving = null;
      container.removeEventListener("pointerover", onPointerOver);
      container.removeEventListener("pointerout", onPointerOut);
      container.removeEventListener("pointerdown", onPointerDown);
      container.removeEventListener("pointerup", onPointerUpOrCancel);
      container.removeEventListener("pointercancel", onPointerUpOrCancel);
      container.removeEventListener("contextmenu", onPointerUpOrCancel);
      container.removeEventListener("focusin", onFocusIn);
      container.removeEventListener("focusout", onFocusOut);
      container.removeEventListener("keydown", onKeyDown);
      container.removeEventListener("keyup", onKeyUp);
      container.removeEventListener("click", onClick);
    },
  };
}
