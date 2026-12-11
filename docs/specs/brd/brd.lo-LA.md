# Business Requirements Document (BRD) — `@zealakit/toggle`

## 1. Document Metadata & Release Context

| Field | Value |
| --- | --- |
| **Product** | Zealakit Toggle (`github.com/zealakit/toggle`) |
| **Repository Topology** | monorepo pnpm 5 ແພັກເກັດ (`packages/core`, `packages/vanilla`, `packages/react`, `packages/vue`, `packages/svelte`) |
| **Core Package** | `@zealakit/toggle` (`packages/core`, `"private": false`, kernel ແລະ prop getters ທີ່ບໍ່ຂຶ້ນກັບ framework) |
| **Adapter Packages** | `@zealakit/toggle-vanilla`, `@zealakit/toggle-react`, `@zealakit/toggle-vue`, `@zealakit/toggle-svelte` |
| **Required Engine Peer** | `@zealakit/ui-engine` (`^1.0.0-beta.2`, public entry points ເທົ່ານັ້ນ; ບໍ່ມີການ import `/internal`) |
| **Runtime & Tooling Baseline** | Node `>=20`, `pnpm@12.18.0`, ESM ເທົ່ານັ້ນ (`"type": "module"`), TypeScript `^6.0.3`, `"sideEffects": false` (Svelte: `["**/*.svelte"]`), ໃບອະນຸຍາດ MIT |
| **Lint / Format / Test Baseline** | `oxlint`, `oxfmt`, `node --test` + `happy-dom` (ທົດສອບກັບ `dist/` ທີ່ build ແລ້ວ), `axe-core` |
| **Document Status** | Draft v1.0 — ພື້ນຖານສະຖາປັດຕະຍະກຳ ແລະ ຂໍ້ກຳນົດ |

---

## 2. Executive Summary & Problem Statement

### 2.1 Executive Summary

**Zealakit Toggle** (`toggle`) ແມ່ນໂມດູນຄວບຄຸມ headless UI ໃນລະບົບນິເວດ Zealakit ທີ່ອອກແບບມາສະເພາະສຳລັບ **ການສະຫຼັບສະຖານະທັນທີ** ແລະ **ການຮັກສາການເລືອກທີ່ເປີດໃຊ້ງານຢູ່**. ມັນສະໜອງ 3 primitives ທີ່ສອດຄ່ອງກັນ—**Switch**, **Toggle Button**, ແລະ **Toggle Group**—ທີ່ສ້າງຂຶ້ນເທິງ core ທີ່ບໍ່ຂຶ້ນກັບ framework (`@zealakit/toggle`) ແລະ ເປີດໃຊ້ຜ່ານ adapter ທີ່ເໝາະສົມກັບ Vanilla JS/HTML, React, Vue 3, ແລະ Svelte 5.

ສອດຄ່ອງກັບທຸກແພັກເກັດອື່ນໆໃນລະບົບນິເວດ Zealakit (`disclosure`, `notice`, `overlay`, `omniselect`, `pattern-input`, `treeview`), `toggle` ແຍກ state machine ຂອງພຶດຕິກຳ, ການນຳທາງດ້ວຍແປ້ນພິມ, ແລະ WAI-ARIA semantics ອອກຈາກການສະແດງຜົນທາງສາຍຕາ, ແລະ ໃຊ້ `@zealakit/ui-engine` ເປັນ `peerDependency` ຢ່າງເຂັ້ມງວດ.

### 2.2 Problem Statement

ທີມພັດທະນາແອັບພລິເຄຊັນ ແລະ ຜູ້ດູແລ design system ມັກພົບຄວາມຜິດພາດທີ່ລະອຽດອ່ອນດ້ານຄວາມຖືກຕ້ອງ, ການເຂົ້າເຖິງ (accessibility), ແລະ ການບຳລຸງຮັກສາ ເມື່ອສ້າງ switch ແລະ ກຸ່ມປຸ່ມ toggle ຈາກສູນ ຫຼື ຜ່ານ form input ແບບ native:

1. **ຂໍ້ຈຳກັດຂອງ Native Checkbox ສຳລັບ Switch:**
   - ອົງປະກອບ `<input type="checkbox">` ມາດຕະຖານບໍ່ສາມາດສື່ສານ semantics ຂອງ `role="switch"` ໄດ້ຢ່າງສະໝ່ຳສະເໝີໃນທຸກເຕັກໂນໂລຊີຊ່ວຍເຫຼືອ ໂດຍບໍ່ມີ ARIA role ທີ່ຊັດເຈນ, ແລະ ບໍ່ເຄົາລົບ attribute `readonly` ຂອງ HTML (checkbox ແບບ native ຈະບໍ່ສົນໃຈ `readonly` ແລະ ຍັງຄົງສະຫຼັບຄ່າເມື່ອຖືກຄລິກ).
   - ການຈັດຮູບແບບ native checkbox ຂ້າມ browser ຕ້ອງການ CSS hack `appearance: none` ທີ່ບອບບາງ ຫຼື pseudo-elements ທີ່ຖືກເຊື່ອງໄວ້ ເຊິ່ງເຮັດໃຫ້ focus ring, ພື້ນທີ່ສຳຜັດ, ແລະ ການເບິ່ງເຫັນໃນ tree ຂອງ screen-reader ເສຍຫາຍ.
2. **ການປົນເປກັນລະຫວ່າງການເລືອກແບບຖາວອນ ແລະ ສະຖານະການໂຕ້ຕອບຊົ່ວຄາວ:**
   - ປຸ່ມ `<button>` toggle ທີ່ຂຽນຂຶ້ນເອງມັກຈະສັບສົນລະຫວ່າງ **ສະຖານະ active ແບບຖາວອນ** (`aria-pressed="true"`) ກັບ **ສະຖານະກົດ pointer/ແປ້ນພິມຊົ່ວຄາວ** (`:active` / `data-pressed`) ຫຼື **ສະຖານະ hover** (`data-hovered`), ເຊິ່ງນຳໄປສູ່ hover style ຄ້າງເທິງອຸປະກອນສຳຜັດ, ການອ່ານອອກສຽງຂອງ screen-reader ບໍ່ກົງກັນ, ແລະ ການ toggle ສອງຄັ້ງໂດຍບໍ່ຕັ້ງໃຈເມື່ອ `Space` ຫຼື `Enter` ກະຕຸ້ນທັງ `keydown` ແລະ native `click` ຫຼື ຍິງຊ້ຳໆເມື່ອກົດຄ້າງໄວ້.
