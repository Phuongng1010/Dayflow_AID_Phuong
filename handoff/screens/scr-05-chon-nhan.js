/* Dayflow · SCR-05 Chọn nhãn (bottom sheet) — TN01, F1.3 (BR-05, MSG-04, MSG-05).
   Template: Bottom Sheet (DF.TplBottomSheet), đặt trong slot overlay của màn nền. Lấp slot: sheet = Bottom Sheet "Nhãn" (nút Xong ở đầu, không chân) chứa Label Combobox · notices do view.js truyền.
   Instance dùng: Bottom Sheet (base), Label Combobox (snowflake; dòng "Tạo nhãn …" bằng prop showCreate / createDisabled). Phần cố định của template: Scrim (base).
   Preset: SCR-05 / DANH_SACH_NHAN, DANG_GO_LOC, TAO_NHAN, DU_3_NHAN_MSG_04, DU_20_NHAN_MSG_05, CHUA_CO_NHAN. */
(function (g) {
  const DF = g.DF;
  const K = DF.AppScreenKit;

  function render(app, lop) {
    const c = app.labelChoices(), p = app.UI.picker;
    const labels = c.list.map((l) => ({ name: l.name, color: K.color(l.color), selected: p.sel.includes(l.id) }));
    let html;
    if (!c.list.length && !c.q) html = DF.LabelCombobox({ mode: 'empty', labels: [], query: '' });
    else if (c.capMsg) html = DF.LabelCombobox({ mode: 'app-limit', labels, query: p.q });
    /* Danh sách khớp + dòng "Tạo nhãn …" khi chữ đang gõ chưa có; đủ 3 nhãn thì dòng Tạo bị tắt */
    else html = DF.LabelCombobox({ mode: c.full ? 'limit' : 'default', labels, query: p.q, showCreate: c.canCreate, createDisabled: c.full });
    const sheet = DF.BottomSheet({ title: 'Nhãn', action: 'done', showFooter: false, content: html, attrs: { 'data-app-sheet': 'labels' } });
    return DF.TplBottomSheet({ scrimAttrs: { 'data-app-scrim': 'sheet' }, notices: lop.notices, sheet });
  }

  DF.AppScreens['SCR-05'] = { code: 'SCR-05', ten: 'Chọn nhãn', template: 'tpl-bottom-sheet', render };
})(typeof window !== 'undefined' ? window : globalThis);
