import type { Politeness } from "@zealakit/ui-engine";
import type { SwitchAnnounce } from "@zealakit/toggle";

export type SwitchProps = {
  checked?: boolean | undefined;
  defaultChecked?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  invalid?: boolean;
  name?: string;
  value?: string;
  form?: string;
  announce?: SwitchAnnounce;
  announcePoliteness?: Politeness;
};

export type SwitchThumbProps = Record<string, unknown>;
