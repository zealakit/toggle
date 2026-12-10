import { defineComponent, h, inject, mergeProps } from "vue";
import { SwitchContextKey } from "./switch-context.js";

export const SwitchThumb = defineComponent({
  name: "SwitchThumb",
  inheritAttrs: false,
  setup(_props, { attrs, slots }) {
    const ctx = inject(SwitchContextKey, null);
    if (ctx === null) {
      throw new Error("SwitchThumb must be rendered inside <Switch>.");
    }
    return () =>
      h("span", mergeProps(attrs, ctx.thumbProps.value), slots.default?.());
  },
});
