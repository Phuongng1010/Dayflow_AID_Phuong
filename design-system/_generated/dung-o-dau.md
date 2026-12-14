# Component dùng ở đâu

> File máy sinh bởi `scripts/dung-o-dau.mjs`. **Không sửa tay.** Sửa dòng đầu component trong `design-system/` rồi chạy lại `node scripts/dung-o-dau.mjs` (hoặc `scripts/chay-kiem-tra.sh`).

- **Luồng:** mã F/UC lấy từ dòng `// Sinh từ:`.
- **Gọi trực tiếp ở:** dòng có `DF.<Hàm>` trong `handoff/`.
- **Hiện ở màn:** dựng thật 76 preset của `handoff/app/presets.js` (lúc mở và sau một lượt hẹn giờ), đếm số preset của từng màn có class component (kể cả lồng trong component khác).

## Base (`ds-`, `design-system/base/`)

| Component | Hàm | Class | Luồng | Lấy instance từ | Gọi trực tiếp ở | Hiện ở màn (số preset) |
| --- | --- | --- | --- | --- | --- | --- |
| Button | `DF.Button` | `.ds-button` | – | – | scr-08-bo-loc-sap-xep.js 22 · scr-09-tim-kiem.js 21 | SCR-01 (6), SCR-02 (11), SCR-04 (4), SCR-06 (1), SCR-07 (1), SCR-08 (5), SCR-09 (1), SCR-10 (1) |
| Icon Button | `DF.IconButton` | `.ds-icon-button` | – | – | – | SCR-01 (20), SCR-02 (11), SCR-03 (6), SCR-04 (4), SCR-05 (6), SCR-06 (7), SCR-07 (7), SCR-08 (5), SCR-10 (4) |
| FAB | `DF.FAB` | `.ds-fab` | – | – | – | SCR-01 (20), SCR-02 (11), SCR-03 (1), SCR-04 (4), SCR-05 (6), SCR-07 (7), SCR-08 (5) |
| Checkbox | `DF.Checkbox` | `.ds-checkbox` | – | – | scr-03-chi-tiet-viec.js 15 | SCR-01 (14), SCR-02 (11), SCR-03 (6), SCR-04 (4), SCR-05 (6), SCR-07 (5), SCR-08 (5), SCR-09 (4) |
| Switch | `DF.Switch` | `.ds-switch` | – | – | – | SCR-04 (4) |
| Chip | `DF.Chip` | `.ds-chip` | – | ColorDot (base) | scr-09-tim-kiem.js 18, 19, 20 | SCR-01 (15), SCR-02 (11), SCR-03 (1), SCR-04 (4), SCR-05 (6), SCR-07 (5), SCR-08 (5), SCR-09 (6) |
| Color Dot | `DF.ColorDot` | `.ds-color-dot` | – | – | – | SCR-01 (14), SCR-02 (11), SCR-03 (1), SCR-04 (4), SCR-05 (5), SCR-07 (5), SCR-08 (4), SCR-09 (4) |
| Badge | `DF.Badge` | `.ds-badge` | – | – | – | SCR-01 (17), SCR-02 (11), SCR-03 (1), SCR-04 (4), SCR-05 (6), SCR-07 (7), SCR-08 (5) |
| Text Field | `DF.TextField` | `.ds-text-field` | – | – | scr-03-chi-tiet-viec.js 19 · scr-09-tim-kiem.js 29 | SCR-03 (5), SCR-05 (6), SCR-09 (6) |
| Field Helper (element) | `DF.FieldHelper` | `.ds-field__helper` | – | – | scr-06-quan-ly-nhan.js 16 | SCR-02 (1), SCR-05 (2), SCR-06 (1) |
| Option | `DF.Option` | `.ds-option` | – | – | – | SCR-05 (3), SCR-08 (5) |
| Bottom Sheet | `DF.BottomSheet` | `.ds-bottom-sheet` | – | IconButton (base), Button (base) | scr-04-chon-han.js 25 · scr-05-chon-nhan.js 17 · scr-08-bo-loc-sap-xep.js 23 | SCR-04 (4), SCR-05 (6), SCR-08 (5) |
| Date Picker | `DF.DatePicker` | `.ds-date-picker` | – | IconButton (base), Switch (base), Chip (base) | scr-04-chon-han.js 21 | SCR-04 (4) |
| Menu | `DF.Menu`, `DF.MenuItem` | `.ds-menu` | – | – | lop-phu.js 30 · scr-08-bo-loc-sap-xep.js 20 | SCR-02 (1), SCR-03 (1), SCR-07 (1), SCR-08 (5) |
| Snackbar | `DF.Snackbar` | `.ds-snackbar` | – | – | lop-phu.js 15, 16 | SCR-01 (3), SCR-02 (1), SCR-03 (1), SCR-07 (2), SCR-10 (1) |
| Dialog | `DF.Dialog` | `.ds-dialog` | – | Button (base) | lop-phu.js 36 | SCR-06 (1), SCR-07 (1), SCR-10 (1) |
| Section Header | `DF.SectionHeader` | `.ds-section-header` | – | – | scr-01-danh-sach-viec.js 24, 26 · scr-07-da-xong.js 12 · scr-09-tim-kiem.js 26, 27 | SCR-01 (14), SCR-02 (11), SCR-03 (1), SCR-04 (4), SCR-05 (6), SCR-07 (5), SCR-08 (5), SCR-09 (4) |
| Skeleton Bar | `DF.SkeletonBar` | `.ds-skeleton-bar` | – | – | – | SCR-01 (2) |
| Skeleton List | `DF.SkeletonList` | `.ds-skeleton-list` | UC-08 | SkeletonBar (base) | scr-01-danh-sach-viec.js 18 | SCR-01 (2) |
| Color Swatch | `DF.ColorSwatch` | `.ds-color-swatch` | F1.5, UC-04 | – | – | SCR-06 (5) |
| Keyboard | `DF.Keyboard` | `.ds-keyboard` | F1.1.1, F3.3.1 | – | scr-02-them-nhanh.js 17 · scr-09-tim-kiem.js 28 | SCR-02 (11), SCR-09 (1) |
| Scrim | `DF.Scrim` | `.ds-scrim` | – | – | lop-phu.js 30, 36 | SCR-02 (11), SCR-03 (1), SCR-04 (4), SCR-05 (6), SCR-06 (1), SCR-07 (2), SCR-08 (5), SCR-10 (1) |

