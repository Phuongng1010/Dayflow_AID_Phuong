/* Dayflow · SCR-09 Tìm kiếm — TN03, F3.3 (MSG-20).
   Template: Full Screen (DF.TplFullScreen). Lấp slot: header = ô tìm (Text Field search) · content = chip lọc kèm + gợi ý / kết quả 2 nhóm / MSG-20 ·
     overlay = bàn phím (khi đang gõ, không có menu, không có sheet) + lớp phủ view.js truyền · notices do view.js truyền.
   Instance dùng: Text Field (base), Chip (base), Button (base), Section Header (base), Task Row (snowflake, qua kit.row), Empty State (snowflake), Keyboard (base).
     Gợi ý CHUA_NHAP còn THIẾU COMPONENT (.app-empty).
   Preset: SCR-09 / CHUA_NHAP, CO_KET_QUA, CO_KET_QUA_BO_DAU, LOC_KEM, KHOP_GHI_CHU, KHONG_CO_KET_QUA. */
(function (g) {
  const DF = g.DF;
  const C = DF.AppCore;
  const K = DF.AppScreenKit;

  function render(app, lop) {
    const s = app.UI.search, R = app.searchHits(), q = s.applied.trim();
    const anyF = s.status !== 'all' || s.labels.length || s.prios.length;
    const lblTxt = s.labels.length ? s.labels.map((id) => (app.lab(id) ? app.lab(id).name : '')).join(', ') : 'Nhãn';
    const prTxt = s.prios.length ? 'Ưu tiên: ' + s.prios.map((p) => C.PR[p].toLowerCase()).join(', ') : 'Ưu tiên';
    const chips = '<div class="app-chips">' +
      DF.Chip({ type: 'filter', label: s.status === 'all' ? 'Trạng thái' : C.ST[s.status], selected: s.status !== 'all', attrs: { 'data-app': 's-menu', 'data-k': 's-status', 'aria-haspopup': 'menu' } }) +
      DF.Chip({ type: 'filter', label: lblTxt, selected: !!s.labels.length, attrs: { 'data-app': 's-menu', 'data-k': 's-label', 'aria-haspopup': 'menu' } }) +
      DF.Chip({ type: 'filter', label: prTxt, selected: !!s.prios.length, attrs: { 'data-app': 's-menu', 'data-k': 's-prio', 'aria-haspopup': 'menu' } }) +
      (anyF ? DF.Button({ type: 'text', label: 'Xoá lọc', attrs: { 'data-app': 's-clearf' } }) : '') + '</div>';
    let body;
    /* THIẾU COMPONENT: gợi ý ban đầu CHUA_NHAP (Empty State chưa có type search-hint) */
    if (!R) body = '<div class="app-empty">' + DF.icon('search', 28) + '<p class="app-empty__body">Gõ để tìm trong tất cả việc, kể cả việc đã xong</p></div>';
    else if (!R.open.length && !R.done.length) body = DF.EmptyState({ type: 'search-no-result', keyword: q });
    else body = K.stack((R.open.length ? DF.SectionHeader({ title: 'Chưa xong', count: R.open.length, collapse: 'static' }) + R.open.map((t) => K.row(app, t, { q })).join('') : '') +
      (R.done.length ? DF.SectionHeader({ title: 'Đã xong', count: R.done.length, collapse: 'static' }) + R.done.map((t) => K.row(app, t, { q, showDay: true })).join('') : ''));
    const kbd = s.kbd && !app.UI.menu && !lop.sheetOpen ? DF.Keyboard() : '';
    return DF.TplFullScreen({ header: '<div class="app-search">' + DF.TextField({ type: 'search', value: s.q, placeholder: 'Tìm việc, ghi chú, nhãn', attrs: { 'data-app-input': 'sQ' } }) + '</div>',
      content: chips + body, notices: lop.notices, overlay: kbd + lop.overlay, time: lop.time, attrs: lop.attrs });
  }

  DF.AppScreens['SCR-09'] = { code: 'SCR-09', ten: 'Tìm kiếm', template: 'tpl-full-screen', render };
})(typeof window !== 'undefined' ? window : globalThis);
