# Business Requirements Document (BRD) — `@zealakit/toggle`

## 1. Document Metadata & Release Context

| Field | Value |
| --- | --- |
| **Product** | Zealakit Toggle (`github.com/zealakit/toggle`) |
| **Repository Topology** | 5パッケージ構成の pnpm モノレポ（`packages/core`、`packages/vanilla`、`packages/react`、`packages/vue`、`packages/svelte`） |
| **Core Package** | `@zealakit/toggle`（`packages/core`、`"private": false`、フレームワーク非依存のカーネルおよびプロップゲッター） |
| **Adapter Packages** | `@zealakit/toggle-vanilla`, `@zealakit/toggle-react`, `@zealakit/toggle-vue`, `@zealakit/toggle-svelte` |
| **Required Engine Peer** | `@zealakit/ui-engine`（`^1.0.0-beta.3`、パブリックエントリーポイントのみ、`/internal` インポートゼロ） |
| **Runtime & Tooling Baseline** | Node `>=20`、`pnpm@12.18.0`、ESM 専用（`"type": "module"`）、TypeScript `^6.0.3`、`"sideEffects": false`（Svelte: `["**/*.svelte"]`）、MIT ライセンス |
| **Lint / Format / Test Baseline** | `oxlint`、`oxfmt`、`node --test` + `happy-dom`（ビルド済み `dist/` に対して実行）、`axe-core` |
| **Document Status** | Draft v1.0 — アーキテクチャおよび要件ベースライン |

---

## 2. Executive Summary & Problem Statement

### 2.1 Executive Summary

**Zealakit Toggle**（`toggle`）は、Zealakit エコシステムにおける**即時状態切り替え**と**アクティブ選択保持**に特化したヘッドレス UI コントロールモジュールです。共通のフレームワーク非依存コア（`@zealakit/toggle`）上に構築された3つの一貫したプリミティブ（**Switch**、**Toggle Button**、**Toggle Group**）を提供し、Vanilla JS/HTML、React、Vue 3、Svelte 5 向けの慣用的なアダプターを通じて公開します。

Zealakit エコシステムのすべての兄弟パッケージ（`disclosure`、`notice`、`overlay`、`omniselect`、`pattern-input`、`treeview`）と同様に、`toggle` は振る舞いステートマシン、キーボードナビゲーション、WAI-ARIA セマンティクスを視覚的プレゼンテーションから分離し、`@zealakit/ui-engine` を厳格に `peerDependency` として利用します。

### 2.2 Problem Statement

アプリケーションチームやデザインシステムの保守担当者は、スイッチやトグルボタングループをゼロから、またはネイティブのフォーム入力要素を使って実装する際、正確性、アクセシビリティ、保守性に関する微妙な不具合に繰り返し直面します。

1. **スイッチにおけるネイティブチェックボックスの制約:**
   - 標準の `<input type="checkbox">` 要素は、明示的な ARIA ロールなしでは支援技術全体で一貫して `role="switch"` セマンティクスを伝達できず、HTML の `readonly` 属性も尊重しません（ネイティブチェックボックスは `readonly` を無視し、クリック時に切り替わってしまいます）。
   - ブラウザ間でネイティブチェックボックスをスタイリングするには、脆弱な `appearance: none` CSS ハックや非表示の疑似要素が必要となり、フォーカスリング、タッチヒットターゲット、スクリーンリーダーのツリー可視性が損なわれます。
2. **永続的な選択状態と一時的な操作状態の混同:**
   - 場当たり的な `<button>` トグルは、**永続的なアクティブ状態**（`aria-pressed="true"`）と**一時的なポインター/キーボード押下状態**（`:active` / `data-pressed`）や**ホバー状態**（`data-hovered`）を混同しがちです。これにより、タッチデバイスでのホバースタイル残留、スクリーンリーダーの読み上げ不一致、`Space` または `Enter` が `keydown` とネイティブ `click` の両方をトリガーしたり長押し時に連続発火したりする意図しない二重トグルが発生します。