## Snowflake (`sf-`, `design-system/snowflake/components/`)

| Component | Hàm | Class | Luồng | Lấy instance từ | Gọi trực tiếp ở | Hiện ở màn (số preset) |
| --- | --- | --- | --- | --- | --- | --- |
| Màu nhãn (hằng số) | `DF.LABEL_COLORS` | – | F1.3.2, F1.5 | – | phu-tro.js 11 | – |
| Priority Flag | `DF.PriorityFlag` | `.sf-priority-flag` | F1.1.3, F3.1.2 | – | – | SCR-01 (13), SCR-02 (11), SCR-03 (1), SCR-04 (4), SCR-05 (6), SCR-08 (5), SCR-09 (4) |
| Meta Item (element của Task Row) | `DF.MetaItem` | `.sf-task-row__meta-item` | F2.2.1 | – | – | SCR-01 (14), SCR-02 (11), SCR-03 (1), SCR-04 (4), SCR-05 (6), SCR-07 (5), SCR-08 (5), SCR-09 (4) |
| Task Row | `DF.TaskRow` | `.sf-task-row` | F2.1.1, F2.2.2, F3.3.2, F1.4 | Checkbox (base), Chip (base), MetaItem (snowflake), PriorityFlag (snowflake) | phu-tro.js 28 | SCR-01 (14), SCR-02 (11), SCR-03 (1), SCR-04 (4), SCR-05 (6), SCR-07 (5), SCR-08 (5), SCR-09 (4) |
| Swipe Action | `DF.SwipeAction` | `.sf-swipe-action` | F1.2.1, UC-03, F2.1.1 | TaskRow (snowflake) | phu-tro.js 27 | SCR-01 (1), SCR-07 (1) |
| Header | `DF.Header` | `.sf-header` | F3.1.1, F3.3.1, F2.3.1, F1.4, F1.5 | IconButton (base), Badge (base) | cai-dat.js 11 · scr-01-danh-sach-viec.js 36 · scr-03-chi-tiet-viec.js 26 · scr-06-quan-ly-nhan.js 22 · scr-07-da-xong.js 14 · scr-10-ban-nhap-luu-tru.js 18 | SCR-01 (20), SCR-02 (11), SCR-03 (6), SCR-04 (4), SCR-05 (6), SCR-06 (7), SCR-07 (7), SCR-08 (5), SCR-10 (4) |
| Tab Bar | `DF.TabBar` | `.sf-tab-bar` | F2.3.1 | Badge (base) | – | SCR-01 (20), SCR-02 (11), SCR-03 (1), SCR-04 (4), SCR-05 (6), SCR-07 (7), SCR-08 (5) |
| Empty State | `DF.EmptyState` | `.sf-empty-state` | – | Button (base) | scr-01-danh-sach-viec.js 19, 20, 22 · scr-07-da-xong.js 13 · scr-09-tim-kiem.js 25 | SCR-01 (6), SCR-07 (2), SCR-09 (1) |
| Error State | `DF.ErrorState` | `.sf-error-state` | UC-08 | Button (base) | scr-01-danh-sach-viec.js 17 | SCR-01 (1) |
| Quick-Add Sheet | `DF.QuickAddSheet` | `.sf-quick-add-sheet` | F1.1.1–F1.1.5, UC-01 | FieldHelper (base), Chip (base), IconButton (base), Button (base) | scr-02-them-nhanh.js 14 | SCR-02 (11) |
| Label Combobox | `DF.LabelCombobox` | `.sf-label-combobox` | F1.3.1–F1.3.3 | TextField (base), ColorDot (base), Option (base), FieldHelper (base) | scr-05-chon-nhan.js 13, 14, 16 | SCR-05 (6) |
| Color Palette | `DF.ColorPalette` | `.sf-color-palette` | F1.5, UC-04 | ColorSwatch (base) | scr-06-quan-ly-nhan.js 17 | SCR-06 (1) |
| Settings Row | `DF.SettingsRow` | `.sf-settings-row` | F1.5, UC-04, F1.4 | IconButton (base), ColorSwatch (base) | cai-dat.js 12, 13 · scr-03-chi-tiet-viec.js 13 · scr-06-quan-ly-nhan.js 14, 15 · scr-10-ban-nhap-luu-tru.js 14 | SCR-03 (5), SCR-06 (6), SCR-10 (3) |
| Multi-Select List | `DF.MultiSelectList` | `.sf-multi-select-list` | F3.1.2, UC-09 | Option (base), ColorDot (base), PriorityFlag (snowflake) | scr-08-bo-loc-sap-xep.js 14, 17 | SCR-08 (5) |
| Filter Bar | `DF.FilterBar` | `.sf-filter-bar` | F3.1.3–F3.1.4, F3.2, UC-09 | Chip (base) | scr-01-danh-sach-viec.js 30 | SCR-01 (15), SCR-02 (11), SCR-03 (1), SCR-04 (4), SCR-05 (6), SCR-08 (5) |

