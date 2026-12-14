# doc · PRD và SRS

PO viết PRD (`po/prd/`), BA viết SRS (`ba/srs/`). Mỗi role chỉ sửa trong phân vùng của mình. File đánh số theo tính năng: `01-tn01-…`, `02-tn02-…`, `03-tn03-…`; cùng tên ở cả 2 thư mục.

| Làm gì | Đọc file nào | KHÔNG đọc |
| --- | --- | --- |
| Hỏi vì sao làm, cho ai, đo bằng gì | `po/prd/0N-…md` | `ba/srs/` |
| Hỏi quy tắc, trạng thái, màn, thông báo | `ba/srs/0N-…md` | `po/prd/` (trừ khi cần lý do) |
| Viết / sửa PRD | `po/prd/` + `../context/` | `../handoff/`, `../platform/` |
| Viết / sửa SRS | PRD cùng số + `ba/srs/01-tn01-quan-ly-task.md` mục 4.1 (trạng thái chung) | `../handoff/`, `../platform/` |
| Thêm BR / MSG mới | Mã cuối hiện tại: BR-29, MSG-21. Đánh tiếp, ghi vào README gốc | – |

- PRD và SRS lệch nhau → SRS thắng.
- Mã BR/MSG liên tục cả đề: TN01 BR-01–11, 28 · MSG-01–09, 21; TN02 BR-12–18 · MSG-10–14; TN03 BR-19–27, 29 · MSG-15–20.
- Bản gốc đề bài ở `../../AID tài liệu/de01-quan-ly-cong-viec-ca-nhan-main/`; từ 28/11/2026 sửa ở đây, không đồng bộ ngược.
