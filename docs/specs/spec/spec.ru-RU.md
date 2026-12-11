# Technical & Behavioral Specification — `@zealakit/toggle`

Эта спецификация определяет архитектуру, контракты зависимостей, конечные автоматы, API пропов и событий, правила доступности, контракты стилизации `data-*`, граничные случаи и план верификации для монорепозитория Zealakit `toggle` (`@zealakit/toggle` и его адаптеров для Vanilla, React, Vue и Svelte).

Каждое соглашение по структуре каталогов, правило TypeScript, формат атрибутов и интеграция с `@zealakit/ui-engine` основаны на существующих смежных пакетах в рабочем пространстве.

---

## 1. Repository & Directory Structure

### 1.1 Monorepo Layout

Повторяет 5-пакетную структуру, используемую в `disclosure`, `notice`, `overlay`, `omniselect`, `pattern-input` и `treeview`:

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

Все имена файлов и каталогов строго соответствуют `kebab-case` (`X30`), за исключением файлов компонентов `.svelte`, где имя файла совпадает с экспортируемым компонентом (`PascalCase.svelte` или `kebab-case.svelte`; `disclosure/packages/svelte/src/` использует `kebab-case.svelte`, например `accordion-item.svelte`, что также удовлетворяет `KEBAB` без исключения).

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
Повторяет `disclosure/packages/vue/src/`: **строго файлы TypeScript (`defineComponent` + `h()`), ноль SFC `.vue`**.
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
Повторяет `disclosure/packages/svelte/src/`: руны Svelte 5 (`$props`, `$bindable`, `$state`, `$derived`), компилируемые через `svelte-package -i src -o dist`.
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

Все пакеты задают `"type": "module"`, `"engines": { "node": ">=20" }`, `"publishConfig": { "access": "public" }` и объявляют `@zealakit/ui-engine` (`^1.0.0-beta.3`) и `happy-dom` (`^21.0.4`) в `devDependencies` для сборки и тестирования.

### 2.2 `@zealakit/ui-engine` Public Import Surface

`toggle` импортирует **только** из публичных точек входа `@zealakit/ui-engine` (проверено по `ui-engine/package.json` и `ui-engine/src/`). `@zealakit/ui-engine/internal` **не** используется, что позволяет сохранить диапазон peer-зависимости `^1.0.0-beta.3` (`X23`).

| Entry Point | Imported Symbols | Used By | Purpose |
| --- | --- | --- | --- |
| `@zealakit/ui-engine` | `createId` | Vanilla-адаптер / императивные DOM-биндеры | Генерирует уникальные на странице ID (`"zealakit-toggle-<n>"`), если отсутствуют `useId()` фреймворка или пользовательский `id` |
| `@zealakit/ui-engine` | `announce`, `type Politeness` | `Switch`, `ToggleButton`, `ToggleGroup` | Отправляет опциональные вежливые объявления статуса для экранного диктора через единую общестраничную live-область (`D10`) |
| `@zealakit/ui-engine` | `focusElement` | `Switch` (валидация `onInvalid`) | Безопасно переводит DOM-фокус на кнопку переключателя, когда скрытый `<input>` не проходит нативную валидацию ограничений |
| `@zealakit/ui-engine` | `getModality`, `subscribeModality`, `type Modality`, `type Cleanup` | `dom/attach-*.ts` | Отслеживает модальность `"keyboard"` vs `"pointer"` для согласованного управления `data-focus-visible` во всех пакетах Zealakit |
| `@zealakit/ui-engine/keyboard` | `createRovingFocus`, `type RovingFocusHandle`, `type RovingFocusOptions`, `type RovingOrientation`, `type RovingDirection` | `dom/attach-toggle-group.ts` | Управляет навигацией стрелками, инверсией RTL `dir`, `Home`/`End`, опциональным `wrap`, пропуском отключённых элементов и единой остановкой `tabindex="0"` |
| `@zealakit/ui-engine/keyboard` | `isImeComposing` | `dom/attach-*.ts`, адаптеры | Предотвращает обработку `Enter`/`Space`/стрелок во время активной сессии IME-композиции |
| `@zealakit/ui-engine/pointer` | `isPrimaryPointer` | `dom/attach-*.ts`, адаптеры | Отфильтровывает неосновные кнопки мыши (`event.button !== 0`) и вторичные указатели при `pointerdown` |

### 2.3 Architectural & Styling Decoupling Boundaries

1. **Ноль визуальных стилей (`BR-ARC-04`):** Ни `@zealakit/toggle`, ни один из адаптеров не поставляет файлы `.css`, переменные тем, SVG-иконки или классы раскладки. Всё визуальное оформление управляется извне через `data-slot`, `data-state`, `data-orientation` и булевы атрибуты `data-*`.
2. **Единственный разрешённый inline-стиль:** `visuallyHiddenStyle` (определённый в `packages/core/src/shared/form.ts`, повторяющий `omniselect/packages/core/src/form.ts`) применяется исключительно к скрытому `<input type="checkbox">` внутри `Switch` при активном участии в форме, чтобы браузерные подсказки валидации ограничений и `FormData` работали без занятия места в раскладке.
3. **Ноль запрещённых стоков (`NS3`) и приватная изоляция DOM (`NQ6`):**
   - `packages/core/src/index.ts` должен компилироваться под `tsconfig.pure.json` (`"lib": ["ES2022"]`, исключая `src/dom` и `src/attach`).
   - `packages/core/package.json` `"exports"` открывает `.` и `./attach` (и `./package.json`); `src/dom/` никогда не экспортируется и не включается в `files`.
   - Адаптеры никогда не создают собственные области `aria-live` (`NQ2`) или реестры `Symbol.for("@zealakit/...")` (`NQ2`).

