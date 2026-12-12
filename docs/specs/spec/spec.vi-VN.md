# Technical & Behavioral Specification — `@zealakit/toggle`

Đặc tả này định nghĩa kiến trúc, hợp đồng phụ thuộc, máy trạng thái, API prop/event, quy tắc khả năng truy cập, hợp đồng tạo kiểu `data-*`, trường hợp biên và kế hoạch kiểm thử cho monorepo Zealakit `toggle` (`@zealakit/toggle` cùng các adapter Vanilla, React, Vue và Svelte).

Mọi quy ước thư mục, quy tắc TypeScript, định dạng thuộc tính và tích hợp `@zealakit/ui-engine` đều được đối chiếu từ các gói cùng hệ sinh thái hiện có trong workspace.

---

## 1. Repository & Directory Structure

### 1.1 Monorepo Layout

Phản ánh bố cục 5 gói được sử dụng trên `disclosure`, `notice`, `overlay`, `omniselect`, `pattern-input`, và `treeview`:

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

Mọi tên tệp và thư mục tuân thủ nghiêm ngặt `kebab-case` (`X30`), ngoại trừ các tệp thành phần `.svelte` nơi tên tệp khớp với thành phần được export (`PascalCase.svelte` hoặc `kebab-case.svelte`; `disclosure/packages/svelte/src/` sử dụng `kebab-case.svelte` như `accordion-item.svelte`, điều này cũng thỏa mãn `KEBAB` mà không cần miễn trừ).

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
Phản ánh `disclosure/packages/vue/src/`: **hoàn toàn là các tệp TypeScript (`defineComponent` + `h()`), không có tệp `.vue` SFC nào**.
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
Phản ánh `disclosure/packages/svelte/src/`: Svelte 5 runes (`$props`, `$bindable`, `$state`, `$derived`) được biên dịch qua `svelte-package -i src -o dist`.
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

| Gói | `"private"` | `"dependencies"` | `"peerDependencies"` | `"sideEffects"` |
| --- | --- | --- | --- | --- |
| `@zealakit/toggle` | `false` | `{}` | `@zealakit/ui-engine`: `^1.0.0-beta.3` | `false` |
| `@zealakit/toggle-vanilla` | `false` | `{}` | `@zealakit/toggle`: `workspace:^`, `@zealakit/ui-engine`: `^1.0.0-beta.3` | `false` |
| `@zealakit/toggle-react` | `false` | `{}` | `@zealakit/toggle`: `workspace:^`, `@zealakit/ui-engine`: `^1.0.0-beta.3`, `react`: `^18.0.0 \|\| ^19.0.0`, `react-dom`: `^18.0.0 \|\| ^19.0.0` | `false` |
| `@zealakit/toggle-vue` | `false` | `{}` | `@zealakit/toggle`: `workspace:^`, `@zealakit/ui-engine`: `^1.0.0-beta.3`, `vue`: `^3.5.0` | `false` |
| `@zealakit/toggle-svelte` | `false` | `{}` | `@zealakit/toggle`: `workspace:^`, `@zealakit/ui-engine`: `^1.0.0-beta.3`, `svelte`: `^5.20.0` | `["**/*.svelte"]` |

Tất cả các gói đặt `"type": "module"`, `"engines": { "node": ">=20" }`, `"publishConfig": { "access": "public" }`, và khai báo `@zealakit/ui-engine` (`^1.0.0-beta.3`) cùng `happy-dom` (`^21.0.4`) trong `devDependencies` cho việc build và kiểm thử.

### 2.2 `@zealakit/ui-engine` Public Import Surface

`toggle` **chỉ** import từ các điểm vào công khai của `@zealakit/ui-engine` (đã xác minh theo `ui-engine/package.json` và `ui-engine/src/`). `@zealakit/ui-engine/internal` **không** được sử dụng, cho phép dải phiên bản peer giữ nguyên `^1.0.0-beta.3` (`X23`).

| Điểm vào | Biểu tượng được Import | Sử dụng bởi | Mục đích |
| --- | --- | --- | --- |
| `@zealakit/ui-engine` | `createId` | Adapter Vanilla / trình gắn kết DOM mệnh lệnh | Tạo ID duy nhất trên trang (`"zealakit-toggle-<n>"`) khi không có `useId()` của framework hoặc `id` từ người dùng |
| `@zealakit/ui-engine` | `announce`, `type Politeness` | `Switch`, `ToggleButton`, `ToggleGroup` | Gửi thông báo trạng thái lịch sự tùy chọn cho trình đọc màn hình thông qua live region duy nhất toàn trang (`D10`) |
| `@zealakit/ui-engine` | `focusElement` | `Switch` (xác thực `onInvalid`) | Di chuyển tiêu điểm DOM an toàn đến nút switch khi `<input>` ẩn không vượt qua xác thực ràng buộc gốc |
| `@zealakit/ui-engine` | `getModality`, `subscribeModality`, `type Modality`, `type Cleanup` | `dom/attach-*.ts` | Theo dõi modality `"keyboard"` so với `"pointer"` để điều khiển `data-focus-visible` nhất quán trên mọi gói Zealakit |
| `@zealakit/ui-engine/keyboard` | `createRovingFocus`, `type RovingFocusHandle`, `type RovingFocusOptions`, `type RovingOrientation`, `type RovingDirection` | `dom/attach-toggle-group.ts` | Đảm nhận điều hướng phím mũi tên, đảo ngược RTL `dir`, `Home`/`End`, tùy chọn `wrap`, bỏ qua mục vô hiệu hóa và điểm dừng roving `tabindex="0"` duy nhất |
| `@zealakit/ui-engine/keyboard` | `isImeComposing` | `dom/attach-*.ts`, adapters | Ngăn chặn xử lý `Enter`/`Space`/phím mũi tên khi phiên soạn thảo IME đang hoạt động |
| `@zealakit/ui-engine/pointer` | `isPrimaryPointer` | `dom/attach-*.ts`, adapters | Lọc bỏ các nút chuột không phải nút chính (`event.button !== 0`) và các con trỏ phụ khi `pointerdown` |

