import type { Politeness } from "@zealakit/ui-engine";
import type { ToggleButtonAnnounce } from "@zealakit/toggle";

export type ToggleButtonProps = {
  pressed?: boolean | undefined;
  defaultPressed?: boolean;
  disabled?: boolean;
  announce?: ToggleButtonAnnounce;
  announcePoliteness?: Politeness;
};
