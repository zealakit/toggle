# Technical & Behavioral Specification — `@zealakit/toggle`

This specification defines the architecture, dependency contracts, state machines, prop/event APIs, accessibility rules, `data-*` styling contracts, edge cases, and verification plan for the Zealakit `toggle` monorepo (`@zealakit/toggle` and its Vanilla, React, Vue, and Svelte adapters).

Every directory convention, TypeScript rule, attribute format, and `@zealakit/ui-engine` integration is grounded in existing sibling packages in the workspace.

---

## 1. Repository & Directory Structure

### 1.1 Monorepo Layout

Mirrors the 5-package layout used across `disclosure`, `notice`, `overlay`, `omniselect`, `pattern-input`, and `treeview`:

```text
toggle/
├── .agents/
│   ├── AGENTS.md                  # Single source of truth for AI/contributor rules
│   ├── rules/
│   └── skills/
│       ├── toggle/SKILL.md
│       └── readme-system/SKILL.md
├── AGENTS.md -> .agents/AGENTS.md
├── CLAUDE.md -> .agents/AGENTS.md
├── .cursor -> .agents
├── .oxfmtrc.json                  # Oxfmt formatting rules
├── .oxlintrc.json                 # Oxlint rules (incl. jsx-a11y, typescript/consistent-type-definitions: type)
├── LICENSE                        # MIT
├── README.md                      # EN root README (plus README_VI.md, README_CN.md)
├── docs/
│   ├── brd.md                     # Business Requirements Document
│   └── spec.md                    # This Technical & Behavioral Specification
├── package.json                   # Root workspace scripts (build, typecheck, test, check, readme:check)
├── pnpm-workspace.yaml            # packages/*, examples/*
├── size-baseline.json             # Gzip byte budgets per published entry (X31)
├── tsconfig.base.json             # ES2022, NodeNext, strict, verbatimModuleSyntax
├── scripts/
│   ├── check-dom-private.mjs      # G4: blocks packages/core/src/dom from exports/files
│   ├── check-engine-usage.mjs     # G1: enforces peer-only @zealakit/ui-engine & bans NS3 sinks
│   ├── check-file-names.mjs       # G8 / X30: enforces kebab-case file & folder names
│   ├── check-html-sinks.mjs       # NS3: bans innerHTML/dangerouslySetInnerHTML/v-html/{@html
│   ├── check-internal-leak.mjs    # Prevents private helpers from leaking into public dist/
│   ├── check-isolation.mjs        # X36: blocks references to any sibling @zealakit/<component>
│   ├── check-local-engine.mjs     # Blocks link:/file: engine paths prior to publish
│   ├── check-readmes.mjs          # Enforces EN/VI/CN parity & H1 package names
│   ├── check-size-regression.mjs  # X31: checks dist gzip sizes against size-baseline.json
│   ├── npm-publish.ts
│   └── pack-packages.mjs
├── tests/
│   └── step-1b/
│       ├── apg-matrix.json        # Shared WAI-ARIA APG coverage matrix across all 4 adapters
│       ├── hydration-matrix.json  # SSR/CSR hydration parity matrix
│       ├── nesting-matrix.json    # Nested ToggleGroup / form isolation matrix
│       ├── hydration.test.ts
│       └── matrices.test.ts
├── examples/
│   ├── vanilla/
│   ├── react/
│   ├── vue/
│   ├── svelte/
│   └── nextjs/
├── skills/                        # Consumer-facing integration skills
├── monitor/                       # Local dependency monitor UI
└── packages/
    ├── core/                      # @zealakit/toggle (framework-free kernel)
    ├── vanilla/                   # @zealakit/toggle-vanilla
    ├── react/                     # @zealakit/toggle-react
    ├── vue/                       # @zealakit/toggle-vue
    └── svelte/                    # @zealakit/toggle-svelte
```

### 1.2 Package Internal File Layouts

All filenames and folders strictly follow `kebab-case` (`X30`), except `.svelte` component files where the filename matches the exported component (`PascalCase.svelte` or `kebab-case.svelte`; `disclosure/packages/svelte/src/` uses `kebab-case.svelte` such as `accordion-item.svelte`, which also satisfies `KEBAB` without exemption).

#### `packages/core/` (`@zealakit/toggle`)
```text
packages/core/
├── package.json
├── tsconfig.json
├── tsconfig.pure.json             # Verified DOM-free check: lib: ["ES2022"], excludes src/dom, src/attach
├── README.md / README_VI.md / README_CN.md
├── LICENSE
├── src/
│   ├── index.ts                   # Public framework-free entry (pure reducers, controllers, prop getters, types)
│   ├── contract.ts                # CONTRACT_VERSION, REACT_PROP_NAMES, toReactProps (pattern-input pattern)
│   ├── attributes/
│   │   ├── index.ts
│   │   └── names.ts               # TOGGLE_SLOTS, ATTR_*, boolAttr() (notice/attributes pattern)
│   ├── shared/
│   │   ├── index.ts
│   │   ├── dev-warn.ts            # Dev-only warning helper (NODE_ENV !== "production")
│   │   ├── errors.ts              # ToggleOptionsError
│   │   └── form.ts                # visuallyHiddenStyle & hidden checkbox helpers (omniselect/form.ts pattern)
│   ├── store/
│   │   ├── index.ts
│   │   ├── store.ts               # Minimal observable Store<S> with batch() (omniselect/store/store.ts pattern)
│   │   └── controllable.ts        # createControllable<T>() (omniselect/store/controllable.ts pattern)
│   ├── switch/
│   │   ├── index.ts
│   │   ├── options.ts             # SwitchOptions, ResolvedSwitchOptions, resolveSwitchOptions()
│   │   ├── state.ts               # SwitchState, createSwitchState()
│   │   ├── reducer.ts             # SwitchEvent, switchReducer()
│   │   ├── prop-getters.ts        # getSwitchProps(), getSwitchThumbProps(), getSwitchInputProps()
│   │   └── controller.ts          # createSwitchController()
│   ├── toggle-button/
│   │   ├── index.ts
│   │   ├── options.ts             # ToggleButtonOptions, ResolvedToggleButtonOptions, resolveToggleButtonOptions()
│   │   ├── state.ts               # ToggleButtonState, createToggleButtonState()
│   │   ├── reducer.ts             # ToggleButtonEvent, toggleButtonReducer()
│   │   ├── prop-getters.ts        # getToggleButtonProps()
│   │   └── controller.ts          # createToggleButtonController()
│   ├── toggle-group/
│   │   ├── index.ts
│   │   ├── value.ts               # Pure value helpers: isToggleSelected, nextSingleToggleValue, nextMultipleToggleValue
│   │   ├── options.ts             # ToggleGroupOptions (discriminated single|multiple), resolveToggleGroupOptions()
│   │   ├── state.ts               # ToggleGroupState, ToggleGroupItemState, createToggleGroupState()
│   │   ├── reducer.ts             # ToggleGroupEvent, toggleGroupReducer()
│   │   ├── prop-getters.ts        # getToggleGroupProps(), getToggleGroupItemProps()
│   │   └── controller.ts          # createToggleGroupController()
│   ├── dom/                       # PRIVATE — never in package.json exports or files (G4 check:dom-private)
│   │   ├── attach-switch.ts       # Modality/pointer/keyboard/form-reset DOM wiring
│   │   ├── attach-toggle-button.ts
│   │   ├── attach-toggle-group.ts # Wraps @zealakit/ui-engine/keyboard createRovingFocus + nested group guard
│   │   ├── dom-order.ts           # compareDomOrder() using Node.compareDocumentPosition
│   │   └── form-reset.ts          # Ancestor <form> reset listener with queueMicrotask()
│   └── attach/                    # Optional subpath `@zealakit/toggle/attach` for DOM adapters (pattern-input pattern)
│       └── index.ts
└── tests/
    ├── setup.ts                   # happy-dom bootstrap
    ├── tsconfig.json
    ├── switch.test.ts
    ├── toggle-button.test.ts
    ├── toggle-group.test.ts
    └── dom/
        ├── attach-switch.test.ts
        ├── attach-toggle-button.test.ts
        └── attach-toggle-group.test.ts
```