### 2.3 Architectural & Styling Decoupling Boundaries

1. **Không Kiểu dáng Trực quan (`BR-ARC-04`):** Cả `@zealakit/toggle` lẫn bất kỳ adapter nào đều không phát hành tệp `.css`, biến chủ đề, biểu tượng SVG hoặc lớp bố cục. Mọi trình bày trực quan được điều khiển từ bên ngoài thông qua `data-slot`, `data-state`, `data-orientation`, và các thuộc tính boolean `data-*`.
2. **Kiểu Nội tuyến Duy nhất Được phép:** `visuallyHiddenStyle` (được định nghĩa trong `packages/core/src/shared/form.ts`, phản ánh `omniselect/packages/core/src/form.ts`) được áp dụng độc quyền cho `<input type="checkbox">` ẩn bên trong `Switch` khi tính năng tham gia biểu mẫu đang bật để tooltip xác thực ràng buộc của trình duyệt và `FormData` hoạt động mà không chiếm không gian bố cục.
3. **Không Có Điểm chèn Bị cấm (`NS3`) & Cô lập DOM Riêng tư (`NQ6`):**
   - `packages/core/src/index.ts` phải biên dịch được dưới `tsconfig.pure.json` (`"lib": ["ES2022"]`, loại trừ `src/dom` và `src/attach`).
   - `packages/core/package.json` `"exports"` phơi bày `.` và `./attach` (và `./package.json`); `src/dom/` không bao giờ được export hoặc liệt kê trong `files`.
   - Các adapter không bao giờ tạo vùng `aria-live` tùy chỉnh (`NQ2`) hay các bộ đăng ký `Symbol.for("@zealakit/...")` (`NQ2`).

---

## 3. Component Specification: `Switch`

### 3.1 Anatomy & DOM Elements

- **`Switch` (`data-slot="switch"`):** Thẻ gốc `<button type="button" role="switch">`.
- **`SwitchThumb` (`data-slot="switch-thumb"`):** Phần tử con trang trí tùy chọn `<span aria-hidden="true">` phản ánh `data-state`, `data-disabled`, `data-readonly`, `data-hovered`, `data-pressed`, và `data-checked` của switch cha.
- **Hidden Form Input (`data-slot="switch-input"`):** Thẻ `<input type="checkbox" tabIndex={-1} aria-hidden="true" style={visuallyHiddenStyle}>` ẩn trực quan chỉ được kết xuất **duy nhất** khi `name !== undefined || required === true || form !== undefined`.

### 3.2 State Machine

`SwitchState` tách biệt **trạng thái giá trị bền vững** (`checked`), **trạng thái xác thực** (`invalid`, `invalidProp`), và **các cờ tương tác tạm thời** (`hovered`, `pressed`, `focused`, `focusVisible`):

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

**Quy tắc Trạng thái Tương tác Tạm thời:**
- `POINTER_ENTER` (`pointerType !== "touch"` và `!disabled`): đặt `hovered = true`. Con trỏ cảm ứng không bao giờ đặt `hovered = true` (ngăn chặn hover bị kẹt trên di động).
- `POINTER_LEAVE` / `BECOME_DISABLED`: đặt `hovered = false`, `pressed = false`.
- `POINTER_DOWN` (`isPrimaryPointer` và `!disabled` và `!readOnly`): đặt `pressed = true`.
- `POINTER_UP` / `POINTER_CANCEL` / `BLUR`: đặt `pressed = false`.
- `KEY_DOWN` (`Space` khi `!disabled && !readOnly && !repeat && !isImeComposing`): đặt `pressed = true`.
- `KEY_UP` (`Space`): đặt `pressed = false` và gửi `TOGGLE` (trừ khi bị hủy hoặc `disabled`/`readOnly`).
- `FOCUS`: đặt `focused = true`, `focusVisible = (getModality() === "keyboard")`.
- `BLUR`: đặt `focused = false`, `focusVisible = false`, `pressed = false`.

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

| Đầu vào | Điều kiện | Hành vi |
| --- | --- | --- |
| `Tab` / `Shift+Tab` | `!disabled` | Lấy/bỏ tiêu điểm cho `<button role="switch">`. **Các switch `readOnly` vẫn có thể tab tới** (`aria-readonly="true"`). |
| `Space` (`keydown`) | `!disabled && !readOnly && !event.repeat && !isImeComposing(event)` | Gọi `event.preventDefault()` (ngăn cuộn trang và triệt tiêu tổng hợp click gốc trùng lặp của `<button>` nếu xử lý ở `keyup`, hoặc xem ghi chú kích hoạt một lần bên dưới) và đặt `pressed = true`. |
| `Space` (`keyup`) | `!disabled && !readOnly && pressed` | Xóa `pressed = false` và bật/tắt `checked`. |
| `Enter` (`keydown`) | `!disabled && !readOnly && !event.repeat && !isImeComposing(event)` | Gọi `event.preventDefault()` (ngăn gửi `<form>` bao ngoài và tổng hợp click gốc) và bật/tắt `checked` ngay lập tức. |
| `Click` (`click`) | `!event.defaultPrevented && !disabled && !readOnly` | Bật/tắt `checked` (xử lý nhấp chuột, chạm cảm ứng và kích hoạt `<label htmlFor>`). Lưu ý: nếu `Space`/`Enter` ngăn mặc định nhất quán trên `keydown`/`keyup`, `click` tổng hợp sẽ không kích hoạt trùng. |
| `Space` / `Enter` / `Click` | `disabled || readOnly` | `Space`/`Enter` vẫn gọi `event.preventDefault()` khi `readOnly` để trang không cuộn hoặc gửi biểu mẫu; trạng thái **không** thay đổi và `onCheckedChange` **không** được gọi. |

