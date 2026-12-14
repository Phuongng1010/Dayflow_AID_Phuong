/* Dayflow · SCR-10 Bản nháp lưu trữ — TN01, F1.5 (BR-28, MSG-21).
   Template: Full Screen (DF.TplFullScreen). Lấp slot: header = Header sub-page "Bản nháp" · content = dòng bản nháp (Khôi phục, Xoá) / màn trống · notices, overlay do view.js truyền.
   Instance dùng: Header (snowflake), Settings Row draft (snowflake). Màn trống còn THIẾU COMPONENT (.app-empty).
   Preset: SCR-10 / CO_BAN_NHAP, DA_XOA_HOAN_TAC, THAY_BAN_NHAP_MSG_21, TRONG. */
(function (g) {
  const DF = g.DF;
  const C = DF.AppCore;
  const K = DF.AppScreenKit;

  function render(app, lop) {
    const A = app.S.archive;
    const body = A.length ? K.gap(A.map((a) => {
      const meta = [a.due ? C.dueLabel(a.due, a.time) : '', a.prio ? C.PR[a.prio] : '', K.labelsOf(app, a.labels).map((l) => l.name).join(', '), 'Lưu lúc ' + a.saved].filter(Boolean).join(' · ');
      return DF.SettingsRow({ type: 'draft', title: a.title || 'Không có tiêu đề', meta, attrs: { 'data-id': a.id } });
    }).join(''))
      /* THIẾU COMPONENT: Empty State cho màn trống SCR-10 */
      : '<div class="app-empty"><p class="app-empty__heading">Không có bản nháp nào</p></div>';
    return DF.TplFullScreen({ header: DF.Header({ type: 'sub-page', title: 'Bản nháp' }), content: body,
      notices: lop.notices, overlay: lop.overlay, time: lop.time, attrs: lop.attrs });
  }

  DF.AppScreens['SCR-10'] = { code: 'SCR-10', ten: 'Bản nháp lưu trữ', template: 'tpl-full-screen', render };
})(typeof window !== 'undefined' ? window : globalThis);
