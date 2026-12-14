# Khác biệt luồng: engine prototype và flow.js cũ

So `FLOWS_BY` trong `_archive/prototype/tn02-hoan-thanh-mo-lai.html` (engine) với 12 luồng trong `flow.js` cũ (nay ở thư mục `_archive/flow/`). So bằng script, từng mã luồng, mã bước, chữ bước, thứ tự.

## Kết quả

- Cùng 12 luồng, 57 bước. Mã luồng, mã bước, thứ tự bước, chữ bước khớp 1-1.
- Không có luồng hay bước nào chỉ một bên có. Không phải thêm, không phải bỏ bước.

| Chỗ khác | Engine | flow.js cũ | Giữ bản nào |
| --- | --- | --- | --- |
| Tên luồng UC-08 | "Xem danh sách & màn trống (SRS, flow.md chưa có bước)" | "Xem danh sách & màn trống" | Engine. Cây luồng hiện tên ngắn (bỏ phần trong ngoặc) như `shortName()` của engine |
| Nguồn tài liệu | `ref` của luồng, `refs` của bước | Không có | Engine |
| Trạng thái bắt đầu | `go`: khoá PRESET cũ, 32 khoá | Không có (chỉ có khung vẽ tay) | Engine, đổi sang tên mới `SCR-xx / TEN` qua `DF.App.OLD_MAP` |
| Khung, vùng chạm, gợi ý | Không có | 98 khung `[màn, vùng chạm, gợi ý]` trên 74 màn vẽ tay | Bỏ khung và 74 màn. Gợi ý soạn lại cho app chạy thật (trường `hint` trong `luong.js`), dựa trên gợi ý khung cũ |

## Ghi nhận bước đã đi

- 56/57 bước có dòng log mang đúng mã bước trong `app/state.js` hoặc `app/presets.js`.
- **F2.3.4** "Không có việc nào → mục menu disabled" không có log riêng. `luong.js` nhận bước này theo trạng thái (`KHI`): menu ⋯ của Đã xong đang mở và không còn việc đã xong.
- **UC-08.6**, **F2.2.6** chỉ được log khi bật preset của chính bước (không có thao tác nào khác phát mã này).
