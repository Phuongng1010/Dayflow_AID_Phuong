/* Dayflow · SCR-01 Danh sách việc (Hôm nay · Sắp tới · Tất cả) — TN03, F1.2, F2.1, F3.1, F3.2, UC-08.
   Template: Tab Screen (DF.TplTabScreen). Lấp slot: header = Header list · content = Filter Bar + nhóm việc / trạng thái rỗng · notices, overlay do view.js truyền.
   Instance dùng: Header (snowflake), Filter Bar (snowflake), Section Header (base), Task Row / Swipe Action (snowflake, qua kit.row),
     Error State (snowflake), Skeleton List (base), Empty State (snowflake). Phần cố định của template: Tab Bar (snowflake), FAB (base).
   Preset: SCR-01 / CO_DU_LIEU, CO_DU_LIEU_SAP_TOI, CO_DU_LIEU_TAT_CA, DANG_TAI, LOI_TAI, TRONG_LAN_DAU, TRONG_DA_XONG_HOM_NAY, TRONG_DA_XONG_SAP_TOI,
     TRONG_DA_XONG_TAT_CA, DANG_LOC, LOC_KHONG_CO, QUA_HAN_THU_GON, QUA_HAN_MO, BADGE_99, THEO_UU_TIEN, VUOT_TRAI_XOA, DA_XOA_MSG_08, DANG_HOAN_THANH,
     CHO_HOAN_TAC_MSG_10, VIEC_CUOI_MSG_16. Là màn nền của phần lớn preset SCR-02, SCR-04, SCR-05, SCR-08 (sheet đè lên). */
(function (g) {
  const DF = g.DF;
  const C = DF.AppCore;
  const K = DF.AppScreenKit;
  const EMPTY_TYPE = { today: 'all-done-today', upcoming: 'upcoming-empty', all: 'all-empty' };

  function render(app, lop) {
    const S = app.S, tab = S.tab, st = app.listState(tab), f = app.pref(tab), x = C.d(C.TODAY);
    let body = '';
    if (st === 'LOI') body = DF.ErrorState();
    else if (st === 'DANG_TAI') body = DF.SkeletonList({ rows: 3 });
    else if (st === 'TRONG_LAN_DAU') body = DF.EmptyState({ type: 'first-run' });
    else if (st === 'TRONG_DA_XONG') body = DF.EmptyState({ type: EMPTY_TYPE[tab] });
    else if (st === 'CHO') body = '';
    else if (st === 'LOC_KHONG_CO') body = DF.EmptyState({ type: 'filter-no-result' });
    else body = K.stack(app.groups(tab).map((gr) => {
      if (!gr.over) return DF.SectionHeader({ title: gr.name, count: gr.items.length, collapse: 'static', attrs: { 'data-group': gr.k } }) + gr.items.map((t) => K.row(app, t)).join('');
      const open = app.overOpen(tab, gr.items.length);
      return DF.SectionHeader({ title: 'Quá hạn', count: gr.items.length, tone: 'overdue', collapse: open ? 'expanded' : 'collapsed', attrs: { 'data-group': 'o', 'data-app': 'collapse' } }) + (open ? gr.items.map((t) => K.row(app, t)).join('') : '');
    }).join(''));
    const showBar = st === 'CO_DU_LIEU' || st === 'DANG_LOC' || st === 'LOC_KHONG_CO';
    const active = app.hasFilter(f);
    const bar = showBar ? DF.FilterBar({ active,
      labelFilter: f.labels.map((id) => (app.lab(id) || {}).name).filter(Boolean).join(', '),
      priorityFilter: f.prios.map((p) => C.PR[p]).join(', '),
      sort: C.SORTNAME[f.sort], resultCount: app.countFor(tab, f) }) : '';
    /* Header list luôn có subtitle (rỗng thì rơi về chữ mẫu của component) → tab khác Hôm nay ghi số việc */
    const subtitle = tab === 'today' ? C.DOW[x.getDay()] + ', ' + x.getDate() + ' tháng ' + (x.getMonth() + 1) : app.tabTasks(tab).length + ' việc';
    return DF.TplTabScreen({ header: DF.Header({ type: 'list', title: C.TABNAME[tab], subtitle, filterActive: active }), content: bar ? K.gap(bar + body) : body,
      notices: lop.notices, overlay: lop.overlay, ...K.tabBar(app), time: lop.time, attrs: lop.attrs });
  }

  DF.AppScreens['SCR-01'] = { code: 'SCR-01', ten: 'Danh sách việc', template: 'tpl-tab-screen', render };
})(typeof window !== 'undefined' ? window : globalThis);
