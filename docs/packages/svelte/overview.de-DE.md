# @zealakit/toggle-svelte

[English](https://github.com/zealakit/toggle/blob/main/docs/packages/svelte/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/toggle/blob/main/docs/packages/svelte/overview.vi-VN.md) | [中文](https://github.com/zealakit/toggle/blob/main/docs/packages/svelte/overview.zh-CN.md) | [Русский](https://github.com/zealakit/toggle/blob/main/docs/packages/svelte/overview.ru-RU.md) | [Español](https://github.com/zealakit/toggle/blob/main/docs/packages/svelte/overview.es-ES.md) | [日本語](https://github.com/zealakit/toggle/blob/main/docs/packages/svelte/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/toggle/blob/main/docs/packages/svelte/overview.lo-LA.md) | [Français](https://github.com/zealakit/toggle/blob/main/docs/packages/svelte/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/toggle/blob/main/docs/packages/svelte/overview.de-DE.md)

![Toggle cover](https://github.com/zealakit/toggle/blob/main/assets/images/toggle-cover.jpg?raw=true)

> **Note**
> Barrierefreie Headless-Primitives `Switch`, `ToggleButton` und `ToggleGroup`, nativ entwickelt für Svelte 5 Runes (`$state`, `$bindable`, `$derived`).

## Installation

```bash
npm install @zealakit/ui-engine @zealakit/toggle @zealakit/toggle-svelte
```

## Quick Usage (Svelte 5 Runes)

`<Switch />` rendert automatisch ein Standard-`[data-slot="switch-thumb"]`, wenn `children` weggelassen wird (übergeben Sie `<SwitchThumb />` nur, wenn Sie den Thumb anpassen möchten). Binden Sie den Zustand mit `bind:checked`, `bind:pressed` und `bind:value`.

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

Setzen Sie `name`, `value`, `required` oder `form` auf `<Switch>`, um ein visuell verstecktes `<input type="checkbox">` zu rendern, das mit `FormData`, der Constraint-Validierung (`checkValidity()`) und dem nativen `form.reset()` verbunden ist.

```svelte
<form onsubmit={handleSubmit}>
  <Switch name="terms" value="accepted" required aria-label="Accept terms" />
  <Switch name="digest" value="weekly" defaultChecked aria-label="Weekly digest" />
  <button type="submit">Submit</button>
  <button type="reset">Reset</button>
</form>
```

## Styling with `data-*` Attributes

| Slot (`data-slot`) | Zustands- und Interaktionsattribute |
| --- | --- |
| `switch` | `data-state="checked" \| "unchecked"`, `data-checked`, `data-disabled`, `data-readonly`, `data-required`, `data-invalid`, `data-hovered`, `data-pressed`, `data-focus-visible` |
| `switch-thumb` | `data-state="checked" \| "unchecked"`, `data-checked`, `data-disabled`, `data-readonly`, `data-invalid` |
| `toggle` | `data-state="on" \| "off"`, `data-disabled`, `data-hovered`, `data-pressed`, `data-focus-visible` |
| `toggle-group` | `data-orientation="horizontal" \| "vertical"`, `data-disabled` |
| `toggle-group-item` | `data-state="on" \| "off"`, `data-orientation`, `data-value`, `data-disabled`, `data-hovered`, `data-pressed`, `data-focus-visible` |
