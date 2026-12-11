# Technical & Behavioral Specification — `@zealakit/toggle`

本仕様書は、Zealakit `toggle` モノレポ（`@zealakit/toggle` およびその Vanilla、React、Vue、Svelte アダプター）のアーキテクチャ、依存関係契約、ステートマシン、プロップ/イベント API、アクセシビリティルール、`data-*` スタイリング契約、エッジケース、および検証計画を定義します。

すべてのディレクトリ規約、TypeScript ルール、属性フォーマット、および `@zealakit/ui-engine` 統合は、ワークスペース内の既存の兄弟パッケージに基づいています。

---

## 1. Repository & Directory Structure

### 1.1 Monorepo Layout

`disclosure`、`notice`、`overlay`、`omniselect`、`pattern-input`、および `treeview` で使用されている5パッケージ構成を反映します。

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

すべてのファイル名とフォルダは厳格に `kebab-case`（`X30`）に従います。ただし、ファイル名がエクスポートされるコンポーネントと一致する `.svelte` コンポーネントファイルは例外です（`PascalCase.svelte` または `kebab-case.svelte`；`disclosure/packages/svelte/src/` では `accordion-item.svelte` のような `kebab-case.svelte` を使用しており、例外なしでも `KEBAB` を満たします）。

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
`disclosure/packages/vue/src/` を反映します：**厳格に TypeScript ファイルのみ（`defineComponent` + `h()`）、`.vue` SFC ゼロ**。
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
`disclosure/packages/svelte/src/` を反映します：Svelte 5 runes（`$props`、`$bindable`、`$state`、`$derived`）を使用し、`svelte-package -i src -o dist` でコンパイルします。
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
| `@zealakit/toggle` | `false` | `{}` | `@zealakit/ui-engine`: `^1.0.0-beta.2` | `false` |
| `@zealakit/toggle-vanilla` | `false` | `{}` | `@zealakit/toggle`: `workspace:^`, `@zealakit/ui-engine`: `^1.0.0-beta.2` | `false` |
| `@zealakit/toggle-react` | `false` | `{}` | `@zealakit/toggle`: `workspace:^`, `@zealakit/ui-engine`: `^1.0.0-beta.2`, `react`: `^18.0.0 \|\| ^19.0.0`, `react-dom`: `^18.0.0 \|\| ^19.0.0` | `false` |
| `@zealakit/toggle-vue` | `false` | `{}` | `@zealakit/toggle`: `workspace:^`, `@zealakit/ui-engine`: `^1.0.0-beta.2`, `vue`: `^3.5.0` | `false` |
| `@zealakit/toggle-svelte` | `false` | `{}` | `@zealakit/toggle`: `workspace:^`, `@zealakit/ui-engine`: `^1.0.0-beta.2`, `svelte`: `^5.20.0` | `["**/*.svelte"]` |

すべてのパッケージは `"type": "module"`、`"engines": { "node": ">=20" }`、`"publishConfig": { "access": "public" }` を設定し、ビルドおよびテスト用に `@zealakit/ui-engine`（`^1.0.0-beta.2`）と `happy-dom`（`^21.0.4`）を `devDependencies` に宣言します。

### 2.2 `@zealakit/ui-engine` Public Import Surface

`toggle` は `@zealakit/ui-engine` のパブリックエントリーポイント**のみ**からインポートします（`ui-engine/package.json` および `ui-engine/src/` で検証済み）。`@zealakit/ui-engine/internal` は**使用せず**、ピア範囲を `^1.0.0-beta.2` のまま維持できます（`X23`）。

| Entry Point | Imported Symbols | Used By | Purpose |
| --- | --- | --- | --- |
| `@zealakit/ui-engine` | `createId` | Vanilla アダプター / 命令的 DOM バインダー | フレームワークの `useId()` や利用者の `id` がない場合にページ一意の ID（`"zealakit-toggle-<n>"`）を生成 |
| `@zealakit/ui-engine` | `announce`, `type Politeness` | `Switch`, `ToggleButton`, `ToggleGroup` | 単一のページワイドライブリージョン（`D10`）を通じて任意の polite スクリーンリーダー状態アナウンスを送信 |
| `@zealakit/ui-engine` | `focusElement` | `Switch` (`onInvalid` バリデーション) | 非表示 `<input>` がネイティブ制約バリデーションに失敗した際、スイッチボタンへ安全に DOM フォーカスを移動 |
| `@zealakit/ui-engine` | `getModality`, `subscribeModality`, `type Modality`, `type Cleanup` | `dom/attach-*.ts` | `"keyboard"` と `"pointer"` のモダリティを追跡し、すべての Zealakit パッケージで一貫して `data-focus-visible` を駆動 |
| `@zealakit/ui-engine/keyboard` | `createRovingFocus`, `type RovingFocusHandle`, `type RovingFocusOptions`, `type RovingOrientation`, `type RovingDirection` | `dom/attach-toggle-group.ts` | 矢印キーナビゲーション、RTL `dir` 反転、`Home`/`End`、任意 `wrap`、無効アイテムスキップ、単一 `tabindex="0"` roving タブストップを管理 |
| `@zealakit/ui-engine/keyboard` | `isImeComposing` | `dom/attach-*.ts`, アダプター | IME 変換セッションがアクティブな間の `Enter`/`Space`/矢印キー処理を防止 |
| `@zealakit/ui-engine/pointer` | `isPrimaryPointer` | `dom/attach-*.ts`, アダプター | `pointerdown` 時に非プライマリマウスボタン（`event.button !== 0`）とセカンダリポインターを除外 |

