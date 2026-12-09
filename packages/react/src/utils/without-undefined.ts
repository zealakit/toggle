/** Strip `undefined` keys so `exactOptionalPropertyTypes` spreads cleanly. */
export function withoutUndefined<T extends Record<string, unknown>>(
  obj: T,
): { [K in keyof T]: Exclude<T[K], undefined> } {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value !== undefined) {
      out[key] = value;
    }
  }
  return out as { [K in keyof T]: Exclude<T[K], undefined> };
}