3. **ボタングループにおけるキーボードおよび選択ルールの断片化:**
   - グループ化されたツールバーアクションやセグメントスイッチャーでは、roving `tabindex`、RTL 矢印キー反転、`Home`/`End` ジャンプ、無効アイテムのスキップ、単一選択と複数選択のルールが頻繁に再実装され、コンポーネント間での振る舞いの不一致やページ単位のフォーカス/モダリティリスナーの重複を招きます。
4. **フレームワーク間の乖離:**
   - 単一のフレームワーク非依存カーネルを持たずに React、Vue、Svelte、静的 HTML の実装を別々に保守すると、エッジケースの乖離（controlled と uncontrolled の遷移、フォームリセットの挙動、IME 変換ガードなど）が発生します。

---

## 3. Ecosystem Alignment & Value Proposition

### 3.1 Alignment with `@zealakit/ui-engine` and Sibling Repositories

`toggle` リポジトリは、[`ui-engine/specs/brd.md`](../../../../ui-engine/docs/specs/brd/brd.ja-JP.md)、[`ui-engine/specs/ui-engine-spec.md`](../../../../ui-engine/docs/specs/ui-engine-spec/ui-engine-spec.ja-JP.md)、および兄弟コンポーネントモノレポ（`disclosure`、`notice`、`overlay`、`omniselect`、`pattern-input`、`treeview`）で確立されたアーキテクチャルールに初日から準拠するよう設計されています。

- **厳格な Layer-0 ピア契約（`NS1`、`X23`）:** `toggle` 内のすべての公開パッケージは `@zealakit/ui-engine`（`^1.0.0-beta.3`）を `peerDependencies`（およびローカルビルド/テスト用の `devDependencies`）に宣言し、`"dependencies": {}` を維持します。`toggle` はパブリックな `@zealakit/ui-engine` エントリーポイント（`.`、`./keyboard`、`./pointer`）のみを使用し、`@zealakit/ui-engine/internal` を決してインポートしないため、厳密なベータバージョン固定（`X23`）を回避し、ページグローバル ID、モダリティ追跡、ライブリージョンアナウンスをクリーンに共有します。
- **コンポーネント分離（`X36`）:** `toggle` は兄弟 `@zealakit/*` UI コンポーネントパッケージ（`disclosure`、`overlay`、`omniselect`、`notice`、`pattern-input`、`chrono`、`datagrid`、`treeview`、`quill`）を一切インポート、バンドル、または参照しません。
- **5パッケージ構成とプライベート DOM 境界（`NQ6`）:** 標準の `packages/{core,vanilla,react,vue,svelte}` ワークスペース構成に従います。純粋なステートマシン、値モデル、プロップゲッターは `@zealakit/toggle`（`packages/core`）に配置し、命令的な DOM アタッチヘルパーは `packages/core/src/dom/` 配下にプライベートとして保持します（`exports` や `files` には一切公開せず、`check:dom-private` で検証します）。
- **命名規則とコード衛生（`X30`、`NS3`）:** すべてのソースファイルとディレクトリは `kebab-case` を使用します（`X30` に従い `.svelte` コンポーネントファイル名は例外）。TypeScript では `type` エイリアス（`interface` 禁止）、`import type`、明示的な `.js` ESM 指定子を使用し、HTML/CSS インジェクションシンクをゼロにします（`NS3`）。

### 3.2 Value Proposition Across the Ecosystem

1. **予測可能なエンジニアリング:** `disclosure`、`pattern-input`、`omniselect`、`toggle` の間を移動する開発者および AI コーディングエージェントは、同一のフォルダ構成、`createControllable` / `createStore` 規約、`data-slot` / `data-state` 属性契約、および自動化された `pnpm check` 検証ゲートに遭遇します。
2. **視覚的自由（100% ヘッドレス）:** `toggle` は視覚的な CSS、色、アイコン、レイアウトルールを一切出荷しません。利用者は任意の CSS 戦略（Tailwind、CSS Modules、`[data-slot]` と `[data-state]` をターゲットとするバニラ CSS セレクター、または CSS 変数）および任意のトランジション/アニメーションライブラリでコンポーネントをスタイリングできます。
3. **デフォルトでアクセシブル:** すべてのコントロールが WAI-ARIA Authoring Practices Guide（APG）セマンティクス、キーボードインタラクションモデル、モダリティ対応の `data-focus-visible`、IME 変換安全性、標準 HTML フォームのバリデーション/リセットサポートを標準で組み込んでいます。

