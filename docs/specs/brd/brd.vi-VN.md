# Business Requirements Document (BRD) — `@zealakit/toggle`

## 1. Document Metadata & Release Context

| Trường | Giá trị |
| --- | --- |
| **Sản phẩm** | Zealakit Toggle (`github.com/zealakit/toggle`) |
| **Cấu trúc kho mã nguồn** | Monorepo 5 gói pnpm (`packages/core`, `packages/vanilla`, `packages/react`, `packages/vue`, `packages/svelte`) |
| **Gói lõi** | `@zealakit/toggle` (`packages/core`, `"private": false`, nhân không phụ thuộc framework & prop getters) |
| **Các gói Adapter** | `@zealakit/toggle-vanilla`, `@zealakit/toggle-react`, `@zealakit/toggle-vue`, `@zealakit/toggle-svelte` |
| **Engine Peer bắt buộc** | `@zealakit/ui-engine` (`^1.0.0-beta.2`, chỉ dùng các điểm vào công khai; không import `/internal`) |
| **Nền tảng Runtime & Công cụ** | Node `>=20`, `pnpm@12.18.0`, chỉ ESM (`"type": "module"`), TypeScript `^6.0.3`, `"sideEffects": false` (Svelte: `["**/*.svelte"]`), giấy phép MIT |
| **Nền tảng Lint / Format / Test** | `oxlint`, `oxfmt`, `node --test` + `happy-dom` (kiểm thử trên `dist/` đã build), `axe-core` |
| **Trạng thái tài liệu** | Bản nháp v1.0 — Nền tảng Kiến trúc & Yêu cầu |

---

## 2. Executive Summary & Problem Statement

### 2.1 Executive Summary

**Zealakit Toggle** (`toggle`) là mô-đun điều khiển UI headless trong hệ sinh thái Zealakit dành riêng cho **chuyển đổi trạng thái tức thì** và **duy trì lựa chọn đang kích hoạt**. Mô-đun cung cấp ba thành phần cơ bản gắn kết—**Switch**, **Toggle Button**, và **Toggle Group**—được xây dựng trên một phần lõi dùng chung không phụ thuộc framework (`@zealakit/toggle`) và được cung cấp thông qua các adapter chuẩn mực cho Vanilla JS/HTML, React, Vue 3, và Svelte 5.

Nhất quán với mọi gói cùng hệ sinh thái Zealakit (`disclosure`, `notice`, `overlay`, `omniselect`, `pattern-input`, `treeview`), `toggle` tách biệt máy trạng thái hành vi, điều hướng bàn phím và ngữ nghĩa WAI-ARIA khỏi phần trình bày trực quan, đồng thời sử dụng `@zealakit/ui-engine` hoàn toàn dưới dạng `peerDependency`.

### 2.2 Problem Statement

Các nhóm phát triển ứng dụng và người duy trì design system liên tục gặp phải những lỗi tinh vi về tính đúng đắn, khả năng truy cập (accessibility) và khả năng bảo trì khi tự triển khai switch và nhóm nút bật/tắt hoặc sử dụng các thẻ nhập liệu gốc của trình duyệt:

1. **Hạn chế của Checkbox gốc đối với Switch:**
   - Các phần tử `<input type="checkbox">` tiêu chuẩn không truyền đạt ngữ nghĩa `role="switch"` một cách nhất quán trên các công nghệ hỗ trợ nếu thiếu vai trò ARIA tường minh, và cũng không tuân thủ thuộc tính HTML `readonly` (checkbox gốc bỏ qua `readonly` và vẫn đổi trạng thái khi nhấp).
   - Việc tạo kiểu cho checkbox gốc trên các trình duyệt đòi hỏi các thủ thuật CSS `appearance: none` dễ vỡ hoặc các phần tử giả bị ẩn làm hỏng vòng tiêu điểm (focus ring), vùng chạm cảm ứng và khả năng hiển thị trong cây trình đọc màn hình.
2. **Đánh đồng giữa Lựa chọn Bền vững và Trạng thái Tương tác Tạm thời:**
   - Các nút bật/tắt `<button>` tự chế thường nhầm lẫn giữa **trạng thái kích hoạt bền vững** (`aria-pressed="true"`) với **trạng thái nhấn con trỏ/bàn phím tạm thời** (`:active` / `data-pressed`) hoặc **trạng thái di chuột** (`data-hovered`), dẫn đến kẹt kiểu hover trên thiết bị cảm ứng, thông báo sai lệch trên trình đọc màn hình và bật/tắt hai lần ngoài ý muốn khi `Space` hoặc `Enter` kích hoạt cả `keydown` lẫn `click` gốc hoặc lặp lại liên tục khi giữ phím.