## Template (`tpl-`, `design-system/snowflake/templates/`)

| Template | Hàm | Class | Chứa gì | Phần cố định lấy instance từ | Slot | Dùng ở màn (khai báo) | Gọi trực tiếp ở | Hiện ở màn (số preset) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Bottom Sheet (template) | `DF.TplBottomSheet` | `.tpl-bottom-sheet` | Scrim phủ cả màn, sheet neo đáy | Scrim (base) | notices, sheet, below | SCR-02, SCR-04, SCR-05, SCR-08 | scr-02-them-nhanh.js 2, 17 · scr-04-chon-han.js 2, 26 · scr-05-chon-nhan.js 2, 18 · scr-08-bo-loc-sap-xep.js 2, 24 | SCR-02 (11), SCR-04 (4), SCR-05 (6), SCR-08 (5) |
| Full Screen | `DF.TplFullScreen` | `.tpl-full-screen` | khung máy, thanh trạng thái | – | header, content, footer, notices, overlay | SCR-03, SCR-06, SCR-09, SCR-10, Cài đặt | cai-dat.js 2, 11 · scr-03-chi-tiet-viec.js 2, 26 · scr-06-quan-ly-nhan.js 2, 22 · scr-09-tim-kiem.js 2, 29 · scr-10-ban-nhap-luu-tru.js 2, 18 | SCR-03 (5), SCR-06 (7), SCR-09 (6), SCR-10 (4) |
| Tab Screen | `DF.TplTabScreen` | `.tpl-tab-screen` | khung máy, thanh trạng thái, Tab Bar + FAB cố định ở đáy | TabBar (snowflake), FAB (base) | header, content, notices, overlay | SCR-01, SCR-07 | scr-01-danh-sach-viec.js 2, 36 · scr-07-da-xong.js 2, 14 | SCR-01 (20), SCR-02 (11), SCR-03 (1), SCR-04 (4), SCR-05 (6), SCR-07 (7), SCR-08 (5) |

