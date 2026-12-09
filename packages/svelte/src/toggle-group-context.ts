import { getContext, setContext } from "svelte";
import type { ToggleGroupItemInput } from "@zealakit/toggle";

export type ToggleGroupContextValue = {
  readonly getItemProps: (
    item: ToggleGroupItemInput,
  ) => Record<string, unknown>;
  readonly refresh: () => void;
};

const TOGGLE_GROUP_KEY = Symbol("zealakit-toggle-group");

export function setToggleGroupContext(value: ToggleGroupContextValue): void {
  setContext(TOGGLE_GROUP_KEY, value);
}

export function getToggleGroupContext(): ToggleGroupContextValue {
  const ctx = getContext<ToggleGroupContextValue | undefined>(TOGGLE_GROUP_KEY);
  if (ctx === undefined) {
    throw new Error(
      "ToggleGroupItem must be rendered inside <ToggleGroup>.",
    );
  }
  return ctx;
}
