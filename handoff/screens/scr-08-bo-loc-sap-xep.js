/* Dayflow · SCR-08 Bộ lọc & sắp xếp (bottom sheet) — TN03, F3.1, F3.2 (UC-09, BR-22…BR-24).
   Template: Bottom Sheet (DF.TplBottomSheet), đặt trong slot overlay của SCR-01. Lấp slot: sheet = Bottom Sheet "Lọc {tab}" (Nhãn, Ưu tiên, Sắp xếp, Đặt lại; chân "Xem {n} việc") · notices do view.js truyền.
   Instance dùng: Bottom Sheet (base), Multi-Select List (snowflake), Menu sort (base), Button (base). Phần cố định của template: Scrim (base).
     Mục Nhãn rỗng, khối Sắp xếp chọn một còn THIẾU COMPONENT (.app-section, .app-sort).
   Preset: SCR-08 / CHUA_CHON, DA_CHON, XEM_0_VIEC, CHUA_CO_NHAN, SAP_XEP. */
(function (g) {
  const DF = g.DF;
  const C = DF.AppCore;
  const K = DF.AppScreenKit;

  function render(app, lop) {
    const f = app.UI.fpick, S = app.S, n = app.countFor(S.tab, f), L = app.sortedLabels();
    const content = '<div class="app-sheet-stack">' +
      (L.length ? DF.MultiSelectList({ type: 'labels', items: L.map((l) => ({ label: l.name, color: K.color(l.color), selected: f.labels.includes(l.id) })) })
        /* THIẾU COMPONENT: Multi-Select List chưa có trạng thái rỗng "Chưa có nhãn" */
        : '<div class="app-section"><span class="app-section__title">Nhãn</span><p class="app-empty__body">Chưa có nhãn</p></div>') +
      DF.MultiSelectList({ type: 'priority', items: [3, 2, 1, 0].map((p) => ({ label: C.PR[p], priority: K.PRIO[p], selected: f.prios.includes(p) })) }) +
      /* THIẾU COMPONENT: khối chọn một (radio) "Sắp xếp" trong sheet — tạm dùng Menu type sort */
      '<div class="app-sort"><div class="app-section"><span class="app-section__title">Sắp xếp</span></div>' +
      DF.Menu({ type: 'sort', items: ['due', 'prio', 'new'].map((k) => ({ label: C.SORTNAME[k] + (k === 'due' ? ' (mặc định)' : ''), selected: f.sort === k })) }) + '</div>' +
      /* Bottom Sheet chỉ có 1 nút ở chân → "Đặt lại" đặt cuối nội dung */
      DF.Button({ type: 'text', label: 'Đặt lại', attrs: { 'data-app': 'f-reset' } }) + '</div>';
    const sheet = DF.BottomSheet({ title: 'Lọc ' + C.TABNAME[S.tab], content, footerLabel: 'Xem ' + n + ' việc', attrs: { 'data-app-sheet': 'filter' } });
    return DF.TplBottomSheet({ scrimAttrs: { 'data-app-scrim': 'sheet' }, notices: lop.notices, sheet });
  }

  DF.AppScreens['SCR-08'] = { code: 'SCR-08', ten: 'Bộ lọc & sắp xếp', template: 'tpl-bottom-sheet', render };
})(typeof window !== 'undefined' ? window : globalThis);
