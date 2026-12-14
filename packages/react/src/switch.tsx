"use client";

import {
  createContext,
  forwardRef,
  useContext,
  useMemo,
  type CSSProperties,
} from "react";
import { useSwitch } from "./hooks/use-switch.js";
import type { SwitchProps, SwitchThumbProps } from "./switch-types.js";
import { mergeRefs } from "./utils/merge-props.js";
import { withoutUndefined } from "./utils/without-undefined.js";

type SwitchContextValue = {
  readonly thumbProps: Record<string, unknown>;
};

const SwitchContext = createContext<SwitchContextValue | null>(null);

const SwitchThumb = forwardRef<HTMLSpanElement, SwitchThumbProps>(
  ({ children, ...props }, ref) => {
    const ctx = useContext(SwitchContext);
    if (ctx === null) {
      throw new Error("SwitchThumb must be rendered inside <Switch>.");
    }
    return (
      <span {...props} {...ctx.thumbProps} ref={ref}>
        {children}
      </span>
    );
  },
);

const SwitchRoot = forwardRef<HTMLButtonElement, SwitchProps>(
  (props, forwardedRef) => {
    const {
      checked,
      defaultChecked,
      onCheckedChange,
      disabled,
      readOnly,
      required,
      invalid,
      name,
      value,
      form,
      announce,
      announcePoliteness,
      children,
      ...buttonRest
    } = props;

    const sw = useSwitch(
      withoutUndefined({
        checked,
        defaultChecked,
        onCheckedChange,
        disabled,
        readOnly,
        required,
        invalid,
        name,
        value,
        form,
        id: props.id,
        announce,
        announcePoliteness,
        ariaLabel: props["aria-label"],
        ariaLabelledBy: props["aria-labelledby"],
        ariaDescribedBy: props["aria-describedby"],
      }),
    );

    const ctxValue = useMemo(
      () => ({ thumbProps: sw.thumbProps }),
      [sw.thumbProps],
    );

    const setButtonRef = useMemo(
      () => mergeRefs(sw.buttonRef, forwardedRef),
      [sw.buttonRef, forwardedRef],
    );

    const { type: _t, ...restSwitchProps } = sw.switchProps;
    const inputProps = sw.inputProps;

    return (
      <SwitchContext.Provider value={ctxValue}>
        <button
          type="button"
          {...buttonRest}
          {...restSwitchProps}
          ref={setButtonRef}
        >
          {children ?? <SwitchThumb />}
        </button>
        {inputProps !== null ? (
          <input
            {...(inputProps as Record<string, unknown>)}
            ref={sw.inputRef}
            style={inputProps.style as CSSProperties}
            onChange={() => {}}
          />
        ) : null}
      </SwitchContext.Provider>
    );
  },
);

type SwitchComponent = typeof SwitchRoot & {
  Thumb: typeof SwitchThumb;
};

const Switch = SwitchRoot as SwitchComponent;
Switch.Thumb = SwitchThumb;

export { Switch, SwitchThumb };
export type { SwitchProps, SwitchThumbProps } from "./switch-types.js";
