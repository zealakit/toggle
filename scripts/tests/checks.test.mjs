import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

for (const script of [
  "check-engine-usage.mjs",
  "check-dom-private.mjs",
  "check-html-sinks.mjs",
  "check-internal-leak.mjs",
  "check-file-names.mjs",
  "check-isolation.mjs",
  "check-local-engine.mjs",
  "check-size-regression.mjs",
  "check-readmes.mjs",
]) {
  test(`${script} exits 0`, () => {
    execFileSync(process.execPath, [join(root, "scripts", script)], {
      cwd: root,
      stdio: "pipe",
    });
    assert.ok(true);
  });
}
