# Business Requirements Document (BRD) — `@zealakit/toggle`

## 1. Document Metadata & Release Context

| Field | Value |
| --- | --- |
| **Product** | Zealakit Toggle (`github.com/zealakit/toggle`) |
| **Repository Topology** | 5-package pnpm monorepo (`packages/core`, `packages/vanilla`, `packages/react`, `packages/vue`, `packages/svelte`) |
| **Core Package** | `@zealakit/toggle` (`packages/core`, `"private": false`, framework-free kernel & prop getters) |
| **Adapter Packages** | `@zealakit/toggle-vanilla`, `@zealakit/toggle-react`, `@zealakit/toggle-vue`, `@zealakit/toggle-svelte` |
| **Required Engine Peer** | `@zealakit/ui-engine` (`^1.0.0-beta.3`, public entry points only; zero `/internal` imports) |
| **Runtime & Tooling Baseline** | Node `>=20`, `pnpm@12.18.0`, ESM-only (`"type": "module"`), TypeScript `^6.0.3`, `"sideEffects": false` (Svelte: `["**/*.svelte"]`), MIT license |
| **Lint / Format / Test Baseline** | `oxlint`, `oxfmt`, `node --test` + `happy-dom` (against built `dist/`), `axe-core` |
| **Document Status** | Draft v1.0 — Architecture & Requirements Baseline |

---

## 2. Executive Summary & Problem Statement

### 2.1 Executive Summary

**Zealakit Toggle** (`toggle`) is the headless UI control module in the Zealakit ecosystem dedicated to **instant state switching** and **active selection retention**. It provides three cohesive primitives—**Switch**, **Toggle Button**, and **Toggle Group**—built on a shared framework-free core (`@zealakit/toggle`) and exposed through idiomatic adapters for Vanilla JS/HTML, React, Vue 3, and Svelte 5.

Consistent with every sibling package in the Zealakit ecosystem (`disclosure`, `notice`, `overlay`, `omniselect`, `pattern-input`, `treeview`), `toggle` separates behavioral state machines, keyboard navigation, and WAI-ARIA semantics from visual presentation, and consumes `@zealakit/ui-engine` strictly as a `peerDependency`.

### 2.2 Problem Statement

Application teams and design system maintainers repeatedly encounter subtle correctness, accessibility, and maintainability failures when implementing switches and toggle button groups from scratch or via native form inputs:

1. **Native Checkbox Limitations for Switches:**
   - Standard `<input type="checkbox">` elements do not communicate `role="switch"` semantics consistently across assistive technologies without explicit ARIA roles, nor do they honor the HTML `readonly` attribute (native checkboxes ignore `readonly` and still toggle when clicked).
   - Styling native checkboxes across browsers requires fragile `appearance: none` CSS hacks or hidden pseudo-elements that break focus rings, touch hit targets, and screen-reader tree visibility.
2. **Conflation of Persistent Selection and Transient Interaction States:**
   - Ad-hoc `<button>` toggles often confuse **persistent active state** (`aria-pressed="true"`) with **transient pointer/keyboard press state** (`:active` / `data-pressed`) or **hover state** (`data-hovered`), leading to sticky hover styles on touch devices, mismatched screen-reader announcements, and unintended double-toggles when `Space` or `Enter` triggers both `keydown` and native `click` or fires repeatedly while held down.
3. **Fragmented Keyboard & Selection Rules in Button Groups:**
   - Grouped toolbar actions and segmented switchers frequently re-implement roving `tabindex`, RTL arrow inversion, `Home`/`End` jumps, disabled-item skipping, and single-vs-multiple selection rules—resulting in inconsistent behavior across components and duplicate page-level focus/modality listeners.
4. **Cross-Framework Drift:**
   - Maintaining separate React, Vue, Svelte, and static HTML implementations without a single framework-agnostic kernel causes edge-case divergence (controlled vs. uncontrolled transitions, form reset behavior, IME composition guards).

---

## 3. Ecosystem Alignment & Value Proposition

