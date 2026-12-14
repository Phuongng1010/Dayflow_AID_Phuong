# Bỏ prototype, gộp vào handoff

Thay thế: [20261128-tach-prototype-ra-goc.md](20261128-tach-prototype-ra-goc.md).

## Bối cảnh

Prototype (`prototype/`) và platform handoff (`handoff/`) cùng cho xem và bấm thử các màn, nhưng hai bộ giao diện khác nhau: prototype tự vẽ CSS riêng, handoff vẽ bằng `design-system/`. Giữ cả hai là giữ hai nguồn phải khớp tay, và hai thư mục, hai link artifact.

## Quyết định

- Mọi năng lực của prototype chuyển vào `handoff/`: app chạy thật (`app/`), luồng, nguồn tài liệu, đối chiếu (`flows/`), Inspect 5 ngăn (Component, Truy nguồn, Nhật ký, Đối chiếu, Giả lập), tab Flow chạy theo luồng trên app thật.
- Trạng thái đặt tên `SCR-xx / TEN_TRANG_THAI`, khớp planning. Khoá cũ của prototype vẫn mở được qua `DF.App.OLD_MAP`.
- `prototype/`, `scripts/build-prototype.py`, `scripts/prototype-screen-panel.js`, skill `build-prototype`, rule `prototype.md` chuyển vào `_archive/` (không xoá hẳn).
- Skill mới `build-handoff`, rule mới `.claude/rules/handoff.md`.
- Link artifact prototype cũ (Dayflow Prototype) publish lại bằng bản handoff, để ai giữ link cũ vẫn thấy bản mới nhất.

## Hệ quả

- Chỉ còn một nơi xem và bấm thử: artifact Dayflow · Handoff. Một bộ giao diện.
- Tab Flow ghi nhận bước theo thao tác thật trên app, thay cho chạm đúng vùng trên khung vẽ tay.
- Một số chi tiết chạy khác prototype do bám component (ghi ở `handoff/app/thieu-component.md`), chờ thêm component vào `design-system/`.
