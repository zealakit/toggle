import type { ComponentPropsWithoutRef, ReactNode } from "react";
import type {
  ToggleButtonAnnounce,
  ToggleButtonOptions,
} from "@zealakit/toggle";
import type { Politeness } from "@zealakit/ui-engine";

export type ToggleButtonProps = Omit<
  ComponentPropsWithoutRef<"button">,
  "type" | "onChange"
> &
  Pick<
    ToggleButtonOptions,
    "pressed" | "defaultPressed" | "onPressedChange" | "disabled"
  > & {
    announce?: ToggleButtonAnnounce;
    announcePoliteness?: Politeness;
    children?: ReactNode;
  };
