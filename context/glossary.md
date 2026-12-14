# Thuật ngữ

Dùng đúng từ trong cột "Gọi là" ở mọi tài liệu và trên giao diện.

## Đối tượng

| Gọi là | Không gọi là | Nghĩa |
| --- | --- | --- |
| Việc | task, công việc (trên UI) | Một mục cần làm. Trong code/data là `Task` |
| Tiêu đề | tên việc, title | Bắt buộc, 1–200 ký tự (BR-01) |
| Ghi chú | mô tả, note | Tuỳ chọn, ≤ 2.000 ký tự (BR-02) |
| Hạn | deadline, due date | Ngày, giờ tuỳ chọn; không có giờ thì tính đến 23:59 (BR-03) |
| Ưu tiên | priority | Cao · Trung bình · Thấp · Không (BR-04) |
| Nhãn | tag, label, danh mục | ≤ 3 nhãn/việc, ≤ 20 nhãn/app, mỗi nhãn 1 màu trong 12 màu (BR-05) |
| Bản nháp | draft | Nội dung ô nhập chưa lưu; tự điền lại trong 12 giờ (BR-28) |
| Bản nháp lưu trữ | archive draft | Bản nháp quá 12 giờ, ở Cài đặt → Bản nháp, tối đa 20 bản (SCR-10) |

## Danh sách

| Gọi là | Nghĩa |
| --- | --- |
| Hôm nay | Việc chưa xong có hạn ≤ cuối hôm nay, gồm nhóm Quá hạn (BR-19) |
| Sắp tới | Việc chưa xong có hạn từ ngày mai; nhóm theo 7 ngày rồi "Sau này" (BR-20) |
| Tất cả | Mọi việc chưa xong: Quá hạn, Có hạn, Không có hạn (BR-21) |
| Đã xong | Tab việc đã hoàn thành, nhóm theo ngày hoàn thành (BR-16) |

## Trạng thái việc

| Mã | Nghĩa | Lưu xuống máy? |
| --- | --- | --- |
| `CHUA_XONG` | Đang làm | Có (`status = OPEN`) |
| `QUA_HAN` | `CHUA_XONG` và hạn < hiện tại; suy ra, không lưu riêng | Không |
| `DA_XONG` | Đã hoàn thành; có thể kèm **Xong trễ** (`completed_late`) | Có (`status = DONE`) |
| `DANG_XOA` | Vừa xoá, còn trong 5 giây hoàn tác | Không |
| `DANG_HOAN_THANH` | 1 giây sau khi tích, việc còn trên danh sách | Không (trạng thái giao diện) |
| `CHO_HOAN_TAC` | Đã rời danh sách, snackbar còn | Không (trạng thái giao diện) |

## Thao tác và thông báo

| Gọi là | Nghĩa |
| --- | --- |
| Thêm nhanh | Bottom sheet ô nhập mở từ nút "+" (SCR-02) |
| Mở rộng | Từ Thêm nhanh sang màn Chi tiết, mang theo dữ liệu (UC-01 A5) |
| Tự lưu | Lưu 500 ms sau lần gõ cuối hoặc khi rời trường (BR-07) |
| Hoàn tác | Nút trên snackbar, có hiệu lực 5 giây |
| Mở lại | Bỏ tích việc đã xong, đưa về `CHUA_XONG` |
| Snackbar | Thông báo đáy màn **có nút Hoàn tác**, 5 giây, mỗi lúc 1 cái |
| Toast | Thông báo ngắn, không có Hoàn tác (có thể có "Xem") |
| Popup | Hộp xác nhận; chỉ dùng khi ảnh hưởng nhiều việc |

## Mã tài liệu

| Mã | Nghĩa |
| --- | --- |
| DE01 | Đề 1 |
| TN01–03 | Tính năng |
| UC / US / AC | Use case / User story / Acceptance criteria |
| BR-01…29 | Quy tắc nghiệp vụ, đánh số liên tục cả đề |
| MSG-01…21 | Thông báo, đánh số liên tục cả đề |
| SCR-01…10 | Màn hình |
