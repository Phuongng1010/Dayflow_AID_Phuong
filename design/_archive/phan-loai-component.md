# Phân loại component Dayflow

**Trạng thái (12/12/2026):** đã chốt và áp dụng trong file `[Design system] Dayflow` (`jhyR3mFNdK9BuDbScWv853`). ds-audit tự động: 58 component + 906 icon, 0 lỗi. Quyết định: [20261212-chia-component-ds-snowflake](../decisions/20261212-chia-component-ds-snowflake.md).
Còn lại: cắt nhóm SNOWFLAKE và HANDOFF sang 2 file kia (làm tay, xem cuối file).

Chuẩn: skill AID `ds-audit-component-naming` (main / element) + quy ước 3 file.

## Quy ước 3 file

| File | Chứa gì | Tiêu chí |
| --- | --- | --- |
| **DS** | Component dùng chung, không mang nghiệp vụ Dayflow | Mang sang app khác vẫn dùng được |
| **Snowflake** | Component riêng của Dayflow, ghép từ DS | Có nghiệp vụ: việc, nhãn, ưu tiên, bản nháp, lọc |
| **Handoff** | Chỉ màn thiết kế, mỗi màn là instance `Screen` | Không có component riêng, không publish làm thư viện |

## Ba loại

- **Main:** đặt thẳng vào màn, dùng riêng được. Tên Title Case, không tiền tố.
- **Sub-component:** main nhỏ, chủ yếu dùng bên trong main khác nhưng **dùng ở ≥ 2 họ** nên tách riêng được (CN6/CN7). Tên như main.
- **Element:** chỉ sống trong một họ main. Tên `--<họ> / Tên`, description dùng câu 🚫.

## Danh sách

| # | Hiện tại | File | Loại | Tên đề xuất | Lý do |
| --- | --- | --- | --- | --- | --- |
| 1 | `icon-*` (879) | DS | Main | giữ `icon-*` 👤 | Bộ icon Lucide; đổi 879 tên cần chốt |
| 2 | Button | DS | Main | Button | |
| 3 | Icon button | DS | Main | Icon Button | Đang ở Sub-components; dùng ở 6 họ, 136 instance |
| 4 | FAB | DS | Main | FAB | Đặt thẳng trên màn (19 instance) |
| 5 | Checkbox | DS | Main | Checkbox | |
| 5b | – (mới 12/12) | DS | Main | Switch | `checked`; dùng trong Date Picker |
| 6 | Chip | DS | Main | Chip | |
| 7 | Label dot + Color dot | DS | Sub-component | Color Dot 👤 | Hai cái gần như trùng; dùng ở Chip, Task row, Label combobox, Multi-select → gộp |
| 8 | Badge | DS | Sub-component | Badge | Dùng ở Tab item và Filter button |
| 9 | Text field | DS | Main | Text Field | |
| 10 | Field helper | DS | Element | `--field / Helper` | Dùng ở Text field + Label combobox → họ chung `--field` |
| 11 | Counter | DS | Element | `--field / Counter` | |
| 12 | Bottom sheet | DS | Main | Bottom Sheet | |
| 13 | Grabber | DS | Element | `--bottom-sheet / Grabber` | |
| 14 | Sheet header | DS | Element | `--bottom-sheet / Header` | |
| 15 | Menu | DS | Main | Menu | Thêm `type=detail` (menu ⋯ màn Chi tiết) |
| 16 | Menu item | DS | Element | `--menu / Item` | |
| 17 | Menu divider | DS | Element | `--menu / Divider` | |
| 18 | Snackbar | DS | Main | Snackbar | |
| 19 | Countdown | DS | Element | `--snackbar / Countdown` | |
| 20 | Snackbar action | DS | Element | `--snackbar / Action` | |
| 21 | Dialog | DS | Main | Dialog | |
| 22 | Dialog actions | DS | Element | `--dialog / Actions` | |
| 23 | Empty state | DS | Main | Empty State | |
| 24 | Empty icon | DS | Element | `--empty-state / Icon` | |
| 25 | Tab bar | DS | Main | Tab Bar | |
| 26 | Tab item | DS | Element | `--tab-bar / Item` | |
| 27 | Section header | DS | Main | Section Header | |
| 28 | Group count | DS | Element | `--section-header / Count` | |
| 29 | Date picker | DS | Main | Date Picker | Thêm trục `time=none/set` |
| 30 | Shortcut item | DS | Element | `--date-picker / Shortcut Item` | |
| 31 | Day cell | DS | Element | `--date-picker / Day Cell` | |
| 32 | Month header | DS | Element | `--date-picker / Month Header` | |
| 33 | Skeleton bar | DS | Sub-component | Skeleton Bar | Khối giữ chỗ chung |
| 34 | Task row | Snowflake | Main | Task Row | |
| 35 | Meta item | Snowflake | Element | `--task-row / Meta Item` | |
| 36 | Priority flag | Snowflake | Sub-component | Priority Flag | Dùng ở Task row, Multi-select; đang nằm nhầm page Checkbox |
| 37 | Swipe action | Snowflake | Main | Swipe Action | Bọc Task row |
| 38 | Swipe action button | Snowflake | Element | `--swipe-action / Button` | |
| 39 | Quick-add sheet | Snowflake | Main | Quick-Add Sheet | Thêm `status=error` (MSG-01), `showCounter` (BR-01) |
| 40 | Draft tag | Snowflake | Element | `--quick-add-sheet / Draft Tag` | |
| 41 | Label combobox | Snowflake | Main | Label Combobox | Thêm `mode=empty`, `mode=app-limit` (MSG-05) |
| 42 | Label option | Snowflake | Element | `--label-combobox / Option` | |
| 43 | Create row | Snowflake | Element | `--label-combobox / Create Row` | |
| 44 | Multi-select list | Snowflake | Main | Multi-select List | Lọc theo nhãn / ưu tiên |
| 45 | Select item | Snowflake | Element | `--multi-select-list / Item` | |
| 46 | Filter bar | Snowflake | Main | Filter Bar | |
| 47 | Sort button | Snowflake | Element | `--filter-bar / Sort Button` | |
| 48 | Result summary | Snowflake | Element | `--filter-bar / Result Summary` | |
| 49 | Header | Snowflake | Main | Header | Type = màn của Dayflow (List, Done, Detail) |
| 50 | Filter button | Snowflake | Element | `--header / Filter Button` | |
| 51 | Autosave status | Snowflake | Element | `--header / Autosave Status` | |
| 52 | Settings row | Snowflake | Main | Settings Row | |
| 53 | Color swatch | Snowflake | Element | `--settings-row / Color Swatch` | |
| 54 | Color palette | Snowflake | Element | `--settings-row / Color Palette` | |
| 55 | Skeleton list | Snowflake | Main | Skeleton List | Theo nhịp Task row |
| 56 | Skeleton row | Snowflake | Element | `--skeleton-list / Row` | |
| 57 | Error state | Snowflake | Main | Error State | Nội dung cố định UC-08 |
| 58 | Status bar | Snowflake | Element | --screen / Status Bar | Giả lập iOS, chỉ nằm trong Screen |
| 59 | Keyboard | Snowflake | Main | Keyboard | Giả lập iOS, đặt trong slot overlay |
| 60 | – (mới) | Snowflake | Main | Screen | Template màn, slot header · content · bottomNav · overlay |

