import type { Snippet } from "svelte";
import type { Politeness } from "@zealakit/ui-engine";
import type { RovingDirection } from "@zealakit/ui-engine/keyboard";
import type {
  ToggleGroupAnnounce,
  ToggleGroupOrientation,
  ToggleGroupType,
} from "@zealakit/toggle";

export type ToggleGroupProps = {
  type?: ToggleGroupType;
  value?: string | null | string[];
  defaultValue?: string | null | string[];
  deselectable?: boolean;
  disabled?: boolean;
  orientation?: ToggleGroupOrientation;
  dir?: RovingDirection;
  wrap?: boolean;
  rovingFocus?: boolean;
  id?: string;
  announce?: ToggleGroupAnnounce;
  announcePoliteness?: Politeness;
  onValueChange?: (value: never) => void;
  children?: Snippet;
  [key: string]: unknown;
};

export type ToggleGroupItemProps = {
  value: string;
  disabled?: boolean;
  children?: Snippet;
  [key: string]: unknown;
};