3. **Quy tắc Bàn phím & Lựa chọn Phân mảnh trong Nhóm Nút:**
   - Các thanh công cụ theo nhóm và bộ chuyển đổi phân đoạn thường phải tự viết lại roving `tabindex`, đảo ngược phím mũi tên RTL, nhảy `Home`/`End`, bỏ qua mục bị vô hiệu hóa và quy tắc chọn đơn so với chọn nhiều—dẫn đến hành vi không nhất quán giữa các thành phần và trùng lặp các trình lắng nghe focus/modality ở cấp trang.
4. **Lệch chuẩn Giữa các Framework:**
   - Việc duy trì các bản triển khai riêng biệt cho React, Vue, Svelte và HTML tĩnh mà không có một nhân chung độc lập framework gây ra sự sai khác ở các trường hợp biên (chuyển đổi giữa controlled và uncontrolled, hành vi reset biểu mẫu, cơ chế chặn khi đang gõ bộ gõ IME).

---

## 3. Ecosystem Alignment & Value Proposition

### 3.1 Alignment with `@zealakit/ui-engine` and Sibling Repositories

Kho mã nguồn `toggle` được thiết kế ngay từ đầu để tuân thủ các quy tắc kiến trúc được thiết lập trong [`ui-engine/specs/brd.md`](../../../../ui-engine/docs/specs/brd/brd.vi-VN.md), [`ui-engine/specs/ui-engine-spec.md`](../../../../ui-engine/docs/specs/ui-engine-spec/ui-engine-spec.vi-VN.md), và các monorepo thành phần cùng hệ sinh thái (`disclosure`, `notice`, `overlay`, `omniselect`, `pattern-input`, `treeview`):

- **Hợp đồng Peer Tầng-0 Nghiêm ngặt (`NS1`, `X23`):** Mọi gói được xuất bản trong `toggle` đều khai báo `@zealakit/ui-engine` (`^1.0.0-beta.2`) trong `peerDependencies` (và `devDependencies` để build/test cục bộ) và giữ `"dependencies": {}`. Vì `toggle` chỉ sử dụng các điểm vào công khai của `@zealakit/ui-engine` (`.`, `./keyboard`, `./pointer`) và không bao giờ import `@zealakit/ui-engine/internal`, nên tránh được việc ghim phiên bản beta chính xác (`X23`) và chia sẻ gọn gàng ID toàn trang, theo dõi modality và thông báo live-region.
- **Cô lập Thành phần (`X36`):** `toggle` không bao giờ import, đóng gói hoặc tham chiếu bất kỳ gói thành phần UI `@zealakit/*` nào khác (`disclosure`, `overlay`, `omniselect`, `notice`, `pattern-input`, `chrono`, `datagrid`, `treeview`, `quill`).
- **Cấu trúc Năm gói & Ranh giới DOM Riêng tư (`NQ6`):** Tuân theo cấu trúc workspace chuẩn `packages/{core,vanilla,react,vue,svelte}`. Các máy trạng thái thuần túy, mô hình giá trị và prop getters nằm trong `@zealakit/toggle` (`packages/core`), trong khi các hàm trợ giúp gắn kết DOM mệnh lệnh nằm riêng tư dưới `packages/core/src/dom/` (không bao giờ được phơi bày trong `exports` hay `files`, được xác minh bởi `check:dom-private`).
- **Đặt tên & Vệ sinh Mã nguồn (`X30`, `NS3`):** Mọi tệp và thư mục mã nguồn đều dùng `kebab-case` (các tệp thành phần `.svelte` được miễn trừ theo `X30`); TypeScript dùng bí danh `type` (không dùng `interface`), `import type`, chỉ định ESM `.js` tường minh và không có điểm chèn HTML/CSS nào (`NS3`).

### 3.2 Value Proposition Across the Ecosystem

1. **Kỹ thuật Có thể Dự đoán:** Các lập trình viên và AI coding agent khi chuyển giữa `disclosure`, `pattern-input`, `omniselect`, và `toggle` đều gặp cùng cấu trúc thư mục, quy ước `createControllable` / `createStore`, hợp đồng thuộc tính `data-slot` / `data-state` và các cổng kiểm tra tự động `pnpm check`.
2. **Tự do Trực quan (100% Headless):** `toggle` không phát hành bất kỳ CSS trực quan, màu sắc, biểu tượng hay quy tắc bố cục nào. Người dùng tạo kiểu cho thành phần bằng bất kỳ chiến lược CSS nào (Tailwind, CSS Modules, bộ chọn CSS thuần nhắm vào `[data-slot]` và `[data-state]`, hoặc biến CSS) và bất kỳ thư viện chuyển động/hoạt ảnh nào.
3. **Khả năng Truy cập Mặc định:** Mọi điều khiển đều mã hóa sẵn ngữ nghĩa WAI-ARIA Authoring Practices Guide (APG), mô hình tương tác bàn phím, `data-focus-visible` nhận biết modality, an toàn bộ gõ IME và hỗ trợ xác thực/reset biểu mẫu HTML tiêu chuẩn ngay từ đầu.

