# Technical & Behavioral Specification — `@zealakit/toggle`

ຂໍ້ກຳນົດນີ້ກຳນົດສະຖາປັດຕະຍະກຳ, ສັນຍາ dependency, state machines, prop/event APIs, ກົດເກນການເຂົ້າເຖິງ (accessibility), ສັນຍາການຈັດຮູບແບບ `data-*`, edge cases, ແລະ ແຜນການກວດສອບສຳລັບ Zealakit `toggle` monorepo (`@zealakit/toggle` ແລະ adapters ສຳລັບ Vanilla, React, Vue, ແລະ Svelte).

ທຸກລະບຽບການຈັດວາງໂຟນເດີ, ກົດ TypeScript, ຮູບແບບ attribute, ແລະ ການເຊື່ອມຕໍ່ `@zealakit/ui-engine` ແມ່ນອີງໃສ່ແພັກເກັດອື່ນໆທີ່ມີຢູ່ແລ້ວໃນ workspace.

---

## 1. Repository & Directory Structure

### 1.1 Monorepo Layout

ສະທ້ອນເຖິງໂຄງສ້າງ 5 ແພັກເກັດທີ່ໃຊ້ໃນ `disclosure`, `notice`, `overlay`, `omniselect`, `pattern-input`, ແລະ `treeview`:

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

ທຸກຊື່ໄຟລ໌ ແລະ ໂຟນເດີປະຕິບັດຕາມ `kebab-case` (`X30`) ຢ່າງເຂັ້ມງວດ, ຍົກເວັ້ນໄຟລ໌ຄອມໂພເນັນ `.svelte` ທີ່ຊື່ໄຟລ໌ກົງກັບຄອມໂພເນັນທີ່ export (`PascalCase.svelte` ຫຼື `kebab-case.svelte`; `disclosure/packages/svelte/src/` ໃຊ້ `kebab-case.svelte` ເຊັ່ນ `accordion-item.svelte`, ເຊິ່ງຜ່ານ `KEBAB` ໂດຍບໍ່ຕ້ອງຍົກເວັ້ນເຊັ່ນກັນ).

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
ສະທ້ອນ `disclosure/packages/vue/src/`: **ໄຟລ໌ TypeScript ຢ່າງເຂັ້ມງວດ (`defineComponent` + `h()`), ບໍ່ມີ `.vue` SFCs**.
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
ສະທ້ອນ `disclosure/packages/svelte/src/`: Svelte 5 runes (`$props`, `$bindable`, `$state`, `$derived`) ທີ່ compile ຜ່ານ `svelte-package -i src -o dist`.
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

ທຸກແພັກເກັດຕັ້ງຄ່າ `"type": "module"`, `"engines": { "node": ">=20" }`, `"publishConfig": { "access": "public" }`, ແລະ ປະກາດ `@zealakit/ui-engine` (`^1.0.0-beta.3`) ແລະ `happy-dom` (`^21.0.4`) ໃນ `devDependencies` ສຳລັບການ build ແລະ ການທົດສອບ.

### 2.2 `@zealakit/ui-engine` Public Import Surface

`toggle` import **ສະເພາະ** ຈາກ public entry points ຂອງ `@zealakit/ui-engine` (ກວດສອບແລ້ວກັບ `ui-engine/package.json` ແລະ `ui-engine/src/`). `@zealakit/ui-engine/internal` ແມ່ນ **ບໍ່ໄດ້ໃຊ້**, ເຊິ່ງຊ່ວຍໃຫ້ຂອບເຂດ peer ຍັງຄົງເປັນ `^1.0.0-beta.3` (`X23`).

| Entry Point | Imported Symbols | Used By | Purpose |
| --- | --- | --- | --- |
| `@zealakit/ui-engine` | `createId` | Vanilla adapter / imperative DOM binders | ສ້າງ ID ທີ່ເປັນເອກະລັກໃນໜ້າ (`"zealakit-toggle-<n>"`) ເມື່ອບໍ່ມີ framework `useId()` ຫຼື consumer `id` |
| `@zealakit/ui-engine` | `announce`, `type Politeness` | `Switch`, `ToggleButton`, `ToggleGroup` | ສົ່ງການປະກາດສະຖານະ screen-reader ແບບ polite ທີ່ເລືອກໄດ້ຜ່ານ live region ດຽວທົ່ວໜ້າ (`D10`) |
| `@zealakit/ui-engine` | `focusElement` | `Switch` (`onInvalid` validation) | ຍ້າຍ DOM focus ໄປຍັງປຸ່ມ switch ຢ່າງປອດໄພເມື່ອ `<input>` ທີ່ເຊື່ອງໄວ້ບໍ່ຜ່ານ native constraint validation |
| `@zealakit/ui-engine` | `getModality`, `subscribeModality`, `type Modality`, `type Cleanup` | `dom/attach-*.ts` | ຕິດຕາມ modality `"keyboard"` ທຽບກັບ `"pointer"` ເພື່ອຂັບເຄື່ອນ `data-focus-visible` ຢ່າງສະໝ່ຳສະເໝີໃນທຸກແພັກເກັດ Zealakit |
| `@zealakit/ui-engine/keyboard` | `createRovingFocus`, `type RovingFocusHandle`, `type RovingFocusOptions`, `type RovingOrientation`, `type RovingDirection` | `dom/attach-toggle-group.ts` | ຮັບຜິດຊອບການນຳທາງດ້ວຍປຸ່ມລູກສອນ, ການກັບທິດ RTL `dir`, `Home`/`End`, `wrap` ທີ່ເລືອກໄດ້, ການຂ້າມລາຍການທີ່ disabled, ແລະ roving tab stop `tabindex="0"` ດຽວ |
| `@zealakit/ui-engine/keyboard` | `isImeComposing` | `dom/attach-*.ts`, adapters | ປ້ອງກັນການຈັດການ `Enter`/`Space`/ປຸ່ມລູກສອນໃນຂະນະທີ່ IME composition session ກຳລັງເຮັດວຽກ |
| `@zealakit/ui-engine/pointer` | `isPrimaryPointer` | `dom/attach-*.ts`, adapters | ກັ່ນຕອງປຸ່ມເມົາສ໌ທີ່ບໍ່ແມ່ນປຸ່ມຫຼັກ (`event.button !== 0`) ແລະ secondary pointers ອອກເມື່ອ `pointerdown` |

### 2.3 Architectural & Styling Decoupling Boundaries

