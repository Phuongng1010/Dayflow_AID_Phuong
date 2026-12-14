---
paths:
  - "handoff/**"
  - "platform/**"
  - "design-system/**"
---

# Luật handoff và design system

- Code là nguồn duy nhất. Không dùng Figma.
- Màn chỉ ghép từ component `DF.*` trong `design-system/`. Thiếu thì thêm vào `design-system/` trước, ghi `handoff/app/thieu-component.md`.
- Tầng: Token → Base `ds-` → Snowflake `sf-` → Template `tpl-` → Screen → Flow. **Luật một chiều:** tầng nào chỉ dùng tầng dưới hoặc cùng tầng, không dùng ngược lên. Component chỉ đọc token Semantic, Dimension, Typography, Shadow, không đọc Primitive.
- Xếp tầng: Base = bỏ app việc cần làm đi vẫn còn nghĩa (`design-system/base/`). Snowflake = biết dữ liệu, luật Dayflow (`design-system/snowflake/components/`). Template = khung có slot, nhiều màn dùng chung, không dữ liệu (`design-system/snowflake/templates/`, `DF.Tpl…`, class `tpl-`; chỉ lấy sẵn phần mọi màn dùng khung đều có, còn lại là slot). Màn (`handoff/`) không tạo class `ds-` / `sf-` / `tpl-` mới.
- Mỗi màn một file `handoff/screens/scr-xx-ten.js` (Cài đặt: `cai-dat.js`): chọn đúng một template, lấp slot bằng Snowflake / Base, dữ liệu và chữ MSG ở màn. Màn không định nghĩa component, không viết markup class `ds-`/`sf-`/`tpl-`, không cắt chuỗi HTML của component (thiếu prop → sửa design-system). `handoff/app/view.js` chỉ điều phối (chọn màn, chồng sheet, menu, hộp thoại).
- Không tự đặt màu, bo góc, cỡ chữ: chỉ dùng biến trong `design-system/tokens/tokens.css`.
- Chữ trên giao diện lấy nguyên văn MSG trong SRS; không tự đặt câu mới.
- Mỗi trạng thái trong `planning/01-danh-sach-man.md` là một preset `SCR-xx / TEN_TRANG_THAI`, mở được bằng `#app-…`.
- Nút nào cũng phải bấm được. Vùng chạm ≥ 44 px; ưu tiên không chỉ phân biệt bằng màu; xoá có lối thay thế cho vuốt.
- CSS của platform (khung trang, `platform/`) tiền tố `.hd-`, CSS app (`handoff/app/`) tiền tố `.app-`; không viết selector theo thẻ chung.
- `handoff/` chỉ chứa nội dung thật (app, luồng, nguồn, đối chiếu); trang, tab, Inspect đặt ở `platform/`. Đăng: commit rồi `git push` lên `main`, GitHub Pages tự cập nhật; không dùng artifact.
- Đầu mỗi component ghi `// Component:`, `// Lấy instance từ:`; Snowflake thêm `// Sinh từ:` (luồng, bước, màn, SRS/BR) và `// Luật nghiệp vụ giữ bên trong:`; Template thêm `// Chứa gì:`, `// Slot:`, `// Dùng ở màn:`, `// Vì sao có:`. Luồng là metadata, thư mục theo tầng.
- Chạy `bash scripts/chay-kiem-tra.sh` trước khi báo xong; phải ra "KẾT QUẢ: tất cả đạt".
- `_archive/` là bản cũ, không đọc, không sửa.