> **Bất biến chống bật/tắt hai lần:** Vì `Switch` kết xuất `<button type="button">`, trình duyệt tự động tổng hợp một sự kiện `click` khi `Space` `keyup` và `Enter` `keydown` trừ khi bị ngăn chặn. Do đó:
> - `Enter` `keydown` gọi `event.preventDefault()` và thực thi `toggle()` một lần.
> - `Space` `keydown` gọi `event.preventDefault()` (ngăn cuộn) và đặt `pressed = true`; `Space` `keyup` gọi `event.preventDefault()` và thực thi `toggle()` một lần (xóa `pressed = false`). `click` gốc chỉ được chạm tới đối với nhấp chuột bằng con trỏ và chuyển tiếp nhấp chuột từ `<label>`.

### 3.5 HTML Form Submission, Constraint Validation & Reset

1. **Gửi Biểu mẫu (`FormData`):**
   - Khi `checked === true` và `!disabled`, `<input type="checkbox">` ẩn có `checked = true` và gửi `name=value` (mặc định `value` là `"on"`).
   - Khi `checked === false` hoặc `disabled === true`, không có gì được gửi cho `name` (hành vi checkbox HTML tiêu chuẩn).
   - Khi `readOnly === true` và `!disabled`, `<input type="checkbox">` ẩn **KHÔNG được** nhận thuộc tính HTML `disabled`, đảm bảo các switch `readOnly` tiếp tục gửi giá trị đã chọn của chúng trong `FormData`.
2. **Xác thực Ràng buộc (`required` & `invalid`):**
   - Checkbox ẩn mang `required={required}` (trừ khi `disabled`).
   - Khi sự kiện `invalid` của checkbox ẩn được kích hoạt (trong lúc `form.checkValidity()` / `form.reportValidity()` / submit khi `required && !checked`):
     1. Đặt `state.invalid = true` nội bộ.
     2. Gọi `focusElement(switchButtonElement)` từ `@zealakit/ui-engine` (để tiêu điểm rơi vào nút switch hiển thị, không phải input ẩn `tabIndex={-1}`).
   - Khi người dùng sau đó bật `checked` thành `true`, `state.invalid` nội bộ được xóa về `false`. `invalidProp` từ bên ngoài không bao giờ bị xóa bởi tương tác nội bộ.
   - Trạng thái invalid được phơi bày: `isInvalid = state.invalid || state.invalidProp`.
3. **Đặt lại Biểu mẫu (sự kiện `reset` của `<form>`):**
   - Gắn trình lắng nghe sự kiện `reset` vào `hiddenInput.form` (phản ánh `omniselect/packages/react/src/select/root.tsx:304`).
   - Bên trong `queueMicrotask(() => controller.reset())`:
     - Uncontrolled: khôi phục `checked` về `defaultChecked` (xóa `invalid` nội bộ), gọi `onCheckedChange(defaultChecked)` nếu giá trị thay đổi.
     - Controlled: không trực tiếp thay đổi giá trị controlled nội bộ, xóa `invalid` nội bộ và gọi `onCheckedChange(defaultChecked)` nếu `checked !== defaultChecked`.

### 3.6 Screen-Reader Announcements

- Ngữ nghĩa gốc được ưu tiên hàng đầu: `role="switch"` + `aria-checked="true" | "false"` cho phép trình đọc màn hình thông báo vai trò switch và chuyển đổi trạng thái một cách tự nhiên khi bật/tắt.
- Khi `announce` được cấu hình (`true`, một chuỗi, hoặc `(checked) => string`):
  - `true` phát ra trạng thái mặc định ngắn gọn (ví dụ: `"On"` / `"Off"` hoặc chuỗi đã bản địa hóa của người dùng qua callback).
  - Gọi `announce(message, { politeness: options.announcePoliteness ?? "polite" })` từ `@zealakit/ui-engine`.
  - Không bao giờ tạo vùng `aria-live` cục bộ trong thành phần (`NQ2`).

### 3.7 `Switch` ARIA & `data-*` Attribute Contract

| Thuộc tính | Đích | Giá trị | Điều kiện |
| --- | --- | --- | --- |
| `type` | `Switch` | `"button"` | Luôn luôn |
| `role` | `Switch` | `"switch"` | Luôn luôn |
| `aria-checked` | `Switch` | `"true" \| "false"` | Luôn luôn |
| `aria-readonly` | `Switch` | `"true"` | Khi `readOnly === true` (bỏ qua nếu không) |
| `aria-required` | `Switch` | `"true"` | Khi `required === true` (bỏ qua nếu không) |
| `aria-invalid` | `Switch` | `"true"` | Khi `isInvalid === true` (bỏ qua nếu không) |
| `disabled` | `Switch` | `true` / `""` | Khi `disabled === true` (bỏ qua nếu không) |
| `data-slot` | `Switch` / `SwitchThumb` / Input | `"switch"` / `"switch-thumb"` / `"switch-input"` | Luôn luôn |
| `data-state` | `Switch` & `SwitchThumb` | `"checked" \| "unchecked"` | Luôn luôn |
| `data-checked` | `Switch` & `SwitchThumb` | `""` | Khi `checked === true` (bỏ qua nếu không) |
| `data-disabled` | `Switch` & `SwitchThumb` | `""` | Khi `disabled === true` (bỏ qua nếu không) |
| `data-readonly` | `Switch` & `SwitchThumb` | `""` | Khi `readOnly === true` (bỏ qua nếu không) |
| `data-required` | `Switch` & `SwitchThumb` | `""` | Khi `required === true` (bỏ qua nếu không) |
| `data-invalid` | `Switch` & `SwitchThumb` | `""` | Khi `isInvalid === true` (bỏ qua nếu không) |
| `data-hovered` | `Switch` & `SwitchThumb` | `""` | Khi `hovered === true` (bỏ qua nếu không) |
| `data-pressed` | `Switch` & `SwitchThumb` | `""` | Khi `pressed === true` (bỏ qua nếu không) |
| `data-focus-visible` | `Switch` | `""` | Khi `focusVisible === true` (bỏ qua nếu không) |