---

## 3. Component Specification: `Switch`

### 3.1 Anatomy & DOM Elements

- **`Switch` (`data-slot="switch"`):** Нативный `<button type="button" role="switch">`.
- **`SwitchThumb` (`data-slot="switch-thumb"`):** Опциональный декоративный дочерний `<span aria-hidden="true">`, отражающий `data-state`, `data-disabled`, `data-readonly`, `data-hovered`, `data-pressed` и `data-checked` родительского переключателя.
- **Скрытый элемент формы (`data-slot="switch-input"`):** Визуально скрытый `<input type="checkbox" tabIndex={-1} aria-hidden="true" style={visuallyHiddenStyle}>`, рендерящийся **только** тогда, когда `name !== undefined || required === true || form !== undefined`.

### 3.2 State Machine

`SwitchState` разделяет **постоянное состояние значения** (`checked`), **состояние валидации** (`invalid`, `invalidProp`) и **кратковременные флаги взаимодействия** (`hovered`, `pressed`, `focused`, `focusVisible`):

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

**Правила кратковременного состояния взаимодействия:**
- `POINTER_ENTER` (`pointerType !== "touch"` и `!disabled`): устанавливает `hovered = true`. Сенсорные указатели никогда не устанавливают `hovered = true` (предотвращает «залипание» hover на мобильных устройствах).
- `POINTER_LEAVE` / `BECOME_DISABLED`: сбрасывает `hovered = false`, `pressed = false`.
- `POINTER_DOWN` (`isPrimaryPointer` и `!disabled` и `!readOnly`): устанавливает `pressed = true`.
- `POINTER_UP` / `POINTER_CANCEL` / `BLUR`: сбрасывает `pressed = false`.
- `KEY_DOWN` (`Space` при `!disabled && !readOnly && !repeat && !isImeComposing`): устанавливает `pressed = true`.
- `KEY_UP` (`Space`): сбрасывает `pressed = false` и отправляет `TOGGLE` (если не отменено и не `disabled`/`readOnly`).
- `FOCUS`: устанавливает `focused = true`, `focusVisible = (getModality() === "keyboard")`.
- `BLUR`: сбрасывает `focused = false`, `focusVisible = false`, `pressed = false`.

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
| `Tab` / `Shift+Tab` | `!disabled` | Фокусирует/снимает фокус с `<button role="switch">`. **Переключатели с `readOnly` остаются в порядке Tab** (`aria-readonly="true"`). |
| `Space` (`keydown`) | `!disabled && !readOnly && !event.repeat && !isImeComposing(event)` | Вызывает `event.preventDefault()` (предотвращает прокрутку страницы и подавляет дублирующий синтез клика нативного `<button>` при обработке на `keyup`, см. примечание ниже) и устанавливает `pressed = true`. |
| `Space` (`keyup`) | `!disabled && !readOnly && pressed` | Сбрасывает `pressed = false` и переключает `checked`. |
| `Enter` (`keydown`) | `!disabled && !readOnly && !event.repeat && !isImeComposing(event)` | Вызывает `event.preventDefault()` (предотвращает отправку внешней `<form>` и нативный синтез клика) и немедленно переключает `checked`. |
| `Click` (`click`) | `!event.defaultPrevented && !disabled && !readOnly` | Переключает `checked` (обрабатывает клик мышью, касание и активацию через `<label htmlFor>`). Примечание: если `Space`/`Enter` последовательно отменяют действие по умолчанию на `keydown`/`keyup`, синтетический `click` не срабатывает дважды. |
| `Space` / `Enter` / `Click` | `disabled || readOnly` | `Space`/`Enter` по-прежнему вызывают `event.preventDefault()` при `readOnly`, чтобы страница не прокручивалась и форма не отправлялась; состояние **не** меняется, и `onCheckedChange` **не** вызывается. |

> **Инвариант предотвращения двойного переключения:** Поскольку `Switch` рендерит `<button type="button">`, браузеры нативно синтезируют событие `click` на `Space` `keyup` и `Enter` `keydown`, если это не предотвратить. Поэтому:
> - `Enter` `keydown` вызывает `event.preventDefault()` и выполняет `toggle()` один раз.
> - `Space` `keydown` вызывает `event.preventDefault()` (предотвращая прокрутку) и устанавливает `pressed = true`; `Space` `keyup` вызывает `event.preventDefault()` и выполняет `toggle()` один раз (сбрасывая `pressed = false`). Нативный `click` срабатывает только для кликов указателем и перенаправления кликов с `<label>`.

