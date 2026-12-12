# @zealakit/toggle-vanilla

[English](https://github.com/zealakit/toggle/blob/main/docs/packages/vanilla/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/toggle/blob/main/docs/packages/vanilla/overview.vi-VN.md) | [中文](https://github.com/zealakit/toggle/blob/main/docs/packages/vanilla/overview.zh-CN.md) | [Русский](https://github.com/zealakit/toggle/blob/main/docs/packages/vanilla/overview.ru-RU.md) | [Español](https://github.com/zealakit/toggle/blob/main/docs/packages/vanilla/overview.es-ES.md) | [日本語](https://github.com/zealakit/toggle/blob/main/docs/packages/vanilla/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/toggle/blob/main/docs/packages/vanilla/overview.lo-LA.md) | [Français](https://github.com/zealakit/toggle/blob/main/docs/packages/vanilla/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/toggle/blob/main/docs/packages/vanilla/overview.de-DE.md)

![Toggle cover](https://github.com/zealakit/toggle/blob/main/assets/images/toggle-cover.jpg?raw=true)

> **Note**
> 适用于原生 JS 与静态 HTML、零框架运行时的无头 `Switch`、`ToggleButton` 和 `ToggleGroup` 基础组件。

## Installation

```bash
npm install @zealakit/ui-engine @zealakit/toggle @zealakit/toggle-vanilla
```

## Declarative HTML (`createToggle`)

在 HTML 中添加 `data-toggle-switch`、`data-toggle-button` 或 `data-toggle-group` 属性，并调用一次 `createToggle()`。动态插入节点后调用 `toggle.refresh()`，调用 `toggle.destroy()` 即可清理所有监听器及生成的隐藏输入框。

```html
<button
  type="button"
  data-toggle-switch
  data-name="digest"
  data-value="weekly"
  data-default-checked="true"
  aria-label="Weekly digest"
>
  <span data-slot="switch-thumb"></span>
</button>

<button type="button" data-toggle-button data-default-pressed="true">
  Pin
</button>

<div
  data-toggle-group
  data-type="single"
  data-deselectable="false"
  data-default-value="board"
  aria-label="Workspace view"
>
  <button type="button" data-toggle-group-item data-value="list">List</button>
  <button type="button" data-toggle-group-item data-value="board">Board</button>
  <button type="button" data-toggle-group-item data-value="archived" disabled>
    Archived
  </button>
</div>
```

```ts
import { createToggle } from "@zealakit/toggle-vanilla";

const toggle = createToggle();
// Later after DOM mutations:
toggle.refresh();
// Clean up on teardown:
toggle.destroy();
```

## Imperative API

如需编程式控制，可使用 `initSwitch`、`initToggleButton` 或 `initToggleGroup` 初始化单个元素。

```ts
import {
  initSwitch,
  initToggleButton,
  initToggleGroup,
} from "@zealakit/toggle-vanilla";

const sw = initSwitch(document.querySelector("#alerts")!, {
  name: "alerts",
  required: true,
  onCheckedChange: (checked) => console.log("alerts:", checked),
});

const tb = initToggleButton(document.querySelector("#pin")!, {
  defaultPressed: true,
});

const grp = initToggleGroup(document.querySelector("#formats")!, {
  type: "multiple",
  defaultValue: ["bold"],
  orientation: "horizontal",
  wrap: true,
});

sw.setChecked(true);
sw.update({ disabled: true });
grp.refresh();
sw.destroy();
tb.destroy();
grp.destroy();
```

## Styling with `data-*` Attributes

| 插槽（`data-slot`） | 状态与交互属性 |
| --- | --- |
| `switch` | `data-state="checked" \| "unchecked"`, `data-checked`, `data-disabled`, `data-readonly`, `data-required`, `data-invalid`, `data-hovered`, `data-pressed`, `data-focus-visible` |
| `switch-thumb` | `data-state="checked" \| "unchecked"`, `data-checked`, `data-disabled`, `data-readonly`, `data-invalid` |
| `toggle` | `data-state="on" \| "off"`, `data-disabled`, `data-hovered`, `data-pressed`, `data-focus-visible` |
| `toggle-group` | `data-orientation="horizontal" \| "vertical"`, `data-disabled` |
| `toggle-group-item` | `data-state="on" \| "off"`, `data-orientation`, `data-value`, `data-disabled`, `data-hovered`, `data-pressed`, `data-focus-visible` |
