"use client";

import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useReducer,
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

  const [, forceRender] = useReducer((n: number) => n + 1, 0);

  useIsomorphicLayoutEffect(() => {
    const prevState = controller.store.get();
    const prev = controller.getResolved();
    controller.sync(options);
    const next = controller.getResolved();
    if (
      controller.store.get() === prevState &&
      (prev.disabled !== next.disabled ||
        prev.readOnly !== next.readOnly ||
        prev.required !== next.required ||
        prev.invalid !== next.invalid ||
        prev.name !== next.name ||
        prev.value !== next.value ||
        prev.form !== next.form ||
        prev.id !== next.id ||
        prev.ariaLabel !== next.ariaLabel ||
        prev.ariaLabelledBy !== next.ariaLabelledBy ||
        prev.ariaDescribedBy !== next.ariaDescribedBy ||
        prev.hasFormControl !== next.hasFormControl)
    ) {
      forceRender();
    }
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
  const r = controller.getResolved();
  const thumbInvalid = state.invalid || state.invalidProp;
  const thumbProps = useMemo<Record<string, unknown>>(
    () => controller.getSwitchThumbProps(),
    // oxlint-disable-next-line react/exhaustive-deps -- keyed on all inputs read by getSwitchThumbProps
    [
      controller,
      state.checked,
      state.hovered,
      state.pressed,
      thumbInvalid,
      r.disabled,
      r.readOnly,
      r.required,
    ],
  );

  return {
    state,
    controller,
    buttonRef,
    inputRef,
    switchProps: toReactProps(controller.getSwitchProps()),
    thumbProps,
    inputProps: rawInputProps ? toReactProps(rawInputProps) : null,
  };
}