3. **ກົດເກນແປ້ນພິມ ແລະ ການເລືອກທີ່ແຕກແຍກໃນກຸ່ມປຸ່ມ:**
   - toolbar actions ທີ່ຈັດເປັນກຸ່ມ ແລະ segmented switchers ມັກຈະຕ້ອງຂຽນ roving `tabindex`, ການກັບທິດລູກສອນ RTL, ການໂດດ `Home`/`End`, ການຂ້າມລາຍການທີ່ disabled, ແລະ ກົດເກນການເລືອກແບບດ່ຽວທຽບກັບແບບຫຼາຍລາຍການຂຶ້ນມາໃໝ່ເລື້ອຍໆ—ສົ່ງຜົນໃຫ້ພຶດຕິກຳບໍ່ສະໝ່ຳສະເໝີລະຫວ່າງຄອມໂພເນັນ ແລະ ມີ listener ລະດັບໜ້າສຳລັບ focus/modality ຊ້ຳຊ້ອນກັນ.
4. **ຄວາມຄາດເຄື່ອນຂ້າມ Framework:**
   - ການບຳລຸງຮັກສາການຕິດຕັ້ງ React, Vue, Svelte, ແລະ static HTML ແຍກກັນໂດຍບໍ່ມີ kernel ດຽວທີ່ບໍ່ຂຶ້ນກັບ framework ເຮັດໃຫ້ເກີດຄວາມແຕກຕ່າງໃນ edge cases (ການປ່ຽນລະຫວ່າງ controlled ກັບ uncontrolled, ພຶດຕິກຳ form reset, ການປ້ອງກັນ IME composition).

---

## 3. Ecosystem Alignment & Value Proposition

### 3.1 Alignment with `@zealakit/ui-engine` and Sibling Repositories

repository `toggle` ຖືກອອກແບບຕັ້ງແຕ່ມື້ທຳອິດໃຫ້ສອດຄ່ອງກັບກົດລະບຽບສະຖາປັດຕະຍະກຳທີ່ກຳນົດໄວ້ໃນ [`ui-engine/specs/brd.md`](../../../../ui-engine/docs/specs/brd/brd.lo-LA.md), [`ui-engine/specs/ui-engine-spec.md`](../../../../ui-engine/docs/specs/ui-engine-spec/ui-engine-spec.lo-LA.md), ແລະ component monorepos ອື່ນໆ (`disclosure`, `notice`, `overlay`, `omniselect`, `pattern-input`, `treeview`):

- **ສັນຍາ Layer-0 Peer ທີ່ເຂັ້ມງວດ (`NS1`, `X23`):** ທຸກແພັກເກັດທີ່ເຜີຍແຜ່ໃນ `toggle` ປະກາດ `@zealakit/ui-engine` (`^1.0.0-beta.2`) ໃນ `peerDependencies` (ແລະ `devDependencies` ສຳລັບການ build/test ໃນເຄື່ອງ) ແລະ ຮັກສາ `"dependencies": {}`. ເນື່ອງຈາກ `toggle` ໃຊ້ສະເພາະ public entry points ຂອງ `@zealakit/ui-engine` (`.`, `./keyboard`, `./pointer`) ແລະ ບໍ່ເຄີຍ import `@zealakit/ui-engine/internal`, ມັນຈຶ່ງຫຼີກລ່ຽງການລັອກເວີຊັນ beta ແບບເຈາະຈົງ (`X23`) ແລະ ແບ່ງປັນ page-global IDs, ການຕິດຕາມ modality, ແລະ ການປະກາດ live-region ໄດ້ຢ່າງສະອາດ.
- **ການແຍກຕົວຂອງຄອມໂພເນັນ (`X36`):** `toggle` ບໍ່ເຄີຍ import, bundle, ຫຼື ອ້າງອີງເຖິງແພັກເກັດ UI component `@zealakit/*` ອື່ນໆ (`disclosure`, `overlay`, `omniselect`, `notice`, `pattern-input`, `chrono`, `datagrid`, `treeview`, `quill`).
- **ໂຄງສ້າງ 5 ແພັກເກັດ ແລະ ຂອບເຂດ DOM ສ່ວນຕົວ (`NQ6`):** ປະຕິບັດຕາມໂຄງສ້າງ workspace ມາດຕະຖານ `packages/{core,vanilla,react,vue,svelte}`. state machines ບໍລິສຸດ, value models, ແລະ prop getters ຢູ່ໃນ `@zealakit/toggle` (`packages/core`), ໃນຂະນະທີ່ imperative DOM attachment helpers ຍັງຄົງເປັນສ່ວນຕົວພາຍໃຕ້ `packages/core/src/dom/` (ບໍ່ເຄີຍຖືກເປີດເຜີຍໃນ `exports` ຫຼື `files`, ກວດສອບໂດຍ `check:dom-private`).
- **ການຕັ້ງຊື່ ແລະ ຄວາມສະອາດຂອງໂຄດ (`X30`, `NS3`):** ທຸກໄຟລ໌ source ແລະ directory ໃຊ້ `kebab-case` (ໂດຍຍົກເວັ້ນຊື່ໄຟລ໌ຄອມໂພເນັນ `.svelte` ຕາມ `X30`); TypeScript ໃຊ້ `type` aliases (ບໍ່ໃຊ້ `interface`), `import type`, ESM specifiers `.js` ທີ່ຊັດເຈນ, ແລະ ບໍ່ມີ HTML/CSS injection sinks (`NS3`).

### 3.2 Value Proposition Across the Ecosystem

