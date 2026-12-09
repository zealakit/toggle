# @zealakit/toggle-svelte

[English](https://github.com/zealakit/toggle/blob/main/packages/svelte/README.md) · [Tiếng Việt](https://github.com/zealakit/toggle/blob/main/packages/svelte/README_VI.md) · [中文](https://github.com/zealakit/toggle/blob/main/packages/svelte/README_CN.md)

![Toggle cover](https://github.com/zealakit/toggle/blob/main/assets/images/toggle-cover.jpg?raw=true)

> **Note**
> 原生基于 Svelte 5 Runes（`$state`、`$bindable`、`$derived`）构建的无样式、无障碍 `Switch`、`ToggleButton` 和 `ToggleGroup` 原语。

## Installation

```bash
npm install @zealakit/ui-engine @zealakit/toggle @zealakit/toggle-svelte
```

## Quick Usage (Svelte 5 Runes)

当省略 `children` 时，`<Switch />` 会自动渲染默认的 `[data-slot="switch-thumb"]`（仅在需要自定义滑块时显式传入 `<SwitchThumb />`）。使用 `bind:checked`、`bind:pressed` 与 `bind:value` 绑定状态。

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

在 `<Switch>` 上设置 `name`、`value`、`required` 或 `form`，即可渲染视觉隐藏的 `<input type="checkbox">`，原生支持 `FormData`、约束校验（`checkValidity()`）和 `form.reset()`。

```svelte
<form onsubmit={handleSubmit}>
  <Switch name="terms" value="accepted" required aria-label="Accept terms" />
  <Switch name="digest" value="weekly" defaultChecked aria-label="Weekly digest" />
  <button type="submit">Submit</button>
  <button type="reset">Reset</button>
</form>
```

## Styling with `data-*` Attributes

| 插槽 (`data-slot`) | 状态与交互属性 |
| --- | --- |
| `switch` | `data-state="checked" \| "unchecked"`, `data-checked`, `data-disabled`, `data-readonly`, `data-required`, `data-invalid`, `data-hovered`, `data-pressed`, `data-focus-visible` |
| `switch-thumb` | `data-state="checked" \| "unchecked"`, `data-checked`, `data-disabled`, `data-readonly`, `data-invalid` |
| `toggle` | `data-state="on" \| "off"`, `data-disabled`, `data-hovered`, `data-pressed`, `data-focus-visible` |
| `toggle-group` | `data-orientation="horizontal" \| "vertical"`, `data-disabled` |
| `toggle-group-item` | `data-state="on" \| "off"`, `data-orientation`, `data-value`, `data-disabled`, `data-hovered`, `data-pressed`, `data-focus-visible` |
