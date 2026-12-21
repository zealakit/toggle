"use client";

import { forwardRef, useMemo } from "react";
import { useToggleButton } from "./hooks/use-toggle-button.js";
import type { ToggleButtonProps } from "./toggle-button-types.js";
import { mergeRefs } from "./utils/merge-props.js";
import { withoutUndefined } from "./utils/without-undefined.js";

export const ToggleButton = forwardRef<HTMLButtonElement, ToggleButtonProps>(
  (props, forwardedRef) => {
    const {
      pressed,
      defaultPressed,
      onPressedChange,
      disabled,
      announce,
      announcePoliteness,
      children,
      ...buttonRest
    } = props;

    const tb = useToggleButton(
      withoutUndefined({
        pressed,
        defaultPressed,
        onPressedChange,
        disabled,
        id: props.id,
        announce,
        announcePoliteness,
        ariaLabel: props["aria-label"],
        ariaLabelledBy: props["aria-labelledby"],
        ariaDescribedBy: props["aria-describedby"],
      }),
    );

    const { type: _t, ...restButtonProps } = tb.buttonProps;
    const mergedRef = useMemo(
      () => mergeRefs(tb.buttonRef, forwardedRef),
      [tb.buttonRef, forwardedRef],
    );

    return (
      <button
        type="button"
        {...buttonRest}
        {...restButtonProps}
        ref={mergedRef}
      >
        {children}
      </button>
    );
  },
);

export type { ToggleButtonProps } from "./toggle-button-types.js";
