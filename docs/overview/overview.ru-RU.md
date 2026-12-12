# Zealakit Toggle

[English](https://github.com/zealakit/toggle/blob/main/docs/overview/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/toggle/blob/main/docs/overview/overview.vi-VN.md) | [中文](https://github.com/zealakit/toggle/blob/main/docs/overview/overview.zh-CN.md) | [Русский](https://github.com/zealakit/toggle/blob/main/docs/overview/overview.ru-RU.md) | [Español](https://github.com/zealakit/toggle/blob/main/docs/overview/overview.es-ES.md) | [日本語](https://github.com/zealakit/toggle/blob/main/docs/overview/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/toggle/blob/main/docs/overview/overview.lo-LA.md) | [Français](https://github.com/zealakit/toggle/blob/main/docs/overview/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/toggle/blob/main/docs/overview/overview.de-DE.md)

![Toggle cover](https://github.com/zealakit/toggle/blob/main/assets/images/toggle-cover.jpg?raw=true)

> **Note**
> Безголовые и доступные примитивы `Switch`, `ToggleButton` и `ToggleGroup`, построенные на `@zealakit/ui-engine`.

## Packages

| Пакет | Назначение | Peer-движок |
| --- | --- | --- |
| `@zealakit/toggle` | Конечные автоматы и геттеры пропсов без привязки к фреймворку | `@zealakit/ui-engine` |
| `@zealakit/toggle-vanilla` | Адаптер для Vanilla JS и декларативного HTML | `@zealakit/ui-engine` |
| `@zealakit/toggle-react` | Хуки и составные компоненты для React 18/19 | `@zealakit/ui-engine` |
| `@zealakit/toggle-vue` | Примитивы `defineComponent` для Vue 3 | `@zealakit/ui-engine` |
| `@zealakit/toggle-svelte` | Компоненты Svelte 5 на рунах | `@zealakit/ui-engine` |

## Installation

```bash
npm install @zealakit/ui-engine @zealakit/toggle @zealakit/toggle-react
```

## Quick Usage

`<Switch />` автоматически рендерит `[data-slot="switch-thumb"]` по умолчанию, если дочерние элементы не переданы (или передайте `<SwitchThumb />` явно для настройки). Стилизуйте все элементы через `data-slot` (`switch`, `switch-thumb`, `toggle`, `toggle-group`, `toggle-group-item`) и `data-state`.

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