1. **ວິສະວະກຳທີ່ຄາດເດົາໄດ້:** ນັກພັດທະນາ ແລະ AI coding agents ທີ່ຍ້າຍລະຫວ່າງ `disclosure`, `pattern-input`, `omniselect`, ແລະ `toggle` ຈະພົບໂຄງສ້າງໂຟນເດີດຽວກັນ, ຮູບແບບ `createControllable` / `createStore`, ສັນຍາ attribute `data-slot` / `data-state`, ແລະ ດ່ານກວດສອບອັດຕະໂນມັດ `pnpm check`.
2. **ອິດສະຫຼະທາງດ້ານສາຍຕາ (Headless 100%):** `toggle` ບໍ່ສົ່ງ CSS, ສີ, ໄອຄອນ, ຫຼື ກົດ layout ໃດໆອອກມາ. ຜູ້ໃຊ້ສາມາດຈັດຮູບແບບຄອມໂພເນັນດ້ວຍກົນລະຍຸດ CSS ໃດກໍໄດ້ (Tailwind, CSS Modules, vanilla CSS selectors ທີ່ອ້າງອີງ `[data-slot]` ແລະ `[data-state]`, ຫຼື CSS variables) ແລະ ໄລບຣາຣີ transition/animation ໃດກໍໄດ້.
3. **ເຂົ້າເຖິງໄດ້ຕາມຄ່າເລີ່ມຕົ້ນ:** ທຸກຕົວຄວບຄຸມບັນຈຸ WAI-ARIA Authoring Practices Guide (APG) semantics, ຮູບແບບການໂຕ້ຕອບດ້ວຍແປ້ນພິມ, `data-focus-visible` ທີ່ຮັບຮູ້ modality, ຄວາມປອດໄພຂອງ IME composition, ແລະ ການຮອງຮັບ HTML form validation/reset ມາດຕະຖານມາໃຫ້ພ້ອມໃຊ້ງານ.

---

## 4. Target Users & Primary Use Cases

### 4.1 Target Personas

| Persona | Needs & Goals |
| --- | --- |
| **Design System Architects** | core ທີ່ບໍ່ມີ dependency ແລະ ບໍ່ຂຶ້ນກັບ framework ພ້ອມການປ່ຽນສະຖານະທີ່ແນ່ນອນ ແລະ ສັນຍາການຈັດຮູບແບບ `data-*` ທີ່ເຂັ້ມງວດ ເຊິ່ງຮອງຮັບ React, Vue, Svelte, ແລະ static HTML wrappers ໂດຍບໍ່ມີຄວາມຄາດເຄື່ອນຂອງພຶດຕິກຳ. |
| **Product Frontend Engineers** | Switch, Toggle Button, ແລະ Toggle Group primitives ທີ່ເຂົ້າເຖິງໄດ້ທັນທີ ພ້ອມ TypeScript inference, ການໃຊ້ງານແບບ controlled/uncontrolled ທີ່ສະດວກ, ແລະ ການເຊື່ອມຕໍ່ HTML `<form>` ທີ່ເຊື່ອຖືໄດ້. |
| **AI Coding Agents** | ສັນຍາ prop ທີ່ຊັດເຈນ, error codes ທີ່ແນ່ນອນ, state machines ທີ່ຄາດເດົາໄດ້, ແລະ ດ່ານກວດສອບຄວາມສອດຄ່ອງອັດຕະໂນມັດ (`check:engine-usage`, `check:dom-private`, `check:isolation`, `check:file-names`). |

### 4.2 Primary Use Cases

1. **ການຕັ້ງຄ່າ, ໂໝດ ແລະ Switch ເປີດ/ປິດການສະແດງຜົນ (`Switch`):**
   - ການຕັ້ງຄ່າສອງຄ່າທັນທີ (ເຊັ່ນ: Dark Mode, ການເປີດແຈ້ງເຕືອນ, ການສະແດງ Gridlines, Auto-Save) ເຊິ່ງການສະຫຼັບມີຜົນທັນທີໂດຍບໍ່ຕ້ອງກົດປຸ່ມ "Save".
   - ຕົວຢ່າງສະແດງສິດ/ນະໂຍບາຍແບບອ່ານຢ່າງດຽວ (`readOnly`) ທີ່ຍັງສາມາດ focus ດ້ວຍແປ້ນພິມເພື່ອກວດສອບໄດ້ ໃນຂະນະທີ່ປ້ອງກັນການປ່ຽນແປງສະຖານະ.
   - ການຍິນຍອມ ຫຼື boolean flags ທີ່ບັງຄັບພາຍໃນອົງປະກອບ HTML `<form>` ມາດຕະຖານ ທີ່ຮອງຮັບການສົ່ງ `FormData`, native constraint validation (`required`), ແລະ `form.reset()`.
2. **ປຸ່ມ Toolbar Actions ແລະ ປຸ່ມສະຖານະແບບຖາວອນ (`ToggleButton`):**
   - ການຈັດຮູບແບບ rich-text / canvas (Bold, Italic, Pin, Mute, Bookmark, Live Preview) ເຊິ່ງປຸ່ມຍັງຄົງສະແດງສະຖານະ active ທາງສາຍຕາ ແລະ semantic (`aria-pressed="true"`) ຈົນກວ່າຈະຖືກກົດອີກຄັ້ງ.
   - ການຈັດຮູບແບບ micro-interaction ທີ່ແຍກກັນຊັດເຈນສຳລັບສະຖານະ hover, ກຳລັງຖືກກົດ, focus (`data-focus-visible`), ແລະ disabled.
3. **ຕົວສະຫຼັບມຸມມອງ, ຕົວກອງ ແລະ ກຸ່ມຈັດຮູບແບບ (`ToggleGroup`):**
   - **ການເລືອກແບບດ່ຽວ (ບັງຄັບໃຫ້ມີຕົວເລືອກທີ່ເປີດຢູ່):** ຕົວສະຫຼັບມຸມມອງ (List / Grid / Board) ຫຼື ຕົວຄວບຄຸມການຈັດແນວ (Left / Center / Right) ເຊິ່ງຕ້ອງມີໜຶ່ງຕົວເລືອກທີ່ເປີດຢູ່ສະເໝີ (`deselectable: false`).
   - **ການເລືອກແບບດ່ຽວ (ຍົກເລີກການເລືອກໄດ້):** ການຮຽງລຳດັບ ຫຼື ຕົວກອງດ່ວນແບບປັດໄຈດຽວ ເຊິ່ງການຄລິກລາຍການທີ່ກຳລັງເລືອກຢູ່ຈະລ້າງການເລືອກກັບໄປເປັນ `null` (`deselectable: true`).
   - **ການເລືອກແບບຫຼາຍລາຍການ:** ແຖບເຄື່ອງມືຈັດຮູບແບບ (Bold + Italic + Underline) ຫຼື ແຖບຕົວກອງຫຼາຍແທັກ ເຊິ່ງສູນ, ໜຶ່ງ, ຫຼື ຫຼາຍລາຍການສາມາດເປີດໃຊ້ງານພ້ອມກັນໄດ້.