### 2.3 Architectural & Styling Decoupling Boundaries

1. **視覚的スタイルゼロ（`BR-ARC-04`）:** `@zealakit/toggle` もどのアダプターも `.css` ファイル、テーマ変数、アイコン SVG、またはレイアウトクラスを出荷しません。すべての視覚的プレゼンテーションは外部から `data-slot`、`data-state`、`data-orientation`、およびブール `data-*` 属性を介して制御されます。
2. **唯一許可されるインラインスタイル:** フォーム参加がアクティブな場合に、レイアウトスペースを占有せずにブラウザの制約バリデーションツールチップと `FormData` が機能するよう、`Switch` 内の非表示 `<input type="checkbox">` にのみ `visuallyHiddenStyle`（`packages/core/src/shared/form.ts` で定義、`omniselect/packages/core/src/form.ts` を踏襲）が適用されます。
3. **禁止シンクゼロ（`NS3`）＆プライベート DOM 分離（`NQ6`）:**
   - `packages/core/src/index.ts` は `tsconfig.pure.json`（`"lib": ["ES2022"]`、`src/dom` と `src/attach` を除外）の下でコンパイルできなければなりません。
   - `packages/core/package.json` の `"exports"` は `.` と `./attach`（および `./package.json`）を公開します；`src/dom/` は決してエクスポートまたは `files` に記載されません。
   - アダプターは独自の `aria-live` リージョン（`NQ2`）や `Symbol.for("@zealakit/...")` レジストリ（`NQ2`）を決して作成しません。

---

## 3. Component Specification: `Switch`

### 3.1 Anatomy & DOM Elements

- **`Switch`（`data-slot="switch"`）:** ネイティブの `<button type="button" role="switch">` です。
- **`SwitchThumb`（`data-slot="switch-thumb"`）:** 親スイッチの `data-state`、`data-disabled`、`data-readonly`、`data-hovered`、`data-pressed`、および `data-checked` をミラーリングする任意の装飾用子要素 `<span aria-hidden="true">` です。
- **Hidden Form Input（`data-slot="switch-input"`）:** `name !== undefined || required === true || form !== undefined` の場合に**のみ**レンダリングされる、視覚的に非表示の `<input type="checkbox" tabIndex={-1} aria-hidden="true" style={visuallyHiddenStyle}>` です。

### 3.2 State Machine

`SwitchState` は**永続的な値状態**（`checked`）、**バリデーション状態**（`invalid`、`invalidProp`）、および**一時的な操作フラグ**（`hovered`、`pressed`、`focused`、`focusVisible`）を分離します。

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

**一時的な操作状態ルール:**
- `POINTER_ENTER`（`pointerType !== "touch"` かつ `!disabled`）：`hovered = true` を設定します。タッチポインターは決して `hovered = true` を設定しません（モバイルでのホバー残留を防止します）。
- `POINTER_LEAVE` / `BECOME_DISABLED`：`hovered = false`、`pressed = false` を設定します。
- `POINTER_DOWN`（`isPrimaryPointer` かつ `!disabled` かつ `!readOnly`）：`pressed = true` を設定します。
- `POINTER_UP` / `POINTER_CANCEL` / `BLUR`：`pressed = false` を設定します。
- `KEY_DOWN`（`!disabled && !readOnly && !repeat && !isImeComposing` の場合の `Space`）：`pressed = true` を設定します。
- `KEY_UP`（`Space`）：`pressed = false` を設定し、`TOGGLE` をディスパッチします（キャンセルまたは `disabled`/`readOnly` でない限り）。
- `FOCUS`：`focused = true`、`focusVisible = (getModality() === "keyboard")` を設定します。
- `BLUR`：`focused = false`、`focusVisible = false`、`pressed = false` を設定します。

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
| `Tab` / `Shift+Tab` | `!disabled` | `<button role="switch">` にフォーカス/ブラーします。**`readOnly` スイッチはタブ移動可能なまま維持されます**（`aria-readonly="true"`）。 |
| `Space` (`keydown`) | `!disabled && !readOnly && !event.repeat && !isImeComposing(event)` | `event.preventDefault()` を呼び出し（ページスクロールを防止し、`keyup` で処理される場合の重複するネイティブ `<button>` クリック合成を抑制します。下記の単一発火メモを参照）、`pressed = true` を設定します。 |
| `Space` (`keyup`) | `!disabled && !readOnly && pressed` | `pressed = false` をクリアし、`checked` をトグルします。 |
| `Enter` (`keydown`) | `!disabled && !readOnly && !event.repeat && !isImeComposing(event)` | `event.preventDefault()` を呼び出し（祖先 `<form>` の送信とネイティブクリック合成を防止）、即座に `checked` をトグルします。 |
| `Click` (`click`) | `!event.defaultPrevented && !disabled && !readOnly` | `checked` をトグルします（マウスクリック、タッチタップ、および `<label htmlFor>` によるアクティブ化を処理）。注：`Space`/`Enter` が `keydown`/`keyup` で一貫してデフォルト動作を防止する場合、合成 `click` は二重発火しません。 |
| `Space` / `Enter` / `Click` | `disabled || readOnly` | `readOnly` の場合、`Space`/`Enter` は引き続き `event.preventDefault()` を呼び出してページスクロールやフォーム送信を防ぎます；状態は変化**せず**、`onCheckedChange` も呼び出され**ません**。 |