---

## 4. Target Users & Primary Use Cases

### 4.1 Target Personas

| Đối tượng | Nhu cầu & Mục tiêu |
| --- | --- |
| **Kiến trúc sư Design System** | Một phần lõi không phụ thuộc framework, không có dependency ngoài, chuyển đổi trạng thái tất định và hợp đồng tạo kiểu `data-*` nghiêm ngặt hỗ trợ các lớp bọc React, Vue, Svelte và HTML tĩnh mà không bị lệch hành vi. |
| **Kỹ sư Frontend Sản phẩm** | Các thành phần cơ bản Switch, Toggle Button và Toggle Group có sẵn khả năng truy cập, suy luận kiểu TypeScript, trải nghiệm controlled/uncontrolled thuận tiện và tích hợp `<form>` HTML đáng tin cậy. |
| **AI Coding Agents** | Hợp đồng prop rõ ràng, mã lỗi tường minh, máy trạng thái tất định và các cổng kiểm tra tuân thủ tự động (`check:engine-usage`, `check:dom-private`, `check:isolation`, `check:file-names`). |

### 4.2 Primary Use Cases

1. **Công tắc Cài đặt, Chế độ & Hiển thị (`Switch`):**
   - Các cài đặt nhị phân tức thì (ví dụ: Chế độ tối, Bật thông báo, Hiển thị đường lưới, Tự động lưu) nơi việc bật/tắt có hiệu lực ngay lập tức mà không cần nút "Lưu".
   - Xem trước quyền/chính sách ở chế độ chỉ đọc (`readOnly`) vẫn giữ khả năng lấy tiêu điểm bằng bàn phím để kiểm tra trong khi ngăn chặn thay đổi trạng thái.
   - Các cờ đồng ý hoặc bắt buộc dạng boolean bên trong thẻ `<form>` HTML tiêu chuẩn hỗ trợ gửi `FormData`, xác thực ràng buộc gốc (`required`) và `form.reset()`.
2. **Hành động Thanh công cụ & Nút Trạng thái Bền vững (`ToggleButton`):**
   - Các hành động định dạng văn bản giàu nội dung / canvas (Đậm, Nghiêng, Ghim, Tắt tiếng, Đánh dấu, Xem trước trực tiếp) nơi nút duy trì trạng thái kích hoạt cả về mặt trực quan lẫn ngữ nghĩa (`aria-pressed="true"`) cho đến khi được nhấn lại.
   - Tạo kiểu vi tương tác tách biệt cho các trạng thái di chuột, đang nhấn, đang lấy tiêu điểm (`data-focus-visible`) và bị vô hiệu hóa.
3. **Bộ chuyển Chế độ xem, Bộ lọc & Nhóm Định dạng (`ToggleGroup`):**
   - **Chọn đơn (bắt buộc có lựa chọn kích hoạt):** Bộ chuyển chế độ xem (Danh sách / Lưới / Bảng) hoặc điều khiển căn lề (Trái / Giữa / Phải) nơi luôn phải có một tùy chọn đang kích hoạt (`deselectable: false`).
   - **Chọn đơn (tùy chọn bỏ chọn):** Bộ lọc nhanh sắp xếp hoặc đơn tiêu chí nơi nhấp vào mục đang kích hoạt sẽ xóa lựa chọn về `null` (`deselectable: true`).
   - **Chọn nhiều:** Thanh công cụ định dạng (Đậm + Nghiêng + Gạch chân) hoặc thanh lọc đa thẻ nơi có thể có không, một hoặc nhiều mục được kích hoạt đồng thời.

---

## 5. Scope & Core Functional Requirements

### 5.1 Switch (`Switch`, `SwitchThumb`)

