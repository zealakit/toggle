import type { ComponentPropsWithoutRef, ReactNode } from "react";
import type { SwitchAnnounce, SwitchOptions } from "@zealakit/toggle";
import type { Politeness } from "@zealakit/ui-engine";

export type SwitchProps = Omit<
  ComponentPropsWithoutRef<"button">,
  "value" | "defaultValue" | "onChange" | "type"
> &
  Pick<
    SwitchOptions,
    | "checked"
    | "defaultChecked"
    | "onCheckedChange"
    | "disabled"
    | "readOnly"
    | "required"
    | "invalid"
    | "name"
    | "value"
    | "form"
  > & {
    announce?: SwitchAnnounce;
    announcePoliteness?: Politeness;
    children?: ReactNode;
  };

export type SwitchThumbProps = ComponentPropsWithoutRef<"span"> & {
  children?: ReactNode;
};
