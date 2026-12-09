import assert from "node:assert/strict";
import { describe, mock, test } from "node:test";
import {
  ToggleOptionsError,
  createToggleGroupController,
  nextMultipleToggleValue,
  nextSingleToggleValue,
} from "../dist/index.js";

describe("@zealakit/toggle ToggleGroup (pure)", () => {
  test("single mode: deselectable true vs false (forced active choice)", () => {
    assert.equal(nextSingleToggleValue("a", "a", true), null);
    assert.equal(nextSingleToggleValue("a", "a", false), "a");
    assert.equal(nextSingleToggleValue("a", "b", false), "b");

    const onForced = mock.fn();
    const forced = createToggleGroupController({
      type: "single",
      deselectable: false,
      defaultValue: "list",
      onValueChange: onForced,
    });
    forced.pressItem("list");
    assert.equal(onForced.mock.calls.length, 0);
    assert.equal(forced.isSelected("list"), true);

    forced.pressItem("grid");
    assert.equal(onForced.mock.calls.length, 1);
    assert.equal(onForced.mock.calls[0]?.arguments[0], "grid");
  });

  test("multiple mode appends and removes preserving order", () => {
    assert.deepEqual(nextMultipleToggleValue(["a", "b"], "c"), ["a", "b", "c"]);
    assert.deepEqual(nextMultipleToggleValue(["a", "b", "c"], "b"), ["a", "c"]);

    const onMulti = mock.fn();
    const multi = createToggleGroupController({
      type: "multiple",
      defaultValue: ["bold", "bold", "italic"],
      onValueChange: onMulti,
    });
    assert.deepEqual(multi.store.get().multipleValue, ["bold", "italic"]);

    multi.pressItem("bold");
    assert.deepEqual(multi.store.get().multipleValue, ["italic"]);
    assert.deepEqual(onMulti.mock.calls[0]?.arguments[0], ["italic"]);
  });

  test("throws ToggleOptionsError on invalid options", () => {
    assert.throws(
      () =>
        createToggleGroupController({
          type: "triple" as unknown as "single",
        }),
      (err: unknown) =>
        err instanceof ToggleOptionsError && err.code === "INVALID_TYPE",
    );
    assert.throws(
      () =>
        createToggleGroupController({
          type: "multiple",
          value: "bold" as unknown as string[],
        }),
      (err: unknown) =>
        err instanceof ToggleOptionsError && err.code === "INVALID_VALUE",
    );
  });
});
