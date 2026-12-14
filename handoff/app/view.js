/* Dayflow · App chạy thật — điều phối vẽ màn. Không vẽ màn nào: mỗi màn ở ../screens/scr-xx-ten.js (chọn template, lấp slot).
   Ở đây chỉ: chọn màn nền theo state (UI.page, tab), chọn sheet đang mở (SCR-02, 04, 05, 08), chồng lớp phủ
   (thông báo, menu, hộp thoại từ ../screens/lop-phu.js) vào slot của template.
     Màn nền (Tab Screen / Full Screen) ← slot notices: thông báo (khi không có sheet)
                                        ← slot overlay: sheet (Bottom Sheet template, nhận thông báo) + menu + hộp thoại
   Hàm thuần: DF.AppView.render(app) → chuỗi HTML một template màn; screenCode(app) → mã màn ở lớp trên cùng; row (dòng việc, từ kit).
   Cần nạp trước: design-system (base → snowflake → templates), app/state.js, ../screens/phu-tro.js, ../screens/*.js. */
(function (g) {
  const DF = g.DF;
  const M = DF.AppScreens, L = DF.AppLayers;

  /* Màn nền (như render() của engine) */
  function pageOf(app) {
    const UI = app.UI;
    if (UI.page === 'detail' && UI.detail) return 'SCR-03';
    if (UI.page === 'search' && UI.search) return 'SCR-09';
    if (UI.page === 'labelmgr') return 'SCR-06';
    if (UI.page === 'drafts') return 'SCR-10';
    if (UI.page === 'settings') return 'CAI_DAT';
    return app.S.tab === 'done' ? 'SCR-07' : 'SCR-01';
  }
  /* Sheet đang vẽ (cần dữ liệu picker / fpick) */
  function sheetOf(app) {
    const UI = app.UI;
    if (UI.sheet === 'due' && UI.picker) return 'SCR-04';
    if (UI.sheet === 'labels' && UI.picker) return 'SCR-05';
    if (UI.sheet === 'filter' && UI.fpick) return 'SCR-08';
    if (UI.add && !UI.page) return 'SCR-02';
    return null;
  }
  /* Mã màn đang ở lớp trên cùng (để platform / Inspect biết) */
  function screenCode(app) {
    const UI = app.UI;
    if (UI.sheet === 'due') return 'SCR-04'; if (UI.sheet === 'labels') return 'SCR-05'; if (UI.sheet === 'filter') return 'SCR-08';
    if (UI.add && !UI.page) return 'SCR-02';
    return M[pageOf(app)].code;
  }

  function render(app) {
    const notices = L.notices(app), sheet = sheetOf(app);
    const overlay = (sheet ? M[sheet].render(app, { notices }) : '') + L.menu(app) + L.dialog(app);
    return M[pageOf(app)].render(app, { notices: sheet ? '' : notices, overlay, sheetOpen: !!sheet, time: app.clock(), attrs: { 'data-app-screen': screenCode(app) } });
  }

  DF.AppView = { render, screenCode, pageOf, sheetOf, row: DF.AppScreenKit.row };
})(typeof window !== 'undefined' ? window : globalThis);
