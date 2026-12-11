# Technical & Behavioral Specification — `@zealakit/toggle`

本规范定义了 Zealakit `toggle` monorepo（`@zealakit/toggle` 及其 Vanilla、React、Vue 和 Svelte 适配器）的架构、依赖契约、状态机、prop/事件 API、无障碍规则、`data-*` 样式契约、边界情况及验证计划。

每一项目录约定、TypeScript 规则、属性格式与 `@zealakit/ui-engine` 集成均以工作区中现有的兄弟包为依据。

---

## 1. Repository & Directory Structure

### 1.1 Monorepo Layout

与 `disclosure`、`notice`、`overlay`、`omniselect`、`pattern-input` 及 `treeview` 所使用的 5 包布局保持一致：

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

所有文件名和目录名严格遵循 `kebab-case`（`X30`），`.svelte` 组件文件除外，其文件名与导出的组件匹配（`PascalCase.svelte` 或 `kebab-case.svelte`；`disclosure/packages/svelte/src/` 使用诸如 `accordion-item.svelte` 的 `kebab-case.svelte`，这同样无需豁免即满足 `KEBAB`）。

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
与 `disclosure/packages/vue/src/` 保持一致：**严格使用 TypeScript 文件（`defineComponent` + `h()`），零 `.vue` SFC 文件**。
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
与 `disclosure/packages/svelte/src/` 保持一致：通过 `svelte-package -i src -o dist` 编译的 Svelte 5 runes（`$props`、`$bindable`、`$state`、`$derived`）。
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

| 包 | `"private"` | `"dependencies"` | `"peerDependencies"` | `"sideEffects"` |
| --- | --- | --- | --- | --- |
| `@zealakit/toggle` | `false` | `{}` | `@zealakit/ui-engine`: `^1.0.0-beta.2` | `false` |
| `@zealakit/toggle-vanilla` | `false` | `{}` | `@zealakit/toggle`: `workspace:^`, `@zealakit/ui-engine`: `^1.0.0-beta.2` | `false` |
| `@zealakit/toggle-react` | `false` | `{}` | `@zealakit/toggle`: `workspace:^`, `@zealakit/ui-engine`: `^1.0.0-beta.2`, `react`: `^18.0.0 \|\| ^19.0.0`, `react-dom`: `^18.0.0 \|\| ^19.0.0` | `false` |
| `@zealakit/toggle-vue` | `false` | `{}` | `@zealakit/toggle`: `workspace:^`, `@zealakit/ui-engine`: `^1.0.0-beta.2`, `vue`: `^3.5.0` | `false` |
| `@zealakit/toggle-svelte` | `false` | `{}` | `@zealakit/toggle`: `workspace:^`, `@zealakit/ui-engine`: `^1.0.0-beta.2`, `svelte`: `^5.20.0` | `["**/*.svelte"]` |

所有包均设置 `"type": "module"`、`"engines": { "node": ">=20" }`、`"publishConfig": { "access": "public" }`，并在 `devDependencies` 中声明 `@zealakit/ui-engine`（`^1.0.0-beta.2`）和 `happy-dom`（`^21.0.4`）用于构建与测试。

### 2.2 `@zealakit/ui-engine` Public Import Surface

`toggle` **仅**从 `@zealakit/ui-engine` 的公共入口点导入（已对照 `ui-engine/package.json` 和 `ui-engine/src/` 验证）。**不**使用 `@zealakit/ui-engine/internal`，从而使 peer 范围保持为 `^1.0.0-beta.2`（`X23`）。

| 入口点 | 导入符号 | 使用方 | 用途 |
| --- | --- | --- | --- |
| `@zealakit/ui-engine` | `createId` | Vanilla 适配器 / 命令式 DOM 绑定器 | 当不存在框架 `useId()` 或使用方 `id` 时生成页面级唯一 ID（`"zealakit-toggle-<n>"`） |
| `@zealakit/ui-engine` | `announce`, `type Politeness` | `Switch`, `ToggleButton`, `ToggleGroup` | 通过单一页面级 live region 发送可选的礼貌型屏幕阅读器状态播报（`D10`） |
| `@zealakit/ui-engine` | `focusElement` | `Switch`（`onInvalid` 验证） | 当隐藏的 `<input>` 未通过原生约束验证时，安全地将 DOM 焦点移动至开关按钮 |
| `@zealakit/ui-engine` | `getModality`, `subscribeModality`, `type Modality`, `type Cleanup` | `dom/attach-*.ts` | 追踪 `"keyboard"` 与 `"pointer"` 交互模式，在所有 Zealakit 包中一致地驱动 `data-focus-visible` |
| `@zealakit/ui-engine/keyboard` | `createRovingFocus`, `type RovingFocusHandle`, `type RovingFocusOptions`, `type RovingOrientation`, `type RovingDirection` | `dom/attach-toggle-group.ts` | 负责方向键导航、RTL `dir` 反转、`Home`/`End`、可选 `wrap`、禁用项跳过以及单一 `tabindex="0"` roving tab 停靠点 |
| `@zealakit/ui-engine/keyboard` | `isImeComposing` | `dom/attach-*.ts`, adapters | 在 IME 输入法组合会话激活期间阻止处理 `Enter`/`Space`/方向键 |
| `@zealakit/ui-engine/pointer` | `isPrimaryPointer` | `dom/attach-*.ts`, adapters | 在 `pointerdown` 时过滤非主鼠标按键（`event.button !== 0`）与辅助指针 |