## Màn → template (`handoff/screens/`)

Mỗi màn một file, chọn một template rồi lấp slot. Cột "Template khi dựng" lấy từ lúc dựng thật mọi preset (màn nền theo `pageOf`, sheet theo `sheetOf` của `handoff/app/view.js`).

| Màn | File | Template (đầu file) | Template khi dựng | Số preset hiện màn này | Instance dùng (đầu file) |
| --- | --- | --- | --- | --- | --- |
| CAI_DAT | `cai-dat.js` | `DF.TplFullScreen` | `.tpl-full-screen` | 1 | Header (snowflake), Settings Row (snowflake). |
| SCR-01 | `scr-01-danh-sach-viec.js` | `DF.TplTabScreen` | `.tpl-tab-screen` | 47 | Header (snowflake), Filter Bar (snowflake), Section Header (base), Task Row / Swipe Action (snowflake, qua kit.row), Error State (snowflake), Skeleton List (base), Empty State (snowflake). Phần cố định của template: Tab Bar (snowflake), FAB (base). |
| SCR-02 | `scr-02-them-nhanh.js` | `DF.TplBottomSheet` | `.tpl-bottom-sheet` | 11 | Quick-Add Sheet (snowflake), Keyboard (base). Phần cố định của template: Scrim (base). |
| SCR-03 | `scr-03-chi-tiet-viec.js` | `DF.TplFullScreen` | `.tpl-full-screen` | 5 | Header (snowflake), Checkbox (base), Text Field (base), Settings Row navigation (snowflake). Tiêu đề nhiều dòng còn THIẾU COMPONENT (textarea .app-detail__title). |
| SCR-04 | `scr-04-chon-han.js` | `DF.TplBottomSheet` | `.tpl-bottom-sheet` | 4 | Bottom Sheet (base), Date Picker (base, warningText "Việc sẽ hiện là quá hạn" do màn truyền). Ô giờ sửa được còn THIẾU COMPONENT (.app-time). |
| SCR-05 | `scr-05-chon-nhan.js` | `DF.TplBottomSheet` | `.tpl-bottom-sheet` | 6 | Bottom Sheet (base), Label Combobox (snowflake; dòng "Tạo nhãn …" bằng prop showCreate / createDisabled). Phần cố định của template: Scrim (base). |
| SCR-06 | `scr-06-quan-ly-nhan.js` | `DF.TplFullScreen` | `.tpl-full-screen` | 6 | Header (snowflake), Settings Row label / label-editing (snowflake), Field Helper (base), Color Palette (snowflake). Màn trống còn THIẾU COMPONENT (.app-empty). |
| SCR-07 | `scr-07-da-xong.js` | `DF.TplTabScreen` | `.tpl-tab-screen` | 7 | Header (snowflake), Section Header (base), Task Row / Swipe Action (snowflake, qua kit.row), Empty State (snowflake). |
| SCR-08 | `scr-08-bo-loc-sap-xep.js` | `DF.TplBottomSheet` | `.tpl-bottom-sheet` | 5 | Bottom Sheet (base), Multi-Select List (snowflake), Menu sort (base), Button (base). Phần cố định của template: Scrim (base). Mục Nhãn rỗng, khối Sắp xếp chọn một còn THIẾU COMPONENT (.app-section, .app-sort). |
| SCR-09 | `scr-09-tim-kiem.js` | `DF.TplFullScreen` | `.tpl-full-screen` | 6 | Text Field (base), Chip (base), Button (base), Section Header (base), Task Row (snowflake, qua kit.row), Empty State (snowflake), Keyboard (base). Gợi ý CHUA_NHAP còn THIẾU COMPONENT (.app-empty). |
| SCR-10 | `scr-10-ban-nhap-luu-tru.js` | `DF.TplFullScreen` | `.tpl-full-screen` | 4 | Header (snowflake), Settings Row draft (snowflake). Màn trống còn THIẾU COMPONENT (.app-empty). |

