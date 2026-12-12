# @zealakit/toggle-vue

[English](https://github.com/zealakit/toggle/blob/main/docs/packages/vue/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/toggle/blob/main/docs/packages/vue/overview.vi-VN.md) | [中文](https://github.com/zealakit/toggle/blob/main/docs/packages/vue/overview.zh-CN.md) | [Русский](https://github.com/zealakit/toggle/blob/main/docs/packages/vue/overview.ru-RU.md) | [Español](https://github.com/zealakit/toggle/blob/main/docs/packages/vue/overview.es-ES.md) | [日本語](https://github.com/zealakit/toggle/blob/main/docs/packages/vue/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/toggle/blob/main/docs/packages/vue/overview.lo-LA.md) | [Français](https://github.com/zealakit/toggle/blob/main/docs/packages/vue/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/toggle/blob/main/docs/packages/vue/overview.de-DE.md)

![Toggle cover](https://github.com/zealakit/toggle/blob/main/assets/images/toggle-cover.jpg?raw=true)

> **Note**
> 适用于 Vue 3 的无头、无障碍 `Switch`、`ToggleButton` 和 `ToggleGroup` 基础组件（基于 `defineComponent` + `h()`，零 `.vue` 运行时编译器依赖）。

## Installation

```bash
npm install @zealakit/ui-engine @zealakit/toggle @zealakit/toggle-vue
```

## Quick Usage

当未提供插槽内容时，`<Switch />` 会自动渲染默认的 `[data-slot="switch-thumb"]`（仅在自定义滑块时传入 `<SwitchThumb />`）。使用 `v-model:checked`、`v-model:pressed` 和 `v-model:value` 绑定状态。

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

在 `<Switch>` 上提供 `name`、`value`、`required` 或 `form`，即可生成与 `FormData`、原生约束校验（`checkValidity()`）以及 `form.reset()` 同步的视觉隐藏 `<input type="checkbox">`。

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

| 插槽（`data-slot`） | 状态与交互属性 |
| --- | --- |
| `switch` | `data-state="checked" \| "unchecked"`, `data-checked`, `data-disabled`, `data-readonly`, `data-required`, `data-invalid`, `data-hovered`, `data-pressed`, `data-focus-visible` |
| `switch-thumb` | `data-state="checked" \| "unchecked"`, `data-checked`, `data-disabled`, `data-readonly`, `data-invalid` |
| `toggle` | `data-state="on" \| "off"`, `data-disabled`, `data-hovered`, `data-pressed`, `data-focus-visible` |
| `toggle-group` | `data-orientation="horizontal" \| "vertical"`, `data-disabled` |
| `toggle-group-item` | `data-state="on" \| "off"`, `data-orientation`, `data-value`, `data-disabled`, `data-hovered`, `data-pressed`, `data-focus-visible` |
