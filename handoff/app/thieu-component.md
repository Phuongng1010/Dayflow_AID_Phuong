# Component thiếu và lỗi design system (app chạy thật)

App vẽ mọi màn bằng `DF.*` (mỗi màn một file ở `handoff/screens/`, chọn template rồi lấp slot). Chỗ nào design system chưa có component thì dựng tối giản bằng token (class `.app-…` trong `app.css`), có comment `THIẾU COMPONENT` trong code. Không sửa `design-system/`.

## Component thiếu

| Màn | Phần | Đang làm tạm | Component đề xuất | DS / Snowflake |
| --- | --- | --- | --- | --- |
| SCR-03 | Tiêu đề sửa tại chỗ, nhiều dòng | `textarea.app-detail__title` | Detail Title (ô tiêu đề nhiều dòng, placeholder "Tên công việc", trạng thái trống) | Snowflake |
| SCR-03 | Ghi chú nhiều dòng, tối đa 2.000 ký tự | Text Field 1 dòng, bộ đếm "n/2000" | Text Field `type=multiline` (textarea), bộ đếm có dấu chấm nghìn | DS |
| SCR-03 | Dòng Hạn / Ưu tiên / Nhãn | Settings Row `navigation`, giá trị chỉ là chữ | Detail Field Row: slot giá trị (chip nhãn có màu, cờ ưu tiên) | Snowflake |
| SCR-03 | Trạng thái "Chưa tạo" khi mở từ Mở rộng chưa có tiêu đề | Header hiện "Đã lưu" | Header `detail`: thêm `autosave=none` ("Chưa tạo") | Snowflake |
| SCR-04 | Đổi giờ khi bật "Thêm giờ" | `input.app-time` dưới Date Picker | Date Picker: ô giờ sửa được (time field) thay chip tĩnh | DS |
| SCR-05 | Bộ đếm "n/3 nhãn" ở chân sheet | Bỏ | Label Combobox hoặc Bottom Sheet: chân có chữ phụ | Snowflake |
| SCR-08 | Mục Nhãn khi chưa có nhãn ("Chưa có nhãn") | `.app-section` + chữ | Multi-Select List: trạng thái rỗng | Snowflake |
| SCR-08 | Khối "Sắp xếp" chọn một | Menu `type=sort` trong `.app-sort` (như flow.js) | Single-Select List (radio) cùng kiểu Multi-Select List | Snowflake |
| SCR-08 | Nút "Đặt lại" ở chân sheet | Button `text` đặt cuối nội dung | Bottom Sheet: chân có nút phụ (secondary / text) | DS |
| SCR-09 | Gợi ý ban đầu `CHUA_NHAP` | `.app-empty` + icon | Empty State `type=search-hint` | Snowflake |
| SCR-09 | Dòng phụ đoạn ghi chú khớp (k210) | `p.app-snippet` chèn vào cuối nội dung Task Row | Task Row: prop `snippet` (có tô từ khoá) | Snowflake |
| SCR-06 | Màn trống "Chưa có nhãn" | `.app-empty` | Empty State `type=labels-empty` | Snowflake |
| SCR-10 | Màn trống "Không có bản nháp nào" | `.app-empty` | Empty State `type=drafts-empty` | Snowflake |
| SCR-01, 07, 09 | Vuốt đang kéo (nền xanh "Xong" / đỏ "Xoá" lộ dần theo tay) | Chỉ dịch dòng bằng `transform`; thả tay mới đổi trạng thái | Swipe Action: prop `offset` (px) để vẽ giữa chừng | Snowflake |
| SCR-01 | Dòng mới thêm loé sáng (engine `newrow`) | Bỏ | Task Row: state `highlighted-new` | Snowflake |
| SCR-02 | Rung ô nhập khi lỗi MSG-01 | Bỏ (state phát sự kiện `shake`) | Quick-Add Sheet: hiệu ứng lỗi | Snowflake |
| SCR-02 | Bộ đếm đỏ khi đủ 200 ký tự | Bộ đếm thường | `--field / Counter` có `status=error` | DS |

## Đã xong (đợt 2, 13/12/2026)

