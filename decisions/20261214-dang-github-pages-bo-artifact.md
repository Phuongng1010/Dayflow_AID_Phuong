# Đăng handoff lên GitHub Pages, bỏ artifact

Thay thế: phần "publish artifact" trong [20261212-tach-platform-handoff.md](20261212-tach-platform-handoff.md) và [20261213-tach-platform-chia-snowflake.md](20261213-tach-platform-chia-snowflake.md).

## Bối cảnh

Artifact claude.ai chỉ chia sẻ được trong tổ chức Clearer; người ngoài phải được mời và vẫn không mở được.

## Quyết định

- Dự án đẩy lên repo public `Phuongng1010/Dayflow_AID_Phuong`. Trang handoff đăng ở GitHub Pages: https://phuongng1010.github.io/Dayflow_AID_Phuong/
- Đăng bản mới = chạy `bash scripts/chay-kiem-tra.sh`, commit, `git push` lên `main`.
- Xoá hai artifact "Dayflow · Handoff" và "Dayflow Prototype" (14/12/2026). Không publish artifact nữa.

## Hệ quả

- Ai có link đều xem được, không cần tài khoản.
- Toàn bộ thư mục công khai (PRD, SRS, decisions, `_archive/`). Muốn giấu thứ gì thì thêm vào `.gitignore` trước khi push.
- `platform/artifact-entry.html` bỏ; `index.html` ở gốc làm lối vào.