---

## 4. Target Users & Primary Use Cases

### 4.1 Target Personas

| Persona | Needs & Goals |
| --- | --- |
| **Design System Architects** | 決定的な状態遷移と厳格な `data-*` スタイリング契約を備え、React、Vue、Svelte、静的 HTML ラッパーを振る舞いの乖離なくサポートする、依存関係ゼロかつフレームワーク非依存のコア。 |
| **Product Frontend Engineers** | TypeScript 推論、controlled/uncontrolled のエルゴノミクス、信頼性の高い HTML `<form>` 統合を備えた、ドロップインで使えるアクセシブルな Switch、Toggle Button、Toggle Group プリミティブ。 |
| **AI Coding Agents** | 明確なプロップ契約、明示的なエラーコード、決定的なステートマシン、および自動コンプライアンスゲート（`check:engine-usage`、`check:dom-private`、`check:isolation`、`check:file-names`）。 |

### 4.2 Primary Use Cases

1. **設定・モード・表示切り替えスイッチ（`Switch`）:**
   - ダークモード、通知有効化、グリッド線表示、自動保存など、「保存」ボタンなしで切り替えが即座に反映される二値設定。
   - 状態変更を防ぎつつ、確認のためにキーボードフォーカス可能な読み取り専用権限/ポリシープレビュー（`readOnly`）。
   - `FormData` 送信、ネイティブ制約バリデーション（`required`）、および `form.reset()` をサポートする標準 HTML `<form>` 要素内の同意または必須ブール値フラグ。
2. **ツールバーアクションと永続状態ボタン（`ToggleButton`）:**
   - リッチテキストやキャンバスの書式設定アクション（太字、斜体、ピン留め、ミュート、ブックマーク、ライブプレビュー）で、再度押されるまでボタンが視覚的かつセマンティックにアクティブ（`aria-pressed="true"`）のまま維持されるもの。
   - ホバー、アクティブ押下、フォーカス（`data-focus-visible`）、無効状態に対する明確に区別されたマイクロインタラクションスタイリング。
3. **ビュー切り替え・フィルター・書式設定グループ（`ToggleGroup`）:**
   - **単一選択（アクティブ選択必須）:** リスト / グリッド / ボードなどのビュー切り替えや左揃え / 中央揃え / 右揃えなどの配置コントロールで、1つの選択肢が常にアクティブでなければならない場合（`deselectable: false`）。
   - **単一選択（任意解除可能）:** アクティブな項目をクリックすると選択が `null` に戻る並び替えや単一ファセットのクイックフィルター（`deselectable: true`）。
   - **複数選択:** 太字 + 斜体 + 下線などの書式ツールバーやマルチタグフィルターバーで、0個、1個、または複数の項目が同時にアクティブ状態を維持できる場合。

---

## 5. Scope & Core Functional Requirements

### 5.1 Switch (`Switch`, `SwitchThumb`)