### 3.5 HTML Form Submission, Constraint Validation & Reset

1. **Отправка формы (`FormData`):**
   - Когда `checked === true` и `!disabled`, скрытый `<input type="checkbox">` имеет `checked = true` и отправляет `name=value` (по умолчанию `value` равен `"on"`).
   - Когда `checked === false` или `disabled === true`, для `name` ничего не отправляется (стандартное поведение HTML-чекбокса).
   - Когда `readOnly === true` и `!disabled`, скрытый `<input type="checkbox">` **НЕ должен** получать HTML-атрибут `disabled`, чтобы переключатели `readOnly` продолжали отправлять своё отмеченное значение в `FormData`.
2. **Валидация ограничений (`required` и `invalid`):**
   - Скрытый чекбокс несёт `required={required}` (если не `disabled`).
   - При событии `invalid` на скрытом чекбоксе (возникающем при `form.checkValidity()` / `form.reportValidity()` / отправке, когда `required && !checked`):
     1. Установить внутреннее `state.invalid = true`.
     2. Вызвать `focusElement(switchButtonElement)` из `@zealakit/ui-engine` (чтобы фокус попал на видимую кнопку переключателя, а не на скрытый input с `tabIndex={-1}`).
   - Когда пользователь впоследствии переключает `checked` в `true`, внутреннее `state.invalid` сбрасывается в `false`. Внешний проп `invalidProp` никогда не очищается внутренним взаимодействием.
   - Выставляемое состояние невалидности: `isInvalid = state.invalid || state.invalidProp`.
3. **Сброс формы (событие `reset` на `<form>`):**
   - Прикрепить слушатель события `reset` к `hiddenInput.form` (по аналогии с `omniselect/packages/react/src/select/root.tsx:304`).
   - Внутри `queueMicrotask(() => controller.reset())`:
     - Неуправляемый режим: восстанавливает `checked` до `defaultChecked` (очищая внутреннее `invalid`), вызывая `onCheckedChange(defaultChecked)`, если значение изменилось.
     - Управляемый режим: не мутирует внутреннее управляемое значение напрямую, очищает внутреннее `invalid` и вызывает `onCheckedChange(defaultChecked)`, если `checked !== defaultChecked`.

### 3.6 Screen-Reader Announcements

- Нативная семантика на первом месте: `role="switch"` + `aria-checked="true" | "false"` позволяет экранным дикторам нативно объявлять роль переключателя и переходы состояния при переключении.
- Когда настроен `announce` (`true`, строка или `(checked) => string`):
  - `true` отправляет краткий статус по умолчанию (например, `"On"` / `"Off"` или локализованную потребителем строку через колбэк).
  - Вызывает `announce(message, { politeness: options.announcePoliteness ?? "polite" })` из `@zealakit/ui-engine`.
  - Никогда не создаёт локальную для компонента область `aria-live` (`NQ2`).

### 3.7 `Switch` ARIA & `data-*` Attribute Contract

| Attribute | Target | Value | Condition |
| --- | --- | --- | --- |
| `type` | `Switch` | `"button"` | Всегда |
| `role` | `Switch` | `"switch"` | Всегда |
| `aria-checked` | `Switch` | `"true" \| "false"` | Всегда |
| `aria-readonly` | `Switch` | `"true"` | Когда `readOnly === true` (иначе опущен) |
| `aria-required` | `Switch` | `"true"` | Когда `required === true` (иначе опущен) |
| `aria-invalid` | `Switch` | `"true"` | Когда `isInvalid === true` (иначе опущен) |
| `disabled` | `Switch` | `true` / `""` | Когда `disabled === true` (иначе опущен) |
| `data-slot` | `Switch` / `SwitchThumb` / Input | `"switch"` / `"switch-thumb"` / `"switch-input"` | Всегда |
| `data-state` | `Switch` & `SwitchThumb` | `"checked" \| "unchecked"` | Всегда |
| `data-checked` | `Switch` & `SwitchThumb` | `""` | Когда `checked === true` (иначе опущен) |
| `data-disabled` | `Switch` & `SwitchThumb` | `""` | Когда `disabled === true` (иначе опущен) |
| `data-readonly` | `Switch` & `SwitchThumb` | `""` | Когда `readOnly === true` (иначе опущен) |
| `data-required` | `Switch` & `SwitchThumb` | `""` | Когда `required === true` (иначе опущен) |
| `data-invalid` | `Switch` & `SwitchThumb` | `""` | Когда `isInvalid === true` (иначе опущен) |
| `data-hovered` | `Switch` & `SwitchThumb` | `""` | Когда `hovered === true` (иначе опущен) |
| `data-pressed` | `Switch` & `SwitchThumb` | `""` | Когда `pressed === true` (иначе опущен) |
| `data-focus-visible` | `Switch` | `""` | Когда `focusVisible === true` (иначе опущен) |

### 3.8 `Switch` Edge Cases

