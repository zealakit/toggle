"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useReducer,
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

  const [optionsRevision, bumpOptionsRevision] = useReducer(
    (n: number) => n + 1,
    0,
  );

  useIsomorphicLayoutEffect(() => {
    const prevState = controller.store.get();
    const prev = controller.getResolved();
    controller.sync(options);
    const next = controller.getResolved();
    const rovingChanged =
      prev.rovingFocus !== next.rovingFocus ||
      prev.orientation !== next.orientation ||
      prev.dir !== next.dir ||
      prev.wrap !== next.wrap;
    if (rovingChanged) {
      attachRef.current?.refresh();
    }
    if (
      controller.store.get() === prevState &&
      (rovingChanged ||
        prev.disabled !== next.disabled ||
        prev.id !== next.id ||
        prev.ariaLabel !== next.ariaLabel ||
        prev.ariaLabelledBy !== next.ariaLabelledBy ||
        prev.ariaDescribedBy !== next.ariaDescribedBy)
    ) {
      bumpOptionsRevision();
    }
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
    (item: ToggleGroupItemInput) => {
      void optionsRevision;
      return toReactProps(controller.getItemProps(item));
    },
    [controller, optionsRevision],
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
