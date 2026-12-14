---
name: build-prototype
description: Dựng hoặc sửa prototype HTML cho một màn của Dayflow (SCR-01…SCR-10) trong prototype/, đúng SRS, flow đã chốt và concept UI. Dùng khi người dùng nói "dựng prototype", "build prototype", "làm màn SCR-xx", "prototype màn Thêm nhanh / Đã xong / Tìm kiếm…", "thêm trạng thái … vào prototype", hoặc muốn xem một luồng bấm được.
---

# build-prototype

Dựng **một màn mỗi lần**, đủ mọi trạng thái của màn đó, bấm được. Không thêm tính năng ngoài PRD/SRS.

## 0. Xác định màn

- Người dùng nói tên hoặc mã màn → đối chiếu bảng trong `planning/01-danh-sach-man.md` để ra `SCR-xx`.
- Không rõ màn nào → hỏi lại, đưa danh sách màn còn `–` ở cột Prototype, gợi ý theo thứ tự TN01 → TN02 → TN03.

## 1. Đọc đúng chỗ, không đọc thừa

| Cần | Đọc |
| --- | --- |
| Trạng thái phải vẽ | `planning/01-danh-sach-man.md`, dòng của màn |
| Luồng, bước, tham chiếu | `design/flow.md`, mục F… của màn |
| Thành phần, hành vi | SRS mục 7 (mô tả màn) trong `doc/ba/srs/0N-….md` |
| Quy tắc | Các BR được nhắc trong mục 7 của màn, tra ở mục 3 của SRS |
| Chữ trên UI | SRS mục 9 (MSG), lấy **nguyên văn**; từ ngữ theo `context/glossary.md` |
| Giao diện | `design/concept-ui/design-tokens.json` (giá trị) + `VISUAL_DIRECTION.md` mục 6–9 (nút, card, icon, nav) |

Không đọc: PRD, `_archive/`, folder research.

## 2. Nền chung (chỉ làm khi chưa có)

Kiểm tra `prototype/assets/app.css`. Chưa có thì dựng nền trước, rồi mới dựng màn:

1. **`assets/app.css`**
   - Đổi token thành biến CSS trên `:root`: `--color-canvas`, `--color-ink`, `--radius-card`, `--space-4`… Không viết mã màu hay bo góc thẳng vào màn.
   - Font Manrope, fallback system sans-serif. Mở màn có chữ tiếng Việt để kiểm tra dấu hiển thị đúng. Thiếu glyph thì đổi sang Plus Jakarta Sans hoặc Inter, rồi ghi một quyết định vào `decisions/`.
   - Khung máy 390×844, safe area, tab bar nổi.
2. **Primitive dùng chung** (class CSS, viết trong `app.css`):
   - nút primary, nút tròn tiện ích, chip, chip nhãn 12 màu
   - dòng việc, bao gồm ô tròn theo ưu tiên, quá hạn, đã xong, xong trễ, vuốt trái/phải
   - tiêu đề nhóm, bottom sheet, snackbar có Hoàn tác, toast, popup, empty state, tab bar 4 tab có badge
3. **`assets/app.js`**
   - Đọc `?state=` trên URL để bật trạng thái.
   - Thanh chuyển trạng thái nhỏ ở đầu trang, chỉ dùng khi xem prototype.
   - `showSnackbar(text, onUndo)`: mỗi lúc chỉ 1 snackbar, tự ẩn sau 5 giây.
   - Link tới màn chưa dựng → hiện toast "Đang làm".
4. **`data/`**: `tasks.json`, `labels.json`, `drafts.json` theo mô hình dữ liệu ở SRS TN01 mục 8.
   - Dữ liệu mẫu tiếng Việt, đủ các trường hợp: quá hạn, hôm nay có giờ, hôm nay không giờ, 7 ngày tới, "Sau này", không hạn, đã xong, xong trễ.
   - Có việc mang 3 nhãn, việc có tiêu đề dài, việc có ghi chú.
5. **`index.html`**
   - Mục lục theo luồng F1.1…F3.3, mỗi màn có link tới từng trạng thái.
   - Màn chưa dựng hiện chữ "Đang làm".

## 3. Dựng màn

- File `screens/scr-xx-ten.html`, ví dụ `scr-02-them-nhanh.html`. Chỉ nạp `../assets/app.css`, `../assets/app.js`, không chép style chung vào màn.
- Mỗi trạng thái trong `01-danh-sach-man.md` mở được bằng `?state=<ten>`. Tên state lấy theo mã trong SRS khi có (`TRONG_LAN_DAU`, `DANG_LOC`…).
- Mọi nút đều làm gì đó: đi màn khác, đổi trạng thái, hoặc hiện "Đang làm".
- Tab bar đúng SRS: Hôm nay · Sắp tới · Tất cả · Đã xong. Không dùng ví dụ điều hướng trong concept UI.
- Thao tác vuốt phải có nút thay thế: menu ⋯ hoặc nút hiện khi focus.

## 4. Tự kiểm trước khi báo xong

- [ ] Đủ mọi trạng thái của màn trong `01-danh-sach-man.md`.
- [ ] Chữ khớp nguyên văn MSG; không có chữ tiếng Anh sót lại.
- [ ] Không link chết; link tới màn chưa có hiện "Đang làm".
- [ ] Vùng chạm ≥ 44 px. Ưu tiên và quá hạn có chữ hoặc icon, không chỉ dựa vào màu.
- [ ] Chữ quan trọng không dùng màu `mutedDecorative`. Tương phản ≥ 4.5:1 trên nền thật.
- [ ] Tiêu đề dài xuống dòng, không bị cắt. Snackbar và nút "+" không che nội dung.
- [ ] Không có tính năng ngoài PRD: thống kê, lặp lại, nhắc việc…
- [ ] Mở thử trên server tĩnh, chạy từ gốc `Dayflow/` rồi mở `http://localhost:8000/prototype/`:
  ```bash
  python3 -m http.server 8000
  ```
  `fetch` tới `data/*.json` không chạy khi mở file trực tiếp bằng `file://`.

## 5. Ghi lại

- Cập nhật cột **Prototype** của màn trong `planning/01-danh-sach-man.md`: `Đang` hoặc `Xong`.
- Cập nhật `index.html`.
- Có chỗ phải lệch SRS hoặc concept UI → ghi vào `decisions/`, không lệch âm thầm.
- Báo người dùng: đường dẫn màn, danh sách `?state=`, những gì chưa làm.
