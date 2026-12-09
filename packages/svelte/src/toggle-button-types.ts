import type { Snippet } from "svelte";
import type { Politeness } from "@zealakit/ui-engine";
import type { ToggleButtonAnnounce } from "@zealakit/toggle";

export type ToggleButtonProps = {
  pressed?: boolean;
  defaultPressed?: boolean;
  disabled?: boolean;
  id?: string;
  announce?: ToggleButtonAnnounce;
  announcePoliteness?: Politeness;
  onPressedChange?: (pressed: boolean) => void;
  children?: Snippet;
  [key: string]: unknown;
};
