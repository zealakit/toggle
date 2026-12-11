# Technical & Behavioral Specification — `@zealakit/toggle`

Diese Spezifikation definiert Architektur, Abhängigkeitsverträge, Zustandsmaschinen, Prop-/Event-APIs, Barrierefreiheitsregeln, `data-*`-Styling-Verträge, Randfälle und den Verifikationsplan für das Zealakit-`toggle`-Monorepo (`@zealakit/toggle` sowie dessen Vanilla-, React-, Vue- und Svelte-Adapter).

Jede Verzeichniskonvention, TypeScript-Regel, jedes Attributformat und jede `@zealakit/ui-engine`-Integration basiert auf bestehenden Schwesterpaketen im Workspace.

---

## 1. Repository & Directory Structure

### 1.1 Monorepo Layout

Spiegelt das 5-Paket-Layout wider, das in `disclosure`, `notice`, `overlay`, `omniselect`, `pattern-input` und `treeview` verwendet wird:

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

Alle Dateinamen und Ordner folgen strikt `kebab-case` (`X30`), mit Ausnahme von `.svelte`-Komponentendateien, bei denen der Dateiname der exportierten Komponente entspricht (`PascalCase.svelte` oder `kebab-case.svelte`; `disclosure/packages/svelte/src/` verwendet `kebab-case.svelte` wie `accordion-item.svelte`, was `KEBAB` ebenfalls ohne Ausnahmeregelung erfüllt).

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
Spiegelt `disclosure/packages/vue/src/` wider: **ausschließlich TypeScript-Dateien (`defineComponent` + `h()`), null `.vue`-SFCs**.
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
Spiegelt `disclosure/packages/svelte/src/` wider: Svelte-5-Runes (`$props`, `$bindable`, `$state`, `$derived`), kompiliert über `svelte-package -i src -o dist`.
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

| Paket | `"private"` | `"dependencies"` | `"peerDependencies"` | `"sideEffects"` |
| --- | --- | --- | --- | --- |
| `@zealakit/toggle` | `false` | `{}` | `@zealakit/ui-engine`: `^1.0.0-beta.2` | `false` |
| `@zealakit/toggle-vanilla` | `false` | `{}` | `@zealakit/toggle`: `workspace:^`, `@zealakit/ui-engine`: `^1.0.0-beta.2` | `false` |
| `@zealakit/toggle-react` | `false` | `{}` | `@zealakit/toggle`: `workspace:^`, `@zealakit/ui-engine`: `^1.0.0-beta.2`, `react`: `^18.0.0 \|\| ^19.0.0`, `react-dom`: `^18.0.0 \|\| ^19.0.0` | `false` |
| `@zealakit/toggle-vue` | `false` | `{}` | `@zealakit/toggle`: `workspace:^`, `@zealakit/ui-engine`: `^1.0.0-beta.2`, `vue`: `^3.5.0` | `false` |
| `@zealakit/toggle-svelte` | `false` | `{}` | `@zealakit/toggle`: `workspace:^`, `@zealakit/ui-engine`: `^1.0.0-beta.2`, `svelte`: `^5.20.0` | `["**/*.svelte"]` |

Alle Pakete setzen `"type": "module"`, `"engines": { "node": ">=20" }`, `"publishConfig": { "access": "public" }` und deklarieren `@zealakit/ui-engine` (`^1.0.0-beta.2`) sowie `happy-dom` (`^21.0.4`) in `devDependencies` für Build und Tests.

### 2.2 `@zealakit/ui-engine` Public Import Surface

`toggle` importiert **ausschließlich** aus öffentlichen Einstiegspunkten von `@zealakit/ui-engine` (verifiziert gegen `ui-engine/package.json` und `ui-engine/src/`). `@zealakit/ui-engine/internal` wird **nicht** verwendet, wodurch der Peer-Bereich auf `^1.0.0-beta.2` (`X23`) bleiben kann.

| Einstiegspunkt | Importierte Symbole | Verwendet von | Zweck |
| --- | --- | --- | --- |
| `@zealakit/ui-engine` | `createId` | Vanilla-Adapter / imperative DOM-Binder | Erzeugt seitenweit eindeutige IDs (`"zealakit-toggle-<n>"`), wenn kein Framework-`useId()` oder Konsumenten-`id` vorhanden ist |
| `@zealakit/ui-engine` | `announce`, `type Politeness` | `Switch`, `ToggleButton`, `ToggleGroup` | Sendet optionale höfliche Screenreader-Statusansagen über die einzige seitenweite Live-Region (`D10`) |
| `@zealakit/ui-engine` | `focusElement` | `Switch` (`onInvalid`-Validierung) | Verschiebt den DOM-Fokus sicher auf den Switch-Button, wenn das versteckte `<input>` bei nativer Einschränkungsvalidierung fehlschlägt |
| `@zealakit/ui-engine` | `getModality`, `subscribeModality`, `type Modality`, `type Cleanup` | `dom/attach-*.ts` | Verfolgt `"keyboard"`- vs. `"pointer"`-Modalität, um `data-focus-visible` konsistent über alle Zealakit-Pakete hinweg zu steuern |
| `@zealakit/ui-engine/keyboard` | `createRovingFocus`, `type RovingFocusHandle`, `type RovingFocusOptions`, `type RovingOrientation`, `type RovingDirection` | `dom/attach-toggle-group.ts` | Verwaltet Pfeiltastennavigation, RTL-`dir`-Umkehr, `Home`/`End`, optionales `wrap`, Überspringen deaktivierter Elemente und einzelnen `tabindex="0"`-Roving-Tab-Stopp |
| `@zealakit/ui-engine/keyboard` | `isImeComposing` | `dom/attach-*.ts`, Adapter | Verhindert die Verarbeitung von `Enter`/`Space`/Pfeiltasten während einer aktiven IME-Kompositionssitzung |
| `@zealakit/ui-engine/pointer` | `isPrimaryPointer` | `dom/attach-*.ts`, Adapter | Filtert nicht-primäre Maustasten (`event.button !== 0`) und sekundäre Zeiger bei `pointerdown` heraus |