> **二重トグル防止不変条件:** `Switch` は `<button type="button">` をレンダリングするため、防止しない限りブラウザは `Space` の `keyup` および `Enter` の `keydown` でネイティブに `click` イベントを合成します。したがって：
> - `Enter` の `keydown` は `event.preventDefault()` を呼び出し、`toggle()` を1回実行します。
> - `Space` の `keydown` は `event.preventDefault()` を呼び出し（スクロールを防止）`pressed = true` を設定します；`Space` の `keyup` は `event.preventDefault()` を呼び出し、`toggle()` を1回実行します（`pressed = false` をクリア）。ネイティブ `click` にはポインタークリックおよび `<label>` クリック転送の場合のみ到達します。

### 3.5 HTML Form Submission, Constraint Validation & Reset

1. **フォーム送信（`FormData`）:**
   - `checked === true` かつ `!disabled` の場合、非表示 `<input type="checkbox">` は `checked = true` となり `name=value`（`value` のデフォルトは `"on"`）を送信します。
   - `checked === false` または `disabled === true` の場合、`name` に対して何も送信されません（標準 HTML チェックボックスの挙動）。
   - `readOnly === true` かつ `!disabled` の場合、非表示 `<input type="checkbox">` は HTML の `disabled` 属性を受け取っては**なりません**。これにより `readOnly` スイッチが `FormData` でチェックされた値を送信し続けることが保証されます。
2. **制約バリデーション（`required` & `invalid`）:**
   - 非表示チェックボックスは（`disabled` でない限り）`required={required}` を持ちます。
   - 非表示チェックボックスの `invalid` イベント（`required && !checked` の状態で `form.checkValidity()` / `form.reportValidity()` / submit 時に発火）発生時：
     1. 内部の `state.invalid = true` を設定します。
     2. `@zealakit/ui-engine` の `focusElement(switchButtonElement)` を呼び出します（`tabIndex={-1}` の非表示入力ではなく、表示されているスイッチボタンにフォーカスが当たるようにするため）。
   - その後ユーザーが `checked` を `true` にトグルすると、内部の `state.invalid` は `false` にクリアされます。外部の `invalidProp` は内部操作によって決してクリアされません。
   - 公開される無効状態：`isInvalid = state.invalid || state.invalidProp`。
3. **フォームリセット（`<form>` の `reset` イベント）:**
   - `hiddenInput.form` に `reset` イベントリスナーをアタッチします（`omniselect/packages/react/src/select/root.tsx:304` を踏襲）。
   - `queueMicrotask(() => controller.reset())` 内で：
     - uncontrolled：値が変更された場合に `onCheckedChange(defaultChecked)` を呼び出しつつ、`checked` を `defaultChecked` に復元します（内部 `invalid` をクリア）。
     - controlled：内部の制御された値を直接変更せず、内部 `invalid` をクリアし、`checked !== defaultChecked` の場合に `onCheckedChange(defaultChecked)` を呼び出します。

### 3.6 Screen-Reader Announcements

- ネイティブセマンティクスが最優先です：`role="switch"` + `aria-checked="true" | "false"` により、スクリーンリーダーはトグル時にスイッチのロールと状態遷移をネイティブに読み上げます。
- `announce` が設定されている場合（`true`、文字列、または `(checked) => string`）：
  - `true` は簡潔なデフォルトステータス（例：`"On"` / `"Off"`、またはコールバック経由の利用者ローカライズ文字列）を送出します。
  - `@zealakit/ui-engine` から `announce(message, { politeness: options.announcePoliteness ?? "polite" })` を呼び出します。
  - コンポーネントローカルの `aria-live` リージョンは決して作成しません（`NQ2`）。

### 3.7 `Switch` ARIA & `data-*` Attribute Contract

| Attribute | Target | Value | Condition |
| --- | --- | --- | --- |
| `type` | `Switch` | `"button"` | 常に |
| `role` | `Switch` | `"switch"` | 常に |
| `aria-checked` | `Switch` | `"true" \| "false"` | 常に |
| `aria-readonly` | `Switch` | `"true"` | `readOnly === true` の場合（それ以外は省略） |
| `aria-required` | `Switch` | `"true"` | `required === true` の場合（それ以外は省略） |
| `aria-invalid` | `Switch` | `"true"` | `isInvalid === true` の場合（それ以外は省略） |
| `disabled` | `Switch` | `true` / `""` | `disabled === true` の場合（それ以外は省略） |
| `data-slot` | `Switch` / `SwitchThumb` / Input | `"switch"` / `"switch-thumb"` / `"switch-input"` | 常に |
| `data-state` | `Switch` & `SwitchThumb` | `"checked" \| "unchecked"` | 常に |
| `data-checked` | `Switch` & `SwitchThumb` | `""` | `checked === true` の場合（それ以外は省略） |
| `data-disabled` | `Switch` & `SwitchThumb` | `""` | `disabled === true` の場合（それ以外は省略） |
| `data-readonly` | `Switch` & `SwitchThumb` | `""` | `readOnly === true` の場合（それ以外は省略） |
| `data-required` | `Switch` & `SwitchThumb` | `""` | `required === true` の場合（それ以外は省略） |
| `data-invalid` | `Switch` & `SwitchThumb` | `""` | `isInvalid === true` の場合（それ以外は省略） |
| `data-hovered` | `Switch` & `SwitchThumb` | `""` | `hovered === true` の場合（それ以外は省略） |
| `data-pressed` | `Switch` & `SwitchThumb` | `""` | `pressed === true` の場合（それ以外は省略） |
| `data-focus-visible` | `Switch` | `""` | `focusVisible === true` の場合（それ以外は省略） |