### 3.1 Alignment with `@zealakit/ui-engine` and Sibling Repositories

The `toggle` repository is designed from day one to conform to the architectural rules established in [`ui-engine/specs/brd.md`](../../../../ui-engine/docs/specs/brd/brd.en-US.md), [`ui-engine/specs/ui-engine-spec.md`](../../../../ui-engine/docs/specs/ui-engine-spec/ui-engine-spec.en-US.md), and sibling component monorepos (`disclosure`, `notice`, `overlay`, `omniselect`, `pattern-input`, `treeview`):

- **Strict Layer-0 Peer Contract (`NS1`, `X23`):** Every published package in `toggle` declares `@zealakit/ui-engine` (`^1.0.0-beta.3`) in `peerDependencies` (and `devDependencies` for local build/test) and keeps `"dependencies": {}`. Because `toggle` uses only public `@zealakit/ui-engine` entry points (`.`, `./keyboard`, `./pointer`) and never imports `@zealakit/ui-engine/internal`, it avoids exact beta pinning (`X23`) and shares page-global IDs, modality tracking, and live-region announcements cleanly.
- **Component Isolation (`X36`):** `toggle` never imports, bundles, or references any sibling `@zealakit/*` UI component package (`disclosure`, `overlay`, `omniselect`, `notice`, `pattern-input`, `chrono`, `datagrid`, `treeview`, `quill`).
- **Five-Package Layout & Private DOM Boundary (`NQ6`):** Follows the canonical `packages/{core,vanilla,react,vue,svelte}` workspace layout. Pure state machines, value models, and prop getters live in `@zealakit/toggle` (`packages/core`), while imperative DOM attachment helpers remain private under `packages/core/src/dom/` (never exposed in `exports` or `files`, verified by `check:dom-private`).
- **Naming & Code Hygiene (`X30`, `NS3`):** All source files and directories use `kebab-case` (with `.svelte` component filenames exempted per `X30`); TypeScript uses `type` aliases (no `interface`), `import type`, explicit `.js` ESM specifiers, and zero HTML/CSS injection sinks (`NS3`).

### 3.2 Value Proposition Across the Ecosystem

1. **Predictable Engineering:** Developers and AI coding agents moving between `disclosure`, `pattern-input`, `omniselect`, and `toggle` encounter the same folder layout, `createControllable` / `createStore` conventions, `data-slot` / `data-state` attribute contracts, and automated `pnpm check` verification gates.
2. **Visual Freedom (100% Headless):** `toggle` ships zero visual CSS, colors, icons, or layout rules. Consumers style components using any CSS strategy (Tailwind, CSS Modules, vanilla CSS selectors targeting `[data-slot]` and `[data-state]`, or CSS variables) and any transition/animation library.
3. **Accessible by Default:** Every control encodes WAI-ARIA Authoring Practices Guide (APG) semantics, keyboard interaction models, modality-aware `data-focus-visible`, IME composition safety, and standard HTML form validation/reset support out of the box.

---

## 4. Target Users & Primary Use Cases

### 4.1 Target Personas

| Persona | Needs & Goals |
| --- | --- |
| **Design System Architects** | A zero-dependency, framework-agnostic core with deterministic state transitions and a strict `data-*` styling contract that supports React, Vue, Svelte, and static HTML wrappers without behavioral drift. |
| **Product Frontend Engineers** | Drop-in accessible Switch, Toggle Button, and Toggle Group primitives with TypeScript inference, controlled/uncontrolled ergonomics, and reliable HTML `<form>` integration. |
| **AI Coding Agents** | Unambiguous prop contracts, explicit error codes, deterministic state machines, and automated compliance gates (`check:engine-usage`, `check:dom-private`, `check:isolation`, `check:file-names`). |

### 4.2 Primary Use Cases

