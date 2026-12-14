/* Dayflow · Template (tầng tpl-) — Tab Screen: khung màn có Tab Bar.
   Chứa gì: khung máy 375×812, thanh trạng thái, Tab Bar + nút "+" (FAB) cố định ở đáy; còn lại là slot.
   Phần cố định lấy instance từ: Tab Bar (Snowflake), FAB (Base). Thanh trạng thái là markup của chính template.
   Slot: header (đầu màn) · content (nội dung cuộn) · notices (snackbar / toast, đặt ngay trên Tab Bar) · overlay (lớp phủ: sheet, menu, hộp thoại, bàn phím).
   Dùng ở màn: SCR-01 Danh sách việc, SCR-07 Đã xong.
   Vì sao có: 2 màn gốc của app cùng khung (4 danh sách ở Tab Bar, "+" luôn hiện). Header không cố định vì mỗi màn một kiểu (list, done).
   Không chứa dữ liệu: activeTab, todayCount chỉ chuyển tiếp xuống Tab Bar; time là giờ trên thanh trạng thái.
   Luật tầng: chỉ dùng Base, Snowflake (tầng dưới) và token. Slot bọc trong phần tử display: contents (CSS) nên không đổi bố cục; data-slot để Inspect lần ngược.
   Cần nạp trước: ../../base/base.js, ../components/snowflake.js. Ví dụ:
     DF.TplTabScreen({ header: DF.Header({ type: 'list' }), content: '…', activeTab: 'today', todayCount: 3 }) */
(function (g) {
  const DF = g.DF;
  const esc = DF.esc, attr = DF.attr;

  // Component: Tab Screen · DF.TplTabScreen · .tpl-tab-screen
  // Chứa gì: khung máy, thanh trạng thái, Tab Bar + FAB cố định ở đáy
  // Lấy instance từ: TabBar (snowflake), FAB (base)
  // Slot: header, content, notices, overlay
  // Dùng ở màn: SCR-01, SCR-07
  // Vì sao có: 2 màn gốc có Tab Bar dùng chung một khung; thay DF.Screen đợt 1 khi có thanh dưới
  /* Tab Screen · slot header · content · notices · overlay · activeTab · todayCount (chuyển xuống Tab Bar) · time · attrs */
  DF.TplTabScreen = ({ header = '', content = '', notices = '', overlay = '', activeTab = 'today', todayCount = 3, time = '10:30', attrs = {} } = {}) =>
    '<div class="tpl-tab-screen"' + attr(attrs) + '>' +
    '<div class="tpl-tab-screen__status" aria-hidden="true"><b>' + esc(time) + '</b><small>5G</small></div>' +
    '<div class="tpl-tab-screen__header" data-slot="header">' + header + '</div>' +
    '<main class="tpl-tab-screen__content" data-slot="content">' + content + '</main>' +
    '<div class="tpl-tab-screen__bottom-nav">' + DF.TabBar({ activeTab, todayCount }) + DF.FAB() + '</div>' +
    '<div class="tpl-tab-screen__overlay"><div class="tpl-tab-screen__notices" data-slot="notices">' + notices + '</div>' +
    '<div class="tpl-tab-screen__layer" data-slot="overlay">' + overlay + '</div></div></div>';
})(window);
