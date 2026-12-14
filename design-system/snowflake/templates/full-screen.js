/* Dayflow · Template (tầng tpl-) — Full Screen: màn đẩy, không Tab Bar.
   Chứa gì: khung máy 375×812, thanh trạng thái; còn lại là slot.
   Phần cố định lấy instance từ: không có component (thanh trạng thái là markup của chính template).
   Slot: header (đầu màn) · content (nội dung cuộn) · footer (chân cố định dưới nội dung, hiện chưa màn nào dùng) · notices (snackbar / toast) · overlay (lớp phủ: menu, hộp thoại, bàn phím).
   Dùng ở màn: SCR-03 Chi tiết việc, SCR-06 Quản lý nhãn, SCR-09 Tìm kiếm, SCR-10 Bản nháp lưu trữ, Cài đặt (chưa có mã SCR).
   Vì sao có: 5 màn đẩy chồng lên danh sách, không có Tab Bar và "+". Header là slot vì mỗi màn một kiểu (detail, sub-page, ô tìm).
   Không chứa dữ liệu. Luật tầng: chỉ dùng Base, Snowflake và token. Slot bọc trong phần tử display: contents (trừ header, content, footer là khối thật).
   Cần nạp trước: ../../base/base.js, ../components/snowflake.js. Ví dụ:
     DF.TplFullScreen({ header: DF.Header({ type: 'sub-page', title: 'Nhãn' }), content: '…' }) */
(function (g) {
  const DF = g.DF;
  const esc = DF.esc, attr = DF.attr;

  // Component: Full Screen · DF.TplFullScreen · .tpl-full-screen
  // Chứa gì: khung máy, thanh trạng thái
  // Lấy instance từ: –
  // Slot: header, content, footer, notices, overlay
  // Dùng ở màn: SCR-03, SCR-06, SCR-09, SCR-10, Cài đặt
  // Vì sao có: màn đẩy không Tab Bar dùng chung một khung; thay DF.Screen đợt 1 khi showBottomNav=false
  /* Full Screen · slot header · content · footer · notices · overlay · time · attrs */
  DF.TplFullScreen = ({ header = '', content = '', footer = '', notices = '', overlay = '', time = '10:30', attrs = {} } = {}) =>
    '<div class="tpl-full-screen"' + attr(attrs) + '>' +
    '<div class="tpl-full-screen__status" aria-hidden="true"><b>' + esc(time) + '</b><small>5G</small></div>' +
    '<div class="tpl-full-screen__header" data-slot="header">' + header + '</div>' +
    '<main class="tpl-full-screen__content" data-slot="content">' + content + '</main>' +
    '<div class="tpl-full-screen__footer" data-slot="footer">' + footer + '</div>' +
    '<div class="tpl-full-screen__overlay"><div class="tpl-full-screen__notices" data-slot="notices">' + notices + '</div>' +
    '<div class="tpl-full-screen__layer" data-slot="overlay">' + overlay + '</div></div></div>';
})(window);