### 2.3 Architectural & Styling Decoupling Boundaries

1. **零视觉样式（`BR-ARC-04`）：** `@zealakit/toggle` 和任何适配器均不附带 `.css` 文件、主题变量、图标 SVG 或布局类。所有视觉呈现均在外部通过 `data-slot`、`data-state`、`data-orientation` 和布尔 `data-*` 属性驱动。
2. **唯一允许的内联样式：** `visuallyHiddenStyle`（定义在 `packages/core/src/shared/form.ts`，与 `omniselect/packages/core/src/form.ts` 保持一致）仅在启用表单参与时应用于 `Switch` 内部的隐藏 `<input type="checkbox">`，使浏览器约束验证提示与 `FormData` 正常工作而不占用布局空间。
3. **零禁用汇点（`NS3`）与私有 DOM 隔离（`NQ6`）：**
   - `packages/core/src/index.ts` 必须在 `tsconfig.pure.json`（`"lib": ["ES2022"]`，排除 `src/dom` 与 `src/attach`）下通过编译。
   - `packages/core/package.json` `"exports"` 仅暴露 `.` 和 `./attach`（以及 `./package.json`）；`src/dom/` 绝不导出或列入 `files`。
   - 适配器绝不创建自定义 `aria-live` 区域（`NQ2`）或 `Symbol.for("@zealakit/...")` 注册表（`NQ2`）。

---

## 3. Component Specification: `Switch`

### 3.1 Anatomy & DOM Elements

- **`Switch` (`data-slot="switch"`):** 原生 `<button type="button" role="switch">`。
- **`SwitchThumb` (`data-slot="switch-thumb"`):** 可选的装饰性子元素 `<span aria-hidden="true">`，镜像父级开关的 `data-state`、`data-disabled`、`data-readonly`、`data-hovered`、`data-pressed` 和 `data-checked`。
- **Hidden Form Input (`data-slot="switch-input"`):** 视觉隐藏的 `<input type="checkbox" tabIndex={-1} aria-hidden="true" style={visuallyHiddenStyle}>`，**仅**当 `name !== undefined || required === true || form !== undefined` 时渲染。

### 3.2 State Machine

`SwitchState` 将**持久值状态**（`checked`）、**验证状态**（`invalid`、`invalidProp`）与**瞬态交互标志**（`hovered`、`pressed`、`focused`、`focusVisible`）分离：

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

**瞬态交互状态规则：**
- `POINTER_ENTER`（`pointerType !== "touch"` 且 `!disabled`）：设置 `hovered = true`。触控指针绝不设置 `hovered = true`（防止移动端悬停粘滞）。
- `POINTER_LEAVE` / `BECOME_DISABLED`：设置 `hovered = false`、`pressed = false`。
- `POINTER_DOWN`（`isPrimaryPointer` 且 `!disabled` 且 `!readOnly`）：设置 `pressed = true`。
- `POINTER_UP` / `POINTER_CANCEL` / `BLUR`：设置 `pressed = false`。
- `KEY_DOWN`（`Space` 且 `!disabled && !readOnly && !repeat && !isImeComposing`）：设置 `pressed = true`。
- `KEY_UP`（`Space`）：设置 `pressed = false` 并派发 `TOGGLE`（除非被取消或处于 `disabled`/`readOnly`）。
- `FOCUS`：设置 `focused = true`，`focusVisible = (getModality() === "keyboard")`。
- `BLUR`：设置 `focused = false`、`focusVisible = false`、`pressed = false`。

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

| 输入 | 条件 | 行为 |
| --- | --- | --- |
| `Tab` / `Shift+Tab` | `!disabled` | 聚焦/失焦 `<button role="switch">`。\*\*`readOnly` 开关仍可通过 Tab 聚焦\*\*（`aria-readonly="true"`）。 |
| `Space` (`keydown`) | `!disabled && !readOnly && !event.repeat && !isImeComposing(event)` | 调用 `event.preventDefault()`（阻止页面滚动，并在由 `keyup` 处理时抑制重复的原生 `<button>` 点击合成，或参见下方单次触发说明）并设置 `pressed = true`。 |
| `Space` (`keyup`) | `!disabled && !readOnly && pressed` | 清除 `pressed = false` 并切换 `checked`。 |
| `Enter` (`keydown`) | `!disabled && !readOnly && !event.repeat && !isImeComposing(event)` | 调用 `event.preventDefault()`（阻止提交祖先 `<form>` 与原生点击合成）并立即切换 `checked`。 |
| `Click` (`click`) | `!event.defaultPrevented && !disabled && !readOnly` | 切换 `checked`（处理鼠标点击、触控轻触以及 `<label htmlFor>` 激活）。注意：如果 `Space`/`Enter` 在 `keydown`/`keyup` 上一致阻止默认行为，合成 `click` 不会重复触发。 |
| `Space` / `Enter` / `Click` | `disabled || readOnly` | `Space`/`Enter` 在 `readOnly` 时仍会调用 `event.preventDefault()`，使页面不会滚动或提交表单；状态**不会**改变且**不会**调用 `onCheckedChange`。 |