1. **Settings, Modes & Visibility Switches (`Switch`):**
   - Instant binary settings (e.g., Dark Mode, Notifications Enabled, Show Gridlines, Auto-Save) where toggling takes effect immediately without a "Save" button.
   - Read-only permission/policy previews (`readOnly`) that remain keyboard-focusable for inspection while preventing state changes.
   - Consent or required boolean flags inside standard HTML `<form>` elements supporting `FormData` submission, native constraint validation (`required`), and `form.reset()`.
2. **Toolbar Actions & Persistent State Buttons (`ToggleButton`):**
   - Rich-text / canvas formatting actions (Bold, Italic, Pin, Mute, Bookmark, Live Preview) where the button remains visually and semantically active (`aria-pressed="true"`) until pressed again.
   - Distinct micro-interaction styling for hovered, actively pressed, focused (`data-focus-visible`), and disabled states.
3. **View Switchers, Filters & Formatting Groups (`ToggleGroup`):**
   - **Single selection (forced active choice):** View switchers (List / Grid / Board) or alignment controls (Left / Center / Right) where one option must remain active (`deselectable: false`).
   - **Single selection (optional deselection):** Sort or single-facet quick filters where clicking the active item clears the selection back to `null` (`deselectable: true`).
   - **Multiple selection:** Formatting toolbars (Bold + Italic + Underline) or multi-tag filter bars where zero, one, or multiple items may stay active simultaneously.

---

## 5. Scope & Core Functional Requirements

### 5.1 Switch (`Switch`, `SwitchThumb`)

| ID | Requirement | Priority |
| --- | --- | --- |
| `BR-SW-01` | Support both **controlled** (`checked` + `onCheckedChange`) and **uncontrolled** (`defaultChecked`, defaulting to `false`) state modes, warning in dev mode if a component switches between modes mid-lifecycle. | P0 |
| `BR-SW-02` | Expose `role="switch"` and `aria-checked="true" \| "false"` on a native `<button type="button">` element (never submitting an enclosing `<form>` on `Enter` or `Space`). | P0 |
| `BR-SW-03` | Support `disabled` (non-interactive, excluded from tab order, excluded from `FormData`, sets `disabled` and `data-disabled`) and `readOnly` (remains keyboard-focusable in tab order, sets `aria-readonly="true"` and `data-readonly`, ignores user toggles, and **still participates in `FormData`**). | P0 |
| `BR-SW-04` | Support `required` and `invalid` states (`aria-required`, `aria-invalid`, `data-required`, `data-invalid`), clearing internal validation errors when the user switches to a valid state while preserving externally controlled `invalid` props. | P0 |
| `BR-SW-05` | Support full keyboard interaction: `Tab` / `Shift+Tab` focus traversal, `Space` and `Enter` toggling (once per press; ignoring `event.repeat` and IME composition), and `<label>` association clicks. | P0 |
| `BR-SW-06` | Provide full HTML `<form>` integration when `name`, `required`, or `form` is supplied via a visually hidden native `<input type="checkbox">` synchronized with `checked`, `value` (default `"on"`), `disabled`, `required`, and `form`, plus automatic restoration to `defaultChecked` on ancestor `form.reset()`. | P0 |
| `BR-SW-07` | Support optional polite screen-reader status announcements on toggle via `@zealakit/ui-engine` `announce()` without creating per-component live regions. | P1 |
| `BR-SW-08` | Expose transient interaction attributes (`data-hovered`, `data-pressed`, `data-focus-visible`) and persistent state attributes (`data-state="checked" \| "unchecked"`, `data-checked` or equivalent documented contract) consistently across adapters. | P0 |

### 5.2 Toggle Button (`ToggleButton`)

