import type { Snippet } from "svelte";
import type { Politeness } from "@zealakit/ui-engine";
import type { RovingDirection } from "@zealakit/ui-engine/keyboard";
import type {
  ToggleGroupAnnounce,
  ToggleGroupOrientation,
} from "@zealakit/toggle";

type ToggleGroupBaseProps = {
  disabled?: boolean;
  orientation?: ToggleGroupOrientation;
  dir?: RovingDirection;
  wrap?: boolean;
  rovingFocus?: boolean;
  id?: string;
  announce?: ToggleGroupAnnounce;
  announcePoliteness?: Politeness;
  children?: Snippet;
  [key: string]: unknown;
};

export type ToggleGroupSingleProps = ToggleGroupBaseProps & {
  type?: "single";
  value?: string | null;
  defaultValue?: string | null;
  deselectable?: boolean;
  onValueChange?: (value: string | null) => void;
};

export type ToggleGroupMultipleProps = ToggleGroupBaseProps & {
  type: "multiple";
  value?: string[];
  defaultValue?: string[];
  deselectable?: never;
  onValueChange?: (value: string[]) => void;
};

export type ToggleGroupProps =
  | ToggleGroupSingleProps
  | ToggleGroupMultipleProps;

export type ToggleGroupItemProps = {
  value: string;
  disabled?: boolean;
  children?: Snippet;
  [key: string]: unknown;
};
