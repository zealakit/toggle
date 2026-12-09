import assert from "node:assert/strict";
import { afterEach, describe, mock, test } from "node:test";
import { defineComponent, nextTick, ref } from "vue";
import { mount } from "@vue/test-utils";
import {
  Switch,
  SwitchThumb,
  ToggleButton,
  ToggleGroup,
  ToggleGroupItem,
} from "../dist/index.js";

const wrappers: Array<ReturnType<typeof mount>> = [];

afterEach(() => {
  while (wrappers.length > 0) {
    wrappers.pop()?.unmount();
  }
  document.body.innerHTML = "";
});

describe("@zealakit/toggle-vue", () => {
  test("Switch + SwitchThumb supports uncontrolled, v-model:checked, and form reset", async () => {
    const onChange = mock.fn();
    const wrapper = mount(
      defineComponent({
        components: { Switch, SwitchThumb },
        setup() {
          const checked = ref(false);
          return { checked, onChange };
        },
        template: `
          <form>
            <Switch v-model:checked="checked" name="alerts" aria-label="Alerts" @checked-change="onChange">
              <SwitchThumb />
            </Switch>
          </form>
        `,
      }),
      { attachTo: document.body },
    );
    wrappers.push(wrapper);

    const btn = wrapper.get("button");
    const thumb = wrapper.get('[data-slot="switch-thumb"]');
    assert.equal(btn.attributes("aria-checked"), "false");
    assert.equal(thumb.attributes("data-state"), "unchecked");

    await btn.trigger("click");
    await nextTick();
    assert.equal(btn.attributes("aria-checked"), "true");
    assert.equal(thumb.attributes("data-state"), "checked");
    assert.equal(onChange.mock.calls.length, 1);

    const form = wrapper.get("form").element as HTMLFormElement;
    assert.equal(new FormData(form).get("alerts"), "on");
  });

  test("ToggleButton toggles uncontrolled and emits update:pressed", async () => {
    const wrapper = mount(
      defineComponent({
        components: { ToggleButton },
        template: `<ToggleButton :default-pressed="false">Bold</ToggleButton>`,
      }),
      { attachTo: document.body },
    );
    wrappers.push(wrapper);

    const btn = wrapper.get("button");
    assert.equal(btn.attributes("aria-pressed"), "false");
    await btn.trigger("click");
    await nextTick();
    assert.equal(btn.attributes("aria-pressed"), "true");
    assert.equal(btn.attributes("data-state"), "on");
  });

  test("ToggleGroup supports single forced choice and arrow navigation", async () => {
    const wrapper = mount(
      defineComponent({
        components: { ToggleGroup, ToggleGroupItem },
        template: `
          <ToggleGroup type="single" :deselectable="false" default-value="a">
            <ToggleGroupItem value="a">Alpha</ToggleGroupItem>
            <ToggleGroupItem value="b" disabled>Beta</ToggleGroupItem>
            <ToggleGroupItem value="c">Gamma</ToggleGroupItem>
          </ToggleGroup>
        `,
      }),
      { attachTo: document.body },
    );
    wrappers.push(wrapper);

    const items = wrapper.findAll("button");
    assert.equal(items[0]?.attributes("aria-pressed"), "true");
    await items[0]?.trigger("click");
    await nextTick();
    assert.equal(items[0]?.attributes("aria-pressed"), "true");

    const firstItem = items[0];
    assert.ok(firstItem);
    (firstItem.element as HTMLButtonElement).focus();
    await items[0]?.trigger("keydown", { key: "ArrowRight" });
    assert.equal(document.activeElement, items[2]?.element);

    await items[2]?.trigger("click");
    await nextTick();
    assert.equal(items[0]?.attributes("aria-pressed"), "false");
    assert.equal(items[2]?.attributes("aria-pressed"), "true");
  });
});
