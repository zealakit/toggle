/** Public contract version; changes when getter/instance names change. */
export const CONTRACT_VERSION = "1.0.0";

/** DOM attribute -> React prop name for adapters that spread props. */
export const REACT_PROP_NAMES: Readonly<Record<string, string>> = Object.freeze(
  {
    tabindex: "tabIndex",
    readonly: "readOnly",
  },
);

const FORBIDDEN_KEYS = new Set(["__proto__", "constructor", "prototype"]);

/** Map DOM-shaped getter output to React props (camelCase where React wants it). */
export function toReactProps(
  props: Readonly<Record<string, unknown>>,
): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(props)) {
    const mapped = Object.hasOwn(REACT_PROP_NAMES, key)
      ? REACT_PROP_NAMES[key]
      : key;
    const targetKey = mapped ?? key;
    if (FORBIDDEN_KEYS.has(targetKey)) {
      continue;
    }
    if (targetKey !== key && Object.hasOwn(props, targetKey)) {
      continue;
    }
    Object.defineProperty(out, targetKey, {
      value,
      enumerable: true,
      writable: true,
      configurable: true,
    });
  }
  return out;
}
