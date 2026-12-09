const warned = new Set<string>();

/** Emit a one-time warning per code in non-production environments. */
export function devWarn(code: string, message: string | (() => string)): void {
  const maybeProcess = (
    globalThis as { process?: { env?: { NODE_ENV?: string } } }
  ).process;
  const isProd = maybeProcess?.env?.NODE_ENV === "production";
  if (isProd || warned.has(code)) {
    return;
  }
  warned.add(code);
  const text = typeof message === "function" ? message() : message;
  (
    globalThis as { console?: { warn?: (msg: string) => void } }
  ).console?.warn?.(`[@zealakit/toggle:${code}] ${text}`);
}
