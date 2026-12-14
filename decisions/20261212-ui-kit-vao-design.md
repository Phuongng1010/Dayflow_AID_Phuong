Bị thay bởi: [20261212-design-system-o-goc.md](20261212-design-system-o-goc.md)

# Chuyển UI kit vào `design/ui-kit/`

Thay thế: [20261212-ui-kit-code.md](20261212-ui-kit-code.md), chỉ phần vị trí thư mục. Tên, quy ước và cách chia DS / Snowflake giữ nguyên.

## Bối cảnh

UI kit đặt ở thư mục gốc `ui-kit/`, tách khỏi `design/`. Token, component và flow handoff đều là phần thiết kế, đi cùng `flow.md` và `concept-ui/`. Để 2 nơi khiến người đọc phải tìm ở hai chỗ.

## Quyết định

- Chuyển `ui-kit/` thành `design/ui-kit/`. Cấu trúc bên trong giữ nguyên: `tokens/`, `icons/`, `ds/`, `snowflake/`, `flow/`, `index.html`.
- `design/CLAUDE.md` trỏ sang `design/ui-kit/CLAUDE.md` cho việc sửa UI kit.

## Hệ quả

- Prototype muốn dùng UI kit thì nạp từ `../design/ui-kit/`.
- Link cũ dạng `ui-kit/index.html` đổi thành `design/ui-kit/index.html`.