### 3.8 `Switch` Edge Cases

- **Controlled ↔ Uncontrolled 遷移:** マウント後に `checked` が `undefined` と `boolean` の間で変化した場合、開発モードで1回警告します（`devWarn`、`omniselect/packages/core/src/store/controllable.ts` を踏襲）。
- **Controlled 拒否:** `checked={false}` が制御されており `onCheckedChange` が `checked` を更新しない場合、`aria-checked` と非表示 `<input>` は `false` のまま維持されます（制御された真実を厳密に反映）。
- **`<label htmlFor={id}>` ペアリング:** `id` を渡すと `id` は（非表示 `<input>` ではなく）`<button role="switch">` に付与されるため、`<label>` をクリックすると二重トグルなしでスイッチボタンがクリーンにクリックされます。
- **`disabled` + `required`:** 無効化されたスイッチはトグルできず、ネイティブ制約バリデーションから除外されます。
- **`readOnly` + `required`:** `readOnly={true}`、`required={true}`、かつ `checked={false}` の場合、フォームバリデーションは期待通り失敗し、`focusElement(switchButton)` がボタンにフォーカスを当てます。
- **SSR 安全性:** 初回レンダリング時は `window` や `document` に触れることなく `focusVisible = false`、`hovered = false`、`pressed = false` を計算します。

---

## 4. Component Specification: `ToggleButton`

### 4.1 Anatomy & DOM Elements

- **`ToggleButton`（`data-slot="toggle"`）:** `aria-pressed` を持つネイティブ `<button type="button">` です。

### 4.2 State Machine

`ToggleButton` は**永続的な選択**（`pressed`）と**一時的な操作**（`activePress`、`hovered`、`focused`、`focusVisible`）を明示的に分離します。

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

*（直交する一時的フラグ `hovered`、`activePress`、`focused`、`focusVisible` は `On`/`Off` とは独立して遷移し、`disabled` が `true` になったとき、`blur` 時、または `pointercancel` 時に即座に `hovered = false`、`activePress = false` にリセットされます。）*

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

- **キーボード:**
  - `Tab` / `Shift+Tab`：ボタンのフォーカスに出入りします（`disabled` でない限り）。
  - `Space`：`keydown` は `event.preventDefault()` を呼び出し、`activePress = true` を設定します（`!disabled && !event.repeat && !isImeComposing(event)` でガード）；`keyup` は `event.preventDefault()` を呼び出し、`activePress = false` をクリアして `pressed` をトグルします。
  - `Enter`：`keydown` は `event.preventDefault()` を呼び出し、`pressed` を1回トグルします（`!disabled && !event.repeat && !isImeComposing(event)` でガード）。
- **ポインター:**
  - `pointerenter`：`event.pointerType !== "touch"` かつ `!disabled` の場合にのみ `hovered = true` を設定します。
  - `pointerleave`：`hovered = false` および `activePress = false` をクリアします。
  - `pointerdown`：`isPrimaryPointer(event)` かつ `!disabled` の場合にのみ `activePress = true` を設定します。
  - `pointerup` / `pointercancel`：`activePress = false` をクリアします。
  - `click`：`!event.defaultPrevented && !disabled` の場合に `pressed` をトグルします。

### 4.5 `ToggleButton` ARIA & `data-*` Attribute Contract

| Attribute | Target | Value | Condition |
| --- | --- | --- | --- |
| `type` | `ToggleButton` | `"button"` | 常に |
| `aria-pressed` | `ToggleButton` | `"true" \| "false"` | 常に |
| `disabled` | `ToggleButton` | `true` / `""` | `disabled === true` の場合（それ以外は省略） |
| `data-slot` | `ToggleButton` | `"toggle"` | 常に |
| `data-state` | `ToggleButton` | `"on" \| "off"` | 常に（`pressed === true` のとき `"on"`、`false` のとき `"off"`） |
| `data-hovered` | `ToggleButton` | `""` | `hovered === true` の場合（それ以外は省略） |
| `data-pressed` | `ToggleButton` | `""` | `activePress === true` の場合（それ以外は省略） |
| `data-focus-visible` | `ToggleButton` | `""` | `focusVisible === true` の場合（それ以外は省略） |
| `data-disabled` | `ToggleButton` | `""` | `disabled === true` の場合（それ以外は省略） |

> **重要なセマンティック上の区別:** `data-state="on" | "off"`（および `aria-pressed="true" | "false"`）は**永続的な選択**を反映するのに対し、`data-pressed=""` は**一時的なアクティブポインター/キー押下**を反映します。これにより、デザイナーはアクティブな押下フィードバックとは独立して、静止状態の選択済みボタンをスタイリングできます。

### 4.6 `ToggleButton` Edge Cases

