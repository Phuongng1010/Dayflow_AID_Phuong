# Bỏ Figma khỏi quy trình, code là nguồn

Thay thế một phần: [20261212-ui-kit-code.md](20261212-ui-kit-code.md), [20261212-chia-component-ds-snowflake.md](20261212-chia-component-ds-snowflake.md), [20261212-man-la-instance-screen.md](20261212-man-la-instance-screen.md), [20261212-template-screen-o-snowflake.md](20261212-template-screen-o-snowflake.md). Chỉ phần nói về Figma; quy ước tên, cách chia DS / Snowflake, "mọi màn là instance Screen" giữ nguyên trong code.

## Bối cảnh

Token, icon, DS, Snowflake đã có đủ bằng code trong `design-system/`. Màn đã có bằng code trong `handoff/app/` (76 trạng thái chạy thật). File Figma Snowflake trước giờ chỉ có template Screen, màn vốn đã làm bằng code. Giữ Figma là giữ hai nguồn phải đồng bộ tay.

## Quyết định

- `design-system/` là nguồn duy nhất của token, icon, component. `design-system/tokens/tokens.css` là nguồn token; `design/concept-ui/` chỉ còn là định hướng hình ảnh.
- Màn làm thẳng bằng code trong `handoff/app/`, từ `design/flow.md`, SRS và research. Không vẽ màn trong Figma.
- Thiếu component thì thêm thẳng vào `design-system/`. Component mới là quyết định giao diện: người dùng duyệt trên trang Handoff trước khi coi là chốt.
- Planning bỏ cột Design (Figma) và Prototype, thay bằng cột Handoff.
- Tài liệu chỉ dành cho Figma (`design/phan-loai-component.md`, `design/ds-profile.md`) chuyển vào `design/_archive/`.

## Hệ quả

- Không còn bước đồng bộ Figma ↔ code. Mỗi thay đổi giao diện chỉ sửa một chỗ.
- Mất chỗ vẽ phác nhanh ngoài code; thay bằng xem trực tiếp trên trang Handoff.
- 3 file Figma ([Design system], [Snowflake], Handoff) giữ nguyên, không cập nhật nữa, chỉ để tra lại lịch sử.