- **Переход Controlled ↔ Uncontrolled:** Предупреждает один раз в dev-режиме (`devWarn`), если `checked` меняется между `undefined` и `boolean` после монтирования (повторяет `omniselect/packages/core/src/store/controllable.ts`).
- **Отклонение в управляемом режиме:** Если `checked={false}` управляется извне, а `onCheckedChange` не обновляет `checked`, то `aria-checked` и скрытый `<input>` остаются `false` (строго отражая управляемое состояние).
- **Связывание `<label htmlFor={id}>`:** Передача `id` помещает `id` на `<button role="switch">` (никогда на скрытый `<input>`), поэтому клик по `<label>` корректно нажимает кнопку переключателя без двойного срабатывания.
- **`disabled` + `required`:** Отключённые переключатели нельзя переключить, и они исключены из нативной валидации ограничений.
- **`readOnly` + `required`:** Когда `readOnly={true}`, `required={true}` и `checked={false}`, валидация формы ожидаемо завершается ошибкой, и `focusElement(switchButton)` фокусирует кнопку.
- **Безопасность SSR:** Первичный рендер вычисляет `focusVisible = false`, `hovered = false`, `pressed = false` без обращения к `window` или `document`.

---

## 4. Component Specification: `ToggleButton`

### 4.1 Anatomy & DOM Elements

- **`ToggleButton` (`data-slot="toggle"`):** Нативный `<button type="button">` с `aria-pressed`.

### 4.2 State Machine

`ToggleButton` явно изолирует **постоянный выбор** (`pressed`) от **кратковременного взаимодействия** (`activePress`, `hovered`, `focused`, `focusVisible`):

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

*(Ортогональные кратковременные флаги `hovered`, `activePress`, `focused`, `focusVisible` переходят независимо от `On`/`Off` и немедленно сбрасывают `hovered = false`, `activePress = false`, когда `disabled` становится `true`, при `blur` или при `pointercancel`.)*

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

- **Клавиатура:**
  - `Tab` / `Shift+Tab`: Вводит/выводит фокус кнопки (если не `disabled`).
  - `Space`: `keydown` вызывает `event.preventDefault()`, устанавливает `activePress = true` (защищено `!disabled && !event.repeat && !isImeComposing(event)`); `keyup` вызывает `event.preventDefault()`, сбрасывает `activePress = false` и переключает `pressed`.
  - `Enter`: `keydown` вызывает `event.preventDefault()`, переключает `pressed` один раз (защищено `!disabled && !event.repeat && !isImeComposing(event)`).
- **Указатель:**
  - `pointerenter`: устанавливает `hovered = true` только при `event.pointerType !== "touch"` и `!disabled`.
  - `pointerleave`: сбрасывает `hovered = false` и `activePress = false`.
  - `pointerdown`: устанавливает `activePress = true` только при `isPrimaryPointer(event)` и `!disabled`.
  - `pointerup` / `pointercancel`: сбрасывает `activePress = false`.
  - `click`: переключает `pressed`, если `!event.defaultPrevented && !disabled`.

### 4.5 `ToggleButton` ARIA & `data-*` Attribute Contract

| Attribute | Target | Value | Condition |
| --- | --- | --- | --- |
| `type` | `ToggleButton` | `"button"` | Всегда |
| `aria-pressed` | `ToggleButton` | `"true" \| "false"` | Всегда |
| `disabled` | `ToggleButton` | `true` / `""` | Когда `disabled === true` (иначе опущен) |
| `data-slot` | `ToggleButton` | `"toggle"` | Всегда |
| `data-state` | `ToggleButton` | `"on" \| "off"` | Всегда (`"on"` при `pressed === true`, `"off"` при `false`) |
| `data-hovered` | `ToggleButton` | `""` | Когда `hovered === true` (иначе опущен) |
| `data-pressed` | `ToggleButton` | `""` | Когда `activePress === true` (иначе опущен) |
| `data-focus-visible` | `ToggleButton` | `""` | Когда `focusVisible === true` (иначе опущен) |
| `data-disabled` | `ToggleButton` | `""` | Когда `disabled === true` (иначе опущен) |

> **Важное семантическое различие:** `data-state="on" | "off"` (и `aria-pressed="true" | "false"`) отражает **постоянный выбор**, тогда как `data-pressed=""` отражает **кратковременное активное нажатие указателем/клавишей**. Это гарантирует, что дизайнеры могут стилизовать выбранные кнопки в покое независимо от отклика на активное нажатие.

### 4.6 `ToggleButton` Edge Cases

- Вызов `event.preventDefault()` в пользовательском `onClick` / `onKeyDown` отменяет внутренний переход переключения.
- Переход в `disabled` во время нажатия (`activePress === true` или `hovered === true`) немедленно сбрасывает `activePress` и `hovered` при синхронизации пропов.
- Быстрое удержание клавиши Space/Enter (`event.repeat === true`) не вызывает осцилляцию состояния.
- Управляемый режим с неизменённым пропом `pressed` игнорирует внутреннюю мутацию, но по-прежнему вызывает `onPressedChange(!pressed)`.

---

## 5. Component Specification: `ToggleGroup`

### 5.1 Anatomy & DOM Elements

