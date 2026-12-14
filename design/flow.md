# Flow đã chốt

> Kết luận từ research flow iOS (Mobbin) đối chiếu PRD/SRS. Lý do từng lựa chọn ở [decisions/](../decisions/README.md). Ảnh và dẫn chứng từng bước: report trong `../../de01-quan-ly-cong-viec-ca-nhan-research/research-flow/`.
>
> Research đã xem: TN01 10 flow / 58 màn · TN02 7 flow / 24 màn · TN03 9 flow / 34 màn.

## Bản đồ màn

```mermaid
flowchart LR
  subgraph TN03["TN03 · Xem, lọc & tìm kiếm"]
    S01["SCR-01 Danh sách việc"]
    S08["SCR-08 Bộ lọc & sắp xếp"]
    S09["SCR-09 Tìm kiếm"]
  end
  subgraph TN01["TN01 · Quản lý task"]
    S02["SCR-02 Thêm nhanh"]
    S03["SCR-03 Chi tiết việc"]
    S04["SCR-04 Chọn hạn"]
    S05["SCR-05 Chọn nhãn"]
    S06["SCR-06 Quản lý nhãn"]
    S10["SCR-10 Bản nháp lưu trữ"]
  end
  subgraph TN02["TN02 · Hoàn thành & mở lại"]
    S07["SCR-07 Đã xong"]
  end
  S01 -->|Nút +| S02
  S01 -->|Chạm việc| S03
  S01 -->|Nút lọc| S08
  S01 -->|Nút tìm| S09
  S02 -->|Mở rộng| S03
  S02 --> S04
  S02 --> S05
  S03 --> S04
  S03 --> S05
  S01 -->|Cài đặt| S06
  S01 -->|Cài đặt| S10
  S10 -->|Khôi phục| S02
  S01 -->|Tab Đã xong| S07
  S09 -->|Chạm kết quả| S03
  S07 -->|Chạm việc| S03
```

## TN01 · Quản lý task

### F1.1 Tạo việc · ô nhập nổi trên bàn phím

Tham chiếu: Todoist, Superlist, Tiimo.

| # | Màn | Người dùng | App |
| --- | --- | --- | --- |
| 1 | SCR-01 | Bấm "+" | Mở SCR-02, bàn phím bật sẵn, chip mặc định theo danh sách (BR-06) |
| 2 | SCR-02 | Gõ tiêu đề | Nút Lưu bật khi hợp lệ (BR-01) |
| 3 | SCR-02 → SCR-04 / SCR-05 | (Tuỳ chọn) chạm Hạn / Ưu tiên / Nhãn | Chọn xong quay về ô nhập, bàn phím giữ |
| 4 | SCR-02 | Bấm Lưu hoặc Xong | Việc vào danh sách; ô nhập trống để ghi tiếp; khác danh sách → MSG-03 · Xem |
| 5 | SCR-02 | Vuốt xuống / chạm ngoài | Đóng; còn chữ → giữ bản nháp 12 giờ (BR-28) |

Nhánh: "Mở rộng" → SCR-03 mang theo dữ liệu (UC-01 A5).

### F1.2 Xoá việc · vuốt trái, Hoàn tác 5 giây

Tham chiếu: Numo (cách vuốt), thêm Hoàn tác.

| # | Màn | Người dùng | App |
| --- | --- | --- | --- |
| 1 | SCR-01 | Vuốt trái dòng việc | Lộ nút Xoá đỏ |
| 2 | SCR-01 | Bấm Xoá | Ẩn việc, snackbar MSG-08 · Hoàn tác (5 giây) |
| 3 | SCR-01 | (Tuỳ chọn) bấm Hoàn tác | Việc về đúng vị trí cũ |

Thay thế: SCR-03 → menu ⋯ → Xoá → đóng SCR-03 rồi mới hiện snackbar.

### F1.3 Gán nhãn · ô "Tìm hoặc tạo nhãn"

Tham chiếu: Superlist (ô tìm/tạo), Fiverr (chọn sẵn nhãn mới).

| # | Màn | Người dùng | App |
| --- | --- | --- | --- |
| 1 | SCR-05 | Gõ vài chữ | Lọc nhãn có sẵn |
| 2 | SCR-05 | Không khớp → chạm "Tạo nhãn "{tên}"" | Tạo nhãn, tự gán màu kế tiếp, chọn sẵn |
| 3 | SCR-05 | Bấm Xong | Về ô nhập / SCR-03 với chip nhãn |

### F1.4 Sửa việc · tự lưu (tự thiết kế, chưa có tham chiếu)

Chạm việc → SCR-03 → sửa trường nào lưu trường đó sau 500 ms (BR-07) → Quay lại. Xoá trống tiêu đề → giữ tên cũ, MSG-02. Đổi hạn làm việc rời danh sách → MSG-03.

### F1.5 Quản lý nhãn · Bản nháp (tự thiết kế)