| ID | Requirement | Priority |
| --- | --- | --- |
| `BR-TB-01` | Support both **controlled** (`pressed` + `onPressedChange`) and **uncontrolled** (`defaultPressed`, defaulting to `false`) binary active state. | P0 |
| `BR-TB-02` | Render a native `<button type="button">` with `aria-pressed="true" \| "false"` and `data-state="on" \| "off"`, retaining active state until clicked/activated again or changed programmatically. | P0 |
| `BR-TB-03` | Clearly separate persistent selection (`data-state="on" \| "off"`) from transient interaction states: `data-hovered` (non-touch pointers only, cleared on `pointerleave`/`disabled`), `data-pressed` (active pointer/key hold only, cleared on release/cancel/blur), `data-focus-visible` (keyboard modality via `@zealakit/ui-engine`), and `data-disabled`. | P0 |
| `BR-TB-04` | Support `disabled` state (`disabled`, `data-disabled`), blocking pointer and keyboard activation and resetting transient hover/press flags immediately upon becoming disabled. | P0 |
| `BR-TB-05` | Support predictable keyboard activation (`Tab` focus, `Space` and `Enter` single toggle per press, IME composition guard, `event.defaultPrevented` respect). | P0 |
| `BR-TB-06` | Support optional screen-reader announcement callback/option via `@zealakit/ui-engine` `announce()`. | P1 |

### 5.3 Toggle Group (`ToggleGroup`, `ToggleGroupItem`)

| ID | Requirement | Priority |
| --- | --- | --- |
| `BR-TG-01` | Provide a shared selection model over grouped `ToggleGroupItem` buttons with two discriminated modes: `type="single"` (`string \| null`) and `type="multiple"` (`string[]`). | P0 |
| `BR-TG-02` | In `single` mode, support both **optional deselection** (`deselectable: true`, default—pressing the active item sets value to `null`) and **forced active choice** (`deselectable: false`—pressing the already-active item keeps it selected; pressing another moves selection to it). | P0 |
| `BR-TG-03` | In `multiple` mode, pressing an inactive item appends its value; pressing an active item removes its value while preserving the relative order of remaining selected values. | P0 |
| `BR-TG-04` | Support `orientation="horizontal"` (default) and `orientation="vertical"`, exposing `data-orientation` on the group and items and binding arrow keys accordingly (`ArrowLeft`/`ArrowRight` for horizontal with RTL `dir` support, `ArrowUp`/`ArrowDown` for vertical). | P0 |
| `BR-TG-05` | Implement roving `tabindex` keyboard navigation backed by `@zealakit/ui-engine/keyboard` (`createRovingFocus`), ensuring: single `Tab` stop for the group, arrow keys move focus (not selection), disabled items are skipped, `Home`/`End` jump to first/last enabled item, and wrapping at ends is configurable via `wrap` (default `true`). | P0 |
| `BR-TG-06` | Support both group-level `disabled` (disables all items and blocks group changes) and item-level `disabled` (blocks that item and excludes it from roving navigation). | P0 |
| `BR-TG-07` | Expose `role="group"` on `ToggleGroup` and item semantics (`aria-pressed` + `data-state="on" \| "off"`, or explicit APG alignment as specified in `spec.md`) on `ToggleGroupItem`. | P0 |
| `BR-TG-08` | Maintain DOM visual order for navigation even when items mount, unmount, reorder, or dynamically toggle `disabled` state. | P0 |

### 5.4 Headless Architecture & Cross-Framework Parity

| ID | Requirement | Priority |
| --- | --- | --- |
| `BR-ARC-01` | `@zealakit/toggle` (`packages/core`) contains all state machines, value reducers, option validators, and prop getters with zero framework imports and a DOM-free core entry (`tsconfig.pure.json` clean). | P0 |
| `BR-ARC-02` | Each framework adapter (`vanilla`, `react`, `vue`, `svelte`) exposes idiomatic primitives (hooks/components/composables/runes/declarative DOM binder) backed by `@zealakit/toggle`. | P0 |
| `BR-ARC-03` | Every adapter implements identical `data-*` attribute contracts, ARIA attributes, keyboard navigation, and edge-case behaviors verified by a shared matrix (`tests/step-1b/`). | P0 |
| `BR-ARC-04` | Zero visual CSS files, theme tokens, or icon assets are shipped. Only the structural `visuallyHiddenStyle` object is permitted for the hidden `<input type="checkbox">` form proxy. | P0 |