| ID | Requirement | Priority |
| --- | --- | --- |
| `BR-SW-01` | **controlled**（`checked` + `onCheckedChange`）と **uncontrolled**（`defaultChecked`、デフォルトは `false`）の両方の状態モードをサポートし、ライフサイクル途中でモードが切り替わった場合は開発モードで警告を出す。 | P0 |
| `BR-SW-02` | ネイティブの `<button type="button">` 要素上で `role="switch"` と `aria-checked="true" \| "false"` を公開する（`Enter` や `Space` で包含する `<form>` を送信しない）。 | P0 |
| `BR-SW-03` | `disabled`（操作不可、タブ順から除外、`FormData` から除外、`disabled` と `data-disabled` を設定）および `readOnly`（タブ順でキーボードフォーカス可能を維持、`aria-readonly="true"` と `data-readonly` を設定、ユーザーによる切り替えを無視し、**`FormData` には引き続き参加する**）をサポートする。 | P0 |
| `BR-SW-04` | `required` と `invalid` 状態（`aria-required`、`aria-invalid`、`data-required`、`data-invalid`）をサポートし、ユーザーが有効な状態に切り替えた際に内部バリデーションエラーをクリアしつつ、外部から制御された `invalid` プロップは保持する。 | P0 |
| `BR-SW-05` | 完全なキーボード操作をサポートする：`Tab` / `Shift+Tab` フォーカス移動、`Space` および `Enter` による切り替え（1回の押下につき1回、`event.repeat` と IME 変換を無視）、および `<label>` 関連付けクリック。 | P0 |
| `BR-SW-06` | `name`、`required`、または `form` が指定された場合、`checked`、`value`（デフォルト `"on"`）、`disabled`、`required`、`form` と同期する視覚的に非表示のネイティブ `<input type="checkbox">` を介して完全な HTML `<form>` 統合を提供し、祖先の `form.reset()` 時に `defaultChecked` へ自動復元する。 | P0 |
| `BR-SW-07` | コンポーネント単位のライブリージョンを作成することなく、`@zealakit/ui-engine` の `announce()` を介した切り替え時の任意な polite スクリーンリーダー状態アナウンスをサポートする。 | P1 |
| `BR-SW-08` | 一時的な操作属性（`data-hovered`、`data-pressed`、`data-focus-visible`）および永続的な状態属性（`data-state="checked" \| "unchecked"`、`data-checked` または同等の文書化された契約）をアダプター間で一貫して公開する。 | P0 |

### 5.2 Toggle Button (`ToggleButton`)

| ID | Requirement | Priority |
| --- | --- | --- |
| `BR-TB-01` | **controlled**（`pressed` + `onPressedChange`）と **uncontrolled**（`defaultPressed`、デフォルトは `false`）の両方の二値アクティブ状態をサポートする。 | P0 |
| `BR-TB-02` | `aria-pressed="true" \| "false"` および `data-state="on" \| "off"` を持つネイティブ `<button type="button">` をレンダリングし、再度クリック/アクティブ化されるかプログラムで変更されるまでアクティブ状態を保持する。 | P0 |
| `BR-TB-03` | 永続的な選択状態（`data-state="on" \| "off"`）と一時的な操作状態を明確に分離する：`data-hovered`（非タッチポインターのみ、`pointerleave`/`disabled` でクリア）、`data-pressed`（ポインター/キーの押下中のみ、離す/キャンセル/blur でクリア）、`data-focus-visible`（`@zealakit/ui-engine` 経由のキーボードモダリティ）、および `data-disabled`。 | P0 |
| `BR-TB-04` | `disabled` 状態（`disabled`、`data-disabled`）をサポートし、ポインターおよびキーボードによるアクティブ化をブロックし、無効化時に一時的なホバー/押下フラグを即座にリセットする。 | P0 |
| `BR-TB-05` | 予測可能なキーボードアクティブ化をサポートする（`Tab` フォーカス、`Space` および `Enter` による1押下1回の切り替え、IME 変換ガード、`event.defaultPrevented` の尊重）。 | P0 |
| `BR-TB-06` | `@zealakit/ui-engine` の `announce()` を介した任意なスクリーンリーダーアナウンスコールバック/オプションをサポートする。 | P1 |

### 5.3 Toggle Group (`ToggleGroup`, `ToggleGroupItem`)

