import type { Snippet } from "svelte";
import type { Politeness } from "@zealakit/ui-engine";
import type { SwitchAnnounce } from "@zealakit/toggle";

export type SwitchProps = {
  checked?: boolean;
  defaultChecked?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  invalid?: boolean;
  name?: string;
  value?: string;
  form?: string;
  id?: string;
  announce?: SwitchAnnounce;
  announcePoliteness?: Politeness;
  onCheckedChange?: (checked: boolean) => void;
  children?: Snippet;
  [key: string]: unknown;
};

export type SwitchThumbProps = {
  children?: Snippet;
  [key: string]: unknown;
};