#### `packages/vanilla/` (`@zealakit/toggle-vanilla`)
```text
packages/vanilla/src/
├── index.ts                       # Exports createToggle, initSwitch, initToggleButton, initToggleGroup + types
├── create-toggle.ts               # Declarative scanner ([data-toggle-switch], [data-toggle-button], [data-toggle-group])
├── switch.ts                      # Imperative & declarative Switch instance
├── toggle-button.ts               # Imperative & declarative ToggleButton instance
├── toggle-group.ts                # Imperative & declarative ToggleGroup instance
└── dom.ts                         # DOM query/sync utilities (createId from @zealakit/ui-engine)
```

#### `packages/react/` (`@zealakit/toggle-react`)
```text
packages/react/src/
├── index.ts
├── utils/
│   ├── merge-props.ts
│   └── without-undefined.ts
├── hooks/
│   ├── use-switch.ts
│   ├── use-toggle-button.ts
│   └── use-toggle-group.ts
├── switch.tsx                     # Switch & SwitchThumb (compound Switch.Thumb)
├── switch-types.ts
├── toggle-button.tsx              # ToggleButton
├── toggle-button-types.ts
├── toggle-group.tsx               # ToggleGroup & ToggleGroupItem (compound ToggleGroup.Item)
├── toggle-group-context.ts
└── toggle-group-types.ts
```

#### `packages/vue/` (`@zealakit/toggle-vue`)
Mirrors `disclosure/packages/vue/src/`: **strictly TypeScript files (`defineComponent` + `h()`), zero `.vue` SFCs**.
```text
packages/vue/src/
├── index.ts
├── switch.ts
├── switch-thumb.ts
├── switch-types.ts
├── toggle-button.ts
├── toggle-button-types.ts
├── toggle-group.ts
├── toggle-group-item.ts
├── toggle-group-context.ts
└── toggle-group-types.ts
```

#### `packages/svelte/` (`@zealakit/toggle-svelte`)
Mirrors `disclosure/packages/svelte/src/`: Svelte 5 runes (`$props`, `$bindable`, `$state`, `$derived`) compiled via `svelte-package -i src -o dist`.
```text
packages/svelte/src/
├── index.ts
├── switch.svelte
├── switch-thumb.svelte
├── switch-context.ts
├── switch-types.ts
├── toggle-button.svelte
├── toggle-button-types.ts
├── toggle-group.svelte
├── toggle-group-item.svelte
├── toggle-group-context.ts
└── toggle-group-types.ts
```

---

## 2. Dependency & `@zealakit/ui-engine` Peer Contract

### 2.1 Package Manifest Matrix

| Package | `"private"` | `"dependencies"` | `"peerDependencies"` | `"sideEffects"` |
| --- | --- | --- | --- | --- |
| `@zealakit/toggle` | `false` | `{}` | `@zealakit/ui-engine`: `^1.0.0-beta.3` | `false` |
| `@zealakit/toggle-vanilla` | `false` | `{}` | `@zealakit/toggle`: `workspace:^`, `@zealakit/ui-engine`: `^1.0.0-beta.3` | `false` |
| `@zealakit/toggle-react` | `false` | `{}` | `@zealakit/toggle`: `workspace:^`, `@zealakit/ui-engine`: `^1.0.0-beta.3`, `react`: `^18.0.0 \|\| ^19.0.0`, `react-dom`: `^18.0.0 \|\| ^19.0.0` | `false` |
| `@zealakit/toggle-vue` | `false` | `{}` | `@zealakit/toggle`: `workspace:^`, `@zealakit/ui-engine`: `^1.0.0-beta.3`, `vue`: `^3.5.0` | `false` |
| `@zealakit/toggle-svelte` | `false` | `{}` | `@zealakit/toggle`: `workspace:^`, `@zealakit/ui-engine`: `^1.0.0-beta.3`, `svelte`: `^5.20.0` | `["**/*.svelte"]` |

All packages set `"type": "module"`, `"engines": { "node": ">=20" }`, `"publishConfig": { "access": "public" }`, and declare `@zealakit/ui-engine` (`^1.0.0-beta.3`) and `happy-dom` (`^21.0.4`) in `devDependencies` for build and testing.

### 2.2 `@zealakit/ui-engine` Public Import Surface

`toggle` imports **only** from public entry points of `@zealakit/ui-engine` (verified against `ui-engine/package.json` and `ui-engine/src/`). `@zealakit/ui-engine/internal` is **not** used, allowing the peer range to remain `^1.0.0-beta.3` (`X23`).

| Entry Point | Imported Symbols | Used By | Purpose |
| --- | --- | --- | --- |
| `@zealakit/ui-engine` | `createId` | Vanilla adapter / imperative DOM binders | Generates page-unique IDs (`"zealakit-toggle-<n>"`) when no framework `useId()` or consumer `id` is present |
| `@zealakit/ui-engine` | `announce`, `type Politeness` | `Switch`, `ToggleButton`, `ToggleGroup` | Sends optional polite screen-reader status announcements through the single page-wide live region (`D10`) |
| `@zealakit/ui-engine` | `focusElement` | `Switch` (`onInvalid` validation) | Moves DOM focus safely to the switch button when hidden `<input>` fails native constraint validation |
| `@zealakit/ui-engine` | `getModality`, `subscribeModality`, `type Modality`, `type Cleanup` | `dom/attach-*.ts` | Tracks `"keyboard"` vs. `"pointer"` modality to drive `data-focus-visible` consistently across all Zealakit packages |
| `@zealakit/ui-engine/keyboard` | `createRovingFocus`, `type RovingFocusHandle`, `type RovingFocusOptions`, `type RovingOrientation`, `type RovingDirection` | `dom/attach-toggle-group.ts` | Owns arrow-key navigation, RTL `dir` reversal, `Home`/`End`, optional `wrap`, disabled-item skipping, and single `tabindex="0"` roving tab stop |
| `@zealakit/ui-engine/keyboard` | `isImeComposing` | `dom/attach-*.ts`, adapters | Prevents `Enter`/`Space`/arrow handling while an IME composition session is active |
| `@zealakit/ui-engine/pointer` | `isPrimaryPointer` | `dom/attach-*.ts`, adapters | Filters out non-primary mouse buttons (`event.button !== 0`) and secondary pointers on `pointerdown` |