| Màn | Phần | Trước đây | Nay |
| --- | --- | --- | --- |
| SCR-05 | Danh sách nhãn khớp + dòng "Tạo nhãn …" cùng lúc | `view.js` cắt nút Tạo từ HTML mode `create`, chèn trước danh sách | Label Combobox (Snowflake) thêm prop `showCreate`, `createDisabled` (đủ 3 nhãn); `scr-05-chon-nhan.js` truyền prop |
| SCR-02, 04, 05, 08, menu, hộp thoại | Nền tối sau sheet / menu / dialog | `view.js` tự viết `<div class="ds-scrim app-scrim-…">` | `DF.Scrim({ tone: dim\|clear })` (Base); sheet lấy Scrim cố định từ template Bottom Sheet |
| SCR-04 | Chữ cảnh báo ngày đã qua | Date Picker (Base) cứng chữ Dayflow "Việc sẽ hiện là quá hạn" | Prop `warningText`, màn truyền nguyên văn |
| Mọi màn | Khung màn | `DF.Screen` (Snowflake, có slot) | Template `DF.TplTabScreen`, `DF.TplFullScreen`, `DF.TplBottomSheet` (`design-system/snowflake/templates/`) |

## Lỗi / chỗ lệch trong design system (không sửa ở đây)

| Component | Vấn đề | Ảnh hưởng trong app |
| --- | --- | --- |
| Header `list` | `subtitle` rỗng thì rơi về chữ mẫu "Thứ Hai, 30 tháng 11"; không ẩn được | Tab Sắp tới / Tất cả ghi "{n} việc" thay vì để trống như engine |
| Empty State `first-run` | Heading thiếu dấu chấm so với MSG-15 ("Bắt đầu bằng một việc nhỏ.") | Chữ lệch SRS 1 dấu chấm |
| Empty State `search-no-result` | Heading thiếu dấu chấm so với MSG-20 | Như trên |
| Dialog `alert` | Thêm tiêu đề "Không lưu được"; MSG-07 trong SRS chỉ có 1 câu | MSG-07 hiện thêm tiêu đề |
| Task Row | `labels` mặc định là nhãn mẫu "Công việc" | Phải luôn truyền `labels: []` |
| Task Row | Tô từ khoá chỉ đoạn khớp đầu tiên, so khớp có dấu, không tô trong chip nhãn | App truyền đúng chuỗi gốc có dấu (tìm "bao cao" vẫn tô "báo cáo"), nhưng chỉ 1 chỗ |
| Text Field | `id` sinh ngẫu nhiên mỗi lần vẽ | Không giữ focus theo id; app giữ focus theo class + thứ tự |
| Quick-Add Sheet | ✕ trên chip đã chọn là `span`, không bấm bằng phím được; mọi chip đã chọn đều có ✕ (engine: ưu tiên không có ✕) | ✕ chip Ưu tiên → về "Không" |
| Quick-Add Sheet | Không có thanh kéo / nút đóng | Đóng bằng chạm ra ngoài hoặc Esc |
| Bottom Sheet | Nút chân không nhận `disabled` | "Xong" ở Chọn hạn khi chưa chọn ngày: bấm không làm gì |
| Label Combobox | "Tạo nhãn “…”" dùng ngoặc cong; engine dùng ngoặc thẳng | Chữ lệch engine |
| Filter Bar | Một chip cho mỗi loại (Nhãn / Ưu tiên), có dòng "{n} việc khớp bộ lọc"; engine một chip cho mỗi giá trị, mỗi chip có ✕ | ✕ trên chip bỏ cả loại; chữ dòng tóm tắt lấy từ component |
| Keyboard | Phím nhấn cố định "Xong"; engine ở Tìm kiếm là "Tìm" | Chữ lệch engine |
| Settings Row `label` | Tên nhãn là chữ, phải chạm để sang `label-editing`; engine luôn là ô sửa | Thêm một chạm để đổi tên |
| Settings Row `draft` | Meta chỉ là chữ | Hạn, ưu tiên, nhãn của bản nháp nối bằng " · " |
