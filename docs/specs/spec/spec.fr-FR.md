# Technical & Behavioral Specification — `@zealakit/toggle`

Cette spécification définit l'architecture, les contrats de dépendances, les machines à états, les API de props/événements, les règles d'accessibilité, les contrats de style `data-*`, les cas limites et le plan de vérification du monorepo Zealakit `toggle` (`@zealakit/toggle` et ses adaptateurs Vanilla, React, Vue et Svelte).

Chaque convention de répertoire, règle TypeScript, format d'attribut et intégration `@zealakit/ui-engine` s'appuie sur les paquets frères existants dans l'espace de travail.

---

## 1. Repository & Directory Structure

### 1.1 Monorepo Layout

Reproduit la structure à 5 paquets utilisée dans `disclosure`, `notice`, `overlay`, `omniselect`, `pattern-input` et `treeview` :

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

Tous les noms de fichiers et dossiers suivent strictement le `kebab-case` (`X30`), sauf les fichiers composants `.svelte` dont le nom correspond au composant exporté (`PascalCase.svelte` ou `kebab-case.svelte` ; `disclosure/packages/svelte/src/` utilise `kebab-case.svelte` tel que `accordion-item.svelte`, ce qui satisfait également `KEBAB` sans exemption).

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
Reproduit `disclosure/packages/vue/src/` : **strictement des fichiers TypeScript (`defineComponent` + `h()`), zéro SFC `.vue`**.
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
Reproduit `disclosure/packages/svelte/src/` : runes Svelte 5 (`$props`, `$bindable`, `$state`, `$derived`) compilées via `svelte-package -i src -o dist`.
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

| Paquet | `"private"` | `"dependencies"` | `"peerDependencies"` | `"sideEffects"` |
| --- | --- | --- | --- | --- |
| `@zealakit/toggle` | `false` | `{}` | `@zealakit/ui-engine`: `^1.0.0-beta.2` | `false` |
| `@zealakit/toggle-vanilla` | `false` | `{}` | `@zealakit/toggle`: `workspace:^`, `@zealakit/ui-engine`: `^1.0.0-beta.2` | `false` |
| `@zealakit/toggle-react` | `false` | `{}` | `@zealakit/toggle`: `workspace:^`, `@zealakit/ui-engine`: `^1.0.0-beta.2`, `react`: `^18.0.0 \|\| ^19.0.0`, `react-dom`: `^18.0.0 \|\| ^19.0.0` | `false` |
| `@zealakit/toggle-vue` | `false` | `{}` | `@zealakit/toggle`: `workspace:^`, `@zealakit/ui-engine`: `^1.0.0-beta.2`, `vue`: `^3.5.0` | `false` |
| `@zealakit/toggle-svelte` | `false` | `{}` | `@zealakit/toggle`: `workspace:^`, `@zealakit/ui-engine`: `^1.0.0-beta.2`, `svelte`: `^5.20.0` | `["**/*.svelte"]` |

Tous les paquets définissent `"type": "module"`, `"engines": { "node": ">=20" }`, `"publishConfig": { "access": "public" }`, et déclarent `@zealakit/ui-engine` (`^1.0.0-beta.2`) et `happy-dom` (`^21.0.4`) dans `devDependencies` pour le build et les tests.

### 2.2 `@zealakit/ui-engine` Public Import Surface

`toggle` importe **uniquement** depuis les points d'entrée publics de `@zealakit/ui-engine` (vérifié par rapport à `ui-engine/package.json` et `ui-engine/src/`). `@zealakit/ui-engine/internal` n'est **pas** utilisé, ce qui permet de garder la plage de dépendance pair à `^1.0.0-beta.2` (`X23`).

| Point d'entrée | Symboles importés | Utilisé par | Objectif |
| --- | --- | --- | --- |
| `@zealakit/ui-engine` | `createId` | Adaptateur Vanilla / lieurs DOM impératifs | Génère des identifiants uniques par page (`"zealakit-toggle-<n>"`) lorsqu'aucun `useId()` de framework ou `id` consommateur n'est présent |
| `@zealakit/ui-engine` | `announce`, `type Politeness` | `Switch`, `ToggleButton`, `ToggleGroup` | Envoie des annonces d'état polies optionnelles aux lecteurs d'écran via l'unique région live à l'échelle de la page (`D10`) |
| `@zealakit/ui-engine` | `focusElement` | `Switch` (validation `onInvalid`) | Déplace le focus DOM en toute sécurité vers le bouton switch lorsque `<input>` masqué échoue à la validation de contrainte native |
| `@zealakit/ui-engine` | `getModality`, `subscribeModality`, `type Modality`, `type Cleanup` | `dom/attach-*.ts` | Suit la modalité `"keyboard"` vs `"pointer"` pour piloter `data-focus-visible` de manière cohérente dans tous les paquets Zealakit |
| `@zealakit/ui-engine/keyboard` | `createRovingFocus`, `type RovingFocusHandle`, `type RovingFocusOptions`, `type RovingOrientation`, `type RovingDirection` | `dom/attach-toggle-group.ts` | Gère la navigation par flèches, l'inversion RTL `dir`, `Home`/`End`, le bouclage `wrap` optionnel, le saut des éléments désactivés et l'unique arrêt de tabulation `tabindex="0"` |
| `@zealakit/ui-engine/keyboard` | `isImeComposing` | `dom/attach-*.ts`, adaptateurs | Empêche la gestion de `Enter`/`Space`/flèches pendant qu'une session de composition IME est active |
| `@zealakit/ui-engine/pointer` | `isPrimaryPointer` | `dom/attach-*.ts`, adaptateurs | Filtre les boutons de souris non principaux (`event.button !== 0`) et les pointeurs secondaires sur `pointerdown` |

