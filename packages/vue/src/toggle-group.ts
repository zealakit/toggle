import {
  defineComponent,
  getCurrentInstance,
  h,
  mergeProps,
  onBeforeUnmount,
  onMounted,
  provide,
  ref,
  watch,
  type PropType,
} from "vue";
import {
  createToggleGroupController,
  type ToggleGroupAnnounce,
  type ToggleGroupOptions,
  type ToggleGroupOrientation,
  type ToggleGroupType,
} from "@zealakit/toggle";
import {
  attachToggleGroup,
  type AttachToggleGroupHandle,
} from "@zealakit/toggle/attach";
import type { Politeness } from "@zealakit/ui-engine";
import type { RovingDirection } from "@zealakit/ui-engine/keyboard";
import { ToggleGroupContextKey } from "./toggle-group-context.js";

export const ToggleGroup = defineComponent({
  name: "ToggleGroup",
  inheritAttrs: false,
  props: {
    type: {
      type: String as PropType<ToggleGroupType>,
      default: "single",
    },
    value: {
      type: [String, Array, null] as unknown as PropType<
        string | null | string[] | undefined
      >,
      default: undefined,
    },
    defaultValue: {
      type: [String, Array, null] as unknown as PropType<
        string | null | string[]
      >,
      default: undefined,
    },
    deselectable: { type: Boolean, default: true },
    disabled: { type: Boolean, default: false },
    orientation: {
      type: String as PropType<ToggleGroupOrientation>,
      default: "horizontal",
    },
    dir: {
      type: String as PropType<RovingDirection>,
      default: "auto",
    },
    wrap: { type: Boolean, default: true },
    rovingFocus: { type: Boolean, default: true },
    announce: {
      type: [Boolean, Function] as PropType<ToggleGroupAnnounce>,
      default: false,
    },
    announcePoliteness: {
      type: String as PropType<Politeness>,
      default: "polite",
    },
  },
  emits: {
    "update:value": (_value: string | null | string[]) => true,
    valueChange: (_value: string | null | string[]) => true,
  },
  setup(props, { attrs, slots, emit }) {
    const instance = getCurrentInstance();
    const isControlled = () =>
      instance?.vnode.props?.value !== undefined || props.value !== undefined;

    const buildOptions = (): ToggleGroupOptions => {
      const common = {
        disabled: props.disabled,
        orientation: props.orientation,
        dir: props.dir,
        wrap: props.wrap,
        rovingFocus: props.rovingFocus,
        announce: props.announce,
        announcePoliteness: props.announcePoliteness,
        ...(typeof attrs.id === "string" ? { id: attrs.id } : {}),
      };
      if (props.type === "multiple") {
        return {
          ...common,
          type: "multiple",
          ...(isControlled()
            ? { value: (props.value as string[] | undefined) ?? [] }
            : {}),
          ...(props.defaultValue !== undefined
            ? { defaultValue: props.defaultValue as string[] }
            : {}),
          onValueChange(next: string[]) {
            emit("update:value", next);
            emit("valueChange", next);
          },
        };
      }
      return {
        ...common,
        type: "single",
        deselectable: props.deselectable,
        ...(isControlled()
          ? { value: (props.value as string | null | undefined) ?? null }
          : {}),
        ...(props.defaultValue !== undefined
          ? { defaultValue: props.defaultValue as string | null }
          : {}),
        onValueChange(next: string | null) {
          emit("update:value", next);
          emit("valueChange", next);
        },
      };
    };

    const controller = createToggleGroupController(buildOptions());
    const state = ref(controller.store.get());
    const optionsVersion = ref(0);
    const unsub = controller.store.subscribe((next) => {
      state.value = next;
    });

    const containerRef = ref<HTMLDivElement | null>(null);
    let attachHandle: AttachToggleGroupHandle | null = null;

    let refreshPending = false;
    const scheduleRefresh = () => {
      if (refreshPending) return;
      refreshPending = true;
      queueMicrotask(() => {
        refreshPending = false;
        attachHandle?.refresh();
      });
    };

    watch(
      () => [
        props.type,
        props.value,
        props.deselectable,
        props.disabled,
        props.orientation,
        props.dir,
        props.wrap,
        props.rovingFocus,
        props.announce,
        props.announcePoliteness,
        attrs.id,
      ],
      () => {
        const prev = controller.getResolved();
        controller.sync(buildOptions());
        const next = controller.getResolved();
        optionsVersion.value += 1;
        if (
          prev.rovingFocus !== next.rovingFocus ||
          prev.orientation !== next.orientation ||
          prev.dir !== next.dir ||
          prev.wrap !== next.wrap
        ) {
          scheduleRefresh();
        }
      },
    );

    onMounted(() => {
      if (containerRef.value !== null) {
        attachHandle = attachToggleGroup({
          container: containerRef.value,
          controller,
        });
      }
    });

    onBeforeUnmount(() => {
      attachHandle?.destroy();
      attachHandle = null;
      unsub();
    });

    provide(ToggleGroupContextKey, {
      state,
      getItemProps: (item) => {
        void optionsVersion.value;
        return controller.getItemProps(item) as Record<string, unknown>;
      },
      refresh: scheduleRefresh,
    });

    return () => {
      void state.value;
      void optionsVersion.value;
      return h(
        "div",
        mergeProps(
          attrs,
          controller.getGroupProps() as Record<string, unknown>,
          {
            ref: containerRef,
          },
        ),
        slots.default?.(),
      );
    };
  },
});
