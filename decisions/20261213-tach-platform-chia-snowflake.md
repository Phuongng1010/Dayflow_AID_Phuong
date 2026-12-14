Bị thay bởi (phần publish artifact): [20261214-dang-github-pages-bo-artifact.md](20261214-dang-github-pages-bo-artifact.md)

Bị thay bởi (phần chia Snowflake theo luồng): [20261213-cau-truc-tang-design-system.md](20261213-cau-truc-tang-design-system.md)

# Tách platform ra gốc, chia Snowflake theo luồng

Thay thế: [20261212-tach-platform-handoff.md](20261212-tach-platform-handoff.md) (phần đặt trang và khung trang trong `handoff/`). Bổ sung cho [20261213-bo-figma-code-la-nguon.md](20261213-bo-figma-code-la-nguon.md) (cách chia Snowflake).

## Bối cảnh

- Artifact chỉ là hình thức để trưng bày handoff. Trang, tab, Inspect, `artifact-entry.html` nằm trong `handoff/` làm lẫn hình thức với nội dung thật (app, luồng).
- Snowflake là component sinh ra từ nghiệp vụ và luồng thật, nhưng đang là một file chung, không thấy component nào đến từ luồng nào.

## Quyết định

- Thư mục gốc mới `platform/`: `index.html`, `platform.css`, `platform.js`, `chon-phan-tu.js` (chọn phần tử cho Inspect), `artifact-entry.html`. Artifact publish từ đây.
- `handoff/` chỉ còn nội dung thật: `app/` (state, view, presets, events) và `flows/` (luồng, nguồn, đối chiếu).
- Snowflake giữ trong `design-system/`, chia theo luồng: `snowflake/chung/` (dùng ở mọi TN: Screen, Header, Keyboard, Task Row, Meta Item, Priority Flag), `snowflake/tn01/`, `snowflake/tn03/`. Chưa có component riêng của TN02 nên chưa có `tn02/`. Đầu mỗi component ghi `// Sinh từ:` luồng, bước, màn, mã SRS.
- API `DF.*`, class `.df-*`, giao diện không đổi.

## Hệ quả

- Sửa giao diện trưng bày: `platform/`. Sửa màn, thao tác, luồng: `handoff/`. Sửa component: `design-system/`.
- Component Snowflake mới đặt vào nhóm của luồng sinh ra nó; dùng ở nhiều TN thì vào `chung/`.
- `hashOf` / `fromHash` (link `#…`) còn nằm trong `handoff/flows/luong.js` vì gắn chặt với mã luồng; có thể chuyển sang `platform/` sau.