## Sinh từ (nguyên văn)

- **Option** (Base): dòng chọn có ô tích, dùng ở SCR-05 (Label Combobox) và SCR-08 (Multi-Select List)
- **Skeleton List** (Base): UC-08 trạng thái DANG_TAI (SRS TN03 §4.1, skeleton 3 dòng) · SCR-01
- **Color Swatch** (Base): F1.5 đổi màu nhãn · SCR-06 #5 (SRS TN01 §7) · UC-04, BR-05
- **Keyboard** (Base): F1.1.1 bàn phím bật sẵn (SCR-02), F3.3.1 (SCR-09)
- **Màu nhãn (hằng số)** (Snowflake): BR-05 (12 màu nhãn) · F1.3.2 tạo nhãn tự gán màu kế tiếp (SCR-05), F1.5 đổi màu (SCR-06); chip nhãn ở mọi màn
- **Priority Flag** (Snowflake): F1.1.3 chọn Ưu tiên (BR-04) · SCR-02, SCR-03; dùng lại ở Dòng việc (SRS TN02 §7 #1) và SCR-08 (F3.1.2)
- **Meta Item (element của Task Row)** (Snowflake): Dòng việc #3 dòng phụ (SRS TN02 §7) · SCR-01, SCR-07, SCR-09; hạn đỏ khi quá hạn, "Xong lúc", "Xong trễ" (BR-14, F2.2.1)
- **Task Row** (Snowflake): Dòng việc, thành phần dùng chung SCR-01, SCR-07, SCR-09 (SRS TN02 §7) · F2.1.1 ô tròn (BR-12, BR-13), F2.2.2 bỏ tích mở lại, F3.3.2 tô đậm phần khớp, F1.4 chạm mở SCR-03
- **Swipe Action** (Snowflake): F1.2.1 vuốt trái lộ nút Xoá (UC-03, BR-09) · SCR-01. Hướng right: F2.1.1 vuốt phải > 40% (BR-12, SRS TN02 §7 Dòng việc #4), app chưa dùng
- **Header** (Snowflake): Header mọi màn · SCR-01 #1 list (SRS TN03 §7, F3.1.1, F3.3.1), SCR-07 #1 done (F2.3.1 menu ⋯), SCR-03 detail tự lưu (F1.4, BR-07), sub-page Cài đặt / SCR-06 / SCR-10 (F1.5)
- **Tab Bar** (Snowflake): tab bar SCR-01 #7 (SRS TN03 §7) · F2.3.1 mở tab Đã xong; khung mọi màn có thanh dưới
- **Empty State** (Snowflake): SCR-01 người mới, hết việc từng danh sách, lọc không khớp (MSG-15…MSG-19) · SCR-07 chưa có việc xong (MSG-14) · SCR-09 không có kết quả (MSG-20)
- **Error State** (Snowflake): UC-08 E1 đọc dữ liệu thất bại · SCR-01 (trạng thái LOI)
- **Quick-Add Sheet** (Snowflake): F1.1.1–F1.1.5 · SCR-02 (SRS TN01 §7) · UC-01, BR-01 (MSG-01), BR-06 chip mặc định, BR-28 bản nháp
- **Label Combobox** (Snowflake): F1.3.1–F1.3.3 · SCR-05 (SRS TN01 §7) · BR-05 tối đa 3 nhãn (MSG-04), 20 nhãn (MSG-05)
- **Color Palette** (Snowflake): F1.5 đổi màu nhãn · SCR-06 #5 (SRS TN01 §7) · UC-04, BR-05
- **Settings Row** (Snowflake): F1.5 · SCR-06 (label, label-editing: UC-04, BR-05, MSG-09), SCR-10 (draft: BR-28, MSG-21), Cài đặt (navigation); navigation dùng cả ở SCR-03 dòng Hạn / Ưu tiên / Nhãn (F1.4)
- **Multi-Select List** (Snowflake): F3.1.2 chọn nhãn / ưu tiên · SCR-08 #1, #2 (SRS TN03 §7) · UC-09, BR-24
- **Filter Bar** (Snowflake): F3.1.3–F3.1.4 hàng chip luôn hiện, F3.2 nút sắp xếp ghi tên · SCR-01 #2 (SRS TN03 §7) · UC-09, BR-22, BR-23, BR-24
