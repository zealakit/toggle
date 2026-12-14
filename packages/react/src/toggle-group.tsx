"use client";

import { forwardRef, useCallback, useEffect, useMemo } from "react";
import type { ToggleGroupOptions } from "@zealakit/toggle";
import { useToggleGroup } from "./hooks/use-toggle-group.js";
import {
  ToggleGroupContext,
  useToggleGroupContext,
} from "./toggle-group-context.js";
import type {
  ToggleGroupItemProps,
  ToggleGroupMultipleProps,
  ToggleGroupProps,
  ToggleGroupSingleProps,
} from "./toggle-group-types.js";
import { withoutUndefined } from "./utils/without-undefined.js";

const ToggleGroupRoot = forwardRef<HTMLDivElement, ToggleGroupProps>(
  (props, forwardedRef) => {
    const {
      type,
      value,
      defaultValue,
      onValueChange,
      disabled,
      orientation,
      dir,
      wrap,
      rovingFocus,
      announce,
      announcePoliteness,
      children,
      ...rest
    } = props;
    const { deselectable, ...divRest } = rest as typeof rest & {
      deselectable?: boolean;
    };

    const options = withoutUndefined({
      type,
      value,
      defaultValue,
      deselectable,
      onValueChange,
      disabled,
      orientation,
      dir,
      wrap,
      rovingFocus,
      announce,
      announcePoliteness,
      id: props.id,
      ariaLabel: props["aria-label"],
      ariaLabelledBy: props["aria-labelledby"],
      ariaDescribedBy: props["aria-describedby"],
    }) as ToggleGroupOptions;

    const tg = useToggleGroup(options);

    const ctxValue = useMemo(
      () => ({
        state: tg.state,
        getItemProps: tg.getItemProps,
        refresh: tg.refresh,
      }),
      [tg.state, tg.getItemProps, tg.refresh],
    );

    const { containerRef } = tg;
    const setRef = useCallback(
      (node: HTMLDivElement | null) => {
        containerRef.current = node;
        if (typeof forwardedRef === "function") {
          forwardedRef(node);
        } else if (forwardedRef != null) {
          forwardedRef.current = node;
        }
      },
      [containerRef, forwardedRef],
    );

    return (
      <ToggleGroupContext.Provider value={ctxValue}>
        <div {...divRest} {...tg.groupProps} ref={setRef}>
          {children}
        </div>
      </ToggleGroupContext.Provider>
    );
  },
);

const ToggleGroupItem = forwardRef<HTMLButtonElement, ToggleGroupItemProps>(
  ({ value, disabled, children, ...props }, ref) => {
    const ctx = useToggleGroupContext();
    const itemProps = ctx.getItemProps(withoutUndefined({ value, disabled }));
    const { type: _t, ...restItemProps } = itemProps;

    const { refresh } = ctx;
    useEffect(() => {
      refresh();
      return () => refresh();
    }, [refresh, value, disabled]);

    return (
      <button type="button" {...props} {...restItemProps} ref={ref}>
        {children}
      </button>
    );
  },
);

type ToggleGroupComponent = typeof ToggleGroupRoot & {
  Item: typeof ToggleGroupItem;
};

const ToggleGroup = ToggleGroupRoot as ToggleGroupComponent;
ToggleGroup.Item = ToggleGroupItem;

export { ToggleGroup, ToggleGroupItem };
export type {
  ToggleGroupItemProps,
  ToggleGroupMultipleProps,
  ToggleGroupProps,
  ToggleGroupSingleProps,
};