> **防双重切换不变量：** 由于 `Switch` 渲染 `<button type="button">`，除非被阻止，否则浏览器会在 `Space` `keyup` 和 `Enter` `keydown` 时原生合成一个 `click` 事件。因此：
> - `Enter` `keydown` 调用 `event.preventDefault()` 并执行一次 `toggle()`。
> - `Space` `keydown` 调用 `event.preventDefault()`（阻止滚动）并设置 `pressed = true`；`Space` `keyup` 调用 `event.preventDefault()` 并执行一次 `toggle()`（清除 `pressed = false`）。原生 `click` 仅在指针点击与 `<label>` 点击转发时到达。

### 3.5 HTML Form Submission, Constraint Validation & Reset

1. **表单提交（`FormData`）：**
   - 当 `checked === true` 且 `!disabled` 时，隐藏的 `<input type="checkbox">` 具有 `checked = true` 并提交 `name=value`（`value` 默认为 `"on"`）。
   - 当 `checked === false` 或 `disabled === true` 时，不会为 `name` 提交任何内容（标准 HTML 复选框行为）。
   - 当 `readOnly === true` 且 `!disabled` 时，隐藏的 `<input type="checkbox">` **绝不能**接收 HTML `disabled` 属性，从而确保 `readOnly` 开关继续在 `FormData` 中提交其选中值。
2. **约束验证（`required` & `invalid`）：**
   - 隐藏复选框携带 `required={required}`（除非 `disabled`）。
   - 在隐藏复选框触发 `invalid` 事件时（当 `required && !checked` 且执行 `form.checkValidity()` / `form.reportValidity()` / submit 时触发）：
     1. 设置内部 `state.invalid = true`。
     2. 调用来自 `@zealakit/ui-engine` 的 `focusElement(switchButtonElement)`（使焦点落在可见的开关按钮上，而不是 `tabIndex={-1}` 的隐藏输入框）。
   - 当用户随后将 `checked` 切换为 `true` 时，内部 `state.invalid` 清除为 `false`。外部 `invalidProp` 绝不会被内部交互清除。
   - 对外暴露的无效状态：`isInvalid = state.invalid || state.invalidProp`。
3. **表单重置（`<form>` `reset` 事件）：**
   - 向 `hiddenInput.form` 挂载 `reset` 事件监听器（与 `omniselect/packages/react/src/select/root.tsx:304` 保持一致）。
   - 在 `queueMicrotask(() => controller.reset())` 内部：
     - 非受控：将 `checked` 恢复为 `defaultChecked`（清除内部 `invalid`），若值发生变化则调用 `onCheckedChange(defaultChecked)`。
     - 受控：不直接修改内部受控值，清除内部 `invalid`，若 `checked !== defaultChecked` 则调用 `onCheckedChange(defaultChecked)`。

### 3.6 Screen-Reader Announcements

- 原生语义优先：`role="switch"` + `aria-checked="true" | "false"` 让屏幕阅读器在切换时原生播报开关角色与状态转换。
- 当配置了 `announce`（`true`、字符串或 `(checked) => string`）时：
  - `true` 发出简洁的默认状态（例如 `"On"` / `"Off"` 或通过回调提供的使用方本地化字符串）。
  - 调用来自 `@zealakit/ui-engine` 的 `announce(message, { politeness: options.announcePoliteness ?? "polite" })`。
  - 绝不创建组件局部的 `aria-live` 区域（`NQ2`）。

### 3.7 `Switch` ARIA & `data-*` Attribute Contract

| 属性 | 目标 | 值 | 条件 |
| --- | --- | --- | --- |
| `type` | `Switch` | `"button"` | 始终 |
| `role` | `Switch` | `"switch"` | 始终 |
| `aria-checked` | `Switch` | `"true" \| "false"` | 始终 |
| `aria-readonly` | `Switch` | `"true"` | 当 `readOnly === true` 时（否则省略） |
| `aria-required` | `Switch` | `"true"` | 当 `required === true` 时（否则省略） |
| `aria-invalid` | `Switch` | `"true"` | 当 `isInvalid === true` 时（否则省略） |
| `disabled` | `Switch` | `true` / `""` | 当 `disabled === true` 时（否则省略） |
| `data-slot` | `Switch` / `SwitchThumb` / Input | `"switch"` / `"switch-thumb"` / `"switch-input"` | 始终 |
| `data-state` | `Switch` & `SwitchThumb` | `"checked" \| "unchecked"` | 始终 |
| `data-checked` | `Switch` & `SwitchThumb` | `""` | 当 `checked === true` 时（否则省略） |
| `data-disabled` | `Switch` & `SwitchThumb` | `""` | 当 `disabled === true` 时（否则省略） |
| `data-readonly` | `Switch` & `SwitchThumb` | `""` | 当 `readOnly === true` 时（否则省略） |
| `data-required` | `Switch` & `SwitchThumb` | `""` | 当 `required === true` 时（否则省略） |
| `data-invalid` | `Switch` & `SwitchThumb` | `""` | 当 `isInvalid === true` 时（否则省略） |
| `data-hovered` | `Switch` & `SwitchThumb` | `""` | 当 `hovered === true` 时（否则省略） |
| `data-pressed` | `Switch` & `SwitchThumb` | `""` | 当 `pressed === true` 时（否则省略） |
| `data-focus-visible` | `Switch` | `""` | 当 `focusVisible === true` 时（否则省略） |