- 利用者の `onClick` / `onKeyDown` が `event.preventDefault()` を呼び出すと、内部のトグル遷移はキャンセルされます。
- 押下中（`activePress === true` または `hovered === true`）に `disabled` になると、プロップ同期中に即座に `activePress` と `hovered` がクリアされます。
- `Space`/`Enter` キーの連続押下（`event.repeat === true`）で状態が振動することはありません。
- `pressed` プロップが変わらない controlled モードでは、`onPressedChange(!pressed)` を呼び出しつつ内部の変更を無視します。

---

## 5. Component Specification: `ToggleGroup`

### 5.1 Anatomy & DOM Elements

- **`ToggleGroup`（`data-slot="toggle-group"`）:** 選択状態、向き、および roving フォーカスを管理するコンテナ `<div role="group">` です。
- **`ToggleGroupItem`（`data-slot="toggle-group-item"`）:** 所有する `ToggleGroup` に登録され、`value: string` を持つネイティブ `<button type="button">` です。

### 5.2 Selection Model & Pure Value Reducers

`disclosure/packages/core/src/accordion-value.ts` に従い、純粋な選択ロジックは `packages/core/src/toggle-group/value.ts` に配置されます。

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

**Single Forced Mode (`deselectable: false`) ルール:**
- `current === itemValue` の場合、`nextSingleToggleValue` は `current` を返します；**状態の変更も `onValueChange` コールバックの発火も行われません**（`disclosure/packages/react/src/accordion.tsx:118` に一致）。
- `current` が `null` で開始された場合（`defaultValue` が未指定）、任意の有効なアイテムを押すとそのアイテムが選択され、その後は選択されたアイテムを押しても `null` に戻すことはできなくなります。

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

`ToggleGroup` は roving フォーカスを `@zealakit/ui-engine/keyboard`（`ui-engine/src/keyboard/roving-focus.ts`）の `createRovingFocus` に委譲します。

- **`createRovingFocus` に渡される設定:**
  - `container`: `[data-slot="toggle-group"]` 要素
  - `orientation`: `options.orientation ?? "horizontal"`
  - `wrap`: `options.wrap ?? true`
  - `dir`: `options.dir ?? "auto"`
  - `homeEnd`: `true`
  - `items`: DOM 表示順序（`compareDocumentPosition`、`omniselect/packages/core/src/dom-order.ts` および `disclosure/packages/react/src/accordion.tsx:153` を踏襲）でソートされた接続済み `ToggleGroupItem` `<button>` 要素を返す
  - `isDisabled`: `(item) => item.hasAttribute("disabled") || item.getAttribute("aria-disabled") === "true"`

| Key | Orientation | Behavior |
| --- | --- | --- |
| `Tab` / `Shift+Tab` | 両方 | 単一の `tabindex="0"` アイテムを介してグループに出入りします。初期タブストップは最初に選択された有効なアイテムを優先し、それ以外は最初の有効なアイテムになります。 |
| `ArrowRight` / `ArrowLeft` | `"horizontal"` | フォーカスを次/前の有効なアイテムに移動します（`dir` が `"rtl"` または計算済み CSS `direction === "rtl"` の場合は自動的に反転）。**自動選択はしません**（`aria-pressed` はクリック/`Space`/`Enter` でのみトグルします）。 |
| `ArrowDown` / `ArrowUp` | `"vertical"` | 無効なアイテムをスキップして、次/前の有効なアイテムにフォーカスを移動します。`wrap` を尊重します。 |
| `Home` / `End` | 両方 | 最初/最後の有効なアイテムへフォーカスをジャンプします。 |
| `Space` / `Enter` | 両方 | フォーカスされている `ToggleGroupItem` をトグルします（`type`、`deselectable`、および `disabled` を尊重）。 |
| 任意の矢印キー / `Home` / `End` | ネストされたグループ | `ToggleGroup` は、ターゲットがネストされた子孫 `[data-slot="toggle-group"]` に属するイベントを無視し（処理時には `stopPropagation()` を呼び出す）、外側のグループが内側のナビゲーションを奪うのを防ぎます。 |

> **`rovingFocus: false` の場合:** `createRovingFocus` はアタッチされません；すべての有効な `ToggleGroupItem` は、グループ選択状態と `data-orientation` を維持したまま、自然な Tab 順で `tabIndex={0}` を保持します。

### 5.6 `ToggleGroup` ARIA & `data-*` Attribute Contract

| Element | Attribute | Value | Condition |
| --- | --- | --- | --- |
| `ToggleGroup` | `role` | `"group"` | 常に |
| `ToggleGroup` | `data-slot` | `"toggle-group"` | 常に |
| `ToggleGroup` | `data-orientation` | `"horizontal" \| "vertical"` | 常に |
| `ToggleGroup` | `data-disabled` | `""` | グループ `disabled === true` の場合 |
| `ToggleGroupItem` | `type` | `"button"` | 常に |
| `ToggleGroupItem` | `aria-pressed` | `"true" \| "false"` | 常に |
| `ToggleGroupItem` | `disabled` | `true` / `""` | `group.disabled \|\| item.disabled` の場合 |
| `ToggleGroupItem` | `tabindex` | `0 \| -1` | `rovingFocus !== false` の場合 `createRovingFocus` が管理 |
| `ToggleGroupItem` | `data-slot` | `"toggle-group-item"` | 常に |
| `ToggleGroupItem` | `data-state` | `"on" \| "off"` | 常に |
| `ToggleGroupItem` | `data-orientation` | `"horizontal" \| "vertical"` | 親グループをミラーリング |
| `ToggleGroupItem` | `data-disabled` | `""` | `group.disabled \|\| item.disabled` の場合 |
| `ToggleGroupItem` | `data-hovered` | `""` | 有効時の非タッチポインターホバー |
| `ToggleGroupItem` | `data-pressed` | `""` | 有効時のアクティブなポインター/Space 押下 |
| `ToggleGroupItem` | `data-focus-visible` | `""` | キーボードモダリティフォーカス |