| ID | Requirement | Priority |
| --- | --- | --- |
| `BR-TG-01` | グループ化された `ToggleGroupItem` ボタン上で、判別可能な2つのモード（`type="single"`（`string \| null`）および `type="multiple"`（`string[]`））を持つ共通の選択モデルを提供する。 | P0 |
| `BR-TG-02` | `single` モードでは、**任意解除**（`deselectable: true`、デフォルト — アクティブな項目を押すと値が `null` になる）と **アクティブ選択必須**（`deselectable: false` — すでにアクティブな項目を押しても選択を維持し、別の項目を押すとそちらへ選択が移動する）の両方をサポートする。 | P0 |
| `BR-TG-03` | `multiple` モードでは、非アクティブな項目を押すとその値が追加され、アクティブな項目を押すと残りの選択値の相対順序を保ったままその値が削除される。 | P0 |
| `BR-TG-04` | `orientation="horizontal"`（デフォルト）および `orientation="vertical"` をサポートし、グループと項目に `data-orientation` を公開して、それに応じて矢印キーをバインドする（水平方向では RTL `dir` サポート付きの `ArrowLeft`/`ArrowRight`、垂直方向では `ArrowUp`/`ArrowDown`）。 | P0 |
| `BR-TG-05` | `@zealakit/ui-engine/keyboard`（`createRovingFocus`）をバックエンドとする roving `tabindex` キーボードナビゲーションを実装し、グループの単一 `Tab` ストップ、矢印キーによるフォーカス移動（選択はしない）、無効アイテムのスキップ、`Home`/`End` による最初/最後の有効アイテムへのジャンプ、および `wrap`（デフォルト `true`）による端での折り返し設定を保証する。 | P0 |
| `BR-TG-06` | グループレベルの `disabled`（すべてのアイテムを無効化し、グループの変更をブロック）およびアイテムレベルの `disabled`（そのアイテムをブロックし、roving ナビゲーションから除外）の両方をサポートする。 | P0 |
| `BR-TG-07` | `ToggleGroup` に `role="group"` を、`ToggleGroupItem` にアイテムセマンティクス（`aria-pressed` + `data-state="on" \| "off"`、または `spec.md` で指定された明示的な APG 準拠）を公開する。 | P0 |
| `BR-TG-08` | アイテムのマウント、アンマウント、並び替え、または動的な `disabled` 状態の切り替え時でも、ナビゲーションの DOM 表示順序を維持する。 | P0 |

### 5.4 Headless Architecture & Cross-Framework Parity

| ID | Requirement | Priority |
| --- | --- | --- |
| `BR-ARC-01` | `@zealakit/toggle`（`packages/core`）はすべてのステートマシン、値リデューサー、オプションバリデーター、およびプロップゲッターをフレームワークインポートゼロかつ DOM 非依存コアエントリー（`tsconfig.pure.json` クリーン）で保持する。 | P0 |
| `BR-ARC-02` | 各フレームワークアダプター（`vanilla`、`react`、`vue`、`svelte`）は、`@zealakit/toggle` に支えられた慣用的なプリミティブ（フック/コンポーネント/コンポーザブル/ルーン/宣言的 DOM バインダー）を公開する。 | P0 |
| `BR-ARC-03` | すべてのアダプターは、共通マトリクス（`tests/step-1b/`）によって検証された同一の `data-*` 属性契約、ARIA 属性、キーボードナビゲーション、およびエッジケースの振る舞いを実装する。 | P0 |
| `BR-ARC-04` | 視覚的 CSS ファイル、テーマトークン、またはアイコンアセットは一切出荷しない。非表示の `<input type="checkbox">` フォームプロキシ用の構造的 `visuallyHiddenStyle` オブジェクトのみが許可される。 | P0 |

---

## 6. Non-Functional Requirements

| Category | Benchmark / Constraint |
| --- | --- |
| **Accessibility** | WAI-ARIA 1.2 および WAI-ARIA APG の Switch、Button（toggle）、Toolbar/Group パターンに準拠し、すべてのコンポーネントと状態にわたる自動 `axe-core` テストで **違反 0 件**。 |
| **SSR & Hydration** | モジュール評価時または初期コンポーネントレンダリング時に `window`、`document`、`navigator`、`matchMedia` へのアクセスがゼロであり、React 18/19、Vue 3、Svelte 5、Next.js 全体でハイドレーション不一致警告ゼロの決定的な SSR HTML マークアップ。 |
| **Bundle Size** | `size-baseline.json` のリグレッションチェック（`X31`）を遵守：目標は `@zealakit/toggle` が gzip 圧縮後 `<= 3.5 KB`、各アダプターエントリーが gzip 圧縮後 `<= 4.0 KB`。 |
| **Runtime Dependencies** | 5パッケージすべてで `dependencies: {}`、`@zealakit/ui-engine`（`^1.0.0-beta.3`）およびフレームワークランタイムは厳格に `peerDependencies` で宣言。 |
| **Security & Static Safety** | `check:html-sinks`（`innerHTML`、`dangerouslySetInnerHTML`、`v-html`、`{@html`、`setAttribute("style")`、`eval` ゼロ）、`check:engine-usage`、`check:dom-private`、`check:isolation`、`check:file-names` に合格。 |
| **Browser & Runtime Support** | SSR/テスト用に Node `>=20`、DOM/ポインター/キーボードの挙動用に常緑の Chromium、Firefox、Safari（デスクトップおよびモバイルタッチ）。 |