### 3.8 `Switch` Edge Cases

- **受控 ↔ 非受控转换：** 若挂载后 `checked` 在 `undefined` 与 `boolean` 之间切换，在开发模式下发出一次警告（`devWarn`）（与 `omniselect/packages/core/src/store/controllable.ts` 保持一致）。
- **受控拒绝：** 若 `checked={false}` 为受控状态且 `onCheckedChange` 未更新 `checked`，`aria-checked` 与隐藏 `<input>` 保持为 `false`（严格反映受控真值）。
- **`<label htmlFor={id}>` 配对：** 传入 `id` 会将 `id` 放置在 `<button role="switch">` 上（绝不放在隐藏 `<input>` 上），因此点击 `<label>` 会干净地点击开关按钮而不会双重切换。
- **`disabled` + `required`：** 禁用的开关无法切换，且被排除在原生约束验证之外。
- **`readOnly` + `required`：** 当 `readOnly={true}`、`required={true}` 且 `checked={false}` 时，表单验证按预期失败，且 `focusElement(switchButton)` 将焦点移至按钮。
- **SSR 安全：** 初始渲染在不接触 `window` 或 `document` 的情况下计算 `focusVisible = false`、`hovered = false`、`pressed = false`。

---

## 4. Component Specification: `ToggleButton`

### 4.1 Anatomy & DOM Elements

- **`ToggleButton` (`data-slot="toggle"`):** 带有 `aria-pressed` 的原生 `<button type="button">` 。

### 4.2 State Machine

`ToggleButton` 显式地将**持久选择**（`pressed`）与**瞬态交互**（`activePress`、`hovered`、`focused`、`focusVisible`）隔离：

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

*（正交瞬态标志 `hovered`、`activePress`、`focused`、`focusVisible` 独立于 `On`/`Off` 进行转换，并在 `disabled` 变为 `true`、触发 `blur` 或 `pointercancel` 时立即重置 `hovered = false`、`activePress = false`。）*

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

- **键盘：**
  - `Tab` / `Shift+Tab`：进入/退出按钮焦点（除非 `disabled`）。
  - `Space`：`keydown` 调用 `event.preventDefault()`，设置 `activePress = true`（受 `!disabled && !event.repeat && !isImeComposing(event)` 保护）；`keyup` 调用 `event.preventDefault()`，清除 `activePress = false` 并切换 `pressed`。
  - `Enter`：`keydown` 调用 `event.preventDefault()`，切换一次 `pressed`（受 `!disabled && !event.repeat && !isImeComposing(event)` 保护）。
- **指针：**
  - `pointerenter`：仅当 `event.pointerType !== "touch"` 且 `!disabled` 时设置 `hovered = true`。
  - `pointerleave`：清除 `hovered = false` 和 `activePress = false`。
  - `pointerdown`：仅当 `isPrimaryPointer(event)` 且 `!disabled` 时设置 `activePress = true`。
  - `pointerup` / `pointercancel`：清除 `activePress = false`。
  - `click`：若 `!event.defaultPrevented && !disabled` 则切换 `pressed`。

### 4.5 `ToggleButton` ARIA & `data-*` Attribute Contract

| 属性 | 目标 | 值 | 条件 |
| --- | --- | --- | --- |
| `type` | `ToggleButton` | `"button"` | 始终 |
| `aria-pressed` | `ToggleButton` | `"true" \| "false"` | 始终 |
| `disabled` | `ToggleButton` | `true` / `""` | 当 `disabled === true` 时（否则省略） |
| `data-slot` | `ToggleButton` | `"toggle"` | 始终 |
| `data-state` | `ToggleButton` | `"on" \| "off"` | 始终（`pressed === true` 时为 `"on"`，`false` 时为 `"off"`） |
| `data-hovered` | `ToggleButton` | `""` | 当 `hovered === true` 时（否则省略） |
| `data-pressed` | `ToggleButton` | `""` | 当 `activePress === true` 时（否则省略） |
| `data-focus-visible` | `ToggleButton` | `""` | 当 `focusVisible === true` 时（否则省略） |
| `data-disabled` | `ToggleButton` | `""` | 当 `disabled === true` 时（否则省略） |

> **重要语义区分：** `data-state="on" | "off"`（以及 `aria-pressed="true" | "false"`）反映**持久选择**，而 `data-pressed=""` 反映**瞬态主动指针/按键按压**。这保证了设计人员可以独立于按压反馈来设置静止选中按钮的样式。

