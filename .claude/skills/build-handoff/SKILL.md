---
name: build-handoff
description: Dựng hoặc sửa màn, trạng thái, luồng của Dayflow (SCR-01…SCR-10, F1.1…F3.3) bằng code trong handoff/, vẽ bằng component design-system/, đúng SRS và flow đã chốt. Dùng khi người dùng nói "dựng màn SCR-xx", "thêm trạng thái …", "làm luồng F…", "vẽ màn Thêm nhanh / Đã xong / Tìm kiếm…", "dựng prototype", "build prototype", hoặc muốn xem một luồng bấm được. Không dùng Figma.
---

# build-handoff

Màn làm thẳng bằng code. Không qua Figma. Không thêm tính năng ngoài PRD/SRS.

## 0. Xác định việc

- Người dùng nói tên màn, trạng thái hoặc luồng → tra `planning/01-danh-sach-man.md` ra `SCR-xx` và luồng `F…`.
- Không rõ → hỏi lại, đưa danh sách màn còn `–` hoặc `Đang` ở cột Handoff, gợi ý theo TN01 → TN02 → TN03.

## 1. Đọc đúng chỗ, không đọc thừa

| Cần | Đọc |
| --- | --- |
| Trạng thái phải có | `planning/01-danh-sach-man.md`, dòng của màn |
| Luồng, bước | `design/flow.md`, mục F… ; dữ liệu luồng trong `handoff/flows/luong.js` |
| Thành phần, hành vi | SRS mục 7 trong `doc/ba/srs/0N-….md` |
| Quy tắc | BR được nhắc trong mục 7, tra ở mục 3 của SRS |
| Chữ trên UI | SRS mục 9 (MSG), lấy **nguyên văn**; từ ngữ theo `context/glossary.md` |
| Component có sẵn | `design-system/CLAUDE.md` (tầng, quy ước) và `design-system/_generated/dung-o-dau.md` (component → tầng → luồng → màn) |
| Cách app chạy | `handoff/CLAUDE.md` |
| Trang, Inspect, đăng GitHub Pages | `platform/CLAUDE.md` |

Không đọc: PRD (trừ khi SRS thiếu), `_archive/`, research (chỉ mở khi cần dẫn chứng bố cục).

## 2. Component

- Mỗi phần của màn phải là component `DF.*` có sẵn.
- Thiếu → thêm vào `design-system/` trước, đúng tầng. Bỏ app việc cần làm đi vẫn còn nghĩa → Base `design-system/base/base.js` + `.css`, class `.ds-*`. Biết dữ liệu, luật Dayflow (việc, nhãn, ưu tiên, hạn, bản nháp, lọc) → Snowflake `design-system/snowflake/components/snowflake.js` + `.css`, class `.sf-*`. Chỉ dùng tầng dưới hoặc cùng tầng, chỉ đọc token Semantic / Dimension / Typography / Shadow.
- Đầu component ghi `// Component:`, `// Lấy instance từ:`; Snowflake thêm `// Sinh từ: F…, SCR-xx, BR-xx` và `// Luật nghiệp vụ giữ bên trong:` (mẫu ở `design-system/CLAUDE.md`). Ghi vào `handoff/app/thieu-component.md` cho tới khi xong.
- Component mới là quyết định giao diện: báo người dùng duyệt trên trang Handoff `platform/index.html` (tab Component base / Snowflake).
- Khung bố cục có slot, nhiều màn dùng chung, không dữ liệu → Template `design-system/snowflake/templates/<tên>.js` + `.css`, class `.tpl-*`, hàm `DF.Tpl…`; chỉ dùng Base, Snowflake. Đầu template ghi `// Component:`, `// Chứa gì:`, `// Lấy instance từ:` (phần cố định), `// Slot:`, `// Dùng ở màn:`, `// Vì sao có:`.
- Không viết CSS riêng cho màn. CSS bổ sung trong `handoff/app/app.css` chỉ để xếp chỗ, tiền tố `.app-`, chỉ dùng biến token. Màn không tạo class `ds-` / `sf-` / `tpl-` mới.

## 3. Dựng

