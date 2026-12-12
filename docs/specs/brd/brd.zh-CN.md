# Business Requirements Document (BRD) — `@zealakit/toggle`

## 1. Document Metadata & Release Context

| 字段 | 值 |
| --- | --- |
| **产品** | Zealakit Toggle (`github.com/zealakit/toggle`) |
| **仓库拓扑** | 5 包 pnpm monorepo (`packages/core`, `packages/vanilla`, `packages/react`, `packages/vue`, `packages/svelte`) |
| **核心包** | `@zealakit/toggle` (`packages/core`, `"private": false`, 无框架内核与 prop getters) |
| **适配器包** | `@zealakit/toggle-vanilla`, `@zealakit/toggle-react`, `@zealakit/toggle-vue`, `@zealakit/toggle-svelte` |
| **必需的 Engine Peer** | `@zealakit/ui-engine` (`^1.0.0-beta.3`, 仅限公共入口点；零 `/internal` 导入) |
| **运行时与工具链基线** | Node `>=20`, `pnpm@12.18.0`, 仅 ESM (`"type": "module"`), TypeScript `^6.0.3`, `"sideEffects": false` (Svelte: `["**/*.svelte"]`), MIT 许可证 |
| **Lint / Format / Test 基线** | `oxlint`, `oxfmt`, `node --test` + `happy-dom` (针对构建后的 `dist/`), `axe-core` |
| **文档状态** | 草案 v1.0 — 架构与需求基线 |

---

## 2. Executive Summary & Problem Statement

### 2.1 Executive Summary

**Zealakit Toggle** (`toggle`) 是 Zealakit 生态系统中专注于**即时状态切换**与**激活选择保持**的无头（headless）UI 控件模块。它提供三个内聚的原语——**Switch**、**Toggle Button** 与 **Toggle Group**——构建在共享的无框架核心（`@zealakit/toggle`）之上，并通过面向 Vanilla JS/HTML、React、Vue 3 和 Svelte 5 的地道适配器向外暴露。

与 Zealakit 生态系统中的每一个兄弟包（`disclosure`、`notice`、`overlay`、`omniselect`、`pattern-input`、`treeview`）保持一致，`toggle` 将行为状态机、键盘导航与 WAI-ARIA 语义从视觉呈现中分离，并严格以 `peerDependency` 的形式消费 `@zealakit/ui-engine`。

### 2.2 Problem Statement

应用团队与设计系统维护者在从头实现开关和切换按钮组，或借助原生表单输入控件实现时，屡次遇到隐蔽的正确性、无障碍性与可维护性缺陷：

1. **原生 Checkbox 用于 Switch 的局限性：**
   - 标准的 `<input type="checkbox">` 元素在没有显式 ARIA 角色时，无法在辅助技术之间一致地传达 `role="switch"` 语义，也不遵守 HTML `readonly` 属性（原生复选框会忽略 `readonly`，点击时仍会切换）。
   - 跨浏览器为原生复选框编写样式需要脆弱的 `appearance: none` CSS 技巧或隐藏伪元素，这会破坏焦点环、触控点击目标以及屏幕阅读器树中的可见性。
2. **持久选择与瞬态交互状态的混淆：**
   - 临时拼凑的 `<button>` 切换控件经常将**持久激活态**（`aria-pressed="true"`）与**瞬态指针/键盘按压态**（`:active` / `data-pressed`）或**悬停态**（`data-hovered`）混为一谈，导致触控设备上出现粘滞的悬停样式、屏幕阅读器播报不匹配，以及当 `Space` 或 `Enter` 同时触发 `keydown` 与原生 `click` 或在长按期间重复触发时产生意外的双重切换。
3. **按钮组中碎片化的键盘与选择规则：**
   - 分组工具栏操作与分段切换器经常重复实现 roving `tabindex`、RTL 方向键反转、`Home`/`End` 跳转、禁用项跳过以及单选与多选规则——导致各组件行为不一致，并在页面级重复注册焦点/交互模式监听器。
4. **跨框架漂移：**
   - 在没有单一框架无关内核的情况下分别维护 React、Vue、Svelte 与静态 HTML 实现，会导致边界情况产生分歧（受控与非受控转换、表单重置行为、IME 输入法组合保护）。

---

## 3. Ecosystem Alignment & Value Proposition