---

## 7. In-Scope vs. Out-of-Scope Boundaries

| Area | In Scope (v1) | Out of Scope (v1 / Non-Goals) |
| --- | --- | --- |
| **Components** | `Switch`（+ `SwitchThumb`）、`ToggleButton`、`ToggleGroup`（+ `ToggleGroupItem`）。 | 従来の `Checkbox`（`indeterminate` 3状態付き）、`RadioGroup`（矢印キーで自動選択する `role="radiogroup"`）、`Tabs`、`SegmentedControl` のアニメーション付きインジケーター/グライダー CSS。 |
| **Styling & UI** | スタイルなしのセマンティック DOM プリミティブ、`data-slot` / `data-state` / ブール `data-*` 属性。 | 組み込みテーマ、CSS ファイル、Tailwind プリセット、SVG アイコン、またはトランジションスタイルシート。 |
| **Form Support** | `Switch` のネイティブ `<form>` 送信（`FormData`）、`required` バリデーション、`readOnly`、および `form.reset()`。 | ファーストパーティのフォームライブラリアダプターラッパー（React Hook Form、Zod、VeeValidate）、`ToggleGroup` の非表示 `<input>` フォーム参加（需要があれば v1.1 へ延期）。 |
| **Navigation & Layout** | `@zealakit/ui-engine/keyboard` 経由の `ToggleGroup` 用 1次元 `horizontal` / `vertical` roving フォーカス、RTL `dir`、`wrap`、無効アイテムスキップ。 | 2次元グリッド/マトリクス矢印ナビゲーション、仮想化された `ToggleGroup` コレクション（`count` + `getItemAt` インデックスモード）、ドラッグによるトグルアイテムの並び替え。 |
| **Frameworks** | Core（`@zealakit/toggle`）、Vanilla、React（18/19）、Vue（3.5+）、Svelte（5.20+）。 | Angular、SolidJS、Qwik、または Web Components アダプター。 |

---

## 8. Release Strategy & Phasing

| Phase | Deliverables | Exit Gate |
| --- | --- | --- |
| **Phase 1: Core & Vanilla Foundation** | 5パッケージ構成のモノレポをスキャフォールド、`@zealakit/toggle`（`switch`、`toggle-button`、`toggle-group`、`attributes`、`store`、`contract`、プライベート `dom/`）および `@zealakit/toggle-vanilla` を実装、リポジトリコンプライアンススクリプト（`check:*`）を整備。 | `pnpm build`、`pnpm typecheck`、`tsconfig.pure.json`、core + vanilla のユニット/DOM テスト、およびすべての `check:*` スクリプトが合格。 |
| **Phase 2: Framework Adapters & Parity** | `@zealakit/toggle-react`、`@zealakit/toggle-vue`（TS `defineComponent` + `h()`）、および `@zealakit/toggle-svelte`（Svelte 5 runes）を実装、共通 `tests/step-1b/` の APG・ハイドレーション・ネストマトリクスおよび `axe-core` スイートを作成。 | APG マトリクス行が 100% `covered`、`axe-core` 違反 0 件、4つのアダプターすべてでハイドレーションおよびネストテストが合格。 |
| **Phase 3: Examples, Docs & Beta Release** | 実行可能な `examples/{react,vue,svelte,vanilla,nextjs}` を追加、ルートおよびパッケージ別の EN/VI/CN README と利用者向け `skills/` を作成、`size-baseline.json` を記録、pack/publish ドライランを実行。 | `pnpm check`、`pnpm readme:check`、`pnpm release:check`、およびサンプルビルドが合格、npm へ `v1.0.0-beta.1` を公開。 |

