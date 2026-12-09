/** Public contract version; changes when getter/instance names change. */
export const CONTRACT_VERSION = "1.0.0";

/** DOM attribute -> React prop name for adapters that spread props. */
export const REACT_PROP_NAMES: Readonly<Record<string, string>> = Object.freeze(
  {
    tabindex: "tabIndex",
    readonly: "readOnly",
  },
);

/** Map DOM-shaped getter output to React props (camelCase where React wants it). */
export function toReactProps(
  props: Readonly<Record<string, unknown>>,
): Record<string, unknown> {
  const mapped: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(props)) {
    mapped[REACT_PROP_NAMES[key] ?? key] = value;
  }
  return mapped;
}