### 4.6 `ToggleButton` Edge Cases

- 使用方 `onClick` / `onKeyDown` 调用 `event.preventDefault()` 会取消内部切换转换。
- 在按压中途（`activePress === true` 或 `hovered === true`）变为 `disabled`，会在 prop 同步期间立即清除 `activePress` 和 `hovered`。
- 快速长按 Space/Enter 键（`event.repeat === true`）不会导致状态反复震荡。
- 受控模式下 `pressed` prop 未变化时，忽略内部变更但仍会调用 `onPressedChange(!pressed)`。

---

## 5. Component Specification: `ToggleGroup`

### 5.1 Anatomy & DOM Elements

- **`ToggleGroup` (`data-slot="toggle-group"`):** 管理选择状态、方向与 roving focus 的 `<div role="group">` 容器。
- **`ToggleGroupItem` (`data-slot="toggle-group-item"`):** 注册到所属 `ToggleGroup` 的原生 `<button type="button">`，携带 `value: string`。

### 5.2 Selection Model & Pure Value Reducers

遵循 `disclosure/packages/core/src/accordion-value.ts`，纯选择逻辑位于 `packages/core/src/toggle-group/value.ts`：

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

**单选强制模式（`deselectable: false`）规则：**
- 当 `current === itemValue` 时，`nextSingleToggleValue` 返回 `current`；**不发生状态变更且不触发 `onValueChange` 回调**（与 `disclosure/packages/react/src/accordion.tsx:118` 一致）。
- 若 `current` 初始为 `null`（未提供 `defaultValue`），按压任意可用项将选中该项；此后，按压已选中项无法退回至 `null`。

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

`ToggleGroup` 将 roving focus 委托给来自 `@zealakit/ui-engine/keyboard` 的 `createRovingFocus`（`ui-engine/src/keyboard/roving-focus.ts`）：

- **传递给 `createRovingFocus` 的配置：**
  - `container`：`[data-slot="toggle-group"]` 元素
  - `orientation`：`options.orientation ?? "horizontal"`
  - `wrap`：`options.wrap ?? true`
  - `dir`：`options.dir ?? "auto"`
  - `homeEnd`：`true`
  - `items`：返回按 DOM 视觉顺序排序的已连接 `ToggleGroupItem` `<button>` 元素（`compareDocumentPosition`，与 `omniselect/packages/core/src/dom-order.ts` 及 `disclosure/packages/react/src/accordion.tsx:153` 一致）
  - `isDisabled`：`(item) => item.hasAttribute("disabled") || item.getAttribute("aria-disabled") === "true"`

| 按键 | 方向 | 行为 |
| --- | --- | --- |
| `Tab` / `Shift+Tab` | 双向 | 通过唯一的 `tabindex="0"` 项进入/退出组。初始 tab 停靠点优先选择第一个已选中的可用项；否则选择第一个可用项。 |
| `ArrowRight` / `ArrowLeft` | `"horizontal"` | 将焦点移动至下一个/上一个可用项（当 `dir` 为 `"rtl"` 或计算后的 CSS `direction === "rtl"` 时自动反转）。**不会自动选中**（`aria-pressed` 仅在点击/`Space`/`Enter` 时切换）。 |
| `ArrowDown` / `ArrowUp` | `"vertical"` | 将焦点移动至下一个/上一个可用项，跳过禁用项。遵循 `wrap`。 |
| `Home` / `End` | 双向 | 将焦点跳至第一个 / 最后一个可用项。 |
| `Space` / `Enter` | 双向 | 切换当前聚焦的 `ToggleGroupItem`（遵循 `type`、`deselectable` 和 `disabled`）。 |
| 任意方向键 / `Home` / `End` | 嵌套组 | `ToggleGroup` 忽略目标属于嵌套后代 `[data-slot="toggle-group"]` 的事件（并在处理时调用 `stopPropagation()`），防止外层组窃取内层导航。 |

> **当 `rovingFocus: false` 时：** 不挂载 `createRovingFocus`；每个可用的 `ToggleGroupItem` 按自然 Tab 顺序保留 `tabIndex={0}`，同时保留组选择状态和 `data-orientation`。

### 5.6 `ToggleGroup` ARIA & `data-*` Attribute Contract

| 元素 | 属性 | 值 | 条件 |
| --- | --- | --- | --- |
| `ToggleGroup` | `role` | `"group"` | 始终 |
| `ToggleGroup` | `data-slot` | `"toggle-group"` | 始终 |
| `ToggleGroup` | `data-orientation` | `"horizontal" \| "vertical"` | 始终 |
| `ToggleGroup` | `data-disabled` | `""` | 当组级 `disabled === true` 时 |
| `ToggleGroupItem` | `type` | `"button"` | 始终 |
| `ToggleGroupItem` | `aria-pressed` | `"true" \| "false"` | 始终 |
| `ToggleGroupItem` | `disabled` | `true` / `""` | 当 `group.disabled \|\| item.disabled` 时 |
| `ToggleGroupItem` | `tabindex` | `0 \| -1` | 当 `rovingFocus !== false` 时由 `createRovingFocus` 管理 |
| `ToggleGroupItem` | `data-slot` | `"toggle-group-item"` | 始终 |
| `ToggleGroupItem` | `data-state` | `"on" \| "off"` | 始终 |
| `ToggleGroupItem` | `data-orientation` | `"horizontal" \| "vertical"` | 镜像父组 |
| `ToggleGroupItem` | `data-disabled` | `""` | 当 `group.disabled \|\| item.disabled` 时 |
| `ToggleGroupItem` | `data-hovered` | `""` | 启用状态下非触控指针悬停 |
| `ToggleGroupItem` | `data-pressed` | `""` | 启用状态下主动按住指针/Space |
| `ToggleGroupItem` | `data-focus-visible` | `""` | 键盘交互模式聚焦 |