### 5.7 `ToggleGroup` Edge Cases

1. **すべてのアイテムが無効:** 矢印キーで到達可能なアイテムはありません；`createRovingFocus` は `activeIndex = -1` を返し、例外を投げずにすべてのアイテムに `tabindex="-1"` をクリーンに設定します。
2. **フォーカス中のアイテムが無効化またはアンマウントされた場合:** アダプターはエフェクト/DOM オブザーバー内で `roving.refresh()` を呼び出します；現在タブ移動可能だったアイテムが無効化または切断された場合、`createRovingFocus` は次の有効なアイテムを `tabindex="0"` に昇格させます。
3. **選択中のアイテムが動的に無効化またはアンマウントされた場合:** プログラムで変更されない限り、その選択値は `value` 内にそのまま保持されます（制御されたフォーム/状態でのサイレントなデータ損失を防止）。
4. **`ToggleGroupItem` の重複 `value`:** 非本番ビルドで `devWarn` 診断を出力します；最初に登録された DOM ノードがフォーカスマッピングで優先されます。
5. **実行時の `type` プロップ変更:** マウント後に `type`（`"single"` ↔ `"multiple"`）を変更すると `devWarn` を出力します（`disclosure/packages/react/src/accordion.tsx` のライフサイクル規律に一致）。
6. **非折り返し境界（`wrap: false`）:** 最後の有効アイテムで `ArrowRight` を押す、または最初の有効アイテムで `ArrowLeft` を押すと、境界アイテムにフォーカスが留まり、デフォルトのスクロールを防止します。
7. **単一アイテムグループ:** `wrap` および矢印キーはエラーなくその単一の有効アイテムにフォーカスを留めます。

---

## 6. Cross-Framework Adapter API Surface

すべてのアダプターは `@zealakit/toggle` をラップし、`disclosure`、`pattern-input`、および `omniselect` に一致する慣用的なコンポーネント/フック/バインディングパターンを公開します。

| Package | Public Exports | State / Model Binding |
| --- | --- | --- |
| **`@zealakit/toggle`** | `createSwitchController`, `createToggleButtonController`, `createToggleGroupController`, `createSwitchState`, `switchReducer`, `getSwitchProps`, `getSwitchThumbProps`, `getSwitchInputProps`, `createToggleButtonState`, `toggleButtonReducer`, `getToggleButtonProps`, `createToggleGroupState`, `toggleGroupReducer`, `getToggleGroupProps`, `getToggleGroupItemProps`, `isToggleSelected`, `nextSingleToggleValue`, `nextMultipleToggleValue`, `ATTR_*`, `TOGGLE_SLOTS`, `boolAttr`, `toReactProps`, `ToggleOptionsError` | オブザーバブル `Store<S>` + `createControllable<T>` |
| **`@zealakit/toggle-vanilla`** | `createToggle(options?)` (`refresh()`, `destroy()`), `initSwitch(root, options?)`, `initToggleButton(root, options?)`, `initToggleGroup(root, options?)` | 命令的オプション（`onCheckedChange` など）+ 宣言的マークアップ `[data-toggle-switch]`、`[data-toggle-button]`、`[data-toggle-group]` |
| **`@zealakit/toggle-react`** | `Switch`, `SwitchThumb` (`Switch.Thumb`), `ToggleButton`, `ToggleGroup`, `ToggleGroupItem` (`ToggleGroup.Item`), `useSwitch`, `useToggleButton`, `useToggleGroup` | React プロップ（`checked` / `defaultChecked` / `onCheckedChange`、`pressed` / `defaultPressed` / `onPressedChange`、`value` / `defaultValue` / `onValueChange`） |
| **`@zealakit/toggle-vue`** | `Switch`, `SwitchThumb`, `ToggleButton`, `ToggleGroup`, `ToggleGroupItem`, context keys (`SwitchContextKey`, `ToggleGroupContextKey`) | Vue `v-model`（`modelValue` / `checked` + `update:checked`、`pressed` + `update:pressed`、`value` + `update:value`）+ `*Change` イベント（`disclosure/packages/vue/src/accordion.ts` に一致） |
| **`@zealakit/toggle-svelte`** | `Switch`, `SwitchThumb`, `ToggleButton`, `ToggleGroup`, `ToggleGroupItem`, context helpers | `$bindable()` プロップを持つ Svelte 5 runes（`bind:checked`、`bind:pressed`、`bind:value`）+ `on*Change` コールバック |

---

## 7. Master `data-*` Styling & Testing Contract

以下のすべての定数は `packages/core/src/attributes/names.ts` で1度だけ定義されます（`notice/packages/core/src/attributes/names.ts` を踏襲）。

