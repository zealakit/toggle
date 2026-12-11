# @zealakit/toggle-svelte

[English](https://github.com/zealakit/toggle/blob/main/docs/packages/svelte/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/toggle/blob/main/docs/packages/svelte/overview.vi-VN.md) | [中文](https://github.com/zealakit/toggle/blob/main/docs/packages/svelte/overview.zh-CN.md) | [Русский](https://github.com/zealakit/toggle/blob/main/docs/packages/svelte/overview.ru-RU.md) | [Español](https://github.com/zealakit/toggle/blob/main/docs/packages/svelte/overview.es-ES.md) | [日本語](https://github.com/zealakit/toggle/blob/main/docs/packages/svelte/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/toggle/blob/main/docs/packages/svelte/overview.lo-LA.md) | [Français](https://github.com/zealakit/toggle/blob/main/docs/packages/svelte/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/toggle/blob/main/docs/packages/svelte/overview.de-DE.md)

![Toggle cover](https://github.com/zealakit/toggle/blob/main/assets/images/toggle-cover.jpg?raw=true)

> **Note**
> Primitives headless et accessibles `Switch`, `ToggleButton` et `ToggleGroup` conçues nativement pour les runes Svelte 5 (`$state`, `$bindable`, `$derived`).

## Installation

```bash
npm install @zealakit/ui-engine @zealakit/toggle @zealakit/toggle-svelte
```

## Quick Usage (Svelte 5 Runes)

`<Switch />` affiche automatiquement un `[data-slot="switch-thumb"]` par défaut lorsque `children` est omis (passez `<SwitchThumb />` uniquement pour personnaliser le curseur). Liez l'état avec `bind:checked`, `bind:pressed` et `bind:value`.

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

Définissez `name`, `value`, `required` ou `form` sur `<Switch>` pour afficher un `<input type="checkbox">` visuellement masqué relié à `FormData`, à la validation des contraintes (`checkValidity()`) et à `form.reset()` natif.

```svelte
<form onsubmit={handleSubmit}>
  <Switch name="terms" value="accepted" required aria-label="Accept terms" />
  <Switch name="digest" value="weekly" defaultChecked aria-label="Weekly digest" />
  <button type="submit">Submit</button>
  <button type="reset">Reset</button>
</form>
```

## Styling with `data-*` Attributes

| Emplacement (`data-slot`) | Attributs d'état et d'interaction |
| --- | --- |
| `switch` | `data-state="checked" \| "unchecked"`, `data-checked`, `data-disabled`, `data-readonly`, `data-required`, `data-invalid`, `data-hovered`, `data-pressed`, `data-focus-visible` |
| `switch-thumb` | `data-state="checked" \| "unchecked"`, `data-checked`, `data-disabled`, `data-readonly`, `data-invalid` |
| `toggle` | `data-state="on" \| "off"`, `data-disabled`, `data-hovered`, `data-pressed`, `data-focus-visible` |
| `toggle-group` | `data-orientation="horizontal" \| "vertical"`, `data-disabled` |
| `toggle-group-item` | `data-state="on" \| "off"`, `data-orientation`, `data-value`, `data-disabled`, `data-hovered`, `data-pressed`, `data-focus-visible` |