### 3.8 `Switch` Edge Cases

- **Chuyển đổi Controlled ↔ Uncontrolled:** Cảnh báo một lần ở chế độ dev (`devWarn`) nếu `checked` thay đổi giữa `undefined` và `boolean` sau khi gắn kết (phản ánh `omniselect/packages/core/src/store/controllable.ts`).
- **Từ chối Controlled:** Nếu `checked={false}` đang ở chế độ controlled và `onCheckedChange` không cập nhật `checked`, thì `aria-checked` và `<input>` ẩn giữ nguyên `false` (phản ánh nghiêm ngặt giá trị controlled).
- **Ghép cặp `<label htmlFor={id}>`:** Truyền `id` sẽ đặt `id` lên `<button role="switch">` (không bao giờ đặt lên `<input>` ẩn), nhờ đó nhấp vào `<label>` sẽ nhấp gọn gàng vào nút switch mà không bị bật/tắt hai lần.
- **`disabled` + `required`:** Các switch bị vô hiệu hóa không thể bật/tắt và được loại trừ khỏi xác thực ràng buộc gốc.
- **`readOnly` + `required`:** Khi `readOnly={true}`, `required={true}`, và `checked={false}`, xác thực biểu mẫu sẽ thất bại như mong đợi và `focusElement(switchButton)` đưa tiêu điểm về nút.
- **An toàn SSR:** Lần kết xuất ban đầu tính toán `focusVisible = false`, `hovered = false`, `pressed = false` mà không chạm vào `window` hoặc `document`.

---

## 4. Component Specification: `ToggleButton`

### 4.1 Anatomy & DOM Elements

- **`ToggleButton` (`data-slot="toggle"`):** Thẻ gốc `<button type="button">` với `aria-pressed`.

### 4.2 State Machine

`ToggleButton` cô lập tường minh **lựa chọn bền vững** (`pressed`) khỏi **tương tác tạm thời** (`activePress`, `hovered`, `focused`, `focusVisible`):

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

*(Các cờ tạm thời trực giao `hovered`, `activePress`, `focused`, `focusVisible` chuyển đổi độc lập với `On`/`Off` và lập tức đặt lại `hovered = false`, `activePress = false` khi `disabled` chuyển thành `true`, khi `blur`, hoặc khi `pointercancel`.)*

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

- **Bàn phím:**
  - `Tab` / `Shift+Tab`: Vào/ra tiêu điểm của nút (trừ khi `disabled`).
  - `Space`: `keydown` gọi `event.preventDefault()`, đặt `activePress = true` (được bảo vệ bởi `!disabled && !event.repeat && !isImeComposing(event)`); `keyup` gọi `event.preventDefault()`, xóa `activePress = false`, và bật/tắt `pressed`.
  - `Enter`: `keydown` gọi `event.preventDefault()`, bật/tắt `pressed` một lần (được bảo vệ bởi `!disabled && !event.repeat && !isImeComposing(event)`).
- **Con trỏ:**
  - `pointerenter`: đặt `hovered = true` chỉ khi `event.pointerType !== "touch"` và `!disabled`.
  - `pointerleave`: xóa `hovered = false` và `activePress = false`.
  - `pointerdown`: đặt `activePress = true` chỉ khi `isPrimaryPointer(event)` và `!disabled`.
  - `pointerup` / `pointercancel`: xóa `activePress = false`.
  - `click`: bật/tắt `pressed` nếu `!event.defaultPrevented && !disabled`.

### 4.5 `ToggleButton` ARIA & `data-*` Attribute Contract

| Thuộc tính | Đích | Giá trị | Điều kiện |
| --- | --- | --- | --- |
| `type` | `ToggleButton` | `"button"` | Luôn luôn |
| `aria-pressed` | `ToggleButton` | `"true" \| "false"` | Luôn luôn |
| `disabled` | `ToggleButton` | `true` / `""` | Khi `disabled === true` (bỏ qua nếu không) |
| `data-slot` | `ToggleButton` | `"toggle"` | Luôn luôn |
| `data-state` | `ToggleButton` | `"on" \| "off"` | Luôn luôn (`"on"` khi `pressed === true`, `"off"` khi `false`) |
| `data-hovered` | `ToggleButton` | `""` | Khi `hovered === true` (bỏ qua nếu không) |
| `data-pressed` | `ToggleButton` | `""` | Khi `activePress === true` (bỏ qua nếu không) |
| `data-focus-visible` | `ToggleButton` | `""` | Khi `focusVisible === true` (bỏ qua nếu không) |
| `data-disabled` | `ToggleButton` | `""` | Khi `disabled === true` (bỏ qua nếu không) |

> **Phân biệt ngữ nghĩa quan trọng:** `data-state="on" | "off"` (và `aria-pressed="true" | "false"`) phản ánh **lựa chọn bền vững**, trong khi `data-pressed=""` phản ánh **trạng thái nhấn con trỏ/phím đang diễn ra tạm thời**. Điều này đảm bảo nhà thiết kế có thể tạo kiểu cho nút đang được chọn ở trạng thái nghỉ độc lập với phản hồi khi đang nhấn.

### 4.6 `ToggleButton` Edge Cases

