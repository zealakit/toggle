# Zealakit Toggle

[English](https://github.com/zealakit/toggle/blob/main/docs/overview/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/toggle/blob/main/docs/overview/overview.vi-VN.md) | [中文](https://github.com/zealakit/toggle/blob/main/docs/overview/overview.zh-CN.md) | [Русский](https://github.com/zealakit/toggle/blob/main/docs/overview/overview.ru-RU.md) | [Español](https://github.com/zealakit/toggle/blob/main/docs/overview/overview.es-ES.md) | [日本語](https://github.com/zealakit/toggle/blob/main/docs/overview/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/toggle/blob/main/docs/overview/overview.lo-LA.md) | [Français](https://github.com/zealakit/toggle/blob/main/docs/overview/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/toggle/blob/main/docs/overview/overview.de-DE.md)

![Toggle cover](https://github.com/zealakit/toggle/blob/main/assets/images/toggle-cover.jpg?raw=true)

> **Note**
> Các primitive `Switch`, `ToggleButton` và `ToggleGroup` headless, hỗ trợ truy cập đầy đủ, xây dựng trên `@zealakit/ui-engine`.

## Packages

| Package | Mục đích | Engine Peer |
| --- | --- | --- |
| `@zealakit/toggle` | State machine và prop getter không phụ thuộc framework | `@zealakit/ui-engine` |
| `@zealakit/toggle-vanilla` | Adapter Vanilla JS và HTML khai báo | `@zealakit/ui-engine` |
| `@zealakit/toggle-react` | Hooks và component cho React 18/19 | `@zealakit/ui-engine` |
| `@zealakit/toggle-vue` | Component `defineComponent` cho Vue 3 | `@zealakit/ui-engine` |
| `@zealakit/toggle-svelte` | Component Svelte 5 runes | `@zealakit/ui-engine` |

## Installation

```bash
npm install @zealakit/ui-engine @zealakit/toggle @zealakit/toggle-react
```

## Quick Usage

`<Switch />` tự động render `[data-slot="switch-thumb"]` mặc định khi không truyền children (hoặc truyền `<SwitchThumb />` nếu cần tùy biến). Tùy chỉnh giao diện hoàn toàn qua `data-slot` (`switch`, `switch-thumb`, `toggle`, `toggle-group`, `toggle-group-item`) và `data-state`.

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
