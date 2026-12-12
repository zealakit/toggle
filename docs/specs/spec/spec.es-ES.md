# Technical & Behavioral Specification — `@zealakit/toggle`

Esta especificación define la arquitectura, contratos de dependencias, máquinas de estado, APIs de props y eventos, reglas de accesibilidad, contratos de estilización `data-*`, casos límite y plan de verificación para el monorrepositorio `toggle` de Zealakit (`@zealakit/toggle` y sus adaptadores para Vanilla, React, Vue y Svelte).

Cada convención de directorios, regla de TypeScript, formato de atributos e integración con `@zealakit/ui-engine` se basa en los paquetes hermanos existentes en el espacio de trabajo.

---

## 1. Repository & Directory Structure

### 1.1 Monorepo Layout

Refleja la disposición de 5 paquetes utilizada en `disclosure`, `notice`, `overlay`, `omniselect`, `pattern-input` y `treeview`:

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

Todos los nombres de archivo y carpeta siguen estrictamente `kebab-case` (`X30`), excepto los archivos de componentes `.svelte` donde el nombre del archivo coincide con el componente exportado (`PascalCase.svelte` o `kebab-case.svelte`; `disclosure/packages/svelte/src/` usa `kebab-case.svelte` como `accordion-item.svelte`, lo cual también cumple `KEBAB` sin exención).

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
Refleja `disclosure/packages/vue/src/`: **estrictamente archivos TypeScript (`defineComponent` + `h()`), cero SFCs `.vue`**.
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
Refleja `disclosure/packages/svelte/src/`: runes de Svelte 5 (`$props`, `$bindable`, `$state`, `$derived`) compilados mediante `svelte-package -i src -o dist`.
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

Todos los paquetes establecen `"type": "module"`, `"engines": { "node": ">=20" }`, `"publishConfig": { "access": "public" }` y declaran `@zealakit/ui-engine` (`^1.0.0-beta.3`) y `happy-dom` (`^21.0.4`) en `devDependencies` para compilación y pruebas.

### 2.2 `@zealakit/ui-engine` Public Import Surface

`toggle` importa **únicamente** desde puntos de entrada públicos de `@zealakit/ui-engine` (verificado contra `ui-engine/package.json` y `ui-engine/src/`). `@zealakit/ui-engine/internal` **no** se utiliza, lo que permite que el rango de peer se mantenga en `^1.0.0-beta.3` (`X23`).

| Entry Point | Imported Symbols | Used By | Purpose |
| --- | --- | --- | --- |
| `@zealakit/ui-engine` | `createId` | Adaptador Vanilla / enlazadores DOM imperativos | Genera IDs únicos por página (`"zealakit-toggle-<n>"`) cuando no hay `useId()` del framework ni `id` del consumidor |
| `@zealakit/ui-engine` | `announce`, `type Politeness` | `Switch`, `ToggleButton`, `ToggleGroup` | Envía anuncios de estado opcionales y corteses para lectores de pantalla a través de la única región activa global de la página (`D10`) |
| `@zealakit/ui-engine` | `focusElement` | `Switch` (validación `onInvalid`) | Mueve el foco del DOM de forma segura al botón del interruptor cuando el `<input>` oculto falla la validación nativa de restricciones |
| `@zealakit/ui-engine` | `getModality`, `subscribeModality`, `type Modality`, `type Cleanup` | `dom/attach-*.ts` | Rastrea la modalidad `"keyboard"` frente a `"pointer"` para controlar `data-focus-visible` de manera uniforme en todos los paquetes Zealakit |
| `@zealakit/ui-engine/keyboard` | `createRovingFocus`, `type RovingFocusHandle`, `type RovingFocusOptions`, `type RovingOrientation`, `type RovingDirection` | `dom/attach-toggle-group.ts` | Gestiona la navegación por flechas, inversión RTL `dir`, `Home`/`End`, `wrap` opcional, salto de elementos deshabilitados y parada única `tabindex="0"` |
| `@zealakit/ui-engine/keyboard` | `isImeComposing` | `dom/attach-*.ts`, adaptadores | Evita el manejo de `Enter`/`Space`/flechas mientras hay una sesión de composición IME activa |
| `@zealakit/ui-engine/pointer` | `isPrimaryPointer` | `dom/attach-*.ts`, adaptadores | Filtra botones de ratón no principales (`event.button !== 0`) y punteros secundarios en `pointerdown` |

### 2.3 Architectural & Styling Decoupling Boundaries

