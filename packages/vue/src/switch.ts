import {
  computed,
  defineComponent,
  getCurrentInstance,
  h,
  mergeProps,
  nextTick,
  onBeforeUnmount,
  onMounted,
  provide,
  ref,
  watch,
  type CSSProperties,
  type PropType,
} from "vue";
import {
  createSwitchController,
  type SwitchAnnounce,
  type SwitchOptions,
} from "@zealakit/toggle";
import { attachSwitch } from "@zealakit/toggle/attach";
import type { Politeness } from "@zealakit/ui-engine";
import { SwitchContextKey } from "./switch-context.js";
import { SwitchThumb } from "./switch-thumb.js";

export const Switch = defineComponent({
  name: "Switch",
  inheritAttrs: false,
  props: {
    checked: {
      type: Boolean as PropType<boolean | undefined>,
      default: undefined,
    },
    defaultChecked: { type: Boolean, default: false },
    disabled: { type: Boolean, default: false },
    readOnly: { type: Boolean, default: false },
    required: { type: Boolean, default: false },
    invalid: { type: Boolean, default: false },
    name: { type: String as PropType<string | undefined>, default: undefined },
    value: { type: String, default: "on" },
    form: { type: String as PropType<string | undefined>, default: undefined },
    announce: {
      type: [Boolean, String, Function] as PropType<SwitchAnnounce>,
      default: false,
    },
    announcePoliteness: {
      type: String as PropType<Politeness>,
      default: "polite",
    },
  },
  emits: {
    "update:checked": (_checked: boolean) => true,
    checkedChange: (_checked: boolean) => true,
  },
  setup(props, { attrs, slots, emit }) {
    const instance = getCurrentInstance();
    const isControlled = () =>
      instance?.vnode.props?.checked !== undefined ||
      props.checked !== undefined;

    const buildOptions = (): SwitchOptions => ({
      ...(isControlled() ? { checked: Boolean(props.checked) } : {}),
      defaultChecked: props.defaultChecked,
      disabled: props.disabled,
      readOnly: props.readOnly,
      required: props.required,
      invalid: props.invalid,
      ...(props.name !== undefined ? { name: props.name } : {}),
      value: props.value,
      ...(props.form !== undefined ? { form: props.form } : {}),
      ...(typeof attrs.id === "string" ? { id: attrs.id } : {}),
      announce: props.announce,
      announcePoliteness: props.announcePoliteness,
      onCheckedChange(next) {
        emit("update:checked", next);
        emit("checkedChange", next);
      },
    });

    const controller = createSwitchController(buildOptions());
    const state = ref(controller.store.get());
    const optionsVersion = ref(0);
    const unsub = controller.store.subscribe((next) => {
      state.value = next;
    });

    const buttonRef = ref<HTMLButtonElement | null>(null);
    const inputRef = ref<HTMLInputElement | null>(null);
    let detach: (() => void) | null = null;
    let mounted = false;

    const reattach = () => {
      detach?.();
      detach = null;
      if (mounted && buttonRef.value !== null) {
        detach = attachSwitch({
          button: buttonRef.value,
          input: inputRef.value,
          controller,
        });
      }
    };

    watch(
      () => [
        props.checked,
        props.disabled,
        props.readOnly,
        props.required,
        props.invalid,
        props.name,
        props.value,
        props.form,
        props.announce,
        props.announcePoliteness,
        attrs.id,
      ],
      () => {
        const hadInput = controller.shouldRenderInput();
        controller.sync(buildOptions());
        optionsVersion.value += 1;
        if (hadInput !== controller.shouldRenderInput()) {
          void nextTick(() => {
            reattach();
          });
        }
      },
    );

    onMounted(() => {
      mounted = true;
      reattach();
    });

    onBeforeUnmount(() => {
      mounted = false;
      detach?.();
      detach = null;
      unsub();
    });

    const thumbProps = computed(() => {
      void state.value;
      void optionsVersion.value;
      return controller.getSwitchThumbProps() as Record<string, unknown>;
    });

    provide(SwitchContextKey, { thumbProps });

    return () => {
      void state.value;
      void optionsVersion.value;
      const swProps = controller.getSwitchProps() as Record<string, unknown>;
      const inputProps = controller.getSwitchInputProps();

      const defaultChildren = slots.default?.();
      const buttonNode = h(
        "button",
        mergeProps(attrs, swProps, { ref: buttonRef }),
        defaultChildren && defaultChildren.length > 0
          ? defaultChildren
          : h(SwitchThumb),
      );

      if (inputProps === null) {
        return buttonNode;
      }

      const { style, ...restInput } = inputProps;
      return [
        buttonNode,
        h("input", {
          ...restInput,
          ref: inputRef,
          style: style as CSSProperties,
        }),
      ];
    };
  },
});
