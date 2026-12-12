# Zealakit Toggle

[English](https://github.com/zealakit/toggle/blob/main/docs/overview/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/toggle/blob/main/docs/overview/overview.vi-VN.md) | [中文](https://github.com/zealakit/toggle/blob/main/docs/overview/overview.zh-CN.md) | [Русский](https://github.com/zealakit/toggle/blob/main/docs/overview/overview.ru-RU.md) | [Español](https://github.com/zealakit/toggle/blob/main/docs/overview/overview.es-ES.md) | [日本語](https://github.com/zealakit/toggle/blob/main/docs/overview/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/toggle/blob/main/docs/overview/overview.lo-LA.md) | [Français](https://github.com/zealakit/toggle/blob/main/docs/overview/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/toggle/blob/main/docs/overview/overview.de-DE.md)

![Toggle cover](https://github.com/zealakit/toggle/blob/main/assets/images/toggle-cover.jpg?raw=true)

> **Note**
> Primitive `Switch`, `ToggleButton` ແລະ `ToggleGroup` ແບບ headless ທີ່ເຂົ້າເຖິງໄດ້ງ່າຍ ສ້າງຂຶ້ນເທິງ `@zealakit/ui-engine`.

## Packages

| ແພັກເກັດ | ຈຸດປະສົງ | Peer Engine |
| --- | --- | --- |
| `@zealakit/toggle` | State machines ແລະ prop getters ທີ່ບໍ່ຂຶ້ນກັບເຟຣມເວີກ | `@zealakit/ui-engine` |
| `@zealakit/toggle-vanilla` | ອະແດັບເຕີ Vanilla JS ແລະ HTML ແບບປະກາດ | `@zealakit/ui-engine` |
| `@zealakit/toggle-react` | React 18/19 hooks ແລະ compound components | `@zealakit/ui-engine` |
| `@zealakit/toggle-vue` | Vue 3 `defineComponent` primitives | `@zealakit/ui-engine` |
| `@zealakit/toggle-svelte` | Svelte 5 rune components | `@zealakit/ui-engine` |

## Installation

```bash
npm install @zealakit/ui-engine @zealakit/toggle @zealakit/toggle-react
```

## Quick Usage

`<Switch />` ຈະ render `[data-slot="switch-thumb"]` ເລີ່ມຕົ້ນໂດຍອັດຕະໂນມັດເມື່ອບໍ່ມີການສົ່ງ children (ຫຼືສົ່ງ `<SwitchThumb />` ຢ່າງຊັດເຈນເພື່ອປັບແຕ່ງ). ຈັດຮູບແບບທຸກຢ່າງຜ່ານ `data-slot` (`switch`, `switch-thumb`, `toggle`, `toggle-group`, `toggle-group-item`) ແລະ `data-state`.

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
