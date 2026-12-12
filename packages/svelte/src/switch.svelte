<script lang="ts">
import { untrack } from "svelte";
import { createSwitchController, type SwitchOptions } from "@zealakit/toggle";
import { attachSwitch } from "@zealakit/toggle/attach";
import { setSwitchContext } from "./switch-context.js";
import SwitchThumb from "./switch-thumb.svelte";
import type { SwitchProps } from "./switch-types.js";

let {
  checked = $bindable(),
  defaultChecked = false,
  disabled = false,
  readOnly = false,
  required = false,
  invalid = false,
  name,
  value = "on",
  form,
  id,
  announce = false,
  announcePoliteness = "polite",
  onCheckedChange,
  children,
  ...rest
}: SwitchProps = $props();

const buildOptions = (): SwitchOptions => ({
  ...(checked !== undefined ? { checked } : {}),
  defaultChecked,
  disabled,
  readOnly,
  required,
  invalid,
  ...(name !== undefined ? { name } : {}),
  value,
  ...(form !== undefined ? { form } : {}),
  ...(id !== undefined ? { id } : {}),
  announce,
  announcePoliteness,
  onCheckedChange(next) {
    if (checked !== undefined) {
      checked = next;
    }
    onCheckedChange?.(next);
  },
});

const controller = untrack(() => createSwitchController(buildOptions()));
let switchState = $state(controller.store.get());
let syncVersion = $state(0);

$effect(() => {
  const unsub = controller.store.subscribe((next) => {
    switchState = next;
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
let inputEl = $state<HTMLInputElement | null>(null);

$effect(() => {
  if (buttonEl === null) return;
  return attachSwitch({
    button: buttonEl,
    input: inputEl,
    controller,
  });
});

const switchProps = $derived.by(() => {
  void switchState;
  void syncVersion;
  return controller.getSwitchProps();
});

const thumbProps = $derived.by(() => {
  void switchState;
  void syncVersion;
  return controller.getSwitchThumbProps();
});

const inputProps = $derived.by(() => {
  void switchState;
  void syncVersion;
  return controller.getSwitchInputProps();
});

setSwitchContext({
  getThumbProps: () => thumbProps,
});
</script>

<button bind:this={buttonEl} {...rest} {...switchProps}>
  {#if children}
    {@render children()}
  {:else}
    <SwitchThumb />
  {/if}
</button>
{#if inputProps !== null}
  <input
    bind:this={inputEl}
    type="checkbox"
    tabindex={-1}
    aria-hidden="true"
    checked={inputProps.checked}
    value={inputProps.value}
    name={inputProps.name}
    form={inputProps.form}
    required={inputProps.required}
    disabled={inputProps.disabled}
    data-slot={inputProps["data-slot"]}
    style="position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0;pointer-events:none"
  />
{/if}
