import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const MATRICES = [
  "apg-matrix.json",
  "nesting-matrix.json",
  "hydration-matrix.json",
];

for (const name of MATRICES) {
  const { rows } = JSON.parse(readFileSync(path.join(here, name), "utf8"));

  test(`[NQ5] ${name} has rows and zero todo items`, () => {
    assert.ok(
      Array.isArray(rows) && rows.length > 0,
      `${name} must not be empty`,
    );
    for (const row of rows) {
      const label = row.component ?? row.composition ?? row.adapter;
      assert.ok(label, `${name}: every row names a target`);
      assert.ok(
        (row.behaviour ?? row.rule ?? "").length > 10,
        `${name}: "${label}" needs a behaviour description`,
      );
      assert.equal(
        row.status,
        "covered",
        `${name}: "${label}" must be covered (no todo rows)`,
      );
    }
  });
}