### 2.3 Architectural & Styling Decoupling Boundaries

1. **Null visuelle Stile (`BR-ARC-04`):** Weder `@zealakit/toggle` noch irgendein Adapter liefert `.css`-Dateien, Theme-Variablen, Icon-SVGs oder Layout-Klassen aus. Die gesamte visuelle Darstellung wird extern über `data-slot`, `data-state`, `data-orientation` und boolesche `data-*`-Attribute gesteuert.
2. **Einziger zulässiger Inline-Stil:** `visuallyHiddenStyle` (definiert in `packages/core/src/shared/form.ts`, entsprechend `omniselect/packages/core/src/form.ts`) wird ausschließlich auf das versteckte `<input type="checkbox">` innerhalb von `Switch` angewendet, wenn die Formularbeteiligung aktiv ist, damit Browser-Validierungs-Tooltips und `FormData` funktionieren, ohne Layout-Platz zu beanspruchen.
3. **Null verbotene Senken (`NS3`) & private DOM-Isolation (`NQ6`):**
   - `packages/core/src/index.ts` muss unter `tsconfig.pure.json` (`"lib": ["ES2022"]`, ohne `src/dom` und `src/attach`) kompilieren.
   - `packages/core/package.json` `"exports"` legt `.` und `./attach` (sowie `./package.json`) offen; `src/dom/` wird niemals exportiert oder in `files` aufgeführt.
   - Adapter erstellen niemals eigene `aria-live`-Regionen (`NQ2`) oder `Symbol.for("@zealakit/...")`-Registries (`NQ2`).

---

## 3. Component Specification: `Switch`

### 3.1 Anatomy & DOM Elements

- **`Switch` (`data-slot="switch"`):** Natives `<button type="button" role="switch">`.
- **`SwitchThumb` (`data-slot="switch-thumb"`):** Optionales dekoratives Kind `<span aria-hidden="true">`, das `data-state`, `data-disabled`, `data-readonly`, `data-hovered`, `data-pressed` und `data-checked` des übergeordneten Switch spiegelt.
- **Verstecktes Formular-Input (`data-slot="switch-input"`):** Visuell verstecktes `<input type="checkbox" tabIndex={-1} aria-hidden="true" style={visuallyHiddenStyle}>`, das **nur** gerendert wird, wenn `name !== undefined || required === true || form !== undefined`.

### 3.2 State Machine

`SwitchState` trennt **persistenten Wertzustand** (`checked`), **Validierungszustand** (`invalid`, `invalidProp`) und **transiente Interaktionsflags** (`hovered`, `pressed`, `focused`, `focusVisible`):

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

**Regeln für transiente Interaktionszustände:**
- `POINTER_ENTER` (`pointerType !== "touch"` und `!disabled`): setzt `hovered = true`. Touch-Zeiger setzen niemals `hovered = true` (verhindert hängenbleibendes mobiles Hover).
- `POINTER_LEAVE` / `BECOME_DISABLED`: setzt `hovered = false`, `pressed = false`.
- `POINTER_DOWN` (`isPrimaryPointer` und `!disabled` und `!readOnly`): setzt `pressed = true`.
- `POINTER_UP` / `POINTER_CANCEL` / `BLUR`: setzt `pressed = false`.
- `KEY_DOWN` (`Space` wenn `!disabled && !readOnly && !repeat && !isImeComposing`): setzt `pressed = true`.
- `KEY_UP` (`Space`): setzt `pressed = false` und löst `TOGGLE` aus (sofern nicht abgebrochen oder `disabled`/`readOnly`).
- `FOCUS`: setzt `focused = true`, `focusVisible = (getModality() === "keyboard")`.
- `BLUR`: setzt `focused = false`, `focusVisible = false`, `pressed = false`.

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

| Eingabe | Bedingung | Verhalten |
| --- | --- | --- |
| `Tab` / `Shift+Tab` | `!disabled` | Fokussiert/verlässt `<button role="switch">`. **`readOnly`-Schalter bleiben tabbbar** (`aria-readonly="true"`). |
| `Space` (`keydown`) | `!disabled && !readOnly && !event.repeat && !isImeComposing(event)` | Ruft `event.preventDefault()` auf (verhindert Seiten-Scrollen und unterdrückt doppelte native `<button>`-Klicksynthese bei Behandlung auf `keyup`, oder siehe Hinweis zum einmaligen Auslösen unten) und setzt `pressed = true`. |
| `Space` (`keyup`) | `!disabled && !readOnly && pressed` | Setzt `pressed = false` zurück und schaltet `checked` um. |
| `Enter` (`keydown`) | `!disabled && !readOnly && !event.repeat && !isImeComposing(event)` | Ruft `event.preventDefault()` auf (verhindert das Absenden eines umschließenden `<form>` und native Klicksynthese) und schaltet `checked` sofort um. |
| `Click` (`click`) | `!event.defaultPrevented && !disabled && !readOnly` | Schaltet `checked` um (behandelt Mausklick, Touch-Tap und `<label htmlFor>`-Aktivierung). Hinweis: Wenn `Space`/`Enter` konsequent das Standardverhalten auf `keydown`/`keyup` verhindern, feuert ein synthetisches `click` nicht doppelt. |
| `Space` / `Enter` / `Click` | `disabled || readOnly` | `Space`/`Enter` ruft bei `readOnly` dennoch `event.preventDefault()` auf, damit die Seite nicht scrollt oder ein Formular absendet; der Zustand ändert sich **nicht** und `onCheckedChange` wird **nicht** aufgerufen. |

