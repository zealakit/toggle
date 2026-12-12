# @zealakit/toggle-svelte

[English](https://github.com/zealakit/toggle/blob/main/docs/packages/svelte/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/toggle/blob/main/docs/packages/svelte/overview.vi-VN.md) | [中文](https://github.com/zealakit/toggle/blob/main/docs/packages/svelte/overview.zh-CN.md) | [Русский](https://github.com/zealakit/toggle/blob/main/docs/packages/svelte/overview.ru-RU.md) | [Español](https://github.com/zealakit/toggle/blob/main/docs/packages/svelte/overview.es-ES.md) | [日本語](https://github.com/zealakit/toggle/blob/main/docs/packages/svelte/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/toggle/blob/main/docs/packages/svelte/overview.lo-LA.md) | [Français](https://github.com/zealakit/toggle/blob/main/docs/packages/svelte/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/toggle/blob/main/docs/packages/svelte/overview.de-DE.md)

![Toggle cover](https://github.com/zealakit/toggle/blob/main/assets/images/toggle-cover.jpg?raw=true)

> **Note**
> 专为 Svelte 5 runes（`$state`、`$bindable`、`$derived`）原生构建的无头、无障碍 `Switch`、`ToggleButton` 和 `ToggleGroup` 基础组件。

## Installation

```bash
npm install @zealakit/ui-engine @zealakit/toggle @zealakit/toggle-svelte
```

## Quick Usage (Svelte 5 Runes)

当省略 `children` 时，`<Switch />` 会自动渲染默认的 `[data-slot="switch-thumb"]`（仅在自定义滑块时传入 `<SwitchThumb />`）。使用 `bind:checked`、`bind:pressed` 和 `bind:value` 绑定状态。

```svelte
<script lang="ts">
  import {
    Switch,
    ToggleButton,
    ToggleGroup,
    ToggleGroupItem,
  } from "@zealakit/toggle-svelte";

  let notifications = $state(true);
  let pinned = $state(false);
  let view = $state<string | null>("board");
</script>

<Switch bind:checked={notifications} aria-label="Notifications" />

<ToggleButton bind:pressed={pinned}>
  {pinned ? "Pinned" : "Pin"}
</ToggleButton>

<ToggleGroup
  type="single"
  bind:value={view}
  deselectable={false}
  aria-label="Workspace view"
>
  <ToggleGroupItem value="list">List</ToggleGroupItem>
  <ToggleGroupItem value="board">Board</ToggleGroupItem>
  <ToggleGroupItem value="calendar">Calendar</ToggleGroupItem>
</ToggleGroup>
```

## Form Integration

在 `<Switch>` 上设置 `name`、`value`、`required` 或 `form`，即可渲染一个与 `FormData`、约束校验（`checkValidity()`）以及原生 `form.reset()` 连接的视觉隐藏 `<input type="checkbox">`。

```svelte
<form onsubmit={handleSubmit}>
  <Switch name="terms" value="accepted" required aria-label="Accept terms" />
  <Switch name="digest" value="weekly" defaultChecked aria-label="Weekly digest" />
  <button type="submit">Submit</button>
  <button type="reset">Reset</button>
</form>
```

## Styling with `data-*` Attributes

| 插槽（`data-slot`） | 状态与交互属性 |
| --- | --- |
| `switch` | `data-state="checked" \| "unchecked"`, `data-checked`, `data-disabled`, `data-readonly`, `data-required`, `data-invalid`, `data-hovered`, `data-pressed`, `data-focus-visible` |
| `switch-thumb` | `data-state="checked" \| "unchecked"`, `data-checked`, `data-disabled`, `data-readonly`, `data-invalid` |
| `toggle` | `data-state="on" \| "off"`, `data-disabled`, `data-hovered`, `data-pressed`, `data-focus-visible` |
| `toggle-group` | `data-orientation="horizontal" \| "vertical"`, `data-disabled` |
| `toggle-group-item` | `data-state="on" \| "off"`, `data-orientation`, `data-value`, `data-disabled`, `data-hovered`, `data-pressed`, `data-focus-visible` |