1. **ບໍ່ມີ Style ທາງສາຍຕາ (`BR-ARC-04`):** ທັງ `@zealakit/toggle` ແລະ adapter ໃດໆບໍ່ສົ່ງໄຟລ໌ `.css`, ຕົວແປ theme, ໄອຄອນ SVG, ຫຼື layout classes. ການສະແດງຜົນທາງສາຍຕາທັງໝົດຖືກຂັບເຄື່ອນຈາກພາຍນອກຜ່ານ `data-slot`, `data-state`, `data-orientation`, ແລະ boolean `data-*` attributes.
2. **Inline Style ດຽວທີ່ອະນຸຍາດ:** `visuallyHiddenStyle` (ກຳນົດໃນ `packages/core/src/shared/form.ts`, ສະທ້ອນ `omniselect/packages/core/src/form.ts`) ຖືກນຳໃຊ້ສະເພາະກັບ `<input type="checkbox">` ທີ່ເຊື່ອງໄວ້ພາຍໃນ `Switch` ເມື່ອການເຊື່ອມຕໍ່ form ເປີດໃຊ້ງານ ເພື່ອໃຫ້ constraint-validation tooltips ຂອງ browser ແລະ `FormData` ເຮັດວຽກໄດ້ໂດຍບໍ່ກິນພື້ນທີ່ layout.
3. **ບໍ່ມີ Banned Sinks (`NS3`) & ການແຍກ DOM ສ່ວນຕົວ (`NQ6`):**
   - `packages/core/src/index.ts` ຕ້ອງ compile ພາຍໃຕ້ `tsconfig.pure.json` (`"lib": ["ES2022"]`, ຍົກເວັ້ນ `src/dom` ແລະ `src/attach`).
   - `"exports"` ຂອງ `packages/core/package.json` ເປີດເຜີຍ `.` ແລະ `./attach` (ແລະ `./package.json`); `src/dom/` ບໍ່ເຄີຍຖືກ export ຫຼື ລະບຸໃນ `files`.
   - Adapters ບໍ່ເຄີຍສ້າງ `aria-live` regions ຂອງຕົນເອງ (`NQ2`) ຫຼື `Symbol.for("@zealakit/...")` registries (`NQ2`).

---

## 3. Component Specification: `Switch`

### 3.1 Anatomy & DOM Elements

- **`Switch` (`data-slot="switch"`):** `<button type="button" role="switch">` ແບບ native.
- **`SwitchThumb` (`data-slot="switch-thumb"`):** ອົງປະກອບລູກສຳລັບຕົກແຕ່ງທີ່ເລືອກໄດ້ `<span aria-hidden="true">` ເຊິ່ງສະທ້ອນ `data-state`, `data-disabled`, `data-readonly`, `data-hovered`, `data-pressed`, ແລະ `data-checked` ຂອງ switch ແມ່.
- **Hidden Form Input (`data-slot="switch-input"`):** `<input type="checkbox" tabIndex={-1} aria-hidden="true" style={visuallyHiddenStyle}>` ທີ່ເຊື່ອງໄວ້ທາງສາຍຕາ ເຊິ່ງ render **ສະເພາະ** ເມື່ອ `name !== undefined || required === true || form !== undefined`.

### 3.2 State Machine

`SwitchState` ແຍກ **ສະຖານະຄ່າແບບຖາວອນ** (`checked`), **ສະຖານະ validation** (`invalid`, `invalidProp`), ແລະ **flags ການໂຕ້ຕອບຊົ່ວຄາວ** (`hovered`, `pressed`, `focused`, `focusVisible`):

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

**ກົດເກນສະຖານະການໂຕ້ຕອບຊົ່ວຄາວ:**
- `POINTER_ENTER` (`pointerType !== "touch"` ແລະ `!disabled`): ຕັ້ງຄ່າ `hovered = true`. Touch pointers ບໍ່ເຄີຍຕັ້ງຄ່າ `hovered = true` (ປ້ອງກັນ sticky mobile hover).
- `POINTER_LEAVE` / `BECOME_DISABLED`: ຕັ້ງຄ່າ `hovered = false`, `pressed = false`.
- `POINTER_DOWN` (`isPrimaryPointer` ແລະ `!disabled` ແລະ `!readOnly`): ຕັ້ງຄ່າ `pressed = true`.
- `POINTER_UP` / `POINTER_CANCEL` / `BLUR`: ຕັ້ງຄ່າ `pressed = false`.
- `KEY_DOWN` (`Space` ເມື່ອ `!disabled && !readOnly && !repeat && !isImeComposing`): ຕັ້ງຄ່າ `pressed = true`.
- `KEY_UP` (`Space`): ຕັ້ງຄ່າ `pressed = false` ແລະ dispatch `TOGGLE` (ນອກຈາກຖືກຍົກເລີກ ຫຼື `disabled`/`readOnly`).
- `FOCUS`: ຕັ້ງຄ່າ `focused = true`, `focusVisible = (getModality() === "keyboard")`.
- `BLUR`: ຕັ້ງຄ່າ `focused = false`, `focusVisible = false`, `pressed = false`.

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
| `Tab` / `Shift+Tab` | `!disabled` | Focus/blur `<button role="switch">`. **switches ທີ່ເປັນ `readOnly` ຍັງຄົງສາມາດ tab ໄດ້** (`aria-readonly="true"`). |
| `Space` (`keydown`) | `!disabled && !readOnly && !event.repeat && !isImeComposing(event)` | ເອີ້ນ `event.preventDefault()` (ປ້ອງກັນການເລື່ອນໜ້າ ແລະ ລະງັບການສັງເຄາະ native `<button>` click ຊ້ຳຖ້າຈັດການໃນ `keyup`, ຫຼື ເບິ່ງໝາຍເຫດ single-fire ຂ້າງລຸ່ມ) ແລະ ຕັ້ງຄ່າ `pressed = true`. |
| `Space` (`keyup`) | `!disabled && !readOnly && pressed` | ລ້າງ `pressed = false` ແລະ ສະຫຼັບ `checked`. |
| `Enter` (`keydown`) | `!disabled && !readOnly && !event.repeat && !isImeComposing(event)` | ເອີ້ນ `event.preventDefault()` (ປ້ອງກັນການສົ່ງ `<form>` ຂອງຕົວແມ່ ແລະ ການສັງເຄາະ native click) ແລະ ສະຫຼັບ `checked` ທັນທີ. |
| `Click` (`click`) | `!event.defaultPrevented && !disabled && !readOnly` | ສະຫຼັບ `checked` (ຈັດການການຄລິກເມົາສ໌, ການແຕະສຳຜັດ, ແລະ ການເປີດໃຊ້ງານ `<label htmlFor>`). ໝາຍເຫດ: ຖ້າ `Space`/`Enter` ປ້ອງກັນ default ໃນ `keydown`/`keyup` ຢ່າງສະໝ່ຳສະເໝີ, synthetic `click` ຈະບໍ່ຍິງຊ້ຳ. |
| `Space` / `Enter` / `Click` | `disabled || readOnly` | `Space`/`Enter` ຍັງຄົງເອີ້ນ `event.preventDefault()` ເມື່ອ `readOnly` ເພື່ອໃຫ້ໜ້າບໍ່ເລື່ອນ ຫຼື ສົ່ງ form; ສະຖານະ **ບໍ່** ປ່ຽນແປງ ແລະ `onCheckedChange` **ບໍ່** ຖືກເອີ້ນ. |

> **ຂໍ້ກຳນົດການປ້ອງກັນການ toggle ສອງຄັ້ງ:** ເນື່ອງຈາກ `Switch` render `<button type="button">`, browser ຈະສັງເຄາະເຫດການ `click` ໂດຍອັດຕະໂນມັດເມື່ອ `Space` `keyup` ແລະ `Enter` `keydown` ນອກຈາກຈະຖືກປ້ອງກັນໄວ້. ດັ່ງນັ້ນ:
> - `Enter` `keydown` ເອີ້ນ `event.preventDefault()` ແລະ ດຳເນີນການ `toggle()` ໜຶ່ງຄັ້ງ.
> - `Space` `keydown` ເອີ້ນ `event.preventDefault()` (ປ້ອງກັນການເລື່ອນ) ແລະ ຕັ້ງຄ່າ `pressed = true`; `Space` `keyup` ເອີ້ນ `event.preventDefault()` ແລະ ດຳເນີນການ `toggle()` ໜຶ່ງຄັ້ງ (ລ້າງ `pressed = false`). Native `click` ຈະເຂົ້າເຖິງສະເພາະສຳລັບການຄລິກ pointer ແລະ ການສົ່ງຕໍ່ການຄລິກ `<label>`.