1. **Cero estilos visuales (`BR-ARC-04`):** Ni `@zealakit/toggle` ni ningún adaptador incluye archivos `.css`, variables de tema, SVGs de iconos o clases de diseño. Toda la presentación visual se controla externamente mediante `data-slot`, `data-state`, `data-orientation` y atributos booleanos `data-*`.
2. **Único estilo en línea permitido:** `visuallyHiddenStyle` (definido en `packages/core/src/shared/form.ts`, reflejando `omniselect/packages/core/src/form.ts`) se aplica exclusivamente al `<input type="checkbox">` oculto dentro de `Switch` cuando la participación en formularios está activa, para que los globos de validación de restricciones del navegador y `FormData` funcionen sin ocupar espacio de diseño.
3. **Cero sumideros prohibidos (`NS3`) y aislamiento privado del DOM (`NQ6`):**
   - `packages/core/src/index.ts` debe compilar bajo `tsconfig.pure.json` (`"lib": ["ES2022"]`, excluyendo `src/dom` y `src/attach`).
   - `"exports"` de `packages/core/package.json` expone `.` y `./attach` (y `./package.json`); `src/dom/` nunca se exporta ni se lista en `files`.
   - Los adaptadores nunca crean regiones `aria-live` personalizadas (`NQ2`) ni registros `Symbol.for("@zealakit/...")` (`NQ2`).

---

## 3. Component Specification: `Switch`

### 3.1 Anatomy & DOM Elements

- **`Switch` (`data-slot="switch"`):** `<button type="button" role="switch">` nativo.
- **`SwitchThumb` (`data-slot="switch-thumb"`):** `<span aria-hidden="true">` hijo decorativo opcional que refleja `data-state`, `data-disabled`, `data-readonly`, `data-hovered`, `data-pressed` y `data-checked` del interruptor padre.
- **Entrada de formulario oculta (`data-slot="switch-input"`):** `<input type="checkbox" tabIndex={-1} aria-hidden="true" style={visuallyHiddenStyle}>` visualmente oculto que se renderiza **únicamente** cuando `name !== undefined || required === true || form !== undefined`.

### 3.2 State Machine

`SwitchState` separa el **estado de valor persistente** (`checked`), el **estado de validación** (`invalid`, `invalidProp`) y las **banderas de interacción transitorias** (`hovered`, `pressed`, `focused`, `focusVisible`):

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

**Reglas de estado de interacción transitorio:**
- `POINTER_ENTER` (`pointerType !== "touch"` y `!disabled`): establece `hovered = true`. Los punteros táctiles nunca establecen `hovered = true` (evita hover pegajoso en móviles).
- `POINTER_LEAVE` / `BECOME_DISABLED`: establece `hovered = false`, `pressed = false`.
- `POINTER_DOWN` (`isPrimaryPointer` y `!disabled` y `!readOnly`): establece `pressed = true`.
- `POINTER_UP` / `POINTER_CANCEL` / `BLUR`: establece `pressed = false`.
- `KEY_DOWN` (`Space` cuando `!disabled && !readOnly && !repeat && !isImeComposing`): establece `pressed = true`.
- `KEY_UP` (`Space`): establece `pressed = false` y despacha `TOGGLE` (a menos que se cancele o sea `disabled`/`readOnly`).
- `FOCUS`: establece `focused = true`, `focusVisible = (getModality() === "keyboard")`.
- `BLUR`: establece `focused = false`, `focusVisible = false`, `pressed = false`.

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
| `Tab` / `Shift+Tab` | `!disabled` | Enfoca/desenfoca el `<button role="switch">`. **Los interruptores `readOnly` siguen siendo tabulables** (`aria-readonly="true"`). |
| `Space` (`keydown`) | `!disabled && !readOnly && !event.repeat && !isImeComposing(event)` | Llama a `event.preventDefault()` (evita el desplazamiento de la página y suprime la síntesis duplicada de clic nativo de `<button>` si se maneja en `keyup`; véase la nota de disparo único más abajo) y establece `pressed = true`. |
| `Space` (`keyup`) | `!disabled && !readOnly && pressed` | Limpia `pressed = false` y alterna `checked`. |
| `Enter` (`keydown`) | `!disabled && !readOnly && !event.repeat && !isImeComposing(event)` | Llama a `event.preventDefault()` (evita el envío del `<form>` ancestro y la síntesis de clic nativo) y alterna `checked` inmediatamente. |
| `Click` (`click`) | `!event.defaultPrevented && !disabled && !readOnly` | Alterna `checked` (maneja clic de ratón, toque táctil y activación por `<label htmlFor>`). Nota: si `Space`/`Enter` previenen la acción predeterminada de forma consistente en `keydown`/`keyup`, el `click` sintético no se dispara dos veces. |
| `Space` / `Enter` / `Click` | `disabled || readOnly` | `Space`/`Enter` siguen llamando a `event.preventDefault()` en `readOnly` para que la página no se desplace ni envíe un formulario; el estado **no** cambia y `onCheckedChange` **no** se invoca. |

> **Invariante de prevención de doble alternancia:** Como `Switch` renderiza `<button type="button">`, los navegadores sintetizan nativamente un evento `click` en `Space` `keyup` y `Enter` `keydown` a menos que se impida. Por lo tanto:
> - `Enter` `keydown` llama a `event.preventDefault()` y ejecuta `toggle()` una vez.
> - `Space` `keydown` llama a `event.preventDefault()` (evitando el desplazamiento) y establece `pressed = true`; `Space` `keyup` llama a `event.preventDefault()` y ejecuta `toggle()` una vez (limpiando `pressed = false`). El `click` nativo solo se alcanza para clics de puntero y reenvío de clics desde `<label>`.

