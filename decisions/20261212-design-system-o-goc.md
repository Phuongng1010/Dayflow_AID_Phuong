Bị thay bởi: [20261212-tach-platform-handoff.md](20261212-tach-platform-handoff.md) (phần `flow/` và `index.html`)

# Tách UI kit ra gốc, đổi tên thành `design-system/`

Thay thế: [20261212-ui-kit-vao-design.md](20261212-ui-kit-vao-design.md). Tên token, class, hàm và cách chia DS / Snowflake theo [20261212-ui-kit-code.md](20261212-ui-kit-code.md) giữ nguyên.

## Bối cảnh

UI kit vừa được chuyển vào `design/ui-kit/`. Nhưng `design/` là flow và concept UI, còn UI kit là bản code của design system trong Figma, có vai trò riêng. Tên "UI kit" cũng không khớp với cách gọi trong Figma ("[Design system] Dayflow").

## Quyết định

- Đưa thư mục ra gốc và đổi tên thành `design-system/`. Cấu trúc bên trong giữ nguyên: `tokens/`, `icons/`, `ds/`, `snowflake/`, `flow/`, `index.html`.
- `design-system/` là một vùng riêng, có `CLAUDE.md` riêng. `design/CLAUDE.md` trỏ sang đó.

## Hệ quả

- Prototype muốn dùng design system thì nạp từ `../design-system/`.
- Link cũ `ui-kit/index.html` hay `design/ui-kit/index.html` đổi thành `design-system/index.html`.