### 2.3 Architectural & Styling Decoupling Boundaries

1. **Zéro style visuel (`BR-ARC-04`) :** Ni `@zealakit/toggle` ni aucun adaptateur ne livre de fichiers `.css`, variables de thème, icônes SVG ou classes de mise en page. Toute présentation visuelle est pilotée de l'extérieur via `data-slot`, `data-state`, `data-orientation` et les attributs booléens `data-*`.
2. **Unique style en ligne autorisé :** `visuallyHiddenStyle` (défini dans `packages/core/src/shared/form.ts`, reproduisant `omniselect/packages/core/src/form.ts`) est appliqué exclusivement à l'élément `<input type="checkbox">` masqué à l'intérieur de `Switch` lorsque la participation au formulaire est active afin que les infobulles de validation de contrainte du navigateur et `FormData` fonctionnent sans occuper d'espace de mise en page.
3. **Zéro puits interdit (`NS3`) et isolation DOM privée (`NQ6`) :**
   - `packages/core/src/index.ts` doit compiler sous `tsconfig.pure.json` (`"lib": ["ES2022"]`, en excluant `src/dom` et `src/attach`).
   - `packages/core/package.json` `"exports"` expose `.` et `./attach` (et `./package.json`) ; `src/dom/` n'est jamais exporté ni listé dans `files`.
   - Les adaptateurs ne créent jamais de régions `aria-live` personnalisées (`NQ2`) ni de registres `Symbol.for("@zealakit/...")` (`NQ2`).

---

## 3. Component Specification: `Switch`

### 3.1 Anatomy & DOM Elements

- **`Switch` (`data-slot="switch"`) :** `<button type="button" role="switch">` natif.
- **`SwitchThumb` (`data-slot="switch-thumb"`) :** Enfant décoratif optionnel `<span aria-hidden="true">` reflétant `data-state`, `data-disabled`, `data-readonly`, `data-hovered`, `data-pressed` et `data-checked` du switch parent.
- **Champ de formulaire masqué (`data-slot="switch-input"`) :** `<input type="checkbox" tabIndex={-1} aria-hidden="true" style={visuallyHiddenStyle}>` visuellement masqué, rendu **uniquement** lorsque `name !== undefined || required === true || form !== undefined`.

### 3.2 State Machine

`SwitchState` sépare l'**état de valeur persistant** (`checked`), l'**état de validation** (`invalid`, `invalidProp`) et les **drapeaux d'interaction transitoires** (`hovered`, `pressed`, `focused`, `focusVisible`) :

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

**Règles d'état d'interaction transitoire :**
- `POINTER_ENTER` (`pointerType !== "touch"` et `!disabled`) : définit `hovered = true`. Les pointeurs tactiles ne définissent jamais `hovered = true` (évite le survol collant sur mobile).
- `POINTER_LEAVE` / `BECOME_DISABLED` : définit `hovered = false`, `pressed = false`.
- `POINTER_DOWN` (`isPrimaryPointer` et `!disabled` et `!readOnly`) : définit `pressed = true`.
- `POINTER_UP` / `POINTER_CANCEL` / `BLUR` : définit `pressed = false`.
- `KEY_DOWN` (`Space` lorsque `!disabled && !readOnly && !repeat && !isImeComposing`) : définit `pressed = true`.
- `KEY_UP` (`Space`) : définit `pressed = false` et déclenche `TOGGLE` (sauf si annulé ou `disabled`/`readOnly`).
- `FOCUS` : définit `focused = true`, `focusVisible = (getModality() === "keyboard")`.
- `BLUR` : définit `focused = false`, `focusVisible = false`, `pressed = false`.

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