---

## 9. Success Criteria & Acceptance Benchmarks

1. **完全コンプライアンスゲート合格（`pnpm check`）:** ビルド、TypeScript 型チェック（`tsconfig.json`、`tests/tsconfig.json`、`tsconfig.pure.json`）、5パッケージすべてのユニット & DOM テスト、`oxlint`、`oxfmt --check`、`check:engine-usage`、`check:dom-private`、`check:html-sinks`、`check:internal-leak`、`check:file-names`、`check:isolation`、および `check:size-regression` がすべて終了コード `0` で終了すること。
2. **ドキュメントおよびパッケージングゲート合格（`pnpm readme:check` & `pnpm release:check`）:** EN/VI/CN README のパリティが検証され、`pnpm pack:packages` を通じて tarball が `src/dom/` パス漏洩ゼロ（`NQ6`）かつワークスペースプロトコル漏洩ゼロ（`NS2`）でクリーンにパックされること。
3. **振る舞いおよびアクセシビリティのパリティ:**
   - `tests/step-1b/apg-matrix.json` の行の 100% が `"covered"` ステータスを持ち、Vanilla、React、Vue、Svelte にテストがマッピングされていること。
   - `Switch` のフォーム送信、`required` 制約バリデーション、`readOnly` 保持、および `form.reset()` シナリオの 100% が `happy-dom` とブラウザ E2E で合格すること。
   - すべてのデフォルト、アクティブ、無効、読み取り専用、無効値、グループ化状態にわたって `axe-core` アクセシビリティ違反がゼロであること。
4. **ゼロ依存関係および分離の証明:** 5つの公開マニフェストすべてが `"dependencies": {}` を宣言し、`check:isolation`（`X36`）に合格すること。

---

## 10. Assumptions, Open Questions & Grounded Ecosystem References

### 10.1 Inspected Ecosystem References

- [`ui-engine/package.json`](../../../../ui-engine/package.json), [`ui-engine/src/index.ts`](../../../../ui-engine/src/index.ts), [`ui-engine/src/keyboard/roving-focus.ts`](../../../../ui-engine/src/keyboard/roving-focus.ts), [`ui-engine/src/announcer/announce.ts`](../../../../ui-engine/src/announcer/announce.ts), [`ui-engine/src/pointer/is-primary-pointer.ts`](../../../../ui-engine/src/pointer/is-primary-pointer.ts), [`ui-engine/specs/brd.md`](../../../../ui-engine/docs/specs/brd/brd.ja-JP.md), [`ui-engine/specs/ui-engine-spec.md`](../../../../ui-engine/docs/specs/ui-engine-spec/ui-engine-spec.ja-JP.md)
- [`disclosure/package.json`](../../../../disclosure/package.json), [`disclosure/.agents/AGENTS.md`](../../../../disclosure/.agents/AGENTS.md), [`disclosure/packages/core/package.json`](../../../../disclosure/packages/core/package.json), [`disclosure/packages/core/src/accordion-value.ts`](../../../../disclosure/packages/core/src/accordion-value.ts), [`disclosure/packages/react/src/accordion.tsx`](../../../../disclosure/packages/react/src/accordion.tsx), [`disclosure/packages/vue/src/accordion.ts`](../../../../disclosure/packages/vue/src/accordion.ts), [`disclosure/packages/svelte/src/accordion.svelte`](../../../../disclosure/packages/svelte/src/accordion.svelte), [`disclosure/packages/vanilla/src/create-disclosure.ts`](../../../../disclosure/packages/vanilla/src/create-disclosure.ts), [`disclosure/scripts/check-engine-usage.mjs`](../../../../disclosure/scripts/check-engine-usage.mjs), [`disclosure/scripts/check-dom-private.mjs`](../../../../disclosure/scripts/check-dom-private.mjs), [`disclosure/scripts/check-file-names.mjs`](../../../../disclosure/scripts/check-file-names.mjs), [`disclosure/scripts/check-isolation.mjs`](../../../../disclosure/scripts/check-isolation.mjs), [`disclosure/size-baseline.json`](../../../../disclosure/size-baseline.json)
- [`notice/packages/core/package.json`](../../../../notice/packages/core/package.json), [`notice/packages/core/src/attributes/names.ts`](../../../../notice/packages/core/src/attributes/names.ts)
- [`omniselect/packages/core/src/store/controllable.ts`](../../../../omniselect/packages/core/src/store/controllable.ts), [`omniselect/packages/core/src/store/store.ts`](../../../../omniselect/packages/core/src/store/store.ts), [`omniselect/packages/core/src/form.ts`](../../../../omniselect/packages/core/src/form.ts), [`omniselect/packages/react/src/select/root.tsx`](../../../../omniselect/packages/react/src/select/root.tsx)
- [`pattern-input/packages/core/package.json`](../../../../pattern-input/packages/core/package.json), [`pattern-input/packages/core/src/contract.ts`](../../../../pattern-input/packages/core/src/contract.ts), [`pattern-input/packages/core/src/otp/prop-getters.ts`](../../../../pattern-input/packages/core/src/otp/prop-getters.ts), [`pattern-input/packages/core/tsconfig.pure.json`](../../../../pattern-input/packages/core/tsconfig.pure.json)

