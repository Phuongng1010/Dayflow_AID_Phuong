Bị thay bởi: [20261213-bo-prototype-gop-vao-handoff.md](20261213-bo-prototype-gop-vao-handoff.md)

# Tách prototype ra thư mục gốc

Thay thế: mục "Prototype đặt trong `design/prototype/`" của [20261128-tach-dayflow-khoi-research.md](20261128-tach-dayflow-khoi-research.md).

## Bối cảnh

Prototype ban đầu nằm trong `design/prototype/`. Cấu trúc mẫu của dự án đặt prototype là một vùng riêng ở gốc, ngang hàng `design/`, có CLAUDE.md riêng.

## Quyết định

- Chuyển `design/prototype/` thành `prototype/` ở gốc Dayflow.
- `design/` chỉ còn `flow.md` và `concept-ui/`; prototype đọc hai thứ này làm đầu vào.
- Rule `.claude/rules/prototype.md` áp dụng cho `prototype/**`.

## Hệ quả

- Mọi đường dẫn tới `design/prototype/` đã đổi sang `prototype/` (CLAUDE.md, rule, skill build-prototype, planning).
- Artifact TN01 giữ nguyên link; file nguồn giờ là `prototype/tn01-quan-ly-task.html`.
