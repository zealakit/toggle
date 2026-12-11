# @zealakit/toggle-vanilla

[English](https://github.com/zealakit/toggle/blob/main/docs/packages/vanilla/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/toggle/blob/main/docs/packages/vanilla/overview.vi-VN.md) | [中文](https://github.com/zealakit/toggle/blob/main/docs/packages/vanilla/overview.zh-CN.md) | [Русский](https://github.com/zealakit/toggle/blob/main/docs/packages/vanilla/overview.ru-RU.md) | [Español](https://github.com/zealakit/toggle/blob/main/docs/packages/vanilla/overview.es-ES.md) | [日本語](https://github.com/zealakit/toggle/blob/main/docs/packages/vanilla/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/toggle/blob/main/docs/packages/vanilla/overview.lo-LA.md) | [Français](https://github.com/zealakit/toggle/blob/main/docs/packages/vanilla/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/toggle/blob/main/docs/packages/vanilla/overview.de-DE.md)

![Toggle cover](https://github.com/zealakit/toggle/blob/main/assets/images/toggle-cover.jpg?raw=true)

> **Note**
> Headless-примитивы `Switch`, `ToggleButton` и `ToggleGroup` для Vanilla JS и статического HTML без среды выполнения фреймворков.

## Installation

```bash
npm install @zealakit/ui-engine @zealakit/toggle @zealakit/toggle-vanilla
```

## Declarative HTML (`createToggle`)

Добавьте атрибуты `data-toggle-switch`, `data-toggle-button` или `data-toggle-group` в HTML и вызовите `createToggle()` один раз. Вызывайте `toggle.refresh()` после динамической вставки узлов и `toggle.destroy()` для удаления всех слушателей событий и сгенерированных скрытых полей ввода.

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

Для программного управления инициализируйте отдельные элементы с помощью `initSwitch`, `initToggleButton` или `initToggleGroup`.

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

| Слот (`data-slot`) | Атрибуты состояния и взаимодействия |
| --- | --- |
| `switch` | `data-state="checked" \| "unchecked"`, `data-checked`, `data-disabled`, `data-readonly`, `data-required`, `data-invalid`, `data-hovered`, `data-pressed`, `data-focus-visible` |
| `switch-thumb` | `data-state="checked" \| "unchecked"`, `data-checked`, `data-disabled`, `data-readonly`, `data-invalid` |
| `toggle` | `data-state="on" \| "off"`, `data-disabled`, `data-hovered`, `data-pressed`, `data-focus-visible` |
| `toggle-group` | `data-orientation="horizontal" \| "vertical"`, `data-disabled` |
| `toggle-group-item` | `data-state="on" \| "off"`, `data-orientation`, `data-value`, `data-disabled`, `data-hovered`, `data-pressed`, `data-focus-visible` |
