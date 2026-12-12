# @zealakit/toggle-svelte

[English](https://github.com/zealakit/toggle/blob/main/docs/packages/svelte/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/toggle/blob/main/docs/packages/svelte/overview.vi-VN.md) | [中文](https://github.com/zealakit/toggle/blob/main/docs/packages/svelte/overview.zh-CN.md) | [Русский](https://github.com/zealakit/toggle/blob/main/docs/packages/svelte/overview.ru-RU.md) | [Español](https://github.com/zealakit/toggle/blob/main/docs/packages/svelte/overview.es-ES.md) | [日本語](https://github.com/zealakit/toggle/blob/main/docs/packages/svelte/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/toggle/blob/main/docs/packages/svelte/overview.lo-LA.md) | [Français](https://github.com/zealakit/toggle/blob/main/docs/packages/svelte/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/toggle/blob/main/docs/packages/svelte/overview.de-DE.md)

![Toggle cover](https://github.com/zealakit/toggle/blob/main/assets/images/toggle-cover.jpg?raw=true)

> **Note**
> Primitivas headless y accesibles `Switch`, `ToggleButton` y `ToggleGroup` diseñadas de forma nativa para las runas de Svelte 5 (`$state`, `$bindable`, `$derived`).

## Installation

```bash
npm install @zealakit/ui-engine @zealakit/toggle @zealakit/toggle-svelte
```

## Quick Usage (Svelte 5 Runes)

`<Switch />` renderiza automáticamente un `[data-slot="switch-thumb"]` por defecto cuando se omite `children` (pasa `<SwitchThumb />` solo al personalizar el indicador deslizante). Vincula el estado con `bind:checked`, `bind:pressed` y `bind:value`.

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

Establece `name`, `value`, `required` o `form` en `<Switch>` para renderizar un `<input type="checkbox">` visualmente oculto conectado a `FormData`, la validación de restricciones (`checkValidity()`) y `form.reset()` nativo.

```svelte
<form onsubmit={handleSubmit}>
  <Switch name="terms" value="accepted" required aria-label="Accept terms" />
  <Switch name="digest" value="weekly" defaultChecked aria-label="Weekly digest" />
  <button type="submit">Submit</button>
  <button type="reset">Reset</button>
</form>
```

## Styling with `data-*` Attributes

| Slot (`data-slot`) | Atributos de estado e interacción |
| --- | --- |
| `switch` | `data-state="checked" \| "unchecked"`, `data-checked`, `data-disabled`, `data-readonly`, `data-required`, `data-invalid`, `data-hovered`, `data-pressed`, `data-focus-visible` |
| `switch-thumb` | `data-state="checked" \| "unchecked"`, `data-checked`, `data-disabled`, `data-readonly`, `data-invalid` |
| `toggle` | `data-state="on" \| "off"`, `data-disabled`, `data-hovered`, `data-pressed`, `data-focus-visible` |
| `toggle-group` | `data-orientation="horizontal" \| "vertical"`, `data-disabled` |
| `toggle-group-item` | `data-state="on" \| "off"`, `data-orientation`, `data-value`, `data-disabled`, `data-hovered`, `data-pressed`, `data-focus-visible` |
