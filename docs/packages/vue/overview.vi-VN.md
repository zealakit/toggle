# @zealakit/toggle-vue

[English](https://github.com/zealakit/toggle/blob/main/docs/packages/vue/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/toggle/blob/main/docs/packages/vue/overview.vi-VN.md) | [中文](https://github.com/zealakit/toggle/blob/main/docs/packages/vue/overview.zh-CN.md) | [Русский](https://github.com/zealakit/toggle/blob/main/docs/packages/vue/overview.ru-RU.md) | [Español](https://github.com/zealakit/toggle/blob/main/docs/packages/vue/overview.es-ES.md) | [日本語](https://github.com/zealakit/toggle/blob/main/docs/packages/vue/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/toggle/blob/main/docs/packages/vue/overview.lo-LA.md) | [Français](https://github.com/zealakit/toggle/blob/main/docs/packages/vue/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/toggle/blob/main/docs/packages/vue/overview.de-DE.md)

![Toggle cover](https://github.com/zealakit/toggle/blob/main/assets/images/toggle-cover.jpg?raw=true)

> **Note**
> Các thành phần nguyên thủy headless, hỗ trợ khả năng truy cập `Switch`, `ToggleButton` và `ToggleGroup` dành cho Vue 3 (`defineComponent` + `h()`, không phụ thuộc trình biên dịch runtime `.vue`).

## Installation

```bash
npm install @zealakit/ui-engine @zealakit/toggle @zealakit/toggle-vue
```

## Quick Usage

`<Switch />` tự động render `[data-slot="switch-thumb"]` mặc định khi không truyền nội dung slot (chỉ truyền `<SwitchThumb />` khi tùy biến thumb). Ràng buộc trạng thái bằng `v-model:checked`, `v-model:pressed` và `v-model:value`.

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

Truyền `name`, `value`, `required` hoặc `form` trên `<Switch>` để xuất ra một thẻ `<input type="checkbox">` ẩn về mặt hiển thị được đồng bộ với `FormData`, kiểm tra ràng buộc gốc (`checkValidity()`) và `form.reset()`.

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

| Slot (`data-slot`) | Thuộc tính trạng thái & tương tác |
| --- | --- |
| `switch` | `data-state="checked" \| "unchecked"`, `data-checked`, `data-disabled`, `data-readonly`, `data-required`, `data-invalid`, `data-hovered`, `data-pressed`, `data-focus-visible` |
| `switch-thumb` | `data-state="checked" \| "unchecked"`, `data-checked`, `data-disabled`, `data-readonly`, `data-invalid` |
| `toggle` | `data-state="on" \| "off"`, `data-disabled`, `data-hovered`, `data-pressed`, `data-focus-visible` |
| `toggle-group` | `data-orientation="horizontal" \| "vertical"`, `data-disabled` |
| `toggle-group-item` | `data-state="on" \| "off"`, `data-orientation`, `data-value`, `data-disabled`, `data-hovered`, `data-pressed`, `data-focus-visible` |