| ID | Yêu cầu | Mức độ ưu tiên |
| --- | --- | --- |
| `BR-SW-01` | Hỗ trợ cả hai chế độ trạng thái **controlled** (`checked` + `onCheckedChange`) và **uncontrolled** (`defaultChecked`, mặc định là `false`), cảnh báo ở chế độ dev nếu thành phần chuyển đổi giữa hai chế độ trong vòng đời. | P0 |
| `BR-SW-02` | Phơi bày `role="switch"` và `aria-checked="true" \| "false"` trên phần tử gốc `<button type="button">` (không bao giờ gửi `<form>` bao ngoài khi nhấn `Enter` hoặc `Space`). | P0 |
| `BR-SW-03` | Hỗ trợ `disabled` (không tương tác, loại khỏi thứ tự tab, loại khỏi `FormData`, đặt `disabled` và `data-disabled`) và `readOnly` (vẫn lấy tiêu điểm bằng bàn phím trong thứ tự tab, đặt `aria-readonly="true"` và `data-readonly`, bỏ qua thao tác bật/tắt của người dùng, và **vẫn tham gia vào `FormData`**). | P0 |
| `BR-SW-04` | Hỗ trợ trạng thái `required` và `invalid` (`aria-required`, `aria-invalid`, `data-required`, `data-invalid`), xóa lỗi xác thực nội bộ khi người dùng chuyển sang trạng thái hợp lệ trong khi vẫn giữ nguyên các prop `invalid` được điều khiển từ bên ngoài. | P0 |
| `BR-SW-05` | Hỗ trợ đầy đủ tương tác bàn phím: di chuyển tiêu điểm `Tab` / `Shift+Tab`, bật/tắt bằng `Space` và `Enter` (một lần mỗi lần nhấn; bỏ qua `event.repeat` và khi đang gõ bộ gõ IME), và nhấp chuột qua liên kết `<label>`. | P0 |
| `BR-SW-06` | Cung cấp tích hợp `<form>` HTML đầy đủ khi `name`, `required`, hoặc `form` được truyền vào thông qua một `<input type="checkbox">` gốc ẩn trực quan được đồng bộ với `checked`, `value` (mặc định `"on"`), `disabled`, `required`, và `form`, cùng với tự động khôi phục về `defaultChecked` khi phần tử cha kích hoạt `form.reset()`. | P0 |
| `BR-SW-07` | Hỗ trợ tùy chọn thông báo trạng thái lịch sự cho trình đọc màn hình khi bật/tắt thông qua `announce()` của `@zealakit/ui-engine` mà không tạo live region riêng cho từng thành phần. | P1 |
| `BR-SW-08` | Phơi bày nhất quán trên tất cả adapter các thuộc tính tương tác tạm thời (`data-hovered`, `data-pressed`, `data-focus-visible`) và thuộc tính trạng thái bền vững (`data-state="checked" \| "unchecked"`, `data-checked` hoặc hợp đồng tương đương đã tài liệu hóa). | P0 |

### 5.2 Toggle Button (`ToggleButton`)

| ID | Yêu cầu | Mức độ ưu tiên |
| --- | --- | --- |
| `BR-TB-01` | Hỗ trợ trạng thái kích hoạt nhị phân ở cả chế độ **controlled** (`pressed` + `onPressedChange`) và **uncontrolled** (`defaultPressed`, mặc định là `false`). | P0 |
| `BR-TB-02` | Kết xuất `<button type="button">` gốc với `aria-pressed="true" \| "false"` và `data-state="on" \| "off"`, giữ nguyên trạng thái kích hoạt cho đến khi được nhấp/kích hoạt lại hoặc thay đổi bằng mã nguồn. | P0 |
| `BR-TB-03` | Tách biệt rõ ràng lựa chọn bền vững (`data-state="on" \| "off"`) khỏi các trạng thái tương tác tạm thời: `data-hovered` (chỉ con trỏ không phải cảm ứng, xóa khi `pointerleave`/`disabled`), `data-pressed` (chỉ khi đang giữ con trỏ/phím, xóa khi thả/hủy/blur), `data-focus-visible` (modality bàn phím qua `@zealakit/ui-engine`), và `data-disabled`. | P0 |
| `BR-TB-04` | Hỗ trợ trạng thái `disabled` (`disabled`, `data-disabled`), chặn kích hoạt bằng con trỏ và bàn phím đồng thời đặt lại ngay lập tức các cờ hover/press tạm thời khi chuyển sang vô hiệu hóa. | P0 |
| `BR-TB-05` | Hỗ trợ kích hoạt bàn phím có thể dự đoán (tiêu điểm `Tab`, bật/tắt một lần mỗi lần nhấn `Space` và `Enter`, bảo vệ khỏi bộ gõ IME, tôn trọng `event.defaultPrevented`). | P0 |
| `BR-TB-06` | Hỗ trợ tùy chọn/callback thông báo cho trình đọc màn hình qua `announce()` của `@zealakit/ui-engine`. | P1 |

### 5.3 Toggle Group (`ToggleGroup`, `ToggleGroupItem`)

