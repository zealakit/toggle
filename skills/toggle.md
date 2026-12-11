# Using `@zealakit/toggle`

1. Install `@zealakit/ui-engine` alongside your framework adapter (`@zealakit/toggle-react`, `@zealakit/toggle-vue`, `@zealakit/toggle-svelte`, or `@zealakit/toggle-vanilla`) and `@zealakit/toggle`.
2. `<Switch />` automatically renders a default `[data-slot="switch-thumb"]` in React, Vue, and Svelte when no children/slot are provided; pass `<SwitchThumb />` only when customizing the thumb.
3. Style components with `[data-slot="switch" | "switch-thumb" | "toggle" | "toggle-group" | "toggle-group-item"]` and `[data-state="checked" | "unchecked" | "on" | "off"]`.
4. Use `deselectable={false}` on single-mode `ToggleGroup` for forced active choice (view switchers).
5. Use `name`, `required`, `readOnly`, and `defaultChecked` on `Switch` for native HTML `<form>` submission, validation, and reset, or bind `checked`/`onCheckedChange`/`onBlur`/`ref`/`invalid` with React Hook Form `Controller`.
6. See [Documentation](https://github.com/zealakit/toggle/blob/main/README.md) and [Specs](https://github.com/zealakit/toggle/blob/main/docs/specs/README.md) for 9-locale overviews, package guides, BRD, and technical specifications.