👤 = cần người dùng chốt.

## Thay đổi đã áp dụng (khác bảng trên)

- `Color Dot` là set 2 variant: `size=sm` (8px, Label dot cũ), `size=md` (16px, Color dot cũ). Instance cũ giữ nguyên liên kết.
- `Skeleton Bar` tách ra page `❖ Skeleton Bar` (DS). `Priority Flag` tách ra page `❖ Priority Flag` (Snowflake).
- Property đổi tên, ví dụ: Button `type · state · disabled` + `label · showIcon · icon`; Text Field `type · state · filled · status` + `showHelperText · showCancelButton`; Checkbox `priority · completion`; Task Row `completion · overdue · highlighted`; Tab Bar `activeTab`; Section Header `tone · collapse`.
- Description theo mẫu AID (câu mở đầu · USE WHEN · DON'T · KEYWORDS · NOT PROPS). Nội dung cũ giữ ở dòng `Ghi chú:`.

## Cấu trúc page hiện tại của file DS

```
HANDOFF · chuyển sang file Handoff
  🎨 Quản lý task              ← 46 màn, mỗi màn là instance Screen
DS · COMPONENTS
  ❖ Icon · Button · Checkbox · Chip · Switch · Text Field · Bottom Sheet · Date Picker
  ❖ Menu · Snackbar · Dialog · Empty State · Tab Bar · Section Header · Skeleton Bar
SNOWFLAKE · chuyển sang file Snowflake
  ❖ Template                   ← Screen (slot header · content · bottomNav · overlay), Keyboard, --screen / Status Bar
  ❖ Priority Flag · Task Row · Swipe Action · Quick-Add Sheet · Label Combobox
  ❖ Multi-Select List · Filter Bar · Header · Settings Row · Skeleton List & Error State
Draft
```

Mỗi page `❖`: section `💠<Main>` cho từng main/sub-component, section `🔒Base` cho element. Mọi section cùng style (nền trắng, viền xám 1px, bo 24).

## Chuyển sang file Snowflake và Handoff (làm tay)

Plugin API không chép layer sang file khác, nên bước này làm trên Figma. Luôn **Cut (`Cmd+X`)**, không Copy: cắt một component đã publish sang file khác cùng team thì Figma coi là chuyển component, instance sẽ nối theo.

1. Publish file DS (đã làm 12/12/2026).
2. File Handoff → Assets → Libraries → bật thư viện DS. Cắt page `🎨 Quản lý task` sang page cùng tên. Lúc này mọi instance trong màn trỏ về thư viện DS.
3. File Snowflake → bật thư viện DS. Tạo page cùng tên rồi cắt 11 page nhóm SNOWFLAKE (gồm `❖ Template`) sang, xong cả 11 page rồi mới publish.
4. Publish file Snowflake trước, rồi publish file DS.
5. File Handoff → bật thư viện Snowflake → Libraries báo có cập nhật → **Update all**.
6. Xoá các page đã trống và 2 page `HANDOFF · …` / `SNOWFLAKE · …` trong file DS, publish DS lần cuối.
7. Chạy lại `ds-audit` trên file Snowflake, rồi kiểm liên kết thư viện trong Handoff.
