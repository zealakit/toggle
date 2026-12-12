<script lang="ts">
import { untrack } from "svelte";
import {
  createToggleGroupController,
  type ToggleGroupOptions,
} from "@zealakit/toggle";
import {
  attachToggleGroup,
  type AttachToggleGroupHandle,
} from "@zealakit/toggle/attach";
import { setToggleGroupContext } from "./toggle-group-context.js";
import type { ToggleGroupProps } from "./toggle-group-types.js";

let {
  type = "single",
  value = $bindable(),
  defaultValue,
  deselectable = true,
  disabled = false,
  orientation = "horizontal",
  dir = "auto",
  wrap = true,
  rovingFocus = true,
  id,
  announce = false,
  announcePoliteness = "polite",
  onValueChange,
  children,
  ...rest
}: ToggleGroupProps = $props();

const buildOptions = (): ToggleGroupOptions => {
  const common = {
    disabled,
    orientation,
    dir,
    wrap,
    rovingFocus,
    announce,
    announcePoliteness,
    ...(id !== undefined ? { id } : {}),
  };
  if (type === "multiple") {
    return {
      ...common,
      type: "multiple",
      ...(value !== undefined ? { value: value as string[] } : {}),
      ...(defaultValue !== undefined
        ? { defaultValue: defaultValue as string[] }
        : {}),
      onValueChange(next: string[]) {
        if (value !== undefined) {
          value = next;
        }
        (onValueChange as ((v: string[]) => void) | undefined)?.(next);
      },
    };
  }
  return {
    ...common,
    type: "single",
    deselectable,
    ...(value !== undefined ? { value: value as string | null } : {}),
    ...(defaultValue !== undefined
      ? { defaultValue: defaultValue as string | null }
      : {}),
    onValueChange(next: string | null) {
      if (value !== undefined) {
        value = next;
      }
      (onValueChange as ((v: string | null) => void) | undefined)?.(next);
    },
  };
};

const controller = untrack(() => createToggleGroupController(buildOptions()));
let groupState = $state(controller.store.get());
let syncVersion = $state(0);

$effect(() => {
  const unsub = controller.store.subscribe((next) => {
    groupState = next;
  });
  return unsub;
});

$effect(() => {
  const prev = controller.getResolved();
  controller.sync(buildOptions());
  const next = controller.getResolved();
  untrack(() => {
    syncVersion += 1;
    if (
      prev.rovingFocus !== next.rovingFocus ||
      prev.orientation !== next.orientation ||
      prev.dir !== next.dir ||
      prev.wrap !== next.wrap
    ) {
      scheduleRefresh();
    }
  });
});

let containerEl = $state<HTMLDivElement | null>(null);
let attachHandle: AttachToggleGroupHandle | null = null;

$effect(() => {
  if (containerEl === null) return;
  const handle = attachToggleGroup({ container: containerEl, controller });
  attachHandle = handle;
  return () => {
    handle.destroy();
    attachHandle = null;
  };
});

const groupProps = $derived.by(() => {
  void groupState;
  void syncVersion;
  return controller.getGroupProps();
});

let refreshPending = false;
function scheduleRefresh() {
  if (refreshPending) return;
  refreshPending = true;
  queueMicrotask(() => {
    refreshPending = false;
    attachHandle?.refresh();
  });
}

setToggleGroupContext({
  getItemProps(item) {
    void groupState;
    void syncVersion;
    return controller.getItemProps(item);
  },
  refresh: scheduleRefresh,
});
</script>

<div bind:this={containerEl} {...rest} {...groupProps}>
  {@render children?.()}
</div>
