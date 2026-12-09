# Toggle Architecture & Conventions

- Core lives in `packages/core` (`@zealakit/toggle`); DOM binders stay private under `packages/core/src/dom/` and are re-exported only through `@zealakit/toggle/attach`.
- `@zealakit/ui-engine` (`^1.0.0-beta.2`) is strictly a `peerDependency` across all 5 packages (public entries only: `.`, `/keyboard`, `/pointer`).
- Zero visual CSS files; style via `[data-slot]`, `[data-state]`, `[data-orientation]`, and boolean `data-*` attributes (`"" | undefined`).
- `Switch` uses a visually hidden `<input type="checkbox">` for `FormData`, `required` validation, and `form.reset()`, omitting `disabled` on the hidden input when only `readOnly` is true.