> **Invariante zur Verhinderung von Doppel-Umschaltungen:** Da `Switch` ein `<button type="button">` rendert, synthetisieren Browser nativ ein `click`-Ereignis bei `Space` `keyup` und `Enter` `keydown`, sofern dies nicht verhindert wird. Daher:
> - `Enter` `keydown` ruft `event.preventDefault()` auf und führt `toggle()` genau einmal aus.
> - `Space` `keydown` ruft `event.preventDefault()` auf (verhindert Scrollen) und setzt `pressed = true`; `Space` `keyup` ruft `event.preventDefault()` auf und führt `toggle()` genau einmal aus (und setzt `pressed = false` zurück). Natives `click` wird nur bei Zeigerklicks und `<label>`-Klickweiterleitung erreicht.

### 3.5 HTML Form Submission, Constraint Validation & Reset

1. **Formularübermittlung (`FormData`):**
   - Wenn `checked === true` und `!disabled`, hat das versteckte `<input type="checkbox">` `checked = true` und übermittelt `name=value` (`value` standardmäßig `"on"`).
   - Wenn `checked === false` oder `disabled === true`, wird für `name` nichts übermittelt (Standardverhalten einer HTML-Checkbox).
   - Wenn `readOnly === true` und `!disabled`, darf das versteckte `<input type="checkbox">` **NICHT** das HTML-Attribut `disabled` erhalten, sodass `readOnly`-Schalter weiterhin ihren aktivierten Wert in `FormData` übermitteln.
2. **Einschränkungsvalidierung (`required` & `invalid`):**
   - Die versteckte Checkbox trägt `required={required}` (sofern nicht `disabled`).
   - Beim `invalid`-Ereignis der versteckten Checkbox (ausgelöst bei `form.checkValidity()` / `form.reportValidity()` / Submit, wenn `required && !checked`):
     1. Internes `state.invalid = true` setzen.
     2. `focusElement(switchButtonElement)` aus `@zealakit/ui-engine` aufrufen (sodass der Fokus auf dem sichtbaren Switch-Button landet und nicht auf dem versteckten `tabIndex={-1}`-Input).
   - Wenn der Benutzer anschließend `checked` auf `true` umschaltet, wird internes `state.invalid` auf `false` zurückgesetzt. Externes `invalidProp` wird durch interne Interaktion niemals zurückgesetzt.
   - Bereitgestellter Ungültigkeitszustand: `isInvalid = state.invalid || state.invalidProp`.
3. **Formular-Reset (`<form>`-`reset`-Ereignis):**
   - Einen `reset`-Event-Listener an `hiddenInput.form` anhängen (entsprechend `omniselect/packages/react/src/select/root.tsx:304`).
   - Innerhalb von `queueMicrotask(() => controller.reset())`:
     - Unkontrolliert: setzt `checked` auf `defaultChecked` zurück (löscht internes `invalid`) und ruft `onCheckedChange(defaultChecked)` auf, falls sich der Wert geändert hat.
     - Kontrolliert: mutiert den internen kontrollierten Wert nicht direkt, löscht internes `invalid` und ruft `onCheckedChange(defaultChecked)` auf, falls `checked !== defaultChecked`.

### 3.6 Screen-Reader Announcements

- Native Semantik hat Vorrang: `role="switch"` + `aria-checked="true" | "false"` lässt Screenreader die Switch-Rolle und Zustandsübergänge beim Umschalten nativ ansagen.
- Wenn `announce` konfiguriert ist (`true`, eine Zeichenkette oder `(checked) => string`):
  - `true` gibt einen knappen Standardstatus aus (z. B. `"On"` / `"Off"` oder eine vom Konsumenten über Callback lokalisierte Zeichenkette).
  - Ruft `announce(message, { politeness: options.announcePoliteness ?? "polite" })` aus `@zealakit/ui-engine` auf.
  - Erstellt niemals eine komponentenlokale `aria-live`-Region (`NQ2`).

### 3.7 `Switch` ARIA & `data-*` Attribute Contract

| Attribut | Ziel | Wert | Bedingung |
| --- | --- | --- | --- |
| `type` | `Switch` | `"button"` | Immer |
| `role` | `Switch` | `"switch"` | Immer |
| `aria-checked` | `Switch` | `"true" \| "false"` | Immer |
| `aria-readonly` | `Switch` | `"true"` | Wenn `readOnly === true` (sonst ausgelassen) |
| `aria-required` | `Switch` | `"true"` | Wenn `required === true` (sonst ausgelassen) |
| `aria-invalid` | `Switch` | `"true"` | Wenn `isInvalid === true` (sonst ausgelassen) |
| `disabled` | `Switch` | `true` / `""` | Wenn `disabled === true` (sonst ausgelassen) |
| `data-slot` | `Switch` / `SwitchThumb` / Input | `"switch"` / `"switch-thumb"` / `"switch-input"` | Immer |
| `data-state` | `Switch` & `SwitchThumb` | `"checked" \| "unchecked"` | Immer |
| `data-checked` | `Switch` & `SwitchThumb` | `""` | Wenn `checked === true` (sonst ausgelassen) |
| `data-disabled` | `Switch` & `SwitchThumb` | `""` | Wenn `disabled === true` (sonst ausgelassen) |
| `data-readonly` | `Switch` & `SwitchThumb` | `""` | Wenn `readOnly === true` (sonst ausgelassen) |
| `data-required` | `Switch` & `SwitchThumb` | `""` | Wenn `required === true` (sonst ausgelassen) |
| `data-invalid` | `Switch` & `SwitchThumb` | `""` | Wenn `isInvalid === true` (sonst ausgelassen) |
| `data-hovered` | `Switch` & `SwitchThumb` | `""` | Wenn `hovered === true` (sonst ausgelassen) |
| `data-pressed` | `Switch` & `SwitchThumb` | `""` | Wenn `pressed === true` (sonst ausgelassen) |
| `data-focus-visible` | `Switch` | `""` | Wenn `focusVisible === true` (sonst ausgelassen) |

