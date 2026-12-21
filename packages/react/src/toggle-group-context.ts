"use client";

import { createContext, useContext } from "react";
import type { ToggleGroupItemInput } from "@zealakit/toggle";

export type ToggleGroupContextValue = {
  readonly getItemProps: (
    item: ToggleGroupItemInput,
  ) => Record<string, unknown>;
  readonly refresh: () => void;
};

export const ToggleGroupContext = createContext<ToggleGroupContextValue | null>(
  null,
);

export function useToggleGroupContext(): ToggleGroupContextValue {
  const ctx = useContext(ToggleGroupContext);
  if (ctx === null) {
    throw new Error("ToggleGroupItem must be rendered inside <ToggleGroup>.");
  }
  return ctx;
}