---

## 5. Scope & Core Functional Requirements

### 5.1 Switch (`Switch`, `SwitchThumb`)

| ID | Requirement | Priority |
| --- | --- | --- |
| `BR-SW-01` | ຮອງຮັບທັງໂໝດ **controlled** (`checked` + `onCheckedChange`) ແລະ **uncontrolled** (`defaultChecked`, ຄ່າເລີ່ມຕົ້ນແມ່ນ `false`), ໂດຍແຈ້ງເຕືອນໃນ dev mode ຖ້າຄອມໂພເນັນປ່ຽນລະຫວ່າງໂໝດກາງຄັນ. | P0 |
| `BR-SW-02` | ເປີດເຜີຍ `role="switch"` ແລະ `aria-checked="true" \| "false"` ເທິງອົງປະກອບ native `<button type="button">` (ບໍ່ເຄີຍສົ່ງ `<form>` ທີ່ຫຸ້ມຢູ່ເມື່ອກົດ `Enter` ຫຼື `Space`). | P0 |
| `BR-SW-03` | ຮອງຮັບ `disabled` (ໂຕ້ຕອບບໍ່ໄດ້, ຖືກຕັດອອກຈາກລຳດັບ tab, ຖືກຕັດອອກຈາກ `FormData`, ຕັ້ງຄ່າ `disabled` ແລະ `data-disabled`) ແລະ `readOnly` (ຍັງສາມາດ focus ດ້ວຍແປ້ນພິມໃນລຳດັບ tab ໄດ້, ຕັ້ງຄ່າ `aria-readonly="true"` ແລະ `data-readonly`, ບໍ່ສົນໃຈການສະຫຼັບຈາກຜູ້ໃຊ້, ແລະ **ຍັງຄົງເຂົ້າຮ່ວມໃນ `FormData`**). | P0 |
| `BR-SW-04` | ຮອງຮັບສະຖານະ `required` ແລະ `invalid` (`aria-required`, `aria-invalid`, `data-required`, `data-invalid`), ລ້າງຂໍ້ຜິດພາດການກວດສອບພາຍໃນເມື່ອຜູ້ໃຊ້ສະຫຼັບໄປຫາສະຖານະທີ່ຖືກຕ້ອງ ໃນຂະນະທີ່ຮັກສາ props `invalid` ທີ່ຄວບຄຸມຈາກພາຍນອກໄວ້. | P0 |
| `BR-SW-05` | ຮອງຮັບການໂຕ້ຕອບດ້ວຍແປ້ນພິມຢ່າງສົມບູນ: ການຍ້າຍ focus ດ້ວຍ `Tab` / `Shift+Tab`, ການສະຫຼັບດ້ວຍ `Space` ແລະ `Enter` (ໜຶ່ງຄັ້ງຕໍ່ການກົດ; ບໍ່ສົນໃຈ `event.repeat` ແລະ IME composition), ແລະ ການຄລິກທີ່ເຊື່ອມໂຍງກັບ `<label>`. | P0 |
| `BR-SW-06` | ສະໜອງການເຊື່ອມຕໍ່ HTML `<form>` ຢ່າງສົມບູນເມື່ອມີການລະບຸ `name`, `required`, ຫຼື `form` ຜ່ານ native `<input type="checkbox">` ທີ່ເຊື່ອງໄວ້ທາງສາຍຕາ ເຊິ່ງ sync ກັບ `checked`, `value` (ຄ່າເລີ່ມຕົ້ນ `"on"`), `disabled`, `required`, ແລະ `form`, ບວກກັບການກູ້ຄືນອັດຕະໂນມັດໄປຫາ `defaultChecked` ເມື່ອ `form.reset()` ຂອງຕົວແມ່ຖືກເອີ້ນ. | P0 |
| `BR-SW-07` | ຮອງຮັບການປະກາດສະຖານະສຳລັບ screen-reader ແບບ polite ທີ່ເລືອກໄດ້ເມື່ອສະຫຼັບ ຜ່ານ `announce()` ຂອງ `@zealakit/ui-engine` ໂດຍບໍ່ຕ້ອງສ້າງ live region ປະຈຳແຕ່ລະຄອມໂພເນັນ. | P1 |
| `BR-SW-08` | ເປີດເຜີຍ attributes ການໂຕ້ຕອບຊົ່ວຄາວ (`data-hovered`, `data-pressed`, `data-focus-visible`) ແລະ attributes ສະຖານະຖາວອນ (`data-state="checked" \| "unchecked"`, `data-checked` ຫຼື ສັນຍາທີ່ທຽບເທົ່າຕາມເອກະສານ) ຢ່າງສະໝ່ຳສະເໝີໃນທຸກ adapters. | P0 |

### 5.2 Toggle Button (`ToggleButton`)