### 2.3 Architectural & Styling Decoupling Boundaries

1. **Zero Visual Styles (`BR-ARC-04`):** Neither `@zealakit/toggle` nor any adapter ships `.css` files, theme variables, icon SVGs, or layout classes. All visual presentation is driven externally via `data-slot`, `data-state`, `data-orientation`, and boolean `data-*` attributes.
2. **Single Permitted Inline Style:** `visuallyHiddenStyle` (defined in `packages/core/src/shared/form.ts`, mirroring `omniselect/packages/core/src/form.ts`) is applied exclusively to the hidden `<input type="checkbox">` inside `Switch` when form participation is active so browser constraint-validation tooltips and `FormData` work without occupying layout space.
3. **Zero Banned Sinks (`NS3`) & Private DOM Isolation (`NQ6`):**
   - `packages/core/src/index.ts` must compile under `tsconfig.pure.json` (`"lib": ["ES2022"]`, excluding `src/dom` and `src/attach`).
   - `packages/core/package.json` `"exports"` exposes `.` and `./attach` (and `./package.json`); `src/dom/` is never exported or listed in `files`.
   - Adapters never create custom `aria-live` regions (`NQ2`) or `Symbol.for("@zealakit/...")` registries (`NQ2`).

---

## 3. Component Specification: `Switch`

### 3.1 Anatomy & DOM Elements

- **`Switch` (`data-slot="switch"`):** Native `<button type="button" role="switch">`.
- **`SwitchThumb` (`data-slot="switch-thumb"`):** Optional decorative child `<span aria-hidden="true">` mirroring the parent switch's `data-state`, `data-disabled`, `data-readonly`, `data-hovered`, `data-pressed`, and `data-checked`.
- **Hidden Form Input (`data-slot="switch-input"`):** Visually hidden `<input type="checkbox" tabIndex={-1} aria-hidden="true" style={visuallyHiddenStyle}>` rendered **only** when `name !== undefined || required === true || form !== undefined`.

### 3.2 State Machine

`SwitchState` separates **persistent value state** (`checked`), **validation state** (`invalid`, `invalidProp`), and **transient interaction flags** (`hovered`, `pressed`, `focused`, `focusVisible`):

```ts
export type SwitchState = {
  readonly checked: boolean;
  readonly hovered: boolean;
  readonly pressed: boolean;
  readonly focused: boolean;
  readonly focusVisible: boolean;
  /** Internal validation flag set by hidden input `invalid` event; cleared when toggled valid. */
  readonly invalid: boolean;
  /** External `invalid` prop from consumer/form library; never cleared internally. */
  readonly invalidProp: boolean;
};
```

```mermaid
stateDiagram-v2
    [*] --> Unchecked : "defaultChecked = false"
    [*] --> Checked : "defaultChecked = true"

    Unchecked --> Checked : "TOGGLE / CHECK [not disabled and not readOnly]"
    Checked --> Unchecked : "TOGGLE / UNCHECK [not disabled and not readOnly]"

    Unchecked --> Unchecked : "TOGGLE [disabled or readOnly (no-op)]"
    Checked --> Checked : "TOGGLE [disabled or readOnly (no-op)]"

    Checked --> Unchecked : "RESET [defaultChecked = false]"
    Unchecked --> Checked : "RESET [defaultChecked = true]"
```

**Transient Interaction State Rules:**
- `POINTER_ENTER` (`pointerType !== "touch"` and `!disabled`): sets `hovered = true`. Touch pointers never set `hovered = true` (prevents sticky mobile hover).
- `POINTER_LEAVE` / `BECOME_DISABLED`: sets `hovered = false`, `pressed = false`.
- `POINTER_DOWN` (`isPrimaryPointer` and `!disabled` and `!readOnly`): sets `pressed = true`.
- `POINTER_UP` / `POINTER_CANCEL` / `BLUR`: sets `pressed = false`.
- `KEY_DOWN` (`Space` when `!disabled && !readOnly && !repeat && !isImeComposing`): sets `pressed = true`.
- `KEY_UP` (`Space`): sets `pressed = false` and dispatches `TOGGLE` (unless cancelled or `disabled`/`readOnly`).
- `FOCUS`: sets `focused = true`, `focusVisible = (getModality() === "keyboard")`.
- `BLUR`: sets `focused = false`, `focusVisible = false`, `pressed = false`.

### 3.3 Options, Props & Callbacks

```ts
export type SwitchOptions = {
  /** Controlled checked state. `undefined` selects uncontrolled mode. */
  checked?: boolean | undefined;
  /** Initial checked state in uncontrolled mode. Defaults to `false`. */
  defaultChecked?: boolean;
  /** Called when the user or form reset requests a checked-state change. */
  onCheckedChange?: (checked: boolean) => void;
  /** Disables interaction, removes from tab order, and excludes from FormData. */
  disabled?: boolean;
  /** Blocks user changes while keeping focusability and FormData submission. */
  readOnly?: boolean;
  /** Marks the switch required for native HTML constraint validation. */
  required?: boolean;
  /** Externally controlled invalid state. */
  invalid?: boolean;
  /** Form field name for the hidden checkbox. */
  name?: string;
  /** Submitted FormData value when checked. Defaults to `"on"`. */
  value?: string;
  /** Associates the hidden checkbox with an external `<form id>`. */
  form?: string;
  /** Optional explicit element id (used for `<label for>` pairing). */
  id?: string;
  /** Optional announcement on toggle via `@zealakit/ui-engine` `announce()`. */
  announce?: boolean | string | ((checked: boolean) => string);
  /** Politeness level when `announce` is active. Defaults to `"polite"`. */
  announcePoliteness?: Politeness;
};
```

### 3.4 Keyboard & Pointer Interaction Rules