### 3.1 Alignment with `@zealakit/ui-engine` and Sibling Repositories

`toggle` 仓库从第一天起即按照 [`ui-engine/specs/brd.md`](../../../../ui-engine/docs/specs/brd/brd.zh-CN.md)、[`ui-engine/specs/ui-engine-spec.md`](../../../../ui-engine/docs/specs/ui-engine-spec/ui-engine-spec.zh-CN.md) 以及兄弟组件 monorepo（`disclosure`、`notice`、`overlay`、`omniselect`、`pattern-input`、`treeview`）确立的架构规则进行设计：

- **严格的 Layer-0 Peer 契约（`NS1`、`X23`）：** `toggle` 中每一个发布的包都在 `peerDependencies`（以及用于本地构建/测试的 `devDependencies`）中声明 `@zealakit/ui-engine`（`^1.0.0-beta.3`），并保持 `"dependencies": {}`。由于 `toggle` 仅使用 `@zealakit/ui-engine` 的公共入口点（`.`、`./keyboard`、`./pointer`），从不导入 `@zealakit/ui-engine/internal`，因此避免了精确的 beta 版本锁定（`X23`），并能干净地共享页面全局 ID、交互模式追踪以及实时区域播报。
- **组件隔离（`X36`）：** `toggle` 从不导入、打包或引用任何兄弟 `@zealakit/*` UI 组件包（`disclosure`、`overlay`、`omniselect`、`notice`、`pattern-input`、`chrono`、`datagrid`、`treeview`、`quill`）。
- **五包布局与私有 DOM 边界（`NQ6`）：** 遵循标准的 `packages/{core,vanilla,react,vue,svelte}` 工作区布局。纯状态机、值模型和 prop getters 位于 `@zealakit/toggle`（`packages/core`），而命令式 DOM 挂载辅助函数则私有保留在 `packages/core/src/dom/` 下（绝不暴露在 `exports` 或 `files` 中，由 `check:dom-private` 验证）。
- **命名与代码卫生（`X30`、`NS3`）：** 所有源文件与目录均使用 `kebab-case`（`.svelte` 组件文件名按 `X30` 豁免）；TypeScript 使用 `type` 别名（不使用 `interface`）、`import type`、显式 `.js` ESM 说明符，且零 HTML/CSS 注入汇点（`NS3`）。

### 3.2 Value Proposition Across the Ecosystem

1. **可预测的工程体验：** 在 `disclosure`、`pattern-input`、`omniselect` 与 `toggle` 之间切换的开发者和 AI 编程代理会遇到相同的目录布局、`createControllable` / `createStore` 约定、`data-slot` / `data-state` 属性契约以及自动化的 `pnpm check` 验证门禁。
2. **视觉自由（100% 无头）：** `toggle` 不附带任何视觉 CSS、颜色、图标或布局规则。使用方可以采用任意 CSS 方案（Tailwind、CSS Modules、针对 `[data-slot]` 与 `[data-state]` 的原生 CSS 选择器或 CSS 变量）以及任意过渡/动画库来为组件设置样式。
3. **默认无障碍：** 每个控件开箱即编码了 WAI-ARIA Authoring Practices Guide (APG) 语义、键盘交互模型、感知交互模式的 `data-focus-visible`、IME 组合输入安全以及标准的 HTML 表单验证/重置支持。

---

## 4. Target Users & Primary Use Cases

### 4.1 Target Personas

| 角色 | 需求与目标 |
| --- | --- |
| **设计系统架构师** | 一个零依赖、框架无关的核心，具备确定性的状态转换和严格的 `data-*` 样式契约，能够支持 React、Vue、Svelte 和静态 HTML 封装而不发生行为漂移。 |
| **产品前端工程师** | 开箱即用的无障碍 Switch、Toggle Button 与 Toggle Group 原语，具备 TypeScript 类型推导、顺滑的受控/非受控人体工学设计以及可靠的 HTML `<form>` 集成。 |
| **AI 编程代理** | 明确无歧义的 prop 契约、显式错误码、确定性状态机以及自动化合规门禁（`check:engine-usage`、`check:dom-private`、`check:isolation`、`check:file-names`）。 |

### 4.2 Primary Use Cases