### 3.5 HTML Form Submission, Constraint Validation & Reset

1. **ການສົ່ງ Form (`FormData`):**
   - ເມື່ອ `checked === true` ແລະ `!disabled`, `<input type="checkbox">` ທີ່ເຊື່ອງໄວ້ມີ `checked = true` ແລະ ສົ່ງ `name=value` (ຄ່າເລີ່ມຕົ້ນ `value` ແມ່ນ `"on"`).
   - ເມື່ອ `checked === false` ຫຼື `disabled === true`, ບໍ່ມີຫຍັງຖືກສົ່ງສຳລັບ `name` (ພຶດຕິກຳ HTML checkbox ມາດຕະຖານ).
   - ເມື່ອ `readOnly === true` ແລະ `!disabled`, `<input type="checkbox">` ທີ່ເຊື່ອງໄວ້ **ຕ້ອງບໍ່** ໄດ້ຮັບ attribute `disabled` ຂອງ HTML, ເພື່ອຮັບປະກັນວ່າ `readOnly` switches ຍັງຄົງສືບຕໍ່ສົ່ງຄ່າທີ່ເລືອກໃນ `FormData`.
2. **Constraint Validation (`required` & `invalid`):**
   - hidden checkbox ຖື `required={required}` (ນອກຈາກ `disabled`).
   - ເມື່ອເກີດເຫດການ `invalid` ຂອງ hidden checkbox (ຍິງໃນລະຫວ່າງ `form.checkValidity()` / `form.reportValidity()` / submit ເມື່ອ `required && !checked`):
     1. ຕັ້ງຄ່າພາຍໃນ `state.invalid = true`.
     2. ເອີ້ນ `focusElement(switchButtonElement)` ຈາກ `@zealakit/ui-engine` (ເພື່ອໃຫ້ focus ຕົກຢູ່ທີ່ປຸ່ມ switch ທີ່ເບິ່ງເຫັນໄດ້, ບໍ່ແມ່ນ hidden input ທີ່ມີ `tabIndex={-1}`).
   - ເມື່ອຜູ້ໃຊ້ສະຫຼັບ `checked` ໄປເປັນ `true` ໃນພາຍຫຼັງ, `state.invalid` ພາຍໃນຈະຖືກລ້າງເປັນ `false`. `invalidProp` ພາຍນອກບໍ່ເຄີຍຖືກລ້າງໂດຍການໂຕ້ຕອບພາຍໃນ.
   - ສະຖານະ invalid ທີ່ເປີດເຜີຍ: `isInvalid = state.invalid || state.invalidProp`.
3. **ການ Reset Form (ເຫດການ `reset` ຂອງ `<form>`):**
   - ຕິດຕັ້ງ `reset` event listener ໃສ່ `hiddenInput.form` (ສະທ້ອນ `omniselect/packages/react/src/select/root.tsx:304`).
   - ພາຍໃນ `queueMicrotask(() => controller.reset())`:
     - Uncontrolled: ກູ້ຄືນ `checked` ໄປຫາ `defaultChecked` (ລ້າງ `invalid` ພາຍໃນ), ເອີ້ນ `onCheckedChange(defaultChecked)` ຖ້າຄ່າມີການປ່ຽນແປງ.
     - Controlled: ບໍ່ປ່ຽນແປງຄ່າ controlled ພາຍໃນໂດຍກົງ, ລ້າງ `invalid` ພາຍໃນ, ແລະ ເອີ້ນ `onCheckedChange(defaultChecked)` ຖ້າ `checked !== defaultChecked`.

### 3.6 Screen-Reader Announcements

- native semantics ມາກ່ອນ: `role="switch"` + `aria-checked="true" | "false"` ຊ່ວຍໃຫ້ screen readers ປະກາດບົດບາດຂອງ switch ແລະ ການປ່ຽນສະຖານະໂດຍກຳເນີດເມື່ອສະຫຼັບ.
- ເມື່ອຕັ້ງຄ່າ `announce` (`true`, string, ຫຼື `(checked) => string`):
  - `true` ສົ່ງສະຖານະເລີ່ມຕົ້ນທີ່ກະທັດຮັດ (ເຊັ່ນ `"On"` / `"Off"` ຫຼື string ທີ່ແປໂດຍຜູ້ໃຊ້ຜ່ານ callback).
  - ເອີ້ນ `announce(message, { politeness: options.announcePoliteness ?? "polite" })` ຈາກ `@zealakit/ui-engine`.
  - ບໍ່ເຄີຍສ້າງ `aria-live` region ສະເພາະໃນຄອມໂພເນັນ (`NQ2`).

### 3.7 `Switch` ARIA & `data-*` Attribute Contract

| Attribute | Target | Value | Condition |
| --- | --- | --- | --- |
| `type` | `Switch` | `"button"` | ສະເໝີ |
| `role` | `Switch` | `"switch"` | ສະເໝີ |
| `aria-checked` | `Switch` | `"true" \| "false"` | ສະເໝີ |
| `aria-readonly` | `Switch` | `"true"` | ເມື່ອ `readOnly === true` (ລະເວັ້ນຖ້າບໍ່ແມ່ນ) |
| `aria-required` | `Switch` | `"true"` | ເມື່ອ `required === true` (ລະເວັ້ນຖ້າບໍ່ແມ່ນ) |
| `aria-invalid` | `Switch` | `"true"` | ເມື່ອ `isInvalid === true` (ລະເວັ້ນຖ້າບໍ່ແມ່ນ) |
| `disabled` | `Switch` | `true` / `""` | ເມື່ອ `disabled === true` (ລະເວັ້ນຖ້າບໍ່ແມ່ນ) |
| `data-slot` | `Switch` / `SwitchThumb` / Input | `"switch"` / `"switch-thumb"` / `"switch-input"` | ສະເໝີ |
| `data-state` | `Switch` & `SwitchThumb` | `"checked" \| "unchecked"` | ສະເໝີ |
| `data-checked` | `Switch` & `SwitchThumb` | `""` | ເມື່ອ `checked === true` (ລະເວັ້ນຖ້າບໍ່ແມ່ນ) |
| `data-disabled` | `Switch` & `SwitchThumb` | `""` | ເມື່ອ `disabled === true` (ລະເວັ້ນຖ້າບໍ່ແມ່ນ) |
| `data-readonly` | `Switch` & `SwitchThumb` | `""` | ເມື່ອ `readOnly === true` (ລະເວັ້ນຖ້າບໍ່ແມ່ນ) |
| `data-required` | `Switch` & `SwitchThumb` | `""` | ເມື່ອ `required === true` (ລະເວັ້ນຖ້າບໍ່ແມ່ນ) |
| `data-invalid` | `Switch` & `SwitchThumb` | `""` | ເມື່ອ `isInvalid === true` (ລະເວັ້ນຖ້າບໍ່ແມ່ນ) |
| `data-hovered` | `Switch` & `SwitchThumb` | `""` | ເມື່ອ `hovered === true` (ລະເວັ້ນຖ້າບໍ່ແມ່ນ) |
| `data-pressed` | `Switch` & `SwitchThumb` | `""` | ເມື່ອ `pressed === true` (ລະເວັ້ນຖ້າບໍ່ແມ່ນ) |
| `data-focus-visible` | `Switch` | `""` | ເມື່ອ `focusVisible === true` (ລະເວັ້ນຖ້າບໍ່ແມ່ນ) |