| Input | Condition | Behavior |
| --- | --- | --- |
| `Tab` / `Shift+Tab` | `!disabled` | Focuses/blurs the `<button role="switch">`. **`readOnly` switches remain tabbable** (`aria-readonly="true"`). |
| `Space` (`keydown`) | `!disabled && !readOnly && !event.repeat && !isImeComposing(event)` | Calls `event.preventDefault()` (prevents page scroll and suppresses duplicate native `<button>` click synthesis if handled on `keyup`, or see single-fire note below) and sets `pressed = true`. |
| `Space` (`keyup`) | `!disabled && !readOnly && pressed` | Clears `pressed = false` and toggles `checked`. |
| `Enter` (`keydown`) | `!disabled && !readOnly && !event.repeat && !isImeComposing(event)` | Calls `event.preventDefault()` (prevents ancestor `<form>` submission and native click synthesis) and toggles `checked` immediately. |
| `Click` (`click`) | `!event.defaultPrevented && !disabled && !readOnly` | Toggles `checked` (handles mouse click, touch tap, and `<label htmlFor>` activation). Note: if `Space`/`Enter` prevent default on `keydown`/`keyup` consistently, synthetic `click` does not double-fire. |
| `Space` / `Enter` / `Click` | `disabled || readOnly` | `Space`/`Enter` still calls `event.preventDefault()` on `readOnly` so page does not scroll or submit a form; state does **not** change and `onCheckedChange` is **not** called. |

> **Double-toggle prevention invariant:** Because `Switch` renders `<button type="button">`, browsers natively synthesize a `click` event on `Space` `keyup` and `Enter` `keydown` unless prevented. Therefore:
> - `Enter` `keydown` calls `event.preventDefault()` and executes `toggle()` once.
> - `Space` `keydown` calls `event.preventDefault()` (preventing scroll) and sets `pressed = true`; `Space` `keyup` calls `event.preventDefault()` and executes `toggle()` once (clearing `pressed = false`). Native `click` is only reached for pointer clicks and `<label>` click forwarding.

### 3.5 HTML Form Submission, Constraint Validation & Reset

1. **Form Submission (`FormData`):**
   - When `checked === true` and `!disabled`, the hidden `<input type="checkbox">` has `checked = true` and submits `name=value` (defaulting `value` to `"on"`).
   - When `checked === false` or `disabled === true`, nothing is submitted for `name` (standard HTML checkbox behavior).
   - When `readOnly === true` and `!disabled`, the hidden `<input type="checkbox">` **must NOT** receive the HTML `disabled` attribute, ensuring `readOnly` switches continue to submit their checked value in `FormData`.
2. **Constraint Validation (`required` & `invalid`):**
   - The hidden checkbox carries `required={required}` (unless `disabled`).
   - On the hidden checkbox's `invalid` event (fired during `form.checkValidity()` / `form.reportValidity()` / submit when `required && !checked`):
     1. Set internal `state.invalid = true`.
     2. Call `focusElement(switchButtonElement)` from `@zealakit/ui-engine` (so focus lands on the visible switch button, not the `tabIndex={-1}` hidden input).
   - When the user subsequently toggles `checked` to `true`, internal `state.invalid` clears to `false`. External `invalidProp` is never cleared by internal interaction.
   - Exposed invalid state: `isInvalid = state.invalid || state.invalidProp`.
3. **Form Reset (`<form>` `reset` event):**
   - Attach a `reset` event listener to `hiddenInput.form` (mirroring `omniselect/packages/react/src/select/root.tsx:304`).
   - Inside `queueMicrotask(() => controller.reset())`:
     - Uncontrolled: restores `checked` to `defaultChecked` (clearing internal `invalid`), calling `onCheckedChange(defaultChecked)` if the value changed.
     - Controlled: does not mutate internal controlled value directly, clears internal `invalid`, and calls `onCheckedChange(defaultChecked)` if `checked !== defaultChecked`.

### 3.6 Screen-Reader Announcements

- Native semantics come first: `role="switch"` + `aria-checked="true" | "false"` lets screen readers announce switch role and state transitions natively on toggle.
- When `announce` is configured (`true`, a string, or `(checked) => string`):
  - `true` emits a concise default status (e.g., `"On"` / `"Off"` or consumer-localized string via callback).
  - Calls `announce(message, { politeness: options.announcePoliteness ?? "polite" })` from `@zealakit/ui-engine`.
  - Never creates a component-local `aria-live` region (`NQ2`).

### 3.7 `Switch` ARIA & `data-*` Attribute Contract

| Attribute | Target | Value | Condition |
| --- | --- | --- | --- |
| `type` | `Switch` | `"button"` | Always |
| `role` | `Switch` | `"switch"` | Always |
| `aria-checked` | `Switch` | `"true" \| "false"` | Always |
| `aria-readonly` | `Switch` | `"true"` | When `readOnly === true` (omitted otherwise) |
| `aria-required` | `Switch` | `"true"` | When `required === true` (omitted otherwise) |
| `aria-invalid` | `Switch` | `"true"` | When `isInvalid === true` (omitted otherwise) |
| `disabled` | `Switch` | `true` / `""` | When `disabled === true` (omitted otherwise) |
| `data-slot` | `Switch` / `SwitchThumb` / Input | `"switch"` / `"switch-thumb"` / `"switch-input"` | Always |
| `data-state` | `Switch` & `SwitchThumb` | `"checked" \| "unchecked"` | Always |
| `data-checked` | `Switch` & `SwitchThumb` | `""` | When `checked === true` (omitted otherwise) |
| `data-disabled` | `Switch` & `SwitchThumb` | `""` | When `disabled === true` (omitted otherwise) |
| `data-readonly` | `Switch` & `SwitchThumb` | `""` | When `readOnly === true` (omitted otherwise) |
| `data-required` | `Switch` & `SwitchThumb` | `""` | When `required === true` (omitted otherwise) |
| `data-invalid` | `Switch` & `SwitchThumb` | `""` | When `isInvalid === true` (omitted otherwise) |
| `data-hovered` | `Switch` & `SwitchThumb` | `""` | When `hovered === true` (omitted otherwise) |
| `data-pressed` | `Switch` & `SwitchThumb` | `""` | When `pressed === true` (omitted otherwise) |
| `data-focus-visible` | `Switch` | `""` | When `focusVisible === true` (omitted otherwise) |

### 3.8 `Switch` Edge Cases

- **Controlled ↔ Uncontrolled transition:** Warn once in dev mode (`devWarn`) if `checked` changes between `undefined` and `boolean` after mount (mirrors `omniselect/packages/core/src/store/controllable.ts`).
- **Controlled rejection:** If `checked={false}` is controlled and `onCheckedChange` does not update `checked`, `aria-checked` and the hidden `<input>` stay `false` (strictly reflecting controlled truth).
- **`<label htmlFor={id}>` pairing:** Passing `id` puts `id` on the `<button role="switch">` (never on the hidden `<input>`), so clicking the `<label>` clicks the switch button cleanly without double-toggling.
- **`disabled` + `required`:** Disabled switches cannot be toggled and are excluded from native constraint validation.
- **`readOnly` + `required`:** When `readOnly={true}`, `required={true}`, and `checked={false}`, form validation fails as expected and `focusElement(switchButton)` focuses the button.
- **SSR safety:** Initial render computes `focusVisible = false`, `hovered = false`, `pressed = false` without touching `window` or `document`.

