# design-system/ · Design system bằng code, sắp theo tầng

**Code là nguồn duy nhất** của token, icon và component. Không còn Figma trong quy trình ([quyết định](../decisions/20261213-bo-figma-code-la-nguon.md)). Ở đây chỉ có token, icon, component; không có trang xem riêng. Muốn xem thì mở `../platform/index.html` (tab Token, Component base, Snowflake; template ở đầu tab Snowflake).

## Tầng và luật một chiều

Token → Base `ds-` → Snowflake `sf-` → Template `tpl-` → Screen → Flow.

**Luật một chiều:** tầng nào chỉ dùng tầng dưới hoặc cùng tầng, không bao giờ dùng ngược lên. Component chỉ đọc token Semantic, Dimension, Typography, Shadow; không đọc thẳng Primitive.

| Tầng | Ở đâu | Câu hỏi xếp tầng |
| --- | --- | --- |
| Token | `tokens/tokens.css` | Biến CSS: Primitive, Semantic, Dimension, Typography, Shadow + class `.text-*` |
| Base `ds-` | `base/` | Bỏ app việc cần làm đi vẫn còn nghĩa |
| Snowflake `sf-` | `snowflake/components/` | Biết dữ liệu hoặc luật của Dayflow: việc, nhãn, ưu tiên, hạn, bản nháp, lọc |
| Template `tpl-` | `snowflake/templates/` | Chỉ là khung bố cục có slot, nhiều màn dùng chung, không dữ liệu. Chỉ lấy sẵn phần mà mọi màn dùng khung đều có, còn lại là slot |
| Screen | `../handoff/screens/` (mỗi màn một file; preset `SCR-xx / TEN` ở `../handoff/app/`) | Chọn 1 template, lấp slot bằng Snowflake / Base; có dữ liệu cụ thể, chữ MSG; không tự định nghĩa component |
| Flow | `../handoff/flows/luong.js` | Nối trạng thái theo thao tác |

Màn và luồng không phải component: không đặt ở đây.

## Cấu trúc

| File | Chứa gì |
| --- | --- |
| `tokens/tokens.css` | Biến CSS theo nhóm. Primitive chỉ để Semantic đọc |
| `base/icons.js` | `DF.icon(tên, cỡ)`: icon Lucide nét 1.25, màu `currentColor`, class `.ds-icon` |
| `base/base.js` · `base/base.css` | Base: Button, Icon Button, FAB, Checkbox, Switch, Chip, Color Dot, Badge, Text Field, Field Helper, Option, Bottom Sheet, Date Picker, Menu, Snackbar, Dialog, Section Header, Skeleton Bar, Skeleton List, Color Swatch, Keyboard, Scrim |
| `snowflake/components/snowflake.js` · `.css` | Snowflake: Màu nhãn (`DF.LABEL_COLORS`), Priority Flag, Meta Item, Task Row, Swipe Action, Header, Tab Bar, Empty State, Error State, Quick-Add Sheet, Label Combobox, Color Palette, Settings Row, Multi-Select List, Filter Bar |
| `snowflake/templates/` | Template: `tab-screen.js/.css` (`DF.TplTabScreen`, `.tpl-tab-screen`), `full-screen.js/.css` (`DF.TplFullScreen`, `.tpl-full-screen`), `bottom-sheet.js/.css` (`DF.TplBottomSheet`, `.tpl-bottom-sheet`). Bảng ở mục Template bên dưới |
| `_generated/dung-o-dau.md` | **Máy sinh, không sửa tay.** Bảng component → tầng → luồng → lấy instance từ → dùng ở màn nào; bảng template; bảng màn → template. Sinh bằng `node ../scripts/dung-o-dau.mjs` |

Thứ tự nạp (ở `../platform/index.html`):

- CSS: `tokens/tokens.css` → `base/base.css` → `snowflake/components/snowflake.css` → `snowflake/templates/*.css` (bottom-sheet, full-screen, tab-screen) → `../handoff/app/app.css` → `../platform/platform.css`.
- JS: `base/icons.js` → `base/base.js` → `snowflake/components/snowflake.js` → `snowflake/templates/*.js` → `../handoff/…` (state → screens → view) → `../platform/…`.