---

## 6. Non-Functional Requirements

| Category | Benchmark / Constraint |
| --- | --- |
| **Accessibility** | Compliant with WAI-ARIA 1.2 & WAI-ARIA APG Switch, Button (toggle), and Toolbar/Group patterns; **0 violations** in automated `axe-core` tests across all components and states. |
| **SSR & Hydration** | Zero access to `window`, `document`, `navigator`, or `matchMedia` during module evaluation or initial component render; deterministic SSR HTML markup with zero hydration mismatch warnings across React 18/19, Vue 3, Svelte 5, and Next.js. |
| **Bundle Size** | Respect `size-baseline.json` regression checks (`X31`): target `<= 3.5 KB` gzipped for `@zealakit/toggle` and `<= 4.0 KB` gzipped per adapter entry. |
| **Runtime Dependencies** | `dependencies: {}` across all 5 packages; `@zealakit/ui-engine` (`^1.0.0-beta.3`) and framework runtimes declared strictly in `peerDependencies`. |
| **Security & Static Safety** | Pass `check:html-sinks` (zero `innerHTML`, `dangerouslySetInnerHTML`, `v-html`, `{@html`, `setAttribute("style")`, `eval`), `check:engine-usage`, `check:dom-private`, `check:isolation`, `check:file-names`. |
| **Browser & Runtime Support** | Node `>=20` for SSR/tests; evergreen Chromium, Firefox, and Safari (desktop & mobile touch) for DOM/pointer/keyboard behavior. |

---

## 7. In-Scope vs. Out-of-Scope Boundaries

| Area | In Scope (v1) | Out of Scope (v1 / Non-Goals) |
| --- | --- | --- |
| **Components** | `Switch` (+ `SwitchThumb`), `ToggleButton`, `ToggleGroup` (+ `ToggleGroupItem`). | Classic `Checkbox` (with `indeterminate` tri-state), `RadioGroup` (`role="radiogroup"` where arrow keys auto-select), `Tabs`, `SegmentedControl` animated indicator/glider CSS. |
| **Styling & UI** | Unstyled semantic DOM primitives, `data-slot` / `data-state` / boolean `data-*` attributes. | Built-in themes, CSS files, Tailwind presets, SVG icons, or transition stylesheets. |
| **Form Support** | `Switch` native `<form>` submission (`FormData`), `required` validation, `readOnly`, and `form.reset()`. | First-party form-library adapter wrappers (React Hook Form, Zod, VeeValidate); `ToggleGroup` hidden `<input>` form participation (deferred to v1.1 if demanded). |
| **Navigation & Layout** | 1D `horizontal` / `vertical` roving focus for `ToggleGroup` via `@zealakit/ui-engine/keyboard`, RTL `dir`, `wrap`, disabled skipping. | 2D grid/matrix arrow navigation, virtualized `ToggleGroup` collections (`count` + `getItemAt` index mode), drag-to-reorder toggle items. |
| **Frameworks** | Core (`@zealakit/toggle`), Vanilla, React (18/19), Vue (3.5+), Svelte (5.20+). | Angular, SolidJS, Qwik, or Web Components adapters. |

---

## 8. Release Strategy & Phasing

| Phase | Deliverables | Exit Gate |
| --- | --- | --- |
| **Phase 1: Core & Vanilla Foundation** | Scaffold 5-package monorepo; implement `@zealakit/toggle` (`switch`, `toggle-button`, `toggle-group`, `attributes`, `store`, `contract`, private `dom/`) and `@zealakit/toggle-vanilla`; establish repo compliance scripts (`check:*`). | `pnpm build`, `pnpm typecheck`, `tsconfig.pure.json`, core + vanilla unit/DOM tests, and all `check:*` scripts pass. |
| **Phase 2: Framework Adapters & Parity** | Implement `@zealakit/toggle-react`, `@zealakit/toggle-vue` (TS `defineComponent` + `h()`), and `@zealakit/toggle-svelte` (Svelte 5 runes); author shared `tests/step-1b/` APG, hydration, and nesting matrices plus `axe-core` suites. | 100% APG matrix rows `covered`, 0 `axe-core` violations, hydration & nesting tests pass across all 4 adapters. |
| **Phase 3: Examples, Docs & Beta Release** | Add runnable `examples/{react,vue,svelte,vanilla,nextjs}`; author root + per-package EN/VI/CN READMEs and consumer `skills/`; record `size-baseline.json`; run pack/publish dry-run. | `pnpm check`, `pnpm readme:check`, `pnpm release:check`, and example builds pass; publish `v1.0.0-beta.1` to npm. |

