---
name: readme-system
description: >-
  Use when creating, editing, translating, or reviewing READMEs and docs for the
  Zealakit Toggle monorepo. Enforces the 9-locale docs/ layout, regular root README.md,
  npm-safe subpackage cards, paragraph-unwrapping rules, and pnpm readme:check parity.
---

# README system (hub + spoke)

One regular root `README.md` (not a symlink) for navigation; 9-locale overviews in `docs/overview/` and `docs/packages/<pkg>/`; concise real npm cards in `packages/<pkg>/README.md`; 9-locale specs in `docs/specs/`.

## 0. Profile

| Key | Current value | Used by |
| --- | --- | --- |
| Project name | `Zealakit Toggle` | Root H1, cover alt text |
| Org / repo | `zealakit/toggle` | Absolute links |
| Absolute base | `https://github.com/zealakit/toggle/blob/main` | Every cross-link |
| Cover image | `<base>/assets/images/toggle-cover.jpg?raw=true` | Root + unit docs |
| License line | `MIT © Zealakit` | Last section |
| Languages | 9 locales (`en-US`, `vi-VN`, `zh-CN`, `ru-RU`, `es-ES`, `ja-JP`, `lo-LA`, `fr-FR`, `de-DE`) | Switcher, parity |
| Units | root + `packages/{core,vanilla,react,vue,svelte}` | File set, checker |
| Specs | `docs/specs/brd/brd.<locale>.md`, `docs/specs/spec/spec.<locale>.md` | Specs index & parity |
| Package READMEs excluded | `examples/`, `monitor/` | File structure |
| Internal agent skills | `.agents/skills/{toggle,readme-system}/SKILL.md` | Never linked from user-facing READMEs |
| User-facing integration skills | `skills/toggle.md` | Consumer skill |
| Checker | `pnpm readme:check` | Pre-flight checklist |

Canonical `> **Note**` for this repo:

> **Note**
> Headless, accessible `Switch`, `ToggleButton`, and `ToggleGroup` primitives built on `@zealakit/ui-engine`.

## 1. File structure

- Root `README.md` is a relative short overview at root `README.md`; full overviews live in `docs/overview/overview.<locale>.md` and `docs/packages/<pkg>/overview.<locale>.md` across all 9 locales, and specs live in `docs/specs/<spec>/<spec>.<locale>.md` (indexed in `docs/specs/README.md`).
- Each published sub-package `packages/<pkg>/README.md` is a real (non-symlink) concise English npm card linking to all 9 `docs/packages/<pkg>/overview.<locale>.md` files. Legacy `README_VI.md` and `README_CN.md` files are not used.
- Paragraphs must never be hard-wrapped across multiple lines (`.oxfmtrc.json` sets `"proseWrap": "never"`).
- Headings stay in English in all translations so anchors match. Prose, table cells, and code comments follow the target language.
- Translations must match the source (`en-US`) exactly for heading text and order, code block contents, and table shape (column count, order, and fixed inline-code/numeric cells).

## 2. Link and image rules

- All cross-links and images in `README.md`, `docs/overview/*`, `docs/packages/*`, and `packages/*/README.md` use absolute URLs (`https://github.com/zealakit/toggle/blob/main/...`).
- Images under `assets/` end with `?raw=true`.
- Relative links (`brd/brd.<locale>.md`, `spec/spec.<locale>.md`) are allowed inside `docs/specs/README.md` and spec documents.
- Every `README.md` and `packages/<pkg>/README.md` documentation list uses one language per line with no `(locale)` suffix (`English`, `Tiếng Việt`, `中文`, `Русский`, `Español`, `日本語`, `ລາວ`, `Français`, `Deutsch`).

## 3. Pre-flight checklist

- [ ] Root `README.md` is a relative short overview at root `README.md`.
- [ ] All 9 `docs/overview/overview.<locale>.md` and 45 `docs/packages/<pkg>/overview.<locale>.md` files pass parity checks.
- [ ] All 5 `packages/<pkg>/README.md` files are real non-symlink npm cards linking to all 9 localized overviews.
- [ ] `docs/specs/README.md` indexes `brd/` and `spec/` across all 9 locales.
- [ ] No legacy `README_VI.md`, `README_CN.md`, `docs/brd.md`, or `docs/spec.md` remain.
- [ ] No hard-wrapped paragraphs; `pnpm readme:check` and `pnpm format:check` pass.
