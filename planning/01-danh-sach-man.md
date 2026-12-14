# Danh sách màn cần vẽ

Thứ tự vẽ theo TN01 → TN02 → TN03. Trạng thái lấy từ SRS; luồng lấy từ [design/flow.md](../design/flow.md). Cột **Handoff**: `–` chưa làm · `Đang` · `Xong` (đã duyệt trên trang Handoff). Màn làm thẳng bằng code trong `handoff/app/`, không qua Figma. Tên trạng thái trong app theo mẫu `SCR-xx / TEN_TRANG_THAI`.

| Mã | Màn | TN | Luồng | Trạng thái / biến thể cần vẽ | Handoff |
| --- | --- | --- | --- | --- | --- |
| SCR-02 | Thêm nhanh (bottom sheet) | TN01 | F1.1 | Trống · đang gõ (Lưu bật) · có chip mặc định · có chip hạn/ưu tiên/nhãn · điền lại bản nháp ("Bản nháp") · lỗi MSG-01 · ≥ 180 ký tự (bộ đếm) / 200 (đỏ) · MSG-03 sau khi lưu | Đang (11 trạng thái trong app, chờ duyệt) |
| SCR-04 | Chọn hạn (bottom sheet) | TN01 | F1.1 | Chưa có hạn · đã có hạn (hiện "Bỏ hạn") · chọn ngày đã qua (ghi chú quá hạn) · bật thêm giờ | Đang (4 trạng thái trong app, chờ duyệt) |
| SCR-05 | Chọn nhãn (bottom sheet) | TN01 | F1.3 | Danh sách nhãn · đang gõ lọc · dòng "Tạo nhãn …" · đủ 3 nhãn (MSG-04) · đủ 20 nhãn (MSG-05) · chưa có nhãn nào | Đang (6 trạng thái trong app, chờ duyệt) |
| SCR-03 | Chi tiết việc | TN01 | F1.4 | Việc đã tạo · mở từ Mở rộng chưa có tiêu đề (ô tròn disabled, ẩn thông tin) · việc đã xong · đang tự lưu · lỗi MSG-02 · menu ⋯ | Đang (6 trạng thái trong app, chờ duyệt) |
| SCR-06 | Quản lý nhãn | TN01 | F1.5 | Có nhãn · đổi tên inline · trùng tên MSG-09 · bảng 12 màu · popup MSG-06 · màn trống | Đang (7 trạng thái trong app, chờ duyệt) |
| SCR-10 | Bản nháp lưu trữ | TN01 | F1.5 | Có bản nháp · vuốt xoá + Hoàn tác · popup MSG-21 · màn trống | Đang (4 trạng thái trong app, chờ duyệt) |
| SCR-07 | Đã xong | TN02 | F2.2, F2.3 | Nhóm theo ngày + số đếm · dòng "Xong trễ" · bỏ tích + MSG-11 · popup MSG-12 · snackbar MSG-13 · màn trống MSG-14 | Đang (7 trạng thái trong app, chờ duyệt) |
| SCR-01 | Danh sách việc (Hôm nay · Sắp tới · Tất cả) | TN03 | F1.2, F2.1, F3.1, F3.2 | `DANG_TAI` skeleton · `TRONG_LAN_DAU` MSG-15 · `TRONG_DA_XONG` MSG-16/17/18 · `CO_DU_LIEU` · `DANG_LOC` hàng chip · `LOC_KHONG_CO` MSG-19 · nhóm Quá hạn mở/thu gọn · badge Hôm nay | Đang (20 trạng thái trong app, chờ duyệt) |
| SCR-08 | Bộ lọc & sắp xếp (bottom sheet) | TN03 | F3.1, F3.2 | Chưa chọn · đã chọn nhãn + ưu tiên · "Xem 0 việc" · chưa có nhãn | Đang (5 trạng thái trong app, chờ duyệt) |
| SCR-09 | Tìm kiếm | TN03 | F3.3 | `CHUA_NHAP` gợi ý · `CO_KET_QUA` 2 nhóm, tô từ khoá · có lọc kèm · `KHONG_CO_KET_QUA` MSG-20 | Đang (6 trạng thái trong app, chờ duyệt) |

## Thành phần dùng chung

| Thành phần | Dùng ở | Mô tả ở | Trạng thái cần vẽ |
| --- | --- | --- | --- |
| Dòng việc | SCR-01, SCR-07, SCR-09 | SRS TN02 §7 | Chưa xong (viền theo ưu tiên) · quá hạn · `DANG_HOAN_THANH` · đã xong · xong trễ · vuốt phải "Xong" · vuốt trái "Xoá" |
| Snackbar hoàn tác | Cả app | SRS TN01 §7 | MSG-08 · MSG-10 · MSG-13 |
| Toast | Cả app | SRS TN01, TN02 | MSG-02 · MSG-03 · MSG-11 |
| Tab bar | SCR-01, SCR-07 | SRS TN03 §7 | 4 tab, badge Hôm nay (tối đa "99+") |
| Chip nhãn | Nhiều màn | SRS TN01 BR-05 | 12 màu, luôn có tên, có/không ✕ |