1. **设置、模式与可见性开关（`Switch`）：**
   - 即时二元设置（例如深色模式、开启通知、显示网格线、自动保存），切换后立即生效，无需“保存”按钮。
   - 保持键盘可聚焦以便检查但阻止状态变更的只读权限/策略预览（`readOnly`）。
   - 标准 HTML `<form>` 元素内的同意或必填布尔标志，支持 `FormData` 提交、原生约束验证（`required`）和 `form.reset()`。
2. **工具栏操作与持久状态按钮（`ToggleButton`）：**
   - 富文本 / 画布格式化操作（加粗、斜体、固定、静音、书签、实时预览），按钮在视觉和语义上保持激活状态（`aria-pressed="true"`），直到再次按下。
   - 针对悬停、主动按压、聚焦（`data-focus-visible`）和禁用状态的差异化微交互样式。
3. **视图切换器、筛选器与格式化分组（`ToggleGroup`）：**
   - **单选（强制保留激活项）：** 视图切换器（列表 / 网格 / 看板）或对齐控件（左对齐 / 居中 / 右对齐），其中必须始终有一项保持激活（`deselectable: false`）。
   - **单选（可选取消选中）：** 排序或单维度快捷筛选，点击当前激活项会将选择清除为 `null`（`deselectable: true`）。
   - **多选：** 格式化工具栏（加粗 + 斜体 + 下划线）或多标签筛选栏，允许零个、一个或多个项目同时保持激活。

---

## 5. Scope & Core Functional Requirements

### 5.1 Switch (`Switch`, `SwitchThumb`)

| ID | 需求 | 优先级 |
| --- | --- | --- |
| `BR-SW-01` | 同时支持**受控**（`checked` + `onCheckedChange`）和**非受控**（`defaultChecked`，默认为 `false`）状态模式，若组件在生命周期中途切换模式则在开发模式下发出警告。 | P0 |
| `BR-SW-02` | 在原生 `<button type="button">` 元素上暴露 `role="switch"` 与 `aria-checked="true" \| "false"`（按 `Enter` 或 `Space` 时绝不提交外层 `<form>`）。 | P0 |
| `BR-SW-03` | 支持 `disabled`（不可交互、从 Tab 顺序中移除、从 `FormData` 中排除、设置 `disabled` 和 `data-disabled`）和 `readOnly`（在 Tab 顺序中保持键盘可聚焦、设置 `aria-readonly="true"` 和 `data-readonly`、忽略用户切换操作，并且**仍然参与 `FormData`**）。 | P0 |
| `BR-SW-04` | 支持 `required` 与 `invalid` 状态（`aria-required`、`aria-invalid`、`data-required`、`data-invalid`），当用户切换至有效状态时清除内部验证错误，同时保留外部受控的 `invalid` props。 | P0 |
| `BR-SW-05` | 支持完整键盘交互：`Tab` / `Shift+Tab` 焦点遍历、`Space` 和 `Enter` 切换（每次按压触发一次；忽略 `event.repeat` 和 IME 组合输入），以及 `<label>` 关联点击。 | P0 |
| `BR-SW-06` | 当提供 `name`、`required` 或 `form` 时，通过视觉隐藏的原生 `<input type="checkbox">` 提供完整的 HTML `<form>` 集成，并与 `checked`、`value`（默认 `"on"`）、`disabled`、`required` 及 `form` 同步，同时支持在祖先 `form.reset()` 时自动恢复至 `defaultChecked`。 | P0 |
| `BR-SW-07` | 支持通过 `@zealakit/ui-engine` `announce()` 在切换时进行可选的礼貌型屏幕阅读器状态播报，且不创建每个组件独有的 live region。 | P1 |
| `BR-SW-08` | 在各适配器间一致地暴露瞬态交互属性（`data-hovered`、`data-pressed`、`data-focus-visible`）和持久状态属性（`data-state="checked" \| "unchecked"`、`data-checked` 或文档化的等效契约）。 | P0 |

### 5.2 Toggle Button (`ToggleButton`)