### 3.8 `Switch` Edge Cases

- **ການປ່ຽນ Controlled ↔ Uncontrolled:** ແຈ້ງເຕືອນໜຶ່ງຄັ້ງໃນ dev mode (`devWarn`) ຖ້າ `checked` ປ່ຽນລະຫວ່າງ `undefined` ແລະ `boolean` ຫຼັງຈາກ mount (ສະທ້ອນ `omniselect/packages/core/src/store/controllable.ts`).
- **ການປະຕິເສດ Controlled:** ຖ້າ `checked={false}` ຖືກຄວບຄຸມ ແລະ `onCheckedChange` ບໍ່ອັບເດດ `checked`, `aria-checked` ແລະ `<input>` ທີ່ເຊື່ອງໄວ້ຈະຍັງຄົງເປັນ `false` (ສະທ້ອນຄ່າ controlled ທີ່ແທ້ຈິງຢ່າງເຂັ້ມງວດ).
- **ການຈັບຄູ່ `<label htmlFor={id}>`:** ການສົ່ງ `id` ຈະໃສ່ `id` ເທິງ `<button role="switch">` (ບໍ່ເຄີຍໃສ່ເທິງ `<input>` ທີ່ເຊື່ອງໄວ້), ດັ່ງນັ້ນການຄລິກ `<label>` ຈະຄລິກປຸ່ມ switch ຢ່າງສະອາດໂດຍບໍ່ມີການ toggle ສອງຄັ້ງ.
- **`disabled` + `required`:** switches ທີ່ຖືກ disabled ບໍ່ສາມາດສະຫຼັບໄດ້ ແລະ ຖືກຕັດອອກຈາກ native constraint validation.
- **`readOnly` + `required`:** ເມື່ອ `readOnly={true}`, `required={true}`, ແລະ `checked={false}`, ການກວດສອບ form ຈະລົ້ມເຫຼວຕາມຄາດ ແລະ `focusElement(switchButton)` ຈະ focus ປຸ່ມ.
- **ຄວາມປອດໄພ SSR:** ການ render ເບື້ອງຕົ້ນຄຳນວນ `focusVisible = false`, `hovered = false`, `pressed = false` ໂດຍບໍ່ແຕະຕ້ອງ `window` ຫຼື `document`.

---

## 4. Component Specification: `ToggleButton`

### 4.1 Anatomy & DOM Elements

- **`ToggleButton` (`data-slot="toggle"`):** `<button type="button">` ແບບ native ທີ່ມີ `aria-pressed`.

### 4.2 State Machine

`ToggleButton` ແຍກ **ການເລືອກແບບຖາວອນ** (`pressed`) ອອກຈາກ **ການໂຕ້ຕອບຊົ່ວຄາວ** (`activePress`, `hovered`, `focused`, `focusVisible`) ຢ່າງຊັດເຈນ:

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

*(flags ຊົ່ວຄາວທີ່ຕັ້ງສາກກັນ `hovered`, `activePress`, `focused`, `focusVisible` ປ່ຽນແປງຢ່າງເປັນອິດສະຫຼະຈາກ `On`/`Off` ແລະ ລ້າງຄ່າ `hovered = false`, `activePress = false` ທັນທີເມື່ອ `disabled` ກາຍເປັນ `true`, ເມື່ອ `blur`, ຫຼື ເມື່ອ `pointercancel`.)*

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

- **ແປ້ນພິມ:**
  - `Tab` / `Shift+Tab`: ເຂົ້າ/ອອກ focus ຂອງປຸ່ມ (ນອກຈາກ `disabled`).
  - `Space`: `keydown` ເອີ້ນ `event.preventDefault()`, ຕັ້ງຄ່າ `activePress = true` (ປ້ອງກັນດ້ວຍ `!disabled && !event.repeat && !isImeComposing(event)`); `keyup` ເອີ້ນ `event.preventDefault()`, ລ້າງ `activePress = false`, ແລະ ສະຫຼັບ `pressed`.
  - `Enter`: `keydown` ເອີ້ນ `event.preventDefault()`, ສະຫຼັບ `pressed` ໜຶ່ງຄັ້ງ (ປ້ອງກັນດ້ວຍ `!disabled && !event.repeat && !isImeComposing(event)`).
- **Pointer:**
  - `pointerenter`: ຕັ້ງຄ່າ `hovered = true` ສະເພາະເມື່ອ `event.pointerType !== "touch"` ແລະ `!disabled`.
  - `pointerleave`: ລ້າງ `hovered = false` ແລະ `activePress = false`.
  - `pointerdown`: ຕັ້ງຄ່າ `activePress = true` ສະເພາະເມື່ອ `isPrimaryPointer(event)` ແລະ `!disabled`.
  - `pointerup` / `pointercancel`: ລ້າງ `activePress = false`.
  - `click`: ສະຫຼັບ `pressed` ຖ້າ `!event.defaultPrevented && !disabled`.

### 4.5 `ToggleButton` ARIA & `data-*` Attribute Contract

| Attribute | Target | Value | Condition |
| --- | --- | --- | --- |
| `type` | `ToggleButton` | `"button"` | ສະເໝີ |
| `aria-pressed` | `ToggleButton` | `"true" \| "false"` | ສະເໝີ |
| `disabled` | `ToggleButton` | `true` / `""` | ເມື່ອ `disabled === true` (ລະເວັ້ນຖ້າບໍ່ແມ່ນ) |
| `data-slot` | `ToggleButton` | `"toggle"` | ສະເໝີ |
| `data-state` | `ToggleButton` | `"on" \| "off"` | ສະເໝີ (`"on"` ເມື່ອ `pressed === true`, `"off"` ເມື່ອ `false`) |
| `data-hovered` | `ToggleButton` | `""` | ເມື່ອ `hovered === true` (ລະເວັ້ນຖ້າບໍ່ແມ່ນ) |
| `data-pressed` | `ToggleButton` | `""` | ເມື່ອ `activePress === true` (ລະເວັ້ນຖ້າບໍ່ແມ່ນ) |
| `data-focus-visible` | `ToggleButton` | `""` | ເມື່ອ `focusVisible === true` (ລະເວັ້ນຖ້າບໍ່ແມ່ນ) |
| `data-disabled` | `ToggleButton` | `""` | ເມື່ອ `disabled === true` (ລະເວັ້ນຖ້າບໍ່ແມ່ນ) |

> **ຄວາມແຕກຕ່າງດ້ານ semantic ທີ່ສຳຄັນ:** `data-state="on" | "off"` (ແລະ `aria-pressed="true" | "false"`) ສະທ້ອນ **ການເລືອກແບບຖາວອນ**, ໃນຂະນະທີ່ `data-pressed=""` ສະທ້ອນ **ການກົດ pointer/key ຊົ່ວຄາວທີ່ກຳລັງດຳເນີນຢູ່**. ສິ່ງນີ້ຮັບປະກັນວ່ານັກອອກແບບສາມາດຈັດຮູບແບບປຸ່ມທີ່ຖືກເລືອກໃນສະພາບພັກຢ່າງເປັນອິດສະຫຼະຈາກຜົນຕອບຮັບການກົດ.