- `onClick` / `onKeyDown` của người dùng gọi `event.preventDefault()` sẽ hủy chuyển đổi bật/tắt nội bộ.
- Chuyển sang `disabled` giữa chừng lúc đang nhấn (`activePress === true` hoặc `hovered === true`) sẽ xóa ngay lập tức `activePress` và `hovered` trong quá trình đồng bộ prop.
- Giữ phím Space/Enter liên tục (`event.repeat === true`) không làm trạng thái nhấp nháy qua lại.
- Chế độ controlled với prop `pressed` không thay đổi sẽ bỏ qua đột biến nội bộ trong khi vẫn gọi `onPressedChange(!pressed)`.

---

## 5. Component Specification: `ToggleGroup`

### 5.1 Anatomy & DOM Elements

- **`ToggleGroup` (`data-slot="toggle-group"`):** Vùng chứa `<div role="group">` quản lý trạng thái lựa chọn, hướng và roving focus.
- **`ToggleGroupItem` (`data-slot="toggle-group-item"`):** Thẻ gốc `<button type="button">` được đăng ký với `ToggleGroup` sở hữu nó, mang `value: string`.

### 5.2 Selection Model & Pure Value Reducers

Theo `disclosure/packages/core/src/accordion-value.ts`, logic lựa chọn thuần túy nằm trong `packages/core/src/toggle-group/value.ts`:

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

**Quy tắc Chế độ Đơn Bắt buộc (`deselectable: false`):**
- Khi `current === itemValue`, `nextSingleToggleValue` trả về `current`; **không có thay đổi trạng thái và không có callback `onValueChange` nào được gọi** (khớp với `disclosure/packages/react/src/accordion.tsx:118`).
- Nếu `current` bắt đầu là `null` (không cung cấp `defaultValue`), nhấn vào bất kỳ mục khả dụng nào sẽ chọn mục đó; sau đó, nhấn vào mục đang chọn không thể quay lại `null`.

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

`ToggleGroup` ủy quyền roving focus cho `createRovingFocus` từ `@zealakit/ui-engine/keyboard` (`ui-engine/src/keyboard/roving-focus.ts`):

- **Cấu hình truyền cho `createRovingFocus`:**
  - `container`: phần tử `[data-slot="toggle-group"]`
  - `orientation`: `options.orientation ?? "horizontal"`
  - `wrap`: `options.wrap ?? true`
  - `dir`: `options.dir ?? "auto"`
  - `homeEnd`: `true`
  - `items`: trả về các phần tử `<button>` `ToggleGroupItem` đang kết nối được sắp xếp theo thứ tự trực quan DOM (`compareDocumentPosition`, phản ánh `omniselect/packages/core/src/dom-order.ts` và `disclosure/packages/react/src/accordion.tsx:153`)
  - `isDisabled`: `(item) => item.hasAttribute("disabled") || item.getAttribute("aria-disabled") === "true"`

| Phím | Hướng | Hành vi |
| --- | --- | --- |
| `Tab` / `Shift+Tab` | Cả hai | Vào/ra khỏi nhóm thông qua mục duy nhất có `tabindex="0"`. Điểm dừng tab ban đầu ưu tiên mục khả dụng đầu tiên đang được chọn; nếu không thì là mục khả dụng đầu tiên. |
| `ArrowRight` / `ArrowLeft` | `"horizontal"` | Di chuyển tiêu điểm sang mục khả dụng tiếp theo/trước đó (tự động đảo chiều khi `dir` là `"rtl"` hoặc CSS tính toán `direction === "rtl"`). **KHÔNG tự động chọn** (`aria-pressed` chỉ bật/tắt khi nhấp/`Space`/`Enter`). |
| `ArrowDown` / `ArrowUp` | `"vertical"` | Di chuyển tiêu điểm sang mục khả dụng tiếp theo/trước đó, bỏ qua các mục bị vô hiệu hóa. Tuân thủ `wrap`. |
| `Home` / `End` | Cả hai | Nhảy tiêu điểm đến mục khả dụng đầu tiên / cuối cùng. |
| `Space` / `Enter` | Cả hai | Bật/tắt `ToggleGroupItem` đang lấy tiêu điểm (tuân thủ `type`, `deselectable`, và `disabled`). |
| Mọi phím Mũi tên / `Home` / `End` | Nhóm lồng nhau | `ToggleGroup` bỏ qua các sự kiện có target thuộc về một `[data-slot="toggle-group"]` con lồng bên trong (và gọi `stopPropagation()` khi đã xử lý), ngăn nhóm ngoài cướp điều hướng của nhóm trong. |

> **Khi `rovingFocus: false`:** `createRovingFocus` không được gắn; mọi `ToggleGroupItem` khả dụng giữ `tabIndex={0}` theo thứ tự Tab tự nhiên trong khi vẫn duy trì trạng thái lựa chọn nhóm và `data-orientation`.

### 5.6 `ToggleGroup` ARIA & `data-*` Attribute Contract

