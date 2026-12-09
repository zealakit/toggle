<script lang="ts">
import {
  Switch,
  SwitchThumb,
  ToggleButton,
  ToggleGroup,
  ToggleGroupItem,
} from "../../dist/index.js";

let { onCheckedChange }: { onCheckedChange?: (v: boolean) => void } = $props();
let checked = $state(false);
</script>

<form>
  <Switch bind:checked name="alerts" aria-label="Alerts" {onCheckedChange}>
    <SwitchThumb />
  </Switch>
</form>

<ToggleButton defaultPressed={false}>Bold</ToggleButton>

<ToggleGroup type="single" deselectable={false} defaultValue="a">
  <ToggleGroupItem value="a">Alpha</ToggleGroupItem>
  <ToggleGroupItem value="b" disabled>Beta</ToggleGroupItem>
  <ToggleGroupItem value="c">Gamma</ToggleGroupItem>
</ToggleGroup>
