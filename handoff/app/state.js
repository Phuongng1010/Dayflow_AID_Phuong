/* Dayflow · App chạy thật — state và quy tắc (không đụng DOM).
   Chuyển từ engine _archive/prototype/tn02-hoan-thanh-mo-lai.html (dòng ~1097–1960): dữ liệu mẫu, hàm ngày,
   lọc / sắp xếp / nhóm, tìm không dấu, thêm nhanh, chi tiết, xoá + Hoàn tác, hoàn thành 1 giây, mở lại,
   xoá tất cả đã xong, lọc, tìm, tải, chọn hạn, chọn nhãn, quản lý nhãn, bản nháp, giả lập.
   Ngày giả lập: Thứ Bảy 28/11/2026, 10:30.
   Mỗi chỗ engine gọi log(step, text, refs) → phát sự kiện 'log' { time, step, text, refs } (refs = khoá bảng T).
   Mỗi chỗ engine gọi render() → phát sự kiện 'change'.
   Dùng: const app = DF.AppCore.create({ timers, now }); app.on('change', fn); app.openAdd(); */
(function (g) {
  const DF = g.DF = g.DF || {};

  /* ===== Hằng số ===== */
  const TODAY = '2026-11-28', NOW_MIN = 10 * 60 + 30;
  const DOW = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  const DOWS = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
  const TABNAME = { today: 'Hôm nay', upcoming: 'Sắp tới', all: 'Tất cả', done: 'Đã xong' };
  const SORTNAME = { due: 'Theo hạn', prio: 'Theo ưu tiên', new: 'Mới tạo trước' };
  const PR = ['Không', 'Thấp', 'Trung bình', 'Cao'];
  const ST = { all: 'Tất cả', open: 'Chưa xong', done: 'Đã xong' };
  const MSG07 = 'Không lưu được vì bộ nhớ thiết bị đã đầy. Vui lòng giải phóng dung lượng rồi thử lại';

  /* ===== Hàm ngày (thuần) ===== */
  function d(s) { const [y, m, dd] = s.split('-').map(Number); return new Date(y, m - 1, dd); }
  function iso(x) { return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); }
  function addDays(s, n) { const x = d(s); x.setDate(x.getDate() + n); return iso(x); }
  function diff(a, b) { return Math.round((d(a) - d(b)) / 864e5); }
  function dueLabel(due, time) {
    if (!due) return '';
    const n = diff(due, TODAY); let s;
    if (n === 0) s = 'Hôm nay'; else if (n === 1) s = 'Ngày mai'; else if (n === -1) s = 'Hôm qua';
    else { const x = d(due); s = DOWS[x.getDay()] + ', ' + String(x.getDate()).padStart(2, '0') + '/' + String(x.getMonth() + 1).padStart(2, '0'); }
    return time ? s + ' ' + time : s;
  }
  function tmin(t) { if (!t) return 24 * 60 - 1; const [h, m] = t.split(':').map(Number); return h * 60 + m; }
  function weekendDate() { const x = d(TODAY); const gd = x.getDay(); if (gd === 6) return TODAY; if (gd === 0) return addDays(TODAY, 6); return addDays(TODAY, 6 - gd); }
  function nextMonday() { const x = d(TODAY); const gd = x.getDay(); return addDays(TODAY, ((8 - gd) % 7) || 7); }

  /* ===== Tìm không dấu (BR-25): chuẩn hoá từng ký tự để giữ vị trí khớp trên chuỗi gốc ===== */
  function nchar(c) { return c.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'd').toLowerCase().charAt(0) || c; }
  function norm(s) { return [...String(s || '')].map(nchar).join(''); }
  /* Các đoạn khớp trên chuỗi gốc: [[đầu, cuối], …] theo vị trí ký tự (code point) */
  function hits(text, q) {
    const src = [...String(text || '')], n = src.map(nchar).join(''), qq = norm(q); const out = [];
    if (!qq) return out;
    let i = 0, j; while ((j = n.indexOf(qq, i)) >= 0) { out.push([j, j + qq.length]); i = j + qq.length; }
    return out;
  }
  /* Chuỗi con gốc của đoạn khớp đầu tiên (để Task Row tô đậm đúng chữ có dấu) */
  function matchText(text, q) { const h = hits(text, q); return h.length ? [...String(text)].slice(h[0][0], h[0][1]).join('') : ''; }

  /* ===== Dữ liệu mẫu ===== */
  function seed() {
    return {
      tab: 'today',
      labels: [{ id: 'l1', name: 'Công việc', color: 0 }, { id: 'l2', name: 'Học', color: 1 }, { id: 'l3', name: 'Cá nhân', color: 2 }, { id: 'l4', name: 'Khách A', color: 3 }, { id: 'l5', name: 'Khách B', color: 4 }],
      tasks: [
        { id: 't1', title: 'Gửi báo cáo tuần cho chị Lan', note: '', due: '2026-11-27', time: null, prio: 3, labels: ['l1'], status: 'OPEN', created: '25/11 09:12', updated: '25/11 09:12', ord: 1 },
        { id: 't2', title: 'Nộp bài tập lớn môn Kinh tế vi mô', note: 'Nộp qua LMS, kèm file Excel số liệu.', due: TODAY, time: '17:00', prio: 3, labels: ['l2'], status: 'OPEN', created: '20/11 21:03', updated: '26/11 22:40', ord: 2 },
        { id: 't3', title: 'Sửa banner theo góp ý của Khách A', note: '', due: TODAY, time: '14:00', prio: 2, labels: ['l4', 'l1'], status: 'OPEN', created: '27/11 16:20', updated: '27/11 16:20', ord: 3 },
        { id: 't4', title: 'Gọi điện đặt lịch khám răng', note: '', due: TODAY, time: null, prio: 0, labels: ['l3'], status: 'OPEN', created: '27/11 08:05', updated: '27/11 08:05', ord: 4 },
        { id: 't5', title: 'Mua quà sinh nhật mẹ', note: '', due: '2026-11-30', time: null, prio: 1, labels: ['l3'], status: 'OPEN', created: '24/11 19:30', updated: '24/11 19:30', ord: 5 },
        { id: 't6', title: 'Gửi hoá đơn tháng 11 cho Khách B', note: '', due: '2026-12-01', time: '09:00', prio: 2, labels: ['l5'], status: 'OPEN', created: '26/11 10:00', updated: '26/11 10:00', ord: 6 },
        { id: 't7', title: 'Ôn tập chương 3 trước buổi thi giữa kỳ', note: 'Làm lại bài tập cuối chương, đọc slide tuần 6–8.', due: '2026-12-12', time: null, prio: 0, labels: ['l2'], status: 'OPEN', created: '22/11 20:15', updated: '22/11 20:15', ord: 7 },
        { id: 't8', title: 'Đọc sách "Thói quen nguyên tử"', note: '', due: null, time: null, prio: 0, labels: [], status: 'OPEN', created: '18/11 22:00', updated: '18/11 22:00', ord: 8 },
        { id: 't9', title: 'Lên ý tưởng cho dự án cá nhân về ứng dụng ghi chú giọng nói, tham khảo thêm 3 app tương tự và ghi lại điểm mạnh, điểm yếu của từng app', note: '', due: null, time: null, prio: 1, labels: [], status: 'OPEN', created: '15/11 23:10', updated: '15/11 23:10', ord: 9 },
        /* Việc đã xong (TN02): doneDay/doneTime = completed_at, late = completed_late */
        { id: 'd1', title: 'Trả lời email của thầy hướng dẫn', note: '', due: TODAY, time: null, prio: 1, labels: ['l2'], status: 'DONE', doneDay: TODAY, doneTime: '08:40', late: false, created: '27/11 22:10', updated: '28/11 08:40', ord: -1 },
        { id: 'd2', title: 'Gửi báo giá cho Khách B', note: 'Bản PDF, hiệu lực 15 ngày.', due: '2026-11-26', time: null, prio: 2, labels: ['l5', 'l1'], status: 'DONE', doneDay: TODAY, doneTime: '09:15', late: true, created: '24/11 14:00', updated: '28/11 09:15', ord: -2 },
        { id: 'd3', title: 'Đi chợ mua đồ cho cả tuần', note: '', due: '2026-11-27', time: null, prio: 0, labels: ['l3'], status: 'DONE', doneDay: '2026-11-27', doneTime: '19:20', late: false, created: '26/11 21:00', updated: '27/11 19:20', ord: -3 },
        { id: 'd4', title: 'Nộp đơn đăng ký học phần học kỳ 2', note: '', due: '2026-11-27', time: '09:00', prio: 3, labels: ['l2'], status: 'DONE', doneDay: '2026-11-27', doneTime: '10:05', late: true, created: '20/11 08:30', updated: '27/11 10:05', ord: -4 },
        { id: 'd5', title: 'Cập nhật CV và portfolio', note: '', due: null, time: null, prio: 0, labels: [], status: 'DONE', doneDay: '2026-11-25', doneTime: '22:10', late: false, created: '18/11 20:00', updated: '25/11 22:10', ord: -5 },
        { id: 'd6', title: 'Hoàn thành slide thuyết trình nhóm', note: '', due: '2026-11-25', time: null, prio: 2, labels: ['l2'], status: 'DONE', doneDay: '2026-11-24', doneTime: '16:30', late: false, created: '19/11 10:00', updated: '24/11 16:30', ord: -6 }
      ],
      everHad: true,
      pref: { today: { labels: [], prios: [], sort: 'due' }, upcoming: { labels: [], prios: [], sort: 'due' }, all: { labels: [], prios: [], sort: 'due' } },
      collapse: { today: null, all: null },
      draft: null,
      archive: [
        { id: 'a1', title: 'Hỏi anh Minh về hợp đồng tháng 12', due: null, time: null, prio: 0, labels: ['l1'], note: '', saved: '27/11 21:40' },
        { id: 'a2', title: '', due: '2026-11-29', time: null, prio: 1, labels: ['l3'], note: '', saved: '26/11 07:55' }
      ],
      storageFull: false
    };
  }
  /* UI.swipe: id dòng đang lộ nút Xoá (thay cho transform DOM của engine) · UI.editLabel: nhãn đang đổi tên · UI.focus: gợi ý ô cần focus sau khi vẽ */
  function freshUI() { return { page: null, detailId: null, detail: null, sheet: null, menu: null, dialog: null, add: null, picker: null, pal: null, lerr: null, toast: null, snack: null, fpick: null, search: null, loading: false, loadErr: false, swipe: null, editLabel: null, focus: null, flash: null }; }

  function create(opts = {}) {
    const timers = opts.timers || { set: (f, ms) => g.setTimeout(f, ms), clear: (h) => g.clearTimeout(h) };
    const now = opts.now || (() => Date.now());
    const START = now();
    let S = seed(), UI = freshUI(), seq = 100;
    const CT = {}; /* việc đang DANG_HOAN_THANH → timer 1 giây */
    const listeners = {};
    const logs = [];
    let snackTimer = null, toastTimer = null, saveTimer = null, searchTimer = null, loadTimer = null, flashTimer = null;
    const extra = new Set(); /* hẹn giờ của preset (later) */

    const emit = (ev, data) => (listeners[ev] || []).slice().forEach((fn) => { try { fn(data, app); } catch (e) { if (g.console) g.console.error(e); } });
    const on = (ev, fn) => { (listeners[ev] = listeners[ev] || []).push(fn); return () => off(ev, fn); };
    const off = (ev, fn) => { listeners[ev] = (listeners[ev] || []).filter((x) => x !== fn); };
    const render = () => emit('change');
    function log(step, text, refs) {
      const e = { time: clock(), step: step || null, text, refs: refs || [] };
      logs.unshift(e); if (logs.length > 40) logs.pop();
      emit('log', e);
    }
    const later = (fn, ms) => { const h = timers.set(() => { extra.delete(h); fn(); }, ms); extra.add(h); return h; };

    /* ===== Giờ ===== */
    function nowMin() { return NOW_MIN + Math.floor((now() - START) / 60000); }
    function clock() { const m = nowMin(); return String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); }
    function stamp() { return clock() + ' · 28/11'; }
    function overdue(t) { if (!t.due) return false; const n = diff(t.due, TODAY); return n < 0 || (n === 0 && t.time && tmin(t.time) < nowMin()); }
    function isLate(t) { if (!t.due) return false; const n = diff(TODAY, t.due); if (n > 0) return true; if (n < 0) return false; return nowMin() > (t.time ? tmin(t.time) : 23 * 60 + 59); }

    /* ===== Danh sách ===== */
    const openTasks = () => S.tasks.filter((t) => t.status === 'OPEN');
    const doneTasks = () => S.tasks.filter((t) => t.status === 'DONE');
    function sortT(a, b) {
      if (a.due !== b.due) { if (!a.due) return 1; if (!b.due) return -1; return a.due < b.due ? -1 : 1; }
      if (!!a.time !== !!b.time) return a.time ? -1 : 1;
      if (a.time && b.time && a.time !== b.time) return a.time < b.time ? -1 : 1;
      if (a.prio !== b.prio) return b.prio - a.prio;
      return a.ord - b.ord;
    }
    function sorter(k) { if (k === 'prio') return (a, b) => (b.prio - a.prio) || sortT(a, b); if (k === 'new') return (a, b) => b.ord - a.ord; return sortT; }
    function inTab(t, tab) {
      if (tab === 'done') return t.status === 'DONE';
      if (t.status !== 'OPEN') return false;
      if (tab === 'today') return !!t.due && diff(t.due, TODAY) <= 0;
      if (tab === 'upcoming') return !!t.due && diff(t.due, TODAY) >= 1;
      return true;
    }
    function homeTab(t) { if (t.due && diff(t.due, TODAY) <= 0) return 'today'; if (t.due) return 'upcoming'; return 'all'; }
    function pref(tab) { return S.pref[tab] || { labels: [], prios: [], sort: 'due' }; }
    function hasFilter(f) { return f.labels.length > 0 || f.prios.length > 0; }
    function matchF(t, f) { return (!f.labels.length || t.labels.some((x) => f.labels.includes(x))) && (!f.prios.length || f.prios.includes(t.prio)); }
    function tabTasks(tab) { return openTasks().filter((t) => inTab(t, tab)); }
    function countFor(tab, f) { return tabTasks(tab).filter((t) => matchF(t, f)).length; }
    function todayCount() { return tabTasks('today').length; }
    function overOpen(tab, n) { const c = S.collapse[tab]; return c === null || c === undefined ? n <= 5 : !c; }
    function groups(tab) {
      const f = pref(tab), L = tabTasks(tab).filter((t) => matchF(t, f)).sort(sorter(f.sort)), G = [];
      const push = (k, name, items, over) => { if (items.length) G.push({ k, name, items, over: !!over }); };
      const hasOver = tab === 'today' || tab === 'all';
      if (f.sort !== 'due') { if (hasOver) push('o', 'Quá hạn', L.filter(overdue), true); push('r', TABNAME[tab], hasOver ? L.filter((t) => !overdue(t)) : L); return G; }
      if (tab === 'today') { push('o', 'Quá hạn', L.filter(overdue), true); push('t', 'Hôm nay', L.filter((t) => !overdue(t))); }
      else if (tab === 'upcoming') {
        const by = {}; L.forEach((t) => { const n = diff(t.due, TODAY); const k = n <= 7 ? t.due : 'later'; (by[k] = by[k] || []).push(t); });
        Object.keys(by).filter((k) => k !== 'later').sort().forEach((k) => push(k, dueLabel(k).replace(/^(T\d|CN), /, () => DOW[d(k).getDay()] + ', '), by[k]));
        if (by.later) push('later', 'Sau này', by.later);
      } else { push('o', 'Quá hạn', L.filter(overdue), true); push('h', 'Có hạn', L.filter((t) => t.due && !overdue(t))); push('n', 'Không có hạn', L.filter((t) => !t.due)); }
      return G;
    }
    function doneGroups() {
      const L = doneTasks().sort((a, b) => (b.doneDay + b.doneTime).localeCompare(a.doneDay + a.doneTime)), by = {}, G = [];
      L.forEach((t) => { (by[t.doneDay] = by[t.doneDay] || []).push(t); });
      Object.keys(by).sort().reverse().forEach((k) => { const n = diff(k, TODAY); const x = d(k);
        G.push({ k, name: n === 0 ? 'Hôm nay' : n === -1 ? 'Hôm qua' : DOW[x.getDay()] + ', ' + String(x.getDate()).padStart(2, '0') + '/' + String(x.getMonth() + 1).padStart(2, '0'), items: by[k] }); });
      return G;
    }
    function lab(id) { return S.labels.find((l) => l.id === id); }
    const sortedLabels = () => [...S.labels].sort((a, b) => a.name.localeCompare(b.name, 'vi'));
    function searchHits() {
      const s = UI.search; if (!s) return null; const q = norm(s.applied.trim()); if (!q) return null;
      const ok = (t) => {
        if (t.status !== 'OPEN' && t.status !== 'DONE') return false;
        if (s.status === 'open' && t.status !== 'OPEN') return false; if (s.status === 'done' && t.status !== 'DONE') return false;
        if (!matchF(t, { labels: s.labels, prios: s.prios })) return false;
        return norm(t.title).includes(q) || norm(t.note).includes(q) || t.labels.some((id) => { const l = lab(id); return l && norm(l.name).includes(q); });
      };
      const L = S.tasks.filter(ok).sort(sortT);
      return { open: L.filter((t) => t.status === 'OPEN'), done: L.filter((t) => t.status === 'DONE') };
    }
    function pendingIn(tab) { const s = UI.snack; return !!(s && s.kind === 'complete' && s.home === tab); }
    function listState(tab) {
      if (UI.loadErr) return 'LOI';
      if (UI.loading) return 'DANG_TAI';
      if (!S.everHad) return 'TRONG_LAN_DAU';
      const all = tabTasks(tab); if (!all.length) return pendingIn(tab) ? 'CHO' : 'TRONG_DA_XONG';
      const f = pref(tab); if (hasFilter(f)) return countFor(tab, f) ? 'DANG_LOC' : 'LOC_KHONG_CO';
      return 'CO_DU_LIEU';
    }
    /* Chọn nhãn (SCR-05): danh sách đang lọc, có dòng Tạo, đủ 3, đủ 20 */
    function labelChoices() {
      const p = UI.picker; if (!p) return null;
      const q = p.q.trim(), ql = q.toLowerCase();
      const list = S.labels.filter((l) => !ql || l.name.toLowerCase().includes(ql)).sort((a, b) => a.name.localeCompare(b.name, 'vi'));
      const exact = S.labels.some((l) => l.name.toLowerCase() === ql), full = p.sel.length >= 3, cap = S.labels.length >= 20;
      return { q, list, exact, full, cap, canCreate: !!q && !exact && !cap, capMsg: cap && !!q && !exact };
    }
    /* Lối tắt Chọn hạn (SCR-04) */
    function dueShortcuts() { return [['Hôm nay', TODAY], ['Ngày mai', addDays(TODAY, 1)], ['Cuối tuần', weekendDate()], ['Tuần sau', nextMonday()]]; }

    /* ===== Thông báo ===== */
    function finalizeSnack() { if (UI.snack) { timers.clear(snackTimer); const s = UI.snack; UI.snack = null; s.commit && s.commit(); } }
    function snack(text, refs, undo, commit, more) {
      finalizeSnack();
      UI.snack = { text, refs, undo, commit, until: now() + 5000, ...(more || {}) };
      snackTimer = timers.set(() => { finalizeSnack(); render(); }, 5000);
    }
    function toast(text, refs, view) { timers.clear(toastTimer); UI.toast = { text, refs, view }; toastTimer = timers.set(() => { UI.toast = null; render(); }, view ? 4000 : 2600); }
    function alertFull(refs) { UI.dialog = { type: 'alert', msg: 'MSG-07', body: MSG07, ok: 'Đã hiểu', refs }; }

    /* ===== Thêm nhanh (SCR-02) ===== */
    function defaults() { const f = pref(S.tab); return { title: '', due: S.tab === 'today' ? TODAY : S.tab === 'upcoming' ? addDays(TODAY, 1) : null, time: null, prio: 0, labels: f.labels.length === 1 ? [f.labels[0]] : [], err: false, isDraft: false }; }
    function openAdd() {
      if (S.draft) { UI.add = { ...S.draft, err: false, isDraft: true }; S.draft = null; log('F1.1.1', 'Mở Thêm nhanh, điền lại bản nháp còn hạn', ['s84', 's38', 's300', 'p200']); }
      else { UI.add = defaults(); log('F1.1.1', 'Mở Thêm nhanh từ ' + TABNAME[S.tab] + (UI.add.due ? ', chip hạn mặc định ' + dueLabel(UI.add.due) : ', không hạn mặc định'), ['f52', 's120', 's121', 's39', 'p123']); }
      UI.focus = 'add'; render();
    }
    function closeAdd() {
      const a = UI.add; if (!a) return;
      if (a.title.trim()) { S.draft = { title: a.title, due: a.due, time: a.time, prio: a.prio, labels: [...a.labels], note: '', saved: stamp() }; log('F1.1.5', 'Đóng Thêm nhanh khi còn chữ → giữ bản nháp (12 giờ)', ['f56', 's126', 's82', 's135', 'p127']); }
      else log('F1.1.5', 'Đóng Thêm nhanh khi ô trống', ['s126', 'f56']);
      UI.add = null; render();
    }
    function setAddTitle(v) {
      const a = UI.add; if (!a) return; a.title = String(v).slice(0, 200);
      const ok = a.title.trim().length > 0;
      if (ok && a.err) a.err = false;
      if (!a._typed && ok) { a._typed = true; log('F1.1.2', 'Gõ tiêu đề → nút Lưu bật', ['f53', 's123', 's33', 's301']); }
      if (!ok) a._typed = false;
      render();
    }
    function makeTask(a) { const t = { id: 't' + (++seq), title: a.title.trim(), note: a.note || '', due: a.due, time: a.time, prio: a.prio, labels: [...a.labels], status: 'OPEN', created: stamp(), updated: stamp(), ord: seq }; S.tasks.push(t); S.everHad = true; return t; }
    function saveAdd(viaKey) {
      const a = UI.add; if (!a) return;
      if (!a.title.trim()) { a.err = true; render(); log('F1.1.2', 'Bấm Xong khi tiêu đề trống → rung nhẹ, MSG-01', ['s142', 's397', 's33']); emit('shake'); return; }
      if (S.storageFull) { alertFull(['s403', 's146']); log('F1.1.4', 'Lưu thất bại do bộ nhớ đầy → MSG-07, giữ nội dung', ['s146', 's403']); render(); return; }
      const t = makeTask(a); UI.flash = t.id;
      const home = homeTab(t), fits = inTab(t, S.tab);
      log('F1.1.4', (viaKey ? 'Phím Xong' : 'Nút Lưu') + ': tạo "' + t.title.slice(0, 30) + '"' + (fits ? ' trong danh sách đang mở' : ' → thuộc ' + TABNAME[home] + ', hiện MSG-03'), fits ? ['f55', 's124', 's125', 's81', 'p125'] : ['f55', 's125', 's132', 's399', 'p129', 'dt10']);
      if (!fits) toast('Đã thêm vào ' + TABNAME[home], ['s399', 's132', 'p129'], home);
      UI.add = defaults(); UI.focus = 'add'; render();
      timers.clear(flashTimer); flashTimer = timers.set(() => { UI.flash = null; }, 1300);
    }
    function addClearDue() { if (!UI.add) return; UI.add.due = null; UI.add.time = null; log('F1.1.3', 'Bỏ chip hạn bằng ✕', ['p123', 's296']); UI.focus = 'add'; render(); }
    function addRemoveLabel(id) { if (!UI.add) return; UI.add.labels = id ? UI.add.labels.filter((x) => x !== id) : []; UI.focus = 'add'; render(); }
    function addClearPrio() { if (!UI.add) return; UI.add.prio = 0; UI.focus = 'add'; render(); }
    function expand() {
      const a = UI.add; if (!a) return; UI.add = null;
      if (a.title.trim()) { const t = makeTask(a); log('F1.1.6', 'Mở rộng khi tiêu đề hợp lệ → tạo việc ngay, sang Chi tiết', ['s136', 's299', 'p141']); openDetail(t.id); }
      else { log('F1.1.6', 'Mở rộng khi tiêu đề trống → sang Chi tiết, việc chưa được tạo', ['s136', 's40', 's307', 's313']); openDetail(null, a); }
    }

    /* ===== Chi tiết (SCR-03) ===== */
    function openDetail(id, fromAdd) {
      if (id) { const t = S.tasks.find((x) => x.id === id); if (!t) return; UI.detail = { id, title: t.title, note: t.note, due: t.due, time: t.time, prio: t.prio, labels: [...t.labels], lastValid: t.title, origTab: S.tab }; }
      else UI.detail = { id: null, title: fromAdd.title, note: '', due: fromAdd.due, time: fromAdd.time, prio: fromAdd.prio, labels: [...fromAdd.labels], lastValid: '', origTab: S.tab };
      UI.page = 'detail'; render();
    }
    function openTask(id) {
      const from = UI.page === 'search' ? 'search' : null; if (from) UI.search.kbd = false;
      UI.swipe = null; openDetail(id); if (!UI.detail) return; UI.detail.from = from;
      if (from) log('F3.3.4', 'Chạm kết quả → mở Chi tiết', ['f148', 'k203']);
      else if (S.tab === 'done') log('F2.2.4', 'Chạm việc đã xong → Chi tiết, sửa được, không đổi trạng thái', ['h152']);
      else log('F1.4.1', 'Chạm việc → mở Chi tiết', ['s176', 's283', 'p149']);
      render();
    }
    function scheduleSave() { if (!UI.detail) return; UI.detail.saving = true; timers.clear(saveTimer); saveTimer = timers.set(commitDetail, 500); render(); }
    function setDetailTitle(v) { if (!UI.detail) return; UI.detail.title = String(v).slice(0, 200); scheduleSave(); }
    function setDetailNote(v) { if (!UI.detail) return; UI.detail.note = String(v).slice(0, 2000); scheduleSave(); }
    function commitDetail() {
      const D = UI.detail; if (!D) return; D.saving = false; timers.clear(saveTimer);
      if (S.storageFull) { alertFull(['s403', 's195']); log('F1.4.2', 'Tự lưu thất bại → MSG-07', ['s195', 's403']); render(); return; }
      const valid = D.title.trim().length > 0;
      if (!D.id) {
        if (!valid) { render(); return; }
        const t = makeTask(D); D.id = t.id; D.lastValid = t.title; log('F1.1.6', 'Lần tự lưu đầu tiên có tiêu đề hợp lệ → việc được tạo', ['s136', 's40', 's33']); render(); return;
      }
      const t = S.tasks.find((x) => x.id === D.id); if (!t) return;
      if (valid) { t.title = D.title.trim(); D.lastValid = t.title; }
      t.note = D.note; t.due = D.due; t.time = D.time; t.prio = D.prio; t.labels = [...D.labels]; t.updated = stamp();
      log('F1.4.2', 'Tự lưu sau 500 ms, cập nhật "Sửa lúc"', ['s40', 's179', 's313', 'p151']);
      render();
    }
    function detailBack() {
      const D = UI.detail; if (!D) return; if (D.saving) commitDetail();
      if (!D.id) {
        if (!D.title.trim()) { S.draft = { title: '', due: D.due, time: D.time, prio: D.prio, labels: [...D.labels], note: D.note, saved: stamp() }; log('F1.1.6', 'Rời Chi tiết khi tiêu đề vẫn trống → không tạo việc, giữ thành bản nháp', ['s41', 's136']); }
        UI.page = D.from || null; UI.detail = null; UI.menu = null; render(); return;
      }
      const t = S.tasks.find((x) => x.id === D.id);
      if (!D.title.trim()) { t.title = D.lastValid; toast('Tên công việc không được để trống, đã giữ tên cũ', ['s398', 's41', 's187', 'p153']); log('F1.4.3', 'Rời màn khi tiêu đề trống → khôi phục tên cũ, MSG-02', ['s41', 's187', 's398', 'p153']); }
      UI.page = D.from || null; UI.detail = null; UI.menu = null;
      if (D.from === 'search') { log('F3.3.4', 'Quay lại Tìm kiếm, giữ nguyên từ khoá; kết quả cập nhật tại chỗ', ['k203', 'k212']); render(); return; }
      if (t.status === 'OPEN' && S.tab !== 'done' && !inTab(t, S.tab)) { const h = homeTab(t); toast('Đã thêm vào ' + TABNAME[h], ['s399', 's188', 'p155'], h); log('F1.4.4', 'Việc rời ' + TABNAME[S.tab] + ' sau khi đổi hạn → MSG-03 (câu "Đã thêm vào" — xem Đối chiếu)', ['s188', 's399', 'p155']); }
      else log('F1.4.1', 'Quay lại danh sách, việc ở vị trí mới theo sắp xếp', ['s181']);
      render();
    }
    function detailMenu() { UI.menu = { kind: 'detail' }; render(); }
    function detailDelete() { const D = UI.detail; if (!D || !D.id) return; const did = D.id; UI.menu = null; UI.page = D.from || null; UI.detail = null; timers.clear(saveTimer); deleteTask(did, 'detail'); render(); }
    function detailComplete() {
      const D = UI.detail; if (!D) return; const t = S.tasks.find((x) => x.id === D.id); if (!t) return;
      if (t.status === 'DONE') { reopenRaw(t); t.updated = stamp(); log('F2.1.6', 'Bỏ tích ở Chi tiết → mở lại, ở lại màn (không toast — xem Đối chiếu)', ['h196', 'h34', 'x_detailtick']); }
      else { t.status = 'DONE'; t.doneDay = TODAY; t.doneTime = clock(); t.late = isLate(t); t.updated = stamp(); emit('vibrate');
        log('F2.1.6', 'Tích ở Chi tiết → ở lại màn, "Đã hoàn thành lúc ' + t.doneTime + '", không snackbar', ['h108', 'q124', 'q126', 'x_donetime']); }
      render();
    }

    /* ===== Xoá + Hoàn tác (TN01) ===== */
    function deleteTask(id, from) {
      const t = S.tasks.find((x) => x.id === id); if (!t) return; const prev = t.status; t.status = 'DELETING';
      const title = t.title.length > 30 ? t.title.slice(0, 30) + '…' : t.title;
      snack('Đã xoá "' + title + '"', ['s404', 's226', 's355', 's42'], () => { t.status = prev; log('F1.2.3', 'Hoàn tác trong 5 giây → việc về đúng vị trí cũ', ['s233', 'f68', 'p169']); }, () => { t.status = 'GONE'; log(null, 'Hết thời gian hoàn tác → xoá vĩnh viễn', ['s42', 's71']); });
      log(from === 'detail' ? 'F1.2.4' : 'F1.2.2', from === 'detail' ? 'Xoá từ menu ⋯ → đóng Chi tiết rồi mới hiện snackbar MSG-08' : 'Bấm Xoá → ẩn việc, snackbar MSG-08 · Hoàn tác', from === 'detail' ? ['f70', 's234', 's404'] : ['f67', 's226', 's404', 'dx10', 'p167']);
    }
    function swipeDelete(id) {
      deleteTask(id, 'list'); const t = S.tasks.find((x) => x.id === id);
      if (t && t.doneDay) log('F2.2.5', 'Vuốt trái việc đã xong → Xoá như TN01, MSG-08', ['h135', 'q158', 's404']);
      UI.swipe = null; render();
    }
    function revealSwipe(id) {
      UI.swipe = id; render();
      if (String(id).startsWith('a')) log('F1.5.5', 'Vuốt trái bản nháp → lộ nút Xoá', ['s350']);
      else log('F1.2.1', 'Vuốt trái → lộ nút Xoá đỏ', ['f66', 's224', 'dx9']);
    }
    function closeSwipe() { if (UI.swipe) { UI.swipe = null; render(); } }
    function swipeRightShort() { log('F2.1.1', 'Vuốt phải chưa tới 40% → trả dòng về vị trí, không đổi gì', ['h31', 'h209']); }
    function undo() { const s = UI.snack; if (!s) return; timers.clear(snackTimer); UI.snack = null; s.undo && s.undo(); render(); }
    function toastView() { if (!UI.toast) return; S.tab = UI.toast.view; UI.toast = null; UI.add = null; render(); log(null, 'Bấm "Xem" → mở danh sách chứa việc', ['s132', 'p129']); }

    /* ===== TN02: hoàn thành, mở lại, xoá tất cả ===== */
    function reopenRaw(t) { t.status = 'OPEN'; t.doneDay = null; t.doneTime = null; t.late = false; }
    const shortTitle = (t) => (t.length > 30 ? t.slice(0, 30) + '…' : t);
    function complete(id, src) {
      const t = S.tasks.find((x) => x.id === id); if (!t || t.status !== 'OPEN') return;
      if (CT[id]) { timers.clear(CT[id]); delete CT[id]; render(); log('F2.1.2', 'Chạm lại trong 1 giây → huỷ, không lưu, không hiện snackbar', ['f100', 'h106', 'h32', 'q116']); return; }
      CT[id] = timers.set(() => finishComplete(id, src), 1000);
      emit('vibrate');
      render();
      log('F2.1.1', (src === 'swipe' ? 'Vuốt phải quá 40%' : 'Chạm ô tròn') + ' "' + shortTitle(t.title) + '" → ô đầy, gạch ngang, rung nhẹ; còn ở chỗ cũ 1 giây', src === 'swipe' ? ['f99', 'h31', 'h209', 'h96', 'q114'] : ['f99', 'h32', 'h57', 'h96', 'h206', 'q114']);
    }
    function holdCompleting(id, ms) { if (!CT[id]) return; timers.clear(CT[id]); CT[id] = timers.set(() => finishComplete(id, 'circle'), ms); }
    function finishComplete(id, src) {
      delete CT[id]; const t = S.tasks.find((x) => x.id === id); if (!t || t.status !== 'OPEN') { render(); return; }
      if (S.storageFull) { alertFull(['s403', 'h116']); log('F2.1.3', 'Lưu thất bại → hoàn nguyên về CHUA_XONG, MSG-07', ['h116', 's403']); render(); return; }
      if (UI.snack && UI.snack.kind === 'complete') log('F2.1.3', 'Hoàn thành việc khác khi snackbar còn → việc trước chốt DA_XONG, snackbar mới', ['h110', 'h37']);
      const home = homeTab(t);
      t.status = 'DONE'; t.doneDay = TODAY; t.doneTime = clock(); t.late = isLate(t); t.updated = stamp();
      snack('Đã hoàn thành "' + shortTitle(t.title) + '"', ['h253', 'h33', 'h99', 'h58', 's355'],
        () => { reopenRaw(t); log('F2.1.4', 'Bấm Hoàn tác trong 5 giây → về CHUA_XONG, đúng vị trí cũ', ['h107', 'h34']); },
        () => { log(null, 'Hết 5 giây → giữ DA_XONG, cập nhật badge', ['h100', 'h59', 'k40']);
          if (S.tab === home && !tabTasks(home).length && home === 'today') log('F2.1.5', 'Việc cuối của Hôm nay → màn trống MSG-16', ['f102', 'h109', 'k296']); },
        { kind: 'complete', home });
      log('F2.1.3', 'Sau 1 giây: lưu DA_XONG, ghi completed_at ' + t.doneTime + (t.late ? ', xong trễ (completed_at > hạn)' : '') + '; rời danh sách, snackbar MSG-10', ['f101', 'h98', 'h99', 'h33', 'h253', 'q118'].concat(t.late ? ['h219'] : []));
      render();
    }
    function reopen(id) {
      const t = S.tasks.find((x) => x.id === id); if (!t || t.status !== 'DONE') return;
      const wasLate = t.late; reopenRaw(t); t.updated = stamp(); const home = homeTab(t), over = overdue(t);
      toast('Đã chuyển về ' + TABNAME[home], ['h254', 'h145', 'dd10']);
      log('F2.2.' + (over ? '3' : '2'), 'Bỏ tích "' + shortTitle(t.title) + '" → CHUA_XONG, MSG-11 "Đã chuyển về ' + TABNAME[home] + '"' + (over ? ' · hạn đã qua nên vào nhóm Quá hạn' : '') + (wasLate ? ' · xoá cờ Xong trễ' : ''), over ? ['h153', 'h34', 'h254', 'q146'] : ['f111', 'h144', 'h145', 'h254', 'h34', 'dd10', 'q144']);
      render();
    }
    function doneMenu() { UI.menu = { kind: 'done' }; render(); }
    function clearDone() {
      const L = doneTasks(), n = L.length; UI.menu = null; if (!n) { render(); return; }
      UI.dialog = { type: 'destructive', msg: 'MSG-12', title: 'Xoá ' + n + ' việc đã hoàn thành?', body: 'Bạn có 5 giây để hoàn tác.', cancel: 'Huỷ', ok: 'Xoá', refs: ['h255', 'h179', 'h36', 'dc10', 'f119'],
        onok: () => { L.forEach((t) => { t.status = 'CLEARING'; });
          snack('Đã xoá ' + n + ' việc', ['h256', 'h181', 'h36', 'dc11'], () => { L.forEach((t) => { t.status = 'DONE'; }); log('F2.3.3', 'Bấm Hoàn tác → hiện lại toàn bộ việc đã xong', ['h187']); }, () => { L.forEach((t) => { t.status = 'GONE'; }); log(null, 'Hết 5 giây → xoá vĩnh viễn, màn trống MSG-14', ['h181', 'h257']); });
          log('F2.3.2', 'Xác nhận → ẩn ' + n + ' việc, snackbar MSG-13 · Hoàn tác 5 giây', ['f120', 'h181', 'h256', 'dc11']); } };
      log('F2.3.1', 'Menu ⋯ → "Xoá tất cả việc đã xong" → popup MSG-12 với ' + n + ' việc', ['f119', 'h178', 'h179', 'h255', 'dc9', 'dc10']);
      render();
    }

    /* ===== Tab, nhóm Quá hạn, màn trống ===== */
    function setTab(k) {
      S.tab = k; UI.menu = null; UI.swipe = null; render();
      if (k === 'done') log('F2.2.1', 'Mở tab Đã xong → nhóm theo ngày hoàn thành + số việc', ['f110', 'h143', 'h35', 'h218', 'dd9']);
      else { const f = pref(k); log(hasFilter(f) ? 'F3.1.6' : 'UC-08.2', 'Mở tab ' + TABNAME[k] + (hasFilter(f) ? ' → bộ lọc đã nhớ của tab hiện ngay thành hàng chip' : ''), hasFilter(f) ? ['k116', 'k37', 'r145'] : (k === 'upcoming' ? ['k107', 'k33', 'r127'] : k === 'all' ? ['k107', 'k34', 'r129'] : ['k104', 'k31'])); }
    }
    function toggleCollapse() {
      const n = tabTasks(S.tab).filter((t) => matchF(t, pref(S.tab))).filter(overdue).length; const open = overOpen(S.tab, n); S.collapse[S.tab] = open; render();
      log('UC-08.3', (open ? 'Thu gọn' : 'Mở rộng') + ' nhóm Quá hạn (' + n + ' việc), nhớ lựa chọn cho ' + TABNAME[S.tab], ['k32', 'k232']);
    }
    function emptyAdd() { openAdd(); log(null, 'Bấm nút ở màn trống → mở Thêm nhanh', ['k113', 'r119']); }

    /* ===== TN03: lọc, sắp xếp, tìm kiếm, tải ===== */
    function openFilter(sortFocus) {
      const f = pref(S.tab); UI.fpick = { labels: [...f.labels], prios: [...f.prios], sort: f.sort }; UI.sheet = 'filter'; UI.focus = sortFocus ? 'sort' : null; render();
      if (sortFocus) log('F3.2.1', 'Chạm nút "' + SORTNAME[f.sort] + '" → mở Bộ lọc & sắp xếp ở phần Sắp xếp', ['f137', 'ds9', 'k244', 'x_sortbtn']);
      else log('F3.1.1', 'Bấm Lọc ở ' + TABNAME[S.tab] + ' → mở Bộ lọc & sắp xếp với giá trị đang áp dụng', ['f130', 'k152', 'k153']);
    }
    function fToggleLabel(id) { const f = UI.fpick; if (!f) return; f.labels = f.labels.includes(id) ? f.labels.filter((x) => x !== id) : [...f.labels, id]; render(); log('F3.1.2', 'Chọn nhãn → "Xem ' + countFor(S.tab, f) + ' việc" cập nhật ngay (nhãn với nhau là HOẶC)', ['f131', 'k155', 'k37']); }
    function fTogglePrio(p) { const f = UI.fpick; if (!f) return; f.prios = f.prios.includes(p) ? f.prios.filter((x) => x !== p) : [...f.prios, p]; render(); log('F3.1.2', 'Chọn ưu tiên → "Xem ' + countFor(S.tab, f) + ' việc" (VÀ với nhãn)', ['f131', 'k155', 'k37']); }
    function fSort(k) { if (!UI.fpick) return; UI.fpick.sort = k; render(); }
    function fReset() { UI.fpick = { labels: [], prios: [], sort: 'due' }; render(); log('F3.1.2', 'Đặt lại → bỏ chọn nhãn, ưu tiên; sắp xếp về Theo hạn', ['k245']); }
    function applyFilter() {
      const f = UI.fpick; if (!f) return; const old = pref(S.tab), n = countFor(S.tab, f);
      S.pref[S.tab] = { labels: [...f.labels], prios: [...f.prios], sort: f.sort }; UI.sheet = null; UI.fpick = null;
      const parts = []; if (f.labels.length) parts.push(f.labels.length + ' nhãn'); if (f.prios.length) parts.push(f.prios.length + ' mức ưu tiên');
      if (hasFilter(f)) log(n ? 'F3.1.3' : 'F3.1.4', '"Xem ' + n + ' việc" → ' + parts.join(' + ') + ' trên ' + TABNAME[S.tab] + (n ? ', hiện hàng chip' : ' → MSG-19 + Xoá lọc'), n ? ['f132', 'k157', 'k231', 'k67', 'dl9', 'dl10'] : ['f133', 'k165', 'k68', 'k299']);
      else log('F3.1.3', '"Xem ' + n + ' việc" → không lọc', ['k157', 'dl12']);
      if (f.sort !== old.sort) log('F3.2.2', 'Sắp xếp ' + SORTNAME[f.sort] + (f.sort === 'due' ? ' (mặc định, nhóm theo ngày)' : ' → bỏ nhóm theo ngày, giữ nhóm Quá hạn'), f.sort === 'due' ? ['k35', 'ds9'] : ['k36', 'ds14', 'r153', 'x_sortgroup']);
      render();
    }
    /* kind 'l' | 'p'; v bỏ trống = bỏ cả loại (Filter Bar của DS gộp một chip cho mỗi loại) */
    function chipRemove(kind, v) {
      const f = pref(S.tab);
      if (kind === 'l') f.labels = v == null ? [] : f.labels.filter((x) => x !== v); else f.prios = v == null ? [] : f.prios.filter((x) => x !== v);
      render(); log('F3.1.5', 'Bấm ✕ trên chip → bỏ giá trị đó, lọc lại ngay', ['k163']);
    }
    function clearFilter() { const f = pref(S.tab); f.labels = []; f.prios = []; render(); log('F3.1.5', 'Xoá lọc → bỏ mọi bộ lọc, cách sắp xếp giữ nguyên', ['k164', 'f133']); }
    function openSearch() { UI.search = { q: '', applied: '', status: 'all', labels: [], prios: [], kbd: true }; UI.page = 'search'; UI.focus = 'search'; render();
      log('F3.3.1', 'Bấm Tìm → màn Tìm kiếm, bàn phím bật, gợi ý ban đầu', ['f145', 'k198', 'k199', 'k253']); }
    function runSearch() {
      const s = UI.search; if (!s) return; s.applied = s.q; render();
      const R = searchHits();
      if (!R) log('F3.3.1', 'Xoá hết từ khoá → về CHUA_NHAP', ['k211', 'k72']);
      else if (!R.open.length && !R.done.length) log('F3.3.5', 'Không có kết quả → MSG-20 nhắc lại từ khoá', ['f149', 'k209', 'k300']);
      else log('F3.3.2', 'Sau 300 ms: ' + R.open.length + ' chưa xong, ' + R.done.length + ' đã xong; tô đậm phần khớp (bỏ dấu, không phân biệt hoa thường)', ['f146', 'k38', 'k201', 'k39', 'dk9', 'dk10']);
    }
    function setSearchQ(v) { const s = UI.search; if (!s) return; s.q = String(v); s.kbd = true; timers.clear(searchTimer); searchTimer = timers.set(runSearch, 300); render(); }
    function searchNow() { const s = UI.search; if (!s) return; s.kbd = false; timers.clear(searchTimer); runSearch(); }
    function searchClear() { const s = UI.search; if (!s) return; s.q = ''; timers.clear(searchTimer); UI.focus = 'search'; runSearch(); }
    function searchCancel() { UI.page = null; UI.search = null; UI.menu = null; timers.clear(searchTimer); render(); log(null, 'Huỷ → đóng Tìm kiếm, bộ lọc tìm kiếm không được nhớ', ['k252', 'k39']); }
    function searchMenu(k) { if (!UI.search) return; UI.menu = { kind: k }; UI.search.kbd = false; render(); }
    function sStatus(k) { UI.search.status = k; UI.menu = null; render(); log('F3.3.3', 'Lọc kèm Trạng thái: ' + ST[k], ['f147', 'k254', 'k39']); }
    function sLabel(id) { const s2 = UI.search; s2.labels = s2.labels.includes(id) ? s2.labels.filter((x) => x !== id) : [...s2.labels, id]; render(); log('F3.3.3', 'Lọc kèm Nhãn', ['f147', 'k254', 'k39']); }
    function sPrio(p) { const s2 = UI.search; s2.prios = s2.prios.includes(p) ? s2.prios.filter((x) => x !== p) : [...s2.prios, p]; render(); log('F3.3.3', 'Lọc kèm Ưu tiên', ['f147', 'k254', 'k39']); }
    function sClearF() { Object.assign(UI.search, { status: 'all', labels: [], prios: [] }); render(); log('F3.3.3', 'Xoá lọc kèm', ['k254']); }
    function loadList(err) {
      UI.loading = true; UI.loadErr = false; render(); log('UC-08.4', 'Đọc dữ liệu > 300 ms → skeleton 3 dòng', ['k63']);
      timers.clear(loadTimer);
      loadTimer = timers.set(() => { UI.loading = false; if (err) { UI.loadErr = true; log(null, 'Đọc dữ liệu thất bại → màn lỗi + Thử lại', ['k122', 'x_loaderr']); } else log('UC-08.1', 'Đọc xong → Hôm nay: nhóm Quá hạn, nhóm Hôm nay, badge', ['k104', 'k105', 'k40']); render(); }, 1200);
    }

    /* ===== Chọn hạn (SCR-04), ưu tiên, chọn nhãn (SCR-05) ===== */
    const srcOf = (ctx) => (ctx === 'add' ? UI.add : UI.detail);
    function afterPick(ctx) { if (ctx === 'detail') scheduleSave(); else { UI.focus = 'add'; render(); } }
    function openDue(ctx) {
      const src = srcOf(ctx); if (!src) return; const base = d(src.due || TODAY);
      UI.picker = { ctx, due: src.due, time: src.time, had: !!src.due, month: { y: base.getFullYear(), m: base.getMonth() } }; UI.sheet = 'due';
      log('F1.1.3', 'Mở Chọn hạn từ ' + (ctx === 'add' ? 'Thêm nhanh' : 'Chi tiết'), ['s133', 's296', 's310', 'f54']); render();
    }
    function duePick(s) { UI.picker.due = s; render(); if (diff(s, TODAY) < 0) log('F1.1.3', 'Chọn ngày đã qua → ghi chú "Việc sẽ hiện là quá hạn"', ['s321', 'p202', 's35']); }
    function dueMonth(dir) { const m = UI.picker.month; const x = new Date(m.y, m.m + dir, 1); UI.picker.month = { y: x.getFullYear(), m: x.getMonth() }; render(); }
    function dueToggleTime() { UI.picker.time = UI.picker.time === null || UI.picker.time === undefined ? '09:00' : null; render(); }
    function dueSetTime(v) { if (UI.picker && UI.picker.time !== null) { UI.picker.time = v || '09:00'; render(); } }
    function dueClear() { const ctx = UI.picker.ctx, src = srcOf(ctx); src.due = null; src.time = null; UI.sheet = null; UI.picker = null; afterPick(ctx); log('F1.1.3', 'Bỏ hạn', ['s323']); }
    function dueOk() {
      const p = UI.picker; if (!p || !p.due) return; const ctx = p.ctx, src = srcOf(ctx); src.due = p.due; src.time = p.time; UI.sheet = null; UI.picker = null;
      log('F1.1.3', 'Chọn hạn ' + dueLabel(src.due, src.time) + ' → quay về ' + (ctx === 'add' ? 'ô nhập, bàn phím bật lại' : 'Chi tiết'), ['s324', 's133', 'p135']); afterPick(ctx);
    }
    function openPrio(ctx) { const src = srcOf(ctx); if (!src) return; UI.menu = { kind: 'prio', ctx, cur: src.prio }; log('F1.1.3', 'Mở menu Ưu tiên 4 mức (không phải màn riêng)', ['s297', 's36', 'f54']); render(); }
    function prioPick(p) { const ctx = UI.menu.ctx; UI.menu = null; srcOf(ctx).prio = p; afterPick(ctx); log('F1.1.3', 'Chọn ưu tiên ' + PR[p], ['s297', 's36']); }
    function openLabels(ctx) { const src = srcOf(ctx); if (!src) return; UI.picker = { ctx, sel: [...src.labels], q: '' }; UI.sheet = 'labels'; UI.focus = 'labQ'; log('F1.3.1', 'Mở Chọn nhãn từ ' + (ctx === 'add' ? 'Thêm nhanh' : 'Chi tiết'), ['s326', 's298', 's312']); render(); }
    function labelQuery(q) { if (!UI.picker) return; UI.picker.q = String(q).slice(0, 20); render(); }
    function labelToggle(id) { const s = UI.picker.sel; if (!s.includes(id) && s.length >= 3) return; UI.picker.sel = s.includes(id) ? s.filter((x) => x !== id) : [...s, id]; if (UI.picker.sel.length >= 3) log('F1.3.1', 'Đủ 3 nhãn → các nhãn khác disabled, MSG-04', ['s144', 's400', 's331']); render(); }
    function labelCreate() {
      const c0 = labelChoices(); if (!c0 || !c0.canCreate || c0.full) return;
      const name = UI.picker.q.trim(); const used = S.labels.map((l) => l.color); let c = [...Array(12).keys()].find((i) => !used.includes(i)); if (c === undefined) c = S.labels.length % 12;
      const l = { id: 'l' + (++seq), name, color: c }; S.labels.push(l); UI.picker.sel.push(l.id); UI.picker.q = '';
      log('F1.3.2', 'Tạo nhãn "' + name + '", tự nhận màu ' + (c + 1) + ', chọn sẵn', ['f79', 's134', 's37', 'dn10', 'x_palette']); render();
    }
    function labelOk() { const ctx = UI.picker.ctx, src = srcOf(ctx); src.labels = [...UI.picker.sel]; UI.sheet = null; UI.picker = null; log('F1.3.3', 'Bấm Xong → chip nhãn trên ' + (ctx === 'add' ? 'ô nhập' : 'Chi tiết'), ['f80', 's332']); afterPick(ctx); }
    function closeMenu() { UI.menu = null; if (UI.add && !UI.page) UI.focus = 'add'; render(); }
    function closeSheet() { if (UI.sheet === 'filter') log(null, 'Đóng Bộ lọc & sắp xếp → giữ bộ lọc cũ', ['k157']); UI.sheet = null; UI.picker = null; UI.fpick = null; if (UI.add && !UI.page) UI.focus = 'add'; render(); }
    function archiveDraft(dr) { S.archive.unshift({ id: 'a' + (++seq), ...dr }); if (S.archive.length > 20) S.archive.pop(); }

    /* ===== Cài đặt, Quản lý nhãn (SCR-06), Bản nháp (SCR-10) ===== */
    function settings() { UI.page = 'settings'; render(); log('F1.5.1', 'Mở Cài đặt (màn chưa có mã SCR)', ['x_settings', 's286', 's287']); }
    function pageBack() { UI.page = UI.page === 'settings' ? null : 'settings'; UI.pal = null; UI.lerr = null; UI.editLabel = null; UI.swipe = null; render(); }
    function labelMgr() { UI.page = 'labelmgr'; render(); log('F1.5.1', 'Cài đặt → Nhãn: danh sách nhãn kèm số việc', ['s263', 's264', 's338', 'p177']); }
    function drafts() { UI.page = 'drafts'; render(); log('F1.5.4', 'Cài đặt → Bản nháp', ['s287', 's344']); }
    const labelCount = (id) => S.tasks.filter((t) => t.status !== 'GONE' && t.labels.includes(id)).length;
    function palToggle(id) { UI.pal = UI.pal === id ? null : id; render(); }
    function palPick(id, c) { const l = lab(id); if (!l) return; l.color = c; UI.pal = null; render(); log('F1.5.2', 'Đổi màu nhãn "' + l.name + '"', ['s342', 's37', 'x_palette']); }
    function labelEdit(id) { UI.editLabel = id; UI.lerr = null; UI.focus = 'labelEdit'; render(); }
    function labelRename(id, value) {
      const l = lab(id); UI.editLabel = null; if (!l) { render(); return; } const v = String(value).trim().slice(0, 20);
      if (!v) { log('F1.5.1', 'Tên nhãn rỗng → khôi phục tên cũ', ['s275']); }
      else if (v.toLowerCase() !== l.name.toLowerCase() && S.labels.some((x) => x.id !== l.id && x.name.toLowerCase() === v.toLowerCase())) { UI.lerr = l.id; log('F1.5.1', 'Tên trùng → MSG-09, không lưu', ['s274', 's405', 'p179']); }
      else if (v !== l.name) { l.name = v; UI.lerr = null; log('F1.5.1', 'Đổi tên nhãn thành "' + v + '"', ['s339', 's37']); }
      render();
    }
    function labelDelete(id) {
      const l = lab(id); if (!l) return; const n = labelCount(id);
      UI.dialog = { type: 'destructive', msg: 'MSG-06', title: 'Xoá nhãn "' + l.name + '"?', body: 'Nhãn sẽ được gỡ khỏi ' + n + ' việc, các việc vẫn được giữ.', cancel: 'Huỷ', ok: 'Xoá nhãn', refs: ['s402', 's43', 'p181'],
        onok: () => { S.tasks.forEach((t) => { t.labels = t.labels.filter((x) => x !== id); }); S.labels = S.labels.filter((x) => x.id !== id); log('F1.5.3', 'Xoá nhãn "' + l.name + '" → gỡ khỏi ' + n + ' việc, không xoá việc', ['s268', 's43', 'p181']); } };
      log('F1.5.3', 'Bấm xoá nhãn → MSG-06 xác nhận kèm số việc', ['s340', 's402']); render();
    }
    function draftRestore(id) {
      const dr = S.archive.find((x) => x.id === id); if (!dr) return;
      const go = () => { S.archive = S.archive.filter((x) => x !== dr); UI.page = null; UI.add = { title: dr.title, due: dr.due, time: dr.time, prio: dr.prio, labels: [...dr.labels], err: false, isDraft: true }; UI.focus = 'add'; log('F1.5.4', 'Khôi phục bản nháp vào Thêm nhanh, bản nháp rời khỏi lưu trữ', ['s349', 'f89']); render(); };
      if (S.draft) { UI.dialog = { type: 'confirm', msg: 'MSG-21', body: 'Ô nhập đang có bản nháp khác. Thay bằng bản nháp này? Bản nháp hiện tại sẽ được chuyển vào lưu trữ.', cancel: 'Huỷ', ok: 'Thay thế', refs: ['s406', 's349'], onok: () => { archiveDraft(S.draft); S.draft = null; go(); } }; log('F1.5.4', 'Đang có bản nháp khác → MSG-21', ['s406', 's349']); render(); }
      else go();
    }
    function draftDelete(id) {
      const dr = S.archive.find((x) => x.id === id); if (!dr) return; const i = S.archive.indexOf(dr); S.archive.splice(i, 1);
      snack('Đã xoá bản nháp', ['s350', 'x_draftdel'], () => { S.archive.splice(i, 0, dr); }, null); log('F1.5.5', 'Vuốt xoá bản nháp → Hoàn tác 5 giây (chưa có mã MSG)', ['s350', 'x_draftdel']); UI.swipe = null; render();
    }
    function dialogCancel() { UI.dialog = null; render(); }
    function dialogOk() { const gd = UI.dialog; if (!gd) return; UI.dialog = null; gd.onok && gd.onok(); render(); }
    function escape() { if (UI.dialog) { UI.dialog = null; render(); } else if (UI.menu) closeMenu(); else if (UI.sheet) closeSheet(); else if (UI.add) closeAdd(); else if (UI.swipe) closeSwipe(); }

    /* ===== Giả lập (sim của engine) ===== */
    function doneAll(pred) { S.tasks.forEach((t) => { if (t.status === 'OPEN' && pred(t)) { t.status = 'DONE'; t.doneDay = TODAY; t.doneTime = '08:' + String(10 + (+t.id.slice(1) || 0)).padStart(2, '0'); t.late = isLate(t); } }); }
    function addOverdue(n) {
      const names = ['Gọi lại cho bên giao hàng', 'Gửi biên bản họp tuần trước', 'Thanh toán hoá đơn điện', 'Đọc tài liệu onboarding', 'Cập nhật bảng chấm công', 'Trả sách thư viện', 'Hỏi lại lịch phỏng vấn', 'Sao lưu ảnh điện thoại'];
      for (let i = 0; i < n; i++) S.tasks.push({ id: 'o' + (++seq), title: n > 20 ? 'Việc tồn đọng số ' + (i + 1) : names[i % names.length], note: '', due: addDays(TODAY, -1 - (i % 9)), time: null, prio: i % 4, labels: [], status: 'OPEN', created: '20/11 09:00', updated: '20/11 09:00', ord: seq });
    }
    function reset() {
      finalizeSnack(); Object.keys(CT).forEach((k) => { timers.clear(CT[k]); delete CT[k]; });
      [toastTimer, saveTimer, searchTimer, loadTimer, flashTimer].forEach((h) => timers.clear(h)); extra.forEach((h) => timers.clear(h)); extra.clear();
      UI = freshUI();
    }
    /* Về dữ liệu mẫu, xoá nhật ký (như goTo + sim('reset') của engine) */
    function resetAll() { reset(); S = seed(); seq = 100; logs.length = 0; render(); }
    function sim(k) {
      if (k === 'full') { S.storageFull = !S.storageFull; log(null, 'Giả lập bộ nhớ đầy: ' + (S.storageFull ? 'bật' : 'tắt'), ['s146', 's195', 's403']); }
      if (k === '12h') { if (S.draft) { archiveDraft(S.draft); S.draft = null; log('F1.1.5', 'Quá 12 giờ → bản nháp chuyển vào Bản nháp lưu trữ, không tự điền nữa', ['s85', 's38']); } else log(null, 'Không có bản nháp đang chờ để chuyển', ['s38']); }
      if (k === 'bg') { if (UI.snack && UI.snack.commit) { timers.clear(snackTimer); UI.snack.commit(); UI.snack = null; log('F1.2.2', 'App xuống nền trong 5 giây → xoá vĩnh viễn ngay', ['s236', 's42']); } else log(null, 'App xuống nền: không có việc nào đang chờ xoá', ['s42']); }
      if (k === 'kill') { const sn = UI.snack; if (sn && sn.kind === 'complete') { timers.clear(snackTimer); UI.snack = null; log('F2.1.3', 'Tắt app khi đang chờ hoàn tác → việc đã lưu DA_XONG từ giây thứ 1, không mất', ['h267', 'h98']); } else log(null, 'Tắt app: không có việc nào đang chờ hoàn tác', ['h267']); }
      if (k === 'open') { reset(); S.tab = 'today'; loadList(false); }
      if (k === 'err') { reset(); S.tab = 'today'; loadList(true); }
      if (k === 'new') { reset(); S.tasks = []; S.everHad = false; S.tab = 'today'; log('UC-08.5', 'Người dùng mới → MSG-15', ['k64', 'k113']); }
      if (k === 'many') { addOverdue(100); log('UC-08.3', 'Thêm 100 việc quá hạn → nhóm thu gọn, badge "99+"', ['k32', 'k40', 'r188']); }
      if (k === 'nolabel') { S.labels = []; S.tasks.forEach((t) => { t.labels = []; }); ['today', 'upcoming', 'all'].forEach((x) => { S.pref[x].labels = []; }); log(null, 'Xoá hết nhãn', ['k167']); }
      if (k === 'reset') { resetAll(); return; }
      render();
    }

    const app = {
      get S() { return S; }, set S(v) { S = v; }, get UI() { return UI; }, set UI(v) { UI = v; },
      CT, logs, on, off, emit, log, later, render, nowMs: now,
      /* đọc */
      clock, stamp, nowMin, overdue, isLate, inTab, homeTab, pref, hasFilter, matchF, tabTasks, countFor, todayCount, overOpen, groups, doneGroups,
      lab, sortedLabels, searchHits, listState, labelChoices, dueShortcuts, labelCount, openTasks, doneTasks,
      /* thao tác */
      openAdd, closeAdd, setAddTitle, saveAdd, addClearDue, addRemoveLabel, addClearPrio, expand,
      openDetail, openTask, setDetailTitle, setDetailNote, scheduleSave, commitDetail, detailBack, detailMenu, detailDelete, detailComplete,
      deleteTask, swipeDelete, revealSwipe, closeSwipe, swipeRightShort, undo, toastView,
      complete, holdCompleting, finishComplete, reopen, reopenRaw, doneMenu, clearDone,
      setTab, toggleCollapse, emptyAdd, retry: () => loadList(false), loadList,
      openFilter, fToggleLabel, fTogglePrio, fSort, fReset, applyFilter, chipRemove, clearFilter,
      openSearch, runSearch, setSearchQ, searchNow, searchClear, searchCancel, searchMenu, sStatus, sLabel, sPrio, sClearF,
      openDue, duePick, dueMonth, dueToggleTime, dueSetTime, dueClear, dueOk, openPrio, prioPick,
      openLabels, labelQuery, labelToggle, labelCreate, labelOk, closeMenu, closeSheet, archiveDraft,
      settings, pageBack, labelMgr, drafts, palToggle, palPick, labelEdit, labelRename, labelDelete, draftRestore, draftDelete,
      dialogCancel, dialogOk, escape,
      doneAll, addOverdue, reset, resetAll, sim
    };
    return app;
  }

  DF.AppCore = { create, seed, TODAY, NOW_MIN, DOW, DOWS, TABNAME, SORTNAME, PR, ST, d, iso, addDays, diff, dueLabel, tmin, norm, nchar, hits, matchText };
})(typeof window !== 'undefined' ? window : globalThis);