| ID | Requirement | Priority |
| --- | --- | --- |
| `BR-TB-01` | ຮອງຮັບທັງສະຖານະ active ສອງຄ່າແບບ **controlled** (`pressed` + `onPressedChange`) ແລະ **uncontrolled** (`defaultPressed`, ຄ່າເລີ່ມຕົ້ນແມ່ນ `false`). | P0 |
| `BR-TB-02` | Render native `<button type="button">` ທີ່ມີ `aria-pressed="true" \| "false"` ແລະ `data-state="on" \| "off"`, ໂດຍຮັກສາສະຖານະ active ໄວ້ຈົນກວ່າຈະຖືກຄລິກ/ເປີດໃຊ້ງານອີກຄັ້ງ ຫຼື ປ່ຽນແປງຜ່ານໂປຣແກຣມ. | P0 |
| `BR-TB-03` | ແຍກການເລືອກແບບຖາວອນ (`data-state="on" \| "off"`) ອອກຈາກສະຖານະການໂຕ້ຕອບຊົ່ວຄາວຢ່າງຊັດເຈນ: `data-hovered` (pointer ທີ່ບໍ່ແມ່ນສຳຜັດເທົ່ານັ້ນ, ລ້າງເມື່ອ `pointerleave`/`disabled`), `data-pressed` (ສະເພາະຕອນກົດ pointer/ປຸ່ມຄ້າງໄວ້ເທົ່ານັ້ນ, ລ້າງເມື່ອປ່ອຍ/ຍົກເລີກ/blur), `data-focus-visible` (modality ແປ້ນພິມຜ່ານ `@zealakit/ui-engine`), ແລະ `data-disabled`. | P0 |
| `BR-TB-04` | ຮອງຮັບສະຖານະ `disabled` (`disabled`, `data-disabled`), ບລັອກການເປີດໃຊ້ງານດ້ວຍ pointer ແລະ ແປ້ນພິມ ແລະ ລ້າງ flags hover/press ຊົ່ວຄາວທັນທີເມື່ອກາຍເປັນ disabled. | P0 |
| `BR-TB-05` | ຮອງຮັບການເປີດໃຊ້ງານດ້ວຍແປ້ນພິມທີ່ຄາດເດົາໄດ້ (focus ດ້ວຍ `Tab`, ການສະຫຼັບໜຶ່ງຄັ້ງຕໍ່ການກົດ `Space` ແລະ `Enter`, ການປ້ອງກັນ IME composition, ການເຄົາລົບ `event.defaultPrevented`). | P0 |
| `BR-TB-06` | ຮອງຮັບ callback/option ການປະກາດສຳລັບ screen-reader ທີ່ເລືອກໄດ້ຜ່ານ `announce()` ຂອງ `@zealakit/ui-engine`. | P1 |

### 5.3 Toggle Group (`ToggleGroup`, `ToggleGroupItem`)

| ID | Requirement | Priority |
| --- | --- | --- |
| `BR-TG-01` | ສະໜອງຮູບແບບການເລືອກຮ່ວມກັນເທິງປຸ່ມ `ToggleGroupItem` ທີ່ຈັດເປັນກຸ່ມ ພ້ອມສອງໂໝດທີ່ແຍກກັນຊັດເຈນ: `type="single"` (`string \| null`) ແລະ `type="multiple"` (`string[]`). | P0 |
| `BR-TG-02` | ໃນໂໝດ `single`, ຮອງຮັບທັງ **ການຍົກເລີກການເລືອກທີ່ເລືອກໄດ້** (`deselectable: true`, ຄ່າເລີ່ມຕົ້ນ—ການກົດລາຍການທີ່ active ຢູ່ຈະຕັ້ງຄ່າເປັນ `null`) ແລະ **ການບັງຄັບໃຫ້ມີຕົວເລືອກ active** (`deselectable: false`—ການກົດລາຍການທີ່ active ຢູ່ແລ້ວຈະຮັກສາການເລືອກໄວ້; ການກົດລາຍການອື່ນຈະຍ້າຍການເລືອກໄປຫາມັນ). | P0 |
| `BR-TG-03` | ໃນໂໝດ `multiple`, ການກົດລາຍການທີ່ບໍ່ active ຈະເພີ່ມຄ່າຂອງມັນເຂົ້າທ້າຍ; ການກົດລາຍການທີ່ active ຈະລຶບຄ່າຂອງມັນອອກ ໂດຍຮັກສາລຳດັບສຳພັດຂອງຄ່າທີ່ເລືອກທີ່ເຫຼືອໄວ້. | P0 |
| `BR-TG-04` | ຮອງຮັບ `orientation="horizontal"` (ຄ່າເລີ່ມຕົ້ນ) ແລະ `orientation="vertical"`, ເປີດເຜີຍ `data-orientation` ເທິງກຸ່ມ ແລະ ລາຍການ ແລະ ຜູກມັດປຸ່ມລູກສອນຕາມນັ້ນ (`ArrowLeft`/`ArrowRight` ສຳລັບແນວນອນພ້ອມຮອງຮັບ RTL `dir`, `ArrowUp`/`ArrowDown` ສຳລັບແນວຕັ້ງ). | P0 |
| `BR-TG-05` | ຕິດຕັ້ງການນຳທາງແປ້ນພິມ roving `tabindex` ທີ່ຮອງຮັບໂດຍ `@zealakit/ui-engine/keyboard` (`createRovingFocus`), ຮັບປະກັນ: ຈຸດຢຸດ `Tab` ດຽວສຳລັບກຸ່ມ, ປຸ່ມລູກສອນຍ້າຍ focus (ບໍ່ແມ່ນການເລືອກ), ຂ້າມລາຍການທີ່ disabled, `Home`/`End` ໂດດໄປຫາລາຍການທີ່ເປີດໃຊ້ງານທຳອິດ/ສຸດທ້າຍ, ແລະ ການວົນກັບທີ່ຂອບສາມາດຕັ້ງຄ່າໄດ້ຜ່ານ `wrap` (ຄ່າເລີ່ມຕົ້ນ `true`). | P0 |
| `BR-TG-06` | ຮອງຮັບທັງ `disabled` ລະດັບກຸ່ມ (ປິດການໃຊ້ງານທຸກລາຍການ ແລະ ບລັອກການປ່ຽນແປງຂອງກຸ່ມ) ແລະ `disabled` ລະດັບລາຍການ (ບລັອກລາຍການນັ້ນ ແລະ ຕັດອອກຈາກການນຳທາງ roving). | P0 |
| `BR-TG-07` | ເປີດເຜີຍ `role="group"` ເທິງ `ToggleGroup` ແລະ item semantics (`aria-pressed` + `data-state="on" \| "off"`, ຫຼື ການຈັດລຽນ APG ທີ່ຊັດເຈນຕາມທີ່ລະບຸໃນ `spec.md`) ເທິງ `ToggleGroupItem`. | P0 |
| `BR-TG-08` | ຮັກສາລຳດັບການສະແດງຜົນ DOM ສຳລັບການນຳທາງ ເຖິງແມ່ນວ່າລາຍການຈະ mount, unmount, ຈັດລຳດັບໃໝ່, ຫຼື ສະຫຼັບສະຖານະ `disabled` ແບບໄດນາມິກ. | P0 |

### 5.4 Headless Architecture & Cross-Framework Parity