### 3.5 HTML Form Submission, Constraint Validation & Reset

1. **Envío de formulario (`FormData`):**
   - Cuando `checked === true` y `!disabled`, el `<input type="checkbox">` oculto tiene `checked = true` y envía `name=value` (con `value` por defecto `"on"`).
   - Cuando `checked === false` o `disabled === true`, no se envía nada para `name` (comportamiento estándar de checkbox HTML).
   - Cuando `readOnly === true` y `!disabled`, el `<input type="checkbox">` oculto **NO debe** recibir el atributo HTML `disabled`, asegurando que los interruptores `readOnly` sigan enviando su valor marcado en `FormData`.
2. **Validación de restricciones (`required` e `invalid`):**
   - El checkbox oculto lleva `required={required}` (salvo que esté `disabled`).
   - En el evento `invalid` del checkbox oculto (disparado durante `form.checkValidity()` / `form.reportValidity()` / submit cuando `required && !checked`):
     1. Establecer el estado interno `state.invalid = true`.
     2. Llamar a `focusElement(switchButtonElement)` de `@zealakit/ui-engine` (para que el foco recaiga en el botón visible del interruptor, no en el input oculto con `tabIndex={-1}`).
   - Cuando el usuario alterna posteriormente `checked` a `true`, el estado interno `state.invalid` se limpia a `false`. El `invalidProp` externo nunca se limpia por interacción interna.
   - Estado inválido expuesto: `isInvalid = state.invalid || state.invalidProp`.
3. **Reinicio de formulario (evento `reset` de `<form>`):**
   - Adjuntar un escuchador de evento `reset` a `hiddenInput.form` (reflejando `omniselect/packages/react/src/select/root.tsx:304`).
   - Dentro de `queueMicrotask(() => controller.reset())`:
     - No controlado: restaura `checked` a `defaultChecked` (limpiando el `invalid` interno), llamando a `onCheckedChange(defaultChecked)` si el valor cambió.
     - Controlado: no muta directamente el valor controlado interno, limpia el `invalid` interno y llama a `onCheckedChange(defaultChecked)` si `checked !== defaultChecked`.

### 3.6 Screen-Reader Announcements

- La semántica nativa es lo primero: `role="switch"` + `aria-checked="true" | "false"` permite que los lectores de pantalla anuncien el rol de interruptor y las transiciones de estado de forma nativa al alternar.
- Cuando `announce` está configurado (`true`, una cadena o `(checked) => string`):
  - `true` emite un estado conciso por defecto (por ejemplo, `"On"` / `"Off"` o una cadena localizada por el consumidor mediante callback).
  - Llama a `announce(message, { politeness: options.announcePoliteness ?? "polite" })` de `@zealakit/ui-engine`.
  - Nunca crea una región `aria-live` local al componente (`NQ2`).

### 3.7 `Switch` ARIA & `data-*` Attribute Contract

| Attribute | Target | Value | Condition |
| --- | --- | --- | --- |
| `type` | `Switch` | `"button"` | Siempre |
| `role` | `Switch` | `"switch"` | Siempre |
| `aria-checked` | `Switch` | `"true" \| "false"` | Siempre |
| `aria-readonly` | `Switch` | `"true"` | Cuando `readOnly === true` (omitido en otro caso) |
| `aria-required` | `Switch` | `"true"` | Cuando `required === true` (omitido en otro caso) |
| `aria-invalid` | `Switch` | `"true"` | Cuando `isInvalid === true` (omitido en otro caso) |
| `disabled` | `Switch` | `true` / `""` | Cuando `disabled === true` (omitido en otro caso) |
| `data-slot` | `Switch` / `SwitchThumb` / Input | `"switch"` / `"switch-thumb"` / `"switch-input"` | Siempre |
| `data-state` | `Switch` & `SwitchThumb` | `"checked" \| "unchecked"` | Siempre |
| `data-checked` | `Switch` & `SwitchThumb` | `""` | Cuando `checked === true` (omitido en otro caso) |
| `data-disabled` | `Switch` & `SwitchThumb` | `""` | Cuando `disabled === true` (omitido en otro caso) |
| `data-readonly` | `Switch` & `SwitchThumb` | `""` | Cuando `readOnly === true` (omitido en otro caso) |
| `data-required` | `Switch` & `SwitchThumb` | `""` | Cuando `required === true` (omitido en otro caso) |
| `data-invalid` | `Switch` & `SwitchThumb` | `""` | Cuando `isInvalid === true` (omitido en otro caso) |
| `data-hovered` | `Switch` & `SwitchThumb` | `""` | Cuando `hovered === true` (omitido en otro caso) |
| `data-pressed` | `Switch` & `SwitchThumb` | `""` | Cuando `pressed === true` (omitido en otro caso) |
| `data-focus-visible` | `Switch` | `""` | Cuando `focusVisible === true` (omitido en otro caso) |

### 3.8 `Switch` Edge Cases

