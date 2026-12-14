/* Dayflow · SCR-07 Đã xong — TN02, F2.2, F2.3.
   Template: Tab Screen (DF.TplTabScreen). Lấp slot: header = Header done · content = nhóm theo ngày / Empty State no-done-yet · notices, overlay do view.js truyền.
   Instance dùng: Header (snowflake), Section Header (base), Task Row / Swipe Action (snowflake, qua kit.row), Empty State (snowflake).
     Phần cố định của template: Tab Bar (snowflake), FAB (base).
   Preset: SCR-07 / CO_VIEC, MO_LAI_MSG_11, VUOT_TRAI_XOA, MENU, XAC_NHAN_MSG_12, DA_XOA_MSG_13, TRONG_MSG_14. */
(function (g) {
  const DF = g.DF;
  const K = DF.AppScreenKit;

  function render(app, lop) {
    const G = app.doneGroups(), n = app.doneTasks().length;
    const body = G.length ? K.stack(G.map((gr) => DF.SectionHeader({ title: gr.name, count: gr.items.length, collapse: 'static', attrs: { 'data-group': gr.k } }) + gr.items.map((t) => K.row(app, t)).join('')).join(''))
      : DF.EmptyState({ type: 'no-done-yet' });
    return DF.TplTabScreen({ header: DF.Header({ type: 'done', subtitle: n + ' việc' }), content: body,
      notices: lop.notices, overlay: lop.overlay, ...K.tabBar(app), time: lop.time, attrs: lop.attrs });
  }

  DF.AppScreens['SCR-07'] = { code: 'SCR-07', ten: 'Đã xong', template: 'tpl-tab-screen', render };
})(typeof window !== 'undefined' ? window : globalThis);