| ID | Requirement | Priority |
| --- | --- | --- |
| `BR-ARC-01` | `@zealakit/toggle` (`packages/core`) ບັນຈຸທຸກ state machines, value reducers, option validators, ແລະ prop getters ໂດຍບໍ່ມີການ import framework ແລະ ມີ core entry ທີ່ປາສະຈາກ DOM (`tsconfig.pure.json` ສະອາດ). | P0 |
| `BR-ARC-02` | ແຕ່ລະ framework adapter (`vanilla`, `react`, `vue`, `svelte`) ເປີດເຜີຍ primitives ທີ່ເໝາະສົມກັບ framework ນັ້ນໆ (hooks/components/composables/runes/declarative DOM binder) ທີ່ຮອງຮັບໂດຍ `@zealakit/toggle`. | P0 |
| `BR-ARC-03` | ທຸກ adapter ປະຕິບັດຕາມສັນຍາ attribute `data-*`, ARIA attributes, ການນຳທາງດ້ວຍແປ້ນພິມ, ແລະ ພຶດຕິກຳ edge-case ທີ່ຄືກັນ ເຊິ່ງກວດສອບໂດຍ matrix ຮ່ວມກັນ (`tests/step-1b/`). | P0 |
| `BR-ARC-04` | ບໍ່ມີການສົ່ງໄຟລ໌ CSS ທາງສາຍຕາ, theme tokens, ຫຼື icon assets ໃດໆ. ອະນຸຍາດສະເພາະ object `visuallyHiddenStyle` ດ້ານໂຄງສ້າງສຳລັບ form proxy `<input type="checkbox">` ທີ່ເຊື່ອງໄວ້ເທົ່ານັ້ນ. | P0 |

---

## 6. Non-Functional Requirements

| Category | Benchmark / Constraint |
| --- | --- |
| **Accessibility** | ສອດຄ່ອງກັບ WAI-ARIA 1.2 & WAI-ARIA APG ຮູບແບບ Switch, Button (toggle), ແລະ Toolbar/Group; **0 ຂໍ້ລະເມີດ** ໃນການທົດສອບ `axe-core` ອັດຕະໂນມັດໃນທຸກຄອມໂພເນັນ ແລະ ທຸກສະຖານະ. |
| **SSR & Hydration** | ບໍ່ມີການເຂົ້າເຖິງ `window`, `document`, `navigator`, ຫຼື `matchMedia` ໃນລະຫວ່າງການປະເມີນຜົນໂມດູນ ຫຼື ການ render ຄອມໂພເນັນເບື້ອງຕົ້ນ; SSR HTML markup ທີ່ແນ່ນອນພ້ອມຄຳເຕືອນ hydration mismatch ເປັນສູນໃນ React 18/19, Vue 3, Svelte 5, ແລະ Next.js. |
| **Bundle Size** | ເຄົາລົບການກວດສອບ regression ໃນ `size-baseline.json` (`X31`): ເປົ້າໝາຍ `<= 3.5 KB` gzipped ສຳລັບ `@zealakit/toggle` ແລະ `<= 4.0 KB` gzipped ຕໍ່ adapter entry. |
| **Runtime Dependencies** | `dependencies: {}` ໃນທຸກ 5 ແພັກເກັດ; `@zealakit/ui-engine` (`^1.0.0-beta.2`) ແລະ framework runtimes ຖືກປະກາດຢ່າງເຂັ້ມງວດໃນ `peerDependencies`. |
| **Security & Static Safety** | ຜ່ານ `check:html-sinks` (ບໍ່ມີ `innerHTML`, `dangerouslySetInnerHTML`, `v-html`, `{@html`, `setAttribute("style")`, `eval`), `check:engine-usage`, `check:dom-private`, `check:isolation`, `check:file-names`. |
| **Browser & Runtime Support** | Node `>=20` ສຳລັບ SSR/tests; Chromium, Firefox, ແລະ Safari ລຸ້ນປັດຈຸບັນ (desktop & mobile touch) ສຳລັບພຶດຕິກຳ DOM/pointer/keyboard. |

---

## 7. In-Scope vs. Out-of-Scope Boundaries

| Area | In Scope (v1) | Out of Scope (v1 / Non-Goals) |
| --- | --- | --- |
| **Components** | `Switch` (+ `SwitchThumb`), `ToggleButton`, `ToggleGroup` (+ `ToggleGroupItem`). | `Checkbox` ແບບດັ້ງເດີມ (ທີ່ມີ 3 ສະຖານະ `indeterminate`), `RadioGroup` (`role="radiogroup"` ທີ່ປຸ່ມລູກສອນເລືອກອັດຕະໂນມັດ), `Tabs`, CSS indicator/glider ທີ່ມີ animation ຂອງ `SegmentedControl`. |
| **Styling & UI** | semantic DOM primitives ທີ່ບໍ່ມີ style, attributes `data-slot` / `data-state` / boolean `data-*`. | themes ໃນຕົວ, ໄຟລ໌ CSS, Tailwind presets, SVG icons, ຫຼື transition stylesheets. |
| **Form Support** | ການສົ່ງ `<form>` ແບບ native ຂອງ `Switch` (`FormData`), ການກວດສອບ `required`, `readOnly`, ແລະ `form.reset()`. | adapter wrappers ສຳລັບໄລບຣາຣີ form ໂດຍກົງ (React Hook Form, Zod, VeeValidate); ການເຂົ້າຮ່ວມ form ດ້ວຍ `<input>` ທີ່ເຊື່ອງໄວ້ຂອງ `ToggleGroup` (ເລື່ອນໄປ v1.1 ຖ້າມີຄວາມຕ້ອງການ). |
| **Navigation & Layout** | roving focus 1 ມິຕິ `horizontal` / `vertical` ສຳລັບ `ToggleGroup` ຜ່ານ `@zealakit/ui-engine/keyboard`, RTL `dir`, `wrap`, ການຂ້າມລາຍການທີ່ disabled. | ການນຳທາງລູກສອນແບບຕາຕະລາງ/ເມທຣິກ 2 ມິຕິ, ຄໍເລັກຊັນ `ToggleGroup` ແບບ virtualized (ໂໝດ index `count` + `getItemAt`), ການລາກເພື່ອຈັດລຳດັບລາຍການ toggle ໃໝ່. |
| **Frameworks** | Core (`@zealakit/toggle`), Vanilla, React (18/19), Vue (3.5+), Svelte (5.20+). | Angular, SolidJS, Qwik, ຫຼື Web Components adapters. |

---

## 8. Release Strategy & Phasing