---

## 4. Component Specification: `ToggleButton`

### 4.1 Anatomy & DOM Elements

- **`ToggleButton` (`data-slot="toggle"`):** Native `<button type="button">` with `aria-pressed`.

### 4.2 State Machine

`ToggleButton` explicitly isolates **persistent selection** (`pressed`) from **transient interaction** (`activePress`, `hovered`, `focused`, `focusVisible`):

```ts
export type ToggleButtonState = {
  /** Persistent toggle state (`aria-pressed`, `data-state="on" | "off"`). */
  readonly pressed: boolean;
  /** Transient pointer hover state (non-touch only, `data-hovered`). */
  readonly hovered: boolean;
  /** Transient active press while pointer/Space is held down (`data-pressed`). */
  readonly activePress: boolean;
  readonly focused: boolean;
  readonly focusVisible: boolean;
};
```

```mermaid
stateDiagram-v2
    [*] --> Off : "defaultPressed = false"
    [*] --> On : "defaultPressed = true"

    Off --> On : "TOGGLE [not disabled]"
    On --> Off : "TOGGLE [not disabled]"

    Off --> Off : "TOGGLE [disabled (no-op)]"
    On --> On : "TOGGLE [disabled (no-op)]"
```

*(Orthogonal transient flags `hovered`, `activePress`, `focused`, `focusVisible` transition independently of `On`/`Off` and immediately reset `hovered = false`, `activePress = false` when `disabled` becomes `true`, on `blur`, or on `pointercancel`.)*

### 4.3 Options, Props & Callbacks

```ts
export type ToggleButtonOptions = {
  /** Controlled active state. `undefined` selects uncontrolled mode. */
  pressed?: boolean | undefined;
  /** Initial active state in uncontrolled mode. Defaults to `false`. */
  defaultPressed?: boolean;
  /** Called when the user activates the toggle button. */
  onPressedChange?: (pressed: boolean) => void;
  /** Disables pointer and keyboard activation. */
  disabled?: boolean;
  /** Optional announcement on toggle via `@zealakit/ui-engine` `announce()`. */
  announce?: boolean | string | ((pressed: boolean) => string);
  announcePoliteness?: Politeness;
};
```

### 4.4 Keyboard & Pointer Rules

- **Keyboard:**
  - `Tab` / `Shift+Tab`: Enters/exits button focus (unless `disabled`).
  - `Space`: `keydown` calls `event.preventDefault()`, sets `activePress = true` (guarded by `!disabled && !event.repeat && !isImeComposing(event)`); `keyup` calls `event.preventDefault()`, clears `activePress = false`, and toggles `pressed`.
  - `Enter`: `keydown` calls `event.preventDefault()`, toggles `pressed` once (guarded by `!disabled && !event.repeat && !isImeComposing(event)`).
- **Pointer:**
  - `pointerenter`: sets `hovered = true` only when `event.pointerType !== "touch"` and `!disabled`.
  - `pointerleave`: clears `hovered = false` and `activePress = false`.
  - `pointerdown`: sets `activePress = true` only when `isPrimaryPointer(event)` and `!disabled`.
  - `pointerup` / `pointercancel`: clears `activePress = false`.
  - `click`: toggles `pressed` if `!event.defaultPrevented && !disabled`.

### 4.5 `ToggleButton` ARIA & `data-*` Attribute Contract

| Attribute | Target | Value | Condition |
| --- | --- | --- | --- |
| `type` | `ToggleButton` | `"button"` | Always |
| `aria-pressed` | `ToggleButton` | `"true" \| "false"` | Always |
| `disabled` | `ToggleButton` | `true` / `""` | When `disabled === true` (omitted otherwise) |
| `data-slot` | `ToggleButton` | `"toggle"` | Always |
| `data-state` | `ToggleButton` | `"on" \| "off"` | Always (`"on"` when `pressed === true`, `"off"` when `false`) |
| `data-hovered` | `ToggleButton` | `""` | When `hovered === true` (omitted otherwise) |
| `data-pressed` | `ToggleButton` | `""` | When `activePress === true` (omitted otherwise) |
| `data-focus-visible` | `ToggleButton` | `""` | When `focusVisible === true` (omitted otherwise) |
| `data-disabled` | `ToggleButton` | `""` | When `disabled === true` (omitted otherwise) |

> **Important semantic distinction:** `data-state="on" | "off"` (and `aria-pressed="true" | "false"`) reflects **persistent selection**, whereas `data-pressed=""` reflects **transient active pointer/key press**. This guarantees designers can style resting selected buttons independently of active press feedback.

### 4.6 `ToggleButton` Edge Cases

- Consumer `onClick` / `onKeyDown` calling `event.preventDefault()` cancels the internal toggle transition.
- Becoming `disabled` mid-press (`activePress === true` or `hovered === true`) immediately clears `activePress` and `hovered` during prop sync.
- Rapid Space/Enter key hold (`event.repeat === true`) does not oscillate state.
- Controlled mode with unchanged `pressed` prop ignores internal mutation while still invoking `onPressedChange(!pressed)`.

---

## 5. Component Specification: `ToggleGroup`

### 5.1 Anatomy & DOM Elements

- **`ToggleGroup` (`data-slot="toggle-group"`):** Container `<div role="group">` managing selection state, orientation, and roving focus.
- **`ToggleGroupItem` (`data-slot="toggle-group-item"`):** Native `<button type="button">` registered with its owning `ToggleGroup`, carrying `value: string`.

### 5.2 Selection Model & Pure Value Reducers

Following `disclosure/packages/core/src/accordion-value.ts`, pure selection logic lives in `packages/core/src/toggle-group/value.ts`:

```ts
export type ToggleGroupType = "single" | "multiple";

export function isToggleSelected(
  type: ToggleGroupType,
  singleValue: string | null,
  multipleValue: readonly string[],
  itemValue: string,
): boolean {
  return type === "multiple"
    ? multipleValue.includes(itemValue)
    : singleValue === itemValue;
}

export function nextSingleToggleValue(
  current: string | null,
  itemValue: string,
  deselectable: boolean,
): string | null {
  const selected = current === itemValue;
  return selected ? (deselectable ? null : current) : itemValue;
}

export function nextMultipleToggleValue(
  current: readonly string[],
  itemValue: string,
): string[] {
  return current.includes(itemValue)
    ? current.filter((value) => value !== itemValue)
    : [...current, itemValue];
}
```

### 5.3 State Machine

