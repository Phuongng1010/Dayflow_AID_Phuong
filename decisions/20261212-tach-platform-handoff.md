Bị thay bởi (phần publish artifact): [20261214-dang-github-pages-bo-artifact.md](20261214-dang-github-pages-bo-artifact.md)

Bị thay bởi (phần trang và khung trang trong `handoff/`, nay ở `platform/`): [20261213-tach-platform-chia-snowflake.md](20261213-tach-platform-chia-snowflake.md)

# Tách platform handoff ra `handoff/`

Thay thế: [20261212-design-system-o-goc.md](20261212-design-system-o-goc.md), phần nói `design-system/` chứa `flow/` và `index.html`. Vị trí và tên `design-system/` giữ nguyên.

## Bối cảnh

Trang "Dayflow · Handoff" là platform trưng bày token, component, màn và luồng. Logic trang viết thẳng trong `design-system/index.html`, màn và luồng ở `design-system/flow/`. Design system bị trộn với thứ dùng nó.

## Quyết định

- `design-system/` chỉ còn `tokens/`, `icons/`, `ds/`, `snowflake/`.
- Thư mục gốc mới `handoff/`: `index.html` (khung trang), `platform/handoff.css` · `platform/handoff.js` (logic trang, tách ra từ phần nội tuyến), `flow/` (màn và luồng).
- `handoff/` nạp design system qua `../design-system/`.
- Artifact "Dayflow · Handoff" giữ link cũ. File trên artifact đặt theo đường dẫn ở gốc; `index.html` của artifact là `handoff/artifact-entry.html`, chuyển sang `handoff/index.html`.

## Hệ quả

- Sửa token, component: `design-system/`. Sửa màn, luồng, giao diện trang: `handoff/`.
- Link cũ `design-system/index.html` đổi thành `handoff/index.html`.
