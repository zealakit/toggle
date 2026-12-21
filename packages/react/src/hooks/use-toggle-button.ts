"use client";

import {
  useEffect,
  useLayoutEffect,
  useReducer,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  createToggleButtonController,
  toReactProps,
  type ToggleButtonController,
  type ToggleButtonOptions,
  type ToggleButtonState,
} from "@zealakit/toggle";
import { attachToggleButton } from "@zealakit/toggle/attach";

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

export type UseToggleButtonReturn = {
  readonly state: ToggleButtonState;
  readonly controller: ToggleButtonController;
  readonly buttonRef: React.RefObject<HTMLButtonElement | null>;
  readonly buttonProps: Record<string, unknown>;
};

export function useToggleButton(
  options: ToggleButtonOptions = {},
): UseToggleButtonReturn {
  const [controller] = useState(() => createToggleButtonController(options));

  const state = useSyncExternalStore(
    controller.store.subscribe,
    controller.store.get,
    controller.store.get,
  );

  const buttonRef = useRef<HTMLButtonElement | null>(null);

  const [, forceRender] = useReducer((n: number) => n + 1, 0);

  useIsomorphicLayoutEffect(() => {
    const prevState = controller.store.get();
    const prev = controller.getResolved();
    controller.sync(options);
    const next = controller.getResolved();
    if (
      controller.store.get() === prevState &&
      (prev.disabled !== next.disabled ||
        prev.id !== next.id ||
        prev.ariaLabel !== next.ariaLabel ||
        prev.ariaLabelledBy !== next.ariaLabelledBy ||
        prev.ariaDescribedBy !== next.ariaDescribedBy)
    ) {
      forceRender();
    }
  });

  useIsomorphicLayoutEffect(() => {
    const button = buttonRef.current;
    if (button === null) {
      return;
    }
    return attachToggleButton({ button, controller });
  }, [controller]);

  return {
    state,
    controller,
    buttonRef,
    buttonProps: toReactProps(controller.getProps()),
  };
}
