# @zealakit/toggle-vue

[English](https://github.com/zealakit/toggle/blob/main/packages/vue/README.md) · [Tiếng Việt](https://github.com/zealakit/toggle/blob/main/packages/vue/README_VI.md) · [中文](https://github.com/zealakit/toggle/blob/main/packages/vue/README_CN.md)

![Toggle cover](https://github.com/zealakit/toggle/blob/main/assets/images/toggle-cover.jpg?raw=true)

> **Note**
> 面向 Vue 3 的无样式、无障碍 `Switch`、`ToggleButton` 和 `ToggleGroup` 原语（纯 `defineComponent` + `h()`，无 `.vue` 运行时编译依赖）。

## Installation

```bash
npm install @zealakit/ui-engine @zealakit/toggle @zealakit/toggle-vue
```

## Quick Usage

当未传入插槽内容时，`<Switch />` 会自动渲染默认的 `[data-slot="switch-thumb"]`（仅在需要自定义滑块时显式传入 `<SwitchThumb />`）。使用 `v-model:checked`、`v-model:pressed` 与 `v-model:value` 进行双向绑定。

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

在 `<Switch>` 上设置 `name`、`value`、`required` 或 `form`，即可渲染视觉隐藏的 `<input type="checkbox">`，原生支持 `FormData`、约束校验（`checkValidity()`）以及 `form.reset()`。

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

| 插槽 (`data-slot`) | 状态与交互属性 |
| --- | --- |
| `switch` | `data-state="checked" \| "unchecked"`, `data-checked`, `data-disabled`, `data-readonly`, `data-required`, `data-invalid`, `data-hovered`, `data-pressed`, `data-focus-visible` |
| `switch-thumb` | `data-state="checked" \| "unchecked"`, `data-checked`, `data-disabled`, `data-readonly`, `data-invalid` |
| `toggle` | `data-state="on" \| "off"`, `data-disabled`, `data-hovered`, `data-pressed`, `data-focus-visible` |
| `toggle-group` | `data-orientation="horizontal" \| "vertical"`, `data-disabled` |
| `toggle-group-item` | `data-state="on" \| "off"`, `data-orientation`, `data-value`, `data-disabled`, `data-hovered`, `data-pressed`, `data-focus-visible` |