| ID | Yêu cầu | Mức độ ưu tiên |
| --- | --- | --- |
| `BR-TG-01` | Cung cấp mô hình lựa chọn dùng chung trên các nút `ToggleGroupItem` theo nhóm với hai chế độ phân biệt: `type="single"` (`string \| null`) và `type="multiple"` (`string[]`). | P0 |
| `BR-TG-02` | Ở chế độ `single`, hỗ trợ cả **tùy chọn bỏ chọn** (`deselectable: true`, mặc định—nhấn vào mục đang kích hoạt sẽ đặt giá trị về `null`) và **bắt buộc có lựa chọn kích hoạt** (`deselectable: false`—nhấn vào mục đang kích hoạt vẫn giữ nó được chọn; nhấn mục khác sẽ chuyển lựa chọn sang mục đó). | P0 |
| `BR-TG-03` | Ở chế độ `multiple`, nhấn một mục chưa kích hoạt sẽ thêm giá trị của nó vào cuối; nhấn một mục đang kích hoạt sẽ loại bỏ giá trị của nó trong khi vẫn bảo toàn thứ tự tương đối của các giá trị đang chọn còn lại. | P0 |
| `BR-TG-04` | Hỗ trợ `orientation="horizontal"` (mặc định) và `orientation="vertical"`, phơi bày `data-orientation` trên nhóm và các mục, đồng thời gắn các phím mũi tên tương ứng (`ArrowLeft`/`ArrowRight` cho chiều ngang có hỗ trợ RTL `dir`, `ArrowUp`/`ArrowDown` cho chiều dọc). | P0 |
| `BR-TG-05` | Triển khai điều hướng bàn phím roving `tabindex` dựa trên `@zealakit/ui-engine/keyboard` (`createRovingFocus`), đảm bảo: một điểm dừng `Tab` duy nhất cho cả nhóm, phím mũi tên di chuyển tiêu điểm (không chọn), bỏ qua các mục bị vô hiệu hóa, `Home`/`End` nhảy tới mục khả dụng đầu/cuối, và quay vòng ở hai đầu có thể cấu hình qua `wrap` (mặc định `true`). | P0 |
| `BR-TG-06` | Hỗ trợ cả `disabled` cấp nhóm (vô hiệu hóa mọi mục và chặn thay đổi của nhóm) và `disabled` cấp mục (chặn mục đó và loại khỏi điều hướng roving). | P0 |
| `BR-TG-07` | Phơi bày `role="group"` trên `ToggleGroup` và ngữ nghĩa mục (`aria-pressed` + `data-state="on" \| "off"`, hoặc căn chỉnh APG tường minh như quy định trong `spec.md`) trên `ToggleGroupItem`. | P0 |
| `BR-TG-08` | Duy trì thứ tự trực quan trong DOM cho việc điều hướng ngay cả khi các mục được gắn kết, gỡ bỏ, sắp xếp lại hoặc bật/tắt trạng thái `disabled` động. | P0 |

### 5.4 Headless Architecture & Cross-Framework Parity

| ID | Yêu cầu | Mức độ ưu tiên |
| --- | --- | --- |
| `BR-ARC-01` | `@zealakit/toggle` (`packages/core`) chứa toàn bộ máy trạng thái, hàm giảm giá trị, trình xác thực tùy chọn và prop getters mà không có bất kỳ import framework nào cùng điểm vào lõi không có DOM (vượt qua `tsconfig.pure.json`). | P0 |
| `BR-ARC-02` | Mỗi adapter framework (`vanilla`, `react`, `vue`, `svelte`) phơi bày các thành phần cơ bản chuẩn mực (hooks/components/composables/runes/trình gắn kết DOM khai báo) dựa trên `@zealakit/toggle`. | P0 |
| `BR-ARC-03` | Mọi adapter đều triển khai giống hệt nhau các hợp đồng thuộc tính `data-*`, thuộc tính ARIA, điều hướng bàn phím và hành vi trường hợp biên được xác minh bởi ma trận dùng chung (`tests/step-1b/`). | P0 |
| `BR-ARC-04` | Không phát hành bất kỳ tệp CSS trực quan, token chủ đề hay tài nguyên biểu tượng nào. Chỉ duy nhất đối tượng cấu trúc `visuallyHiddenStyle` được phép sử dụng cho `<input type="checkbox">` ẩn làm proxy biểu mẫu. | P0 |

---

## 6. Non-Functional Requirements

