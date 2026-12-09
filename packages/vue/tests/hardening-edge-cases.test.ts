import assert from "node:assert/strict";
import { afterEach, describe, mock, test } from "node:test";
import { defineComponent, nextTick } from "vue";
import { mount } from "@vue/test-utils";
import { Switch, ToggleGroup, ToggleGroupItem } from "../dist/index.js";

const wrappers: Array<ReturnType<typeof mount>> = [];

afterEach(() => {
  while (wrappers.length > 0) {
    wrappers.pop()?.unmount();
  }
  document.body.innerHTML = "";
});

describe("@zealakit/toggle-vue hardening edge cases", () => {
  test("omitted checked prop stays uncontrolled (no Vue boolean coercion trap) and controlled rejection holds", async () => {
    const uncontrolled = mount(
      defineComponent({
        components: { Switch },
        template: `<Switch :default-checked="true" aria-label="Uncontrolled" />`,
      }),
      { attachTo: document.body },
    );
    wrappers.push(uncontrolled);

    const uBtn = uncontrolled.get("button");
    assert.equal(uBtn.attributes("aria-checked"), "true");
    await uBtn.trigger("click");
    await nextTick();
    assert.equal(uBtn.attributes("aria-checked"), "false");

    const onCheckedChange = mock.fn();
    const controlled = mount(
      defineComponent({
        components: { Switch },
        setup() {
          return { onCheckedChange };
        },
        template: `<Switch :checked="false" aria-label="Controlled" @checked-change="onCheckedChange" />`,
      }),
      { attachTo: document.body },
    );
    wrappers.push(controlled);

    const cBtn = controlled.get("button");
    await cBtn.trigger("click");
    await nextTick();
    assert.equal(onCheckedChange.mock.calls.length, 1);
    assert.equal(cBtn.attributes("aria-checked"), "false");
  });

  test("hostile ToggleGroupItem values work safely in Vue", async () => {
    const wrapper = mount(
      defineComponent({
        components: { ToggleGroup, ToggleGroupItem },
        template: `
          <ToggleGroup type="multiple">
            <ToggleGroupItem value="__proto__">Proto</ToggleGroupItem>
            <ToggleGroupItem value="constructor">Ctor</ToggleGroupItem>
          </ToggleGroup>
        `,
      }),
      { attachTo: document.body },
    );
    wrappers.push(wrapper);

    const buttons = wrapper.findAll("button");
    await buttons[0]?.trigger("click");
    await buttons[1]?.trigger("click");
    await nextTick();
    assert.equal(buttons[0]?.attributes("aria-pressed"), "true");
    assert.equal(buttons[1]?.attributes("aria-pressed"), "true");
  });

  test("Switch renders default SwitchThumb automatically when slot is omitted", () => {
    const wrapper = mount(Switch, {
      props: { defaultChecked: true, disabled: true },
      attrs: { "aria-label": "Auto thumb" },
      attachTo: document.body,
    });
    wrappers.push(wrapper);

    const thumb = wrapper.element.querySelector('[data-slot="switch-thumb"]');
    assert.ok(thumb !== null);
    assert.equal(thumb.getAttribute("data-state"), "checked");
    assert.equal(thumb.getAttribute("data-disabled"), "");
  });
});