---

## 9. Success Criteria & Acceptance Benchmarks

1. **Full Compliance Gate Pass (`pnpm check`):** Build, TypeScript typechecks (`tsconfig.json`, `tests/tsconfig.json`, `tsconfig.pure.json`), unit & DOM tests across all 5 packages, `oxlint`, `oxfmt --check`, `check:engine-usage`, `check:dom-private`, `check:html-sinks`, `check:internal-leak`, `check:file-names`, `check:isolation`, and `check:size-regression` all exit `0`.
2. **Documentation & Packaging Gate Pass (`pnpm readme:check` & `pnpm release:check`):** EN/VI/CN README parity verified; tarballs pack cleanly via `pnpm pack:packages` with zero leaked `src/dom/` paths (`NQ6`) and zero workspace protocol leaks (`NS2`).
3. **Behavioral & Accessibility Parity:**
   - 100% of `tests/step-1b/apg-matrix.json` rows have status `"covered"` with mapped tests in Vanilla, React, Vue, and Svelte.
   - 100% of `Switch` form submission, `required` constraint validation, `readOnly` preservation, and `form.reset()` scenarios pass in `happy-dom` and browser E2E.
   - Zero `axe-core` accessibility violations across every default, active, disabled, read-only, invalid, and grouped state.
4. **Zero-Dependency & Isolation Proof:** All 5 published manifests declare `"dependencies": {}` and pass `check:isolation` (`X36`).

---

## 10. Assumptions, Open Questions & Grounded Ecosystem References

### 10.1 Inspected Ecosystem References

- [`ui-engine/package.json`](../../../../ui-engine/package.json), [`ui-engine/src/index.ts`](../../../../ui-engine/src/index.ts), [`ui-engine/src/keyboard/roving-focus.ts`](../../../../ui-engine/src/keyboard/roving-focus.ts), [`ui-engine/src/announcer/announce.ts`](../../../../ui-engine/src/announcer/announce.ts), [`ui-engine/src/pointer/is-primary-pointer.ts`](../../../../ui-engine/src/pointer/is-primary-pointer.ts), [`ui-engine/specs/brd.md`](../../../../ui-engine/docs/specs/brd/brd.en-US.md), [`ui-engine/specs/ui-engine-spec.md`](../../../../ui-engine/docs/specs/ui-engine-spec/ui-engine-spec.en-US.md)
- [`disclosure/package.json`](../../../../disclosure/package.json), [`disclosure/.agents/AGENTS.md`](../../../../disclosure/.agents/AGENTS.md), [`disclosure/packages/core/package.json`](../../../../disclosure/packages/core/package.json), [`disclosure/packages/core/src/accordion-value.ts`](../../../../disclosure/packages/core/src/accordion-value.ts), [`disclosure/packages/react/src/accordion.tsx`](../../../../disclosure/packages/react/src/accordion.tsx), [`disclosure/packages/vue/src/accordion.ts`](../../../../disclosure/packages/vue/src/accordion.ts), [`disclosure/packages/svelte/src/accordion.svelte`](../../../../disclosure/packages/svelte/src/accordion.svelte), [`disclosure/packages/vanilla/src/create-disclosure.ts`](../../../../disclosure/packages/vanilla/src/create-disclosure.ts), [`disclosure/scripts/check-engine-usage.mjs`](../../../../disclosure/scripts/check-engine-usage.mjs), [`disclosure/scripts/check-dom-private.mjs`](../../../../disclosure/scripts/check-dom-private.mjs), [`disclosure/scripts/check-file-names.mjs`](../../../../disclosure/scripts/check-file-names.mjs), [`disclosure/scripts/check-isolation.mjs`](../../../../disclosure/scripts/check-isolation.mjs), [`disclosure/size-baseline.json`](../../../../disclosure/size-baseline.json)
- [`notice/packages/core/package.json`](../../../../notice/packages/core/package.json), [`notice/packages/core/src/attributes/names.ts`](../../../../notice/packages/core/src/attributes/names.ts)
- [`omniselect/packages/core/src/store/controllable.ts`](../../../../omniselect/packages/core/src/store/controllable.ts), [`omniselect/packages/core/src/store/store.ts`](../../../../omniselect/packages/core/src/store/store.ts), [`omniselect/packages/core/src/form.ts`](../../../../omniselect/packages/core/src/form.ts), [`omniselect/packages/react/src/select/root.tsx`](../../../../omniselect/packages/react/src/select/root.tsx)
- [`pattern-input/packages/core/package.json`](../../../../pattern-input/packages/core/package.json), [`pattern-input/packages/core/src/contract.ts`](../../../../pattern-input/packages/core/src/contract.ts), [`pattern-input/packages/core/src/otp/prop-getters.ts`](../../../../pattern-input/packages/core/src/otp/prop-getters.ts), [`pattern-input/packages/core/tsconfig.pure.json`](../../../../pattern-input/packages/core/tsconfig.pure.json)