### 10.2 Open Questions & Explicit Assumptions

1. **コアパッケージ公開モデル（公開ピア vs. ベンダー化プライベートコア）:**
   - *観測された差異:* `disclosure/packages/core/package.json`、`notice/packages/core/package.json`、`overlay/packages/core/package.json`、`pattern-input/packages/core/package.json` はすべて `"private": false` であり、アダプターの `peerDependencies`（`"workspace:^"`）で宣言されています。一方、`disclosure/.agents/AGENTS.md`（および `datagrid/docs/brd.md`）ではプライベートコアを `dist/vendor/core` へベンダー化することに言及しています。
   - *本 BRD における前提:* `@zealakit/toggle` は `"private": false` とし、アダプターの `peerDependencies` に記載します（`pattern-input`、`notice`、`overlay`、`disclosure` の実際の `package.json` マニフェストに一致）。Phase 3 のパッケージング前に `scripts/pack-packages.mjs` でコアを公開維持するかベンダー化するかを確認してください。
2. **属性命名（`data-slot` vs. `data-part`、ブール属性値）:**
   - *観測された差異:* `disclosure` と `treeview` はブール属性に `data-slot="..."` と `""`（空文字列）を使用している（`data-disabled=""`）一方、`omniselect` と `notice` は `data-part` / `data-notice-part` を使用し、`treeview` は `data-focus-visible` に `"true"` を使用しています。
   - *本 BRD における前提:* `data-slot`（`switch`、`switch-thumb`、`toggle`、`toggle-group`、`toggle-group-item`）および空文字列 `""`（`boolAttr(v) => v ? "" : undefined`）に標準化し、`disclosure` および `notice/packages/core/src/attributes/names.ts` に合わせます。
3. **ToggleGroup 単一モード解除オプション名:**
   - *観測された曖昧さ:* `disclosure` では単一モードの閉じられるフラグを `collapsible?: boolean`（Accordion 固有）と命名しています。`ToggleGroup` では、非アコーディオンボタン向けに `deselectable?: boolean`（または `allowEmpty?: boolean`）の方が明確です。`spec.md` では `deselectable?: boolean`（デフォルト `true`）を採用しています。v1.0 前に最終的なプロップ名を確認してください。
4. **ToggleGroup フォーム参加:**
   - *前提:* `Switch` には v1 で完全な非表示入力 `<form>` 送信、バリデーション、リセットが含まれます。`ToggleGroup` のフォーム送信（`name` 指定時の非表示 `<input>` 群経由）は、Phase 2 で優先されない限り v1.1 に延期します。
