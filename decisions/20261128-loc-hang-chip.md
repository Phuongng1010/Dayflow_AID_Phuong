# Lọc bằng hàng chip luôn hiện + bottom sheet

## Bối cảnh

PRD TN03 §4.3 "Luôn biết mình đang lọc gì". Trong 5 flow lọc, chỉ Jira luôn hiện chip lọc; Todoist và Me+ lọc xong không báo đang lọc (mức nặng). Nguồn: [huong-di TN03](../../de01-quan-ly-cong-viec-ca-nhan-research/research-flow/TN03-xem-loc-tim-kiem/huong-di.md).

## Quyết định

- Đang lọc → hàng chip luôn hiện trên đầu danh sách, mỗi chip có ✕, cuối hàng là "Xoá lọc".
- Chip ghi **tên giá trị** (vd "Khách A, Khách B"), không chỉ số lượng như Jira.
- Nút Lọc mở SCR-08; chọn là danh sách cập nhật, nút "Xem {n} việc".
- Mặc định không chọn gì = không lọc (không tích sẵn hết như Todoist).

## Hệ quả

- Bộ lọc nhớ riêng từng danh sách (BR-24), kể cả khi đóng app.
- Cần màn `LOC_KHONG_CO` (MSG-19 + "Xoá lọc").