| ID | 需求 | 优先级 |
| --- | --- | --- |
| `BR-TB-01` | 同时支持**受控**（`pressed` + `onPressedChange`）和**非受控**（`defaultPressed`，默认为 `false`）二元激活状态。 | P0 |
| `BR-TB-02` | 渲染带有 `aria-pressed="true" \| "false"` 和 `data-state="on" \| "off"` 的原生 `<button type="button">`，保持激活状态直到再次点击/激活或通过编程方式更改。 | P0 |
| `BR-TB-03` | 清晰分离持久选择（`data-state="on" \| "off"`）与瞬态交互状态：`data-hovered`（仅限非触控指针，在 `pointerleave`/`disabled` 时清除）、`data-pressed`（仅限主动按住指针/按键时，在释放/取消/失焦时清除）、`data-focus-visible`（通过 `@zealakit/ui-engine` 的键盘交互模式）以及 `data-disabled`。 | P0 |
| `BR-TB-04` | 支持 `disabled` 状态（`disabled`、`data-disabled`），阻止指针与键盘激活，并在变为禁用时立即重置瞬态悬停/按压标志。 | P0 |
| `BR-TB-05` | 支持可预测的键盘激活（`Tab` 聚焦、`Space` 和 `Enter` 每次按压切换一次、IME 组合输入保护、尊重 `event.defaultPrevented`）。 | P0 |
| `BR-TB-06` | 支持通过 `@zealakit/ui-engine` `announce()` 的可选屏幕阅读器播报回调/选项。 | P1 |

### 5.3 Toggle Group (`ToggleGroup`, `ToggleGroupItem`)

| ID | 需求 | 优先级 |
| --- | --- | --- |
| `BR-TG-01` | 为分组的 `ToggleGroupItem` 按钮提供共享选择模型，包含两种可区分的模式：`type="single"`（`string \| null`）和 `type="multiple"`（`string[]`）。 | P0 |
| `BR-TG-02` | 在 `single` 模式下，同时支持**可选取消选中**（`deselectable: true`，默认——按压已激活项将值设为 `null`）和**强制激活选择**（`deselectable: false`——按压已激活项保持其选中状态；按压另一项则将选择切换过去）。 | P0 |
| `BR-TG-03` | 在 `multiple` 模式下，按压未激活项会追加其值；按压已激活项会移除其值，同时保留其余选中值的相对顺序。 | P0 |
| `BR-TG-04` | 支持 `orientation="horizontal"`（默认）和 `orientation="vertical"`，在组和项目上暴露 `data-orientation`，并相应绑定方向键（水平方向使用 `ArrowLeft`/`ArrowRight` 并支持 RTL `dir`，垂直方向使用 `ArrowUp`/`ArrowDown`）。 | P0 |
| `BR-TG-05` | 实现由 `@zealakit/ui-engine/keyboard`（`createRovingFocus`）支持的 roving `tabindex` 键盘导航，确保：整个组只有一个 `Tab` 停靠点、方向键移动焦点（不改变选中状态）、跳过禁用项、`Home`/`End` 跳至首个/末个可用项，以及可通过 `wrap` 配置两端循环（默认 `true`）。 | P0 |
| `BR-TG-06` | 同时支持组级 `disabled`（禁用所有项并阻止组变更）和项级 `disabled`（阻止该项并将其排除出 roving 导航）。 | P0 |
| `BR-TG-07` | 在 `ToggleGroup` 上暴露 `role="group"`，并在 `ToggleGroupItem` 上暴露项语义（`aria-pressed` + `data-state="on" \| "off"`，或如 `spec.md` 中指定的显式 APG 对齐）。 | P0 |
| `BR-TG-08` | 即使在项目挂载、卸载、重排或动态切换 `disabled` 状态时，仍保持用于导航的 DOM 视觉顺序。 | P0 |

### 5.4 Headless Architecture & Cross-Framework Parity

| ID | 需求 | 优先级 |
| --- | --- | --- |
| `BR-ARC-01` | `@zealakit/toggle`（`packages/core`）包含所有状态机、值归约器、选项验证器和 prop getters，零框架导入且具备无 DOM 核心入口（通过 `tsconfig.pure.json` 检查）。 | P0 |
| `BR-ARC-02` | 每个框架适配器（`vanilla`、`react`、`vue`、`svelte`）均暴露由 `@zealakit/toggle` 支撑的地道原语（hooks/组件/composables/runes/声明式 DOM 绑定器）。 | P0 |
| `BR-ARC-03` | 每个适配器都实现完全一致的 `data-*` 属性契约、ARIA 属性、键盘导航和边界情况行为，并由共享矩阵（`tests/step-1b/`）验证。 | P0 |
| `BR-ARC-04` | 不附带任何视觉 CSS 文件、主题令牌或图标资源。仅允许将结构性的 `visuallyHiddenStyle` 对象用于隐藏的 `<input type="checkbox">` 表单代理。 | P0 |