### 3.8 `Switch` Edge Cases

- **Übergang kontrolliert ↔ unkontrolliert:** Warnt einmal im Dev-Modus (`devWarn`), wenn `checked` nach dem Mount zwischen `undefined` und `boolean` wechselt (entspricht `omniselect/packages/core/src/store/controllable.ts`).
- **Ablehnung im kontrollierten Modus:** Wenn `checked={false}` kontrolliert ist und `onCheckedChange` `checked` nicht aktualisiert, bleiben `aria-checked` und das versteckte `<input>` auf `false` (spiegeln strikt die kontrollierte Wahrheit wider).
- **`<label htmlFor={id}>`-Kopplung:** Das Übergeben von `id` setzt `id` auf `<button role="switch">` (niemals auf das versteckte `<input>`), sodass ein Klick auf `<label>` den Switch-Button sauber ohne Doppel-Umschalten anklickt.
- **`disabled` + `required`:** Deaktivierte Schalter können nicht umgeschaltet werden und sind von der nativen Einschränkungsvalidierung ausgeschlossen.
- **`readOnly` + `required`:** Wenn `readOnly={true}`, `required={true}` und `checked={false}`, schlägt die Formularvalidierung wie erwartet fehl und `focusElement(switchButton)` fokussiert den Button.
- **SSR-Sicherheit:** Das initiale Rendering berechnet `focusVisible = false`, `hovered = false`, `pressed = false`, ohne `window` oder `document` zu berühren.

---

## 4. Component Specification: `ToggleButton`

### 4.1 Anatomy & DOM Elements

- **`ToggleButton` (`data-slot="toggle"`):** Natives `<button type="button">` mit `aria-pressed`.

### 4.2 State Machine

`ToggleButton` isoliert explizit **persistente Auswahl** (`pressed`) von **transienter Interaktion** (`activePress`, `hovered`, `focused`, `focusVisible`):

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

*(Orthogonale transiente Flags `hovered`, `activePress`, `focused`, `focusVisible` wechseln unabhängig von `On`/`Off` und setzen `hovered = false`, `activePress = false` sofort zurück, wenn `disabled` `true` wird, bei `blur` oder bei `pointercancel`.)*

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

- **Tastatur:**
  - `Tab` / `Shift+Tab`: Betritt/verlässt den Button-Fokus (sofern nicht `disabled`).
  - `Space`: `keydown` ruft `event.preventDefault()` auf, setzt `activePress = true` (abgesichert durch `!disabled && !event.repeat && !isImeComposing(event)`); `keyup` ruft `event.preventDefault()` auf, setzt `activePress = false` zurück und schaltet `pressed` um.
  - `Enter`: `keydown` ruft `event.preventDefault()` auf, schaltet `pressed` einmal um (abgesichert durch `!disabled && !event.repeat && !isImeComposing(event)`).
- **Zeiger:**
  - `pointerenter`: setzt `hovered = true` nur wenn `event.pointerType !== "touch"` und `!disabled`.
  - `pointerleave`: setzt `hovered = false` und `activePress = false` zurück.
  - `pointerdown`: setzt `activePress = true` nur wenn `isPrimaryPointer(event)` und `!disabled`.
  - `pointerup` / `pointercancel`: setzt `activePress = false` zurück.
  - `click`: schaltet `pressed` um, wenn `!event.defaultPrevented && !disabled`.

### 4.5 `ToggleButton` ARIA & `data-*` Attribute Contract

| Attribut | Ziel | Wert | Bedingung |
| --- | --- | --- | --- |
| `type` | `ToggleButton` | `"button"` | Immer |
| `aria-pressed` | `ToggleButton` | `"true" \| "false"` | Immer |
| `disabled` | `ToggleButton` | `true` / `""` | Wenn `disabled === true` (sonst ausgelassen) |
| `data-slot` | `ToggleButton` | `"toggle"` | Immer |
| `data-state` | `ToggleButton` | `"on" \| "off"` | Immer (`"on"` wenn `pressed === true`, `"off"` wenn `false`) |
| `data-hovered` | `ToggleButton` | `""` | Wenn `hovered === true` (sonst ausgelassen) |
| `data-pressed` | `ToggleButton` | `""` | Wenn `activePress === true` (sonst ausgelassen) |
| `data-focus-visible` | `ToggleButton` | `""` | Wenn `focusVisible === true` (sonst ausgelassen) |
| `data-disabled` | `ToggleButton` | `""` | Wenn `disabled === true` (sonst ausgelassen) |

> **Wichtige semantische Unterscheidung:** `data-state="on" | "off"` (und `aria-pressed="true" | "false"`) spiegelt die **persistente Auswahl** wider, während `data-pressed=""` den **transienten aktiven Zeiger-/Tastendruck** widerspiegelt. Dies stellt sicher, dass Designer ruhende ausgewählte Buttons unabhängig vom aktiven Druck-Feedback stylen können.

