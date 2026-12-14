# Tạo việc bằng ô nhập nổi trên bàn phím

## Bối cảnh

TN01 cần tạo 1 việc ≤ 5 giây (PRD TN01 §1.3) và nguyên tắc "Ghi trước, chi tiết sau". Research 10 flow iOS thấy 3 kiểu tạo nhanh: ô nhập nổi trên bàn phím kèm chip (Todoist, Superlist, Tiimo), thẻ nhập trong danh sách (Fabric), màn tạo riêng (Liven). Nguồn: [huong-di TN01](../../de01-quan-ly-cong-viec-ca-nhan-research/research-flow/TN01-quan-ly-task/huong-di.md).

## Quyết định

- SCR-02 là bottom sheet: ô tiêu đề nổi trên bàn phím, hàng icon Hạn · Ưu tiên · Nhãn · Mở rộng ngay dưới.
- Lưu xong ô nhập vẫn mở và trống, bàn phím giữ nguyên, có MSG-03 khi việc rơi sang danh sách khác.
- Chọn hạn/nhãn xong quay về ô nhập, không rời danh sách.
- Không chọn: thẻ nhập trong danh sách (link chữ nhỏ, khó bấm), màn tạo riêng (8 bước, không thấy bàn phím).

## Hệ quả

- Hàng chip phải không tràn và không bị cắt (lỗi Todoist b12–16); nhãn không giấu trong menu "⋯".
- Ghi được nhiều việc liền nhau (AC04, AC06).