- **`ToggleGroup` (`data-slot="toggle-group"`):** Контейнер `<div role="group">`, управляющий состоянием выбора, ориентацией и перемещаемым фокусом.
- **`ToggleGroupItem` (`data-slot="toggle-group-item"`):** Нативный `<button type="button">`, зарегистрированный в своём родительском `ToggleGroup` и несущий `value: string`.

### 5.2 Selection Model & Pure Value Reducers

По аналогии с `disclosure/packages/core/src/accordion-value.ts`, чистая логика выбора располагается в `packages/core/src/toggle-group/value.ts`:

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

**Правило одиночного принудительного режима (`deselectable: false`):**
- Когда `current === itemValue`, `nextSingleToggleValue` возвращает `current`; **мутация состояния не происходит и колбэк `onValueChange` не вызывается** (по аналогии с `disclosure/packages/react/src/accordion.tsx:118`).
- Если `current` начинается с `null` (не передан `defaultValue`), нажатие на любой доступный элемент выбирает его; после этого нажатие на выбранный элемент не может вернуть значение в `null`.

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

`ToggleGroup` делегирует перемещаемый фокус функции `createRovingFocus` из `@zealakit/ui-engine/keyboard` (`ui-engine/src/keyboard/roving-focus.ts`):

- **Конфигурация, передаваемая в `createRovingFocus`:**
  - `container`: элемент `[data-slot="toggle-group"]`
  - `orientation`: `options.orientation ?? "horizontal"`
  - `wrap`: `options.wrap ?? true`
  - `dir`: `options.dir ?? "auto"`
  - `homeEnd`: `true`
  - `items`: возвращает подключённые элементы `<button>` `ToggleGroupItem`, отсортированные в визуальном порядке DOM (`compareDocumentPosition`, по аналогии с `omniselect/packages/core/src/dom-order.ts` и `disclosure/packages/react/src/accordion.tsx:153`)
  - `isDisabled`: `(item) => item.hasAttribute("disabled") || item.getAttribute("aria-disabled") === "true"`

| Key | Orientation | Behavior |
| --- | --- | --- |
| `Tab` / `Shift+Tab` | Оба | Входит/выходит из группы через единственный элемент с `tabindex="0"`. Начальная остановка Tab предпочитает первый выбранный доступный элемент; иначе первый доступный элемент. |
| `ArrowRight` / `ArrowLeft` | `"horizontal"` | Перемещает фокус к следующему/предыдущему доступному элементу (автоматически инвертируется при `dir` равном `"rtl"` или вычисленном CSS `direction === "rtl"`). **НЕ выбирает автоматически** (`aria-pressed` переключается только по клику/`Space`/`Enter`). |
| `ArrowDown` / `ArrowUp` | `"vertical"` | Перемещает фокус к следующему/предыдущему доступному элементу, пропуская отключённые. Учитывает `wrap`. |
| `Home` / `End` | Оба | Переводит фокус на первый / последний доступный элемент. |
| `Space` / `Enter` | Оба | Переключает сфокусированный `ToggleGroupItem` (с учётом `type`, `deselectable` и `disabled`). |
| Любая стрелка / `Home` / `End` | Вложенная группа | `ToggleGroup` игнорирует события, чей target принадлежит вложенному потомку `[data-slot="toggle-group"]` (и вызывает `stopPropagation()` при обработке), не давая внешним группам перехватывать внутреннюю навигацию. |

> **При `rovingFocus: false`:** `createRovingFocus` не подключается; каждый доступный `ToggleGroupItem` сохраняет `tabIndex={0}` в естественном порядке Tab, сохраняя при этом состояние выбора группы и `data-orientation`.

### 5.6 `ToggleGroup` ARIA & `data-*` Attribute Contract

| Element | Attribute | Value | Condition |
| --- | --- | --- | --- |
| `ToggleGroup` | `role` | `"group"` | Всегда |
| `ToggleGroup` | `data-slot` | `"toggle-group"` | Всегда |
| `ToggleGroup` | `data-orientation` | `"horizontal" \| "vertical"` | Всегда |
| `ToggleGroup` | `data-disabled` | `""` | Когда у группы `disabled === true` |
| `ToggleGroupItem` | `type` | `"button"` | Всегда |
| `ToggleGroupItem` | `aria-pressed` | `"true" \| "false"` | Всегда |
| `ToggleGroupItem` | `disabled` | `true` / `""` | Когда `group.disabled \|\| item.disabled` |
| `ToggleGroupItem` | `tabindex` | `0 \| -1` | Управляется `createRovingFocus`, когда `rovingFocus !== false` |
| `ToggleGroupItem` | `data-slot` | `"toggle-group-item"` | Всегда |
| `ToggleGroupItem` | `data-state` | `"on" \| "off"` | Всегда |
| `ToggleGroupItem` | `data-orientation` | `"horizontal" \| "vertical"` | Повторяет родительскую группу |
| `ToggleGroupItem` | `data-disabled` | `""` | Когда `group.disabled \|\| item.disabled` |
| `ToggleGroupItem` | `data-hovered` | `""` | Наведение несенсорным указателем, когда элемент доступен |
| `ToggleGroupItem` | `data-pressed` | `""` | Активное удержание указателя/Space, когда элемент доступен |
| `ToggleGroupItem` | `data-focus-visible` | `""` | Фокус в клавиатурной модальности |