- **Transición Controlado ↔ No controlado:** Advierte una vez en modo desarrollo (`devWarn`) si `checked` cambia entre `undefined` y `boolean` después del montaje (refleja `omniselect/packages/core/src/store/controllable.ts`).
- **Rechazo en modo controlado:** Si `checked={false}` es controlado y `onCheckedChange` no actualiza `checked`, `aria-checked` y el `<input>` oculto permanecen en `false` (reflejando estrictamente la verdad controlada).
- **Emparejamiento `<label htmlFor={id}>`:** Pasar `id` coloca `id` en el `<button role="switch">` (nunca en el `<input>` oculto), de modo que hacer clic en el `<label>` pulsa limpiamente el botón del interruptor sin doble alternancia.
- **`disabled` + `required`:** Los interruptores deshabilitados no se pueden alternar y quedan excluidos de la validación nativa de restricciones.
- **`readOnly` + `required`:** Cuando `readOnly={true}`, `required={true}` y `checked={false}`, la validación del formulario falla según lo esperado y `focusElement(switchButton)` enfoca el botón.
- **Seguridad SSR:** El renderizado inicial calcula `focusVisible = false`, `hovered = false`, `pressed = false` sin tocar `window` ni `document`.

---

## 4. Component Specification: `ToggleButton`

### 4.1 Anatomy & DOM Elements

- **`ToggleButton` (`data-slot="toggle"`):** `<button type="button">` nativo con `aria-pressed`.

### 4.2 State Machine

`ToggleButton` aísla explícitamente la **selección persistente** (`pressed`) de la **interacción transitoria** (`activePress`, `hovered`, `focused`, `focusVisible`):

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

*(Las banderas transitorias ortogonales `hovered`, `activePress`, `focused`, `focusVisible` transicionan independientemente de `On`/`Off` y restablecen inmediatamente `hovered = false`, `activePress = false` cuando `disabled` pasa a `true`, en `blur` o en `pointercancel`.)*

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

- **Teclado:**
  - `Tab` / `Shift+Tab`: Entra/sale del foco del botón (salvo que esté `disabled`).
  - `Space`: `keydown` llama a `event.preventDefault()`, establece `activePress = true` (protegido por `!disabled && !event.repeat && !isImeComposing(event)`); `keyup` llama a `event.preventDefault()`, limpia `activePress = false` y alterna `pressed`.
  - `Enter`: `keydown` llama a `event.preventDefault()`, alterna `pressed` una vez (protegido por `!disabled && !event.repeat && !isImeComposing(event)`).
- **Puntero:**
  - `pointerenter`: establece `hovered = true` solo cuando `event.pointerType !== "touch"` y `!disabled`.
  - `pointerleave`: limpia `hovered = false` y `activePress = false`.
  - `pointerdown`: establece `activePress = true` solo cuando `isPrimaryPointer(event)` y `!disabled`.
  - `pointerup` / `pointercancel`: limpia `activePress = false`.
  - `click`: alterna `pressed` si `!event.defaultPrevented && !disabled`.

### 4.5 `ToggleButton` ARIA & `data-*` Attribute Contract

| Attribute | Target | Value | Condition |
| --- | --- | --- | --- |
| `type` | `ToggleButton` | `"button"` | Siempre |
| `aria-pressed` | `ToggleButton` | `"true" \| "false"` | Siempre |
| `disabled` | `ToggleButton` | `true` / `""` | Cuando `disabled === true` (omitido en otro caso) |
| `data-slot` | `ToggleButton` | `"toggle"` | Siempre |
| `data-state` | `ToggleButton` | `"on" \| "off"` | Siempre (`"on"` cuando `pressed === true`, `"off"` cuando `false`) |
| `data-hovered` | `ToggleButton` | `""` | Cuando `hovered === true` (omitido en otro caso) |
| `data-pressed` | `ToggleButton` | `""` | Cuando `activePress === true` (omitido en otro caso) |
| `data-focus-visible` | `ToggleButton` | `""` | Cuando `focusVisible === true` (omitido en otro caso) |
| `data-disabled` | `ToggleButton` | `""` | Cuando `disabled === true` (omitido en otro caso) |

> **Distinción semántica importante:** `data-state="on" | "off"` (y `aria-pressed="true" | "false"`) refleja la **selección persistente**, mientras que `data-pressed=""` refleja la **pulsación activa transitoria de puntero/tecla**. Esto garantiza que los diseñadores puedan estilizar los botones seleccionados en reposo independientemente de la retroalimentación de pulsación activa.

### 4.6 `ToggleButton` Edge Cases

- Un `onClick` / `onKeyDown` del consumidor que llame a `event.preventDefault()` cancela la transición interna de alternancia.
- Pasar a `disabled` a mitad de una pulsación (`activePress === true` o `hovered === true`) limpia inmediatamente `activePress` y `hovered` durante la sincronización de props.
- Mantener pulsada rápidamente la tecla Space/Enter (`event.repeat === true`) no oscila el estado.
- El modo controlado con un prop `pressed` sin cambios ignora la mutación interna mientras sigue invocando `onPressedChange(!pressed)`.

---

## 5. Component Specification: `ToggleGroup`

### 5.1 Anatomy & DOM Elements

