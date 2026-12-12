# Zealakit Toggle

[English](https://github.com/zealakit/toggle/blob/main/docs/overview/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/toggle/blob/main/docs/overview/overview.vi-VN.md) | [中文](https://github.com/zealakit/toggle/blob/main/docs/overview/overview.zh-CN.md) | [Русский](https://github.com/zealakit/toggle/blob/main/docs/overview/overview.ru-RU.md) | [Español](https://github.com/zealakit/toggle/blob/main/docs/overview/overview.es-ES.md) | [日本語](https://github.com/zealakit/toggle/blob/main/docs/overview/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/toggle/blob/main/docs/overview/overview.lo-LA.md) | [Français](https://github.com/zealakit/toggle/blob/main/docs/overview/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/toggle/blob/main/docs/overview/overview.de-DE.md)

![Toggle cover](https://github.com/zealakit/toggle/blob/main/assets/images/toggle-cover.jpg?raw=true)

> **Note**
> `@zealakit/ui-engine` 上に構築された、ヘッドレスでアクセシブルな `Switch`、`ToggleButton`、`ToggleGroup` プリミティブ。

## Packages

| パッケージ | 用途 | Peer エンジン |
| --- | --- | --- |
| `@zealakit/toggle` | フレームワーク非依存のステートマシンと prop ゲッター | `@zealakit/ui-engine` |
| `@zealakit/toggle-vanilla` | Vanilla JS および宣言的 HTML アダプター | `@zealakit/ui-engine` |
| `@zealakit/toggle-react` | React 18/19 フックとコンパウンドコンポーネント | `@zealakit/ui-engine` |
| `@zealakit/toggle-vue` | Vue 3 `defineComponent` プリミティブ | `@zealakit/ui-engine` |
| `@zealakit/toggle-svelte` | Svelte 5 runes コンポーネント | `@zealakit/ui-engine` |

## Installation

```bash
npm install @zealakit/ui-engine @zealakit/toggle @zealakit/toggle-react
```

## Quick Usage

子要素が渡されない場合、`<Switch />` はデフォルトの `[data-slot="switch-thumb"]` を自動的にレンダリングします（カスタマイズする場合は `<SwitchThumb />` を明示的に渡します）。すべて `data-slot`（`switch`、`switch-thumb`、`toggle`、`toggle-group`、`toggle-group-item`）と `data-state` でスタイル設定します。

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
