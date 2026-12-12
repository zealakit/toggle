<script lang="ts">
import { untrack } from "svelte";
import {
  createToggleButtonController,
  type ToggleButtonOptions,
} from "@zealakit/toggle";
import { attachToggleButton } from "@zealakit/toggle/attach";
import type { ToggleButtonProps } from "./toggle-button-types.js";

let {
  pressed = $bindable(),
  defaultPressed = false,
  disabled = false,
  id,
  announce = false,
  announcePoliteness = "polite",
  onPressedChange,
  children,
  ...rest
}: ToggleButtonProps = $props();

const buildOptions = (): ToggleButtonOptions => ({
  ...(pressed !== undefined ? { pressed } : {}),
  defaultPressed,
  disabled,
  ...(id !== undefined ? { id } : {}),
  announce,
  announcePoliteness,
  onPressedChange(next) {
    if (pressed !== undefined) {
      pressed = next;
    }
    onPressedChange?.(next);
  },
});

const controller = untrack(() => createToggleButtonController(buildOptions()));
let buttonState = $state(controller.store.get());
let syncVersion = $state(0);

$effect(() => {
  const unsub = controller.store.subscribe((next) => {
    buttonState = next;
  });
  return unsub;
});

$effect(() => {
  controller.sync(buildOptions());
  untrack(() => {
    syncVersion += 1;
  });
});

let buttonEl = $state<HTMLButtonElement | null>(null);

$effect(() => {
  if (buttonEl === null) return;
  return attachToggleButton({ button: buttonEl, controller });
});

const buttonProps = $derived.by(() => {
  void buttonState;
  void syncVersion;
  return controller.getProps();
});
</script>

<button bind:this={buttonEl} {...rest} {...buttonProps}>
  {@render children?.()}
</button>