- **`ToggleGroup` (`data-slot="toggle-group"`):** Contenedor `<div role="group">` que gestiona el estado de selección, la orientación y el foco rotatorio.
- **`ToggleGroupItem` (`data-slot="toggle-group-item"`):** `<button type="button">` nativo registrado con su `ToggleGroup` propietario, portando `value: string`.

### 5.2 Selection Model & Pure Value Reducers

Siguiendo `disclosure/packages/core/src/accordion-value.ts`, la lógica pura de selección reside en `packages/core/src/toggle-group/value.ts`:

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

**Regla de modo único forzado (`deselectable: false`):**
- Cuando `current === itemValue`, `nextSingleToggleValue` devuelve `current`; **no se produce mutación de estado ni se dispara el callback `onValueChange`** (coincidiendo con `disclosure/packages/react/src/accordion.tsx:118`).
- Si `current` comienza como `null` (no se proporcionó `defaultValue`), pulsar cualquier elemento habilitado selecciona ese elemento; a partir de entonces, pulsar el elemento seleccionado no puede volver a `null`.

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

`ToggleGroup` delega el foco rotatorio a `createRovingFocus` de `@zealakit/ui-engine/keyboard` (`ui-engine/src/keyboard/roving-focus.ts`):

- **Configuración pasada a `createRovingFocus`:**
  - `container`: el elemento `[data-slot="toggle-group"]`
  - `orientation`: `options.orientation ?? "horizontal"`
  - `wrap`: `options.wrap ?? true`
  - `dir`: `options.dir ?? "auto"`
  - `homeEnd`: `true`
  - `items`: devuelve los elementos `<button>` `ToggleGroupItem` conectados ordenados por orden visual del DOM (`compareDocumentPosition`, reflejando `omniselect/packages/core/src/dom-order.ts` y `disclosure/packages/react/src/accordion.tsx:153`)
  - `isDisabled`: `(item) => item.hasAttribute("disabled") || item.getAttribute("aria-disabled") === "true"`

| Key | Orientation | Behavior |
| --- | --- | --- |
| `Tab` / `Shift+Tab` | Ambas | Entra/sale del grupo mediante el único elemento `tabindex="0"`. La parada de tabulación inicial prefiere el primer elemento habilitado seleccionado; en su defecto, el primer elemento habilitado. |
| `ArrowRight` / `ArrowLeft` | `"horizontal"` | Mueve el foco al elemento habilitado siguiente/anterior (invertido automáticamente cuando `dir` es `"rtl"` o el CSS computado `direction === "rtl"`). **NO selecciona automáticamente** (`aria-pressed` solo alterna con clic/`Space`/`Enter`). |
| `ArrowDown` / `ArrowUp` | `"vertical"` | Mueve el foco al elemento habilitado siguiente/anterior, omitiendo los elementos deshabilitados. Respeta `wrap`. |
| `Home` / `End` | Ambas | Salta el foco al primer / último elemento habilitado. |
| `Space` / `Enter` | Ambas | Alterna el `ToggleGroupItem` enfocado (respetando `type`, `deselectable` y `disabled`). |
| Cualquier flecha / `Home` / `End` | Grupo anidado | `ToggleGroup` ignora eventos cuyo destino pertenezca a un descendiente anidado `[data-slot="toggle-group"]` (y llama a `stopPropagation()` cuando se maneja), evitando que los grupos externos roben la navegación interna. |

> **Cuando `rovingFocus: false`:** `createRovingFocus` no se adjunta; cada `ToggleGroupItem` habilitado mantiene `tabIndex={0}` en el orden natural de Tab mientras conserva el estado de selección del grupo y `data-orientation`.

### 5.6 `ToggleGroup` ARIA & `data-*` Attribute Contract

| Element | Attribute | Value | Condition |
| --- | --- | --- | --- |
| `ToggleGroup` | `role` | `"group"` | Siempre |
| `ToggleGroup` | `data-slot` | `"toggle-group"` | Siempre |
| `ToggleGroup` | `data-orientation` | `"horizontal" \| "vertical"` | Siempre |
| `ToggleGroup` | `data-disabled` | `""` | Cuando `disabled === true` en el grupo |
| `ToggleGroupItem` | `type` | `"button"` | Siempre |
| `ToggleGroupItem` | `aria-pressed` | `"true" \| "false"` | Siempre |
| `ToggleGroupItem` | `disabled` | `true` / `""` | Cuando `group.disabled \|\| item.disabled` |
| `ToggleGroupItem` | `tabindex` | `0 \| -1` | Gestionado por `createRovingFocus` cuando `rovingFocus !== false` |
| `ToggleGroupItem` | `data-slot` | `"toggle-group-item"` | Siempre |
| `ToggleGroupItem` | `data-state` | `"on" \| "off"` | Siempre |
| `ToggleGroupItem` | `data-orientation` | `"horizontal" \| "vertical"` | Refleja el grupo padre |
| `ToggleGroupItem` | `data-disabled` | `""` | Cuando `group.disabled \|\| item.disabled` |
| `ToggleGroupItem` | `data-hovered` | `""` | Hover de puntero no táctil cuando está habilitado |
| `ToggleGroupItem` | `data-pressed` | `""` | Retención activa de puntero/Space cuando está habilitado |
| `ToggleGroupItem` | `data-focus-visible` | `""` | Foco en modalidad de teclado |

