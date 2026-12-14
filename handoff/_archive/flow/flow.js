/* Dayflow · Flow handoff
   Mọi màn là instance của DF.Screen (template Snowflake), ghép từ component DS + Snowflake.
   Luồng và bước khớp 1-1 với prototype (FLOWS_BY trong prototype/tn02-hoan-thanh-mo-lai.html, design/flow.md).
   Dữ liệu mẫu khớp prototype/data/*.json, ngày giả lập Thứ Bảy 28/11/2026, 10:30. Chữ trên UI lấy nguyên văn MSG trong SRS.
   Mỗi bước gồm các khung (frame) [màn, vùng chạm, gợi ý]; chạm đúng vùng thì sang khung kế tiếp, nên đi hết luồng là đi đúng flow.
   Xuất ra: DF.HANDOFF = { screens, flows, map, components } */
(function (g) {
  const DF = g.DF;
  const I = (n, s) => DF.icon(n, s);
  const t30 = (s) => (s.length > 30 ? s.slice(0, 30) + '…' : s); /* MSG-08/MSG-10: rút gọn 30 ký tự */

  /* ── Dữ liệu mẫu (prototype/data) ── */
  const LB = { l1: ['Công việc', 'blue'], l2: ['Học', 'lavender'], l3: ['Cá nhân', 'sage'], l4: ['Khách A', 'cream'], l5: ['Khách B', 'mint'], l6: ['Gia đình', 'peach'] };
  const PRIO = { 3: 'high', 2: 'medium', 1: 'low', 0: 'none' };
  const PRN = { 3: 'Cao', 2: 'Trung bình', 1: 'Thấp', 0: 'Không' };
  const T = {
    t1: { title: 'Gửi báo cáo tuần cho chị Lan', due: 'Hôm qua', overdue: true, prio: 3, labels: ['l1'], created: '25/11 09:12', updated: '25/11 09:12' },
    t2: { title: 'Nộp bài tập lớn môn Kinh tế vi mô', note: 'Nộp qua LMS, kèm file Excel số liệu.', due: 'Hôm nay, 17:00', prio: 3, labels: ['l2'], created: '20/11 21:03', updated: '26/11 22:40' },
    t3: { title: 'Sửa banner theo góp ý của Khách A', due: 'Hôm nay, 14:00', prio: 2, labels: ['l4', 'l1'], created: '27/11 16:20', updated: '27/11 16:20' },
    t4: { title: 'Gọi điện đặt lịch khám răng', due: 'Hôm nay', prio: 0, labels: ['l3'], created: '27/11 08:05', updated: '27/11 08:05' },
    t5: { title: 'Mua quà sinh nhật mẹ', due: 'Thứ Hai, 30/11', prio: 1, labels: ['l3'] },
    t6: { title: 'Gửi hoá đơn tháng 11 cho Khách B', due: 'Thứ Ba, 01/12, 09:00', prio: 2, labels: ['l5'] },
    t7: { title: 'Ôn tập chương 3 trước buổi thi giữa kỳ', note: 'Làm lại bài tập cuối chương, đọc slide tuần 6–8.', due: 'Thứ Bảy, 12/12', prio: 0, labels: ['l2'] },
    t8: { title: 'Đọc sách "Thói quen nguyên tử"', due: '', prio: 0, labels: [] },
    t9: { title: 'Lên ý tưởng cho dự án cá nhân về ứng dụng ghi chú giọng nói, tham khảo thêm 3 app tương tự và ghi lại điểm mạnh, điểm yếu của từng app', due: '', prio: 1, labels: [] },
    d1: { title: 'Trả lời email của thầy hướng dẫn', done: '08:40', prio: 1, labels: ['l2'], due: 'Hôm nay' },
    d2: { title: 'Gửi báo giá cho Khách B', note: 'Bản PDF, hiệu lực 15 ngày.', done: '09:15', late: true, prio: 2, labels: ['l5', 'l1'], due: 'Thứ Năm, 26/11' },
    d3: { title: 'Đi chợ mua đồ cho cả tuần', done: '19:20', prio: 0, labels: ['l3'], due: 'Hôm qua', created: '26/11 21:00', updated: '27/11 19:20' },
    d4: { title: 'Nộp đơn đăng ký học phần học kỳ 2', done: '10:05', late: true, prio: 3, labels: ['l2'], due: 'Hôm qua, 09:00' },
    d5: { title: 'Cập nhật CV và portfolio', done: '22:10', prio: 0, labels: [] },
    d6: { title: 'Hoàn thành slide thuyết trình nhóm', done: '16:30', prio: 2, labels: ['l2'] }
  };
  const lab = (ids) => ids.map((k) => ({ name: LB[k][0], color: LB[k][1] }));
  const row = (id, x = {}) => {
    const t = { ...T[id], ...x };
    const done = t.completion === 'done' || (t.done && x.completion !== 'open');
    return DF.TaskRow({ id, title: t.title, due: t.due, overdue: !!t.overdue, priority: PRIO[t.prio], labels: lab(t.labels), showLabels: t.labels.length > 0, showNote: !!t.note,
      completion: x.completion || (done ? 'done' : 'open'), doneAt: done ? 'Xong lúc ' + t.done : '', late: !!t.late, highlighted: !!x.keyword, keyword: x.keyword || '' });
  };

  /* ── Mảnh dùng chung ── */
  const stack = (html) => '<div class="fl-stack">' + html + '</div>';
  const gap = (html) => '<div class="fl-gap">' + html + '</div>';
  const scrim = '<div class="df-scrim"></div>';
  const sheet = (html, kb) => scrim + html + (kb ? DF.Keyboard() : '');
  const center = (html) => scrim + '<div class="fl-center">' + html + '</div>';
  const menu = (html) => '<div class="df-scrim fl-scrim-clear"></div><div class="fl-menu">' + html + '</div>';
  const snack = (message) => DF.Snackbar({ action: 'undo', message });
  const toast = (message, view) => DF.Snackbar({ action: view ? 'view' : 'none', message, actionLabel: view ? 'Xem' : undefined });
  /* groups: [[tiêu đề, [id…], tone, collapse]] ; rowOf(id) cho phép thay một dòng */
  const groups = (gs, rowOf = (id) => row(id)) => stack(gs.filter((g0) => g0[1].length || g0[3] === 'collapsed').map(([title, ids, tone = 'default', collapse = 'expanded', count]) =>
    DF.SectionHeader({ title, count: count != null ? count : ids.length, tone, collapse, attrs: { 'data-group': title } }) + (collapse === 'collapsed' ? '' : ids.map(rowOf).join(''))).join(''));
  const TODAY = (hide = []) => [['Quá hạn', ['t1'].filter((i) => !hide.includes(i)), 'overdue'], ['Hôm nay', ['t3', 't2', 't4'].filter((i) => !hide.includes(i))]];

  /* SCR-01 Danh sách việc: Header + Filter Bar (luôn hiện) + nhóm việc */
  const HEAD = { today: ['Hôm nay', 'Thứ Bảy, 28 tháng 11'], upcoming: ['Sắp tới', '7 ngày tới'], all: ['Tất cả', '9 việc'] };
  const list = ({ tab = 'today', body, filter = {}, showFilter = true, overlay = '', todayCount = 4, filterActive = false } = {}) => DF.Screen({
    header: DF.Header({ type: 'list', title: HEAD[tab][0], subtitle: HEAD[tab][1], filterActive }), activeTab: tab, todayCount, overlay,
    content: showFilter ? gap(DF.FilterBar(filter) + body) : body });
  const today = (o = {}) => list({ ...o, body: o.body || groups(TODAY(o.hide), o.rowOf) });

  /* SCR-02 Thêm nhanh: chip Hạn mặc định "Hôm nay" khi mở từ tab Hôm nay (BR-06) */
  const add = (q = {}, o = {}) => today({ ...o, overlay: sheet(DF.QuickAddSheet({ due: 'Hôm nay', ...q }), true) + (o.after || '') });

  /* SCR-04 Chọn hạn: tháng 11/2026, hôm nay 28 */
  const days = (sel) => { const d = []; for (let i = 26; i <= 31; i++) d.push({ label: i, type: 'outside' });
    for (let i = 1; i <= 30; i++) d.push({ label: i, type: i < 28 ? 'past' : i === 28 ? 'today' : 'default', selected: i === sel });
    for (let i = 1; i <= 6; i++) d.push({ label: i, type: 'outside' }); return d; };
  const dueSheet = (sel = 'Hôm nay', o = {}) => DF.BottomSheet({ title: 'Chọn hạn', content: DF.DatePicker({ month: 'Tháng 11, 2026', days: days({ 'Hôm nay': 28, 'Ngày mai': 29, 'Tuần sau': 30 }[sel]), ...o,
    shortcuts: [['Hôm nay', 'T7, 28/11', 'sun'], ['Ngày mai', 'CN, 29/11', 'calendar'], ['Cuối tuần', 'CN, 29/11', 'calendar'], ['Tuần sau', 'T2, 30/11', 'calendar'], ['Bỏ hạn', '', 'x']]
      .map(([label, date, icon]) => ({ label, date, icon, selected: label === sel })) }) });

  /* SCR-05 Chọn nhãn */
  const ALL_LABELS = ['l1', 'l2', 'l3', 'l4', 'l5'];
  const labelSheet = (o) => DF.BottomSheet({ title: 'Nhãn', action: 'done', showFooter: false, content: DF.LabelCombobox(o) });
  const labelsOf = (ids, sel = []) => ids.map((k) => ({ name: LB[k][0], color: LB[k][1], selected: sel.includes(k) }));

  /* SCR-03 Chi tiết việc */
  const detail = (id, o = {}) => {
    const t = { ...T[id], ...(o.task || {}) };
    const done = !!o.done;
    const field = (key, icon, name, value) => '<div class="fl-field" data-field="' + key + '">' + I(icon, 20) + '<span class="fl-field__label">' + name + '</span><span class="fl-field__value">' + value + '</span></div>';
    const content = '<div class="fl-detail">' +
      '<div class="fl-detail__head">' + DF.Checkbox({ priority: done ? 'none' : PRIO[t.prio], completion: done ? 'done' : 'open', label: done ? 'Mở lại' : 'Hoàn thành' }) +
      '<div><p class="fl-detail__title"' + DF.attr({ 'data-empty': !!o.emptyTitle }) + '>' + (o.emptyTitle ? 'Tên việc' : DF.esc(t.title)) + '</p>' +
      (done ? '<p class="fl-detail__done">' + I('check-circle', 16) + 'Đã hoàn thành lúc ' + (o.doneAt || t.done) + '</p>' : '') + '</div></div>' +
      (o.emptyTitle ? DF.FieldHelper({ message: 'Tên đang trống. Quay lại sẽ giữ tên cũ' }) : '') +
      '<div class="fl-fields">' +
      field('due', 'calendar', 'Hạn', t.due ? DF.Chip({ type: 'value', filled: true, label: t.due }) : DF.Chip({ type: 'value', label: 'Thêm hạn' })) +
      field('prio', 'flag', 'Ưu tiên', t.prio ? DF.PriorityFlag({ priority: PRIO[t.prio] }) + PRN[t.prio] : 'Không') +
      field('labels', 'tag', 'Nhãn', t.labels.length ? lab(t.labels).map((l) => DF.Chip({ type: 'label', label: l.name, color: l.color })).join('') : DF.Chip({ type: 'value', label: 'Thêm nhãn', icon: 'tag' })) + '</div>' +
      DF.TextField({ label: 'Ghi chú', value: t.note || '', showHelperText: false }) +
      (t.created ? '<p class="fl-detail__meta">Tạo lúc ' + t.created + ' · Sửa lúc ' + (o.updated || t.updated) + '</p>' : '') + '</div>';
    return DF.Screen({ header: DF.Header({ type: 'detail', autosave: o.autosave || 'completed' }), showBottomNav: false, content, overlay: o.overlay || '' });
  };

  /* SCR-06 Quản lý nhãn */
  const LCOUNT = { l1: 3, l2: 5, l3: 3, l4: 1, l5: 2 };
  const labelMgr = ({ ids = ALL_LABELS, edit, editValue, dup, palette, colors = {}, overlay = '' } = {}) => DF.Screen({
    header: DF.Header({ type: 'sub-page', title: 'Nhãn' }), showBottomNav: false, overlay,
    content: gap(ids.map((k) => {
      const color = colors[k] || LB[k][1];
      if (k === edit) return '<div class="fl-edit">' + DF.SettingsRow({ type: 'label-editing', title: editValue || LB[k][0], color, attrs: { 'data-id': k } }) + (dup ? DF.FieldHelper({ status: 'error', message: 'Nhãn này đã có' }) : '') + '</div>';
      const r = DF.SettingsRow({ type: 'label', title: LB[k][0], meta: LCOUNT[k] + ' việc', color, attrs: { 'data-id': k } });
      return k === palette ? '<div class="fl-edit">' + r + DF.ColorPalette({ selected: color }) + '</div>' : r;
    }).join('')) });

  /* SCR-10 Bản nháp lưu trữ */
  const DRAFTS = { a1: ['Hỏi anh Minh về hợp đồng tháng 12', 'Lưu lúc 27/11 21:40'], a2: ['Không có tiêu đề', 'Lưu lúc 26/11 07:55'] };
  const drafts = ({ ids = ['a1', 'a2'], overlay = '' } = {}) => DF.Screen({ header: DF.Header({ type: 'sub-page', title: 'Bản nháp' }), showBottomNav: false, overlay,
    content: gap(ids.map((k) => DF.SettingsRow({ type: 'draft', title: DRAFTS[k][0], meta: DRAFTS[k][1], attrs: { 'data-id': k } })).join('')) });

  /* SCR-07 Đã xong */
  const DONE = [['Hôm nay', ['d1', 'd2']], ['Hôm qua', ['d3', 'd4']], ['Thứ Tư, 25/11', ['d5']], ['Thứ Ba, 24/11', ['d6']]];
  const doneScr = ({ hide = [], body, overlay = '', count, rowOf } = {}) => {
    const gs = DONE.map(([t, ids]) => [t, ids.filter((i) => !hide.includes(i)), 'default', 'static']);
    const n = count != null ? count : gs.reduce((a, g0) => a + g0[1].length, 0);
    return DF.Screen({ header: DF.Header({ type: 'done', subtitle: n + ' việc' }), activeTab: 'done', todayCount: 4 + (hide.includes('d1') ? 1 : 0) + (hide.includes('d2') ? 1 : 0), overlay,
      content: body || (n ? groups(gs, rowOf) : DF.EmptyState({ type: 'no-done-yet' })) });
  };

  /* SCR-08 Bộ lọc & sắp xếp */
  const filterSheet = ({ labels = [], prios = [], sort = 'Theo hạn', count = 4 } = {}) => DF.BottomSheet({
    title: 'Lọc & sắp xếp', footerLabel: 'Xem ' + count + ' việc',
    content: '<div class="fl-sheet-stack">' +
      DF.MultiSelectList({ type: 'labels', items: ALL_LABELS.map((k) => ({ label: LB[k][0], color: LB[k][1], selected: labels.includes(k) })) }) +
      DF.MultiSelectList({ type: 'priority', items: [3, 2, 1, 0].map((p) => ({ label: PRN[p], priority: PRIO[p], selected: prios.includes(p) })) }) +
      '<div class="fl-sort"><div class="df-multi-select-list__section"><span class="df-multi-select-list__title">Sắp xếp</span></div>' +
      DF.Menu({ type: 'sort', items: ['Theo hạn', 'Theo ưu tiên', 'Mới tạo trước'].map((label) => ({ label, selected: label === sort })) }) + '</div></div>' });

  /* SCR-09 Tìm kiếm */
  const search = (value, content) => DF.Screen({ header: '<div class="fl-search">' + DF.TextField({ type: 'search', value, placeholder: 'Tìm việc' }) + '</div>', showBottomNav: false, content });
  const searchChips = (status) => '<div class="fl-chips">' + DF.Chip({ type: 'filter', label: status ? 'Trạng thái: ' + status : 'Trạng thái', selected: !!status }) + DF.Chip({ type: 'filter', label: 'Nhãn' }) + DF.Chip({ type: 'filter', label: 'Ưu tiên' }) + '</div>';

  /* ── Mọi màn: id → { scr, state, html } ── */
  const S = {};
  const add_ = (id, scr, state, html) => { S[id] = { scr, state, html }; };

  /* SCR-01 */
  add_('list', 'SCR-01', 'CO_DU_LIEU · tab Hôm nay', today());
  add_('list-upcoming', 'SCR-01', 'Tab Sắp tới · 7 ngày rồi "Sau này"', list({ tab: 'upcoming', body: groups([['Thứ Hai, 30/11', ['t5']], ['Thứ Ba, 01/12', ['t6']], ['Sau này', ['t7']]]) }));
  add_('list-all', 'SCR-01', 'Tab Tất cả · Quá hạn · Có hạn · Không có hạn', list({ tab: 'all', body: groups([['Quá hạn', ['t1'], 'overdue'], ['Có hạn', ['t3', 't2', 't4', 't5', 't6', 't7']], ['Không có hạn', ['t8', 't9']]]) }));
  const extraOver = ['Gia hạn thẻ thư viện', 'Trả sách mượn của Hà', 'Nộp phiếu khảo sát lớp', 'Sao lưu ảnh điện thoại', 'Đóng tiền điện tháng 11', 'Hẹn sửa máy giặt']
    .map((title, i) => DF.TaskRow({ id: 'x' + i, title, due: (20 + i) + '/11', overdue: true, labels: [], showLabels: false, showNote: false })).join('');
  add_('list-overdue-collapsed', 'SCR-01', 'Quá hạn > 5 việc · thu gọn (giả lập 7 việc)', today({ todayCount: 10, body: groups([['Quá hạn', [], 'overdue', 'collapsed', 7], ['Hôm nay', ['t3', 't2', 't4']]]) }));
  add_('list-overdue-expanded', 'SCR-01', 'Quá hạn · đã mở', today({ todayCount: 10, body: stack(DF.SectionHeader({ title: 'Quá hạn', count: 7, tone: 'overdue' }) + row('t1') + extraOver + DF.SectionHeader({ title: 'Hôm nay', count: 3 }) + row('t3') + row('t2') + row('t4')) }));
  add_('list-loading', 'SCR-01', 'DANG_TAI · skeleton 3 dòng', list({ body: DF.SkeletonList({ rows: 3 }), showFilter: false, todayCount: 0 }));
  add_('list-first', 'SCR-01', 'TRONG_LAN_DAU · MSG-15', list({ body: DF.EmptyState({ type: 'first-run' }), showFilter: false, todayCount: 0 }));
  add_('list-today-empty', 'SCR-01', 'TRONG_DA_XONG · Hôm nay · MSG-16', list({ body: DF.EmptyState({ type: 'all-done-today' }), todayCount: 0 }));
  add_('list-upcoming-empty', 'SCR-01', 'TRONG_DA_XONG · Sắp tới · MSG-17', list({ tab: 'upcoming', body: DF.EmptyState({ type: 'upcoming-empty' }), todayCount: 0 }));
  add_('list-all-empty', 'SCR-01', 'TRONG_DA_XONG · Tất cả · MSG-18', list({ tab: 'all', body: DF.EmptyState({ type: 'all-empty' }), todayCount: 0 }));
  add_('list-swipe-t4', 'SCR-01', 'Vuốt trái · lộ nút Xoá', today({ rowOf: (id) => id === 't4' ? DF.SwipeAction({ direction: 'left', task: { id, title: T.t4.title, due: T.t4.due, labels: lab(T.t4.labels), showNote: false } }) : row(id) }));
  add_('list-deleted-t4', 'SCR-01', 'Đã xoá · MSG-08', today({ hide: ['t4'], todayCount: 3, overlay: snack('Đã xoá "' + t30(T.t4.title) + '"') }));
  add_('list-msg02', 'SCR-01', 'Quay lại với tiêu đề trống · MSG-02', today({ overlay: toast('Tên công việc không được để trống, đã giữ tên cũ') }));
  add_('list-swipe-right-t3', 'SCR-01', 'Vuốt phải > 40% · lộ Xong', today({ rowOf: (id) => id === 't3' ? DF.SwipeAction({ direction: 'right', task: { id, title: T.t3.title, due: T.t3.due, priority: 'medium', labels: lab(T.t3.labels), showNote: false } }) : row(id) }));
  add_('list-checking-t3', 'SCR-01', 'DANG_HOAN_THANH · giữ 1 giây', today({ rowOf: (id) => row(id, id === 't3' ? { completion: 'checked' } : {}) }));
  add_('list-completed-t3', 'SCR-01', 'Rời danh sách · MSG-10', today({ hide: ['t3'], todayCount: 3, overlay: snack('Đã hoàn thành "' + t30(T.t3.title) + '"') }));
  add_('list-last-one', 'SCR-01', 'Chỉ còn 1 việc hôm nay (giả lập)', today({ hide: ['t1', 't3', 't2'], todayCount: 1 }));
  add_('list-last-done', 'SCR-01', 'Xong việc cuối · MSG-16 + MSG-10', list({ body: DF.EmptyState({ type: 'all-done-today' }), todayCount: 0, overlay: snack('Đã hoàn thành "' + t30(T.t4.title) + '"') }));
  add_('list-filtered-l1', 'SCR-01', 'DANG_LOC · Nhãn: Công việc', today({ filterActive: true, filter: { active: true, labelFilter: 'Công việc', resultCount: 2 }, todayCount: 4, body: groups([['Quá hạn', ['t1'], 'overdue'], ['Hôm nay', ['t3']]]) }));
  add_('list-filter-empty', 'SCR-01', 'LOC_KHONG_CO · MSG-19', today({ filterActive: true, filter: { active: true, labelFilter: 'Công việc', priorityFilter: 'Thấp', resultCount: 0 }, body: DF.EmptyState({ type: 'filter-no-result' }) }));
  add_('list-by-prio', 'SCR-01', 'Theo ưu tiên · bỏ nhóm theo ngày, giữ Quá hạn', today({ filter: { sort: 'Theo ưu tiên' }, body: groups([['Quá hạn', ['t1'], 'overdue']]) + stack(row('t2') + row('t3') + row('t4')) }));

  /* SCR-02 */
  add_('add', 'SCR-02', 'Trống · bàn phím bật · chip Hôm nay mặc định', add());
  add_('add-typing', 'SCR-02', 'Đang gõ · Lưu bật', add({ value: 'Gửi hợp đồng cho Khách A' }));
  add_('add-due-picked', 'SCR-02', 'Đã chọn hạn Ngày mai', add({ value: 'Gửi hợp đồng cho Khách A', due: 'Ngày mai' }));
  add_('add-saved', 'SCR-02', 'Sau khi lưu · ô nhập trống · MSG-03', today({ overlay: scrim + toast('Đã thêm vào Sắp tới', true) + DF.QuickAddSheet({ due: 'Hôm nay' }) + DF.Keyboard() }));
  add_('add-typing-2', 'SCR-02', 'Ghi tiếp việc thứ hai', add({ value: 'Mua giấy in' }));
  add_('add-draft', 'SCR-02', 'Mở lại · điền lại bản nháp', add({ value: 'Mua giấy in', draft: true }));
  add_('add-labeled', 'SCR-02', 'Có chip nhãn vừa tạo', add({ value: 'Gửi hợp đồng cho Khách A', label: 'Gia đình' }));
  add_('add-restored', 'SCR-02', 'Khôi phục từ Bản nháp lưu trữ', add({ value: DRAFTS.a1[0], draft: true, due: '', label: 'Công việc' }));
  add_('list-after-close', 'SCR-01', 'Đã đóng ô nhập · còn chữ → giữ bản nháp', today());

  /* SCR-04 */
  add_('add-due', 'SCR-04', 'Chọn hạn · đang là Hôm nay', today({ overlay: sheet(dueSheet('Hôm nay')) }));
  add_('detail-t2-due', 'SCR-04', 'Đổi hạn từ Chi tiết · có giờ', detail('t2', { overlay: sheet(dueSheet('Hôm nay', { time: 'set', timeValue: '17:00' })) }));

  /* SCR-05 */
  add_('add-labels-filter', 'SCR-05', 'Gõ "Kh" · lọc nhãn có sẵn', today({ overlay: sheet(labelSheet({ mode: 'default', query: 'Kh', labels: labelsOf(['l4', 'l5']) }), true) }));
  add_('add-labels-create', 'SCR-05', 'Không khớp · dòng Tạo nhãn', today({ overlay: sheet(labelSheet({ mode: 'create', query: 'Gia đình' }), true) }));
  add_('add-labels-created', 'SCR-05', 'Đã tạo · tự gán màu kế tiếp · chọn sẵn', today({ overlay: sheet(labelSheet({ mode: 'default', query: '', labels: labelsOf(['l6', 'l1', 'l2', 'l3', 'l4', 'l5'], ['l6']) })) }));

  /* SCR-03 */
  add_('detail-expand', 'SCR-03', 'Mở từ "Mở rộng" · mang theo dữ liệu', detail('t4', { task: { title: 'Mua giấy in', due: 'Hôm nay', prio: 0, labels: [], note: '', created: '28/11 10:30', updated: '28/11 10:30' } }));
  add_('detail-t4', 'SCR-03', 'Việc đã tạo', detail('t4'));
  add_('detail-t4-menu', 'SCR-03', 'Menu ⋯', detail('t4', { overlay: menu(DF.Menu({ type: 'detail' })) }));
  add_('detail-t2', 'SCR-03', 'Việc đã tạo · Đã lưu', detail('t2'));
  add_('detail-t2-saving', 'SCR-03', 'Đang tự lưu (500 ms) · Sửa lúc cập nhật', detail('t2', { autosave: 'processing', task: { note: 'Nộp qua LMS, kèm file Excel số liệu và slide.' }, updated: '28/11 10:30' }));
  add_('detail-t2-empty-title', 'SCR-03', 'Đang xoá trống tiêu đề', detail('t2', { emptyTitle: true }));
  add_('detail-t2-moved', 'SCR-03', 'Đổi hạn · rời danh sách · MSG-03', detail('t2', { task: { due: 'Thứ Hai, 30/11, 17:00' }, updated: '28/11 10:30', overlay: toast('Đã thêm vào Sắp tới', true) }));
  add_('detail-t2-done', 'SCR-03', 'Tích ở Chi tiết · ở lại · "Đã hoàn thành lúc"', detail('t2', { done: true, doneAt: '10:30', updated: '28/11 10:30' }));
  add_('detail-d3', 'SCR-03', 'Việc đã xong · sửa được', detail('d3', { done: true }));
  add_('detail-t1', 'SCR-03', 'Mở từ kết quả tìm', detail('t1'));

  /* SCR-06 */
  add_('labels', 'SCR-06', 'Có nhãn · số việc', labelMgr());
  add_('labels-edit-l1', 'SCR-06', 'Đổi tên inline', labelMgr({ edit: 'l1' }));
  add_('labels-dup', 'SCR-06', 'Trùng tên · MSG-09', labelMgr({ edit: 'l1', editValue: 'Học', dup: true }));
  add_('labels-palette-l1', 'SCR-06', 'Bảng 12 màu', labelMgr({ palette: 'l1' }));
  add_('labels-recolored', 'SCR-06', 'Đã đổi màu', labelMgr({ colors: { l1: 'rose' } }));
  add_('labels-delete-l5', 'SCR-06', 'Xoá nhãn · MSG-06', labelMgr({ colors: { l1: 'rose' }, overlay: center(DF.Dialog({ type: 'destructive', title: 'Xoá nhãn "Khách B"?', body: 'Nhãn sẽ được gỡ khỏi 2 việc, các việc vẫn được giữ.' })) }));
  add_('labels-deleted', 'SCR-06', 'Đã xoá nhãn', labelMgr({ ids: ['l1', 'l2', 'l3', 'l4'], colors: { l1: 'rose' } }));

  /* SCR-10 */
  add_('drafts', 'SCR-10', 'Có bản nháp · mới nhất trước', drafts());
  add_('drafts-replace', 'SCR-10', 'Ô nhập đang có bản nháp khác · MSG-21', drafts({ overlay: center(DF.Dialog({ type: 'confirm' })) }));
  add_('drafts-deleted', 'SCR-10', 'Đã xoá bản nháp · Hoàn tác', drafts({ ids: ['a1'], overlay: snack('Đã xoá bản nháp') }));

  /* SCR-07 */
  add_('done', 'SCR-07', 'Nhóm theo ngày · số việc · Xong trễ', doneScr());
  add_('done-reopen-d1', 'SCR-07', 'Bỏ tích · MSG-11', doneScr({ hide: ['d1'], overlay: toast('Đã chuyển về Hôm nay') }));
  add_('done-reopen-d2', 'SCR-07', 'Mở lại việc quá hạn · MSG-11 nêu Hôm nay', doneScr({ hide: ['d1', 'd2'], overlay: toast('Đã chuyển về Hôm nay') }));
  add_('done-swipe-d4', 'SCR-07', 'Vuốt trái việc đã xong', doneScr({ hide: ['d1', 'd2'], rowOf: (id) => id === 'd4' ? DF.SwipeAction({ direction: 'left', task: { id, title: T.d4.title, completion: 'done', doneAt: 'Xong lúc 10:05', late: true, labels: lab(T.d4.labels), showNote: false } }) : row(id) }));
  add_('done-deleted-d4', 'SCR-07', 'Đã xoá · MSG-08', doneScr({ hide: ['d1', 'd2', 'd4'], overlay: snack('Đã xoá "' + t30(T.d4.title) + '"') }));
  add_('done-empty', 'SCR-07', 'Chưa có việc nào xong · MSG-14', doneScr({ count: 0, body: DF.EmptyState({ type: 'no-done-yet' }) }));
  add_('done-menu', 'SCR-07', 'Menu ⋯', doneScr({ overlay: menu(DF.Menu({ type: 'completed' })) }));
  add_('done-confirm', 'SCR-07', 'Xác nhận · MSG-12', doneScr({ overlay: center(DF.Dialog({ type: 'destructive', title: 'Xoá 6 việc đã hoàn thành?', body: 'Bạn có 5 giây để hoàn tác.', confirmLabel: 'Xoá' })) }));
  add_('done-cleared', 'SCR-07', 'Đã ẩn toàn bộ · MSG-13', doneScr({ count: 0, body: DF.EmptyState({ type: 'no-done-yet' }), overlay: snack('Đã xoá 6 việc') }));
  add_('done-empty-menu', 'SCR-07', 'Không có việc · mục menu disabled', doneScr({ count: 0, body: DF.EmptyState({ type: 'no-done-yet' }), overlay: menu(DF.Menu({ type: 'completed-empty' })) }));

  /* SCR-08 */
  add_('filter-none', 'SCR-08', 'Chưa chọn · Xem 4 việc', today({ overlay: sheet(filterSheet()) }));
  add_('filter-l1', 'SCR-08', 'Đã chọn nhãn · Xem 2 việc', today({ overlay: sheet(filterSheet({ labels: ['l1'], count: 2 })) }));
  add_('filter-l1-low', 'SCR-08', 'Nhãn + ưu tiên · Xem 0 việc', today({ filterActive: true, filter: { active: true, labelFilter: 'Công việc', resultCount: 2 }, body: groups([['Quá hạn', ['t1'], 'overdue'], ['Hôm nay', ['t3']]]), overlay: sheet(filterSheet({ labels: ['l1'], prios: [1], count: 0 })) }));
  add_('sort-sheet', 'SCR-08', 'Sắp xếp · đang Theo hạn', today({ overlay: sheet(filterSheet()) }));
  add_('sort-sheet-prio', 'SCR-08', 'Sắp xếp · chọn Theo ưu tiên', today({ overlay: sheet(filterSheet({ sort: 'Theo ưu tiên' })) }));

  /* SCR-09 */
  add_('search', 'SCR-09', 'CHUA_NHAP · gợi ý', search('', '<p class="fl-hint">Gõ để tìm trong tất cả việc, kể cả việc đã xong</p>'));
  add_('search-results', 'SCR-09', 'CO_KET_QUA · Chưa xong rồi Đã xong', search('báo', searchChips() + stack(DF.SectionHeader({ title: 'Chưa xong', count: 1, collapse: 'static' }) + row('t1', { keyword: 'báo' }) +
    DF.SectionHeader({ title: 'Đã xong', count: 1, collapse: 'static' }) + row('d2', { keyword: 'báo' }))));
  add_('search-filter', 'SCR-09', 'Lọc kèm · Trạng thái: Chưa xong', search('báo', searchChips('Chưa xong') + stack(DF.SectionHeader({ title: 'Chưa xong', count: 1, collapse: 'static' }) + row('t1', { keyword: 'báo' }))));
  add_('search-empty', 'SCR-09', 'KHONG_CO_KET_QUA · MSG-20', search('hoá đơn quý', DF.EmptyState({ type: 'search-no-result', keyword: 'hoá đơn quý' })));

  /* ── Luồng: bước khớp prototype; mỗi khung [màn, vùng chạm, gợi ý] ── */
  const CB = (id) => '[data-id="' + id + '"] .df-checkbox';
  const ROW = (id) => '[data-id="' + id + '"] .df-task-row__content';
  const TAB = (k) => '.df-tab-bar__item[data-tab="' + k + '"]';
  const FAB = '.df-fab', SAVE = '.df-quick-add-sheet__footer .df-button', BACK = '[aria-label="Quay lại"]', MORE = '.df-header [aria-label="Thêm"]';
  const SNACK = '.df-snackbar__action', SHEET_BTN = '.df-bottom-sheet__footer .df-button', DLG_OK = '.df-dialog__actions .df-button:last-child';
  const FILTER = '.df-header__filter .df-icon-button';
  const F = [
    { tn: 'TN01', id: 'F1.1', name: 'Tạo việc · ô nhập nổi trên bàn phím', steps: [
      ['F1.1.1', 'Bấm "+" → mở Thêm nhanh, bàn phím bật, chip mặc định', [['list', FAB, 'Bấm "+"'], ['add', '.df-quick-add-sheet__input', 'Chạm ô nhập để gõ tiêu đề']]],
      ['F1.1.2', 'Gõ tiêu đề → nút Lưu bật khi hợp lệ', [['add-typing', '.df-quick-add-sheet__chips .df-chip:first-child', 'Chạm chip Hạn']]],
      ['F1.1.3', '(Tuỳ chọn) Hạn / Ưu tiên / Nhãn, chọn xong quay về ô nhập', [['add-due', '.df-date-picker__shortcut:nth-child(2)', 'Chọn "Ngày mai"'], ['add-due-picked', SAVE, 'Bấm Lưu']]],
      ['F1.1.4', 'Bấm Lưu hoặc Xong → việc vào danh sách, ô nhập trống để ghi tiếp', [['add-saved', '.df-quick-add-sheet__input', 'Gõ tiếp việc thứ hai']]],
      ['F1.1.5', 'Vuốt xuống / chạm ngoài → đóng; còn chữ → giữ bản nháp', [['add-typing-2', '.df-scrim', 'Chạm ra ngoài ô nhập'], ['list-after-close', FAB, 'Bấm "+" lần nữa'], ['add-draft', '[aria-label="Mở chi tiết"]', 'Bấm Mở rộng']]],
      ['F1.1.6', 'Nhánh "Mở rộng" → Chi tiết, mang theo dữ liệu', [['detail-expand', null, '']]]] },
    { tn: 'TN01', id: 'F1.2', name: 'Xoá việc · vuốt trái, Hoàn tác 5 giây', steps: [
      ['F1.2.1', 'Vuốt trái dòng việc → lộ nút Xoá đỏ', [['list', ROW('t4'), 'Vuốt trái dòng "Gọi điện đặt lịch khám răng"'], ['list-swipe-t4', '.df-swipe-action__button', 'Bấm Xoá']]],
      ['F1.2.2', 'Bấm Xoá → ẩn việc, snackbar MSG-08 · Hoàn tác', [['list-deleted-t4', SNACK, 'Bấm Hoàn tác']]],
      ['F1.2.3', 'Bấm Hoàn tác → việc về đúng vị trí cũ', [['list', ROW('t4'), 'Chạm việc để mở Chi tiết']]],
      ['F1.2.4', 'Thay thế: Chi tiết → ⋯ → Xoá', [['detail-t4', MORE, 'Bấm ⋯'], ['detail-t4-menu', '.df-menu__item[data-type="danger"]', 'Bấm Xoá việc'], ['list-deleted-t4', null, '']]]] },
    { tn: 'TN01', id: 'F1.3', name: 'Gán nhãn · ô "Tìm hoặc tạo nhãn"', steps: [
      ['F1.3.1', 'Gõ vài chữ → lọc nhãn có sẵn', [['add-typing', '.df-quick-add-sheet__chips .df-chip:nth-child(3)', 'Chạm chip Nhãn'], ['add-labels-filter', '.df-label-combobox .df-text-field__input', 'Gõ tên nhãn chưa có']]],
      ['F1.3.2', 'Không khớp → "Tạo nhãn …" → tạo, tự gán màu, chọn sẵn', [['add-labels-create', '.df-label-combobox__create', 'Chạm "Tạo nhãn …"'], ['add-labels-created', '.df-bottom-sheet__done', 'Bấm Xong']]],
      ['F1.3.3', 'Bấm Xong → về ô nhập / Chi tiết với chip nhãn', [['add-labeled', null, '']]]] },
    { tn: 'TN01', id: 'F1.4', name: 'Sửa việc · tự lưu', steps: [
      ['F1.4.1', 'Chạm việc → Chi tiết', [['list', ROW('t2'), 'Chạm việc "Nộp bài tập lớn…"'], ['detail-t2', '.df-text-field__input', 'Sửa ghi chú']]],
      ['F1.4.2', 'Sửa trường nào lưu trường đó sau 500 ms, cập nhật "Sửa lúc"', [['detail-t2-saving', '.fl-detail__title', 'Xoá trống tiêu đề']]],
      ['F1.4.3', 'Xoá trống tiêu đề rồi quay lại → giữ tên cũ, MSG-02', [['detail-t2-empty-title', BACK, 'Bấm Quay lại'], ['list-msg02', ROW('t2'), 'Mở lại việc']]],
      ['F1.4.4', 'Đổi hạn làm việc rời danh sách → MSG-03', [['detail-t2', '[data-field="due"] .df-chip', 'Chạm Hạn'], ['detail-t2-due', '.df-date-picker__shortcut:nth-child(4)', 'Chọn "Tuần sau"'], ['detail-t2-moved', null, '']]]] },
    { tn: 'TN01', id: 'F1.5', name: 'Quản lý nhãn · Bản nháp', steps: [
      ['F1.5.1', 'Cài đặt → Nhãn: đổi tên inline, trùng → MSG-09', [['labels', '[data-id="l1"] .df-settings-row__title', 'Chạm tên "Công việc"'], ['labels-edit-l1', '.df-settings-row__field', 'Gõ "Học"'], ['labels-dup', '[data-id="l2"]', 'Chạm ra ngoài để huỷ']]],
      ['F1.5.2', 'Đổi màu bằng chấm màu đầu dòng', [['labels', '[data-id="l1"] .df-color-swatch', 'Chạm chấm màu'], ['labels-palette-l1', '.df-color-palette [aria-label="Màu rose"]', 'Chọn màu hồng'], ['labels-recolored', '[data-id="l5"] [aria-label="Xoá"]', 'Bấm thùng rác ở "Khách B"']]],
      ['F1.5.3', 'Xoá nhãn → MSG-06 kèm số việc', [['labels-delete-l5', DLG_OK, 'Bấm Xoá nhãn'], ['labels-deleted', null, '']]],
      ['F1.5.4', 'Cài đặt → Bản nháp: chạm để khôi phục, trùng → MSG-21', [['drafts', '[data-id="a1"] .df-settings-row__restore', 'Bấm Khôi phục'], ['drafts-replace', DLG_OK, 'Bấm Thay thế'], ['add-restored', null, '']]],
      ['F1.5.5', 'Vuốt trái bản nháp để xoá, có Hoàn tác', [['drafts', '[data-id="a2"] [aria-label="Xoá"]', 'Xoá bản nháp "Không có tiêu đề"'], ['drafts-deleted', null, '']]]] },
    { tn: 'TN02', id: 'F2.1', name: 'Hoàn thành · tích 1 lần, snackbar Hoàn tác', steps: [
      ['F2.1.1', 'Chạm ô tròn (hoặc vuốt phải > 40%) → ô đầy, gạch ngang, rung nhẹ, giữ 1 giây', [['list', ROW('t3'), 'Vuốt phải dòng "Sửa banner…" (hoặc chạm ô tròn)'], ['list-swipe-right-t3', '.df-swipe-action__button', 'Thả tay ở "Xong"'], ['list-checking-t3', CB('t3'), 'Chạm lại trong 1 giây']]],
      ['F2.1.2', '(Tuỳ chọn) chạm lại trong 1 giây → huỷ, không ghi gì', [['list', CB('t3'), 'Chạm ô tròn rồi chờ 1 giây']]],
      ['F2.1.3', 'Sau 1 giây việc rời danh sách, snackbar MSG-10 · Hoàn tác', [['list-completed-t3', SNACK, 'Bấm Hoàn tác']]],
      ['F2.1.4', 'Bấm Hoàn tác trong 5 giây → việc về đúng vị trí cũ', [['list', null, '']]],
      ['F2.1.5', 'Việc cuối của Hôm nay → MSG-16 "Bạn đã xong hết việc hôm nay!"', [['list-last-one', CB('t4'), 'Tích việc cuối'], ['list-last-done', null, '']]],
      ['F2.1.6', 'Thay thế: tích ở Chi tiết → ở lại, "Đã hoàn thành lúc {giờ}"', [['detail-t2', '.fl-detail__head .df-checkbox', 'Tích ô tròn ở Chi tiết'], ['detail-t2-done', null, '']]]] },
    { tn: 'TN02', id: 'F2.2', name: 'Xem lại & mở lại · tab Đã xong', steps: [
      ['F2.2.1', 'Mở tab Đã xong → nhóm Hôm nay / Hôm qua / {thứ, dd/mm} + số việc; "Xong lúc", "Xong trễ"', [['list', TAB('done'), 'Mở tab Đã xong'], ['done', CB('d1'), 'Bỏ tích "Trả lời email…"']]],
      ['F2.2.2', 'Bỏ tích 1 việc → về CHUA_XONG, toast MSG-11 "Đã chuyển về {danh sách}"', [['done-reopen-d1', CB('d2'), 'Bỏ tích "Gửi báo giá…" (hạn đã qua)']]],
      ['F2.2.3', 'Mở lại việc có hạn đã qua → nhóm Quá hạn, MSG-11 nêu "Hôm nay"', [['done-reopen-d2', ROW('d3'), 'Chạm việc "Đi chợ…"']]],
      ['F2.2.4', 'Chạm việc → Chi tiết, sửa được, không đổi trạng thái', [['detail-d3', BACK, 'Quay lại']]],
      ['F2.2.5', 'Vuốt trái việc đã xong → Xoá như TN01', [['done-reopen-d2', ROW('d4'), 'Vuốt trái "Nộp đơn…"'], ['done-swipe-d4', '.df-swipe-action__button', 'Bấm Xoá'], ['done-deleted-d4', null, '']]],
      ['F2.2.6', 'Chưa có việc nào xong → màn trống MSG-14', [['done-empty', null, '']]]] },
    { tn: 'TN02', id: 'F2.3', name: 'Xoá tất cả việc đã xong', steps: [
      ['F2.3.1', 'Menu ⋯ → "Xoá tất cả việc đã xong" → popup MSG-12 ghi số việc', [['done', MORE, 'Bấm ⋯'], ['done-menu', '.df-menu__item', 'Chọn "Xoá tất cả việc đã xong"'], ['done-confirm', DLG_OK, 'Bấm Xoá']]],
      ['F2.3.2', 'Xác nhận → ẩn toàn bộ, snackbar MSG-13 · Hoàn tác 5 giây', [['done-cleared', SNACK, 'Bấm Hoàn tác']]],
      ['F2.3.3', 'Bấm Hoàn tác → hiện lại toàn bộ', [['done', null, '']]],
      ['F2.3.4', 'Không có việc nào → mục menu disabled', [['done-empty', MORE, 'Bấm ⋯'], ['done-empty-menu', null, '']]]] },
    { tn: 'TN03', id: 'UC-08', name: 'Xem danh sách & màn trống', steps: [
      ['UC-08.1', 'Mở app → Hôm nay: nhóm Quá hạn, nhóm Hôm nay, badge', [['list', TAB('upcoming'), 'Mở tab Sắp tới']]],
      ['UC-08.2', 'Đổi tab Sắp tới (7 ngày rồi "Sau này") / Tất cả (Quá hạn · Có hạn · Không có hạn)', [['list-upcoming', TAB('all'), 'Mở tab Tất cả'], ['list-all', null, '']]],
      ['UC-08.3', 'Nhóm Quá hạn > 5 việc → thu gọn; chạm tiêu đề để mở, nhớ theo tab', [['list-overdue-collapsed', '[data-group="Quá hạn"]', 'Chạm tiêu đề Quá hạn'], ['list-overdue-expanded', null, '']]],
      ['UC-08.4', 'Đang đọc dữ liệu → skeleton 3 dòng', [['list-loading', null, '']]],
      ['UC-08.5', 'Người mới → MSG-15 + "Thêm việc đầu tiên"', [['list-first', null, '']]],
      ['UC-08.6', 'Hết việc → MSG-16 / MSG-17 / MSG-18 theo tab', [['list-today-empty', TAB('upcoming'), 'Mở tab Sắp tới'], ['list-upcoming-empty', TAB('all'), 'Mở tab Tất cả'], ['list-all-empty', null, '']]]] },
    { tn: 'TN03', id: 'F3.1', name: 'Lọc · hàng chip luôn hiện', steps: [
      ['F3.1.1', 'Bấm nút Lọc → mở Bộ lọc & sắp xếp', [['list', FILTER, 'Bấm nút Lọc'], ['filter-none', '.df-multi-select-list[data-type="labels"] li:first-child .df-option', 'Chọn nhãn "Công việc"']]],
      ['F3.1.2', 'Chọn nhãn / ưu tiên → nút "Xem {n} việc" cập nhật ngay', [['filter-l1', SHEET_BTN, 'Bấm "Xem 2 việc"']]],
      ['F3.1.3', 'Bấm "Xem {n} việc" → hàng chip ghi tên giá trị, mỗi chip có ✕, cuối là "Xoá lọc"', [['list-filtered-l1', FILTER, 'Mở lại Lọc, thêm ưu tiên Thấp'], ['filter-l1-low', SHEET_BTN, 'Bấm "Xem 0 việc"']]],
      ['F3.1.4', 'Không việc nào khớp → MSG-19 + "Xoá lọc"', [['list-filter-empty', '.df-empty-state .df-button', 'Bấm Xoá lọc']]],
      ['F3.1.5', 'Bấm ✕ trên chip / "Xoá lọc" → bỏ giá trị, sắp xếp giữ nguyên', [['list', TAB('upcoming'), 'Đổi sang tab Sắp tới']]],
      ['F3.1.6', 'Đổi tab → bộ lọc nhớ riêng từng tab', [['list-upcoming', null, '']]]] },
    { tn: 'TN03', id: 'F3.2', name: 'Sắp xếp · nút ghi tên', steps: [
      ['F3.2.1', 'Nút ghi tên "Theo hạn" → chọn cách sắp xếp trong Bộ lọc & sắp xếp', [['list', '.df-filter-bar__sort', 'Bấm "Theo hạn"'], ['sort-sheet', '.fl-sort li:nth-child(2) .df-menu__item', 'Chọn "Theo ưu tiên"'], ['sort-sheet-prio', SHEET_BTN, 'Bấm "Xem 4 việc"']]],
      ['F3.2.2', 'Theo ưu tiên / Mới tạo trước → bỏ nhóm theo ngày, giữ nhóm Quá hạn', [['list-by-prio', null, '']]]] },
    { tn: 'TN03', id: 'F3.3', name: 'Tìm kiếm · màn riêng', steps: [
      ['F3.3.1', 'Bấm Tìm → màn Tìm kiếm, gợi ý "Gõ để tìm trong tất cả việc, kể cả việc đã xong"', [['list', '[aria-label="Tìm kiếm"]', 'Bấm Tìm'], ['search', '.df-text-field__input', 'Gõ "báo"']]],
      ['F3.3.2', 'Gõ từ khoá → sau 300 ms: nhóm "Chưa xong" rồi "Đã xong", tô đậm phần khớp', [['search-results', '.fl-chips .df-chip:first-child', 'Chạm chip Trạng thái']]],
      ['F3.3.3', '(Tuỳ chọn) chip lọc kèm Trạng thái / Nhãn / Ưu tiên', [['search-filter', ROW('t1'), 'Chạm kết quả']]],
      ['F3.3.4', 'Chạm kết quả → Chi tiết; quay lại giữ từ khoá', [['detail-t1', BACK, 'Quay lại'], ['search-filter', null, '']]],
      ['F3.3.5', 'Không có kết quả → MSG-20 nhắc lại từ khoá', [['search-empty', null, '']]]] }
  ].map((f) => ({ ...f, steps: f.steps.map(([id, tx, frames]) => ({ id, tx, frames: frames.map(([s, tap, hint]) => ({ s, tap, hint })) })) }));

  /* ── Bản đồ màn (design/flow.md) ── */
  const MAP = [
    ['SCR-01', 'Danh sách việc', 'TN03'], ['SCR-02', 'Thêm nhanh', 'TN01'], ['SCR-03', 'Chi tiết việc', 'TN01'], ['SCR-04', 'Chọn hạn', 'TN01'], ['SCR-05', 'Chọn nhãn', 'TN01'],
    ['SCR-06', 'Quản lý nhãn', 'TN01'], ['SCR-07', 'Đã xong', 'TN02'], ['SCR-08', 'Bộ lọc & sắp xếp', 'TN03'], ['SCR-09', 'Tìm kiếm', 'TN03'], ['SCR-10', 'Bản nháp lưu trữ', 'TN01']
  ];

  /* ── Class → component (để Inspect đếm thành phần trên màn) ── */
  const C = (layer, list) => list.map(([cls, name]) => ({ cls, name, layer }));
  const COMPONENTS = [
    ...C('Snowflake', [['df-screen', 'Screen'], ['df-header', 'Header'], ['df-filter-bar', 'Filter Bar'], ['df-task-row', 'Task Row'], ['df-swipe-action', 'Swipe Action'], ['df-priority-flag', 'Priority Flag'],
      ['df-quick-add-sheet', 'Quick-Add Sheet'], ['df-keyboard', 'Keyboard'], ['df-label-combobox', 'Label Combobox'], ['df-multi-select-list', 'Multi-Select List'], ['df-settings-row', 'Settings Row'],
      ['df-color-swatch', 'Color Swatch'], ['df-color-palette', 'Color Palette'], ['df-skeleton-list', 'Skeleton List'], ['df-error-state', 'Error State']]),
    ...C('DS', [['df-tab-bar', 'Tab Bar'], ['df-fab', 'FAB'], ['df-button', 'Button'], ['df-icon-button', 'Icon Button'], ['df-checkbox', 'Checkbox'], ['df-switch', 'Switch'], ['df-chip', 'Chip'],
      ['df-color-dot', 'Color Dot'], ['df-badge', 'Badge'], ['df-text-field', 'Text Field'], ['df-bottom-sheet', 'Bottom Sheet'], ['df-date-picker', 'Date Picker'], ['df-menu', 'Menu'],
      ['df-snackbar', 'Snackbar'], ['df-dialog', 'Dialog'], ['df-empty-state', 'Empty State'], ['df-section-header', 'Section Header'], ['df-skeleton-bar', 'Skeleton Bar']])
  ];

  DF.HANDOFF = { screens: S, flows: F, map: MAP, components: COMPONENTS };
})(window);