| Phần tử | Thuộc tính | Giá trị | Điều kiện |
| --- | --- | --- | --- |
| `ToggleGroup` | `role` | `"group"` | Luôn luôn |
| `ToggleGroup` | `data-slot` | `"toggle-group"` | Luôn luôn |
| `ToggleGroup` | `data-orientation` | `"horizontal" \| "vertical"` | Luôn luôn |
| `ToggleGroup` | `data-disabled` | `""` | Khi `disabled === true` ở cấp nhóm |
| `ToggleGroupItem` | `type` | `"button"` | Luôn luôn |
| `ToggleGroupItem` | `aria-pressed` | `"true" \| "false"` | Luôn luôn |
| `ToggleGroupItem` | `disabled` | `true` / `""` | Khi `group.disabled \|\| item.disabled` |
| `ToggleGroupItem` | `tabindex` | `0 \| -1` | Được quản lý bởi `createRovingFocus` khi `rovingFocus !== false` |
| `ToggleGroupItem` | `data-slot` | `"toggle-group-item"` | Luôn luôn |
| `ToggleGroupItem` | `data-state` | `"on" \| "off"` | Luôn luôn |
| `ToggleGroupItem` | `data-orientation` | `"horizontal" \| "vertical"` | Phản ánh nhóm cha |
| `ToggleGroupItem` | `data-disabled` | `""` | Khi `group.disabled \|\| item.disabled` |
| `ToggleGroupItem` | `data-hovered` | `""` | Di chuột bằng con trỏ không phải cảm ứng khi khả dụng |
| `ToggleGroupItem` | `data-pressed` | `""` | Giữ con trỏ/Space đang hoạt động khi khả dụng |
| `ToggleGroupItem` | `data-focus-visible` | `""` | Tiêu điểm theo modality bàn phím |

### 5.7 `ToggleGroup` Edge Cases

1. **Tất cả mục đều bị vô hiệu hóa:** Không có mục nào tiếp cận được qua phím mũi tên; `createRovingFocus` trả về `activeIndex = -1` và đặt `tabindex="-1"` cho tất cả mục một cách gọn gàng mà không ném lỗi.
2. **Mục đang lấy tiêu điểm bị vô hiệu hóa hoặc gỡ bỏ:** Adapter gọi `roving.refresh()` trong effect/DOM observer; nếu mục đang có thể tab hiện tại bị vô hiệu hóa hoặc ngắt kết nối, `createRovingFocus` đôn mục khả dụng tiếp theo lên `tabindex="0"`.
3. **Mục đang được chọn bị vô hiệu hóa động hoặc gỡ bỏ:** Giá trị lựa chọn của nó vẫn được giữ nguyên trong `value` (tránh mất dữ liệu âm thầm trong biểu mẫu/trạng thái controlled) trừ khi được thay đổi bằng mã nguồn.
4. **Trùng lặp `value` trên `ToggleGroupItem`:** Phát ra cảnh báo chẩn đoán `devWarn` trong bản build không phải production; nút DOM đăng ký đầu tiên được ưu tiên cho ánh xạ tiêu điểm.
5. **Thay đổi prop `type` lúc chạy:** Thay đổi `type` (`"single"` ↔ `"multiple"`) sau khi gắn kết sẽ phát ra `devWarn` (khớp với kỷ luật vòng đời của `disclosure/packages/react/src/accordion.tsx`).
6. **Biên không quay vòng (`wrap: false`):** Nhấn `ArrowRight` ở mục khả dụng cuối cùng hoặc `ArrowLeft` ở mục khả dụng đầu tiên sẽ giữ tiêu điểm tại mục biên đó và ngăn cuộn mặc định.
7. **Nhóm chỉ có một mục:** `wrap` và các phím mũi tên giữ tiêu điểm trên mục khả dụng duy nhất đó mà không gây lỗi.

---

## 6. Cross-Framework Adapter API Surface

Mọi adapter đều bọc `@zealakit/toggle` và phơi bày các mẫu component/hook/binding chuẩn mực khớp với `disclosure`, `pattern-input`, và `omniselect`:

| Gói | Các Export Công khai | Gắn kết Trạng thái / Mô hình |
| --- | --- | --- |
| **`@zealakit/toggle`** | `createSwitchController`, `createToggleButtonController`, `createToggleGroupController`, `createSwitchState`, `switchReducer`, `getSwitchProps`, `getSwitchThumbProps`, `getSwitchInputProps`, `createToggleButtonState`, `toggleButtonReducer`, `getToggleButtonProps`, `createToggleGroupState`, `toggleGroupReducer`, `getToggleGroupProps`, `getToggleGroupItemProps`, `isToggleSelected`, `nextSingleToggleValue`, `nextMultipleToggleValue`, `ATTR_*`, `TOGGLE_SLOTS`, `boolAttr`, `toReactProps`, `ToggleOptionsError` | `Store<S>` có thể quan sát + `createControllable<T>` |
| **`@zealakit/toggle-vanilla`** | `createToggle(options?)` (`refresh()`, `destroy()`), `initSwitch(root, options?)`, `initToggleButton(root, options?)`, `initToggleGroup(root, options?)` | Tùy chọn mệnh lệnh (`onCheckedChange`, v.v.) + markup khai báo `[data-toggle-switch]`, `[data-toggle-button]`, `[data-toggle-group]` |
| **`@zealakit/toggle-react`** | `Switch`, `SwitchThumb` (`Switch.Thumb`), `ToggleButton`, `ToggleGroup`, `ToggleGroupItem` (`ToggleGroup.Item`), `useSwitch`, `useToggleButton`, `useToggleGroup` | React props (`checked` / `defaultChecked` / `onCheckedChange`, `pressed` / `defaultPressed` / `onPressedChange`, `value` / `defaultValue` / `onValueChange`) |
| **`@zealakit/toggle-vue`** | `Switch`, `SwitchThumb`, `ToggleButton`, `ToggleGroup`, `ToggleGroupItem`, các khóa ngữ cảnh (`SwitchContextKey`, `ToggleGroupContextKey`) | Vue `v-model` (`modelValue` / `checked` + `update:checked`, `pressed` + `update:pressed`, `value` + `update:value`) + sự kiện `*Change` (khớp với `disclosure/packages/vue/src/accordion.ts`) |
| **`@zealakit/toggle-svelte`** | `Switch`, `SwitchThumb`, `ToggleButton`, `ToggleGroup`, `ToggleGroupItem`, các hàm trợ giúp ngữ cảnh | Svelte 5 runes với props `$bindable()` (`bind:checked`, `bind:pressed`, `bind:value`) + callbacks `on*Change` |