```mermaid
stateDiagram-v2
    state "Single Mode (deselectable = true)" as SingleDeselect {
        [*] --> NoneSelected : "value = null"
        NoneSelected --> ItemSelected : "PRESS(item)"
        ItemSelected --> NoneSelected : "PRESS(same item)"
        ItemSelected --> ItemSelected : "PRESS(other item)"
    }

    state "Single Mode (deselectable = false)" as SingleForced {
        [*] --> UnsetOrInitial : "value = defaultValue or null"
        UnsetOrInitial --> ActiveChoice : "PRESS(item)"
        ActiveChoice --> ActiveChoice : "PRESS(same item) -> no-op"
        ActiveChoice --> ActiveChoice : "PRESS(other item) -> switch"
    }

    state "Multiple Mode" as Multi {
        [*] --> SetState : "value = string[]"
        SetState --> SetState : "PRESS(inactive) -> append"
        SetState --> SetState : "PRESS(active) -> remove preserving order"
    }
```

**Single Forced Mode (`deselectable: false`) Rule:**
- When `current === itemValue`, `nextSingleToggleValue` returns `current`; **no state mutation and no `onValueChange` callback fire** (matching `disclosure/packages/react/src/accordion.tsx:118`).
- If `current` starts as `null` (no `defaultValue` provided), pressing any enabled item selects that item; thereafter, pressing the selected item cannot return to `null`.

### 5.4 Options, Props & Callbacks (Discriminated Union)

```ts
type ToggleGroupBaseOptions = {
  /** Group-level disable; disables all items and blocks changes. */
  disabled?: boolean;
  /** Keyboard navigation axis. Defaults to `"horizontal"`. */
  orientation?: "horizontal" | "vertical";
  /** Text direction for horizontal arrow keys. Defaults to `"auto"` (reads computed `direction`). */
  dir?: RovingDirection;
  /** Whether arrow navigation wraps from last->first and first->last. Defaults to `true`. */
  wrap?: boolean;
  /** Enables single-tab-stop roving tabindex via `@zealakit/ui-engine/keyboard`. Defaults to `true`. */
  rovingFocus?: boolean;
  /** Optional screen-reader announcement on selection change. */
  announce?: boolean | ((next: string | string[] | null) => string);
  announcePoliteness?: Politeness;
};

export type ToggleGroupSingleOptions = ToggleGroupBaseOptions & {
  type?: "single";
  value?: string | null | undefined;
  defaultValue?: string | null;
  /** Whether clicking the active item clears selection back to `null`. Defaults to `true`. */
  deselectable?: boolean;
  onValueChange?: (value: string | null) => void;
};

export type ToggleGroupMultipleOptions = ToggleGroupBaseOptions & {
  type: "multiple";
  value?: readonly string[] | undefined;
  defaultValue?: readonly string[];
  deselectable?: never;
  onValueChange?: (value: string[]) => void;
};

export type ToggleGroupOptions =
  | ToggleGroupSingleOptions
  | ToggleGroupMultipleOptions;
```

### 5.5 Orientation, RTL & Keyboard Navigation (`createRovingFocus`)

`ToggleGroup` delegates roving focus to `createRovingFocus` from `@zealakit/ui-engine/keyboard` (`ui-engine/src/keyboard/roving-focus.ts`):

- **Configuration passed to `createRovingFocus`:**
  - `container`: the `[data-slot="toggle-group"]` element
  - `orientation`: `options.orientation ?? "horizontal"`
  - `wrap`: `options.wrap ?? true`
  - `dir`: `options.dir ?? "auto"`
  - `homeEnd`: `true`
  - `items`: returns connected `ToggleGroupItem` `<button>` elements sorted by DOM visual order (`compareDocumentPosition`, mirroring `omniselect/packages/core/src/dom-order.ts` and `disclosure/packages/react/src/accordion.tsx:153`)
  - `isDisabled`: `(item) => item.hasAttribute("disabled") || item.getAttribute("aria-disabled") === "true"`

| Key | Orientation | Behavior |
| --- | --- | --- |
| `Tab` / `Shift+Tab` | Both | Enters/exits the group via the single `tabindex="0"` item. Initial tab stop prefers the first selected enabled item; otherwise the first enabled item. |
| `ArrowRight` / `ArrowLeft` | `"horizontal"` | Moves focus to next/previous enabled item (automatically flipped when `dir` is `"rtl"` or computed CSS `direction === "rtl"`). **Does NOT auto-select** (`aria-pressed` toggles only on click/`Space`/`Enter`). |
| `ArrowDown` / `ArrowUp` | `"vertical"` | Moves focus to next/previous enabled item, skipping disabled items. Respects `wrap`. |
| `Home` / `End` | Both | Jumps focus to first / last enabled item. |
| `Space` / `Enter` | Both | Toggles the focused `ToggleGroupItem` (respecting `type`, `deselectable`, and `disabled`). |
| Any Arrow / `Home` / `End` | Nested group | `ToggleGroup` ignores events whose target belongs to a nested descendant `[data-slot="toggle-group"]` (and calls `stopPropagation()` when handled), preventing outer groups from stealing inner navigation. |

> **When `rovingFocus: false`:** `createRovingFocus` is not attached; every enabled `ToggleGroupItem` keeps `tabIndex={0}` in natural Tab order while retaining group selection state and `data-orientation`.

### 5.6 `ToggleGroup` ARIA & `data-*` Attribute Contract

| Element | Attribute | Value | Condition |
| --- | --- | --- | --- |
| `ToggleGroup` | `role` | `"group"` | Always |
| `ToggleGroup` | `data-slot` | `"toggle-group"` | Always |
| `ToggleGroup` | `data-orientation` | `"horizontal" \| "vertical"` | Always |
| `ToggleGroup` | `data-disabled` | `""` | When group `disabled === true` |
| `ToggleGroupItem` | `type` | `"button"` | Always |
| `ToggleGroupItem` | `aria-pressed` | `"true" \| "false"` | Always |
| `ToggleGroupItem` | `disabled` | `true` / `""` | When `group.disabled \|\| item.disabled` |
| `ToggleGroupItem` | `tabindex` | `0 \| -1` | Managed by `createRovingFocus` when `rovingFocus !== false` |
| `ToggleGroupItem` | `data-slot` | `"toggle-group-item"` | Always |
| `ToggleGroupItem` | `data-state` | `"on" \| "off"` | Always |
| `ToggleGroupItem` | `data-orientation` | `"horizontal" \| "vertical"` | Mirrors parent group |
| `ToggleGroupItem` | `data-disabled` | `""` | When `group.disabled \|\| item.disabled` |
| `ToggleGroupItem` | `data-hovered` | `""` | Non-touch pointer hover when enabled |
| `ToggleGroupItem` | `data-pressed` | `""` | Active pointer/Space hold when enabled |
| `ToggleGroupItem` | `data-focus-visible` | `""` | Keyboard modality focus |

### 5.7 `ToggleGroup` Edge Cases

