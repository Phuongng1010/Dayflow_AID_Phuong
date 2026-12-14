# platform/ · Trang trưng bày handoff (hình thức) và artifact

Trang "Dayflow · Handoff" chỉ là hình thức trưng bày. Nội dung thật nằm chỗ khác: app và luồng ở `../handoff/`, token và component ở `../design-system/`. Ở đây chỉ có khung trang, 6 tab, Inspect, link `#…`, lối vào artifact. Mở `index.html`.

## Cấu trúc

| File | Chứa gì |
| --- | --- |
| `index.html` | Khung trang (HTML). Nạp `../design-system/` (token → base → snowflake → templates), rồi `../handoff/flows/`, `../handoff/app/state.js`, `../handoff/screens/`, phần còn lại của `../handoff/app/`, cuối cùng `chon-phan-tu.js`, `platform.js` |
| `platform.css` | CSS khung trang: thanh tab, studio 3 cột, canvas, Inspect, máy tĩnh của Screens. Mọi selector có tiền tố `.hd-` |
| `platform.js` | Logic trang: `BUILD` (dựng tab Token, Component, Snowflake, Screens, Flow, App), `COMPONENTS` (class `.ds-*` / `.sf-*` / `.tpl-*` → tên component, tầng Base / Snowflake / Template), `traceTree()` (lần ngược state từ DOM), `makeInspect()` (Inspect 5 ngăn, dùng chung tab Flow và tab App). Xuất `DF.Inspect` cho test, `fitDevice()` (thu phóng máy), tab Flow: `renderTree()`, `openStep()`, `openFree()`, `stepBy()`; tab App: `setPreset()`; `route()` (link `#…`) |
| `chon-phan-tu.js` | Bảng `ELEMENTS` (selector phần tử trên máy → khoá nguồn) và `elementKeys(el, app, root)`, cho nút "Chọn phần tử trên máy" ở ngăn Truy nguồn. Gắn vào `DF.SOURCES.elements`, `DF.SOURCES.elementKeys`. Tách từ `../handoff/flows/nguon.js` |
| `artifact-entry.html` | Chỉ dùng khi publish: thành `index.html` của artifact, chuyển sang `platform/index.html` (giữ `#…`) |

Thứ tự nạp:

- CSS: `tokens/tokens.css` → `base/base.css` → `snowflake/components/snowflake.css` → `snowflake/templates/bottom-sheet.css`, `full-screen.css`, `tab-screen.css` → `../handoff/app/app.css` → `platform.css`.
- JS: `base/icons.js` → `base/base.js` → `snowflake/components/snowflake.js` → `snowflake/templates/*.js` → `../handoff/flows/luong.js` → `nguon.js` → `doi-chieu.js` → `../handoff/app/state.js` → `../handoff/screens/phu-tro.js` → `lop-phu.js` → `scr-01…scr-10`, `cai-dat.js` → `../handoff/app/view.js` → `presets.js` → `events.js` → `chon-phan-tu.js` → `platform.js`.
- Luôn theo tầng: token → Base → Snowflake → Template (`snowflake/templates/`) → handoff (state → màn → view) → platform. `scripts/check-tang.mjs` kiểm thứ tự này và file nào chưa nạp.

## Trang 6 tab

Token, Component base, Snowflake (có 3 template ở đầu tab), Screens, Flow, App. Tab Flow và tab App chạy cùng app thật (`DF.App` của `../handoff/app/`) và cùng Inspect 5 ngăn (Component, Truy nguồn, Nhật ký, Đối chiếu, Giả lập). Flow là **chạy theo luồng** (cây TN → luồng → bước), App là **chạy tự do** (chọn trạng thái mẫu). Screens là ảnh tĩnh của 76 trạng thái mẫu.

### Tab Flow · chạy theo luồng

- Trái: cây TN → luồng → bước (từ `DF.FLOWS`), ô tìm (bỏ dấu, tìm được cả tên loại nhánh), phím ← → đi bước trước, bước sau (qua mọi luồng). Bước khác `chinh` có nhãn loại nhánh (lỗi, rỗng, huỷ, cảnh báo; rê chuột xem lý do); cuối cây là dòng đếm bước theo loại.
- Giữa: máy `DF.App` riêng của tab. Mở một bước thì bật preset của bước, dưới máy hiện gợi ý thao tác. Nút Hướng dẫn, Chạy lại bước (bật lại preset), thu phóng.
- Bước đã đi: app phát log có `step` (hook `on('log')`) → bước có dấu ✓ ở cây, luồng đếm `đã đi/tổng`. Log phát ra lúc đang bật preset chỉ tính cho chính bước đang mở. Bước đang mở đã đi thì nút "Bước tiếp" sáng lên.
- Phải: Inspect 5 ngăn như tab App. Truy nguồn thêm nhóm refs của bước; Đối chiếu mặc định theo TN của bước. "Xem trên máy" ở Đối chiếu bật preset trên máy Flow (không theo bước).

### Tab Screens

Mỗi preset một máy tĩnh, dựng bằng `DF.AppView.render()` từ một app riêng (hẹn giờ không chạy, không gắn thao tác). Nhóm theo SCR, ghi tên trạng thái. Bấm máy → tab App ở preset đó. Chip dưới máy là bước bắt đầu từ preset này, bấm để mở ở tab Flow.

### Tab App · Inspect

Tab App là chạy tự do: chọn trạng thái mẫu ở cột trái. Inspect dùng chung `makeInspect()` với tab Flow.