### 4.6 `ToggleButton` Edge Cases

- `onClick` / `onKeyDown` ຂອງຜູ້ໃຊ້ທີ່ເອີ້ນ `event.preventDefault()` ຈະຍົກເລີກການປ່ຽນ toggle ພາຍໃນ.
- ການກາຍເປັນ `disabled` ໃນຂະນະທີ່ກົດຄ້າງໄວ້ (`activePress === true` ຫຼື `hovered === true`) ຈະລ້າງ `activePress` ແລະ `hovered` ທັນທີໃນລະຫວ່າງການ sync prop.
- ການກົດປຸ່ມ Space/Enter ຄ້າງໄວ້ຢ່າງຕໍ່ເນື່ອງ (`event.repeat === true`) ຈະບໍ່ເຮັດໃຫ້ສະຖານະແກວ່ງໄປມາ.
- ໂໝດ controlled ທີ່ prop `pressed` ບໍ່ປ່ຽນແປງຈະບໍ່ສົນໃຈການປ່ຽນແປງພາຍໃນ ໃນຂະນະທີ່ຍັງເອີ້ນ `onPressedChange(!pressed)`.

---

## 5. Component Specification: `ToggleGroup`

### 5.1 Anatomy & DOM Elements

- **`ToggleGroup` (`data-slot="toggle-group"`):** ຄອນເທນເນີ `<div role="group">` ທີ່ຈັດການສະຖານະການເລືອກ, ທິດທາງ, ແລະ roving focus.
- **`ToggleGroupItem` (`data-slot="toggle-group-item"`):** `<button type="button">` ແບບ native ທີ່ລົງທະບຽນກັບ `ToggleGroup` ທີ່ເປັນເຈົ້າຂອງ, ຖືຄ່າ `value: string`.

### 5.2 Selection Model & Pure Value Reducers

ຕາມ `disclosure/packages/core/src/accordion-value.ts`, logic ການເລືອກບໍລິສຸດຢູ່ໃນ `packages/core/src/toggle-group/value.ts`:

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

**ກົດເກນ Single Forced Mode (`deselectable: false`):**
- ເມື່ອ `current === itemValue`, `nextSingleToggleValue` ຈະສົ່ງຄືນ `current`; **ບໍ່ມີການປ່ຽນແປງສະຖານະ ແລະ ບໍ່ມີ callback `onValueChange` ຖືກເອີ້ນ** (ກົງກັບ `disclosure/packages/react/src/accordion.tsx:118`).
- ຖ້າ `current` ເລີ່ມຕົ້ນເປັນ `null` (ບໍ່ໄດ້ລະບຸ `defaultValue`), ການກົດລາຍການທີ່ເປີດໃຊ້ງານໃດກໍໄດ້ຈະເລືອກລາຍການນັ້ນ; ຫຼັງຈາກນັ້ນ, ການກົດລາຍການທີ່ເລືອກຢູ່ຈະບໍ່ສາມາດກັບຄືນໄປເປັນ `null` ໄດ້.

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

`ToggleGroup` ມອບໝາຍ roving focus ໃຫ້ກັບ `createRovingFocus` ຈາກ `@zealakit/ui-engine/keyboard` (`ui-engine/src/keyboard/roving-focus.ts`):

- **ການຕັ້ງຄ່າທີ່ສົ່ງໄປຍັງ `createRovingFocus`:**
  - `container`: ອົງປະກອບ `[data-slot="toggle-group"]`
  - `orientation`: `options.orientation ?? "horizontal"`
  - `wrap`: `options.wrap ?? true`
  - `dir`: `options.dir ?? "auto"`
  - `homeEnd`: `true`
  - `items`: ສົ່ງຄືນອົງປະກອບ `<button>` ຂອງ `ToggleGroupItem` ທີ່ເຊື່ອມຕໍ່ແລ້ວ ໂດຍຮຽງຕາມລຳດັບການສະແດງຜົນ DOM (`compareDocumentPosition`, ສະທ້ອນ `omniselect/packages/core/src/dom-order.ts` ແລະ `disclosure/packages/react/src/accordion.tsx:153`)
  - `isDisabled`: `(item) => item.hasAttribute("disabled") || item.getAttribute("aria-disabled") === "true"`

| Key | Orientation | Behavior |
| --- | --- | --- |
| `Tab` / `Shift+Tab` | ທັງສອງ | ເຂົ້າ/ອອກກຸ່ມຜ່ານລາຍການ `tabindex="0"` ດຽວ. ຈຸດຢຸດ tab ເບື້ອງຕົ້ນໃຫ້ຄວາມສຳຄັນກັບລາຍການທີ່ເປີດໃຊ້ງານທີ່ຖືກເລືອກທຳອິດ; ຖ້າບໍ່ມີກໍແມ່ນລາຍການທີ່ເປີດໃຊ້ງານທຳອິດ. |
| `ArrowRight` / `ArrowLeft` | `"horizontal"` | ຍ້າຍ focus ໄປຍັງລາຍການທີ່ເປີດໃຊ້ງານຖັດໄປ/ກ່ອນໜ້າ (ກັບທິດອັດຕະໂນມັດເມື່ອ `dir` ແມ່ນ `"rtl"` ຫຼື CSS `direction === "rtl"` ທີ່ຄຳນວນແລ້ວ). **ບໍ່ເລືອກອັດຕະໂນມັດ** (`aria-pressed` ສະຫຼັບສະເພາະເມື່ອຄລິກ/`Space`/`Enter`). |
| `ArrowDown` / `ArrowUp` | `"vertical"` | ຍ້າຍ focus ໄປຍັງລາຍການທີ່ເປີດໃຊ້ງານຖັດໄປ/ກ່ອນໜ້າ, ຂ້າມລາຍການທີ່ disabled. ເຄົາລົບ `wrap`. |
| `Home` / `End` | ທັງສອງ | ໂດດ focus ໄປຍັງລາຍການທີ່ເປີດໃຊ້ງານທຳອິດ / ສຸດທ້າຍ. |
| `Space` / `Enter` | ທັງສອງ | ສະຫຼັບ `ToggleGroupItem` ທີ່ກຳລັງ focus (ເຄົາລົບ `type`, `deselectable`, ແລະ `disabled`). |
| Any Arrow / `Home` / `End` | ກຸ່ມທີ່ຊ້ອນກັນ | `ToggleGroup` ບໍ່ສົນໃຈເຫດການທີ່ target ເປັນຂອງລູກຫຼານທີ່ຊ້ອນຢູ່ `[data-slot="toggle-group"]` (ແລະ ເອີ້ນ `stopPropagation()` ເມື່ອຈັດການແລ້ວ), ປ້ອງກັນບໍ່ໃຫ້ກຸ່ມນອກແຍ່ງການນຳທາງພາຍໃນ. |

