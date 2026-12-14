Bị thay bởi (phần page và file Figma; Screen vẫn ở Snowflake trong code): [20261213-bo-figma-code-la-nguon.md](20261213-bo-figma-code-la-nguon.md)

# Template Screen đặt ở Snowflake, không ở Handoff

Thay thế: [20261212-man-la-instance-screen.md](20261212-man-la-instance-screen.md) (chỉ phần vị trí template; quy tắc "mọi màn là instance Screen" giữ nguyên). Cũng thay dòng "Handoff (màn + Status Bar, Keyboard giả lập)" trong [20261212-chia-component-ds-snowflake.md](20261212-chia-component-ds-snowflake.md).

## Bối cảnh

Screen là template, dùng lại cho mọi màn. Handoff không publish làm thư viện. Nếu đặt Screen ở Handoff thì không file nào khác dùng được nó, và Handoff phải giữ component riêng.

## Quyết định

- Page `❖ Template` thuộc nhóm SNOWFLAKE và đi sang file Snowflake. Page gồm:
  - `💠Screen`: component Screen.
  - `💠Keyboard`: component Keyboard. Dùng trực tiếp trong slot overlay, nên là main.
  - `🔒Base`: `--screen / Status Bar`. Chỉ nằm trong Screen, nên là element.
- File Handoff chỉ chứa màn, không có component riêng.

## Hệ quả

- Khi tách file, cắt màn sang Handoff trước, rồi mới chuyển Snowflake. Làm vậy thì file DS không phải bật thư viện Snowflake.
- Đổi khung màn (bo góc, Status Bar, vị trí nav) chỉ cần sửa ở Snowflake. Sau đó publish, và Handoff cập nhật theo.