### 5.7 `ToggleGroup` Edge Cases

1. **Все элементы отключены:** Ни один элемент не достижим стрелками; `createRovingFocus` возвращает `activeIndex = -1` и чисто устанавливает `tabindex="-1"` на всех элементах без выброса исключений.
2. **Сфокусированный элемент стал отключённым или размонтировался:** Адаптер вызывает `roving.refresh()` в эффекте/наблюдателе DOM; если текущий табулируемый элемент стал отключённым или отсоединённым, `createRovingFocus` повышает следующий доступный элемент до `tabindex="0"`.
3. **Выбранный элемент динамически отключён или размонтирован:** Его значение выбора остаётся нетронутым в `value` (чтобы избежать тихой потери данных в управляемых формах/состоянии), если не изменено программно.
4. **Дублирующийся `value` на `ToggleGroupItem`:** Выдаёт диагностику `devWarn` в непроизводственных сборках; для отображения фокуса побеждает первый зарегистрированный DOM-узел.
5. **Мутация пропа `type` во время выполнения:** Изменение `type` (`"single"` ↔ `"multiple"`) после монтирования выдаёт `devWarn` (по аналогии с дисциплиной жизненного цикла в `disclosure/packages/react/src/accordion.tsx`).
6. **Незацикленная граница (`wrap: false`):** Нажатие `ArrowRight` на последнем доступном элементе или `ArrowLeft` на первом доступном элементе оставляет фокус на граничном элементе и предотвращает прокрутку по умолчанию.
7. **Группа из одного элемента:** `wrap` и стрелки удерживают фокус на этом единственном доступном элементе без ошибок.

---

## 6. Cross-Framework Adapter API Surface

Все адаптеры оборачивают `@zealakit/toggle` и предоставляют идиоматичные паттерны компонентов/хуков/привязок, соответствующие `disclosure`, `pattern-input` и `omniselect`:

| Package | Public Exports | State / Model Binding |
| --- | --- | --- |
| **`@zealakit/toggle`** | `createSwitchController`, `createToggleButtonController`, `createToggleGroupController`, `createSwitchState`, `switchReducer`, `getSwitchProps`, `getSwitchThumbProps`, `getSwitchInputProps`, `createToggleButtonState`, `toggleButtonReducer`, `getToggleButtonProps`, `createToggleGroupState`, `toggleGroupReducer`, `getToggleGroupProps`, `getToggleGroupItemProps`, `isToggleSelected`, `nextSingleToggleValue`, `nextMultipleToggleValue`, `ATTR_*`, `TOGGLE_SLOTS`, `boolAttr`, `toReactProps`, `ToggleOptionsError` | Наблюдаемый `Store<S>` + `createControllable<T>` |
| **`@zealakit/toggle-vanilla`** | `createToggle(options?)` (`refresh()`, `destroy()`), `initSwitch(root, options?)`, `initToggleButton(root, options?)`, `initToggleGroup(root, options?)` | Императивные опции (`onCheckedChange` и т. д.) + декларативная разметка `[data-toggle-switch]`, `[data-toggle-button]`, `[data-toggle-group]` |
| **`@zealakit/toggle-react`** | `Switch`, `SwitchThumb` (`Switch.Thumb`), `ToggleButton`, `ToggleGroup`, `ToggleGroupItem` (`ToggleGroup.Item`), `useSwitch`, `useToggleButton`, `useToggleGroup` | Пропы React (`checked` / `defaultChecked` / `onCheckedChange`, `pressed` / `defaultPressed` / `onPressedChange`, `value` / `defaultValue` / `onValueChange`) |
| **`@zealakit/toggle-vue`** | `Switch`, `SwitchThumb`, `ToggleButton`, `ToggleGroup`, `ToggleGroupItem`, ключи контекста (`SwitchContextKey`, `ToggleGroupContextKey`) | Vue `v-model` (`modelValue` / `checked` + `update:checked`, `pressed` + `update:pressed`, `value` + `update:value`) + события `*Change` (по аналогии с `disclosure/packages/vue/src/accordion.ts`) |
| **`@zealakit/toggle-svelte`** | `Switch`, `SwitchThumb`, `ToggleButton`, `ToggleGroup`, `ToggleGroupItem`, хелперы контекста | Руны Svelte 5 с пропами `$bindable()` (`bind:checked`, `bind:pressed`, `bind:value`) + колбэки `on*Change` |

---

## 7. Master `data-*` Styling & Testing Contract

Каждая константа ниже определена один раз в `packages/core/src/attributes/names.ts` (по аналогии с `notice/packages/core/src/attributes/names.ts`):

