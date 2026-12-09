import type { InjectionKey, Ref } from "vue";
import type {
  ToggleGroupItemInput,
  ToggleGroupState,
} from "@zealakit/toggle";

export type ToggleGroupContextValue = {
  readonly state: Ref<ToggleGroupState>;
  readonly getItemProps: (
    item: ToggleGroupItemInput,
  ) => Record<string, unknown>;
  readonly refresh: () => void;
};

export const ToggleGroupContextKey: InjectionKey<ToggleGroupContextValue> =
  Symbol("zealakit-toggle-group");
