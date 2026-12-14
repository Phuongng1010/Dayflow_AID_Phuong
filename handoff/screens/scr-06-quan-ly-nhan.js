/* Dayflow · SCR-06 Quản lý nhãn — TN01, F1.5 (UC-04, BR-05, BR-10, MSG-06, MSG-09).
   Template: Full Screen (DF.TplFullScreen). Lấp slot: header = Header sub-page "Nhãn" · content = dòng nhãn (đổi tên inline, MSG-09, bảng 12 màu) / màn trống · notices, overlay do view.js truyền.
   Instance dùng: Header (snowflake), Settings Row label / label-editing (snowflake), Field Helper (base), Color Palette (snowflake). Màn trống còn THIẾU COMPONENT (.app-empty).
   Preset: SCR-06 / CO_NHAN, DOI_TEN, TRUNG_TEN_MSG_09, BANG_MAU, XOA_NHAN_MSG_06, TRONG. */
(function (g) {
  const DF = g.DF;
  const esc = DF.esc;
  const K = DF.AppScreenKit;

  function render(app, lop) {
    const UI = app.UI, L = app.sortedLabels();
    const body = L.length ? K.gap(L.map((l) => {
      const c = K.color(l.color), meta = app.labelCount(l.id) + ' việc';
      let h = UI.editLabel === l.id ? DF.SettingsRow({ type: 'label-editing', title: l.name, color: c, attrs: { 'data-id': l.id } })
        : DF.SettingsRow({ type: 'label', title: l.name, meta, color: c, attrs: { 'data-id': l.id } });
      if (UI.lerr === l.id) h += DF.FieldHelper({ status: 'error', message: 'Nhãn này đã có' });
      if (UI.pal === l.id) h += '<div class="app-palette" data-id="' + esc(l.id) + '">' + DF.ColorPalette({ selected: c }) + '</div>';
      return UI.lerr === l.id || UI.pal === l.id ? '<div class="app-edit">' + h + '</div>' : h;
    }).join(''))
      /* THIẾU COMPONENT: Empty State cho màn trống SCR-06 */
      : '<div class="app-empty"><p class="app-empty__heading">Chưa có nhãn</p><p class="app-empty__body">Chưa có nhãn. Nhãn được tạo khi bạn gán cho việc</p></div>';
    return DF.TplFullScreen({ header: DF.Header({ type: 'sub-page', title: 'Nhãn' }), content: body,
      notices: lop.notices, overlay: lop.overlay, time: lop.time, attrs: lop.attrs });
  }

  DF.AppScreens['SCR-06'] = { code: 'SCR-06', ten: 'Quản lý nhãn', template: 'tpl-full-screen', render };
})(typeof window !== 'undefined' ? window : globalThis);