| Danh mục | Chuẩn mực / Ràng buộc |
| --- | --- |
| **Khả năng truy cập** | Tuân thủ WAI-ARIA 1.2 & các mẫu Switch, Button (toggle) và Toolbar/Group của WAI-ARIA APG; **0 vi phạm** trong kiểm thử `axe-core` tự động trên mọi thành phần và trạng thái. |
| **SSR & Hydration** | Không truy cập `window`, `document`, `navigator`, hoặc `matchMedia` trong quá trình đánh giá mô-đun hoặc kết xuất thành phần ban đầu; mã HTML SSR tất định với không có cảnh báo lệch hydration trên React 18/19, Vue 3, Svelte 5, và Next.js. |
| **Kích thước Gói** | Tuân thủ kiểm tra hồi quy `size-baseline.json` (`X31`): mục tiêu `<= 3.5 KB` gzipped cho `@zealakit/toggle` và `<= 4.0 KB` gzipped cho mỗi điểm vào adapter. |
| **Phụ thuộc Runtime** | `dependencies: {}` trên cả 5 gói; `@zealakit/ui-engine` (`^1.0.0-beta.2`) và runtime của các framework chỉ được khai báo trong `peerDependencies`. |
| **Bảo mật & An toàn Tĩnh** | Vượt qua `check:html-sinks` (không có `innerHTML`, `dangerouslySetInnerHTML`, `v-html`, `{@html`, `setAttribute("style")`, `eval`), `check:engine-usage`, `check:dom-private`, `check:isolation`, `check:file-names`. |
| **Hỗ trợ Trình duyệt & Runtime** | Node `>=20` cho SSR/kiểm thử; các trình duyệt Chromium, Firefox và Safari phiên bản mới (máy tính để bàn & cảm ứng di động) cho hành vi DOM/con trỏ/bàn phím. |

---

## 7. In-Scope vs. Out-of-Scope Boundaries

| Lĩnh vực | Trong phạm vi (v1) | Ngoài phạm vi (v1 / Phi mục tiêu) |
| --- | --- | --- |
| **Thành phần** | `Switch` (+ `SwitchThumb`), `ToggleButton`, `ToggleGroup` (+ `ToggleGroupItem`). | `Checkbox` cổ điển (với ba trạng thái `indeterminate`), `RadioGroup` (`role="radiogroup"` nơi phím mũi tên tự động chọn), `Tabs`, CSS chỉ báo trượt/hoạt ảnh của `SegmentedControl`. |
| **Tạo kiểu & UI** | Các thành phần DOM ngữ nghĩa không kiểu dáng, thuộc tính `data-slot` / `data-state` / boolean `data-*`. | Chủ đề dựng sẵn, tệp CSS, cấu hình sẵn Tailwind, biểu tượng SVG hoặc stylesheet hiệu ứng chuyển tiếp. |
| **Hỗ trợ Biểu mẫu** | Gửi `<form>` gốc của `Switch` (`FormData`), xác thực `required`, `readOnly`, và `form.reset()`. | Các lớp bọc adapter thư viện biểu mẫu bên thứ nhất (React Hook Form, Zod, VeeValidate); tham gia biểu mẫu bằng `<input>` ẩn cho `ToggleGroup` (dời sang v1.1 nếu có nhu cầu). |
| **Điều hướng & Bố cục** | Tiêu điểm roving 1 chiều `horizontal` / `vertical` cho `ToggleGroup` qua `@zealakit/ui-engine/keyboard`, RTL `dir`, `wrap`, bỏ qua mục vô hiệu hóa. | Điều hướng mũi tên lưới/ma trận 2 chiều, tập hợp `ToggleGroup` ảo hóa (chế độ chỉ mục `count` + `getItemAt`), kéo để sắp xếp lại các mục bật/tắt. |
| **Frameworks** | Core (`@zealakit/toggle`), Vanilla, React (18/19), Vue (3.5+), Svelte (5.20+). | Adapter cho Angular, SolidJS, Qwik, hoặc Web Components. |

---

## 8. Release Strategy & Phasing