1. Quy tắc, thao tác → `handoff/app/state.js` (không đụng DOM). Mỗi thao tác theo luồng gọi log với mã bước (`F1.1.3`) và khoá nguồn.
2. Vẽ → mỗi màn một file `handoff/screens/scr-xx-ten.js` (tên theo planning; màn chưa có mã như Cài đặt: `cai-dat.js`):
   1. **Chọn template** ở `design-system/snowflake/templates/`: Tab Screen `DF.TplTabScreen` (màn có Tab Bar: SCR-01, SCR-07), Full Screen `DF.TplFullScreen` (màn đẩy: SCR-03, 06, 09, 10, Cài đặt), Bottom Sheet `DF.TplBottomSheet` (sheet đè lên màn nền: SCR-02, 04, 05, 08). Đúng một template mỗi màn. Màn cần khung mới mà nhiều màn dùng chung → thêm template (chỉ lấy sẵn phần mọi màn dùng khung đều có, còn lại là slot), không tự dựng khung trong màn.
   2. **Lấp slot** bằng Snowflake / Base (`header`, `content`, `notices`, `overlay`…; sheet: `sheet`, `below`). Dữ liệu cụ thể và chữ MSG nằm ở màn, không ở template.
   3. **Không tạo component trong màn**: không định nghĩa `DF.<Tên>`, không viết markup class `ds-` / `sf-` / `tpl-`, không cắt chuỗi HTML của component. Thiếu prop hay component → sửa `design-system/` (mục 2).
   4. Đầu file ghi `Template:`, `Instance dùng:`, `Preset:`; ghi vào `DF.AppScreens['SCR-xx'] = { code, ten, template, render(app, lop) }`. Hàm phụ chung (dòng việc, nhãn) ở `handoff/screens/phu-tro.js`; snackbar, menu, hộp thoại ở `lop-phu.js`.
   5. `handoff/app/view.js` chỉ điều phối: thêm nhánh chọn màn (`pageOf`) hoặc sheet (`sheetOf`) nếu là màn mới. Nạp file màn mới trong `platform/index.html` (sau `state.js`, trước `view.js`).
3. Trạng thái mẫu → `handoff/app/presets.js`, tên `SCR-xx / TEN_TRANG_THAI` khớp planning (dùng mã SRS khi có: `DANG_TAI`, `TRONG_LAN_DAU`, `DANG_LOC`…).
4. Nguồn → `handoff/flows/nguon.js`: khoá cho preset (`PRESET_KEYS`). Khoá cho phần tử trên máy (`ELEMENTS`) → `platform/chon-phan-tu.js`. Chỗ app tự đặt mà tài liệu chưa có → khoá `x_…` (hiện "CHƯA CÓ").
5. Luồng mới hoặc bước mới → `handoff/flows/luong.js`: preset bắt đầu, mã bước để ghi nhận, gợi ý. Đổi luồng đã chốt thì ghi quyết định trước.

## 4. Tự kiểm trước khi báo xong

- [ ] Đủ mọi trạng thái của màn trong planning; mỗi trạng thái mở được bằng `#app-scr-xx-ten`.
- [ ] Chữ khớp nguyên văn MSG; không có chữ tiếng Anh sót lại.
- [ ] Mọi nút đều làm gì đó. Tab bar đúng SRS: Hôm nay · Sắp tới · Tất cả · Đã xong.
- [ ] Vùng chạm ≥ 44 px. Ưu tiên và quá hạn có chữ hoặc icon, không chỉ dựa vào màu. Xoá có lối thay thế cho vuốt.
- [ ] Không có tính năng ngoài PRD: thống kê, lặp lại, nhắc việc…
- [ ] Mỗi bước luồng liên quan được ✓ khi thao tác đúng (tab Flow).
- [ ] Inspect: Truy nguồn có nguồn cho trạng thái mới; không có khoá tra không ra.
- [ ] Chạy `bash scripts/chay-kiem-tra.sh`: `node --check` mọi JS, `check-tang`, `check-token`, sinh lại `design-system/_generated/dung-o-dau.md`, test app / Inspect / luồng / đường dẫn / component. Phải ra "KẾT QUẢ: tất cả đạt"; đọc cảnh báo mới.
- [ ] Mở `platform/index.html` (mở thẳng file được) và xem tab App, Flow.

## 5. Ghi lại

- Cột **Handoff** trong `planning/01-danh-sach-man.md`: `Đang`; chỉ `Xong` khi người dùng đã duyệt.
- Lệch SRS hoặc tự đặt → ghi `decisions/`, không lệch âm thầm.
- Commit rồi `git push` lên `main`: GitHub Pages tự cập nhật sau khoảng 1 phút (xem `platform/CLAUDE.md`). Không dùng artifact.
- Báo người dùng: link `#app-…` của từng trạng thái, component mới cần duyệt, những gì chưa làm.
