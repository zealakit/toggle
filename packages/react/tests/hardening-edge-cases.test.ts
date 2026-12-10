import assert from "node:assert/strict";
import { afterEach, describe, mock, test } from "node:test";
import { createElement as h, useRef, useState } from "react";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { Switch, ToggleGroup, ToggleGroupItem } from "../dist/index.js";

afterEach(() => {
  cleanup();
});

describe("@zealakit/toggle-react hardening edge cases", () => {
  test("ToggleGroupItem outside ToggleGroup throws clear contextual error", () => {
    const origError = console.error;
    console.error = () => {};
    try {
      assert.throws(
        () => render(h(ToggleGroupItem, { value: "orphan" }, "Orphan")),
        /ToggleGroupItem must be rendered inside <ToggleGroup>/,
      );
    } finally {
      console.error = origError;
    }
  });

  test("controlled Switch preserves checked=true after form.reset() and hostile values work in ToggleGroup", async () => {
    const onCheckedChange = mock.fn();
    const { container } = render(
      h(
        "form",
        null,
        h(Switch, {
          checked: true,
          defaultChecked: false,
          name: "locked",
          "aria-label": "Locked",
          onCheckedChange,
        }),
        h(
          ToggleGroup,
          { type: "multiple" },
          h(ToggleGroup.Item, { value: "__proto__" }, "Proto"),
          h(ToggleGroup.Item, { value: 'a"b[0]:1' }, "Special"),
        ),
      ),
    );

    const form = container.querySelector("form") as HTMLFormElement;
    const input = container.querySelector(
      '[data-slot="switch-input"]',
    ) as HTMLInputElement;
    assert.equal(input.checked, true);

    await act(async () => {
      form.reset();
      await new Promise((r) => queueMicrotask(() => r(undefined)));
    });
    assert.equal(onCheckedChange.mock.calls.length, 1);
    assert.equal(input.checked, true);

    fireEvent.click(screen.getByRole("button", { name: "Proto" }));
    fireEvent.click(screen.getByRole("button", { name: "Special" }));
    assert.equal(
      screen
        .getByRole("button", { name: "Proto" })
        .getAttribute("aria-pressed"),
      "true",
    );
    assert.equal(
      screen
        .getByRole("button", { name: "Special" })
        .getAttribute("aria-pressed"),
      "true",
    );
  });

  test("controlled ToggleGroup type=multiple does not infinite-loop on sync", () => {
    const onValueChange = mock.fn();
    render(
      h(
        ToggleGroup,
        {
          type: "multiple",
          value: ["bold"],
          onValueChange,
        },
        h(ToggleGroupItem, { value: "bold" }, "Bold"),
        h(ToggleGroupItem, { value: "italic" }, "Italic"),
      ),
    );

    const boldBtn = screen.getByRole("button", { name: "Bold" });
    assert.equal(boldBtn.getAttribute("aria-pressed"), "true");
    fireEvent.click(screen.getByRole("button", { name: "Italic" }));
    assert.equal(onValueChange.mock.calls.length, 1);
    assert.deepEqual(onValueChange.mock.calls[0]?.arguments[0], [
      "bold",
      "italic",
    ]);
  });

  test("Switch renders default SwitchThumb automatically when children are omitted", () => {
    const { container } = render(
      h(Switch, {
        defaultChecked: true,
        disabled: true,
        "aria-label": "Auto thumb",
      }),
    );

    const button = screen.getByRole("switch", { name: "Auto thumb" });
    const thumb = container.querySelector('[data-slot="switch-thumb"]');
    assert.ok(thumb !== null);
    assert.equal(button.getAttribute("data-state"), "checked");
    assert.equal(thumb.getAttribute("data-state"), "checked");
    assert.equal(thumb.getAttribute("data-disabled"), "");
  });

  test("Switch integrates cleanly with Hook Form Controller pattern (submit, validation, blur, reset)", async () => {
    const submitted: Array<{ terms: boolean; marketing: boolean }> = [];

    function HookFormFixture() {
      const [values, setValues] = useState({ terms: false, marketing: true });
      const [errors, setErrors] = useState<{ terms?: string }>({});
      const [touched, setTouched] = useState(false);
      const termsRef = useRef<HTMLButtonElement | null>(null);

      const handleSubmit = (event: { preventDefault: () => void }) => {
        event.preventDefault();
        if (!values.terms) {
          setErrors({ terms: "Terms consent is required" });
          termsRef.current?.focus();
          return;
        }
        setErrors({});
        submitted.push({ ...values });
      };

      const handleReset = () => {
        setValues({ terms: false, marketing: true });
        setErrors({});
        setTouched(false);
      };

      return h(
        "form",
        { onSubmit: handleSubmit, onReset: handleReset, noValidate: true },
        h(Switch, {
          ref: termsRef,
          name: "terms",
          checked: values.terms,
          onCheckedChange: (next) => {
            setValues((prev) => ({ ...prev, terms: next }));
            if (next) setErrors({});
          },
          onBlur: () => setTouched(true),
          invalid: Boolean(errors.terms),
          required: true,
          "aria-label": "Terms consent",
        }),
        errors.terms ? h("span", { role: "alert" }, errors.terms) : null,
        h(Switch, {
          name: "marketing",
          checked: values.marketing,
          onCheckedChange: (next) =>
            setValues((prev) => ({ ...prev, marketing: next })),
          "aria-label": "Marketing emails",
        }),
        h("span", { "data-testid": "touched" }, String(touched)),
        h("button", { type: "submit" }, "Submit"),
        h(
          "button",
          { type: "button", onClick: handleReset },
          "Reset Form State",
        ),
      );
    }

    const { container } = render(h(HookFormFixture));
    const form = container.querySelector("form") as HTMLFormElement;
    const termsSwitch = screen.getByRole("switch", { name: "Terms consent" });

    // Submit with invalid state -> error shown, aria-invalid & data-invalid set, focus moved
    fireEvent.submit(form);
    assert.equal(
      screen.getByRole("alert").textContent,
      "Terms consent is required",
    );
    assert.equal(termsSwitch.getAttribute("aria-invalid"), "true");
    assert.equal(termsSwitch.getAttribute("data-invalid"), "");
    assert.equal(document.activeElement, termsSwitch);
    assert.equal(submitted.length, 0);

    // Toggle terms on + blur -> error clears, FormData reflects both switches, submit succeeds
    fireEvent.click(termsSwitch);
    fireEvent.blur(termsSwitch);
    assert.equal(screen.getByTestId("touched").textContent, "true");
    assert.equal(termsSwitch.getAttribute("aria-invalid"), null);
    assert.equal(new FormData(form).get("terms"), "on");
    assert.equal(new FormData(form).get("marketing"), "on");

    fireEvent.submit(form);
    assert.deepEqual(submitted, [{ terms: true, marketing: true }]);

    // Hook Form reset(defaultValues) restores initial values & FormData
    fireEvent.click(screen.getByRole("button", { name: "Reset Form State" }));
    assert.equal(termsSwitch.getAttribute("aria-checked"), "false");
    assert.equal(new FormData(form).get("terms"), null);
    assert.equal(new FormData(form).get("marketing"), "on");
    assert.equal(screen.getByTestId("touched").textContent, "false");
  });
});