| Phase | Deliverables | Exit Gate |
| --- | --- | --- |
| **Phase 1: Core & Vanilla Foundation** | ສ້າງໂຄງຮ່າງ monorepo 5 ແພັກເກັດ; ພັດທະນາ `@zealakit/toggle` (`switch`, `toggle-button`, `toggle-group`, `attributes`, `store`, `contract`, `dom/` ສ່ວນຕົວ) ແລະ `@zealakit/toggle-vanilla`; ຕັ້ງຄ່າສະຄຣິບກວດສອບຄວາມສອດຄ່ອງຂອງ repo (`check:*`). | `pnpm build`, `pnpm typecheck`, `tsconfig.pure.json`, ການທົດສອບ unit/DOM ຂອງ core + vanilla, ແລະ ທຸກສະຄຣິບ `check:*` ຜ່ານ. |
| **Phase 2: Framework Adapters & Parity** | ພັດທະນາ `@zealakit/toggle-react`, `@zealakit/toggle-vue` (TS `defineComponent` + `h()`), ແລະ `@zealakit/toggle-svelte` (Svelte 5 runes); ຂຽນ APG, hydration, ແລະ nesting matrices ຮ່ວມກັນໃນ `tests/step-1b/` ພ້ອມຊຸດທົດສອບ `axe-core`. | ທຸກແຖວໃນ APG matrix `covered` 100%, ຂໍ້ລະເມີດ `axe-core` 0 ຄັ້ງ, ການທົດສອບ hydration & nesting ຜ່ານໃນທຸກ 4 adapters. |
| **Phase 3: Examples, Docs & Beta Release** | ເພີ່ມ `examples/{react,vue,svelte,vanilla,nextjs}` ທີ່ແລ່ນໄດ້; ຂຽນ README EN/VI/CN ລະດັບ root ແລະ ລະດັບແພັກເກັດ ພ້ອມ `skills/` ສຳລັບຜູ້ໃຊ້; ບັນທຶກ `size-baseline.json`; ທົດລອງ pack/publish. | `pnpm check`, `pnpm readme:check`, `pnpm release:check`, ແລະ ການ build ຕົວຢ່າງຜ່ານ; ເຜີຍແຜ່ `v1.0.0-beta.1` ຂຶ້ນ npm. |

---

## 9. Success Criteria & Acceptance Benchmarks

1. **ຜ່ານດ່ານກວດສອບຄວາມສອດຄ່ອງຄົບຖ້ວນ (`pnpm check`):** ການ build, TypeScript typechecks (`tsconfig.json`, `tests/tsconfig.json`, `tsconfig.pure.json`), ການທົດສອບ unit & DOM ໃນທຸກ 5 ແພັກເກັດ, `oxlint`, `oxfmt --check`, `check:engine-usage`, `check:dom-private`, `check:html-sinks`, `check:internal-leak`, `check:file-names`, `check:isolation`, ແລະ `check:size-regression` ທັງໝົດອອກດ້ວຍລະຫັດ `0`.
2. **ຜ່ານດ່ານເອກະສານ ແລະ ການຈັດແພັກເກັດ (`pnpm readme:check` & `pnpm release:check`):** ກວດສອບຄວາມເທົ່າທຽມກັນຂອງ README EN/VI/CN ແລ້ວ; tarballs pack ໄດ້ຢ່າງສະອາດຜ່ານ `pnpm pack:packages` ໂດຍບໍ່ມີການຮົ່ວໄຫຼຂອງ path `src/dom/` (`NQ6`) ແລະ ບໍ່ມີການຮົ່ວໄຫຼຂອງ workspace protocol (`NS2`).
3. **ຄວາມເທົ່າທຽມກັນດ້ານພຶດຕິກຳ ແລະ ການເຂົ້າເຖິງ:**
   - 100% ຂອງແຖວໃນ `tests/step-1b/apg-matrix.json` ມີສະຖານະ `"covered"` ພ້ອມການທົດສອບທີ່ເຊື່ອມໂຍງໃນ Vanilla, React, Vue, ແລະ Svelte.
   - 100% ຂອງສະຖານະການສົ່ງ form ຂອງ `Switch`, ການກວດສອບຂໍ້ຈຳກັດ `required`, ການຮັກສາ `readOnly`, ແລະ `form.reset()` ຜ່ານໃນ `happy-dom` ແລະ browser E2E.
   - ບໍ່ມີຂໍ້ລະເມີດການເຂົ້າເຖິງ `axe-core` ໃນທຸກສະຖານະ default, active, disabled, read-only, invalid, ແລະ grouped.
4. **ຫຼັກຖານການບໍ່ມີ Dependency ແລະ ການແຍກຕົວ:** ທຸກ 5 manifest ທີ່ເຜີຍແຜ່ປະກາດ `"dependencies": {}` ແລະ ຜ່ານ `check:isolation` (`X36`).

---

## 10. Assumptions, Open Questions & Grounded Ecosystem References

### 10.1 Inspected Ecosystem References

