import type { ComponentPropsWithoutRef, ReactNode } from "react";
import type {
  ToggleGroupAnnounce,
  ToggleGroupOrientation,
} from "@zealakit/toggle";
import type { Politeness } from "@zealakit/ui-engine";
import type { RovingDirection } from "@zealakit/ui-engine/keyboard";

type ToggleGroupBaseProps = Omit<
  ComponentPropsWithoutRef<"div">,
  "value" | "defaultValue" | "onChange" | "dir"
> & {
  disabled?: boolean;
  orientation?: ToggleGroupOrientation;
  dir?: RovingDirection;
  wrap?: boolean;
  rovingFocus?: boolean;
  announce?: ToggleGroupAnnounce;
  announcePoliteness?: Politeness;
  children?: ReactNode;
};

export type ToggleGroupSingleProps = ToggleGroupBaseProps & {
  type?: "single";
  value?: string | null | undefined;
  defaultValue?: string | null;
  deselectable?: boolean;
  onValueChange?: (value: string | null) => void;
};

export type ToggleGroupMultipleProps = ToggleGroupBaseProps & {
  type: "multiple";
  value?: readonly string[] | undefined;
  defaultValue?: readonly string[];
  deselectable?: never;
  onValueChange?: (value: string[]) => void;
};

export type ToggleGroupProps =
  | ToggleGroupSingleProps
  | ToggleGroupMultipleProps;

export type ToggleGroupItemProps = Omit<
  ComponentPropsWithoutRef<"button">,
  "type" | "value"
> & {
  value: string;
  disabled?: boolean;
  children?: ReactNode;
};
