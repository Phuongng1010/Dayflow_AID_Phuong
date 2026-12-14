# Tóm tắt sản phẩm

## Một câu

App giúp **một người** ghi nhanh và hoàn thành việc cần làm hằng ngày, trên **một thiết bị**, không tài khoản, chạy offline.

## Vấn đề

Người đi làm và sinh viên ghi việc rải rác ở ghi chú điện thoại, giấy nhớ, tin nhắn tự gửi. App phổ biến bắt tạo tài khoản và nặng tính năng làm việc nhóm. Dayflow chỉ phục vụ một người, ưu tiên thao tác nhanh.

## Tính năng (MVP)

| Mã | Tính năng | Mục tiêu đo được |
| --- | --- | --- |
| TN01 | Quản lý task: tạo nhanh, hạn, ưu tiên, nhãn, sửa tự lưu, xoá có hoàn tác, quản lý nhãn, bản nháp | Tạo 1 việc ≤ 5 giây; ≥ 50% việc có chi tiết; không mất việc vì xoá nhầm hay quên lưu |
| TN02 | Hoàn thành & mở lại: 1 chạm là xong, hoàn tác, tab Đã xong, mở lại, xoá tất cả việc đã xong | Lấy lại việc tích nhầm ≤ 1 chạm; ≥ 40% việc xong trong 7 ngày |
| TN03 | Xem, lọc & tìm kiếm: Hôm nay, Sắp tới, Tất cả; lọc nhãn, ưu tiên; 3 cách sắp xếp; tìm kiếm; màn trống | Mở app ≤ 1 giây thấy việc hôm nay; tìm 1 việc ≤ 10 giây |

## Nguyên tắc sản phẩm

- **Ghi trước, chi tiết sau:** chỉ tiêu đề là bắt buộc.
- **Mặc định theo ngữ cảnh:** tạo từ Hôm nay thì hạn hôm nay.
- **Không có nút Lưu:** màn chi tiết tự lưu.
- **Hoàn tác thay cho hỏi xác nhận.**
- **Một chạm là xong**, phản hồi rõ (ô đầy, gạch ngang, rung nhẹ).
- **Hôm nay là trên hết:** app luôn mở vào Hôm nay, quá hạn nằm trên cùng.
- **Luôn biết mình đang lọc gì:** chip lọc luôn hiện.
- **Màn trống có việc để làm:** nói vì sao trống, đưa đúng 1 hành động.

## Điều hướng

Tab bar: Hôm nay · Sắp tới · Tất cả · Đã xong. Header: Tìm kiếm, Lọc, Cài đặt (Nhãn, Bản nháp). Nút "+" nổi trên mọi danh sách.

## Ngoài phạm vi cả đề

Tài khoản và đồng bộ, chia sẻ việc, việc lặp lại, thói quen, nhắc việc, việc con, đính kèm, bản Web, nhập giọng nói, thống kê năng suất, lịch tháng, Kanban, kéo thả.

Chi tiết: [PRD/SRS trong doc/](../doc/) · Thuật ngữ: [glossary.md](glossary.md) · Người dùng: [persona.md](persona.md)