- [`ui-engine/package.json`](../../../../ui-engine/package.json), [`ui-engine/src/index.ts`](../../../../ui-engine/src/index.ts), [`ui-engine/src/keyboard/roving-focus.ts`](../../../../ui-engine/src/keyboard/roving-focus.ts), [`ui-engine/src/announcer/announce.ts`](../../../../ui-engine/src/announcer/announce.ts), [`ui-engine/src/pointer/is-primary-pointer.ts`](../../../../ui-engine/src/pointer/is-primary-pointer.ts), [`ui-engine/specs/brd.md`](../../../../ui-engine/docs/specs/brd/brd.lo-LA.md), [`ui-engine/specs/ui-engine-spec.md`](../../../../ui-engine/docs/specs/ui-engine-spec/ui-engine-spec.lo-LA.md)
- [`disclosure/package.json`](../../../../disclosure/package.json), [`disclosure/.agents/AGENTS.md`](../../../../disclosure/.agents/AGENTS.md), [`disclosure/packages/core/package.json`](../../../../disclosure/packages/core/package.json), [`disclosure/packages/core/src/accordion-value.ts`](../../../../disclosure/packages/core/src/accordion-value.ts), [`disclosure/packages/react/src/accordion.tsx`](../../../../disclosure/packages/react/src/accordion.tsx), [`disclosure/packages/vue/src/accordion.ts`](../../../../disclosure/packages/vue/src/accordion.ts), [`disclosure/packages/svelte/src/accordion.svelte`](../../../../disclosure/packages/svelte/src/accordion.svelte), [`disclosure/packages/vanilla/src/create-disclosure.ts`](../../../../disclosure/packages/vanilla/src/create-disclosure.ts), [`disclosure/scripts/check-engine-usage.mjs`](../../../../disclosure/scripts/check-engine-usage.mjs), [`disclosure/scripts/check-dom-private.mjs`](../../../../disclosure/scripts/check-dom-private.mjs), [`disclosure/scripts/check-file-names.mjs`](../../../../disclosure/scripts/check-file-names.mjs), [`disclosure/scripts/check-isolation.mjs`](../../../../disclosure/scripts/check-isolation.mjs), [`disclosure/size-baseline.json`](../../../../disclosure/size-baseline.json)
- [`notice/packages/core/package.json`](../../../../notice/packages/core/package.json), [`notice/packages/core/src/attributes/names.ts`](../../../../notice/packages/core/src/attributes/names.ts)
- [`omniselect/packages/core/src/store/controllable.ts`](../../../../omniselect/packages/core/src/store/controllable.ts), [`omniselect/packages/core/src/store/store.ts`](../../../../omniselect/packages/core/src/store/store.ts), [`omniselect/packages/core/src/form.ts`](../../../../omniselect/packages/core/src/form.ts), [`omniselect/packages/react/src/select/root.tsx`](../../../../omniselect/packages/react/src/select/root.tsx)
- [`pattern-input/packages/core/package.json`](../../../../pattern-input/packages/core/package.json), [`pattern-input/packages/core/src/contract.ts`](../../../../pattern-input/packages/core/src/contract.ts), [`pattern-input/packages/core/src/otp/prop-getters.ts`](../../../../pattern-input/packages/core/src/otp/prop-getters.ts), [`pattern-input/packages/core/tsconfig.pure.json`](../../../../pattern-input/packages/core/tsconfig.pure.json)

### 10.2 Open Questions & Explicit Assumptions

1. **ຮູບແບບການເຜີຍແຜ່ແພັກເກັດ Core (Published Peer ທຽບກັບ Vendored Private Core):**
   - *ຄວາມແຕກຕ່າງທີ່ສັງເກດເຫັນ:* `disclosure/packages/core/package.json`, `notice/packages/core/package.json`, `overlay/packages/core/package.json`, ແລະ `pattern-input/packages/core/package.json` ທັງໝົດແມ່ນ `"private": false` ແລະ ຖືກປະກາດໃນ `peerDependencies` ຂອງ adapters (`"workspace:^"`), ໃນຂະນະທີ່ `disclosure/.agents/AGENTS.md` (ແລະ `datagrid/docs/brd.md`) ກ່າວເຖິງການ vendor private core ເຂົ້າໄປໃນ `dist/vendor/core`.
   - *ຂໍ້ສົມມຸດໃນ BRD ນີ້:* `@zealakit/toggle` ແມ່ນ `"private": false` ແລະ ຖືກລະບຸໃນ `peerDependencies` ຂອງ adapter (ກົງກັບ manifests `package.json` ຕົວຈິງຂອງ `pattern-input`, `notice`, `overlay`, ແລະ `disclosure`). ໃຫ້ຢືນຢັນກ່ອນການຈັດແພັກເກັດ Phase 3 ວ່າ `scripts/pack-packages.mjs` ຄວນຮັກສາ core ໃຫ້ເຜີຍແຜ່ ຫຼື vendor ມັນ.
2. **ການຕັ້ງຊື່ Attribute (`data-slot` ທຽບກັບ `data-part`, ຄ່າ Boolean Attribute):**
   - *ຄວາມແຕກຕ່າງທີ່ສັງເກດເຫັນ:* `disclosure` ແລະ `treeview` ໃຊ້ `data-slot="..."` ແລະ `""` (empty string) ສຳລັບ boolean attributes (`data-disabled=""`), ໃນຂະນະທີ່ `omniselect` ແລະ `notice` ໃຊ້ `data-part` / `data-notice-part` ແລະ `treeview` ໃຊ້ `"true"` ເທິງ `data-focus-visible`.
   - *ຂໍ້ສົມມຸດໃນ BRD ນີ້:* ກຳນົດມາດຕະຖານເປັນ `data-slot` (`switch`, `switch-thumb`, `toggle`, `toggle-group`, `toggle-group-item`) ແລະ empty string `""` (`boolAttr(v) => v ? "" : undefined`) ໃຫ້ກົງກັບ `disclosure` ແລະ `notice/packages/core/src/attributes/names.ts`.
3. **ຊື່ Option ການຍົກເລີກການເລືອກໃນໂໝດດ່ຽວຂອງ ToggleGroup:**
   - *ຄວາມບໍ່ຊັດເຈນທີ່ສັງເກດເຫັນ:* `disclosure` ຕັ້ງຊື່ flag ການປິດໂໝດດ່ຽວວ່າ `collapsible?: boolean` (ສະເພາະສຳລັບ Accordions). ສຳລັບ `ToggleGroup`, `deselectable?: boolean` (ຫຼື `allowEmpty?: boolean`) ຈະແຈ້ງກວ່າສຳລັບປຸ່ມທີ່ບໍ່ແມ່ນ accordion. `spec.md` ເລືອກໃຊ້ `deselectable?: boolean` (ຄ່າເລີ່ມຕົ້ນ `true`); ໃຫ້ຢືນຢັນຊື່ prop ສຸດທ້າຍກ່ອນ v1.0.
4. **ການເຂົ້າຮ່ວມ Form ຂອງ ToggleGroup:**
   - *ຂໍ້ສົມມຸດ:* `Switch` ຮວມເອົາການສົ່ງ `<form>` ດ້ວຍ hidden-input ຢ່າງສົມບູນ, ການກວດສອບ, ແລະ ການ reset ໃນ v1. ການສົ່ງ form ຂອງ `ToggleGroup` (ຜ່ານ `<input>` ທີ່ເຊື່ອງໄວ້ເມື່ອລະບຸ `name`) ແມ່ນເລື່ອນໄປ v1.1 ນອກຈາກຈະຖືກຈັດລຳດັບຄວາມສຳຄັນເຂົ້າໃນ Phase 2.
