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
import { multipleValuesEqual } from "../toggle-group/value.js";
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
  let rovingConfig: {
    rovingFocus: boolean;
    orientation: string;
    dir: string;
    wrap: boolean;
  } | null = null;

  const initRoving = (): void => {
    roving?.destroy();
    roving = null;
    const items = getOwnedItems();
    const currentResolved = controller.getResolved();
    rovingConfig = {
      rovingFocus: currentResolved.rovingFocus,
      orientation: currentResolved.orientation,
      dir: currentResolved.dir,
      wrap: currentResolved.wrap,
    };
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

  const readCurrentValue = (): string | readonly string[] | null => {
    const s = controller.store.get();
    return controller.getResolved().type === "multiple"
      ? s.multipleValue
      : s.singleValue;
  };

  const valuesEqual = (
    a: string | readonly string[] | null,
    b: string | readonly string[] | null,
  ): boolean => {
    if (Array.isArray(a) && Array.isArray(b)) {
      return multipleValuesEqual(a, b);
    }
    return Object.is(a, b);
  };

  let lastCommittedValue = readCurrentValue();
  let pendingAnnounceToken = 0;

  const armAnnouncement = (action: () => void): void => {
    const token = pendingAnnounceToken + 1;
    pendingAnnounceToken = token;
    action();
    if (pendingAnnounceToken === token) {
      queueMicrotask(() => {
        if (pendingAnnounceToken === token) {
          pendingAnnounceToken = 0;
        }
      });
    }
  };

  const stopStoreSub: Cleanup = controller.store.subscribe(() => {
    const rawNext = readCurrentValue();
    if (valuesEqual(lastCommittedValue, rawNext)) {
      return;
    }
    lastCommittedValue = rawNext;
    if (pendingAnnounceToken === 0) {
      return;
    }
    pendingAnnounceToken = 0;
    const currentResolved = controller.getResolved();
    const nextVal = Array.isArray(rawNext)
      ? [...rawNext]
      : (rawNext as string | null);
    const message = controller.resolveAnnouncement(nextVal);
    if (message !== null && message.trim() !== "") {
      announce(message, { politeness: currentResolved.announcePoliteness });
    }
  });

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

  const win = container.ownerDocument?.defaultView ?? null;
  let mutationObserver: MutationObserver | null = null;
  if (typeof MutationObserver === "function") {
    mutationObserver = new MutationObserver(() => {
      cachedItems = null;
    });
    mutationObserver.observe(container, { childList: true, subtree: true });
  }
  let detachWindowPointerEnd = (): void => {};
  const onWindowPointerEnd = (event: PointerEvent): void => {
    detachWindowPointerEnd();
    const activePress = controller.store.get().activePressValue;
    if (activePress === null) return;
    controller.dispatch({
      type:
        event.type === "pointerup" ? "ITEM_POINTER_UP" : "ITEM_POINTER_CANCEL",
      itemValue: activePress,
    });
  };
  detachWindowPointerEnd = (): void => {
    win?.removeEventListener("pointerup", onWindowPointerEnd);
    win?.removeEventListener("pointercancel", onWindowPointerEnd);
  };
  const attachWindowPointerEnd = (): void => {
    win?.addEventListener("pointerup", onWindowPointerEnd);
    win?.addEventListener("pointercancel", onWindowPointerEnd);
  };
  const onPointerDown = (event: PointerEvent): void => {
    const item = findOwnedItem(event.target);
    if (item === null) return;
    const itemValue = item.getAttribute("data-value");
    if (itemValue === null) return;
    const primary = isPrimaryPointer(event);
    if (primary) {
      attachWindowPointerEnd();
    }
    controller.dispatch({
      type: "ITEM_POINTER_DOWN",
      itemValue,
      primary,
      itemDisabled: isItemDisabled(item),
    });
  };

  const onPointerUpOrCancel = (event: Event): void => {
    detachWindowPointerEnd();
    const item = findOwnedItem(event.target);
    const itemValue =
      controller.store.get().activePressValue ??
      item?.getAttribute("data-value") ??
      null;
    if (itemValue === null) return;
    controller.dispatch({
      type:
        event.type === "pointerup" ? "ITEM_POINTER_UP" : "ITEM_POINTER_CANCEL",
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
    const currentResolved = controller.getResolved();
    const isNavKey =
      currentResolved.rovingFocus &&
      (event.key === "Home" ||
        event.key === "End" ||
        (currentResolved.orientation === "horizontal" &&
          (event.key === "ArrowLeft" || event.key === "ArrowRight")) ||
        (currentResolved.orientation === "vertical" &&
          (event.key === "ArrowUp" || event.key === "ArrowDown")));
    const item = findOwnedItem(event.target);
    if (item !== null && isNavKey) {
      // Prevent ancestor ToggleGroup from handling keys from a nested ToggleGroup
      // even when rovingFocus already called event.preventDefault().
      event.stopPropagation();
    }
    if (event.defaultPrevented || isImeComposing(event)) {
      return;
    }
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
      armAnnouncement(() => {
        controller.dispatch({
          type: "ITEM_KEY_ENTER_DOWN",
          itemValue,
          repeat: false,
          composing: false,
          itemDisabled,
        });
      });
      return;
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
      armAnnouncement(() => {
        controller.dispatch({
          type: "ITEM_KEY_SPACE_UP",
          itemValue,
          itemDisabled: isItemDisabled(item),
        });
      });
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
    armAnnouncement(() => {
      controller.dispatch({
        type: "PRESS_ITEM",
        itemValue,
        itemDisabled: isItemDisabled(item),
      });
    });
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
      const currentResolved = controller.getResolved();
      const configChanged =
        rovingConfig === null ||
        rovingConfig.rovingFocus !== currentResolved.rovingFocus ||
        rovingConfig.orientation !== currentResolved.orientation ||
        rovingConfig.dir !== currentResolved.dir ||
        rovingConfig.wrap !== currentResolved.wrap;
      if (configChanged) {
        initRoving();
        return;
      }
      if (roving !== null) {
        roving.refresh();
      } else if (!currentResolved.rovingFocus) {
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
      detachWindowPointerEnd();
      mutationObserver?.disconnect();
      mutationObserver = null;
      cachedItems = null;
      pendingAnnounceToken = 0;
      stopStoreSub();
      stopModality();
      roving?.destroy();
      roving = null;
      rovingConfig = null;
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
      win?.removeEventListener("pointerup", onWindowPointerEnd);
      win?.removeEventListener("pointercancel", onWindowPointerEnd);
    },
  };
}