---

## 6. Non-Functional Requirements

| 类别 | 基准 / 约束 |
| --- | --- |
| **无障碍性** | 符合 WAI-ARIA 1.2 与 WAI-ARIA APG Switch、Button (toggle) 及 Toolbar/Group 模式；在所有组件与状态的自动化 `axe-core` 测试中实现 **0 违规**。 |
| **SSR 与 Hydration** | 在模块求值或组件初始渲染期间零访问 `window`、`document`、`navigator` 或 `matchMedia`；确定性的 SSR HTML 标记，在 React 18/19、Vue 3、Svelte 5 和 Next.js 中零 hydration 不匹配警告。 |
| **包体积** | 遵守 `size-baseline.json` 回归检查（`X31`）：目标为 `@zealakit/toggle` gzip 后 `<= 3.5 KB`，每个适配器入口 gzip 后 `<= 4.0 KB`。 |
| **运行时依赖** | 所有 5 个包均为 `dependencies: {}`；`@zealakit/ui-engine`（`^1.0.0-beta.3`）和框架运行时严格声明在 `peerDependencies` 中。 |
| **安全与静态检查** | 通过 `check:html-sinks`（零 `innerHTML`、`dangerouslySetInnerHTML`、`v-html`、`{@html`、`setAttribute("style")`、`eval`）、`check:engine-usage`、`check:dom-private`、`check:isolation`、`check:file-names`。 |
| **浏览器与运行时支持** | SSR/测试支持 Node `>=20`；DOM/指针/键盘行为支持常青版 Chromium、Firefox 与 Safari（桌面端与移动端触控）。 |

---

## 7. In-Scope vs. Out-of-Scope Boundaries

| 领域 | 范围内 (v1) | 范围外 (v1 / 非目标) |
| --- | --- | --- |
| **组件** | `Switch` (+ `SwitchThumb`)、`ToggleButton`、`ToggleGroup` (+ `ToggleGroupItem`)。 | 经典 `Checkbox`（含 `indeterminate` 三态）、`RadioGroup`（`role="radiogroup"` 且方向键自动选中）、`Tabs`、`SegmentedControl` 动画指示器/滑块 CSS。 |
| **样式与 UI** | 无样式语义化 DOM 原语、`data-slot` / `data-state` / 布尔 `data-*` 属性。 | 内置主题、CSS 文件、Tailwind 预设、SVG 图标或过渡样式表。 |
| **表单支持** | `Switch` 原生 `<form>` 提交（`FormData`）、`required` 验证、`readOnly` 与 `form.reset()`。 | 第一方表单库适配器封装（React Hook Form、Zod、VeeValidate）；`ToggleGroup` 隐藏 `<input>` 表单参与（如有需求延后至 v1.1）。 |
| **导航与布局** | 通过 `@zealakit/ui-engine/keyboard` 实现 `ToggleGroup` 的一维 `horizontal` / `vertical` roving focus、RTL `dir`、`wrap`、禁用项跳过。 | 二维网格/矩阵方向键导航、虚拟化 `ToggleGroup` 集合（`count` + `getItemAt` 索引模式）、拖拽重排切换项。 |
| **框架** | Core (`@zealakit/toggle`)、Vanilla、React (18/19)、Vue (3.5+)、Svelte (5.20+)。 | Angular、SolidJS、Qwik 或 Web Components 适配器。 |

---

## 8. Release Strategy & Phasing

