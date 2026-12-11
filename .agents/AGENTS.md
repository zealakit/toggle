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
- **Documentation (`pnpm readme:check`):** Root `README.md` is a relative short overview at root `README.md`. Full overviews live in `docs/overview/overview.<locale>.md` and `docs/packages/<pkg>/overview.<locale>.md` across 9 locales (`en-US`, `vi-VN`, `zh-CN`, `ru-RU`, `es-ES`, `ja-JP`, `lo-LA`, `fr-FR`, `de-DE`). Published `packages/<pkg>/README.md` files are real npm cards linking to the 9-locale overviews. Specs live in `docs/specs/{README.md,brd/brd.<locale>.md,spec/spec.<locale>.md}`. Paragraphs must never be hard-wrapped (`"proseWrap": "never"` in `.oxfmtrc.json`). See `.agents/skills/readme-system/SKILL.md`.