1. **All items disabled:** No item is reachable via arrow keys; `createRovingFocus` returns `activeIndex = -1` and sets `tabindex="-1"` on all items cleanly without throwing.
2. **Focused item becomes disabled or unmounts:** Adapter calls `roving.refresh()` in effect/DOM observer; if the currently tabbable item became disabled or disconnected, `createRovingFocus` promotes the next enabled item to `tabindex="0"`.
3. **Selected item dynamically disabled or unmounted:** Its selection value stays intact in `value` (avoiding silent data loss in controlled forms/state) unless changed programmatically.
4. **Duplicate `value` on `ToggleGroupItem`:** Emits a `devWarn` diagnostic in non-production builds; first registered DOM node wins for focus mapping.
5. **Runtime `type` prop mutation:** Changing `type` (`"single"` ↔ `"multiple"`) after mount emits a `devWarn` (matching `disclosure/packages/react/src/accordion.tsx` lifecycle discipline).
6. **Non-wrapping boundary (`wrap: false`):** Pressing `ArrowRight` on the last enabled item or `ArrowLeft` on the first enabled item keeps focus on the boundary item and prevents default scrolling.
7. **Single-item group:** `wrap` and arrow keys keep focus on that single enabled item without error.

---

## 6. Cross-Framework Adapter API Surface

All adapters wrap `@zealakit/toggle` and expose idiomatic component/hook/binding patterns matching `disclosure`, `pattern-input`, and `omniselect`:

| Package | Public Exports | State / Model Binding |
| --- | --- | --- |
| **`@zealakit/toggle`** | `createSwitchController`, `createToggleButtonController`, `createToggleGroupController`, `createSwitchState`, `switchReducer`, `getSwitchProps`, `getSwitchThumbProps`, `getSwitchInputProps`, `createToggleButtonState`, `toggleButtonReducer`, `getToggleButtonProps`, `createToggleGroupState`, `toggleGroupReducer`, `getToggleGroupProps`, `getToggleGroupItemProps`, `isToggleSelected`, `nextSingleToggleValue`, `nextMultipleToggleValue`, `ATTR_*`, `TOGGLE_SLOTS`, `boolAttr`, `toReactProps`, `ToggleOptionsError` | Observable `Store<S>` + `createControllable<T>` |
| **`@zealakit/toggle-vanilla`** | `createToggle(options?)` (`refresh()`, `destroy()`), `initSwitch(root, options?)`, `initToggleButton(root, options?)`, `initToggleGroup(root, options?)` | Imperative options (`onCheckedChange`, etc.) + declarative markup `[data-toggle-switch]`, `[data-toggle-button]`, `[data-toggle-group]` |
| **`@zealakit/toggle-react`** | `Switch`, `SwitchThumb` (`Switch.Thumb`), `ToggleButton`, `ToggleGroup`, `ToggleGroupItem` (`ToggleGroup.Item`), `useSwitch`, `useToggleButton`, `useToggleGroup` | React props (`checked` / `defaultChecked` / `onCheckedChange`, `pressed` / `defaultPressed` / `onPressedChange`, `value` / `defaultValue` / `onValueChange`) |
| **`@zealakit/toggle-vue`** | `Switch`, `SwitchThumb`, `ToggleButton`, `ToggleGroup`, `ToggleGroupItem`, context keys (`SwitchContextKey`, `ToggleGroupContextKey`) | Vue `v-model` (`modelValue` / `checked` + `update:checked`, `pressed` + `update:pressed`, `value` + `update:value`) + `*Change` events (matching `disclosure/packages/vue/src/accordion.ts`) |
| **`@zealakit/toggle-svelte`** | `Switch`, `SwitchThumb`, `ToggleButton`, `ToggleGroup`, `ToggleGroupItem`, context helpers | Svelte 5 runes with `$bindable()` props (`bind:checked`, `bind:pressed`, `bind:value`) + `on*Change` callbacks |

---

## 7. Master `data-*` Styling & Testing Contract

Every constant below is defined once in `packages/core/src/attributes/names.ts` (mirroring `notice/packages/core/src/attributes/names.ts`):

| Attribute | Values | Elements | Purpose |
| --- | --- | --- | --- |
| `data-slot` | `"switch"`, `"switch-thumb"`, `"switch-input"`, `"toggle"`, `"toggle-group"`, `"toggle-group-item"` | All parts | Stable styling & E2E selector hook |
| `data-state` | `"checked" \| "unchecked"` (`Switch`, `SwitchThumb`), `"on" \| "off"` (`ToggleButton`, `ToggleGroupItem`) | Stateful controls & thumbs | Primary visual state selector |
| `data-orientation` | `"horizontal" \| "vertical"` | `ToggleGroup`, `ToggleGroupItem` | Layout axis hook |
| `data-checked` | `""` (present when `true`, omitted when `false`) | `Switch`, `SwitchThumb` | Shorthand attribute selector |
| `data-disabled` | `""` (present when `true`) | All controls & thumbs | Disabled styling |
| `data-readonly` | `""` (present when `true`) | `Switch`, `SwitchThumb` | Read-only styling |
| `data-required` | `""` (present when `true`) | `Switch`, `SwitchThumb` | Required indicator styling |
| `data-invalid` | `""` (present when `true`) | `Switch`, `SwitchThumb` | Validation error styling |
| `data-hovered` | `""` (present on non-touch hover) | `Switch`, `SwitchThumb`, `ToggleButton`, `ToggleGroupItem` | Pointer hover styling |
| `data-pressed` | `""` (present during active pointer/Space hold) | `Switch`, `SwitchThumb`, `ToggleButton`, `ToggleGroupItem` | Transient press feedback |
| `data-focus-visible` | `""` (present when focused under `"keyboard"` modality) | `Switch`, `ToggleButton`, `ToggleGroupItem` | Keyboard focus ring via `@zealakit/ui-engine` modality |

---

## 8. Error Handling & Dev Diagnostics

1. **`ToggleOptionsError`** (typed `Error` subclass in `packages/core/src/shared/errors.ts`, mirroring `pattern-input`):
   - Thrown synchronously on invalid structural options:
     - `ToggleGroup` `type` is neither `"single"`, `"multiple"`, nor `undefined`.
     - `ToggleGroup` `orientation` is neither `"horizontal"`, `"vertical"`, nor `undefined`.
     - `ToggleGroup` `type: "multiple"` receives a non-array `value` or `defaultValue`.
     - `ToggleGroup` `type: "single"` receives an array `value` or `defaultValue`.
2. **Non-fatal Dev Warnings (`devWarn`, gated on `process.env.NODE_ENV !== "production"`):**
   - Switching between controlled and uncontrolled props mid-lifecycle (`createControllable`).
   - Duplicate `value` registered across sibling `ToggleGroupItem`s.
   - Changing `ToggleGroup` `type` after mount.
   - Missing accessible name in DOM attach (`!el.textContent?.trim() && !el.hasAttribute("aria-label") && !el.hasAttribute("aria-labelledby")`).

