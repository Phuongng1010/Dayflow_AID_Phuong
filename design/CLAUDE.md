# design · flow và concept UI

Đứng độc lập với `doc/`, lấy PRD/SRS làm đầu vào.

| Làm gì | Đọc file nào | KHÔNG đọc |
| --- | --- | --- |
| Hỏi flow đã chốt, vì sao chọn | `flow.md`, `../decisions/` | report research (chỉ mở khi cần ảnh dẫn chứng) |
| Vẽ / sửa một màn | `flow.md` mục của màn đó + SRS mục 7 (mô tả màn) + mục 9 (thông báo), rồi làm theo `../handoff/CLAUDE.md` | PRD, `_archive/` |
| Chọn màu, chữ, bo góc, khoảng cách, nút | `../design-system/tokens/tokens.css` (giá trị) + `concept-ui/VISUAL_DIRECTION.md` (định hướng hình ảnh) | `concept-ui/design-tokens.json` (bản gốc, không còn là nguồn) |
| Sửa token, component DS / Snowflake bằng code | `../design-system/CLAUDE.md` (vùng riêng ở gốc) | – |
| Sửa màn, luồng handoff | `../handoff/CLAUDE.md` (vùng riêng ở gốc) | – |
| Sửa trang Handoff (tab, Inspect, đăng GitHub Pages) | `../platform/CLAUDE.md` (vùng riêng ở gốc) | – |
| Đổi flow đã chốt | Viết quyết định mới ở `../decisions/` trước, rồi sửa `flow.md` | – |

- Concept UI chỉ quy định giao diện, không quy định tính năng. Điều hướng (Today, Plan, Progress, Profile) và chart trong đó chỉ là minh hoạ; tab bar thật theo SRS: Hôm nay · Sắp tới · Tất cả · Đã xong. Không thêm thẻ số liệu hay biểu đồ ngoài PRD.
- Dùng token trong `../design-system/tokens/tokens.css`, không tự đặt mã màu hay bo góc mới. `concept-ui/` chỉ còn là định hướng hình ảnh.
- Chữ trên giao diện lấy nguyên văn MSG trong SRS, dùng từ trong `../context/glossary.md`.
- Bản cũ (flow, concept UI) chuyển vào `_archive/` ngay trong vùng này. `_archive/` là bản cũ, không đọc.
- Research gốc: `../../de01-quan-ly-cong-viec-ca-nhan-research/research-flow/TN0x-…/` (report.html, huong-di.md, components.md).