### 5.7 `ToggleGroup` Edge Cases

1. **Todos los elementos deshabilitados:** Ningún elemento es alcanzable mediante teclas de flecha; `createRovingFocus` devuelve `activeIndex = -1` y establece `tabindex="-1"` en todos los elementos limpiamente sin lanzar errores.
2. **El elemento enfocado se deshabilita o se desmonta:** El adaptador llama a `roving.refresh()` en el efecto/observador del DOM; si el elemento actualmente tabulable pasó a estar deshabilitado o desconectado, `createRovingFocus` promueve el siguiente elemento habilitado a `tabindex="0"`.
3. **Elemento seleccionado deshabilitado o desmontado dinámicamente:** Su valor de selección permanece intacto en `value` (evitando pérdida silenciosa de datos en formularios/estado controlados) a menos que se cambie programáticamente.
4. **`value` duplicado en `ToggleGroupItem`:** Emite un diagnóstico `devWarn` en compilaciones que no son de producción; el primer nodo DOM registrado gana para el mapeo de foco.
5. **Mutación del prop `type` en tiempo de ejecución:** Cambiar `type` (`"single"` ↔ `"multiple"`) después del montaje emite un `devWarn` (coincidiendo con la disciplina de ciclo de vida de `disclosure/packages/react/src/accordion.tsx`).
6. **Límite sin ajuste (`wrap: false`):** Pulsar `ArrowRight` en el último elemento habilitado o `ArrowLeft` en el primero mantiene el foco en el elemento límite y evita el desplazamiento por defecto.
7. **Grupo de un solo elemento:** `wrap` y las teclas de flecha mantienen el foco en ese único elemento habilitado sin errores.

---

## 6. Cross-Framework Adapter API Surface

Todos los adaptadores envuelven `@zealakit/toggle` y exponen patrones idiomáticos de componente/hook/enlace equivalentes a `disclosure`, `pattern-input` y `omniselect`:

| Package | Public Exports | State / Model Binding |
| --- | --- | --- |
| **`@zealakit/toggle`** | `createSwitchController`, `createToggleButtonController`, `createToggleGroupController`, `createSwitchState`, `switchReducer`, `getSwitchProps`, `getSwitchThumbProps`, `getSwitchInputProps`, `createToggleButtonState`, `toggleButtonReducer`, `getToggleButtonProps`, `createToggleGroupState`, `toggleGroupReducer`, `getToggleGroupProps`, `getToggleGroupItemProps`, `isToggleSelected`, `nextSingleToggleValue`, `nextMultipleToggleValue`, `ATTR_*`, `TOGGLE_SLOTS`, `boolAttr`, `toReactProps`, `ToggleOptionsError` | `Store<S>` observable + `createControllable<T>` |
| **`@zealakit/toggle-vanilla`** | `createToggle(options?)` (`refresh()`, `destroy()`), `initSwitch(root, options?)`, `initToggleButton(root, options?)`, `initToggleGroup(root, options?)` | Opciones imperativas (`onCheckedChange`, etc.) + marcado declarativo `[data-toggle-switch]`, `[data-toggle-button]`, `[data-toggle-group]` |
| **`@zealakit/toggle-react`** | `Switch`, `SwitchThumb` (`Switch.Thumb`), `ToggleButton`, `ToggleGroup`, `ToggleGroupItem` (`ToggleGroup.Item`), `useSwitch`, `useToggleButton`, `useToggleGroup` | Props de React (`checked` / `defaultChecked` / `onCheckedChange`, `pressed` / `defaultPressed` / `onPressedChange`, `value` / `defaultValue` / `onValueChange`) |
| **`@zealakit/toggle-vue`** | `Switch`, `SwitchThumb`, `ToggleButton`, `ToggleGroup`, `ToggleGroupItem`, claves de contexto (`SwitchContextKey`, `ToggleGroupContextKey`) | `v-model` de Vue (`modelValue` / `checked` + `update:checked`, `pressed` + `update:pressed`, `value` + `update:value`) + eventos `*Change` (coincidiendo con `disclosure/packages/vue/src/accordion.ts`) |
| **`@zealakit/toggle-svelte`** | `Switch`, `SwitchThumb`, `ToggleButton`, `ToggleGroup`, `ToggleGroupItem`, auxiliares de contexto | Runes de Svelte 5 con props `$bindable()` (`bind:checked`, `bind:pressed`, `bind:value`) + callbacks `on*Change` |

---

## 7. Master `data-*` Styling & Testing Contract

Cada constante siguiente se define una sola vez en `packages/core/src/attributes/names.ts` (reflejando `notice/packages/core/src/attributes/names.ts`):

