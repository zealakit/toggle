# @zealakit/toggle-vanilla

[English](https://github.com/zealakit/toggle/blob/main/docs/packages/vanilla/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/toggle/blob/main/docs/packages/vanilla/overview.vi-VN.md) | [中文](https://github.com/zealakit/toggle/blob/main/docs/packages/vanilla/overview.zh-CN.md) | [Русский](https://github.com/zealakit/toggle/blob/main/docs/packages/vanilla/overview.ru-RU.md) | [Español](https://github.com/zealakit/toggle/blob/main/docs/packages/vanilla/overview.es-ES.md) | [日本語](https://github.com/zealakit/toggle/blob/main/docs/packages/vanilla/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/toggle/blob/main/docs/packages/vanilla/overview.lo-LA.md) | [Français](https://github.com/zealakit/toggle/blob/main/docs/packages/vanilla/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/toggle/blob/main/docs/packages/vanilla/overview.de-DE.md)

![Toggle cover](https://github.com/zealakit/toggle/blob/main/assets/images/toggle-cover.jpg?raw=true)

> **Note**
> フレームワークランタイムなしで Vanilla JS および静的 HTML 向けに設計された、ヘッドレスな `Switch`、`ToggleButton`、`ToggleGroup` プリミティブです。

## Installation

```bash
npm install @zealakit/ui-engine @zealakit/toggle @zealakit/toggle-vanilla
```

## Declarative HTML (`createToggle`)

HTML に `data-toggle-switch`、`data-toggle-button`、または `data-toggle-group` 属性を追加し、`createToggle()` を 1 回呼び出します。ノードを動的に挿入した後は `toggle.refresh()` を呼び出し、すべてのリスナーと生成された隠し入力を破棄するには `toggle.destroy()` を呼び出してください。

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

プログラムから制御する場合は、`initSwitch`、`initToggleButton`、または `initToggleGroup` を使用して個別の要素を初期化します。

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

| スロット (`data-slot`) | 状態・インタラクション属性 |
| --- | --- |
| `switch` | `data-state="checked" \| "unchecked"`, `data-checked`, `data-disabled`, `data-readonly`, `data-required`, `data-invalid`, `data-hovered`, `data-pressed`, `data-focus-visible` |
| `switch-thumb` | `data-state="checked" \| "unchecked"`, `data-checked`, `data-disabled`, `data-readonly`, `data-invalid` |
| `toggle` | `data-state="on" \| "off"`, `data-disabled`, `data-hovered`, `data-pressed`, `data-focus-visible` |
| `toggle-group` | `data-orientation="horizontal" \| "vertical"`, `data-disabled` |
| `toggle-group-item` | `data-state="on" \| "off"`, `data-orientation`, `data-value`, `data-disabled`, `data-hovered`, `data-pressed`, `data-focus-visible` |
