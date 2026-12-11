# Zealakit Toggle

[English](https://github.com/zealakit/toggle/blob/main/docs/overview/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/toggle/blob/main/docs/overview/overview.vi-VN.md) | [中文](https://github.com/zealakit/toggle/blob/main/docs/overview/overview.zh-CN.md) | [Русский](https://github.com/zealakit/toggle/blob/main/docs/overview/overview.ru-RU.md) | [Español](https://github.com/zealakit/toggle/blob/main/docs/overview/overview.es-ES.md) | [日本語](https://github.com/zealakit/toggle/blob/main/docs/overview/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/toggle/blob/main/docs/overview/overview.lo-LA.md) | [Français](https://github.com/zealakit/toggle/blob/main/docs/overview/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/toggle/blob/main/docs/overview/overview.de-DE.md)

![Toggle cover](https://github.com/zealakit/toggle/blob/main/assets/images/toggle-cover.jpg?raw=true)

> **Note**
> 基于 `@zealakit/ui-engine` 构建的无样式、无障碍 `Switch`、`ToggleButton` 和 `ToggleGroup` 原语。

## Packages

| 包名 | 用途 | 引擎 Peer |
| --- | --- | --- |
| `@zealakit/toggle` | 无框架状态机与属性生成器 | `@zealakit/ui-engine` |
| `@zealakit/toggle-vanilla` | Vanilla JS 与声明式 HTML 适配器 | `@zealakit/ui-engine` |
| `@zealakit/toggle-react` | React 18/19 Hooks 与组合组件 | `@zealakit/ui-engine` |
| `@zealakit/toggle-vue` | Vue 3 `defineComponent` 组件 | `@zealakit/ui-engine` |
| `@zealakit/toggle-svelte` | Svelte 5 Runes 组件 | `@zealakit/ui-engine` |

## Installation

```bash
npm install @zealakit/ui-engine @zealakit/toggle @zealakit/toggle-react
```

## Quick Usage

当未传入子节点时，`<Switch />` 会自动渲染默认的 `[data-slot="switch-thumb"]`（也可以显式传入 `<SwitchThumb />` 自定义）。通过 `data-slot`（`switch`、`switch-thumb`、`toggle`、`toggle-group`、`toggle-group-item`）与 `data-state` 控制样式。

```tsx
import { Switch, ToggleButton, ToggleGroup, ToggleGroupItem } from "@zealakit/toggle-react";

<Switch defaultChecked name="alerts" required />

<ToggleButton defaultPressed>Pin</ToggleButton>

<ToggleGroup type="single" defaultValue="board" deselectable={false}>
  <ToggleGroupItem value="list">List</ToggleGroupItem>
  <ToggleGroupItem value="board">Board</ToggleGroupItem>
</ToggleGroup>
```

## Examples & Monitor

```bash
pnpm dev:react    # Vite + React 19
pnpm dev:vue      # Vite + Vue 3.5
pnpm dev:svelte   # Vite + Svelte 5
pnpm dev:vanilla  # Vite + Vanilla JS (port 5180)
pnpm dev:nextjs   # Next.js 16 App Router (port 3010)
pnpm monitor      # Local dependency monitor (http://127.0.0.1:4177)
```