| Attribute | Values | Elements | Purpose |
| --- | --- | --- | --- |
| `data-slot` | `"switch"`, `"switch-thumb"`, `"switch-input"`, `"toggle"`, `"toggle-group"`, `"toggle-group-item"` | Todas las partes | Gancho estable para estilización y selectores E2E |
| `data-state` | `"checked" \| "unchecked"` (`Switch`, `SwitchThumb`), `"on" \| "off"` (`ToggleButton`, `ToggleGroupItem`) | Controles con estado y pulgares | Selector principal de estado visual |
| `data-orientation` | `"horizontal" \| "vertical"` | `ToggleGroup`, `ToggleGroupItem` | Gancho de eje de diseño |
| `data-checked` | `""` (presente cuando es `true`, omitido cuando es `false`) | `Switch`, `SwitchThumb` | Selector abreviado de atributo |
| `data-disabled` | `""` (presente cuando es `true`) | Todos los controles y pulgares | Estilización de deshabilitado |
| `data-readonly` | `""` (presente cuando es `true`) | `Switch`, `SwitchThumb` | Estilización de solo lectura |
| `data-required` | `""` (presente cuando es `true`) | `Switch`, `SwitchThumb` | Estilización de indicador obligatorio |
| `data-invalid` | `""` (presente cuando es `true`) | `Switch`, `SwitchThumb` | Estilización de error de validación |
| `data-hovered` | `""` (presente en hover no táctil) | `Switch`, `SwitchThumb`, `ToggleButton`, `ToggleGroupItem` | Estilización de hover de puntero |
| `data-pressed` | `""` (presente durante retención activa de puntero/Space) | `Switch`, `SwitchThumb`, `ToggleButton`, `ToggleGroupItem` | Retroalimentación transitoria de pulsación |
| `data-focus-visible` | `""` (presente cuando está enfocado bajo modalidad `"keyboard"`) | `Switch`, `ToggleButton`, `ToggleGroupItem` | Anillo de foco de teclado mediante modalidad `@zealakit/ui-engine` |

---

## 8. Error Handling & Dev Diagnostics

1. **`ToggleOptionsError`** (subclase tipada de `Error` en `packages/core/src/shared/errors.ts`, reflejando `pattern-input`):
   - Lanzado síncronamente ante opciones estructurales inválidas:
     - `type` de `ToggleGroup` no es ni `"single"`, ni `"multiple"`, ni `undefined`.
     - `orientation` de `ToggleGroup` no es ni `"horizontal"`, ni `"vertical"`, ni `undefined`.
     - `ToggleGroup` `type: "multiple"` recibe un `value` o `defaultValue` que no es un array.
     - `ToggleGroup` `type: "single"` recibe un `value` o `defaultValue` que es un array.
2. **Advertencias de desarrollo no fatales (`devWarn`, condicionadas a `process.env.NODE_ENV !== "production"`):**
   - Cambio entre props controlados y no controlados a mitad del ciclo de vida (`createControllable`).
   - `value` duplicado registrado entre `ToggleGroupItem` hermanos.
   - Cambio de `type` de `ToggleGroup` después del montaje.
   - Falta de nombre accesible en el enlace DOM (`!el.textContent?.trim() && !el.hasAttribute("aria-label") && !el.hasAttribute("aria-labelledby")`).

---

## 9. Verification & Test Plan

### 9.1 Layered Automated Test Suites

| Layer | Runner & Environment | Scope |
| --- | --- | --- |
| **Pruebas unitarias puras del núcleo** | `node --test packages/core/tests/*.test.ts` (sin DOM) + `tsc -p packages/core/tsconfig.pure.json --noEmit` | Máquinas de estado, `switchReducer`, `toggleButtonReducer`, `toggleGroupReducer`, `nextSingleToggleValue`, `nextMultipleToggleValue`, getters de props, `ToggleOptionsError`. |
| **Pruebas de enlace DOM del núcleo** | `node --import ./tests/setup.ts --test packages/core/tests/dom/*.test.ts` (`happy-dom`) | `attach-switch`, `attach-toggle-button`, `attach-toggle-group` (integración de `createRovingFocus`, flechas RTL, salto de deshabilitados, envío/reinicio/validación de `<form>`, modalidad `data-focus-visible`, guarda de composición IME). |
| **Pruebas de paridad de adaptadores** | `node --import ./tests/setup.ts --test packages/{vanilla,react,vue,svelte}/tests/*.test.ts` contra `dist/` compilado | Testing Library React, `@vue/test-utils`, pruebas de montaje/enlace de Svelte 5, `refresh()`/`destroy()` de Vanilla `createToggle`. |
| **Matrices de cumplimiento compartidas (`tests/step-1b/`)** | `node --test tests/step-1b/*.test.ts` | `apg-matrix.json` (100% cubierto en los 4 adaptadores), `hydration-matrix.json` (HTML SSR -> hidratación cliente sin discrepancias), `nesting-matrix.json` (`ToggleGroup` anidado, `Switch` dentro de `<form>`). |
| **Auditoría de accesibilidad** | `axe-core` dentro de pruebas de adaptadores + Playwright E2E | 0 infracciones en todos los estados (`checked`/`unchecked`, `on`/`off`, `disabled`, `readOnly`, `required`/`invalid`, `horizontal`/`vertical`). |
| **Matriz manual de tecnología de asistencia** | VoiceOver (macOS Safari) + NVDA (Windows Firefox/Chrome) | Verificar anuncio de `role="switch"` ("on"/"off"), `aria-readonly`, `aria-pressed` y movimiento de foco por flechas de `ToggleGroup` sin selección accidental. |