> **ເມື່ອ `rovingFocus: false`:** `createRovingFocus` ບໍ່ໄດ້ຖືກຕິດຕັ້ງ; ທຸກ `ToggleGroupItem` ທີ່ເປີດໃຊ້ງານຈະຮັກສາ `tabIndex={0}` ໃນລຳດັບ Tab ທຳມະຊາດ ໃນຂະນະທີ່ຍັງຮັກສາສະຖານະການເລືອກຂອງກຸ່ມ ແລະ `data-orientation`.

### 5.6 `ToggleGroup` ARIA & `data-*` Attribute Contract

| Element | Attribute | Value | Condition |
| --- | --- | --- | --- |
| `ToggleGroup` | `role` | `"group"` | ສະເໝີ |
| `ToggleGroup` | `data-slot` | `"toggle-group"` | ສະເໝີ |
| `ToggleGroup` | `data-orientation` | `"horizontal" \| "vertical"` | ສະເໝີ |
| `ToggleGroup` | `data-disabled` | `""` | ເມື່ອກຸ່ມ `disabled === true` |
| `ToggleGroupItem` | `type` | `"button"` | ສະເໝີ |
| `ToggleGroupItem` | `aria-pressed` | `"true" \| "false"` | ສະເໝີ |
| `ToggleGroupItem` | `disabled` | `true` / `""` | ເມື່ອ `group.disabled \|\| item.disabled` |
| `ToggleGroupItem` | `tabindex` | `0 \| -1` | ຈັດການໂດຍ `createRovingFocus` ເມື່ອ `rovingFocus !== false` |
| `ToggleGroupItem` | `data-slot` | `"toggle-group-item"` | ສະເໝີ |
| `ToggleGroupItem` | `data-state` | `"on" \| "off"` | ສະເໝີ |
| `ToggleGroupItem` | `data-orientation` | `"horizontal" \| "vertical"` | ສະທ້ອນກຸ່ມແມ່ |
| `ToggleGroupItem` | `data-disabled` | `""` | ເມື່ອ `group.disabled \|\| item.disabled` |
| `ToggleGroupItem` | `data-hovered` | `""` | non-touch pointer hover ເມື່ອເປີດໃຊ້ງານ |
| `ToggleGroupItem` | `data-pressed` | `""` | ການກົດ pointer/Space ຄ້າງໄວ້ເມື່ອເປີດໃຊ້ງານ |
| `ToggleGroupItem` | `data-focus-visible` | `""` | keyboard modality focus |

### 5.7 `ToggleGroup` Edge Cases

1. **ທຸກລາຍການຖືກ disabled:** ບໍ່ມີລາຍການໃດສາມາດເຂົ້າເຖິງໄດ້ຜ່ານປຸ່ມລູກສອນ; `createRovingFocus` ສົ່ງຄືນ `activeIndex = -1` ແລະ ຕັ້ງຄ່າ `tabindex="-1"` ໃສ່ທຸກລາຍການຢ່າງສະອາດໂດຍບໍ່ໂຍນຂໍ້ຜິດພາດ.
2. **ລາຍການທີ່ກຳລັງ focus ກາຍເປັນ disabled ຫຼື unmount:** Adapter ເອີ້ນ `roving.refresh()` ໃນ effect/DOM observer; ຖ້າລາຍການທີ່ສາມາດ tab ໄດ້ໃນປັດຈຸບັນກາຍເປັນ disabled ຫຼື ຖືກຕັດການເຊື່ອມຕໍ່, `createRovingFocus` ຈະເລື່ອນລາຍການທີ່ເປີດໃຊ້ງານຖັດໄປໃຫ້ເປັນ `tabindex="0"`.
3. **ລາຍການທີ່ຖືກເລືອກຖືກ disabled ຫຼື unmount ແບບໄດນາມິກ:** ຄ່າການເລືອກຂອງມັນຍັງຄົງຢູ່ຄືເກົ່າໃນ `value` (ຫຼີກລ່ຽງການສູນເສຍຂໍ້ມູນແບບງຽບໆໃນ controlled forms/state) ນອກຈາກຈະຖືກປ່ຽນແປງຜ່ານໂປຣແກຣມ.
4. **ຄ່າ `value` ຊ້ຳກັນໃນ `ToggleGroupItem`:** ປ່ອຍການວິນິດໄສ `devWarn` ໃນ non-production builds; DOM node ທີ່ລົງທະບຽນທຳອິດຈະຊະນະສຳລັບການຈັບຄູ່ focus.
5. **ການປ່ຽນແປງ `type` prop ໃນ runtime:** ການປ່ຽນ `type` (`"single"` ↔ `"multiple"`) ຫຼັງຈາກ mount ຈະປ່ອຍ `devWarn` (ກົງກັບລະບຽບ lifecycle ຂອງ `disclosure/packages/react/src/accordion.tsx`).
6. **ຂອບເຂດທີ່ບໍ່ວົນກັບ (`wrap: false`):** ການກົດ `ArrowRight` ໃນລາຍການທີ່ເປີດໃຊ້ງານສຸດທ້າຍ ຫຼື `ArrowLeft` ໃນລາຍການທີ່ເປີດໃຊ້ງານທຳອິດ ຈະຮັກສາ focus ໄວ້ທີ່ລາຍການຂອບ ແລະ ປ້ອງກັນການເລື່ອນເລີ່ມຕົ້ນ.
7. **ກຸ່ມທີ່ມີລາຍການດຽວ:** `wrap` ແລະ ປຸ່ມລູກສອນຈະຮັກສາ focus ໄວ້ທີ່ລາຍການດຽວທີ່ເປີດໃຊ້ງານນັ້ນໂດຍບໍ່ມີຂໍ້ຜິດພາດ.

---

## 6. Cross-Framework Adapter API Surface

ທຸກ adapters ຫຸ້ມຫໍ່ `@zealakit/toggle` ແລະ ເປີດເຜີຍຮູບແບບ component/hook/binding ທີ່ເໝາະສົມກັບ framework ນັ້ນໆ ກົງກັບ `disclosure`, `pattern-input`, ແລະ `omniselect`:

| Package | Public Exports | State / Model Binding |
| --- | --- | --- |
| **`@zealakit/toggle`** | `createSwitchController`, `createToggleButtonController`, `createToggleGroupController`, `createSwitchState`, `switchReducer`, `getSwitchProps`, `getSwitchThumbProps`, `getSwitchInputProps`, `createToggleButtonState`, `toggleButtonReducer`, `getToggleButtonProps`, `createToggleGroupState`, `toggleGroupReducer`, `getToggleGroupProps`, `getToggleGroupItemProps`, `isToggleSelected`, `nextSingleToggleValue`, `nextMultipleToggleValue`, `ATTR_*`, `TOGGLE_SLOTS`, `boolAttr`, `toReactProps`, `ToggleOptionsError` | Observable `Store<S>` + `createControllable<T>` |
| **`@zealakit/toggle-vanilla`** | `createToggle(options?)` (`refresh()`, `destroy()`), `initSwitch(root, options?)`, `initToggleButton(root, options?)`, `initToggleGroup(root, options?)` | Imperative options (`onCheckedChange`, ແລະອື່ນໆ) + declarative markup `[data-toggle-switch]`, `[data-toggle-button]`, `[data-toggle-group]` |
| **`@zealakit/toggle-react`** | `Switch`, `SwitchThumb` (`Switch.Thumb`), `ToggleButton`, `ToggleGroup`, `ToggleGroupItem` (`ToggleGroup.Item`), `useSwitch`, `useToggleButton`, `useToggleGroup` | React props (`checked` / `defaultChecked` / `onCheckedChange`, `pressed` / `defaultPressed` / `onPressedChange`, `value` / `defaultValue` / `onValueChange`) |
| **`@zealakit/toggle-vue`** | `Switch`, `SwitchThumb`, `ToggleButton`, `ToggleGroup`, `ToggleGroupItem`, context keys (`SwitchContextKey`, `ToggleGroupContextKey`) | Vue `v-model` (`modelValue` / `checked` + `update:checked`, `pressed` + `update:pressed`, `value` + `update:value`) + ເຫດການ `*Change` (ກົງກັບ `disclosure/packages/vue/src/accordion.ts`) |
| **`@zealakit/toggle-svelte`** | `Switch`, `SwitchThumb`, `ToggleButton`, `ToggleGroup`, `ToggleGroupItem`, context helpers | Svelte 5 runes ພ້ອມ props `$bindable()` (`bind:checked`, `bind:pressed`, `bind:value`) + callbacks `on*Change` |