| 阶段 | 交付物 | 退出门禁 |
| --- | --- | --- |
| **阶段 1：核心与 Vanilla 基础** | 搭建 5 包 monorepo；实现 `@zealakit/toggle`（`switch`、`toggle-button`、`toggle-group`、`attributes`、`store`、`contract`、私有 `dom/`）和 `@zealakit/toggle-vanilla`；建立仓库合规检查脚本（`check:*`）。 | `pnpm build`、`pnpm typecheck`、`tsconfig.pure.json`、core + vanilla 单元/DOM 测试以及所有 `check:*` 脚本均通过。 |
| **阶段 2：框架适配器与一致性** | 实现 `@zealakit/toggle-react`、`@zealakit/toggle-vue`（TS `defineComponent` + `h()`）和 `@zealakit/toggle-svelte`（Svelte 5 runes）；编写共享的 `tests/step-1b/` APG、hydration 和嵌套矩阵以及 `axe-core` 测试套件。 | APG 矩阵 100% 行标记为 `covered`，0 `axe-core` 违规，所有 4 个适配器的 hydration 与嵌套测试均通过。 |
| **阶段 3：示例、文档与 Beta 发布** | 添加可运行的 `examples/{react,vue,svelte,vanilla,nextjs}`；编写根目录及各包的 EN/VI/CN README 与面向使用者的 `skills/`；记录 `size-baseline.json`；执行打包/发布预演。 | `pnpm check`、`pnpm readme:check`、`pnpm release:check` 与示例构建均通过；向 npm 发布 `v1.0.0-beta.1`。 |

---

## 9. Success Criteria & Acceptance Benchmarks

1. **完整合规门禁通过（`pnpm check`）：** 构建、TypeScript 类型检查（`tsconfig.json`、`tests/tsconfig.json`、`tsconfig.pure.json`）、所有 5 个包的单元与 DOM 测试、`oxlint`、`oxfmt --check`、`check:engine-usage`、`check:dom-private`、`check:html-sinks`、`check:internal-leak`、`check:file-names`、`check:isolation` 与 `check:size-regression` 均以状态码 `0` 退出。
2. **文档与打包门禁通过（`pnpm readme:check` & `pnpm release:check`）：** 验证 EN/VI/CN README 一致性；通过 `pnpm pack:packages` 干净打包 tarball，零 `src/dom/` 路径泄漏（`NQ6`）且零 workspace 协议泄漏（`NS2`）。
3. **行为与无障碍一致性：**
   - `tests/step-1b/apg-matrix.json` 中 100% 的行状态为 `"covered"`，并在 Vanilla、React、Vue 和 Svelte 中有对应测试。
   - 100% 的 `Switch` 表单提交、`required` 约束验证、`readOnly` 保留和 `form.reset()` 场景在 `happy-dom` 与浏览器 E2E 中通过。
   - 在每个默认、激活、禁用、只读、无效与分组状态下均为零 `axe-core` 无障碍违规。
4. **零依赖与隔离证明：** 所有 5 个发布的清单文件均声明 `"dependencies": {}` 并通过 `check:isolation`（`X36`）。

---

## 10. Assumptions, Open Questions & Grounded Ecosystem References

### 10.1 Inspected Ecosystem References