| Giai đoạn | Sản phẩm bàn giao | Cổng hoàn thành |
| --- | --- | --- |
| **Giai đoạn 1: Nền tảng Core & Vanilla** | Khởi tạo monorepo 5 gói; triển khai `@zealakit/toggle` (`switch`, `toggle-button`, `toggle-group`, `attributes`, `store`, `contract`, `dom/` riêng tư) và `@zealakit/toggle-vanilla`; thiết lập các script kiểm tra tuân thủ của kho (`check:*`). | `pnpm build`, `pnpm typecheck`, `tsconfig.pure.json`, kiểm thử đơn vị/DOM cho core + vanilla, và toàn bộ script `check:*` đều đạt. |
| **Giai đoạn 2: Adapter Framework & Tính tương đồng** | Triển khai `@zealakit/toggle-react`, `@zealakit/toggle-vue` (TS `defineComponent` + `h()`), và `@zealakit/toggle-svelte` (Svelte 5 runes); viết ma trận APG, hydration và lồng nhau dùng chung trong `tests/step-1b/` cùng bộ kiểm thử `axe-core`. | 100% các hàng ma trận APG đạt trạng thái `covered`, 0 vi phạm `axe-core`, kiểm thử hydration & lồng nhau đạt trên cả 4 adapter. |
| **Giai đoạn 3: Ví dụ, Tài liệu & Phát hành Beta** | Thêm các ví dụ chạy được `examples/{react,vue,svelte,vanilla,nextjs}`; viết README gốc + từng gói bản EN/VI/CN và `skills/` cho người dùng; ghi nhận `size-baseline.json`; chạy thử nghiệm đóng gói/xuất bản. | `pnpm check`, `pnpm readme:check`, `pnpm release:check`, và build các ví dụ đều đạt; xuất bản `v1.0.0-beta.1` lên npm. |

---

## 9. Success Criteria & Acceptance Benchmarks

1. **Vượt qua Toàn bộ Cổng Tuân thủ (`pnpm check`):** Build, kiểm tra kiểu TypeScript (`tsconfig.json`, `tests/tsconfig.json`, `tsconfig.pure.json`), kiểm thử đơn vị & DOM trên cả 5 gói, `oxlint`, `oxfmt --check`, `check:engine-usage`, `check:dom-private`, `check:html-sinks`, `check:internal-leak`, `check:file-names`, `check:isolation`, và `check:size-regression` đều thoát với mã `0`.
2. **Vượt qua Cổng Tài liệu & Đóng gói (`pnpm readme:check` & `pnpm release:check`):** Xác minh tính tương đồng README EN/VI/CN; các tệp tarball đóng gói sạch qua `pnpm pack:packages` với không có đường dẫn `src/dom/` bị rò rỉ (`NQ6`) và không có rò rỉ giao thức workspace (`NS2`).
3. **Tính tương đồng Hành vi & Khả năng truy cập:**
   - 100% các hàng trong `tests/step-1b/apg-matrix.json` có trạng thái `"covered"` với các bài kiểm thử được ánh xạ trong Vanilla, React, Vue, và Svelte.
   - 100% các kịch bản gửi biểu mẫu `Switch`, xác thực ràng buộc `required`, bảo toàn `readOnly`, và `form.reset()` đều vượt qua trong `happy-dom` và E2E trình duyệt.
   - Không có vi phạm khả năng truy cập `axe-core` nào trên mọi trạng thái mặc định, kích hoạt, vô hiệu hóa, chỉ đọc, không hợp lệ và theo nhóm.
4. **Chứng minh Không Phụ thuộc & Cô lập:** Cả 5 manifest được xuất bản đều khai báo `"dependencies": {}` và vượt qua `check:isolation` (`X36`).

---

## 10. Assumptions, Open Questions & Grounded Ecosystem References

### 10.1 Inspected Ecosystem References

- [`ui-engine/package.json`](../../../../ui-engine/package.json), [`ui-engine/src/index.ts`](../../../../ui-engine/src/index.ts), [`ui-engine/src/keyboard/roving-focus.ts`](../../../../ui-engine/src/keyboard/roving-focus.ts), [`ui-engine/src/announcer/announce.ts`](../../../../ui-engine/src/announcer/announce.ts), [`ui-engine/src/pointer/is-primary-pointer.ts`](../../../../ui-engine/src/pointer/is-primary-pointer.ts), [`ui-engine/specs/brd.md`](../../../../ui-engine/docs/specs/brd/brd.vi-VN.md), [`ui-engine/specs/ui-engine-spec.md`](../../../../ui-engine/docs/specs/ui-engine-spec/ui-engine-spec.vi-VN.md)
- [`disclosure/package.json`](../../../../disclosure/package.json), [`disclosure/.agents/AGENTS.md`](../../../../disclosure/.agents/AGENTS.md), [`disclosure/packages/core/package.json`](../../../../disclosure/packages/core/package.json), [`disclosure/packages/core/src/accordion-value.ts`](../../../../disclosure/packages/core/src/accordion-value.ts), [`disclosure/packages/react/src/accordion.tsx`](../../../../disclosure/packages/react/src/accordion.tsx), [`disclosure/packages/vue/src/accordion.ts`](../../../../disclosure/packages/vue/src/accordion.ts), [`disclosure/packages/svelte/src/accordion.svelte`](../../../../disclosure/packages/svelte/src/accordion.svelte), [`disclosure/packages/vanilla/src/create-disclosure.ts`](../../../../disclosure/packages/vanilla/src/create-disclosure.ts), [`disclosure/scripts/check-engine-usage.mjs`](../../../../disclosure/scripts/check-engine-usage.mjs), [`disclosure/scripts/check-dom-private.mjs`](../../../../disclosure/scripts/check-dom-private.mjs), [`disclosure/scripts/check-file-names.mjs`](../../../../disclosure/scripts/check-file-names.mjs), [`disclosure/scripts/check-isolation.mjs`](../../../../disclosure/scripts/check-isolation.mjs), [`disclosure/size-baseline.json`](../../../../disclosure/size-baseline.json)
- [`notice/packages/core/package.json`](../../../../notice/packages/core/package.json), [`notice/packages/core/src/attributes/names.ts`](../../../../notice/packages/core/src/attributes/names.ts)
- [`omniselect/packages/core/src/store/controllable.ts`](../../../../omniselect/packages/core/src/store/controllable.ts), [`omniselect/packages/core/src/store/store.ts`](../../../../omniselect/packages/core/src/store/store.ts), [`omniselect/packages/core/src/form.ts`](../../../../omniselect/packages/core/src/form.ts), [`omniselect/packages/react/src/select/root.tsx`](../../../../omniselect/packages/react/src/select/root.tsx)
- [`pattern-input/packages/core/package.json`](../../../../pattern-input/packages/core/package.json), [`pattern-input/packages/core/src/contract.ts`](../../../../pattern-input/packages/core/src/contract.ts), [`pattern-input/packages/core/src/otp/prop-getters.ts`](../../../../pattern-input/packages/core/src/otp/prop-getters.ts), [`pattern-input/packages/core/tsconfig.pure.json`](../../../../pattern-input/packages/core/tsconfig.pure.json)

