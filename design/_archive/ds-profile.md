# Hồ sơ DS: Dayflow

Nguồn giá trị: `concept-ui/design-tokens.json` + `concept-ui/VISUAL_DIRECTION.md`. Màu trạng thái, ưu tiên và bảng 12 màu nhãn lấy từ prototype (`prototype/assets/app.css`, `app.js`) vì concept UI chưa có.
Figma: AID_Dayflow_Design-system (`jhyR3mFNdK9BuDbScWv853`).

## Cấu trúc
- Khung: K1 (Primitive → Semantic)
- Trục: không. Một brand, chỉ Light (VISUAL_DIRECTION §14: dark mode cần palette riêng, chưa có). Thêm Dark sau thì đổi mode `Value` của Semantic thành `Light`, thêm `Dark`.
- Trục khác: không.

## Collection
| Tầng | Tên trong file | Mode |
|---|---|---|
| Primitive | Primitive | Value |
| Semantic | Semantic | Value |
| Bo góc, khoảng cách, viền | Dimension | Value |
| Chữ | Typography | Value |

## Primitive
- Nguồn: tự làm, **giữ đúng mã hex của concept UI**, không sinh thêm bậc. Mỗi họ chỉ có các bậc đang dùng.
- Thang: 50–950 (bậc đặt theo độ sáng trong họ).
- Họ màu: `neutral`, `sage`, `blue`, `lavender`, `cream`, `mint`, `red`, `amber`, `green`, `label` (màu nhãn ngoài các họ trên), `base` (white, black, và bản trong suốt).
- Màu brand gốc: ink `#1C1E1B` (near-black là màu tương tác, pastel là màu nền nội dung).

## Đặt tên
- Phân cách nhóm: `/`
- Kiểu tên semantic màu: theo quy ước Zen Kaiz Design System (collection "Mode Colors (Semantic)"): `Color/<Nhóm>/<Vai trò>/<Độ đậm>/<Trạng thái>`, Title Case, không lặp tiền tố. Ví dụ `Color/Background/Accent/Solid/Hover`, `Color/Content/Neutral/Base`.
  - Nhóm: Background · Content (gộp chữ và icon) · Border · Focus
  - Vai trò: Canvas, Surface, Container, Accent, Neutral, Inverse, Active, Positive, Negative, Warning, Info, Support/<Hue>, White-Solid, White-Overlay
  - Độ đậm nền/viền: Solid · Subtle · Pale (· Flat · Ghost khi cần). Độ đậm chữ: Strongest · Base · Light
  - Trạng thái: Default · Hover · Pressed; disabled ghi liền (`Solid-Disabled`, `Content/Disabled`)
  - Màu theo sắc (nhãn, nền pastel nội dung, ưu tiên) nằm ở `Support/<Hue>`.
- Accent = near-black ink (màu tương tác của Dayflow), không phải màu pastel.
- Tên primitive: `<họ màu>/<họ màu>-<bậc>` (`neutral/neutral-900`); base dùng `base/white`, `base/white-40`.
- Dimension giữ kiểu kebab (`radius/radius-md`, `spacing/spacing-4`).
- Typography theo quy ước Zen Kaiz, **giữ giá trị Dayflow**: biến `Typography/<Thuộc tính>/<Vai trò>` (`Typography/Font-Size/Body-Base`, `Typography/Line-Height/Heading-1`, `Typography/Font-Family/Sans`, `Typography/Font-Weight/Medium`). Độ đậm nằm chung collection Typography, không tách collection Emphasis.
- Text style theo Zen Kaiz: `Display/1·2`, `Heading/1·2`, `Heading/Subheading`, `Body/Base/Regular·Medium`, `Body/Small/Regular·Medium`, `Caption/Regular·Medium`, `Button-Label/M`. Chỉ tạo style Dayflow dùng tới.
- Tên semantic **không gắn tên màn, tab hay tính năng của app**.

## Lựa chọn
- Typography: text style gói biến (collection `Typography`, text style gắn biến).
- Bo góc đổi theo brand: không.
- Khoảng cách: cố định, thang 4px.
- Line height và letter spacing đổi từ tỉ lệ/em trong JSON sang px (làm tròn).
- Gradient và shadow: không làm biến (Figma Variables không chứa gradient); shadow làm effect style.

## Utility (không đổi theo brand)
| Nhóm | Dùng cho | Light/Dark |
|---|---|---|
| Color/Background/Support/<Hue>/Pale (12 sắc) | Bảng 12 màu nhãn (BR-05), nền pastel nội dung | không (chỉ Light) |
| Color/Content/Support/<Hue>/Base · Color/Border/Support/<Hue>/Solid (Red, Amber, Blue, Neutral) | Cờ và viền ô tròn theo mức ưu tiên | không |

## Scope
Theo bảng mặc định. Riêng `bg/bg-nested`, `bg/bg-contextual` (trắng trong suốt) chỉ mở `FRAME_FILL` `SHAPE_FILL`.

## Rule riêng
- R1: Không thêm mã màu ngoài `design-tokens.json` và bảng trên. Cần màu mới thì sửa concept UI trước (Phải sửa).
- R2: `text/text-disabled` (#92948C, 2.9:1) chỉ dùng cho chữ disabled/trang trí, không cho nhãn cần đọc (Phải sửa).
- R3: Bảng 12 màu nhãn đang là giá trị tạm của prototype, cần chốt trước khi bàn giao (Nên sửa).

## Hạ mức
| Rule | Áp cho | Lý do |
|---|---|---|