---

## 9. Verification & Test Plan

### 9.1 Layered Automated Test Suites

| Layer | Runner & Environment | Scope |
| --- | --- | --- |
| **Pure Core Unit Tests** | `node --test packages/core/tests/*.test.ts` (no DOM) + `tsc -p packages/core/tsconfig.pure.json --noEmit` | State machines, `switchReducer`, `toggleButtonReducer`, `toggleGroupReducer`, `nextSingleToggleValue`, `nextMultipleToggleValue`, prop getters, `ToggleOptionsError`. |
| **Core DOM Attach Tests** | `node --import ./tests/setup.ts --test packages/core/tests/dom/*.test.ts` (`happy-dom`) | `attach-switch`, `attach-toggle-button`, `attach-toggle-group` (`createRovingFocus` integration, RTL arrows, disabled skipping, `<form>` submit/reset/validation, modality `data-focus-visible`, IME composition guard). |
| **Adapter Parity Tests** | `node --import ./tests/setup.ts --test packages/{vanilla,react,vue,svelte}/tests/*.test.ts` against built `dist/` | Testing Library React, `@vue/test-utils`, Svelte 5 mount/bind tests, Vanilla `createToggle` `refresh()`/`destroy()`. |
| **Shared Compliance Matrices (`tests/step-1b/`)** | `node --test tests/step-1b/*.test.ts` | `apg-matrix.json` (100% covered across 4 adapters), `hydration-matrix.json` (SSR HTML -> client hydrate with zero mismatch), `nesting-matrix.json` (nested `ToggleGroup`, `Switch` inside `<form>`). |
| **Accessibility Audit** | `axe-core` inside adapter tests + Playwright E2E | 0 violations across all states (`checked`/`unchecked`, `on`/`off`, `disabled`, `readOnly`, `required`/`invalid`, `horizontal`/`vertical`). |
| **Manual Assistive Tech Matrix** | VoiceOver (macOS Safari) + NVDA (Windows Firefox/Chrome) | Verify `role="switch"` announcement ("on"/"off"), `aria-readonly`, `aria-pressed`, and `ToggleGroup` arrow focus movement without accidental selection. |

### 9.2 Repository Gate Commands (`pnpm check`)

Mirrors `disclosure/package.json` and `ui-engine/package.json`:

1. `pnpm build` (`tsc` for core/vanilla/react/vue; `svelte-package` for svelte)
2. `pnpm typecheck` (`tsconfig.json`, `tests/tsconfig.json`, `packages/core/tsconfig.pure.json`, `svelte-check`)
3. `pnpm test` + `pnpm test:step-1b`
4. `pnpm lint` (`oxlint`) + `pnpm format:check` (`oxfmt --check`)
5. `pnpm check:engine-usage` (`G1`: peer-only `@zealakit/ui-engine`, no duplicate live regions or global registries)
6. `pnpm check:dom-private` (`G4`: `packages/core/src/dom` absent from `exports` and `files`)
7. `pnpm check:html-sinks` (`NS3`), `pnpm check:internal-leak`, `pnpm check:file-names` (`X30`), `pnpm check:isolation` (`X36`), `pnpm check:size-regression` (`X31`)
8. `pnpm readme:check` & `pnpm release:check`

---

## 10. Grounded Sibling Reference Index & Open Design Decisions

| Topic | Sibling Grounding Reference |
| --- | --- |
| 5-package monorepo, `oxlint`/`oxfmt`, `tsconfig.base.json`, `pnpm check` gates | `disclosure/package.json`, `disclosure/tsconfig.base.json`, `disclosure/.oxlintrc.json`, `disclosure/scripts/*` |
| `@zealakit/ui-engine` peer contract (`^1.0.0-beta.3`, public entries only) | `ui-engine/package.json`, `ui-engine/specs/ui-engine-spec.md`, `disclosure/scripts/check-engine-usage.mjs` |
| Roving focus, IME guard, primary pointer, modality, announcer, IDs | `ui-engine/src/keyboard/roving-focus.ts`, `ui-engine/src/keyboard/composition-guard.ts`, `ui-engine/src/pointer/is-primary-pointer.ts`, `ui-engine/src/internal/focus/modality.ts`, `ui-engine/src/announcer/announce.ts`, `ui-engine/src/id/index.ts` |
| Pure core + `tsconfig.pure.json` + `contract.ts` + `prop-getters.ts` | `pattern-input/packages/core/tsconfig.pure.json`, `pattern-input/packages/core/src/contract.ts`, `pattern-input/packages/core/src/otp/prop-getters.ts` |
| `Store<S>`, `createControllable<T>`, `compareDomOrder`, `visuallyHiddenStyle`, hidden `<form>` reset/validation | `omniselect/packages/core/src/store/store.ts`, `omniselect/packages/core/src/store/controllable.ts`, `omniselect/packages/core/src/dom-order.ts`, `omniselect/packages/core/src/form.ts`, `omniselect/packages/react/src/select/root.tsx` |
| `data-slot`, `boolAttr` (`"" \| undefined`), single-source `attributes/names.ts` | `disclosure/packages/react/src/accordion.tsx`, `notice/packages/core/src/attributes/names.ts` |
| Pure single/multiple value reducer | `disclosure/packages/core/src/accordion-value.ts` |
| Adapter conventions (React compound, Vue TS-only `defineComponent` + `h()`, Svelte 5 runes, Vanilla `create*`) | `disclosure/packages/react/src/accordion.tsx`, `disclosure/packages/vue/src/accordion.ts`, `disclosure/packages/svelte/src/accordion.svelte`, `disclosure/packages/vanilla/src/create-disclosure.ts` |

### Open Design Decisions to Confirm Before Implementation

1. **Core Package Publication vs. Vendoring:** This spec keeps `@zealakit/toggle` published (`"private": false`) and referenced via `peerDependencies: { "@zealakit/toggle": "workspace:^" }`, matching `pattern-input`, `notice`, `overlay`, and `disclosure/packages/core/package.json`. If the team prefers private vendoring into `dist/vendor/core` (as described in `disclosure/.agents/AGENTS.md`), update `packages/core/package.json` `"private": true` and add `scripts/vendor-core.mjs` before Phase 3.
2. **Single-Mode Deselection Prop Name:** `deselectable?: boolean` (default `true`) is specified here for `ToggleGroup` (more idiomatic for buttons than `Accordion`'s `collapsible`). Confirm whether `deselectable` or `allowEmpty` is preferred across Zealakit docs.
3. **`ToggleGroup` Form Participation:** Deferred to v1.1 to keep v1 core lean (`size-baseline.json`); if required for v1, add `name`/`form` props mirroring `omniselect` hidden `<input>` rendering.
