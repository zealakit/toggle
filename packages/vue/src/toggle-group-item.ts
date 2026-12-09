import {
  defineComponent,
  h,
  inject,
  mergeProps,
  onBeforeUnmount,
  onMounted,
  watch,
} from "vue";
import { ToggleGroupContextKey } from "./toggle-group-context.js";

export const ToggleGroupItem = defineComponent({
  name: "ToggleGroupItem",
  inheritAttrs: false,
  props: {
    value: { type: String, required: true },
    disabled: { type: Boolean, default: false },
  },
  setup(props, { attrs, slots }) {
    const ctx = inject(ToggleGroupContextKey, null);
    if (ctx === null) {
      throw new Error(
        "ToggleGroupItem must be rendered inside <ToggleGroup>.",
      );
    }

    onMounted(() => ctx.refresh());
    onBeforeUnmount(() => ctx.refresh());
    watch(
      () => [props.value, props.disabled],
      () => ctx.refresh(),
    );

    return () => {
      void ctx.state.value;
      const itemProps = ctx.getItemProps({
        value: props.value,
        disabled: props.disabled,
      });
      return h("button", mergeProps(attrs, itemProps), slots.default?.());
    };
  },
});
