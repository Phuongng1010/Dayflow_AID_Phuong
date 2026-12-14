# Dayflow · Đề 1 Quản lý công việc cá nhân

App ghi và hoàn thành việc hằng ngày cho **một người, một thiết bị**: lưu trên máy, không tài khoản, offline. 3 tính năng: TN01 Quản lý task · TN02 Hoàn thành & mở lại · TN03 Xem, lọc & tìm kiếm.

## Bản đồ vùng

| Vùng | Chứa gì | Có CLAUDE.md riêng |
| --- | --- | --- |
| `context/` | Tóm tắt sản phẩm, thuật ngữ, persona. Đọc khi cần hiểu sản phẩm | – |
| `doc/` | PRD (`po/prd/`) và SRS (`ba/srs/`), đánh số theo TN | Có |
| `design/` | `flow.md` (flow đã chốt từ research), `concept-ui/` (visual direction, tokens) | Có |
| `design-system/` | Design system bằng code (nguồn duy nhất, không dùng Figma), sắp theo tầng: `tokens/`, Base `ds-` (`base/`), Snowflake `sf-` (`snowflake/components/`), Template `tpl-` (`snowflake/templates/`, đợt 2). Luật một chiều: chỉ dùng tầng dưới hoặc cùng tầng | Có |
| `handoff/` | Nội dung thật của handoff: app chạy thật ở `app/`, luồng + nguồn + đối chiếu ở `flows/`. Dùng component `design-system/`. Thay cho prototype cũ. Dựng màn bằng skill `build-handoff` | Có |
| `platform/` | Hình thức trưng bày handoff: trang 6 tab, Inspect, link `#…`, đăng công khai ở GitHub Pages (https://phuongng1010.github.io/Dayflow_AID_Phuong/). Nạp `design-system/` và `handoff/`. Mở `platform/index.html` | Có |
| `planning/` | Danh sách màn cần vẽ, tiến độ | Có |
| `decisions/` | Sổ quyết định, mỗi quyết định 1 file `YYYYMMDD-ten.md` | – |
| `sources/` | File thô (scope, survey, file đối tác). Chỉ đọc | – |
| `.claude/` · `scripts/` | Rules, skills. `scripts/`: bộ kiểm tra Node thuần, chạy `bash scripts/chay-kiem-tra.sh` trước khi báo xong | – |
| `_archive/` | Bản cũ: `prototype/`, script và skill của prototype. Không đọc, không sửa | – |

Research (Mobbin, ảnh, report) **không nằm ở đây**: `../de01-quan-ly-cong-viec-ca-nhan-research/research-flow/`. Chỉ mở khi cần dẫn chứng; kết luận đã nằm trong `design/flow.md` và `decisions/`.

## Quy tắc chung

- **Đặt tên:** tên thư mục tiếng Anh (`design/`, `concept-ui/`), tên file tiếng Việt không dấu, chữ thường, nối bằng `-` (`01-danh-sach-man.md`). Đánh số `01-`, `02-` theo thứ tự đọc; quyết định đặt tên `YYYYMMDD-ten.md`; màn prototype đặt tên `scr-xx-ten.html`. Ngoại lệ, giữ nguyên tên: file chuẩn (`CLAUDE.md`, `README.md`, `SKILL.md`, `00-INDEX.md`), file theo mẫu (`context/*`, `design/flow.md`), file nhận từ ngoài (`concept-ui/*`).
- Viết tiếng Việt, câu ngắn. Giữ đúng mã: `SCR-xx` màn, `BR-xx` quy tắc, `MSG-xx` thông báo, `UC-xx` use case. Mã BR/MSG đánh số liên tục cả đề; mã mới đánh tiếp từ số cuối (hiện tại BR-29, MSG-21).
- PRD và SRS lệch nhau → **SRS thắng** (SRS chốt sau). Ví dụ: PRD TN01 §3.2 ghi nhãn không có màu, nhưng SRS BR-05 chốt nhãn có 12 màu.
- Ngoài phạm vi cả đề: tài khoản, đồng bộ, chia sẻ, việc lặp lại, thói quen, nhắc việc, việc con, đính kèm, bản Web. Không tự thêm.
- Xoá một việc dùng **Hoàn tác 5 giây**, không hỏi xác nhận. Chỉ hỏi xác nhận khi ảnh hưởng nhiều việc (xoá nhãn, xoá tất cả việc đã xong).
- `sources/` và `_generated/` không sửa tay. `_archive/` là bản cũ, không đọc.
- Đổi một quyết định → viết file mới trong `decisions/`, ghi rõ thay thế file nào; không sửa, không xoá file cũ.