| Attribute | Values | Elements | Purpose |
| --- | --- | --- | --- |
| `data-slot` | `"switch"`, `"switch-thumb"`, `"switch-input"`, `"toggle"`, `"toggle-group"`, `"toggle-group-item"` | すべてのパーツ | 安定したスタイリング＆E2E セレクターフック |
| `data-state` | `"checked" \| "unchecked"` (`Switch`, `SwitchThumb`), `"on" \| "off"` (`ToggleButton`, `ToggleGroupItem`) | 状態を持つコントロール＆サム | 主要な視覚的状態セレクター |
| `data-orientation` | `"horizontal" \| "vertical"` | `ToggleGroup`, `ToggleGroupItem` | レイアウト軸フック |
| `data-checked` | `""` (`true` のとき存在、`false` のとき省略) | `Switch`, `SwitchThumb` | 短縮属性セレクター |
| `data-disabled` | `""` (`true` のとき存在) | すべてのコントロール＆サム | 無効状態のスタイリング |
| `data-readonly` | `""` (`true` のとき存在) | `Switch`, `SwitchThumb` | 読み取り専用のスタイリング |
| `data-required` | `""` (`true` のとき存在) | `Switch`, `SwitchThumb` | 必須インジケーターのスタイリング |
| `data-invalid` | `""` (`true` のとき存在) | `Switch`, `SwitchThumb` | バリデーションエラーのスタイリング |
| `data-hovered` | `""` (非タッチホバー時に存在) | `Switch`, `SwitchThumb`, `ToggleButton`, `ToggleGroupItem` | ポインターホバーのスタイリング |
| `data-pressed` | `""` (アクティブなポインター/Space 保持中に存在) | `Switch`, `SwitchThumb`, `ToggleButton`, `ToggleGroupItem` | 一時的な押下フィードバック |
| `data-focus-visible` | `""` (`"keyboard"` モダリティ下でフォーカス時に存在) | `Switch`, `ToggleButton`, `ToggleGroupItem` | `@zealakit/ui-engine` モダリティ経由のキーボードフォーカスリング |

---

## 8. Error Handling & Dev Diagnostics

1. **`ToggleOptionsError`**（`packages/core/src/shared/errors.ts` 内の型付き `Error` サブクラス、`pattern-input` を踏襲）：
   - 無効な構造オプションに対して同期的にスローされます：
     - `ToggleGroup` の `type` が `"single"`、`"multiple"`、または `undefined` のいずれでもない場合。
     - `ToggleGroup` の `orientation` が `"horizontal"`、`"vertical"`、または `undefined` のいずれでもない場合。
     - `ToggleGroup` の `type: "multiple"` が配列以外の `value` または `defaultValue` を受け取った場合。
     - `ToggleGroup` の `type: "single"` が配列の `value` または `defaultValue` を受け取った場合。
2. **致命的でない開発時警告（`devWarn`、`process.env.NODE_ENV !== "production"` でガード）：**
   - ライフサイクル途中での controlled と uncontrolled プロップ間の切り替え（`createControllable`）。
   - 兄弟 `ToggleGroupItem` 間での重複 `value` の登録。
   - マウント後の `ToggleGroup` `type` の変更。
   - DOM アタッチ時のアクセシブルネームの欠落（`!el.textContent?.trim() && !el.hasAttribute("aria-label") && !el.hasAttribute("aria-labelledby")`）。

---

## 9. Verification & Test Plan

### 9.1 Layered Automated Test Suites

| Layer | Runner & Environment | Scope |
| --- | --- | --- |
| **Pure Core Unit Tests** | `node --test packages/core/tests/*.test.ts` (DOM なし) + `tsc -p packages/core/tsconfig.pure.json --noEmit` | ステートマシン、`switchReducer`、`toggleButtonReducer`、`toggleGroupReducer`、`nextSingleToggleValue`、`nextMultipleToggleValue`、プロップゲッター、`ToggleOptionsError`。 |
| **Core DOM Attach Tests** | `node --import ./tests/setup.ts --test packages/core/tests/dom/*.test.ts` (`happy-dom`) | `attach-switch`、`attach-toggle-button`、`attach-toggle-group`（`createRovingFocus` 統合、RTL 矢印、無効アイテムスキップ、`<form>` 送信/リセット/バリデーション、モダリティ `data-focus-visible`、IME 変換ガード）。 |
| **Adapter Parity Tests** | ビルド済み `dist/` に対して `node --import ./tests/setup.ts --test packages/{vanilla,react,vue,svelte}/tests/*.test.ts` | Testing Library React、`@vue/test-utils`、Svelte 5 マウント/バインドテスト、Vanilla `createToggle` `refresh()`/`destroy()`。 |
| **Shared Compliance Matrices (`tests/step-1b/`)** | `node --test tests/step-1b/*.test.ts` | `apg-matrix.json`（4アダプター全体で100%カバー）、`hydration-matrix.json`（不一致ゼロで SSR HTML -> クライアントハイドレーション）、`nesting-matrix.json`（ネストされた `ToggleGroup`、`<form>` 内の `Switch`）。 |
| **Accessibility Audit** | アダプターテスト内の `axe-core` + Playwright E2E | すべての状態（`checked`/`unchecked`、`on`/`off`、`disabled`、`readOnly`、`required`/`invalid`、`horizontal`/`vertical`）で違反 0 件。 |
| **Manual Assistive Tech Matrix** | VoiceOver (macOS Safari) + NVDA (Windows Firefox/Chrome) | `role="switch"` の読み上げ（"on"/"off"）、`aria-readonly`、`aria-pressed`、および意図しない選択を伴わない `ToggleGroup` の矢印フォーカス移動を検証。 |