### 9.2 Repository Gate Commands (`pnpm check`)

Refleja `disclosure/package.json` y `ui-engine/package.json`:

1. `pnpm build` (`tsc` para core/vanilla/react/vue; `svelte-package` para svelte)
2. `pnpm typecheck` (`tsconfig.json`, `tests/tsconfig.json`, `packages/core/tsconfig.pure.json`, `svelte-check`)
3. `pnpm test` + `pnpm test:step-1b`
4. `pnpm lint` (`oxlint`) + `pnpm format:check` (`oxfmt --check`)
5. `pnpm check:engine-usage` (`G1`: solo peer `@zealakit/ui-engine`, sin regiones activas duplicadas ni registros globales)
6. `pnpm check:dom-private` (`G4`: `packages/core/src/dom` ausente de `exports` y `files`)
7. `pnpm check:html-sinks` (`NS3`), `pnpm check:internal-leak`, `pnpm check:file-names` (`X30`), `pnpm check:isolation` (`X36`), `pnpm check:size-regression` (`X31`)
8. `pnpm readme:check` y `pnpm release:check`

---

## 10. Grounded Sibling Reference Index & Open Design Decisions

| Topic | Sibling Grounding Reference |
| --- | --- |
| Monorrepositorio de 5 paquetes, `oxlint`/`oxfmt`, `tsconfig.base.json`, puertas `pnpm check` | `disclosure/package.json`, `disclosure/tsconfig.base.json`, `disclosure/.oxlintrc.json`, `disclosure/scripts/*` |
| Contrato peer `@zealakit/ui-engine` (`^1.0.0-beta.3`, solo entradas públicas) | `ui-engine/package.json`, `ui-engine/specs/ui-engine-spec.md`, `disclosure/scripts/check-engine-usage.mjs` |
| Foco rotatorio, guarda IME, puntero principal, modalidad, anunciador, IDs | `ui-engine/src/keyboard/roving-focus.ts`, `ui-engine/src/keyboard/composition-guard.ts`, `ui-engine/src/pointer/is-primary-pointer.ts`, `ui-engine/src/internal/focus/modality.ts`, `ui-engine/src/announcer/announce.ts`, `ui-engine/src/id/index.ts` |
| Núcleo puro + `tsconfig.pure.json` + `contract.ts` + `prop-getters.ts` | `pattern-input/packages/core/tsconfig.pure.json`, `pattern-input/packages/core/src/contract.ts`, `pattern-input/packages/core/src/otp/prop-getters.ts` |
| `Store<S>`, `createControllable<T>`, `compareDomOrder`, `visuallyHiddenStyle`, reinicio/validación de `<form>` oculto | `omniselect/packages/core/src/store/store.ts`, `omniselect/packages/core/src/store/controllable.ts`, `omniselect/packages/core/src/dom-order.ts`, `omniselect/packages/core/src/form.ts`, `omniselect/packages/react/src/select/root.tsx` |
| `data-slot`, `boolAttr` (`"" \| undefined`), fuente única `attributes/names.ts` | `disclosure/packages/react/src/accordion.tsx`, `notice/packages/core/src/attributes/names.ts` |
| Reductor puro de valor único/múltiple | `disclosure/packages/core/src/accordion-value.ts` |
| Convenciones de adaptadores (React compuesto, Vue solo TS `defineComponent` + `h()`, Svelte 5 runes, Vanilla `create*`) | `disclosure/packages/react/src/accordion.tsx`, `disclosure/packages/vue/src/accordion.ts`, `disclosure/packages/svelte/src/accordion.svelte`, `disclosure/packages/vanilla/src/create-disclosure.ts` |

### Open Design Decisions to Confirm Before Implementation

1. **Publicación del paquete principal frente a integración (vendoring):** Esta especificación mantiene `@zealakit/toggle` publicado (`"private": false`) y referenciado mediante `peerDependencies: { "@zealakit/toggle": "workspace:^" }`, coincidiendo con `pattern-input`, `notice`, `overlay` y `disclosure/packages/core/package.json`. Si el equipo prefiere integración privada en `dist/vendor/core` (como se describe en `disclosure/.agents/AGENTS.md`), actualice `"private": true` en `packages/core/package.json` y añada `scripts/vendor-core.mjs` antes de la Fase 3.
2. **Nombre del prop de deselección en modo único:** Aquí se especifica `deselectable?: boolean` (por defecto `true`) para `ToggleGroup` (más idiomático para botones que `collapsible` de `Accordion`). Confirmar si se prefiere `deselectable` o `allowEmpty` en toda la documentación de Zealakit.
3. **Participación de `ToggleGroup` en formularios:** Diferida a v1.1 para mantener ligero el núcleo de v1 (`size-baseline.json`); si se requiere para v1, añadir props `name`/`form` reflejando el renderizado de `<input>` oculto de `omniselect`.
