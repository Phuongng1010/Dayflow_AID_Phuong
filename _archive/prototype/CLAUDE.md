# prototype · HTML tĩnh

| Làm gì | Đọc file nào | KHÔNG đọc |
| --- | --- | --- |
| Dựng / sửa một màn (dùng skill `build-prototype`) | `../design/flow.md` + SRS mục 7 của màn + `../planning/01-danh-sach-man.md` (trạng thái cần có) | PRD, `_archive/`, research |
| Sửa khung chung, logic, bảng nguồn `T` | `tn02-hoan-thanh-mo-lai.html` (engine), rồi chạy `python3 scripts/build-prototype.py` | `assets/app.*`, `tn01-…`, `tn03-…` (file sinh, không sửa tay) |
| Đặt màu, chữ, bo góc, spacing | `../design/concept-ui/design-tokens.json` → biến CSS trong `assets/app.css` | – |
| Sửa dữ liệu mẫu | `data/*.json`, mô hình dữ liệu ở SRS TN01 mục 8 | – |

Cấu trúc:

- `dayflow-prototype.html`: **artifact chính**, gộp TN01–TN03 trong 1 trang, bố cục 3 cột kiểu studio: trái là cây TN → luồng → bước (tìm, phím ← →), giữa là máy trên canvas (Hướng dẫn, Chạy lại, thu phóng), phải là Inspect (Truy nguồn, Nhật ký, Đối chiếu, Giả lập). Code khung ở `buildStudio()` trong engine. **File sinh** từ engine với `TN=0`, không sửa tay. Link sâu: `#f1-1`…`#f3-3`, `#scr-xx`, `#tên-trạng-thái`. Đã publish tại https://claude.ai/artifact/G9oJwWXUiCwhrfabQ8LdFN.
- `tn01-quan-ly-task.html`: artifact TN01 (F1.1–F1.5). **File sinh** từ engine với `TN=1`, không sửa tay. Không publish riêng (artifact riêng đã xoá ngày 28/11/2026, chỉ giữ bản gộp).
- `tn02-hoan-thanh-mo-lai.html`: artifact TN02 (F2.1–F2.3, SCR-07), đồng thời là **engine — nguồn duy nhất** của logic và giao diện TN01–TN03. Đầu script có `const TN=2;`; `CFG`, `FLOWS_BY`, `FINDINGS_BY`, `MATCHED_BY` có khoá 1, 2, 3 cho từng TN. Trạng thái mẫu nằm ở `PRESET` (dùng chung cho artifact và `screens/`). Không publish riêng; artifact gộp là bản dùng để chia sẻ.
- `tn03-xem-loc-tim-kiem.html`: artifact TN03 (UC-08, F3.1–F3.3, SCR-01, SCR-08, SCR-09). **File sinh, không sửa tay.** Không publish riêng.
- Sửa engine xong, chạy ở gốc `Dayflow/` để sinh lại `dayflow-prototype.html`, `tn01-…`, `tn03-…`, `assets/app.js`, `assets/app.css`; rồi publish lại artifact gộp `dayflow-prototype.html` (giữ link):
  ```bash
  python3 scripts/build-prototype.py
  ```
  Phần panel riêng của màn (`?state=`, Trạng thái, Truy nguồn, Nhật ký) nằm ở `../scripts/prototype-screen-panel.js`.
  Bảng `T` trong engine dùng tiền tố: `s`/`p` SRS/PRD TN01, `h`/`q` SRS/PRD TN02, `k`/`r` SRS/PRD TN03, `f` flow, `d…` quyết định, `x_` chỗ prototype tự đặt. Mở thẳng một trạng thái bằng `#tên-trạng-thái` (khoá của `PRESET`), vd `#loc-khong-co`, `#xoa-tat-ca`.
- `index.html`: mục lục luồng và màn, link sâu vào prototype bằng `#f1-1`…`#f3-3`, `#scr-xx`. Cập nhật mỗi khi cột Prototype trong planning đổi.
- `screens/<scr-xx-ten>.html`: mỗi màn một file, đủ 10 màn SCR-01…SCR-10. File màn chỉ khai báo `window.SCREEN = {id, title, tn, flow, states}`; mỗi state nên gọi `PRESET['…']()` để giống hệt artifact. Giao diện và logic nằm ở `assets/app.js`.
- `assets/`: `app.css`, `app.js` — **file sinh** từ engine bằng `scripts/build-prototype.py`, không sửa tay.
- `data/`: `tasks.json` (gồm cả việc đã xong d1–d6), `labels.json`, `drafts.json` dữ liệu mẫu cho `screens/`; giữ khớp với `seed()` trong engine (artifact không đọc được file ngoài nên có bản nội tuyến). Màn trong `screens/` đọc qua `fetch`, nên phải chạy `python3 -m http.server` ở gốc `Dayflow/` rồi mở `http://localhost:8000/prototype/` (chạy ở gốc để link sang `design/`, `planning/`, `doc/` cũng mở được).

Sau mỗi lần sửa: cập nhật cột Prototype trong `../planning/01-danh-sach-man.md`.
