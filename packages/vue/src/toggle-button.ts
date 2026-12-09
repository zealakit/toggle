import {
  defineComponent,
  getCurrentInstance,
  h,
  mergeProps,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
  type PropType,
} from "vue";
import {
  createToggleButtonController,
  type ToggleButtonAnnounce,
  type ToggleButtonOptions,
} from "@zealakit/toggle";
import { attachToggleButton } from "@zealakit/toggle/attach";
import type { Politeness } from "@zealakit/ui-engine";

export const ToggleButton = defineComponent({
  name: "ToggleButton",
  inheritAttrs: false,
  props: {
    pressed: {
      type: Boolean as PropType<boolean | undefined>,
      default: undefined,
    },
    defaultPressed: { type: Boolean, default: false },
    disabled: { type: Boolean, default: false },
    announce: {
      type: [Boolean, String, Function] as PropType<ToggleButtonAnnounce>,
      default: false,
    },
    announcePoliteness: {
      type: String as PropType<Politeness>,
      default: "polite",
    },
  },
  emits: {
    "update:pressed": (_pressed: boolean) => true,
    pressedChange: (_pressed: boolean) => true,
  },
  setup(props, { attrs, slots, emit }) {
    const instance = getCurrentInstance();
    const isControlled = () =>
      instance?.vnode.props?.pressed !== undefined ||
      props.pressed !== undefined;

    const buildOptions = (): ToggleButtonOptions => ({
      ...(isControlled() ? { pressed: Boolean(props.pressed) } : {}),
      defaultPressed: props.defaultPressed,
      disabled: props.disabled,
      ...(typeof attrs.id === "string" ? { id: attrs.id } : {}),
      announce: props.announce,
      announcePoliteness: props.announcePoliteness,
      onPressedChange(next) {
        emit("update:pressed", next);
        emit("pressedChange", next);
      },
    });

    const controller = createToggleButtonController(buildOptions());
    const state = ref(controller.store.get());
    const unsub = controller.store.subscribe((next) => {
      state.value = next;
    });

    const buttonRef = ref<HTMLButtonElement | null>(null);
    let detach: (() => void) | null = null;

    watch(
      () => [
        props.pressed,
        props.disabled,
        props.announce,
        props.announcePoliteness,
        attrs.id,
      ],
      () => {
        controller.sync(buildOptions());
      },
    );

    onMounted(() => {
      if (buttonRef.value !== null) {
        detach = attachToggleButton({ button: buttonRef.value, controller });
      }
    });

    onBeforeUnmount(() => {
      detach?.();
      detach = null;
      unsub();
    });

    return () => {
      void state.value;
      return h(
        "button",
        mergeProps(attrs, controller.getProps() as Record<string, unknown>, {
          ref: buttonRef,
        }),
        slots.default?.(),
      );
    };
  },
});
