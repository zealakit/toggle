import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  createSwitchController,
  toReactProps,
  type SwitchController,
  type SwitchOptions,
  type SwitchState,
} from "@zealakit/toggle";
import { attachSwitch } from "@zealakit/toggle/attach";

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

export type UseSwitchReturn = {
  readonly state: SwitchState;
  readonly controller: SwitchController;
  readonly buttonRef: React.RefObject<HTMLButtonElement | null>;
  readonly inputRef: React.RefObject<HTMLInputElement | null>;
  readonly switchProps: Record<string, unknown>;
  readonly thumbProps: Record<string, unknown>;
  readonly inputProps: Record<string, unknown> | null;
};

export function useSwitch(options: SwitchOptions = {}): UseSwitchReturn {
  const [controller] = useState(() => createSwitchController(options));

  const state = useSyncExternalStore(
    controller.store.subscribe,
    controller.store.get,
    controller.store.get,
  );

  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useIsomorphicLayoutEffect(() => {
    controller.sync(options);
  });

  const hasFormControl = controller.shouldRenderInput();

  useIsomorphicLayoutEffect(() => {
    const button = buttonRef.current;
    if (button === null) {
      return;
    }
    return attachSwitch({
      button,
      input: inputRef.current,
      controller,
    });
  }, [controller, hasFormControl]);

  const rawInputProps = controller.getSwitchInputProps();

  return {
    state,
    controller,
    buttonRef,
    inputRef,
    switchProps: toReactProps(controller.getSwitchProps()),
    thumbProps: toReactProps(controller.getSwitchThumbProps()),
    inputProps: rawInputProps ? toReactProps(rawInputProps) : null,
  };
}