---

## 7. Master `data-*` Styling & Testing Contract

Mọi hằng số dưới đây được định nghĩa một lần trong `packages/core/src/attributes/names.ts` (phản ánh `notice/packages/core/src/attributes/names.ts`):

| Thuộc tính | Giá trị | Phần tử | Mục đích |
| --- | --- | --- | --- |
| `data-slot` | `"switch"`, `"switch-thumb"`, `"switch-input"`, `"toggle"`, `"toggle-group"`, `"toggle-group-item"` | Tất cả phần tử | Hook bộ chọn E2E & tạo kiểu ổn định |
| `data-state` | `"checked" \| "unchecked"` (`Switch`, `SwitchThumb`), `"on" \| "off"` (`ToggleButton`, `ToggleGroupItem`) | Các điều khiển có trạng thái & thumb | Bộ chọn trạng thái trực quan chính |
| `data-orientation` | `"horizontal" \| "vertical"` | `ToggleGroup`, `ToggleGroupItem` | Hook trục bố cục |
| `data-checked` | `""` (có mặt khi `true`, bỏ qua khi `false`) | `Switch`, `SwitchThumb` | Bộ chọn thuộc tính viết tắt |
| `data-disabled` | `""` (có mặt khi `true`) | Tất cả điều khiển & thumb | Tạo kiểu khi vô hiệu hóa |
| `data-readonly` | `""` (có mặt khi `true`) | `Switch`, `SwitchThumb` | Tạo kiểu khi chỉ đọc |
| `data-required` | `""` (có mặt khi `true`) | `Switch`, `SwitchThumb` | Tạo kiểu chỉ báo bắt buộc |
| `data-invalid` | `""` (có mặt khi `true`) | `Switch`, `SwitchThumb` | Tạo kiểu lỗi xác thực |
| `data-hovered` | `""` (có mặt khi di chuột không phải cảm ứng) | `Switch`, `SwitchThumb`, `ToggleButton`, `ToggleGroupItem` | Tạo kiểu di chuột con trỏ |
| `data-pressed` | `""` (có mặt trong lúc giữ con trỏ/Space) | `Switch`, `SwitchThumb`, `ToggleButton`, `ToggleGroupItem` | Phản hồi nhấn tạm thời |
| `data-focus-visible` | `""` (có mặt khi lấy tiêu điểm dưới modality `"keyboard"`) | `Switch`, `ToggleButton`, `ToggleGroupItem` | Vòng tiêu điểm bàn phím qua modality `@zealakit/ui-engine` |

---

## 8. Error Handling & Dev Diagnostics

1. **`ToggleOptionsError`** (lớp con `Error` định kiểu trong `packages/core/src/shared/errors.ts`, phản ánh `pattern-input`):
   - Ném lỗi đồng bộ khi tùy chọn cấu trúc không hợp lệ:
     - `type` của `ToggleGroup` không phải `"single"`, `"multiple"`, hoặc `undefined`.
     - `orientation` của `ToggleGroup` không phải `"horizontal"`, `"vertical"`, hoặc `undefined`.
     - `ToggleGroup` `type: "multiple"` nhận `value` hoặc `defaultValue` không phải mảng.
     - `ToggleGroup` `type: "single"` nhận `value` hoặc `defaultValue` là mảng.
2. **Cảnh báo Dev Không gây lỗi (`devWarn`, được bảo vệ bởi `process.env.NODE_ENV !== "production"`):**
   - Chuyển đổi giữa props controlled và uncontrolled giữa vòng đời (`createControllable`).
   - Trùng lặp `value` được đăng ký giữa các `ToggleGroupItem` anh em.
   - Thay đổi `type` của `ToggleGroup` sau khi gắn kết.
   - Thiếu tên truy cập (accessible name) khi gắn kết DOM (`!el.textContent?.trim() && !el.hasAttribute("aria-label") && !el.hasAttribute("aria-labelledby")`).

---

## 9. Verification & Test Plan

### 9.1 Layered Automated Test Suites

| Tầng | Trình chạy & Môi trường | Phạm vi |
| --- | --- | --- |
| **Kiểm thử Đơn vị Core Thuần** | `node --test packages/core/tests/*.test.ts` (không có DOM) + `tsc -p packages/core/tsconfig.pure.json --noEmit` | Máy trạng thái, `switchReducer`, `toggleButtonReducer`, `toggleGroupReducer`, `nextSingleToggleValue`, `nextMultipleToggleValue`, prop getters, `ToggleOptionsError`. |
| **Kiểm thử Gắn kết DOM Core** | `node --import ./tests/setup.ts --test packages/core/tests/dom/*.test.ts` (`happy-dom`) | `attach-switch`, `attach-toggle-button`, `attach-toggle-group` (tích hợp `createRovingFocus`, mũi tên RTL, bỏ qua mục vô hiệu hóa, submit/reset/xác thực `<form>`, modality `data-focus-visible`, bảo vệ bộ gõ IME). |
| **Kiểm thử Tương đồng Adapter** | `node --import ./tests/setup.ts --test packages/{vanilla,react,vue,svelte}/tests/*.test.ts` trên `dist/` đã build | Testing Library React, `@vue/test-utils`, kiểm thử mount/bind Svelte 5, Vanilla `createToggle` `refresh()`/`destroy()`. |
| **Ma trận Tuân thủ Dùng chung (`tests/step-1b/`)** | `node --test tests/step-1b/*.test.ts` | `apg-matrix.json` (100% được bao phủ trên 4 adapter), `hydration-matrix.json` (SSR HTML -> client hydrate không lệch), `nesting-matrix.json` (`ToggleGroup` lồng nhau, `Switch` bên trong `<form>`). |
| **Kiểm tra Khả năng truy cập** | `axe-core` trong kiểm thử adapter + Playwright E2E | 0 vi phạm trên mọi trạng thái (`checked`/`unchecked`, `on`/`off`, `disabled`, `readOnly`, `required`/`invalid`, `horizontal`/`vertical`). |
| **Ma trận Công nghệ Hỗ trợ Thủ công** | VoiceOver (macOS Safari) + NVDA (Windows Firefox/Chrome) | Xác minh thông báo `role="switch"` ("on"/"off"), `aria-readonly`, `aria-pressed`, và di chuyển tiêu điểm bằng mũi tên của `ToggleGroup` không gây chọn nhầm. |

