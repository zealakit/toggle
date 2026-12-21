export function readAriaAttrs(el: Element): {
  ariaLabel?: string;
  ariaLabelledBy?: string;
  ariaDescribedBy?: string;
} {
  const out: Record<string, string> = {};
  for (const [attr, prop] of [
    ["aria-label", "ariaLabel"],
    ["aria-labelledby", "ariaLabelledBy"],
    ["aria-describedby", "ariaDescribedBy"],
  ] as const) {
    const val = el.getAttribute(attr);
    if (val !== null) out[prop] = val;
  }
  return out;
}

export function syncElementProps(
  el: Element,
  props: Readonly<Record<string, unknown>>,
  managedKeys: readonly string[],
): void {
  const isInp = el instanceof HTMLInputElement;
  for (const key of managedKeys) {
    if (key === "style") continue;
    const val = props[key];
    if (key === "disabled" && (isInp || el instanceof HTMLButtonElement)) {
      const b = Boolean(val);
      if (el.disabled !== b) el.disabled = b;
      if (el.hasAttribute(key) !== b) el.toggleAttribute(key, b);
    } else if (isInp && key === "checked") {
      if (el.checked !== Boolean(val)) el.checked = Boolean(val);
    } else if (isInp && key === "required") {
      const b = Boolean(val);
      if (el.required !== b) el.required = b;
      if (el.hasAttribute(key) !== b) el.toggleAttribute(key, b);
    } else if (isInp && key === "value") {
      const s = String(val ?? "");
      if (el.value !== s) el.value = s;
    } else if (val === undefined || val === false) {
      if (el.hasAttribute(key)) el.removeAttribute(key);
    } else {
      const s = val === true ? "" : String(val);
      if (el.getAttribute(key) !== s) el.setAttribute(key, s);
    }
  }
}

export function parseBoolAttr(el: Element, name: string): boolean | undefined {
  if (!el.hasAttribute(name)) {
    return undefined;
  }
  const raw = el.getAttribute(name);
  if (raw === "false") {
    return false;
  }
  return true;
}

export function parseListAttr(el: Element, name: string): string[] | undefined {
  const raw = el.getAttribute(name);
  if (raw === null) {
    return undefined;
  }
  const trimmed = raw.trim();
  if (trimmed === "") {
    return [];
  }
  if (trimmed.startsWith("[")) {
    try {
      const parsed: unknown = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        return parsed.map((v) => String(v));
      }
    } catch {
      // Fallback to comma-separated list.
    }
  }
  return trimmed
    .split(",")
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}
