import {
  useEffect,
  useLayoutEffect,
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

  useIsomorphicLayoutEffect(() => {
    controller.sync(options);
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