### 4.6 `ToggleButton` Edge Cases

- Ein Konsumenten-`onClick` / `onKeyDown`, das `event.preventDefault()` aufruft, bricht den internen Umschaltübergang ab.
- Das Setzen von `disabled` mitten im Druck (`activePress === true` oder `hovered === true`) löscht `activePress` und `hovered` sofort während des Prop-Syncs.
- Schnelles Gedrückthalten von Space/Enter (`event.repeat === true`) lässt den Zustand nicht oszillieren.
- Der kontrollierte Modus mit unveränderter `pressed`-Prop ignoriert interne Mutation, ruft aber weiterhin `onPressedChange(!pressed)` auf.

---

## 5. Component Specification: `ToggleGroup`

### 5.1 Anatomy & DOM Elements

- **`ToggleGroup` (`data-slot="toggle-group"`):** Container `<div role="group">`, der Auswahlzustand, Ausrichtung und Roving-Focus verwaltet.
- **`ToggleGroupItem` (`data-slot="toggle-group-item"`):** Natives `<button type="button">`, registriert bei seiner zugehörigen `ToggleGroup`, mit `value: string`.

### 5.2 Selection Model & Pure Value Reducers

Gemäß `disclosure/packages/core/src/accordion-value.ts` liegt die reine Auswahllogik in `packages/core/src/toggle-group/value.ts`:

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

**Regel für den erzwungenen Einzelmodus (`deselectable: false`):**
- Wenn `current === itemValue`, gibt `nextSingleToggleValue` `current` zurück; **es findet keine Zustandsmutation statt und kein `onValueChange`-Callback wird ausgelöst** (entsprechend `disclosure/packages/react/src/accordion.tsx:118`).
- Wenn `current` als `null` startet (kein `defaultValue` angegeben), wählt das Drücken eines beliebigen aktivierten Elements dieses Element aus; danach kann das Drücken des ausgewählten Elements nicht wieder zu `null` zurückkehren.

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

`ToggleGroup` delegiert Roving-Focus an `createRovingFocus` aus `@zealakit/ui-engine/keyboard` (`ui-engine/src/keyboard/roving-focus.ts`):

- **An `createRovingFocus` übergebene Konfiguration:**
  - `container`: das `[data-slot="toggle-group"]`-Element
  - `orientation`: `options.orientation ?? "horizontal"`
  - `wrap`: `options.wrap ?? true`
  - `dir`: `options.dir ?? "auto"`
  - `homeEnd`: `true`
  - `items`: gibt verbundene `ToggleGroupItem`-`<button>`-Elemente sortiert nach visueller DOM-Reihenfolge zurück (`compareDocumentPosition`, entsprechend `omniselect/packages/core/src/dom-order.ts` und `disclosure/packages/react/src/accordion.tsx:153`)
  - `isDisabled`: `(item) => item.hasAttribute("disabled") || item.getAttribute("aria-disabled") === "true"`

| Taste | Ausrichtung | Verhalten |
| --- | --- | --- |
| `Tab` / `Shift+Tab` | Beide | Betritt/verlässt die Gruppe über das einzige Element mit `tabindex="0"`. Der initiale Tab-Stopp bevorzugt das erste ausgewählte aktivierte Element; andernfalls das erste aktivierte Element. |
| `ArrowRight` / `ArrowLeft` | `"horizontal"` | Verschiebt den Fokus zum nächsten/vorherigen aktivierten Element (automatisch umgekehrt, wenn `dir` `"rtl"` ist oder berechnetes CSS `direction === "rtl"`). **Wählt NICHT automatisch aus** (`aria-pressed` schaltet nur bei Klick/`Space`/`Enter` um). |
| `ArrowDown` / `ArrowUp` | `"vertical"` | Verschiebt den Fokus zum nächsten/vorherigen aktivierten Element und überspringt deaktivierte Elemente. Beachtet `wrap`. |
| `Home` / `End` | Beide | Springt mit dem Fokus zum ersten / letzten aktivierten Element. |
| `Space` / `Enter` | Beide | Schaltet das fokussierte `ToggleGroupItem` um (unter Beachtung von `type`, `deselectable` und `disabled`). |
| Beliebige Pfeiltaste / `Home` / `End` | Verschachtelte Gruppe | `ToggleGroup` ignoriert Ereignisse, deren Ziel zu einem verschachtelten Nachkommen `[data-slot="toggle-group"]` gehört (und ruft bei Behandlung `stopPropagation()` auf), sodass äußere Gruppen keine innere Navigation stehlen. |

> **Wenn `rovingFocus: false`:** `createRovingFocus` wird nicht angehängt; jedes aktivierte `ToggleGroupItem` behält `tabIndex={0}` in der natürlichen Tab-Reihenfolge bei und behält Gruppenauswahlzustand sowie `data-orientation`.

### 5.6 `ToggleGroup` ARIA & `data-*` Attribute Contract