- Cài đặt → Nhãn (SCR-06): đổi tên inline (trùng → MSG-09), đổi màu bằng chấm màu, xoá có MSG-06 kèm số việc.
- Cài đặt → Bản nháp (SCR-10): chạm để khôi phục vào SCR-02 (đang có bản nháp khác → MSG-21), vuốt trái để xoá có Hoàn tác.

## TN02 · Hoàn thành & mở lại

### F2.1 Hoàn thành · tích 1 lần, snackbar Hoàn tác

Tham chiếu: Todoist.

| # | Màn | Người dùng | App |
| --- | --- | --- | --- |
| 1 | SCR-01 | Chạm ô tròn (hoặc vuốt phải > 40%) | Ô đầy, gạch ngang, rung nhẹ (BR-13) |
| 2 | SCR-01 | (Tuỳ chọn) chạm lại trong 1 giây | Huỷ, không ghi gì |
| 3 | SCR-01 | – | Sau 1 giây việc rời danh sách, snackbar MSG-10 · Hoàn tác |
| 4 | SCR-01 | – | Việc cuối của Hôm nay → MSG-16 "Bạn đã xong hết việc hôm nay!" |

### F2.2 Xem lại & mở lại · tab Đã xong

Tham chiếu: Evernote "Completed (1)", Amie "Hide 1 done" (kiểu nhóm có số đếm).

| # | Màn | Người dùng | App |
| --- | --- | --- | --- |
| 1 | SCR-07 | Mở tab Đã xong | Nhóm Hôm nay / Hôm qua / {thứ, dd/mm} + số việc; "Xong lúc {giờ}", "Xong trễ" |
| 2 | SCR-07 | Bỏ tích 1 việc | Việc về `CHUA_XONG`, toast MSG-11 "Đã chuyển về {danh sách}" |

### F2.3 Xoá tất cả việc đã xong

Làm ngược Superlist.

| # | Màn | Người dùng | App |
| --- | --- | --- | --- |
| 1 | SCR-07 | Menu ⋯ → "Xoá tất cả việc đã xong" | Popup MSG-12 ghi số việc, nút đỏ "Xoá {n} việc" |
| 2 | SCR-07 | Xác nhận | Xoá, snackbar MSG-13 · Hoàn tác 5 giây |

## TN03 · Xem, lọc & tìm kiếm

### F3.1 Lọc · hàng chip luôn hiện

Tham chiếu: Jira (chip + ✕ + số kết quả), sửa để chip ghi tên giá trị.

| # | Màn | Người dùng | App |
| --- | --- | --- | --- |
| 1 | SCR-01 | Bấm nút Lọc | Mở SCR-08 |
| 2 | SCR-08 | Chọn nhãn / ưu tiên | Nút "Xem {n} việc" cập nhật ngay |
| 3 | SCR-08 | Bấm "Xem {n} việc" | Về SCR-01, hàng chip ghi tên giá trị, mỗi chip có ✕, cuối là "Xoá lọc" |
| 4 | SCR-01 | Không việc nào khớp | MSG-19 + "Xoá lọc" |

### F3.2 Sắp xếp · nút ghi tên

Tham chiếu: Superlist. Nhãn hiện "Theo hạn" / "Theo ưu tiên" / "Mới tạo trước"; chọn trong SCR-08 (BR-22, BR-23).

### F3.3 Tìm kiếm · màn riêng

Tham chiếu: Todoist (màn tìm, tô từ khoá), gộp việc đã xong vào kết quả.

| # | Màn | Người dùng | App |
| --- | --- | --- | --- |
| 1 | SCR-01 | Bấm Tìm | Mở SCR-09, gợi ý "Gõ để tìm trong tất cả việc, kể cả việc đã xong" |
| 2 | SCR-09 | Gõ từ khoá | Sau 300 ms: nhóm "Chưa xong" rồi "Đã xong", tô đậm phần khớp |
| 3 | SCR-09 | (Tuỳ chọn) chip lọc kèm | Trạng thái / Nhãn / Ưu tiên |
| 4 | SCR-09 | Chạm kết quả | Mở SCR-03 |
| 5 | SCR-09 | Không có kết quả | MSG-20 nhắc lại từ khoá |

## Tự thiết kế (chưa có tham chiếu)

| Tính năng | Phần |
| --- | --- |
| TN01 | Màn chi tiết tự lưu · Cài đặt → Nhãn · Nhãn có màu · Báo "Đã chuyển sang …" khi đổi hạn · Bản nháp lưu trữ |
| TN02 | Vuốt phải để hoàn thành · Rung nhẹ · Giữ việc 1 giây · Nhóm theo ngày hoàn thành · Mở lại từ tab Đã xong |
| TN03 | Nhóm Quá hạn thu gọn khi > 5 việc · Badge tab Hôm nay · Tìm không dấu · Nhớ bộ lọc khi đóng app · Màn trống (người mới, xong hết, lọc không ra) |

## Cần tránh (lỗi nặng thấy ở tham chiếu)

- Xoá không có Hoàn tác (Numo, Fabric).
- Thao tác hàng loạt chỉ có xác nhận, không nói số lượng, không hoàn tác (Superlist).
- Đang lọc mà danh sách không báo gì (Todoist, Me+).
