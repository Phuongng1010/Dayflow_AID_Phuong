# Design system theo tầng: Token → Base → Snowflake → Template → Screen → Flow

Thay thế: phần "chia Snowflake theo luồng" của [20261213-tach-platform-chia-snowflake.md](20261213-tach-platform-chia-snowflake.md). Phần tách `platform/` ra gốc giữ nguyên.

## Bối cảnh

Học cấu trúc của một dự án tham khảo (đề khác) có luật tầng chặt và kiểm bằng script. Dayflow trước đó: Base và Snowflake chung tiền tố `.df-`, không có tầng Template, 10 màn vẽ trong một file, không có script kiểm luật, các bài test nằm ngoài dự án.

## Quyết định

- 6 tầng, **luật một chiều**: tầng nào chỉ dùng tầng dưới hoặc cùng tầng.
  - Token `design-system/tokens/`: component chỉ đọc Semantic, Dimension, Typography, Shadow; không đọc thẳng Primitive.
  - Base `ds-` `design-system/base/`: bỏ app việc cần làm đi vẫn còn nghĩa.
  - Snowflake `sf-` `design-system/snowflake/components/`: biết dữ liệu hoặc luật của Dayflow.
  - Template `tpl-` `design-system/snowflake/templates/`: khung có slot, không dữ liệu (tab-screen, full-screen, bottom-sheet).
  - Screen `handoff/screens/`: mỗi màn một file, chọn 1 template rồi lấp slot; có dữ liệu và chữ MSG; không tự định nghĩa component.
  - Flow `handoff/flows/luong.js`: trỏ tới trạng thái, mỗi bước ghi loại nhánh (chính, lỗi, rỗng, huỷ, cảnh báo).
- Thư mục theo tầng, không theo luồng. Luồng sinh ra component ghi ở đầu component (`// Sinh từ:`), cùng `// Lấy instance từ:` và `// Luật nghiệp vụ giữ bên trong:`. Script tự tính "dùng ở đâu".
- Luật được kiểm bằng script trong `scripts/` (`check-tang.mjs`, `check-token.mjs`, `dung-o-dau.mjs`, `test/`), chạy hết bằng `bash scripts/chay-kiem-tra.sh`.
- Không học theo: Dark mode, tầng Brand, Component token (đề không yêu cầu); state dạng dữ liệu thuần (Dayflow giữ app chạy thật).

## Hệ quả

- 7 component đổi tầng: Keyboard, Skeleton List, Color Swatch, Option, Scrim xuống Base; Tab Bar, Empty State lên Snowflake.
- `DF.Screen` bỏ, thay bằng `DF.TplTabScreen`, `DF.TplFullScreen`, `DF.TplBottomSheet`.
- Inspect tô viền theo tầng và lần ngược state → template → slot → component.
- Mọi thay đổi giao diện phải qua `scripts/chay-kiem-tra.sh` trước khi báo xong.
