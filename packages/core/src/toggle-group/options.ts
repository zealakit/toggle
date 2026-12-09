import type { Politeness } from "@zealakit/ui-engine";
import type { RovingDirection } from "@zealakit/ui-engine/keyboard";
import { ToggleOptionsError } from "../shared/index.js";
import { normalizeMultipleValues, type ToggleGroupType } from "./value.js";

export type ToggleGroupOrientation = "horizontal" | "vertical";
export type ToggleGroupAnnounce =
  | boolean
  | ((next: string | string[] | null) => string);

type ToggleGroupBaseOptions = {
  disabled?: boolean;
  orientation?: ToggleGroupOrientation;
  dir?: RovingDirection;
  wrap?: boolean;
  rovingFocus?: boolean;
  announce?: ToggleGroupAnnounce;
  announcePoliteness?: Politeness;
  id?: string;
  ariaLabel?: string;
  ariaLabelledBy?: string;
  ariaDescribedBy?: string;
};

export type ToggleGroupSingleOptions = ToggleGroupBaseOptions & {
  type?: "single";
  value?: string | null | undefined;
  defaultValue?: string | null;
  deselectable?: boolean;
  onValueChange?: (value: string | null) => void;
};

export type ToggleGroupMultipleOptions = ToggleGroupBaseOptions & {
  type: "multiple";
  value?: readonly string[] | undefined;
  defaultValue?: readonly string[];
  deselectable?: never;
  onValueChange?: (value: string[]) => void;
};

export type ToggleGroupOptions =
  | ToggleGroupSingleOptions
  | ToggleGroupMultipleOptions;

export type ResolvedToggleGroupOptions = {
  readonly type: ToggleGroupType;
  readonly singleValue: string | null | undefined;
  readonly defaultSingleValue: string | null;
  readonly multipleValue: readonly string[] | undefined;
  readonly defaultMultipleValue: readonly string[];
  readonly deselectable: boolean;
  readonly onValueChange:
    | ((value: string | null) => void)
    | ((value: string[]) => void)
    | undefined;
  readonly disabled: boolean;
  readonly orientation: ToggleGroupOrientation;
  readonly dir: RovingDirection;
  readonly wrap: boolean;
  readonly rovingFocus: boolean;
  readonly announce: ToggleGroupAnnounce;
  readonly announcePoliteness: Politeness;
  readonly id: string | undefined;
  readonly ariaLabel: string | undefined;
  readonly ariaLabelledBy: string | undefined;
  readonly ariaDescribedBy: string | undefined;
};

export function resolveToggleGroupOptions(
  options: ToggleGroupOptions = {},
): ResolvedToggleGroupOptions {
  const type = options.type ?? "single";
  if (type !== "single" && type !== "multiple") {
    throw new ToggleOptionsError(
      "INVALID_TYPE",
      `ToggleGroup \`type\` must be "single" or "multiple", received "${String(type)}".`,
    );
  }

  const orientation = options.orientation ?? "horizontal";
  if (orientation !== "horizontal" && orientation !== "vertical") {
    throw new ToggleOptionsError(
      "INVALID_ORIENTATION",
      `ToggleGroup \`orientation\` must be "horizontal" or "vertical", received "${String(orientation)}".`,
    );
  }

  if (type === "multiple") {
    const multi = options as ToggleGroupMultipleOptions;
    if (multi.value !== undefined && !Array.isArray(multi.value)) {
      throw new ToggleOptionsError(
        "INVALID_VALUE",
        "ToggleGroup with type=\"multiple\" requires an array `value`.",
      );
    }
    if (
      multi.defaultValue !== undefined &&
      !Array.isArray(multi.defaultValue)
    ) {
      throw new ToggleOptionsError(
        "INVALID_DEFAULT_VALUE",
        "ToggleGroup with type=\"multiple\" requires an array `defaultValue`.",
      );
    }
    return {
      type: "multiple",
      singleValue: undefined,
      defaultSingleValue: null,
      multipleValue:
        multi.value !== undefined
          ? normalizeMultipleValues(multi.value)
          : undefined,
      defaultMultipleValue:
        multi.defaultValue !== undefined
          ? normalizeMultipleValues(multi.defaultValue)
          : [],
      deselectable: false,
      onValueChange: multi.onValueChange,
      disabled: multi.disabled ?? false,
      orientation,
      dir: multi.dir ?? "auto",
      wrap: multi.wrap ?? true,
      rovingFocus: multi.rovingFocus ?? true,
      announce: multi.announce ?? false,
      announcePoliteness: multi.announcePoliteness ?? "polite",
      id: multi.id,
      ariaLabel: multi.ariaLabel,
      ariaLabelledBy: multi.ariaLabelledBy,
      ariaDescribedBy: multi.ariaDescribedBy,
    };
  }

  const single = options as ToggleGroupSingleOptions;
  if (Array.isArray(single.value)) {
    throw new ToggleOptionsError(
      "INVALID_VALUE",
      "ToggleGroup with type=\"single\" cannot receive an array `value`.",
    );
  }
  if (Array.isArray(single.defaultValue)) {
    throw new ToggleOptionsError(
      "INVALID_DEFAULT_VALUE",
      "ToggleGroup with type=\"single\" cannot receive an array `defaultValue`.",
    );
  }

  return {
    type: "single",
    singleValue: single.value,
    defaultSingleValue: single.defaultValue ?? null,
    multipleValue: undefined,
    defaultMultipleValue: [],
    deselectable: single.deselectable ?? true,
    onValueChange: single.onValueChange,
    disabled: single.disabled ?? false,
    orientation,
    dir: single.dir ?? "auto",
    wrap: single.wrap ?? true,
    rovingFocus: single.rovingFocus ?? true,
    announce: single.announce ?? false,
    announcePoliteness: single.announcePoliteness ?? "polite",
    id: single.id,
    ariaLabel: single.ariaLabel,
    ariaLabelledBy: single.ariaLabelledBy,
    ariaDescribedBy: single.ariaDescribedBy,
  };
}
