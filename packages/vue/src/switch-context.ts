import type { InjectionKey, Ref } from "vue";

export type SwitchContextValue = {
  readonly thumbProps: Ref<Record<string, unknown>>;
};

export const SwitchContextKey: InjectionKey<SwitchContextValue> = Symbol(
  "zealakit-toggle-switch",
);