### 9.2 Repository Gate Commands (`pnpm check`)

Phản ánh `disclosure/package.json` và `ui-engine/package.json`:

1. `pnpm build` (`tsc` cho core/vanilla/react/vue; `svelte-package` cho svelte)
2. `pnpm typecheck` (`tsconfig.json`, `tests/tsconfig.json`, `packages/core/tsconfig.pure.json`, `svelte-check`)
3. `pnpm test` + `pnpm test:step-1b`
4. `pnpm lint` (`oxlint`) + `pnpm format:check` (`oxfmt --check`)
5. `pnpm check:engine-usage` (`G1`: `@zealakit/ui-engine` chỉ làm peer, không tạo trùng live region hoặc bộ đăng ký toàn cục)
6. `pnpm check:dom-private` (`G4`: `packages/core/src/dom` vắng mặt trong `exports` và `files`)
7. `pnpm check:html-sinks` (`NS3`), `pnpm check:internal-leak`, `pnpm check:file-names` (`X30`), `pnpm check:isolation` (`X36`), `pnpm check:size-regression` (`X31`)
8. `pnpm readme:check` & `pnpm release:check`

---

## 10. Grounded Sibling Reference Index & Open Design Decisions

| Chủ đề | Tham chiếu Hệ sinh thái Đối chiếu |
| --- | --- |
| Monorepo 5 gói, `oxlint`/`oxfmt`, `tsconfig.base.json`, các cổng `pnpm check` | `disclosure/package.json`, `disclosure/tsconfig.base.json`, `disclosure/.oxlintrc.json`, `disclosure/scripts/*` |
| Hợp đồng peer `@zealakit/ui-engine` (`^1.0.0-beta.3`, chỉ các entry công khai) | `ui-engine/package.json`, `ui-engine/specs/ui-engine-spec.md`, `disclosure/scripts/check-engine-usage.mjs` |
| Roving focus, bảo vệ IME, con trỏ chính, modality, announcer, IDs | `ui-engine/src/keyboard/roving-focus.ts`, `ui-engine/src/keyboard/composition-guard.ts`, `ui-engine/src/pointer/is-primary-pointer.ts`, `ui-engine/src/internal/focus/modality.ts`, `ui-engine/src/announcer/announce.ts`, `ui-engine/src/id/index.ts` |
| Core thuần + `tsconfig.pure.json` + `contract.ts` + `prop-getters.ts` | `pattern-input/packages/core/tsconfig.pure.json`, `pattern-input/packages/core/src/contract.ts`, `pattern-input/packages/core/src/otp/prop-getters.ts` |
| `Store<S>`, `createControllable<T>`, `compareDomOrder`, `visuallyHiddenStyle`, reset/xác thực `<form>` ẩn | `omniselect/packages/core/src/store/store.ts`, `omniselect/packages/core/src/store/controllable.ts`, `omniselect/packages/core/src/dom-order.ts`, `omniselect/packages/core/src/form.ts`, `omniselect/packages/react/src/select/root.tsx` |
| `data-slot`, `boolAttr` (`"" \| undefined`), nguồn đơn `attributes/names.ts` | `disclosure/packages/react/src/accordion.tsx`, `notice/packages/core/src/attributes/names.ts` |
| Hàm giảm giá trị đơn/nhiều thuần túy | `disclosure/packages/core/src/accordion-value.ts` |
| Quy ước adapter (React compound, Vue chỉ TS `defineComponent` + `h()`, Svelte 5 runes, Vanilla `create*`) | `disclosure/packages/react/src/accordion.tsx`, `disclosure/packages/vue/src/accordion.ts`, `disclosure/packages/svelte/src/accordion.svelte`, `disclosure/packages/vanilla/src/create-disclosure.ts` |

### Open Design Decisions to Confirm Before Implementation

1. **Xuất bản Gói Lõi so với Nhúng Nội bộ:** Đặc tả này giữ `@zealakit/toggle` được xuất bản (`"private": false`) và tham chiếu qua `peerDependencies: { "@zealakit/toggle": "workspace:^" }`, khớp với `pattern-input`, `notice`, `overlay`, và `disclosure/packages/core/package.json`. Nếu nhóm ưu tiên nhúng riêng tư vào `dist/vendor/core` (như mô tả trong `disclosure/.agents/AGENTS.md`), hãy cập nhật `packages/core/package.json` `"private": true` và thêm `scripts/vendor-core.mjs` trước Giai đoạn 3.
2. **Tên Prop Bỏ chọn Chế độ Đơn:** `deselectable?: boolean` (mặc định `true`) được chỉ định tại đây cho `ToggleGroup` (tự nhiên hơn cho các nút so với `collapsible` của `Accordion`). Xác nhận xem `deselectable` hay `allowEmpty` được ưu tiên trên tài liệu Zealakit.
3. **Tham gia Biểu mẫu của `ToggleGroup`:** Dời sang v1.1 để giữ lõi v1 gọn nhẹ (`size-baseline.json`); nếu bắt buộc cho v1, bổ sung các prop `name`/`form` phản ánh việc kết xuất `<input>` ẩn của `omniselect`.