| Attribute | Values | Elements | Purpose |
| --- | --- | --- | --- |
| `data-slot` | `"switch"`, `"switch-thumb"`, `"switch-input"`, `"toggle"`, `"toggle-group"`, `"toggle-group-item"` | Все части | Стабильный хук для стилизации и E2E-селекторов |
| `data-state` | `"checked" \| "unchecked"` (`Switch`, `SwitchThumb`), `"on" \| "off"` (`ToggleButton`, `ToggleGroupItem`) | Элементы с состоянием и бегунки | Основной селектор визуального состояния |
| `data-orientation` | `"horizontal" \| "vertical"` | `ToggleGroup`, `ToggleGroupItem` | Хук оси раскладки |
| `data-checked` | `""` (присутствует при `true`, опущен при `false`) | `Switch`, `SwitchThumb` | Сокращённый селектор атрибута |
| `data-disabled` | `""` (присутствует при `true`) | Все элементы управления и бегунки | Стилизация отключённого состояния |
| `data-readonly` | `""` (присутствует при `true`) | `Switch`, `SwitchThumb` | Стилизация режима только для чтения |
| `data-required` | `""` (присутствует при `true`) | `Switch`, `SwitchThumb` | Стилизация индикатора обязательности |
| `data-invalid` | `""` (присутствует при `true`) | `Switch`, `SwitchThumb` | Стилизация ошибки валидации |
| `data-hovered` | `""` (присутствует при несенсорном наведении) | `Switch`, `SwitchThumb`, `ToggleButton`, `ToggleGroupItem` | Стилизация наведения указателем |
| `data-pressed` | `""` (присутствует при активном удержании указателя/Space) | `Switch`, `SwitchThumb`, `ToggleButton`, `ToggleGroupItem` | Кратковременный отклик нажатия |
| `data-focus-visible` | `""` (присутствует при фокусе в модальности `"keyboard"`) | `Switch`, `ToggleButton`, `ToggleGroupItem` | Кольцо клавиатурного фокуса через модальность `@zealakit/ui-engine` |

---

## 8. Error Handling & Dev Diagnostics

1. **`ToggleOptionsError`** (типизированный подкласс `Error` в `packages/core/src/shared/errors.ts`, по аналогии с `pattern-input`):
   - Выбрасывается синхронно при некорректных структурных опциях:
     - `type` у `ToggleGroup` не является ни `"single"`, ни `"multiple"`, ни `undefined`.
     - `orientation` у `ToggleGroup` не является ни `"horizontal"`, ни `"vertical"`, ни `undefined`.
     - `ToggleGroup` с `type: "multiple"` получает не-массив в `value` или `defaultValue`.
     - `ToggleGroup` с `type: "single"` получает массив в `value` или `defaultValue`.
2. **Нефатальные dev-предупреждения (`devWarn`, ограничены `process.env.NODE_ENV !== "production"`):**
   - Переключение между управляемыми и неуправляемыми пропами в середине жизненного цикла (`createControllable`).
   - Дублирующееся значение `value`, зарегистрированное среди соседних `ToggleGroupItem`.
   - Изменение `type` у `ToggleGroup` после монтирования.
   - Отсутствие доступного имени при DOM-привязке (`!el.textContent?.trim() && !el.hasAttribute("aria-label") && !el.hasAttribute("aria-labelledby")`).

---

## 9. Verification & Test Plan

### 9.1 Layered Automated Test Suites

| Layer | Runner & Environment | Scope |
| --- | --- | --- |
| **Чистые модульные тесты ядра** | `node --test packages/core/tests/*.test.ts` (без DOM) + `tsc -p packages/core/tsconfig.pure.json --noEmit` | Конечные автоматы, `switchReducer`, `toggleButtonReducer`, `toggleGroupReducer`, `nextSingleToggleValue`, `nextMultipleToggleValue`, геттеры пропов, `ToggleOptionsError`. |
| **Тесты DOM-привязки ядра** | `node --import ./tests/setup.ts --test packages/core/tests/dom/*.test.ts` (`happy-dom`) | `attach-switch`, `attach-toggle-button`, `attach-toggle-group` (интеграция `createRovingFocus`, стрелки RTL, пропуск отключённых, отправка/сброс/валидация `<form>`, модальность `data-focus-visible`, защита от IME-композиции). |
| **Тесты паритета адаптеров** | `node --import ./tests/setup.ts --test packages/{vanilla,react,vue,svelte}/tests/*.test.ts` по собранному `dist/` | Testing Library React, `@vue/test-utils`, тесты монтирования/привязки Svelte 5, `refresh()`/`destroy()` для Vanilla `createToggle`. |
| **Общие матрицы соответствия (`tests/step-1b/`)** | `node --test tests/step-1b/*.test.ts` | `apg-matrix.json` (100% покрытие во всех 4 адаптерах), `hydration-matrix.json` (SSR HTML -> клиентская гидратация без расхождений), `nesting-matrix.json` (вложенный `ToggleGroup`, `Switch` внутри `<form>`). |
| **Аудит доступности** | `axe-core` в тестах адаптеров + Playwright E2E | 0 нарушений во всех состояниях (`checked`/`unchecked`, `on`/`off`, `disabled`, `readOnly`, `required`/`invalid`, `horizontal`/`vertical`). |
| **Матрица ручного тестирования вспомогательными технологиями** | VoiceOver (macOS Safari) + NVDA (Windows Firefox/Chrome) | Проверка объявлений `role="switch"` ("on"/"off"), `aria-readonly`, `aria-pressed` и перемещения фокуса стрелками в `ToggleGroup` без случайного выбора. |