Luôn tầng dưới trước tầng trên. Thêm file mới trong một tầng thì nạp cùng chỗ với tầng đó. `scripts/check-tang.mjs` bắt file chưa nạp hoặc nạp sai thứ tự.

## Đầu mỗi component

Mỗi component (Base, Snowflake, Template) mở đầu bằng các dòng `//`. Script đọc các dòng này, giữ đúng chữ trước dấu `:`.

```js
// Component: Task Row · DF.TaskRow · .sf-task-row
// Sinh từ: Dòng việc SCR-01, SCR-07, SCR-09 (SRS TN02 §7) · F2.1.1 (BR-12, BR-13) …   ← Snowflake bắt buộc: luồng, bước, màn, SRS/BR
// Lấy instance từ: Checkbox (base), Chip (base), MetaItem (snowflake), PriorityFlag (snowflake)   ← tên hàm DF.<Tên> (tầng); không có thì ghi –
// Luật nghiệp vụ giữ bên trong: …   ← Snowflake bắt buộc: vì sao không ở Base
// Vì sao ở Base: …   ← Base, khi cần giải thích (component chuyển tầng, ca ranh giới)
// Ghi chú: …
// Chứa gì: … · // Slot: header, content, … · // Dùng ở màn: SCR-xx, … · // Vì sao có: …   ← Template bắt buộc (Lấy instance từ = phần cố định); không có Luật nghiệp vụ
```

- Thư mục theo tầng; luồng sinh ra component là metadata ở dòng `Sinh từ`, không còn chia thư mục theo luồng (`chung/`, `tn01/`, `tn03/` đã gộp).
- "Lấy instance từ" phải khớp các `DF.<Tên>(` mà component thật sự gọi. Element của chính component (MenuItem trong Menu) không tính.

## Xếp tầng đợt 1 (13/12/2026)

| Component | Từ | Sang | Vì sao |
| --- | --- | --- | --- |
| Keyboard | Snowflake chung | Base | Bàn phím iOS giả lập, không biết việc |
| Skeleton List | Snowflake tn03 | Base | Khung đang tải chung, chỉ có số dòng |
| Color Swatch | Snowflake tn01 | Base | Ô tròn màu chọn được, nhận màu bất kỳ. 12 màu nhãn (BR-05) nằm ở Color Palette, vẫn Snowflake |
| Option (`DF._snowflake.option` → `DF.Option`) | Snowflake chung (nội bộ) | Base | Dòng chọn có ô tích, không biết nhãn hay ưu tiên; đầu dòng do component gọi truyền vào |
| Scrim (class `.ds-scrim`) | CSS Snowflake chung | Base | Nền tối sau sheet, dialog |
| Tab Bar | Base | Snowflake | Cố định 4 danh sách của Dayflow (Hôm nay, Sắp tới, Tất cả, Đã xong), badge số việc Hôm nay |
| Empty State | Base | Snowflake | 7 `type` là tình huống rỗng của Dayflow, chữ MSG-14…MSG-20 |

Giữ nguyên tầng, có ghi lý do ở đầu component:

- **Header, Error State** ở Snowflake. Header gắn với màn và luật Dayflow (Lọc có chấm khi đang lọc, tự lưu BR-07). Error State dùng chung khung Empty State (Snowflake) và chữ UC-08 E1.
- **Checkbox, Date Picker, Menu, Dialog** ở Base. Checkbox: `priority` chỉ là tông màu viền. Menu, Dialog: bộ chữ mẫu chỉ để trưng bày, màn truyền chữ thật. Date Picker: chữ cảnh báo là prop `warningText` (đợt 2), màn truyền chữ.

## Template (đợt 2, 13/12/2026)

Template thay `DF.Screen` (đã bỏ). Màn chọn một template rồi lấp slot. Slot bọc trong phần tử có `data-slot` (Inspect lần ngược được); slot nằm trong lớp phủ dùng `display: contents` nên không đổi bố cục.