### 10.2 Open Questions & Explicit Assumptions

1. **Mô hình Xuất bản Gói Lõi (Peer Được Xuất bản so với Lõi Riêng tư Được Nhúng):**
   - *Biến thể đã quan sát:* `disclosure/packages/core/package.json`, `notice/packages/core/package.json`, `overlay/packages/core/package.json`, và `pattern-input/packages/core/package.json` đều đặt `"private": false` và được khai báo trong `peerDependencies` của các adapter (`"workspace:^"`), trong khi `disclosure/.agents/AGENTS.md` (và `datagrid/docs/brd.md`) đề cập đến việc nhúng lõi riêng tư vào `dist/vendor/core`.
   - *Giả định trong BRD này:* `@zealakit/toggle` đặt `"private": false` và được liệt kê trong `peerDependencies` của adapter (khớp với các tệp `package.json` thực tế của `pattern-input`, `notice`, `overlay`, và `disclosure`). Cần xác nhận trước khi đóng gói Giai đoạn 3 xem `scripts/pack-packages.mjs` nên giữ gói lõi được xuất bản hay nhúng vào bên trong.
2. **Đặt tên Thuộc tính (`data-slot` so với `data-part`, Giá trị Thuộc tính Boolean):**
   - *Biến thể đã quan sát:* `disclosure` và `treeview` dùng `data-slot="..."` và `""` (chuỗi rỗng) cho các thuộc tính boolean (`data-disabled=""`), trong khi `omniselect` và `notice` dùng `data-part` / `data-notice-part` và `treeview` dùng `"true"` trên `data-focus-visible`.
   - *Giả định trong BRD này:* Chuẩn hóa theo `data-slot` (`switch`, `switch-thumb`, `toggle`, `toggle-group`, `toggle-group-item`) và chuỗi rỗng `""` (`boolAttr(v) => v ? "" : undefined`) khớp với `disclosure` và `notice/packages/core/src/attributes/names.ts`.
3. **Tên Tùy chọn Bỏ chọn Chế độ Đơn của ToggleGroup:**
   - *Sự mơ hồ đã quan sát:* `disclosure` đặt tên cờ cho phép đóng ở chế độ đơn là `collapsible?: boolean` (đặc thù cho Accordion). Đối với `ToggleGroup`, `deselectable?: boolean` (hoặc `allowEmpty?: boolean`) rõ ràng hơn cho các nút không phải accordion. `spec.md` áp dụng `deselectable?: boolean` (mặc định `true`); cần xác nhận tên prop cuối cùng trước bản v1.0.
4. **Tham gia Biểu mẫu của ToggleGroup:**
   - *Giả định:* `Switch` bao gồm đầy đủ việc gửi `<form>` qua input ẩn, xác thực và reset trong v1. Việc gửi biểu mẫu của `ToggleGroup` (thông qua các `<input>` ẩn khi truyền `name`) được dời sang v1.1 trừ khi được ưu tiên đưa vào Giai đoạn 2.