### 9.2 Repository Gate Commands (`pnpm check`)

Повторяет `disclosure/package.json` и `ui-engine/package.json`:

1. `pnpm build` (`tsc` для core/vanilla/react/vue; `svelte-package` для svelte)
2. `pnpm typecheck` (`tsconfig.json`, `tests/tsconfig.json`, `packages/core/tsconfig.pure.json`, `svelte-check`)
3. `pnpm test` + `pnpm test:step-1b`
4. `pnpm lint` (`oxlint`) + `pnpm format:check` (`oxfmt --check`)
5. `pnpm check:engine-usage` (`G1`: только peer `@zealakit/ui-engine`, без дублирующих live-областей или глобальных реестров)
6. `pnpm check:dom-private` (`G4`: `packages/core/src/dom` отсутствует в `exports` и `files`)
7. `pnpm check:html-sinks` (`NS3`), `pnpm check:internal-leak`, `pnpm check:file-names` (`X30`), `pnpm check:isolation` (`X36`), `pnpm check:size-regression` (`X31`)
8. `pnpm readme:check` и `pnpm release:check`

---

## 10. Grounded Sibling Reference Index & Open Design Decisions

| Topic | Sibling Grounding Reference |
| --- | --- |
| 5-пакетный монорепозиторий, `oxlint`/`oxfmt`, `tsconfig.base.json`, проверки `pnpm check` | `disclosure/package.json`, `disclosure/tsconfig.base.json`, `disclosure/.oxlintrc.json`, `disclosure/scripts/*` |
| Peer-контракт `@zealakit/ui-engine` (`^1.0.0-beta.3`, только публичные точки входа) | `ui-engine/package.json`, `ui-engine/specs/ui-engine-spec.md`, `disclosure/scripts/check-engine-usage.mjs` |
| Перемещаемый фокус, защита IME, основной указатель, модальность, диктор, ID | `ui-engine/src/keyboard/roving-focus.ts`, `ui-engine/src/keyboard/composition-guard.ts`, `ui-engine/src/pointer/is-primary-pointer.ts`, `ui-engine/src/internal/focus/modality.ts`, `ui-engine/src/announcer/announce.ts`, `ui-engine/src/id/index.ts` |
| Чистое ядро + `tsconfig.pure.json` + `contract.ts` + `prop-getters.ts` | `pattern-input/packages/core/tsconfig.pure.json`, `pattern-input/packages/core/src/contract.ts`, `pattern-input/packages/core/src/otp/prop-getters.ts` |
| `Store<S>`, `createControllable<T>`, `compareDomOrder`, `visuallyHiddenStyle`, сброс/валидация скрытой `<form>` | `omniselect/packages/core/src/store/store.ts`, `omniselect/packages/core/src/store/controllable.ts`, `omniselect/packages/core/src/dom-order.ts`, `omniselect/packages/core/src/form.ts`, `omniselect/packages/react/src/select/root.tsx` |
| `data-slot`, `boolAttr` (`"" \| undefined`), единый источник `attributes/names.ts` | `disclosure/packages/react/src/accordion.tsx`, `notice/packages/core/src/attributes/names.ts` |
| Чистый редьюсер одиночного/множественного значения | `disclosure/packages/core/src/accordion-value.ts` |
| Соглашения адаптеров (составные в React, только TS `defineComponent` + `h()` в Vue, руны Svelte 5, `create*` в Vanilla) | `disclosure/packages/react/src/accordion.tsx`, `disclosure/packages/vue/src/accordion.ts`, `disclosure/packages/svelte/src/accordion.svelte`, `disclosure/packages/vanilla/src/create-disclosure.ts` |

### Open Design Decisions to Confirm Before Implementation

1. **Публикация базового пакета против вендоринга:** Эта спецификация оставляет `@zealakit/toggle` публикуемым (`"private": false`) и указываемым через `peerDependencies: { "@zealakit/toggle": "workspace:^" }`, что соответствует `pattern-input`, `notice`, `overlay` и `disclosure/packages/core/package.json`. Если команда предпочтёт приватный вендоринг в `dist/vendor/core` (как описано в `disclosure/.agents/AGENTS.md`), обновите `"private": true` в `packages/core/package.json` и добавьте `scripts/vendor-core.mjs` до Фазы 3.
2. **Имя пропа снятия выбора в одиночном режиме:** Здесь для `ToggleGroup` указан `deselectable?: boolean` (по умолчанию `true`, что более идиоматично для кнопок, чем `collapsible` у `Accordion`). Подтвердите, что предпочтительнее в документации Zealakit — `deselectable` или `allowEmpty`.
3. **Участие `ToggleGroup` в формах:** Отложено до v1.1, чтобы сохранить ядро v1 компактным (`size-baseline.json`); при необходимости в v1 добавьте пропы `name`/`form` по аналогии с рендерингом скрытых `<input>` в `omniselect`.