- [`ui-engine/package.json`](../../../../ui-engine/package.json), [`ui-engine/src/index.ts`](../../../../ui-engine/src/index.ts), [`ui-engine/src/keyboard/roving-focus.ts`](../../../../ui-engine/src/keyboard/roving-focus.ts), [`ui-engine/src/announcer/announce.ts`](../../../../ui-engine/src/announcer/announce.ts), [`ui-engine/src/pointer/is-primary-pointer.ts`](../../../../ui-engine/src/pointer/is-primary-pointer.ts), [`ui-engine/specs/brd.md`](../../../../ui-engine/docs/specs/brd/brd.zh-CN.md), [`ui-engine/specs/ui-engine-spec.md`](../../../../ui-engine/docs/specs/ui-engine-spec/ui-engine-spec.zh-CN.md)
- [`disclosure/package.json`](../../../../disclosure/package.json), [`disclosure/.agents/AGENTS.md`](../../../../disclosure/.agents/AGENTS.md), [`disclosure/packages/core/package.json`](../../../../disclosure/packages/core/package.json), [`disclosure/packages/core/src/accordion-value.ts`](../../../../disclosure/packages/core/src/accordion-value.ts), [`disclosure/packages/react/src/accordion.tsx`](../../../../disclosure/packages/react/src/accordion.tsx), [`disclosure/packages/vue/src/accordion.ts`](../../../../disclosure/packages/vue/src/accordion.ts), [`disclosure/packages/svelte/src/accordion.svelte`](../../../../disclosure/packages/svelte/src/accordion.svelte), [`disclosure/packages/vanilla/src/create-disclosure.ts`](../../../../disclosure/packages/vanilla/src/create-disclosure.ts), [`disclosure/scripts/check-engine-usage.mjs`](../../../../disclosure/scripts/check-engine-usage.mjs), [`disclosure/scripts/check-dom-private.mjs`](../../../../disclosure/scripts/check-dom-private.mjs), [`disclosure/scripts/check-file-names.mjs`](../../../../disclosure/scripts/check-file-names.mjs), [`disclosure/scripts/check-isolation.mjs`](../../../../disclosure/scripts/check-isolation.mjs), [`disclosure/size-baseline.json`](../../../../disclosure/size-baseline.json)
- [`notice/packages/core/package.json`](../../../../notice/packages/core/package.json), [`notice/packages/core/src/attributes/names.ts`](../../../../notice/packages/core/src/attributes/names.ts)
- [`omniselect/packages/core/src/store/controllable.ts`](../../../../omniselect/packages/core/src/store/controllable.ts), [`omniselect/packages/core/src/store/store.ts`](../../../../omniselect/packages/core/src/store/store.ts), [`omniselect/packages/core/src/form.ts`](../../../../omniselect/packages/core/src/form.ts), [`omniselect/packages/react/src/select/root.tsx`](../../../../omniselect/packages/react/src/select/root.tsx)
- [`pattern-input/packages/core/package.json`](../../../../pattern-input/packages/core/package.json), [`pattern-input/packages/core/src/contract.ts`](../../../../pattern-input/packages/core/src/contract.ts), [`pattern-input/packages/core/src/otp/prop-getters.ts`](../../../../pattern-input/packages/core/src/otp/prop-getters.ts), [`pattern-input/packages/core/tsconfig.pure.json`](../../../../pattern-input/packages/core/tsconfig.pure.json)

### 10.2 Open Questions & Explicit Assumptions

1. **核心包发布模式（公开发布的 Peer 与内嵌私有核心）：**
   - *观察到的差异：* `disclosure/packages/core/package.json`、`notice/packages/core/package.json`、`overlay/packages/core/package.json` 和 `pattern-input/packages/core/package.json` 均为 `"private": false` 并声明在适配器的 `peerDependencies` 中（`"workspace:^"`），而 `disclosure/.agents/AGENTS.md`（以及 `datagrid/docs/brd.md`）提及将私有核心内嵌打包至 `dist/vendor/core`。
   - *本 BRD 中的假设：* `@zealakit/toggle` 为 `"private": false` 并列于适配器 `peerDependencies` 中（与 `pattern-input`、`notice`、`overlay` 和 `disclosure` 的实际 `package.json` 清单一致）。请在阶段 3 打包前确认 `scripts/pack-packages.mjs` 是保持核心包公开发布还是内嵌打包。
2. **属性命名（`data-slot` 与 `data-part`、布尔属性值）：**
   - *观察到的差异：* `disclosure` 和 `treeview` 对布尔属性使用 `data-slot="..."` 和 `""`（空字符串）（`data-disabled=""`），而 `omniselect` 和 `notice` 使用 `data-part` / `data-notice-part`，`treeview` 在 `data-focus-visible` 上使用 `"true"`。
   - *本 BRD 中的假设：* 统一标准为 `data-slot`（`switch`、`switch-thumb`、`toggle`、`toggle-group`、`toggle-group-item`）与空字符串 `""`（`boolAttr(v) => v ? "" : undefined`），与 `disclosure` 及 `notice/packages/core/src/attributes/names.ts` 保持一致。
3. **ToggleGroup 单选模式取消选中选项名称：**
   - *观察到的歧义：* `disclosure` 将单选模式可折叠关闭标志命名为 `collapsible?: boolean`（特定于手风琴组件）。对于 `ToggleGroup`，`deselectable?: boolean`（或 `allowEmpty?: boolean`）对于非手风琴按钮更清晰。`spec.md` 采用 `deselectable?: boolean`（默认 `true`）；请在 v1.0 前确认最终 prop 名称。
4. **ToggleGroup 表单参与：**
   - *假设：* `Switch` 在 v1 中包含完整的隐藏输入框 `<form>` 提交、验证和重置。`ToggleGroup` 表单提交（在提供 `name` 时通过隐藏 `<input>`）延后至 v1.1，除非被优先排入阶段 2。