### 10.2 Open Questions & Explicit Assumptions

1. **Core Package Publication Model (Published Peer vs. Vendored Private Core):**
   - *Observed variation:* `disclosure/packages/core/package.json`, `notice/packages/core/package.json`, `overlay/packages/core/package.json`, and `pattern-input/packages/core/package.json` are all `"private": false` and declared in adapters' `peerDependencies` (`"workspace:^"`), whereas `disclosure/.agents/AGENTS.md` (and `datagrid/docs/brd.md`) mention vendoring private core into `dist/vendor/core`.
   - *Assumption in this BRD:* `@zealakit/toggle` is `"private": false` and listed in adapter `peerDependencies` (matching `pattern-input`, `notice`, `overlay`, and `disclosure`'s actual `package.json` manifests). Confirm before Phase 3 packaging whether `scripts/pack-packages.mjs` should keep core published or vendor it.
2. **Attribute Naming (`data-slot` vs. `data-part`, Boolean Attribute Values):**
   - *Observed variation:* `disclosure` and `treeview` use `data-slot="..."` and `""` (empty string) for boolean attributes (`data-disabled=""`), while `omniselect` and `notice` use `data-part` / `data-notice-part` and `treeview` uses `"true"` on `data-focus-visible`.
   - *Assumption in this BRD:* Standardize on `data-slot` (`switch`, `switch-thumb`, `toggle`, `toggle-group`, `toggle-group-item`) and empty string `""` (`boolAttr(v) => v ? "" : undefined`) matching `disclosure` and `notice/packages/core/src/attributes/names.ts`.
3. **ToggleGroup Single-Mode Deselection Option Name:**
   - *Observed ambiguity:* `disclosure` names the single-mode toggle-off flag `collapsible?: boolean` (specific to Accordions). For `ToggleGroup`, `deselectable?: boolean` (or `allowEmpty?: boolean`) is clearer for non-accordion buttons. `spec.md` adopts `deselectable?: boolean` (default `true`); confirm final prop name before v1.0.
4. **ToggleGroup Form Participation:**
   - *Assumption:* `Switch` includes full hidden-input `<form>` submission, validation, and reset in v1. `ToggleGroup` form submission (via hidden `<input>`s when `name` is provided) is deferred to v1.1 unless prioritized into Phase 2.
