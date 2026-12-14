import assert from "node:assert/strict";
import { test } from "node:test";
import { toReactProps } from "../dist/contract.js";

test("[Plan15-§6] toReactProps resists __proto__ pollution and preserves explicit tabIndex", () => {
  const input = JSON.parse(
    '{"__proto__":{"polluted":true},"toString":"x","tabIndex":0,"tabindex":-1}',
  ) as Record<string, unknown>;
  const out = toReactProps(input);
  assert.equal(({} as { polluted?: unknown }).polluted, undefined);
  assert.equal(out["toString"], "x");
  assert.equal(out["tabIndex"], 0);
});