### 5.7 `ToggleGroup` Edge Cases

1. **所有项均被禁用：** 无法通过方向键到达任何项；`createRovingFocus` 返回 `activeIndex = -1` 并干净地为所有项设置 `tabindex="-1"`，不会抛出异常。
2. **聚焦项被禁用或卸载：** 适配器在 effect/DOM 观察器中调用 `roving.refresh()`；若当前可 tab 项变为禁用或断开连接，`createRovingFocus` 会将下一个可用项提升为 `tabindex="0"`。
3. **已选中项被动态禁用或卸载：** 其选择值在 `value` 中保持不变（避免受控表单/状态中静默丢失数据），除非通过编程方式更改。
4. **`ToggleGroupItem` 上的重复 `value`：** 在非生产构建中发出 `devWarn` 诊断；最先注册的 DOM 节点在焦点映射中胜出。
5. **运行时修改 `type` prop：** 挂载后更改 `type`（`"single"` ↔ `"multiple"`）会发出 `devWarn`（与 `disclosure/packages/react/src/accordion.tsx` 生命周期规范一致）。
6. **非循环边界（`wrap: false`）：** 在最后一个可用项按 `ArrowRight` 或在第一个可用项按 `ArrowLeft` 时，焦点停留在边界项上并阻止默认滚动。
7. **单项组：** `wrap` 与方向键将焦点保持在该唯一可用项上，不发生错误。

---

## 6. Cross-Framework Adapter API Surface

所有适配器均封装 `@zealakit/toggle`，并暴露与 `disclosure`、`pattern-input` 和 `omniselect` 一致的惯用组件/hook/绑定模式：

| 包 | 公共导出 | 状态 / 模型绑定 |
| --- | --- | --- |
| **`@zealakit/toggle`** | `createSwitchController`, `createToggleButtonController`, `createToggleGroupController`, `createSwitchState`, `switchReducer`, `getSwitchProps`, `getSwitchThumbProps`, `getSwitchInputProps`, `createToggleButtonState`, `toggleButtonReducer`, `getToggleButtonProps`, `createToggleGroupState`, `toggleGroupReducer`, `getToggleGroupProps`, `getToggleGroupItemProps`, `isToggleSelected`, `nextSingleToggleValue`, `nextMultipleToggleValue`, `ATTR_*`, `TOGGLE_SLOTS`, `boolAttr`, `toReactProps`, `ToggleOptionsError` | 可观察 `Store<S>` + `createControllable<T>` |
| **`@zealakit/toggle-vanilla`** | `createToggle(options?)` (`refresh()`, `destroy()`), `initSwitch(root, options?)`, `initToggleButton(root, options?)`, `initToggleGroup(root, options?)` | 命令式选项（`onCheckedChange` 等）+ 声明式标记 `[data-toggle-switch]`、`[data-toggle-button]`、`[data-toggle-group]` |
| **`@zealakit/toggle-react`** | `Switch`, `SwitchThumb` (`Switch.Thumb`), `ToggleButton`, `ToggleGroup`, `ToggleGroupItem` (`ToggleGroup.Item`), `useSwitch`, `useToggleButton`, `useToggleGroup` | React props（`checked` / `defaultChecked` / `onCheckedChange`、`pressed` / `defaultPressed` / `onPressedChange`、`value` / `defaultValue` / `onValueChange`） |
| **`@zealakit/toggle-vue`** | `Switch`, `SwitchThumb`, `ToggleButton`, `ToggleGroup`, `ToggleGroupItem`, 上下文键（`SwitchContextKey`, `ToggleGroupContextKey`） | Vue `v-model`（`modelValue` / `checked` + `update:checked`、`pressed` + `update:pressed`、`value` + `update:value`）+ `*Change` 事件（与 `disclosure/packages/vue/src/accordion.ts` 一致） |
| **`@zealakit/toggle-svelte`** | `Switch`, `SwitchThumb`, `ToggleButton`, `ToggleGroup`, `ToggleGroupItem`, 上下文辅助函数 | 带有 `$bindable()` props（`bind:checked`、`bind:pressed`、`bind:value`）+ `on*Change` 回调的 Svelte 5 runes |

---

## 7. Master `data-*` Styling & Testing Contract

以下每个常量均在 `packages/core/src/attributes/names.ts` 中定义一次（与 `notice/packages/core/src/attributes/names.ts` 一致）：

