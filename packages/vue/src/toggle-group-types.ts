import type { Politeness } from "@zealakit/ui-engine";
import type { RovingDirection } from "@zealakit/ui-engine/keyboard";
import type {
  ToggleGroupAnnounce,
  ToggleGroupOrientation,
  ToggleGroupType,
} from "@zealakit/toggle";

export type ToggleGroupProps = {
  type?: ToggleGroupType;
  value?: string | null | string[] | undefined;
  defaultValue?: string | null | string[];
  deselectable?: boolean;
  disabled?: boolean;
  orientation?: ToggleGroupOrientation;
  dir?: RovingDirection;
  wrap?: boolean;
  rovingFocus?: boolean;
  announce?: ToggleGroupAnnounce;
  announcePoliteness?: Politeness;
};

export type ToggleGroupItemProps = {
  value: string;
  disabled?: boolean;
};