---

## 7. Master `data-*` Styling & Testing Contract

ທຸກຄ່າຄົງທີ່ຂ້າງລຸ່ມນີ້ຖືກກຳນົດຄັ້ງດຽວໃນ `packages/core/src/attributes/names.ts` (ສະທ້ອນ `notice/packages/core/src/attributes/names.ts`):

| Attribute | Values | Elements | Purpose |
| --- | --- | --- | --- |
| `data-slot` | `"switch"`, `"switch-thumb"`, `"switch-input"`, `"toggle"`, `"toggle-group"`, `"toggle-group-item"` | ທຸກສ່ວນ | ຕົວເຊື່ອມຕໍ່ styling & E2E selector ທີ່ໝັ້ນຄົງ |
| `data-state` | `"checked" \| "unchecked"` (`Switch`, `SwitchThumb`), `"on" \| "off"` (`ToggleButton`, `ToggleGroupItem`) | controls & thumbs ທີ່ມີສະຖານະ | selector ສະຖານະທາງສາຍຕາຫຼັກ |
| `data-orientation` | `"horizontal" \| "vertical"` | `ToggleGroup`, `ToggleGroupItem` | ຕົວເຊື່ອມຕໍ່ແກນ layout |
| `data-checked` | `""` (ມີຢູ່ເມື່ອ `true`, ລະເວັ້ນເມື່ອ `false`) | `Switch`, `SwitchThumb` | attribute selector ແບບຫຍໍ້ |
| `data-disabled` | `""` (ມີຢູ່ເມື່ອ `true`) | controls & thumbs ທັງໝົດ | ການຈັດຮູບແບບ disabled |
| `data-readonly` | `""` (ມີຢູ່ເມື່ອ `true`) | `Switch`, `SwitchThumb` | ການຈັດຮູບແບບ read-only |
| `data-required` | `""` (ມີຢູ່ເມື່ອ `true`) | `Switch`, `SwitchThumb` | ການຈັດຮູບແບບຕົວຊີ້ບອກ required |
| `data-invalid` | `""` (ມີຢູ່ເມື່ອ `true`) | `Switch`, `SwitchThumb` | ການຈັດຮູບແບບ validation error |
| `data-hovered` | `""` (ມີຢູ່ເມື່ອ non-touch hover) | `Switch`, `SwitchThumb`, `ToggleButton`, `ToggleGroupItem` | ການຈັດຮູບແບບ pointer hover |
| `data-pressed` | `""` (ມີຢູ່ໃນລະຫວ່າງການກົດ pointer/Space ຄ້າງໄວ້) | `Switch`, `SwitchThumb`, `ToggleButton`, `ToggleGroupItem` | ຜົນຕອບຮັບການກົດຊົ່ວຄາວ |
| `data-focus-visible` | `""` (ມີຢູ່ເມື່ອ focus ພາຍໃຕ້ modality `"keyboard"`) | `Switch`, `ToggleButton`, `ToggleGroupItem` | ວົງແຫວນ keyboard focus ຜ່ານ modality ຂອງ `@zealakit/ui-engine` |

---

## 8. Error Handling & Dev Diagnostics

1. **`ToggleOptionsError`** (typed `Error` subclass ໃນ `packages/core/src/shared/errors.ts`, ສະທ້ອນ `pattern-input`):
   - ຖືກໂຍນແບບ synchronous ເມື່ອ structural options ບໍ່ຖືກຕ້ອງ:
     - `type` ຂອງ `ToggleGroup` ບໍ່ແມ່ນ `"single"`, `"multiple"`, ຫຼື `undefined`.
     - `orientation` ຂອງ `ToggleGroup` ບໍ່ແມ່ນ `"horizontal"`, `"vertical"`, ຫຼື `undefined`.
     - `type: "multiple"` ຂອງ `ToggleGroup` ໄດ້ຮັບ `value` ຫຼື `defaultValue` ທີ່ບໍ່ແມ່ນ array.
     - `type: "single"` ຂອງ `ToggleGroup` ໄດ້ຮັບ `value` ຫຼື `defaultValue` ທີ່ເປັນ array.
2. **ຄຳເຕືອນ Dev ທີ່ບໍ່ຮ້າຍແຮງ (`devWarn`, ປ້ອງກັນດ້ວຍ `process.env.NODE_ENV !== "production"`):**
   - ການສະຫຼັບລະຫວ່າງ props ແບບ controlled ແລະ uncontrolled ກາງຄັນ (`createControllable`).
   - ຄ່າ `value` ຊ້ຳກັນທີ່ລົງທະບຽນລະຫວ່າງ `ToggleGroupItem` ທີ່ຢູ່ຄຽງຂ້າງກັນ.
   - ການປ່ຽນ `type` ຂອງ `ToggleGroup` ຫຼັງຈາກ mount.
   - ຂາດ accessible name ໃນ DOM attach (`!el.textContent?.trim() && !el.hasAttribute("aria-label") && !el.hasAttribute("aria-labelledby")`).

---

## 9. Verification & Test Plan

### 9.1 Layered Automated Test Suites