| Entrée | Condition | Comportement |
| --- | --- | --- |
| `Tab` / `Shift+Tab` | `!disabled` | Donne/retire le focus sur `<button role="switch">`. **Les switches `readOnly` restent tabulables** (`aria-readonly="true"`). |
| `Space` (`keydown`) | `!disabled && !readOnly && !event.repeat && !isImeComposing(event)` | Appelle `event.preventDefault()` (empêche le défilement de la page et supprime la synthèse de clic native en double d'un `<button>` si gérée sur `keyup`, ou voir la note de déclenchement unique ci-dessous) et définit `pressed = true`. |
| `Space` (`keyup`) | `!disabled && !readOnly && pressed` | Réinitialise `pressed = false` et bascule `checked`. |
| `Enter` (`keydown`) | `!disabled && !readOnly && !event.repeat && !isImeComposing(event)` | Appelle `event.preventDefault()` (empêche la soumission d'un `<form>` ancêtre et la synthèse de clic native) et bascule `checked` immédiatement. |
| `Click` (`click`) | `!event.defaultPrevented && !disabled && !readOnly` | Bascule `checked` (gère le clic souris, le tap tactile et l'activation `<label htmlFor>`). Note : si `Space`/`Enter` empêchent systématiquement l'action par défaut sur `keydown`/`keyup`, le `click` synthétique ne déclenche pas deux fois. |
| `Space` / `Enter` / `Click` | `disabled || readOnly` | `Space`/`Enter` appelle tout de même `event.preventDefault()` sur `readOnly` afin que la page ne défile pas et ne soumette pas de formulaire ; l'état ne change **pas** et `onCheckedChange` n'est **pas** appelé. |

> **Invariant de prévention du double basculement :** Comme `Switch` rend `<button type="button">`, les navigateurs synthétisent nativement un événement `click` sur `Space` `keyup` et `Enter` `keydown` sauf s'il est empêché. Par conséquent :
> - `Enter` `keydown` appelle `event.preventDefault()` et exécute `toggle()` une seule fois.
> - `Space` `keydown` appelle `event.preventDefault()` (empêchant le défilement) et définit `pressed = true` ; `Space` `keyup` appelle `event.preventDefault()` et exécute `toggle()` une seule fois (réinitialisant `pressed = false`). Le `click` natif n'est atteint que pour les clics au pointeur et le transfert de clic par `<label>`.

### 3.5 HTML Form Submission, Constraint Validation & Reset

1. **Soumission de formulaire (`FormData`) :**
   - Lorsque `checked === true` et `!disabled`, l'élément `<input type="checkbox">` masqué a `checked = true` et soumet `name=value` (`value` vaut `"on"` par défaut).
   - Lorsque `checked === false` ou `disabled === true`, rien n'est soumis pour `name` (comportement standard de case à cocher HTML).
   - Lorsque `readOnly === true` et `!disabled`, l'élément `<input type="checkbox">` masqué **ne doit PAS** recevoir l'attribut HTML `disabled`, garantissant que les switches `readOnly` continuent de soumettre leur valeur cochée dans `FormData`.
2. **Validation de contrainte (`required` & `invalid`) :**
   - La case à cocher masquée porte `required={required}` (sauf si `disabled`).
   - Sur l'événement `invalid` de la case à cocher masquée (déclenché lors de `form.checkValidity()` / `form.reportValidity()` / soumission lorsque `required && !checked`) :
     1. Définir `state.invalid = true` en interne.
     2. Appeler `focusElement(switchButtonElement)` depuis `@zealakit/ui-engine` (afin que le focus arrive sur le bouton switch visible, et non sur le champ masqué `tabIndex={-1}`).
   - Lorsque l'utilisateur bascule ensuite `checked` à `true`, `state.invalid` interne repasse à `false`. `invalidProp` externe n'est jamais effacé par une interaction interne.
   - État invalide exposé : `isInvalid = state.invalid || state.invalidProp`.
3. **Réinitialisation de formulaire (événement `reset` de `<form>`) :**
   - Attacher un écouteur d'événement `reset` à `hiddenInput.form` (reproduisant `omniselect/packages/react/src/select/root.tsx:304`).
   - Dans `queueMicrotask(() => controller.reset())` :
     - Non contrôlé : restaure `checked` à `defaultChecked` (en effaçant `invalid` interne), et appelle `onCheckedChange(defaultChecked)` si la valeur a changé.
     - Contrôlé : ne mute pas directement la valeur contrôlée interne, efface `invalid` interne, et appelle `onCheckedChange(defaultChecked)` si `checked !== defaultChecked`.

### 3.6 Screen-Reader Announcements

- La sémantique native prime : `role="switch"` + `aria-checked="true" | "false"` permet aux lecteurs d'écran d'annoncer nativement le rôle de switch et les transitions d'état lors du basculement.
- Lorsque `announce` est configuré (`true`, une chaîne ou `(checked) => string`) :
  - `true` émet un état concis par défaut (par ex. `"On"` / `"Off"` ou une chaîne localisée par le consommateur via un callback).
  - Appelle `announce(message, { politeness: options.announcePoliteness ?? "polite" })` depuis `@zealakit/ui-engine`.
  - Ne crée jamais de région `aria-live` locale au composant (`NQ2`).

### 3.7 `Switch` ARIA & `data-*` Attribute Contract

| Attribut | Cible | Valeur | Condition |
| --- | --- | --- | --- |
| `type` | `Switch` | `"button"` | Toujours |
| `role` | `Switch` | `"switch"` | Toujours |
| `aria-checked` | `Switch` | `"true" \| "false"` | Toujours |
| `aria-readonly` | `Switch` | `"true"` | Lorsque `readOnly === true` (omis sinon) |
| `aria-required` | `Switch` | `"true"` | Lorsque `required === true` (omis sinon) |
| `aria-invalid` | `Switch` | `"true"` | Lorsque `isInvalid === true` (omis sinon) |
| `disabled` | `Switch` | `true` / `""` | Lorsque `disabled === true` (omis sinon) |
| `data-slot` | `Switch` / `SwitchThumb` / Input | `"switch"` / `"switch-thumb"` / `"switch-input"` | Toujours |
| `data-state` | `Switch` & `SwitchThumb` | `"checked" \| "unchecked"` | Toujours |
| `data-checked` | `Switch` & `SwitchThumb` | `""` | Lorsque `checked === true` (omis sinon) |
| `data-disabled` | `Switch` & `SwitchThumb` | `""` | Lorsque `disabled === true` (omis sinon) |
| `data-readonly` | `Switch` & `SwitchThumb` | `""` | Lorsque `readOnly === true` (omis sinon) |
| `data-required` | `Switch` & `SwitchThumb` | `""` | Lorsque `required === true` (omis sinon) |
| `data-invalid` | `Switch` & `SwitchThumb` | `""` | Lorsque `isInvalid === true` (omis sinon) |
| `data-hovered` | `Switch` & `SwitchThumb` | `""` | Lorsque `hovered === true` (omis sinon) |
| `data-pressed` | `Switch` & `SwitchThumb` | `""` | Lorsque `pressed === true` (omis sinon) |
| `data-focus-visible` | `Switch` | `""` | Lorsque `focusVisible === true` (omis sinon) |

### 3.8 `Switch` Edge Cases

- **Transition contrôlé ↔ non contrôlé :** Émet un avertissement unique en mode dev (`devWarn`) si `checked` change entre `undefined` et `boolean` après le montage (reproduit `omniselect/packages/core/src/store/controllable.ts`).
- **Rejet en mode contrôlé :** Si `checked={false}` est contrôlé et que `onCheckedChange` ne met pas à jour `checked`, `aria-checked` et le `<input>` masqué restent à `false` (reflétant strictement la vérité contrôlée).
- **Association `<label htmlFor={id}>` :** Passer `id` place `id` sur `<button role="switch">` (jamais sur le `<input>` masqué), de sorte que cliquer sur `<label>` clique proprement sur le bouton switch sans double basculement.
- **`disabled` + `required` :** Les switches désactivés ne peuvent pas être basculés et sont exclus de la validation de contrainte native.
- **`readOnly` + `required` :** Lorsque `readOnly={true}`, `required={true}` et `checked={false}`, la validation du formulaire échoue comme prévu et `focusElement(switchButton)` focalise le bouton.
- **Sécurité SSR :** Le rendu initial calcule `focusVisible = false`, `hovered = false`, `pressed = false` sans toucher `window` ni `document`.

---

## 4. Component Specification: `ToggleButton`

### 4.1 Anatomy & DOM Elements

- **`ToggleButton` (`data-slot="toggle"`) :** `<button type="button">` natif avec `aria-pressed`.

### 4.2 State Machine

`ToggleButton` isole explicitement la **sélection persistante** (`pressed`) de l'**interaction transitoire** (`activePress`, `hovered`, `focused`, `focusVisible`) :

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

*(Les drapeaux transitoires orthogonaux `hovered`, `activePress`, `focused`, `focusVisible` transitionnent indépendamment de `On`/`Off` et réinitialisent immédiatement `hovered = false`, `activePress = false` lorsque `disabled` devient `true`, sur `blur` ou sur `pointercancel`.)*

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

- **Clavier :**
  - `Tab` / `Shift+Tab` : Entre/sort du focus du bouton (sauf si `disabled`).
  - `Space` : `keydown` appelle `event.preventDefault()`, définit `activePress = true` (protégé par `!disabled && !event.repeat && !isImeComposing(event)`) ; `keyup` appelle `event.preventDefault()`, réinitialise `activePress = false` et bascule `pressed`.
  - `Enter` : `keydown` appelle `event.preventDefault()`, bascule `pressed` une fois (protégé par `!disabled && !event.repeat && !isImeComposing(event)`).
- **Pointeur :**
  - `pointerenter` : définit `hovered = true` uniquement lorsque `event.pointerType !== "touch"` et `!disabled`.
  - `pointerleave` : réinitialise `hovered = false` et `activePress = false`.
  - `pointerdown` : définit `activePress = true` uniquement lorsque `isPrimaryPointer(event)` et `!disabled`.
  - `pointerup` / `pointercancel` : réinitialise `activePress = false`.
  - `click` : bascule `pressed` si `!event.defaultPrevented && !disabled`.

### 4.5 `ToggleButton` ARIA & `data-*` Attribute Contract

| Attribut | Cible | Valeur | Condition |
| --- | --- | --- | --- |
| `type` | `ToggleButton` | `"button"` | Toujours |
| `aria-pressed` | `ToggleButton` | `"true" \| "false"` | Toujours |
| `disabled` | `ToggleButton` | `true` / `""` | Lorsque `disabled === true` (omis sinon) |
| `data-slot` | `ToggleButton` | `"toggle"` | Toujours |
| `data-state` | `ToggleButton` | `"on" \| "off"` | Toujours (`"on"` lorsque `pressed === true`, `"off"` lorsque `false`) |
| `data-hovered` | `ToggleButton` | `""` | Lorsque `hovered === true` (omis sinon) |
| `data-pressed` | `ToggleButton` | `""` | Lorsque `activePress === true` (omis sinon) |
| `data-focus-visible` | `ToggleButton` | `""` | Lorsque `focusVisible === true` (omis sinon) |
| `data-disabled` | `ToggleButton` | `""` | Lorsque `disabled === true` (omis sinon) |

> **Distinction sémantique importante :** `data-state="on" | "off"` (et `aria-pressed="true" | "false"`) reflète la **sélection persistante**, tandis que `data-pressed=""` reflète l'**appui actif transitoire au pointeur ou à la touche**. Cela garantit que les designers peuvent styliser les boutons sélectionnés au repos indépendamment du retour d'appui actif.

### 4.6 `ToggleButton` Edge Cases

- Un `onClick` / `onKeyDown` consommateur appelant `event.preventDefault()` annule la transition de basculement interne.
- Devenir `disabled` en cours d'appui (`activePress === true` ou `hovered === true`) efface immédiatement `activePress` et `hovered` lors de la synchronisation des props.
- Maintenir rapidement Space/Enter (`event.repeat === true`) ne fait pas osciller l'état.
- Le mode contrôlé avec une prop `pressed` inchangée ignore la mutation interne tout en invoquant `onPressedChange(!pressed)`.

---

## 5. Component Specification: `ToggleGroup`

### 5.1 Anatomy & DOM Elements

- **`ToggleGroup` (`data-slot="toggle-group"`) :** Conteneur `<div role="group">` gérant l'état de sélection, l'orientation et le focus itinérant.
- **`ToggleGroupItem` (`data-slot="toggle-group-item"`) :** `<button type="button">` natif enregistré auprès de son `ToggleGroup` parent, portant `value: string`.

### 5.2 Selection Model & Pure Value Reducers

Selon `disclosure/packages/core/src/accordion-value.ts`, la logique de sélection pure réside dans `packages/core/src/toggle-group/value.ts` :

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

**Règle du mode simple forcé (`deselectable: false`) :**
- Lorsque `current === itemValue`, `nextSingleToggleValue` retourne `current` ; **aucune mutation d'état et aucun callback `onValueChange` ne sont déclenchés** (conforme à `disclosure/packages/react/src/accordion.tsx:118`).
- Si `current` démarre à `null` (aucun `defaultValue` fourni), appuyer sur n'importe quel élément activé sélectionne cet élément ; par la suite, appuyer sur l'élément sélectionné ne peut plus revenir à `null`.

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

`ToggleGroup` délègue le focus itinérant à `createRovingFocus` depuis `@zealakit/ui-engine/keyboard` (`ui-engine/src/keyboard/roving-focus.ts`) :

- **Configuration passée à `createRovingFocus` :**
  - `container` : l'élément `[data-slot="toggle-group"]`
  - `orientation` : `options.orientation ?? "horizontal"`
  - `wrap` : `options.wrap ?? true`
  - `dir` : `options.dir ?? "auto"`
  - `homeEnd` : `true`
  - `items` : retourne les éléments `<button>` `ToggleGroupItem` connectés, triés selon l'ordre visuel du DOM (`compareDocumentPosition`, reproduisant `omniselect/packages/core/src/dom-order.ts` et `disclosure/packages/react/src/accordion.tsx:153`)
  - `isDisabled` : `(item) => item.hasAttribute("disabled") || item.getAttribute("aria-disabled") === "true"`

| Touche | Orientation | Comportement |
| --- | --- | --- |
| `Tab` / `Shift+Tab` | Les deux | Entre/sort du groupe via l'unique élément ayant `tabindex="0"`. L'arrêt de tabulation initial privilégie le premier élément activé sélectionné ; sinon le premier élément activé. |
| `ArrowRight` / `ArrowLeft` | `"horizontal"` | Déplace le focus vers l'élément activé suivant/précédent (automatiquement inversé lorsque `dir` vaut `"rtl"` ou que le CSS calculé vaut `direction === "rtl"`). **Ne sélectionne PAS automatiquement** (`aria-pressed` ne bascule qu'au clic/`Space`/`Enter`). |
| `ArrowDown` / `ArrowUp` | `"vertical"` | Déplace le focus vers l'élément activé suivant/précédent, en sautant les éléments désactivés. Respecte `wrap`. |
| `Home` / `End` | Les deux | Saute le focus vers le premier / dernier élément activé. |
| `Space` / `Enter` | Les deux | Bascule le `ToggleGroupItem` focalisé (en respectant `type`, `deselectable` et `disabled`). |
| Toute flèche / `Home` / `End` | Groupe imbriqué | `ToggleGroup` ignore les événements dont la cible appartient à un descendant imbriqué `[data-slot="toggle-group"]` (et appelle `stopPropagation()` lorsqu'il est géré), empêchant les groupes externes de dérober la navigation interne. |

> **Lorsque `rovingFocus: false` :** `createRovingFocus` n'est pas attaché ; chaque `ToggleGroupItem` activé conserve `tabIndex={0}` dans l'ordre naturel de Tab tout en conservant l'état de sélection du groupe et `data-orientation`.

### 5.6 `ToggleGroup` ARIA & `data-*` Attribute Contract

| Élément | Attribut | Valeur | Condition |
| --- | --- | --- | --- |
| `ToggleGroup` | `role` | `"group"` | Toujours |
| `ToggleGroup` | `data-slot` | `"toggle-group"` | Toujours |
| `ToggleGroup` | `data-orientation` | `"horizontal" \| "vertical"` | Toujours |
| `ToggleGroup` | `data-disabled` | `""` | Lorsque le groupe a `disabled === true` |
| `ToggleGroupItem` | `type` | `"button"` | Toujours |
| `ToggleGroupItem` | `aria-pressed` | `"true" \| "false"` | Toujours |
| `ToggleGroupItem` | `disabled` | `true` / `""` | Lorsque `group.disabled \|\| item.disabled` |
| `ToggleGroupItem` | `tabindex` | `0 \| -1` | Géré par `createRovingFocus` lorsque `rovingFocus !== false` |
| `ToggleGroupItem` | `data-slot` | `"toggle-group-item"` | Toujours |
| `ToggleGroupItem` | `data-state` | `"on" \| "off"` | Toujours |
| `ToggleGroupItem` | `data-orientation` | `"horizontal" \| "vertical"` | Reflète le groupe parent |
| `ToggleGroupItem` | `data-disabled` | `""` | Lorsque `group.disabled \|\| item.disabled` |
| `ToggleGroupItem` | `data-hovered` | `""` | Survol au pointeur non tactile lorsqu'activé |
| `ToggleGroupItem` | `data-pressed` | `""` | Maintien actif du pointeur/Space lorsqu'activé |
| `ToggleGroupItem` | `data-focus-visible` | `""` | Focus en modalité clavier |

### 5.7 `ToggleGroup` Edge Cases

1. **Tous les éléments désactivés :** Aucun élément n'est atteignable par les touches fléchées ; `createRovingFocus` retourne `activeIndex = -1` et définit `tabindex="-1"` sur tous les éléments proprement sans lever d'erreur.
2. **L'élément focalisé devient désactivé ou est démonté :** L'adaptateur appelle `roving.refresh()` dans l'effet/observateur DOM ; si l'élément actuellement tabulable est devenu désactivé ou déconnecté, `createRovingFocus` promeut l'élément activé suivant à `tabindex="0"`.
3. **Élément sélectionné dynamiquement désactivé ou démonté :** Sa valeur de sélection reste intacte dans `value` (évitant une perte silencieuse de données dans les formulaires/états contrôlés) sauf modification programmatique.
4. **`value` dupliquée sur `ToggleGroupItem` :** Émet un diagnostic `devWarn` dans les builds hors production ; le premier nœud DOM enregistré l'emporte pour le mappage du focus.
5. **Mutation de la prop `type` à l'exécution :** Changer `type` (`"single"` ↔ `"multiple"`) après le montage émet un `devWarn` (conforme à la discipline de cycle de vie de `disclosure/packages/react/src/accordion.tsx`).
6. **Borne sans bouclage (`wrap: false`) :** Appuyer sur `ArrowRight` sur le dernier élément activé ou `ArrowLeft` sur le premier élément activé maintient le focus sur l'élément borne et empêche le défilement par défaut.
7. **Groupe à un seul élément :** `wrap` et les touches fléchées maintiennent le focus sur cet unique élément activé sans erreur.

---

## 6. Cross-Framework Adapter API Surface

Tous les adaptateurs enveloppent `@zealakit/toggle` et exposent des motifs de composants/hooks/liaisons idiomatiques alignés sur `disclosure`, `pattern-input` et `omniselect` :

| Paquet | Exports publics | Liaison d'état / modèle |
| --- | --- | --- |
| **`@zealakit/toggle`** | `createSwitchController`, `createToggleButtonController`, `createToggleGroupController`, `createSwitchState`, `switchReducer`, `getSwitchProps`, `getSwitchThumbProps`, `getSwitchInputProps`, `createToggleButtonState`, `toggleButtonReducer`, `getToggleButtonProps`, `createToggleGroupState`, `toggleGroupReducer`, `getToggleGroupProps`, `getToggleGroupItemProps`, `isToggleSelected`, `nextSingleToggleValue`, `nextMultipleToggleValue`, `ATTR_*`, `TOGGLE_SLOTS`, `boolAttr`, `toReactProps`, `ToggleOptionsError` | `Store<S>` observable + `createControllable<T>` |
| **`@zealakit/toggle-vanilla`** | `createToggle(options?)` (`refresh()`, `destroy()`), `initSwitch(root, options?)`, `initToggleButton(root, options?)`, `initToggleGroup(root, options?)` | Options impératives (`onCheckedChange`, etc.) + balisage déclaratif `[data-toggle-switch]`, `[data-toggle-button]`, `[data-toggle-group]` |
| **`@zealakit/toggle-react`** | `Switch`, `SwitchThumb` (`Switch.Thumb`), `ToggleButton`, `ToggleGroup`, `ToggleGroupItem` (`ToggleGroup.Item`), `useSwitch`, `useToggleButton`, `useToggleGroup` | Props React (`checked` / `defaultChecked` / `onCheckedChange`, `pressed` / `defaultPressed` / `onPressedChange`, `value` / `defaultValue` / `onValueChange`) |
| **`@zealakit/toggle-vue`** | `Switch`, `SwitchThumb`, `ToggleButton`, `ToggleGroup`, `ToggleGroupItem`, clés de contexte (`SwitchContextKey`, `ToggleGroupContextKey`) | `v-model` Vue (`modelValue` / `checked` + `update:checked`, `pressed` + `update:pressed`, `value` + `update:value`) + événements `*Change` (conforme à `disclosure/packages/vue/src/accordion.ts`) |
| **`@zealakit/toggle-svelte`** | `Switch`, `SwitchThumb`, `ToggleButton`, `ToggleGroup`, `ToggleGroupItem`, assistants de contexte | Runes Svelte 5 avec props `$bindable()` (`bind:checked`, `bind:pressed`, `bind:value`) + callbacks `on*Change` |

---

## 7. Master `data-*` Styling & Testing Contract

Chaque constante ci-dessous est définie une seule fois dans `packages/core/src/attributes/names.ts` (reproduisant `notice/packages/core/src/attributes/names.ts`) :

| Attribut | Valeurs | Éléments | Objectif |
| --- | --- | --- | --- |
| `data-slot` | `"switch"`, `"switch-thumb"`, `"switch-input"`, `"toggle"`, `"toggle-group"`, `"toggle-group-item"` | Toutes les parties | Hook de sélecteur stable pour le style et l'E2E |
| `data-state` | `"checked" \| "unchecked"` (`Switch`, `SwitchThumb`), `"on" \| "off"` (`ToggleButton`, `ToggleGroupItem`) | Contrôles avec état et curseurs | Sélecteur d'état visuel principal |
| `data-orientation` | `"horizontal" \| "vertical"` | `ToggleGroup`, `ToggleGroupItem` | Hook d'axe de disposition |
| `data-checked` | `""` (présent lorsque `true`, omis lorsque `false`) | `Switch`, `SwitchThumb` | Sélecteur d'attribut raccourci |
| `data-disabled` | `""` (présent lorsque `true`) | Tous les contrôles et curseurs | Style désactivé |
| `data-readonly` | `""` (présent lorsque `true`) | `Switch`, `SwitchThumb` | Style lecture seule |
| `data-required` | `""` (présent lorsque `true`) | `Switch`, `SwitchThumb` | Style d'indicateur requis |
| `data-invalid` | `""` (présent lorsque `true`) | `Switch`, `SwitchThumb` | Style d'erreur de validation |
| `data-hovered` | `""` (présent au survol non tactile) | `Switch`, `SwitchThumb`, `ToggleButton`, `ToggleGroupItem` | Style de survol au pointeur |
| `data-pressed` | `""` (présent pendant le maintien actif pointeur/Space) | `Switch`, `SwitchThumb`, `ToggleButton`, `ToggleGroupItem` | Retour visuel d'appui transitoire |
| `data-focus-visible` | `""` (présent lorsque focalisé en modalité `"keyboard"`) | `Switch`, `ToggleButton`, `ToggleGroupItem` | Anneau de focus clavier via la modalité `@zealakit/ui-engine` |

---

## 8. Error Handling & Dev Diagnostics

1. **`ToggleOptionsError`** (sous-classe typée de `Error` dans `packages/core/src/shared/errors.ts`, reproduisant `pattern-input`) :
   - Levée de façon synchrone pour les options structurelles invalides :
     - `type` de `ToggleGroup` n'est ni `"single"`, ni `"multiple"`, ni `undefined`.
     - `orientation` de `ToggleGroup` n'est ni `"horizontal"`, ni `"vertical"`, ni `undefined`.
     - `ToggleGroup` avec `type: "multiple"` reçoit un `value` ou `defaultValue` qui n'est pas un tableau.
     - `ToggleGroup` avec `type: "single"` reçoit un `value` ou `defaultValue` qui est un tableau.
2. **Avertissements dev non fatals (`devWarn`, conditionnés à `process.env.NODE_ENV !== "production"`) :**
   - Bascule entre props contrôlées et non contrôlées en cours de cycle de vie (`createControllable`).
   - `value` dupliquée enregistrée entre `ToggleGroupItem` frères.
   - Modification du `type` de `ToggleGroup` après le montage.
   - Nom accessible manquant lors de l'attachement DOM (`!el.textContent?.trim() && !el.hasAttribute("aria-label") && !el.hasAttribute("aria-labelledby")`).

---

## 9. Verification & Test Plan

### 9.1 Layered Automated Test Suites

| Couche | Exécuteur et environnement | Périmètre |
| --- | --- | --- |
| **Tests unitaires du cœur pur** | `node --test packages/core/tests/*.test.ts` (sans DOM) + `tsc -p packages/core/tsconfig.pure.json --noEmit` | Machines à états, `switchReducer`, `toggleButtonReducer`, `toggleGroupReducer`, `nextSingleToggleValue`, `nextMultipleToggleValue`, prop getters, `ToggleOptionsError`. |
| **Tests d'attachement DOM du cœur** | `node --import ./tests/setup.ts --test packages/core/tests/dom/*.test.ts` (`happy-dom`) | `attach-switch`, `attach-toggle-button`, `attach-toggle-group` (intégration `createRovingFocus`, flèches RTL, saut des désactivés, soumission/réinitialisation/validation `<form>`, modalité `data-focus-visible`, garde de composition IME). |
| **Tests de parité des adaptateurs** | `node --import ./tests/setup.ts --test packages/{vanilla,react,vue,svelte}/tests/*.test.ts` sur le `dist/` compilé | Testing Library React, `@vue/test-utils`, tests de montage/liaison Svelte 5, `refresh()`/`destroy()` de `createToggle` Vanilla. |
| **Matrices de conformité partagées (`tests/step-1b/`)** | `node --test tests/step-1b/*.test.ts` | `apg-matrix.json` (100 % couvert sur 4 adaptateurs), `hydration-matrix.json` (HTML SSR -> hydratation client sans divergence), `nesting-matrix.json` (`ToggleGroup` imbriqué, `Switch` dans `<form>`). |
| **Audit d'accessibilité** | `axe-core` dans les tests d'adaptateurs + E2E Playwright | 0 violation dans tous les états (`checked`/`unchecked`, `on`/`off`, `disabled`, `readOnly`, `required`/`invalid`, `horizontal`/`vertical`). |
| **Matrice manuelle technologies d'assistance** | VoiceOver (macOS Safari) + NVDA (Windows Firefox/Chrome) | Vérifier l'annonce `role="switch"` ("on"/"off"), `aria-readonly`, `aria-pressed` et le déplacement du focus par flèches dans `ToggleGroup` sans sélection accidentelle. |

### 9.2 Repository Gate Commands (`pnpm check`)

Reproduit `disclosure/package.json` et `ui-engine/package.json` :

1. `pnpm build` (`tsc` pour core/vanilla/react/vue ; `svelte-package` pour svelte)
2. `pnpm typecheck` (`tsconfig.json`, `tests/tsconfig.json`, `packages/core/tsconfig.pure.json`, `svelte-check`)
3. `pnpm test` + `pnpm test:step-1b`
4. `pnpm lint` (`oxlint`) + `pnpm format:check` (`oxfmt --check`)
5. `pnpm check:engine-usage` (`G1` : `@zealakit/ui-engine` en peer uniquement, aucune région live ni registre global dupliqué)
6. `pnpm check:dom-private` (`G4` : `packages/core/src/dom` absent de `exports` et `files`)
7. `pnpm check:html-sinks` (`NS3`), `pnpm check:internal-leak`, `pnpm check:file-names` (`X30`), `pnpm check:isolation` (`X36`), `pnpm check:size-regression` (`X31`)
8. `pnpm readme:check` & `pnpm release:check`

---

## 10. Grounded Sibling Reference Index & Open Design Decisions

| Sujet | Référence frère fondée |
| --- | --- |
| Monorepo à 5 paquets, `oxlint`/`oxfmt`, `tsconfig.base.json`, portes `pnpm check` | `disclosure/package.json`, `disclosure/tsconfig.base.json`, `disclosure/.oxlintrc.json`, `disclosure/scripts/*` |
| Contrat pair `@zealakit/ui-engine` (`^1.0.0-beta.2`, points d'entrée publics uniquement) | `ui-engine/package.json`, `ui-engine/specs/ui-engine-spec.md`, `disclosure/scripts/check-engine-usage.mjs` |
| Focus itinérant, garde IME, pointeur principal, modalité, annonceur, identifiants | `ui-engine/src/keyboard/roving-focus.ts`, `ui-engine/src/keyboard/composition-guard.ts`, `ui-engine/src/pointer/is-primary-pointer.ts`, `ui-engine/src/internal/focus/modality.ts`, `ui-engine/src/announcer/announce.ts`, `ui-engine/src/id/index.ts` |
| Cœur pur + `tsconfig.pure.json` + `contract.ts` + `prop-getters.ts` | `pattern-input/packages/core/tsconfig.pure.json`, `pattern-input/packages/core/src/contract.ts`, `pattern-input/packages/core/src/otp/prop-getters.ts` |
| `Store<S>`, `createControllable<T>`, `compareDomOrder`, `visuallyHiddenStyle`, réinitialisation/validation `<form>` masquée | `omniselect/packages/core/src/store/store.ts`, `omniselect/packages/core/src/store/controllable.ts`, `omniselect/packages/core/src/dom-order.ts`, `omniselect/packages/core/src/form.ts`, `omniselect/packages/react/src/select/root.tsx` |
| `data-slot`, `boolAttr` (`"" \| undefined`), source unique `attributes/names.ts` | `disclosure/packages/react/src/accordion.tsx`, `notice/packages/core/src/attributes/names.ts` |
| Réducteur pur de valeurs simple/multiple | `disclosure/packages/core/src/accordion-value.ts` |
| Conventions d'adaptateurs (React composé, Vue TS uniquement `defineComponent` + `h()`, runes Svelte 5, Vanilla `create*`) | `disclosure/packages/react/src/accordion.tsx`, `disclosure/packages/vue/src/accordion.ts`, `disclosure/packages/svelte/src/accordion.svelte`, `disclosure/packages/vanilla/src/create-disclosure.ts` |

### Open Design Decisions to Confirm Before Implementation

1. **Publication du paquet cœur vs vendoring :** Cette spécification garde `@zealakit/toggle` publié (`"private": false`) et référencé via `peerDependencies: { "@zealakit/toggle": "workspace:^" }`, en cohérence avec `pattern-input`, `notice`, `overlay` et `disclosure/packages/core/package.json`. Si l'équipe préfère un vendoring privé dans `dist/vendor/core` (comme décrit dans `disclosure/.agents/AGENTS.md`), passer `"private": true` dans `packages/core/package.json` et ajouter `scripts/vendor-core.mjs` avant la Phase 3.
2. **Nom de la prop de désélection en mode simple :** `deselectable?: boolean` (`true` par défaut) est spécifié ici pour `ToggleGroup` (plus idiomatique pour des boutons que `collapsible` d'`Accordion`). Confirmer si `deselectable` ou `allowEmpty` est préféré dans la documentation Zealakit.
3. **Participation au formulaire de `ToggleGroup` :** Reportée à la v1.1 pour garder le cœur v1 léger (`size-baseline.json`) ; si nécessaire pour la v1, ajouter les props `name`/`form` reproduisant le rendu de `<input>` masqué d'`omniselect`.
