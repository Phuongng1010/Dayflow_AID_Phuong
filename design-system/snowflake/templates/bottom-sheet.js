/* Dayflow · Template (tầng tpl-) — Bottom Sheet: lớp sheet đè lên màn nền.
   Chứa gì: Scrim (nền tối, chạm để đóng) phủ cả màn, sheet neo đáy; còn lại là slot.
   Phần cố định lấy instance từ: Scrim (Base).
   Slot: notices (snackbar / toast khi sheet đang mở, nằm trên sheet) · sheet (thân sheet) · below (dưới sheet, vd bàn phím).
   Dùng ở màn: SCR-02 Thêm nhanh, SCR-04 Chọn hạn, SCR-05 Chọn nhãn, SCR-08 Bộ lọc & sắp xếp. Đặt vào slot overlay của Tab Screen / Full Screen.
   Vì sao có: 4 sheet cùng cách chồng (scrim + sheet đáy + thông báo trên sheet).
   Vì sao thanh kéo / đầu sheet không cố định: SCR-02 dùng Quick-Add Sheet (Snowflake) không có thanh kéo, đầu sheet;
   SCR-04, 05, 08 dùng Bottom Sheet (Base) đã có sẵn thanh kéo + đầu + chân. Theo luật "chỉ lấy sẵn phần mọi màn dùng khung đều có", thân sheet là slot.
   Không chứa dữ liệu. Luật tầng: chỉ dùng Base, Snowflake và token.
   Cần nạp trước: ../../base/base.js. Ví dụ:
     DF.TplBottomSheet({ sheet: DF.BottomSheet({ title: 'Chọn hạn', content: DF.DatePicker({}) }), scrimAttrs: { 'data-app-scrim': 'sheet' } }) */
(function (g) {
  const DF = g.DF;
  const attr = DF.attr;

  // Component: Bottom Sheet (template) · DF.TplBottomSheet · .tpl-bottom-sheet
  // Chứa gì: Scrim phủ cả màn, sheet neo đáy
  // Lấy instance từ: Scrim (base)
  // Slot: notices, sheet, below
  // Dùng ở màn: SCR-02, SCR-04, SCR-05, SCR-08
  // Vì sao có: 4 sheet chồng lên màn nền cùng một cách; trước đây màn tự viết .ds-scrim và xếp sheet trong overlay của DF.Screen
  /* Bottom Sheet (template) · slot notices · sheet · below · scrimTone (dim|clear) · scrimAttrs (gắn lên Scrim, vd để màn nhận chạm ra ngoài) · attrs */
  DF.TplBottomSheet = ({ notices = '', sheet = '', below = '', scrimTone = 'dim', scrimAttrs = {}, attrs = {} } = {}) =>
    '<div class="tpl-bottom-sheet"' + attr(attrs) + '>' + DF.Scrim({ tone: scrimTone, attrs: scrimAttrs }) +
    '<div class="tpl-bottom-sheet__notices" data-slot="notices">' + notices + '</div>' +
    '<div class="tpl-bottom-sheet__sheet" data-slot="sheet">' + sheet + '</div>' +
    '<div class="tpl-bottom-sheet__below" data-slot="below">' + below + '</div></div>';
})(window);