| Template | Phần cố định (lấy instance từ) | Slot | Dùng ở màn | Vì sao có |
| --- | --- | --- | --- | --- |
| Tab Screen `DF.TplTabScreen` `.tpl-tab-screen` | Khung máy, thanh trạng thái, Tab Bar (sf), FAB (ds) | `header`, `content`, `notices` (ngay trên Tab Bar), `overlay` | SCR-01, SCR-07 | 2 màn gốc có Tab Bar + "+". Header là slot vì mỗi màn một kiểu |
| Full Screen `DF.TplFullScreen` `.tpl-full-screen` | Khung máy, thanh trạng thái | `header`, `content`, `footer` (chưa màn nào dùng), `notices`, `overlay` | SCR-03, SCR-06, SCR-09, SCR-10, Cài đặt | 5 màn đẩy, không Tab Bar |
| Bottom Sheet `DF.TplBottomSheet` `.tpl-bottom-sheet` | Scrim (ds), sheet neo đáy | `notices` (trên sheet), `sheet`, `below` (bàn phím) | SCR-02, SCR-04, SCR-05, SCR-08 (đặt trong slot `overlay` của màn nền) | 4 sheet chồng cùng một cách. Thanh kéo / đầu sheet không cố định: SCR-02 (Quick-Add Sheet) không có, SCR-04/05/08 dùng Bottom Sheet (Base) đã có sẵn |

Đổi API đợt 2: Base thêm `DF.Scrim({ tone: dim|clear, attrs })` (trước chỉ có class); Date Picker thêm `warningText`; Label Combobox (Snowflake) thêm `showCreate`, `createDisabled`; bỏ `DF.Screen` / `.sf-screen`.

Bảng đầy đủ component → tầng → luồng → màn: `_generated/dung-o-dau.md`.

## Quy ước

- Token: tên theo tầng, `/` → `-`, chữ thường. Ví dụ `--color-background-accent-solid-default`.
- Class theo tầng: Base `.ds-<họ>`, Snowflake `.sf-<họ>`, Template `.tpl-<họ>` (hàm `DF.Tpl<Tên>`). Element chỉ sống trong một họ → `.ds-<họ>__<tên>`, `.sf-<họ>__<tên>`. Variant → `data-<prop>="<giá trị>"`.
- CSS của một tầng: mỗi rule phải có class của chính tầng đó. Được nhắc class tầng dưới làm ngữ cảnh (`.sf-header__filter .ds-badge`), không định nghĩa class tầng khác.
- JS: `DF.<Tên>({ prop })` trả về chuỗi HTML. Tên prop lowerCamelCase, giá trị kebab-case. Tên hàm giữ nguyên khi đổi tầng.
- Trạng thái nhấn / focus → `:active`, `:focus-visible`, không làm prop.
- Thêm màu, radius mới thì thêm token Semantic trước, ghi quyết định.
- Chữ trên UI lấy nguyên văn MSG trong SRS (Dialog: MSG-06, MSG-07, MSG-21).

## Sửa thế nào

- Sửa thẳng ở đây. Lệch với SRS → SRS thắng.
- Thiếu component (xem `../handoff/app/thieu-component.md`) → trả lời câu hỏi xếp tầng, thêm vào đúng `base/`, `snowflake/components/` hoặc `snowflake/templates/` (khung có slot), viết đủ dòng đầu component, rồi mới dùng trong màn. Component mới là quyết định giao diện: người dùng duyệt trên trang Handoff (`../platform/index.html`) trước khi coi là chốt.
- Không đặt button trong button (Option vẽ ô tích bằng `<span>` class Checkbox).
- CSS của trang không viết selector chung theo thẻ (`button`, `*`) trong vùng có màn: sẽ đè lên component.

## Kiểm tra

Chạy trước khi báo xong (Node thuần, không cài gói):

```sh
bash scripts/chay-kiem-tra.sh
```

Chạy hết: `node --check` mọi JS, `scripts/check-tang.mjs` (luật tầng), `scripts/check-token.mjs` (không đọc Primitive, token có khai báo, token không dùng), `scripts/dung-o-dau.mjs` (sinh lại `_generated/dung-o-dau.md`), `scripts/test/*.js`. In tổng kết, exit khác 0 nếu lỗi. Cảnh báo không làm hỏng lượt chạy.

## Ghi chú

- Icon là bộ Lucide, nét 1.25, vẽ bằng code.
- Vị trí Badge trên Tab Bar (top/right -4px) đặt theo mắt, chưa có số đo chốt.
- Font Manrope nạp từ Google Fonts ở trang dùng design system (`../platform/index.html`); không có mạng thì rơi về font hệ thống.
