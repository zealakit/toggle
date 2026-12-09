import { getContext, setContext } from "svelte";

export type SwitchContextValue = {
  readonly getThumbProps: () => Record<string, unknown>;
};

const SWITCH_KEY = Symbol("zealakit-toggle-switch");

export function setSwitchContext(value: SwitchContextValue): void {
  setContext(SWITCH_KEY, value);
}

export function getSwitchContext(): SwitchContextValue {
  const ctx = getContext<SwitchContextValue | undefined>(SWITCH_KEY);
  if (ctx === undefined) {
    throw new Error("SwitchThumb must be rendered inside <Switch>.");
  }
  return ctx;
}