| 属性 | 值 | 元素 | 用途 |
| --- | --- | --- | --- |
| `data-slot` | `"switch"`, `"switch-thumb"`, `"switch-input"`, `"toggle"`, `"toggle-group"`, `"toggle-group-item"` | 所有部件 | 稳定的样式与 E2E 选择器钩子 |
| `data-state` | `"checked" \| "unchecked"` (`Switch`, `SwitchThumb`), `"on" \| "off"` (`ToggleButton`, `ToggleGroupItem`) | 有状态控件与滑块 | 主视觉状态选择器 |
| `data-orientation` | `"horizontal" \| "vertical"` | `ToggleGroup`, `ToggleGroupItem` | 布局轴钩子 |
| `data-checked` | `""`（`true` 时存在，`false` 时省略） | `Switch`, `SwitchThumb` | 简写属性选择器 |
| `data-disabled` | `""`（`true` 时存在） | 所有控件与滑块 | 禁用样式 |
| `data-readonly` | `""`（`true` 时存在） | `Switch`, `SwitchThumb` | 只读样式 |
| `data-required` | `""`（`true` 时存在） | `Switch`, `SwitchThumb` | 必填指示样式 |
| `data-invalid` | `""`（`true` 时存在） | `Switch`, `SwitchThumb` | 验证错误样式 |
| `data-hovered` | `""`（非触控悬停时存在） | `Switch`, `SwitchThumb`, `ToggleButton`, `ToggleGroupItem` | 指针悬停样式 |
| `data-pressed` | `""`（主动按住指针/Space 期间存在） | `Switch`, `SwitchThumb`, `ToggleButton`, `ToggleGroupItem` | 瞬态按压反馈 |
| `data-focus-visible` | `""`（在 `"keyboard"` 交互模式下聚焦时存在） | `Switch`, `ToggleButton`, `ToggleGroupItem` | 通过 `@zealakit/ui-engine` 交互模式实现的键盘焦点环 |

---

## 8. Error Handling & Dev Diagnostics

1. **`ToggleOptionsError`**（位于 `packages/core/src/shared/errors.ts` 的强类型 `Error` 子类，与 `pattern-input` 一致）：
   - 在遇到无效结构选项时同步抛出：
     - `ToggleGroup` `type` 既不是 `"single"`、`"multiple"` 也不是 `undefined`。
     - `ToggleGroup` `orientation` 既不是 `"horizontal"`、`"vertical"` 也不是 `undefined`。
     - `ToggleGroup` `type: "multiple"` 接收到非数组的 `value` 或 `defaultValue`。
     - `ToggleGroup` `type: "single"` 接收到数组的 `value` 或 `defaultValue`。
2. **非致命开发警告（`devWarn`，受 `process.env.NODE_ENV !== "production"` 门控）：**
   - 在生命周期中途在受控与非受控 props 之间切换（`createControllable`）。
   - 兄弟 `ToggleGroupItem` 之间注册了重复的 `value`。
   - 挂载后更改 `ToggleGroup` `type`。
   - DOM 挂载时缺少可访问名称（`!el.textContent?.trim() && !el.hasAttribute("aria-label") && !el.hasAttribute("aria-labelledby")`）。

---

## 9. Verification & Test Plan

### 9.1 Layered Automated Test Suites

| 层级 | 运行器与环境 | 范围 |
| --- | --- | --- |
| **纯核心单元测试** | `node --test packages/core/tests/*.test.ts`（无 DOM）+ `tsc -p packages/core/tsconfig.pure.json --noEmit` | 状态机、`switchReducer`、`toggleButtonReducer`、`toggleGroupReducer`、`nextSingleToggleValue`、`nextMultipleToggleValue`、prop getters、`ToggleOptionsError`。 |
| **核心 DOM 挂载测试** | `node --import ./tests/setup.ts --test packages/core/tests/dom/*.test.ts` (`happy-dom`) | `attach-switch`、`attach-toggle-button`、`attach-toggle-group`（`createRovingFocus` 集成、RTL 方向键、禁用项跳过、`<form>` 提交/重置/验证、`data-focus-visible` 交互模式、IME 组合输入保护）。 |
| **适配器一致性测试** | 针对构建后的 `dist/` 运行 `node --import ./tests/setup.ts --test packages/{vanilla,react,vue,svelte}/tests/*.test.ts` | Testing Library React、`@vue/test-utils`、Svelte 5 挂载/绑定测试、Vanilla `createToggle` `refresh()`/`destroy()`。 |
| **共享合规矩阵（`tests/step-1b/`）** | `node --test tests/step-1b/*.test.ts` | `apg-matrix.json`（4 个适配器 100% 覆盖）、`hydration-matrix.json`（SSR HTML -> 客户端水合零不匹配）、`nesting-matrix.json`（嵌套 `ToggleGroup`、`<form>` 内的 `Switch`）。 |
| **无障碍审计** | 适配器测试中的 `axe-core` + Playwright E2E | 所有状态（`checked`/`unchecked`、`on`/`off`、`disabled`、`readOnly`、`required`/`invalid`、`horizontal`/`vertical`）均为 0 违规。 |
| **手动辅助技术矩阵** | VoiceOver (macOS Safari) + NVDA (Windows Firefox/Chrome) | 验证 `role="switch"` 播报（"on"/"off"）、`aria-readonly`、`aria-pressed` 以及 `ToggleGroup` 方向键移动焦点而不意外选中。 |

