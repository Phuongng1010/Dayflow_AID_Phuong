Bị thay bởi (phần 3 file Figma; tiêu chí DS / Snowflake chuyển vào `design-system/CLAUDE.md`; `design/phan-loai-component.md` đã vào `design/_archive/`): [20261213-bo-figma-code-la-nguon.md](20261213-bo-figma-code-la-nguon.md)

Bị thay bởi (phần Status Bar, Keyboard ở Handoff): 20261212-template-screen-o-snowflake.md

# Chia component vào 3 file: DS, Snowflake, Handoff

## Bối cảnh

Toàn bộ component và màn đang nằm chung một file Figma. Component riêng của Dayflow (Task Row, Quick-Add Sheet…) nằm lẫn với component dùng chung. Tên component, tên property và description chưa theo chuẩn AID (`ds-audit`), nên agent đọc qua MCP phải đoán. Danh sách chi tiết: [design/phan-loai-component.md](../design/phan-loai-component.md).

## Quyết định

- 3 file: **DS** (dùng chung, không mang nghiệp vụ) · **Snowflake** (riêng Dayflow, ghép từ DS) · **Handoff** (màn + Status Bar, Keyboard giả lập).
- 3 loại: main (Title Case), sub-component (main nhỏ dùng ở ≥ 2 họ), element (`--<họ> / Tên`, câu 🚫).
- Gộp `Label dot` + `Color dot` thành `Color Dot` (`size=sm` 8px, `size=md` 16px).
- `Header` thuộc Snowflake (type gắn với màn Dayflow).
- Giữ tên icon `icon-*` (906 icon Lucide), không đổi sang Title Case.
- Mỗi page `❖ <Main>`: section `💠<Main>` cho main/sub-component, `🔒Base` cho element.

## Hệ quả

- Property đổi tên theo chuẩn code (lowerCamelCase, giá trị kebab-case). Dev map thẳng sang prop.
- Trục đổi nghĩa, cần dev biết: Checkbox/Task Row dùng `completion` (open · checked · done); Icon Button `Selected` cũ = `type=secondary, selected=true`; Chip tách `filled` + `selected`.
- Chuyển page sang file Snowflake / Handoff phải làm tay (Plugin API không chép được sang file khác): publish DS trước, rồi cắt dán.