| Element | Attribut | Wert | Bedingung |
| --- | --- | --- | --- |
| `ToggleGroup` | `role` | `"group"` | Immer |
| `ToggleGroup` | `data-slot` | `"toggle-group"` | Immer |
| `ToggleGroup` | `data-orientation` | `"horizontal" \| "vertical"` | Immer |
| `ToggleGroup` | `data-disabled` | `""` | Wenn Gruppe `disabled === true` |
| `ToggleGroupItem` | `type` | `"button"` | Immer |
| `ToggleGroupItem` | `aria-pressed` | `"true" \| "false"` | Immer |
| `ToggleGroupItem` | `disabled` | `true` / `""` | Wenn `group.disabled \|\| item.disabled` |
| `ToggleGroupItem` | `tabindex` | `0 \| -1` | Verwaltet von `createRovingFocus`, wenn `rovingFocus !== false` |
| `ToggleGroupItem` | `data-slot` | `"toggle-group-item"` | Immer |
| `ToggleGroupItem` | `data-state` | `"on" \| "off"` | Immer |
| `ToggleGroupItem` | `data-orientation` | `"horizontal" \| "vertical"` | Spiegelt übergeordnete Gruppe |
| `ToggleGroupItem` | `data-disabled` | `""` | Wenn `group.disabled \|\| item.disabled` |
| `ToggleGroupItem` | `data-hovered` | `""` | Nicht-Touch-Zeiger-Hover wenn aktiviert |
| `ToggleGroupItem` | `data-pressed` | `""` | Aktives Zeiger-/Space-Halten wenn aktiviert |
| `ToggleGroupItem` | `data-focus-visible` | `""` | Fokus unter Tastaturmodalität |

### 5.7 `ToggleGroup` Edge Cases

1. **Alle Elemente deaktiviert:** Kein Element ist über Pfeiltasten erreichbar; `createRovingFocus` gibt `activeIndex = -1` zurück und setzt `tabindex="-1"` sauber auf allen Elementen ohne Fehler zu werfen.
2. **Fokussiertes Element wird deaktiviert oder unmounted:** Der Adapter ruft `roving.refresh()` im Effekt/DOM-Observer auf; falls das aktuell tabbbare Element deaktiviert oder getrennt wurde, stuft `createRovingFocus` das nächste aktivierte Element auf `tabindex="0"` hoch.
3. **Ausgewähltes Element dynamisch deaktiviert oder unmounted:** Sein Auswahlwert bleibt in `value` erhalten (vermeidet stillen Datenverlust in kontrollierten Formularen/Zuständen), sofern er nicht programmatisch geändert wird.
4. **Doppeltes `value` auf `ToggleGroupItem`:** Gibt eine `devWarn`-Diagnose in Nicht-Produktions-Builds aus; der zuerst registrierte DOM-Knoten gewinnt für die Fokus-Zuordnung.
5. **Laufzeit-Mutation der `type`-Prop:** Das Ändern von `type` (`"single"` ↔ `"multiple"`) nach dem Mount gibt ein `devWarn` aus (entsprechend der Lebenszyklus-Disziplin von `disclosure/packages/react/src/accordion.tsx`).
6. **Nicht-umbrechende Grenze (`wrap: false`):** Das Drücken von `ArrowRight` auf dem letzten aktivierten Element oder `ArrowLeft` auf dem ersten aktivierten Element hält den Fokus auf dem Grenzelement und verhindert Standard-Scrollen.
7. **Gruppe mit einem Element:** `wrap` und Pfeiltasten halten den Fokus fehlerfrei auf diesem einzigen aktivierten Element.

---

## 6. Cross-Framework Adapter API Surface

Alle Adapter umschließen `@zealakit/toggle` und stellen idiomatische Komponenten-/Hook-/Binding-Muster entsprechend `disclosure`, `pattern-input` und `omniselect` bereit:

| Paket | Öffentliche Exporte | Zustands- / Modellbindung |
| --- | --- | --- |
| **`@zealakit/toggle`** | `createSwitchController`, `createToggleButtonController`, `createToggleGroupController`, `createSwitchState`, `switchReducer`, `getSwitchProps`, `getSwitchThumbProps`, `getSwitchInputProps`, `createToggleButtonState`, `toggleButtonReducer`, `getToggleButtonProps`, `createToggleGroupState`, `toggleGroupReducer`, `getToggleGroupProps`, `getToggleGroupItemProps`, `isToggleSelected`, `nextSingleToggleValue`, `nextMultipleToggleValue`, `ATTR_*`, `TOGGLE_SLOTS`, `boolAttr`, `toReactProps`, `ToggleOptionsError` | Beobachtbarer `Store<S>` + `createControllable<T>` |
| **`@zealakit/toggle-vanilla`** | `createToggle(options?)` (`refresh()`, `destroy()`), `initSwitch(root, options?)`, `initToggleButton(root, options?)`, `initToggleGroup(root, options?)` | Imperative Optionen (`onCheckedChange`, usw.) + deklaratives Markup `[data-toggle-switch]`, `[data-toggle-button]`, `[data-toggle-group]` |
| **`@zealakit/toggle-react`** | `Switch`, `SwitchThumb` (`Switch.Thumb`), `ToggleButton`, `ToggleGroup`, `ToggleGroupItem` (`ToggleGroup.Item`), `useSwitch`, `useToggleButton`, `useToggleGroup` | React-Props (`checked` / `defaultChecked` / `onCheckedChange`, `pressed` / `defaultPressed` / `onPressedChange`, `value` / `defaultValue` / `onValueChange`) |
| **`@zealakit/toggle-vue`** | `Switch`, `SwitchThumb`, `ToggleButton`, `ToggleGroup`, `ToggleGroupItem`, Kontext-Keys (`SwitchContextKey`, `ToggleGroupContextKey`) | Vue `v-model` (`modelValue` / `checked` + `update:checked`, `pressed` + `update:pressed`, `value` + `update:value`) + `*Change`-Events (entsprechend `disclosure/packages/vue/src/accordion.ts`) |
| **`@zealakit/toggle-svelte`** | `Switch`, `SwitchThumb`, `ToggleButton`, `ToggleGroup`, `ToggleGroupItem`, Kontext-Helfer | Svelte-5-Runes mit `$bindable()`-Props (`bind:checked`, `bind:pressed`, `bind:value`) + `on*Change`-Callbacks |