### 9.2 Repository Gate Commands (`pnpm check`)

与 `disclosure/package.json` 和 `ui-engine/package.json` 保持一致：

1. `pnpm build`（core/vanilla/react/vue 使用 `tsc`；svelte 使用 `svelte-package`）
2. `pnpm typecheck`（`tsconfig.json`、`tests/tsconfig.json`、`packages/core/tsconfig.pure.json`、`svelte-check`）
3. `pnpm test` + `pnpm test:step-1b`
4. `pnpm lint`（`oxlint`）+ `pnpm format:check`（`oxfmt --check`）
5. `pnpm check:engine-usage`（`G1`：仅 peer 依赖 `@zealakit/ui-engine`，无重复 live region 或全局注册表）
6. `pnpm check:dom-private`（`G4`：`packages/core/src/dom` 不出现在 `exports` 和 `files` 中）
7. `pnpm check:html-sinks`（`NS3`）、`pnpm check:internal-leak`、`pnpm check:file-names`（`X30`）、`pnpm check:isolation`（`X36`）、`pnpm check:size-regression`（`X31`）
8. `pnpm readme:check` & `pnpm release:check`

---

## 10. Grounded Sibling Reference Index & Open Design Decisions

| 主题 | 兄弟包参考依据 |
| --- | --- |
| 5 包 monorepo、`oxlint`/`oxfmt`、`tsconfig.base.json`、`pnpm check` 门禁 | `disclosure/package.json`, `disclosure/tsconfig.base.json`, `disclosure/.oxlintrc.json`, `disclosure/scripts/*` |
| `@zealakit/ui-engine` peer 契约（`^1.0.0-beta.2`，仅公共入口） | `ui-engine/package.json`, `ui-engine/specs/ui-engine-spec.md`, `disclosure/scripts/check-engine-usage.mjs` |
| Roving focus、IME 保护、主指针、交互模式、播报器、IDs | `ui-engine/src/keyboard/roving-focus.ts`, `ui-engine/src/keyboard/composition-guard.ts`, `ui-engine/src/pointer/is-primary-pointer.ts`, `ui-engine/src/internal/focus/modality.ts`, `ui-engine/src/announcer/announce.ts`, `ui-engine/src/id/index.ts` |
| 纯核心 + `tsconfig.pure.json` + `contract.ts` + `prop-getters.ts` | `pattern-input/packages/core/tsconfig.pure.json`, `pattern-input/packages/core/src/contract.ts`, `pattern-input/packages/core/src/otp/prop-getters.ts` |
| `Store<S>`、`createControllable<T>`、`compareDomOrder`、`visuallyHiddenStyle`、隐藏 `<form>` 重置/验证 | `omniselect/packages/core/src/store/store.ts`, `omniselect/packages/core/src/store/controllable.ts`, `omniselect/packages/core/src/dom-order.ts`, `omniselect/packages/core/src/form.ts`, `omniselect/packages/react/src/select/root.tsx` |
| `data-slot`、`boolAttr`（`"" \| undefined`）、单一来源 `attributes/names.ts` | `disclosure/packages/react/src/accordion.tsx`, `notice/packages/core/src/attributes/names.ts` |
| 纯单选/多选值归约器 | `disclosure/packages/core/src/accordion-value.ts` |
| 适配器约定（React 复合组件、Vue 纯 TS `defineComponent` + `h()`、Svelte 5 runes、Vanilla `create*`） | `disclosure/packages/react/src/accordion.tsx`, `disclosure/packages/vue/src/accordion.ts`, `disclosure/packages/svelte/src/accordion.svelte`, `disclosure/packages/vanilla/src/create-disclosure.ts` |

### Open Design Decisions to Confirm Before Implementation

1. **核心包发布与内嵌打包：** 本规范保持 `@zealakit/toggle` 公开发布（`"private": false`）并通过 `peerDependencies: { "@zealakit/toggle": "workspace:^" }` 引用，与 `pattern-input`、`notice`、`overlay` 和 `disclosure/packages/core/package.json` 一致。如果团队更倾向于私有内嵌到 `dist/vendor/core`（如 `disclosure/.agents/AGENTS.md` 所述），请在阶段 3 前将 `packages/core/package.json` 更新为 `"private": true` 并添加 `scripts/vendor-core.mjs`。
2. **单选模式取消选中 Prop 名称：** 此处为 `ToggleGroup` 指定了 `deselectable?: boolean`（默认 `true`）（对于按钮比 `Accordion` 的 `collapsible` 更地道）。请确认 Zealakit 文档中是偏好 `deselectable` 还是 `allowEmpty`。
3. **`ToggleGroup` 表单参与：** 为保持 v1 核心精简（`size-baseline.json`）而延后至 v1.1；如 v1 必需，可参照 `omniselect` 隐藏 `<input>` 渲染添加 `name`/`form` props。
