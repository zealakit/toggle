<script lang="ts">
import { getSwitchContext } from "./switch-context.js";
import type { SwitchThumbProps } from "./switch-types.js";

let { children, ...rest }: SwitchThumbProps = $props();
const ctx = getSwitchContext();
const thumbProps = $derived(ctx.getThumbProps());
</script>

<span {...rest} {...thumbProps}>
  {@render children?.()}
</span>