---

## 7. Master `data-*` Styling & Testing Contract

Jede untenstehende Konstante ist genau einmal in `packages/core/src/attributes/names.ts` definiert (entsprechend `notice/packages/core/src/attributes/names.ts`):

| Attribut | Werte | Elemente | Zweck |
| --- | --- | --- | --- |
| `data-slot` | `"switch"`, `"switch-thumb"`, `"switch-input"`, `"toggle"`, `"toggle-group"`, `"toggle-group-item"` | Alle Teile | Stabiler Styling- & E2E-Selektor-Hook |
| `data-state` | `"checked" \| "unchecked"` (`Switch`, `SwitchThumb`), `"on" \| "off"` (`ToggleButton`, `ToggleGroupItem`) | Zustandsbehaftete Steuerelemente & Thumbs | Primärer visueller Zustandsselektor |
| `data-orientation` | `"horizontal" \| "vertical"` | `ToggleGroup`, `ToggleGroupItem` | Layout-Achsen-Hook |
| `data-checked` | `""` (vorhanden wenn `true`, ausgelassen wenn `false`) | `Switch`, `SwitchThumb` | Kurzschreibweise für Attributselektor |
| `data-disabled` | `""` (vorhanden wenn `true`) | Alle Steuerelemente & Thumbs | Styling für deaktivierten Zustand |
| `data-readonly` | `""` (vorhanden wenn `true`) | `Switch`, `SwitchThumb` | Styling für Schreibschutz |
| `data-required` | `""` (vorhanden wenn `true`) | `Switch`, `SwitchThumb` | Styling für Pflichtfeld-Indikator |
| `data-invalid` | `""` (vorhanden wenn `true`) | `Switch`, `SwitchThumb` | Styling für Validierungsfehler |
| `data-hovered` | `""` (vorhanden bei Nicht-Touch-Hover) | `Switch`, `SwitchThumb`, `ToggleButton`, `ToggleGroupItem` | Styling für Zeiger-Hover |
| `data-pressed` | `""` (vorhanden während aktivem Zeiger-/Space-Halten) | `Switch`, `SwitchThumb`, `ToggleButton`, `ToggleGroupItem` | Transientes Druck-Feedback |
| `data-focus-visible` | `""` (vorhanden wenn unter `"keyboard"`-Modalität fokussiert) | `Switch`, `ToggleButton`, `ToggleGroupItem` | Tastatur-Fokusring über `@zealakit/ui-engine`-Modalität |

---

## 8. Error Handling & Dev Diagnostics

1. **`ToggleOptionsError`** (typisierte `Error`-Unterklasse in `packages/core/src/shared/errors.ts`, entsprechend `pattern-input`):
   - Synchron ausgelöst bei ungültigen strukturellen Optionen:
     - `ToggleGroup` `type` ist weder `"single"`, `"multiple"` noch `undefined`.
     - `ToggleGroup` `orientation` ist weder `"horizontal"`, `"vertical"` noch `undefined`.
     - `ToggleGroup` `type: "multiple"` erhält ein Nicht-Array als `value` oder `defaultValue`.
     - `ToggleGroup` `type: "single"` erhält ein Array als `value` oder `defaultValue`.
2. **Nicht-fatale Dev-Warnungen (`devWarn`, abgesichert durch `process.env.NODE_ENV !== "production"`):**
   - Wechsel zwischen kontrollierten und unkontrollierten Props mitten im Lebenszyklus (`createControllable`).
   - Doppeltes `value`, das über benachbarte `ToggleGroupItem`s registriert wurde.
   - Ändern von `ToggleGroup` `type` nach dem Mount.
   - Fehlender barrierefreier Name beim DOM-Attach (`!el.textContent?.trim() && !el.hasAttribute("aria-label") && !el.hasAttribute("aria-labelledby")`).

---

## 9. Verification & Test Plan

### 9.1 Layered Automated Test Suites

| Schicht | Runner & Umgebung | Umfang |
| --- | --- | --- |
| **Reine Core-Unit-Tests** | `node --test packages/core/tests/*.test.ts` (ohne DOM) + `tsc -p packages/core/tsconfig.pure.json --noEmit` | Zustandsmaschinen, `switchReducer`, `toggleButtonReducer`, `toggleGroupReducer`, `nextSingleToggleValue`, `nextMultipleToggleValue`, Prop-Getters, `ToggleOptionsError`. |
| **Core-DOM-Attach-Tests** | `node --import ./tests/setup.ts --test packages/core/tests/dom/*.test.ts` (`happy-dom`) | `attach-switch`, `attach-toggle-button`, `attach-toggle-group` (`createRovingFocus`-Integration, RTL-Pfeile, Überspringen deaktivierter Elemente, `<form>`-Submit/Reset/Validierung, Modalität `data-focus-visible`, IME-Kompositions-Guard). |
| **Adapter-Paritätstests** | `node --import ./tests/setup.ts --test packages/{vanilla,react,vue,svelte}/tests/*.test.ts` gegen gebautes `dist/` | Testing Library React, `@vue/test-utils`, Svelte-5-Mount-/Bind-Tests, Vanilla-`createToggle` `refresh()`/`destroy()`. |
| **Gemeinsame Compliance-Matrizen (`tests/step-1b/`)** | `node --test tests/step-1b/*.test.ts` | `apg-matrix.json` (100 % abgedeckt über 4 Adapter), `hydration-matrix.json` (SSR-HTML -> Client-Hydratation ohne Mismatch), `nesting-matrix.json` (verschachtelte `ToggleGroup`, `Switch` in `<form>`). |
| **Barrierefreiheits-Audit** | `axe-core` innerhalb von Adapter-Tests + Playwright-E2E | 0 Verstöße über alle Zustände (`checked`/`unchecked`, `on`/`off`, `disabled`, `readOnly`, `required`/`invalid`, `horizontal`/`vertical`). |
| **Manuelle Assistive-Tech-Matrix** | VoiceOver (macOS Safari) + NVDA (Windows Firefox/Chrome) | Verifizierung der `role="switch"`-Ansage („on“/„off“), `aria-readonly`, `aria-pressed` und Pfeil-Fokusbewegung in `ToggleGroup` ohne versehentliche Auswahl. |

