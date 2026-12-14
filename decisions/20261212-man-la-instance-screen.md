Bị thay bởi (phần làm trong Figma; quy tắc "mọi màn là instance Screen" giữ trong code): [20261213-bo-figma-code-la-nguon.md](20261213-bo-figma-code-la-nguon.md)

Bị thay bởi (phần vị trí template): 20261212-template-screen-o-snowflake.md

# Mọi màn handoff là instance của template Screen

## Bối cảnh

46 màn trong `🎨 Quản lý task` là frame rời. Khung chung (Status Bar, Header, Tab Bar + FAB, bo góc, nền) bị chép lại ở từng màn. Sửa khung phải sửa tay 46 lần, và agent không biết đâu là khung, đâu là nội dung.

## Quyết định

- Thêm component `Screen` (375×812, bo 36) ở page `❖ Screen`, thuộc nhóm HANDOFF. Lý do: nó dùng Status Bar, là component local của Handoff.
- 4 slot:
  - `header`: mặc định Header type=list.
  - `content`: auto-layout dọc, canh giữa.
  - `bottomNav`: Tab Bar + FAB, tắt bằng `showBottomNav` ở màn con.
  - `overlay`: Scrim, Keyboard, sheet, Dialog, Snackbar, Menu. Giữ toạ độ theo khung màn.
- Màn mới: chèn instance `Screen`, rồi đặt nội dung vào slot. Không vẽ frame rời.

## Hệ quả

- Node-id của 46 màn đổi (frame cũ bị thay bằng instance). Các layer bên trong giữ nguyên id.
- Khi tách file, `Screen` đi cùng page `🎨 Quản lý task` sang file Handoff.