### 9.2 Repository Gate Commands (`pnpm check`)

`disclosure/package.json` および `ui-engine/package.json` を反映します：

1. `pnpm build`（core/vanilla/react/vue 向けに `tsc`；svelte 向けに `svelte-package`）
2. `pnpm typecheck`（`tsconfig.json`、`tests/tsconfig.json`、`packages/core/tsconfig.pure.json`、`svelte-check`）
3. `pnpm test` + `pnpm test:step-1b`
4. `pnpm lint` (`oxlint`) + `pnpm format:check` (`oxfmt --check`)
5. `pnpm check:engine-usage`（`G1`：ピアのみの `@zealakit/ui-engine`、重複するライブリージョンやグローバルレジストリなし）
6. `pnpm check:dom-private`（`G4`：`packages/core/src/dom` が `exports` および `files` に存在しないこと）
7. `pnpm check:html-sinks` (`NS3`), `pnpm check:internal-leak`, `pnpm check:file-names` (`X30`), `pnpm check:isolation` (`X36`), `pnpm check:size-regression` (`X31`)
8. `pnpm readme:check` & `pnpm release:check`

---

## 10. Grounded Sibling Reference Index & Open Design Decisions

| Topic | Sibling Grounding Reference |
| --- | --- |
| 5パッケージモノレポ、`oxlint`/`oxfmt`、`tsconfig.base.json`、`pnpm check` ゲート | `disclosure/package.json`, `disclosure/tsconfig.base.json`, `disclosure/.oxlintrc.json`, `disclosure/scripts/*` |
| `@zealakit/ui-engine` ピア契約（`^1.0.0-beta.2`、パブリックエントリーのみ） | `ui-engine/package.json`, `ui-engine/specs/ui-engine-spec.md`, `disclosure/scripts/check-engine-usage.mjs` |
| Roving フォーカス、IME ガード、プライマリポインター、モダリティ、アナウンサー、ID | `ui-engine/src/keyboard/roving-focus.ts`, `ui-engine/src/keyboard/composition-guard.ts`, `ui-engine/src/pointer/is-primary-pointer.ts`, `ui-engine/src/internal/focus/modality.ts`, `ui-engine/src/announcer/announce.ts`, `ui-engine/src/id/index.ts` |
| ピュアコア + `tsconfig.pure.json` + `contract.ts` + `prop-getters.ts` | `pattern-input/packages/core/tsconfig.pure.json`, `pattern-input/packages/core/src/contract.ts`, `pattern-input/packages/core/src/otp/prop-getters.ts` |
| `Store<S>`、`createControllable<T>`、`compareDomOrder`、`visuallyHiddenStyle`、非表示 `<form>` リセット/バリデーション | `omniselect/packages/core/src/store/store.ts`, `omniselect/packages/core/src/store/controllable.ts`, `omniselect/packages/core/src/dom-order.ts`, `omniselect/packages/core/src/form.ts`, `omniselect/packages/react/src/select/root.tsx` |
| `data-slot`、`boolAttr`（`"" \| undefined`）、単一ソース `attributes/names.ts` | `disclosure/packages/react/src/accordion.tsx`, `notice/packages/core/src/attributes/names.ts` |
| 純粋な単一/複数値リデューサー | `disclosure/packages/core/src/accordion-value.ts` |
| アダプター規約（React コンパウンド、Vue TS 専用 `defineComponent` + `h()`、Svelte 5 runes、Vanilla `create*`） | `disclosure/packages/react/src/accordion.tsx`, `disclosure/packages/vue/src/accordion.ts`, `disclosure/packages/svelte/src/accordion.svelte`, `disclosure/packages/vanilla/src/create-disclosure.ts` |

### Open Design Decisions to Confirm Before Implementation

1. **コアパッケージの公開 vs. ベンダー化:** 本仕様書では `@zealakit/toggle` を公開（`"private": false`）のまま維持し、`peerDependencies: { "@zealakit/toggle": "workspace:^" }` 経由で参照します（`pattern-input`、`notice`、`overlay`、`disclosure/packages/core/package.json` に一致）。チームが `dist/vendor/core` へのプライベートベンダー化（`disclosure/.agents/AGENTS.md` に記載）を好む場合は、Phase 3 の前に `packages/core/package.json` を `"private": true` に更新し、`scripts/vendor-core.mjs` を追加してください。
2. **単一モード解除プロップ名:** `ToggleGroup` 用に `deselectable?: boolean`（デフォルト `true`）がここで指定されています（`Accordion` の `collapsible` よりもボタンに対して慣用的です）。Zealakit ドキュメント全体で `deselectable` と `allowEmpty` のどちらが望ましいか確認してください。
3. **`ToggleGroup` フォーム参加:** v1 コアを軽量に保つため v1.1 に延期されています（`size-baseline.json`）；v1 で必要な場合は、`omniselect` の非表示 `<input>` レンダリングを踏襲して `name`/`form` プロップを追加してください。
