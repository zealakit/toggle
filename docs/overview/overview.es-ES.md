# Zealakit Toggle

[English](https://github.com/zealakit/toggle/blob/main/docs/overview/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/toggle/blob/main/docs/overview/overview.vi-VN.md) | [中文](https://github.com/zealakit/toggle/blob/main/docs/overview/overview.zh-CN.md) | [Русский](https://github.com/zealakit/toggle/blob/main/docs/overview/overview.ru-RU.md) | [Español](https://github.com/zealakit/toggle/blob/main/docs/overview/overview.es-ES.md) | [日本語](https://github.com/zealakit/toggle/blob/main/docs/overview/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/toggle/blob/main/docs/overview/overview.lo-LA.md) | [Français](https://github.com/zealakit/toggle/blob/main/docs/overview/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/toggle/blob/main/docs/overview/overview.de-DE.md)

![Toggle cover](https://github.com/zealakit/toggle/blob/main/assets/images/toggle-cover.jpg?raw=true)

> **Note**
> Primitivas `Switch`, `ToggleButton` y `ToggleGroup` headless y accesibles construidas sobre `@zealakit/ui-engine`.

## Packages

| Paquete | Propósito | Motor Peer |
| --- | --- | --- |
| `@zealakit/toggle` | Máquinas de estado y getters de props independientes del framework | `@zealakit/ui-engine` |
| `@zealakit/toggle-vanilla` | Adaptador para Vanilla JS y HTML declarativo | `@zealakit/ui-engine` |
| `@zealakit/toggle-react` | Hooks y componentes compuestos para React 18/19 | `@zealakit/ui-engine` |
| `@zealakit/toggle-vue` | Primitivas `defineComponent` para Vue 3 | `@zealakit/ui-engine` |
| `@zealakit/toggle-svelte` | Componentes con runas para Svelte 5 | `@zealakit/ui-engine` |

## Installation

```bash
npm install @zealakit/ui-engine @zealakit/toggle @zealakit/toggle-react
```

## Quick Usage

`<Switch />` renderiza automáticamente un `[data-slot="switch-thumb"]` predeterminado cuando no se pasan hijos (o pase `<SwitchThumb />` explícitamente para personalizarlo). Estilice todo mediante `data-slot` (`switch`, `switch-thumb`, `toggle`, `toggle-group`, `toggle-group-item`) y `data-state`.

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