- **Component:** component trên màn đang hiện, nhóm theo tầng Base (`.ds-*`) / Snowflake (`.sf-*`) / Template (`.tpl-*`), bấm để tô. Nút "Tô viền theo tầng": mọi phần tử component trên máy có viền theo màu tầng (token Semantic viền Support: Base xanh, Snowflake hổ phách, Template đỏ nét đứt), có chú giải. Mục **Lần ngược state**: cây template → slot → component (Snowflake → Base) của trạng thái đang xem, đọc từ DOM (`data-slot`, class component); anh em cùng tên gộp ×n; "cố định" là phần template tự có.
- **Truy nguồn:** thẻ nguồn (tài liệu, dòng, trích, đường dẫn) của thông báo đang hiện, trạng thái mẫu và màn đang hiện. Khoá `x_` hiện "CHƯA CÓ". Bật "Chọn phần tử trên máy" rồi chạm một thành phần để lọc theo nguồn của nó (`chon-phan-tu.js`; khi bật, thao tác của app bị chặn).
- **Nhật ký:** log trực tiếp từ `on('log')` (giờ, mã bước, chữ, nút mã nguồn). Có nút xoá.
- **Đối chiếu:** lệch / thiếu / mơ hồ và chỗ khớp (`DF.REVIEW`), mặc định theo TN của màn đang xem. "Xem trên máy" bật preset liên quan.
- **Giả lập:** 10 tình huống `sim(k)` trên máy của tab, nhãn như engine.

Component mới cần truy nguồn khi chọn trên máy thì thêm dòng vào `ELEMENTS` trong `chon-phan-tu.js`.

## Link `#…`

- `#token`, `#ds`, `#snowflake`, `#screens`, `#flow`, `#app`.
- Tab Flow: `#f1-1`…`#f3-3`, `#uc-08` (luồng, mở bước đầu), `#f1-1-3` (bước), `#scr-01`…`#scr-10` (trạng thái đầu của màn, trên máy Flow). Link khung cũ `#f1-1-3-2` mở bước F1.1.3. Slug lấy từ `DF.FLOWS.hashOf` / `fromHash`.
- Tab App: `#app-<preset>` (chữ thường, gạch nối, ví dụ `#app-scr-01-dang-loc`). Khoá cũ của prototype (`#loc-khong-co`…) chuyển qua `DF.App.OLD_MAP`.

## Quy tắc

- CSS khung trang tiền tố `.hd-`; không viết selector chung theo thẻ (`button`, `*`): sẽ đè lên component trong máy.
- Trang chỉ chọn theo class `ds-` / `sf-` / `tpl-` có sẵn trong `design-system/` (Inspect, `chon-phan-tu.js`); không tạo class tầng mới ở đây.
- Không đặt dữ liệu luồng, nguồn, quy tắc app ở đây: những thứ đó ở `../handoff/`.
- Xem trên máy: chạy `python3 -m http.server` ở gốc `Dayflow/`, mở `http://localhost:8000/platform/`. Mở thẳng file cũng được (không dùng `fetch`).

## Publish artifact

Hai artifact, publish cùng một bộ file, mỗi lần publish thì publish cả hai:

- **GitHub Pages (công khai, người ngoài Clearer xem được)**: https://phuongng1010.github.io/Dayflow_AID_Phuong/ . Tự cập nhật sau mỗi `git push` lên nhánh `main` của repo `Phuongng1010/Dayflow_AID_Phuong`. `index.html` ở gốc là bản sao của `artifact-entry.html` (chuyển sang `platform/index.html`, giữ `#…`); `.nojekyll` để GitHub phục vụ nguyên file.
- **Dayflow · Handoff**, https://claude.ai/artifact/9r9WEkFM7L95EkeQHKX9Nu (slug `47a5cb7a-9484-4d63-a9b5-6ba2d7fb5526`).
- Link prototype cũ **Dayflow Prototype**, https://claude.ai/artifact/G9oJwWXUiCwhrfabQ8LdFN (slug `7ab391b6-10ba-4475-9475-50a4b0ac6919`), để người giữ link cũ thấy bản mới.

Đường dẫn trên artifact = đường dẫn tính từ gốc `Dayflow/`, để `../design-system/`, `../handoff/` trong `platform/index.html` vẫn đúng:

| Đường dẫn trên artifact | File trên máy |
| --- | --- |
| `index.html` | `platform/artifact-entry.html` |
| `platform/*` (trừ `CLAUDE.md`, `artifact-entry.html`) | cùng tên trong `platform/` |
| `handoff/app/*` (trừ `.md`) | cùng tên trong `handoff/app/` |
| `handoff/flows/*.js` | cùng tên trong `handoff/flows/` (không gửi `.md`, `_archive/`) |
| `handoff/screens/*.js` | cùng tên trong `handoff/screens/` |
| `design-system/**` (trừ `CLAUDE.md`, `_generated/`) | cùng tên trong `design-system/`: `tokens/tokens.css`, `base/icons.js`, `base/base.js`, `base/base.css`, `snowflake/components/snowflake.js`, `snowflake/components/snowflake.css`, `snowflake/templates/*.js`, `snowflake/templates/*.css` |

Dùng `publish_files` với slug ở trên, mode `replace`, gửi đủ các file trong bảng. Mode `replace` gỡ khỏi artifact mọi file cũ không còn trong bảng (trang cũ đặt dưới `handoff/`, thư mục design system cũ trước khi sắp theo tầng: `ds/`, `icons/`, Snowflake chia theo luồng). Chạy `bash scripts/chay-kiem-tra.sh` trước khi publish. Artifact Dayflow · Handoff đang chia sẻ cho người khác (read `users`): khi publish phải truyền `shared_live: "users"`, và người được chia sẻ sẽ thấy bản mới ngay.
