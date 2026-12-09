<script lang="ts">
import { getToggleGroupContext } from "./toggle-group-context.js";
import type { ToggleGroupItemProps } from "./toggle-group-types.js";

let { value, disabled = false, children, ...rest }: ToggleGroupItemProps =
  $props();
const ctx = getToggleGroupContext();

const itemProps = $derived(ctx.getItemProps({ value, disabled }));

$effect(() => {
  void value;
  void disabled;
  ctx.refresh();
  return () => ctx.refresh();
});
</script>

<button {...rest} {...itemProps}>
  {@render children?.()}
</button>
