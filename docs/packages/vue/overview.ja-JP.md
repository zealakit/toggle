# @zealakit/toggle-vue

[English](https://github.com/zealakit/toggle/blob/main/docs/packages/vue/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/toggle/blob/main/docs/packages/vue/overview.vi-VN.md) | [中文](https://github.com/zealakit/toggle/blob/main/docs/packages/vue/overview.zh-CN.md) | [Русский](https://github.com/zealakit/toggle/blob/main/docs/packages/vue/overview.ru-RU.md) | [Español](https://github.com/zealakit/toggle/blob/main/docs/packages/vue/overview.es-ES.md) | [日本語](https://github.com/zealakit/toggle/blob/main/docs/packages/vue/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/toggle/blob/main/docs/packages/vue/overview.lo-LA.md) | [Français](https://github.com/zealakit/toggle/blob/main/docs/packages/vue/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/toggle/blob/main/docs/packages/vue/overview.de-DE.md)

![Toggle cover](https://github.com/zealakit/toggle/blob/main/assets/images/toggle-cover.jpg?raw=true)

> **Note**
> Vue 3 向けのヘッドレスでアクセシブルな `Switch`、`ToggleButton`、`ToggleGroup` プリミティブです（`defineComponent` + `h()`、`.vue` ランタイムコンパイラへの依存なし）。

## Installation

```bash
npm install @zealakit/ui-engine @zealakit/toggle @zealakit/toggle-vue
```

## Quick Usage

`<Switch />` は、スロットコンテンツが指定されていない場合、デフォルトの `[data-slot="switch-thumb"]` を自動的にレンダリングします（つまみをカスタマイズする場合のみ `<SwitchThumb />` を渡してください）。状態は `v-model:checked`、`v-model:pressed`、`v-model:value` でバインドします。

```vue
<script setup lang="ts">
import { ref } from "vue";
import {
  Switch,
  ToggleButton,
  ToggleGroup,
  ToggleGroupItem,
} from "@zealakit/toggle-vue";

const notifications = ref(true);
const pinned = ref(false);
const view = ref<string | null>("board");
</script>

<template>
  <Switch v-model:checked="notifications" aria-label="Notifications" />

  <ToggleButton v-model:pressed="pinned">
    {{ pinned ? "Pinned" : "Pin" }}
  </ToggleButton>

  <ToggleGroup
    v-model:value="view"
    type="single"
    :deselectable="false"
    aria-label="Workspace view"
  >
    <ToggleGroupItem value="list">List</ToggleGroupItem>
    <ToggleGroupItem value="board">Board</ToggleGroupItem>
    <ToggleGroupItem value="calendar">Calendar</ToggleGroupItem>
  </ToggleGroup>
</template>
```

## Form Integration

`<Switch>` に `name`、`value`、`required`、または `form` を指定すると、`FormData`、ネイティブの制約検証（`checkValidity()`）、および `form.reset()` と同期する視覚的に非表示の `<input type="checkbox">` が出力されます。

```vue
<template>
  <form @submit.prevent="onSubmit">
    <Switch name="terms" value="accepted" required aria-label="Accept terms" />
    <Switch name="digest" value="weekly" default-checked aria-label="Weekly digest" />
    <button type="submit">Submit</button>
    <button type="reset">Reset</button>
  </form>
</template>
```

## Styling with `data-*` Attributes

| スロット (`data-slot`) | 状態・インタラクション属性 |
| --- | --- |
| `switch` | `data-state="checked" \| "unchecked"`, `data-checked`, `data-disabled`, `data-readonly`, `data-required`, `data-invalid`, `data-hovered`, `data-pressed`, `data-focus-visible` |
| `switch-thumb` | `data-state="checked" \| "unchecked"`, `data-checked`, `data-disabled`, `data-readonly`, `data-invalid` |
| `toggle` | `data-state="on" \| "off"`, `data-disabled`, `data-hovered`, `data-pressed`, `data-focus-visible` |
| `toggle-group` | `data-orientation="horizontal" \| "vertical"`, `data-disabled` |
| `toggle-group-item` | `data-state="on" \| "off"`, `data-orientation`, `data-value`, `data-disabled`, `data-hovered`, `data-pressed`, `data-focus-visible` |