| Layer | Runner & Environment | Scope |
| --- | --- | --- |
| **Pure Core Unit Tests** | `node --test packages/core/tests/*.test.ts` (ບໍ່ມີ DOM) + `tsc -p packages/core/tsconfig.pure.json --noEmit` | State machines, `switchReducer`, `toggleButtonReducer`, `toggleGroupReducer`, `nextSingleToggleValue`, `nextMultipleToggleValue`, prop getters, `ToggleOptionsError`. |
| **Core DOM Attach Tests** | `node --import ./tests/setup.ts --test packages/core/tests/dom/*.test.ts` (`happy-dom`) | `attach-switch`, `attach-toggle-button`, `attach-toggle-group` (ການເຊື່ອມຕໍ່ `createRovingFocus`, ລູກສອນ RTL, ການຂ້າມລາຍການ disabled, ການສົ່ງ/reset/validation ຂອງ `<form>`, modality `data-focus-visible`, ການປ້ອງກັນ IME composition). |
| **Adapter Parity Tests** | `node --import ./tests/setup.ts --test packages/{vanilla,react,vue,svelte}/tests/*.test.ts` ກັບ `dist/` ທີ່ build ແລ້ວ | Testing Library React, `@vue/test-utils`, ການທົດສອບ mount/bind ຂອງ Svelte 5, `refresh()`/`destroy()` ຂອງ Vanilla `createToggle`. |
| **Shared Compliance Matrices (`tests/step-1b/`)** | `node --test tests/step-1b/*.test.ts` | `apg-matrix.json` (ຄອບຄຸມ 100% ໃນທຸກ 4 adapters), `hydration-matrix.json` (SSR HTML -> client hydrate ໂດຍບໍ່ມີ mismatch), `nesting-matrix.json` (`ToggleGroup` ຊ້ອນກັນ, `Switch` ພາຍໃນ `<form>`). |
| **Accessibility Audit** | `axe-core` ພາຍໃນການທົດສອບ adapter + Playwright E2E | 0 ຂໍ້ລະເມີດໃນທຸກສະຖານະ (`checked`/`unchecked`, `on`/`off`, `disabled`, `readOnly`, `required`/`invalid`, `horizontal`/`vertical`). |
| **Manual Assistive Tech Matrix** | VoiceOver (macOS Safari) + NVDA (Windows Firefox/Chrome) | ກວດສອບການປະກາດ `role="switch"` ("on"/"off"), `aria-readonly`, `aria-pressed`, ແລະ ການເຄື່ອນຍ້າຍ focus ດ້ວຍລູກສອນຂອງ `ToggleGroup` ໂດຍບໍ່ເລືອກໂດຍບໍ່ຕັ້ງໃຈ. |

### 9.2 Repository Gate Commands (`pnpm check`)

ສະທ້ອນ `disclosure/package.json` ແລະ `ui-engine/package.json`:

1. `pnpm build` (`tsc` ສຳລັບ core/vanilla/react/vue; `svelte-package` ສຳລັບ svelte)
2. `pnpm typecheck` (`tsconfig.json`, `tests/tsconfig.json`, `packages/core/tsconfig.pure.json`, `svelte-check`)
3. `pnpm test` + `pnpm test:step-1b`
4. `pnpm lint` (`oxlint`) + `pnpm format:check` (`oxfmt --check`)
5. `pnpm check:engine-usage` (`G1`: `@zealakit/ui-engine` ແບບ peer ເທົ່ານັ້ນ, ບໍ່ມີ live regions ຊ້ຳຊ້ອນ ຫຼື global registries)
6. `pnpm check:dom-private` (`G4`: `packages/core/src/dom` ບໍ່ມີໃນ `exports` ແລະ `files`)
7. `pnpm check:html-sinks` (`NS3`), `pnpm check:internal-leak`, `pnpm check:file-names` (`X30`), `pnpm check:isolation` (`X36`), `pnpm check:size-regression` (`X31`)
8. `pnpm readme:check` & `pnpm release:check`

---

## 10. Grounded Sibling Reference Index & Open Design Decisions

| Topic | Sibling Grounding Reference |
| --- | --- |
| 5-package monorepo, `oxlint`/`oxfmt`, `tsconfig.base.json`, ດ່ານກວດສອບ `pnpm check` | `disclosure/package.json`, `disclosure/tsconfig.base.json`, `disclosure/.oxlintrc.json`, `disclosure/scripts/*` |
| ສັນຍາ peer `@zealakit/ui-engine` (`^1.0.0-beta.3`, public entries ເທົ່ານັ້ນ) | `ui-engine/package.json`, `ui-engine/specs/ui-engine-spec.md`, `disclosure/scripts/check-engine-usage.mjs` |
| Roving focus, IME guard, primary pointer, modality, announcer, IDs | `ui-engine/src/keyboard/roving-focus.ts`, `ui-engine/src/keyboard/composition-guard.ts`, `ui-engine/src/pointer/is-primary-pointer.ts`, `ui-engine/src/internal/focus/modality.ts`, `ui-engine/src/announcer/announce.ts`, `ui-engine/src/id/index.ts` |
| Pure core + `tsconfig.pure.json` + `contract.ts` + `prop-getters.ts` | `pattern-input/packages/core/tsconfig.pure.json`, `pattern-input/packages/core/src/contract.ts`, `pattern-input/packages/core/src/otp/prop-getters.ts` |
| `Store<S>`, `createControllable<T>`, `compareDomOrder`, `visuallyHiddenStyle`, hidden `<form>` reset/validation | `omniselect/packages/core/src/store/store.ts`, `omniselect/packages/core/src/store/controllable.ts`, `omniselect/packages/core/src/dom-order.ts`, `omniselect/packages/core/src/form.ts`, `omniselect/packages/react/src/select/root.tsx` |
| `data-slot`, `boolAttr` (`"" \| undefined`), single-source `attributes/names.ts` | `disclosure/packages/react/src/accordion.tsx`, `notice/packages/core/src/attributes/names.ts` |
| Pure single/multiple value reducer | `disclosure/packages/core/src/accordion-value.ts` |
| ລະບຽບການ adapter (React compound, Vue TS-only `defineComponent` + `h()`, Svelte 5 runes, Vanilla `create*`) | `disclosure/packages/react/src/accordion.tsx`, `disclosure/packages/vue/src/accordion.ts`, `disclosure/packages/svelte/src/accordion.svelte`, `disclosure/packages/vanilla/src/create-disclosure.ts` |

### Open Design Decisions to Confirm Before Implementation

1. **ການເຜີຍແຜ່ແພັກເກັດ Core ທຽບກັບ ການ Vendor:** ຂໍ້ກຳນົດນີ້ຮັກສາ `@zealakit/toggle` ໃຫ້ເຜີຍແຜ່ (`"private": false`) ແລະ ອ້າງອີງຜ່ານ `peerDependencies: { "@zealakit/toggle": "workspace:^" }`, ກົງກັບ `pattern-input`, `notice`, `overlay`, ແລະ `disclosure/packages/core/package.json`. ຖ້າທີມມັກການ vendor ແບບສ່ວນຕົວເຂົ້າໃນ `dist/vendor/core` (ຕາມທີ່ອະທິບາຍໃນ `disclosure/.agents/AGENTS.md`), ໃຫ້ອັບເດດ `packages/core/package.json` ເປັນ `"private": true` ແລະ ເພີ່ມ `scripts/vendor-core.mjs` ກ່ອນ Phase 3.
2. **ຊື່ Prop ການຍົກເລີກການເລືອກໃນໂໝດດ່ຽວ:** `deselectable?: boolean` (ຄ່າເລີ່ມຕົ້ນ `true`) ຖືກລະບຸໄວ້ທີ່ນີ້ສຳລັບ `ToggleGroup` (ເໝາະສົມກັບປຸ່ມຫຼາຍກວ່າ `collapsible` ຂອງ `Accordion`). ໃຫ້ຢືນຢັນວ່າຕ້ອງການ `deselectable` ຫຼື `allowEmpty` ໃນທົ່ວເອກະສານ Zealakit.
3. **ການເຂົ້າຮ່ວມ Form ຂອງ `ToggleGroup`:** ເລື່ອນໄປ v1.1 ເພື່ອຮັກສາ v1 core ໃຫ້ກະທັດຮັດ (`size-baseline.json`); ຖ້າຈຳເປັນສຳລັບ v1, ໃຫ້ເພີ່ມ props `name`/`form` ທີ່ສະທ້ອນການ render `<input>` ທີ່ເຊື່ອງໄວ້ຂອງ `omniselect`.
