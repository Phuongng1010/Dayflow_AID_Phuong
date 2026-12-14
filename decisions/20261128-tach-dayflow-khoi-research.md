# Tách Dayflow khỏi folder research

## Bối cảnh

Folder `de01-quan-ly-cong-viec-ca-nhan-research` chứa output research (report, ảnh Mobbin, hướng đi). Đề bài PRD/SRS nằm ở folder khác (`AID tài liệu/de01-quan-ly-cong-viec-ca-nhan-main`). Bước tiếp theo là design và prototype, cần một nơi làm việc có cấu trúc rõ cho cả người và AI.

## Quyết định

- Tạo folder dự án mới `Dayflow/` theo cấu trúc: context · doc · design · planning · decisions · sources · .claude · scripts.
- PRD/SRS **copy** vào `doc/po/prd/` và `doc/ba/srs/`, đánh số `01-`, `02-`, `03-` theo TN. Folder đề bài gốc giữ nguyên.
- Research **ở lại** folder research, không copy vào Dayflow. Kết luận research đưa vào `design/flow.md` và các quyết định trong sổ này.
- Prototype đặt trong `design/prototype/`. (Bị thay bởi: [20261128-tach-prototype-ra-goc.md](20261128-tach-prototype-ra-goc.md))

## Hệ quả

- Sửa PRD/SRS ở `doc/` từ nay; bản gốc ở folder đề bài có thể lệch dần, không đồng bộ ngược.
- Cần dẫn chứng (ảnh, bước của app tham chiếu) thì mở report trong folder research.