### 9.2 Repository Gate Commands (`pnpm check`)

Spiegelt `disclosure/package.json` und `ui-engine/package.json` wider:

1. `pnpm build` (`tsc` für core/vanilla/react/vue; `svelte-package` für svelte)
2. `pnpm typecheck` (`tsconfig.json`, `tests/tsconfig.json`, `packages/core/tsconfig.pure.json`, `svelte-check`)
3. `pnpm test` + `pnpm test:step-1b`
4. `pnpm lint` (`oxlint`) + `pnpm format:check` (`oxfmt --check`)
5. `pnpm check:engine-usage` (`G1`: nur Peer-`@zealakit/ui-engine`, keine doppelten Live-Regionen oder globalen Registries)
6. `pnpm check:dom-private` (`G4`: `packages/core/src/dom` fehlt in `exports` und `files`)
7. `pnpm check:html-sinks` (`NS3`), `pnpm check:internal-leak`, `pnpm check:file-names` (`X30`), `pnpm check:isolation` (`X36`), `pnpm check:size-regression` (`X31`)
8. `pnpm readme:check` & `pnpm release:check`

---

## 10. Grounded Sibling Reference Index & Open Design Decisions

| Thema | Fundierte Schwester-Referenz |
| --- | --- |
| 5-Paket-Monorepo, `oxlint`/`oxfmt`, `tsconfig.base.json`, `pnpm check`-Gates | `disclosure/package.json`, `disclosure/tsconfig.base.json`, `disclosure/.oxlintrc.json`, `disclosure/scripts/*` |
| `@zealakit/ui-engine`-Peer-Vertrag (`^1.0.0-beta.2`, nur öffentliche Einstiegspunkte) | `ui-engine/package.json`, `ui-engine/specs/ui-engine-spec.md`, `disclosure/scripts/check-engine-usage.mjs` |
| Roving-Focus, IME-Guard, primärer Zeiger, Modalität, Announcer, IDs | `ui-engine/src/keyboard/roving-focus.ts`, `ui-engine/src/keyboard/composition-guard.ts`, `ui-engine/src/pointer/is-primary-pointer.ts`, `ui-engine/src/internal/focus/modality.ts`, `ui-engine/src/announcer/announce.ts`, `ui-engine/src/id/index.ts` |
| Reiner Core + `tsconfig.pure.json` + `contract.ts` + `prop-getters.ts` | `pattern-input/packages/core/tsconfig.pure.json`, `pattern-input/packages/core/src/contract.ts`, `pattern-input/packages/core/src/otp/prop-getters.ts` |
| `Store<S>`, `createControllable<T>`, `compareDomOrder`, `visuallyHiddenStyle`, verstecktes `<form>`-Reset/Validierung | `omniselect/packages/core/src/store/store.ts`, `omniselect/packages/core/src/store/controllable.ts`, `omniselect/packages/core/src/dom-order.ts`, `omniselect/packages/core/src/form.ts`, `omniselect/packages/react/src/select/root.tsx` |
| `data-slot`, `boolAttr` (`"" \| undefined`), Single-Source `attributes/names.ts` | `disclosure/packages/react/src/accordion.tsx`, `notice/packages/core/src/attributes/names.ts` |
| Reiner Single-/Multiple-Wert-Reducer | `disclosure/packages/core/src/accordion-value.ts` |
| Adapter-Konventionen (React Compound, Vue nur TS `defineComponent` + `h()`, Svelte-5-Runes, Vanilla `create*`) | `disclosure/packages/react/src/accordion.tsx`, `disclosure/packages/vue/src/accordion.ts`, `disclosure/packages/svelte/src/accordion.svelte`, `disclosure/packages/vanilla/src/create-disclosure.ts` |

### Open Design Decisions to Confirm Before Implementation

1. **Veröffentlichung vs. Vendoring des Core-Pakets:** Diese Spezifikation belässt `@zealakit/toggle` veröffentlicht (`"private": false`) und referenziert über `peerDependencies: { "@zealakit/toggle": "workspace:^" }`, passend zu `pattern-input`, `notice`, `overlay` und `disclosure/packages/core/package.json`. Falls das Team privates Vendoring in `dist/vendor/core` bevorzugt (wie in `disclosure/.agents/AGENTS.md` beschrieben), `packages/core/package.json` auf `"private": true` aktualisieren und `scripts/vendor-core.mjs` vor Phase 3 hinzufügen.
2. **Prop-Name für Abwahl im Single-Modus:** `deselectable?: boolean` (Standard `true`) wird hier für `ToggleGroup` spezifiziert (idiomatischer für Buttons als `collapsible` bei `Accordion`). Bestätigen, ob `deselectable` oder `allowEmpty` in den Zealakit-Dokumenten bevorzugt wird.
3. **Formularbeteiligung von `ToggleGroup`:** Auf v1.1 verschoben, um den v1-Core schlank zu halten (`size-baseline.json`); falls für v1 erforderlich, `name`/`form`-Props analog zum versteckten `<input>`-Rendering von `omniselect` hinzufügen.
