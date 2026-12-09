import { createId } from "@zealakit/ui-engine";

export function syncElementProps(
  el: Element,
  props: Readonly<Record<string, unknown>>,
  managedKeys: readonly string[],
): void {
  for (const key of managedKeys) {
    if (key === "style") {
      continue;
    }
    const val = props[key];
    if (key === "disabled" && el instanceof HTMLButtonElement) {
      el.disabled = Boolean(val);
      if (val) el.setAttribute("disabled", "");
      else el.removeAttribute("disabled");
      continue;
    }
    if (key === "disabled" && el instanceof HTMLInputElement) {
      el.disabled = Boolean(val);
      if (val) el.setAttribute("disabled", "");
      else el.removeAttribute("disabled");
      continue;
    }
    if (key === "checked" && el instanceof HTMLInputElement) {
      el.checked = Boolean(val);
      continue;
    }
    if (key === "required" && el instanceof HTMLInputElement) {
      el.required = Boolean(val);
      if (val) el.setAttribute("required", "");
      else el.removeAttribute("required");
      continue;
    }
    if (key === "value" && el instanceof HTMLInputElement) {
      el.value = String(val ?? "");
      continue;
    }
    if (val === undefined || val === false) {
      el.removeAttribute(key);
    } else if (val === true) {
      el.setAttribute(key, "");
    } else {
      el.setAttribute(key, String(val));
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

export function parseListAttr(
  el: Element,
  name: string,
): string[] | undefined {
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

export function ensureElementId(el: Element, prefix = "toggle"): string {
  if (el.id) {
    return el.id;
  }
  const id = createId(prefix);
  el.id = id;
  return id;
}
