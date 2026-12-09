# Agent instructions (Toggle)

This repo is a **pnpm monorepo** of headless toggle primitives (`Switch`, `SwitchThumb`, `ToggleButton`, `ToggleGroup`, `ToggleGroupItem`) for Vanilla JS, React, Vue, and Svelte. Framework-free rules live in `@zealakit/toggle` (`packages/core`), and all 5 packages consume `@zealakit/ui-engine` as a `peerDependency`.

`.agents/` is the single source of truth for repository-specific AI instructions (`AGENTS.md`, `CLAUDE.md`, and `.cursor` symlink to it).

## Hard Boundaries

- **Peer-only engine:** `@zealakit/ui-engine` (`^1.0.0-beta.2`) is declared in `peerDependencies` and `devDependencies`, never in `dependencies`. Only public subpaths (`.`, `/keyboard`, `/pointer`) are imported—never `/internal`.
- **Component isolation (`X36`):** Never import or mention any sibling `@zealakit/*` UI component package.
- **Private DOM (`G4 / NQ6`):** `packages/core/src/dom/` is never listed in `exports` or `files`. Public DOM attach helpers re-export through `packages/core/src/attach/index.ts` (`@zealakit/toggle/attach`).
- **Headless:** Zero visual CSS files, colors, icons, or layout rules. Only `visuallyHiddenStyle` is applied to `Switch`'s hidden `<input type="checkbox">`.
- **SSR safety:** Never access `window`, `document`, or `matchMedia` during module initialization or render.
- **TypeScript:** `type` aliases only (never `interface`); `import type` / `export type`; ESM with explicit `.js` relative specifiers.
- **Naming (`X30`):** Files and folders are `kebab-case`; exported components are `PascalCase`. `packages/vue/src` has no `.vue` files.
- **Tests:** Node test runner + `happy-dom` against `dist/`.
