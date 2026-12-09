import {
  announce,
  focusElement,
  getModality,
  subscribeModality,
  type Cleanup,
} from "@zealakit/ui-engine";
import { isImeComposing } from "@zealakit/ui-engine/keyboard";
import { isPrimaryPointer } from "@zealakit/ui-engine/pointer";
import { devWarn } from "../shared/index.js";
import type { SwitchController } from "../switch/index.js";
import { attachFormReset } from "./form-reset.js";

export type AttachSwitchOptions = {
  readonly button: HTMLButtonElement;
  readonly input?: HTMLInputElement | null;
  readonly controller: SwitchController;
};

export function attachSwitch(options: AttachSwitchOptions): Cleanup {
  const { button, input = null, controller } = options;

  const hasLabel =
    Boolean(button.textContent?.trim()) ||
    button.hasAttribute("aria-label") ||
    button.hasAttribute("aria-labelledby") ||
    (button.labels != null && button.labels.length > 0);
  if (!hasLabel) {
    devWarn(
      "switch-missing-label",
      "Switch has no accessible label. Provide text content, aria-label, aria-labelledby, or an associated <label>.",
    );
  }

  const maybeAnnounce = (prevChecked: boolean): void => {
    const resolved = controller.getResolved();
    if (resolved.disabled || resolved.readOnly) {
      return;
    }
    const nextChecked = !prevChecked;
    const message = controller.resolveAnnouncement(nextChecked);
    if (message !== null && message.trim() !== "") {
      announce(message, { politeness: resolved.announcePoliteness });
    }
  };

  const stopModality = subscribeModality((modality) => {
    controller.dispatch({ type: "MODALITY_CHANGE", modality });
  });

  const onPointerEnter = (event: PointerEvent): void => {
    controller.dispatch({
      type: "POINTER_ENTER",
      pointerType: event.pointerType,
    });
  };
  const onPointerLeave = (): void => {
    controller.dispatch({ type: "POINTER_LEAVE" });
  };
  const onPointerDown = (event: PointerEvent): void => {
    controller.dispatch({
      type: "POINTER_DOWN",
      primary: isPrimaryPointer(event),
    });
  };
  const onPointerUp = (): void => {
    controller.dispatch({ type: "POINTER_UP" });
  };
  const onPointerCancel = (): void => {
    controller.dispatch({ type: "POINTER_CANCEL" });
  };
  const onFocus = (): void => {
    controller.dispatch({ type: "FOCUS", modality: getModality() });
  };
  const onBlur = (): void => {
    controller.dispatch({ type: "BLUR" });
  };

  const onKeyDown = (event: KeyboardEvent): void => {
    if (event.defaultPrevented || isImeComposing(event)) {
      return;
    }
    if (event.key === " ") {
      event.preventDefault();
      controller.dispatch({
        type: "KEY_SPACE_DOWN",
        repeat: event.repeat,
        composing: false,
      });
      return;
    }
    if (event.key === "Enter") {
      event.preventDefault();
      if (event.repeat) {
        return;
      }
      const prev = controller.store.get().checked;
      controller.dispatch({
        type: "KEY_ENTER_DOWN",
        repeat: false,
        composing: false,
      });
      maybeAnnounce(prev);
    }
  };

  const onKeyUp = (event: KeyboardEvent): void => {
    if (event.defaultPrevented || isImeComposing(event)) {
      return;
    }
    if (event.key === " ") {
      event.preventDefault();
      const prev = controller.store.get().checked;
      const wasPressed = controller.store.get().pressed;
      controller.dispatch({ type: "KEY_SPACE_UP" });
      if (wasPressed) {
        maybeAnnounce(prev);
      }
    }
  };

  const onClick = (event: MouseEvent): void => {
    if (event.defaultPrevented) {
      return;
    }
    const prev = controller.store.get().checked;
    controller.dispatch({ type: "TOGGLE" });
    maybeAnnounce(prev);
  };

  button.addEventListener("pointerenter", onPointerEnter);
  button.addEventListener("pointerleave", onPointerLeave);
  button.addEventListener("pointerdown", onPointerDown);
  button.addEventListener("pointerup", onPointerUp);
  button.addEventListener("pointercancel", onPointerCancel);
  button.addEventListener("contextmenu", onPointerCancel);
  button.addEventListener("focus", onFocus);
  button.addEventListener("blur", onBlur);
  button.addEventListener("keydown", onKeyDown);
  button.addEventListener("keyup", onKeyUp);
  button.addEventListener("click", onClick);

  const onInvalid = (): void => {
    controller.setInvalid(true);
    focusElement(button);
  };
  input?.addEventListener("invalid", onInvalid);
  const stopReset = attachFormReset(input, () => {
    controller.reset();
    if (input !== null) {
      input.checked = controller.store.get().checked;
    }
  });

  let active = true;
  return () => {
    if (!active) {
      return;
    }
    active = false;
    stopModality();
    stopReset();
    button.removeEventListener("pointerenter", onPointerEnter);
    button.removeEventListener("pointerleave", onPointerLeave);
    button.removeEventListener("pointerdown", onPointerDown);
    button.removeEventListener("pointerup", onPointerUp);
    button.removeEventListener("pointercancel", onPointerCancel);
    button.removeEventListener("contextmenu", onPointerCancel);
    button.removeEventListener("focus", onFocus);
    button.removeEventListener("blur", onBlur);
    button.removeEventListener("keydown", onKeyDown);
    button.removeEventListener("keyup", onKeyUp);
    button.removeEventListener("click", onClick);
    input?.removeEventListener("invalid", onInvalid);
  };
}
