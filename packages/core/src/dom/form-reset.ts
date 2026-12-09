import type { Cleanup } from "@zealakit/ui-engine";

/**
 * Listen for ancestor `<form>` reset events and invoke `onReset` on a
 * microtask so restoration runs after native browser reset settles.
 */
export function attachFormReset(
  input: HTMLInputElement | null,
  onReset: () => void,
): Cleanup {
  if (input === null) {
    return () => {};
  }
  const owner = input.form;
  if (owner === null) {
    return () => {};
  }

  let active = true;
  const handleReset = (): void => {
    queueMicrotask(() => {
      if (active) {
        onReset();
      }
    });
  };

  owner.addEventListener("reset", handleReset);
  return () => {
    if (!active) {
      return;
    }
    active = false;
    owner.removeEventListener("reset", handleReset);
  };
}
