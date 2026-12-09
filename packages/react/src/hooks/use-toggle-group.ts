import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  createToggleGroupController,
  toReactProps,
  type ToggleGroupController,
  type ToggleGroupItemInput,
  type ToggleGroupOptions,
  type ToggleGroupState,
} from "@zealakit/toggle";
import {
  attachToggleGroup,
  type AttachToggleGroupHandle,
} from "@zealakit/toggle/attach";

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

export type UseToggleGroupReturn = {
  readonly state: ToggleGroupState;
  readonly controller: ToggleGroupController;
  readonly containerRef: React.RefObject<HTMLDivElement | null>;
  readonly groupProps: Record<string, unknown>;
  readonly getItemProps: (
    item: ToggleGroupItemInput,
  ) => Record<string, unknown>;
  readonly refresh: () => void;
};

export function useToggleGroup(
  options: ToggleGroupOptions = {},
): UseToggleGroupReturn {
  const [controller] = useState(() => createToggleGroupController(options));

  const state = useSyncExternalStore(
    controller.store.subscribe,
    controller.store.get,
    controller.store.get,
  );

  const containerRef = useRef<HTMLDivElement | null>(null);
  const attachRef = useRef<AttachToggleGroupHandle | null>(null);

  useIsomorphicLayoutEffect(() => {
    controller.sync(options);
  });

  useIsomorphicLayoutEffect(() => {
    const container = containerRef.current;
    if (container === null) {
      return;
    }
    const handle = attachToggleGroup({ container, controller });
    attachRef.current = handle;
    return () => {
      handle.destroy();
      attachRef.current = null;
    };
  }, [controller]);

  const refreshPendingRef = useRef(false);
  const refresh = useCallback(() => {
    if (refreshPendingRef.current) {
      return;
    }
    refreshPendingRef.current = true;
    queueMicrotask(() => {
      refreshPendingRef.current = false;
      attachRef.current?.refresh();
    });
  }, []);

  const getItemProps = useCallback(
    (item: ToggleGroupItemInput) => toReactProps(controller.getItemProps(item)),
    [controller],
  );

  return {
    state,
    controller,
    containerRef,
    groupProps: toReactProps(controller.getGroupProps()),
    getItemProps,
    refresh,
  };
}
