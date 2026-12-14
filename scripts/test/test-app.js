/* Test app (handoff/app): nạp design system + luồng + app vào vm với window/document giả; chạy mọi preset, thao tác, hẹn giờ. Chạy: node scripts/test/test-app.js */
const vm = require('vm'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..');
const lsJs = (d) => fs.readdirSync(path.join(ROOT, d)).filter((n) => n.endsWith('.js')).sort().map((n) => d + '/' + n);
const TPL = lsJs('design-system/snowflake/templates');
const SCR = ['handoff/screens/phu-tro.js', 'handoff/screens/lop-phu.js', ...lsJs('handoff/screens').filter((f) => !/\/(phu-tro|lop-phu)\.js$/.test(f))];
const files = ['design-system/base/icons.js', 'design-system/base/base.js', 'design-system/snowflake/components/snowflake.js', ...TPL, 'handoff/flows/luong.js',
  'handoff/app/state.js', ...SCR, 'handoff/app/view.js', 'handoff/app/presets.js', 'handoff/app/events.js'];

/* Phần tử giả tối thiểu cho mount() */
function fakeEl() {
  const L = {};
  return { _html: '', classList: { s: new Set(), add(c) { this.s.add(c); }, contains(c) { return this.s.has(c); } },
    set innerHTML(v) { this._html = v; }, get innerHTML() { return this._html; },
    addEventListener(ev, fn) { (L[ev] = L[ev] || []).push(fn); }, removeEventListener() {},
    querySelector() { return null; }, querySelectorAll() { return []; }, contains() { return false; },
    ownerDocument: { activeElement: null }, _L: L };
}
const intervals = [];
const win = { console, Promise, setTimeout, clearTimeout, setInterval: (f, ms) => { intervals.push(f); return intervals.length; }, clearInterval() {}, navigator: {} };
win.window = win; win.globalThis = win;
win.document = { getElementById: () => null, querySelectorAll: () => [], createElement: () => fakeEl() };
const ctx = vm.createContext(win);
for (const f of files) vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx, { filename: f });
const DF = win.DF;

/* Đồng hồ + hẹn giờ giả để chạy timer chắc chắn */
let T = 0, q = [], hid = 0;
const timers = { set(fn, ms) { const h = ++hid; q.push({ h, at: T + ms, fn }); return h; }, clear(h) { q = q.filter((x) => x.h !== h); } };
function advance(ms) { const end = T + ms; for (;;) { q.sort((a, b) => a.at - b.at); const x = q[0]; if (!x || x.at > end) break; q.shift(); T = x.at; x.fn(); } T = end; }
const mk = () => DF.AppCore.create({ timers, now: () => 1e12 + T });

let pass = 0, fail = 0;
const ok = (cond, msg) => { if (cond) pass++; else { fail++; console.log('  FAIL:', msg); } };
const strip = (h) => h.replace(/<[^>]+>/g, ' ').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ');

/* 1. Mọi preset */
console.log('== Preset ==');
const app = mk(); const logs = []; app.on('log', (e) => logs.push(e));
const byScr = {};
for (const p of DF.AppPresets.list) {
  let html = '', err = null;
  try { DF.AppPresets.apply(app, p.key); html = DF.AppView.render(app); } catch (e) { err = e; }
  const scr = err ? '-' : DF.AppView.screenCode(app);
  ok(!err, p.key + ' ném lỗi: ' + (err && err.stack));
  ok(html.length > 500 && /^<div class="tpl-(tab|full)-screen"/.test(html), p.key + ' HTML rỗng hoặc không bọc trong template màn');
  byScr[p.scr] = (byScr[p.scr] || 0) + 1;
  console.log((err ? 'LỖI ' : 'ok   ') + p.key.padEnd(34) + ' → ' + scr + ' · ' + html.length + ' ký tự');
  advance(6000); /* chạy hết hẹn giờ (snackbar, hoàn thành, tải) rồi vẽ lại */
  try { ok(DF.AppView.render(app).length > 500, p.key + ' vẽ lại sau hẹn giờ'); } catch (e) { ok(false, p.key + ' sau hẹn giờ: ' + e.message); }
}
console.log('Số preset:', DF.AppPresets.list.length, JSON.stringify(byScr));
console.log('Map cũ → mới:', Object.keys(DF.AppPresets.OLD_MAP).length, 'khoá');

/* 2. Thao tác qua state */
console.log('== Thao tác ==');
const a = mk(); const L2 = []; a.on('log', (e) => L2.push(e)); DF.AppPresets.apply(a, 'SCR-01 / CO_DU_LIEU');
const nOpen = a.openTasks().length;
a.openAdd(); a.setAddTitle('Mua sữa'); a.saveAdd(false);
ok(a.openTasks().length === nOpen + 1 && a.S.tasks.some((t) => t.title === 'Mua sữa' && t.due === '2026-11-28'), 'thêm việc vào Hôm nay');
ok(a.UI.add && a.UI.add.title === '', 'ô nhập trống để ghi tiếp');
a.setAddTitle('Việc ngày mai'); a.UI.add.due = '2026-11-29'; a.saveAdd(false);
ok(a.UI.toast && a.UI.toast.text === 'Đã thêm vào Sắp tới', 'MSG-03: ' + (a.UI.toast && a.UI.toast.text));
a.setAddTitle(''); a.saveAdd(false); ok(a.UI.add.err && /Vui lòng nhập tên công việc/.test(DF.AppView.render(a)), 'MSG-01');
a.closeAdd();
a.complete('t3', 'circle'); ok(!!a.CT.t3 && DF.AppView.render(a).includes('data-completion="checked"'), 'DANG_HOAN_THANH');
advance(1000); const t3 = a.S.tasks.find((t) => t.id === 't3');
ok(t3.status === 'DONE' && a.UI.snack && a.UI.snack.text.startsWith('Đã hoàn thành "'), 'hoàn thành sau 1 giây + MSG-10');
a.undo(); ok(t3.status === 'OPEN', 'Hoàn tác hoàn thành');
a.complete('t3', 'circle'); a.complete('t3', 'circle'); ok(!a.CT.t3 && t3.status === 'OPEN', 'chạm lại trong 1 giây → huỷ');
a.complete('t3', 'circle'); advance(1000); advance(5000); ok(t3.status === 'DONE' && !a.UI.snack, 'hết 5 giây → giữ DA_XONG');
a.setTab('done'); a.reopen('d1'); const d1 = a.S.tasks.find((t) => t.id === 'd1');
ok(d1.status === 'OPEN' && a.UI.toast.text === 'Đã chuyển về Hôm nay', 'mở lại + MSG-11');
a.reopen('d2'); ok(a.overdue(a.S.tasks.find((t) => t.id === 'd2')), 'mở lại việc hạn đã qua → Quá hạn');
a.setTab('today'); a.swipeDelete('t4'); const t4 = a.S.tasks.find((t) => t.id === 't4');
ok(t4.status === 'DELETING' && a.UI.snack.text === 'Đã xoá "Gọi điện đặt lịch khám răng"', 'xoá + MSG-08');
ok(!DF.AppView.render(a).includes('data-id="t4"'), 'việc đã xoá biến khỏi danh sách');
a.undo(); ok(t4.status === 'OPEN' && DF.AppView.render(a).includes('data-id="t4"'), 'Hoàn tác xoá');
a.swipeDelete('t4'); advance(5000); ok(t4.status === 'GONE', 'hết 5 giây → xoá vĩnh viễn');
a.openFilter(false); a.fToggleLabel('l1'); ok(/Xem 2 việc/.test(DF.AppView.render(a)), 'lọc: Xem 2 việc · ' + (DF.AppView.render(a).match(/Xem \d+ việc/) || [])[0]);
a.applyFilter(); ok(a.listState('today') === 'DANG_LOC' && /Nhãn: Công việc/.test(DF.AppView.render(a)), 'DANG_LOC');
a.chipRemove('l'); ok(!a.hasFilter(a.pref('today')), 'bỏ chip lọc');
/* d2 (Khách B) đã mở lại ở trên → lọc Khách A (t3 đã xong) */ a.S.pref.today.labels = ['l4']; ok(a.listState('today') === 'LOC_KHONG_CO' && /Không có việc nào khớp bộ lọc/.test(strip(DF.AppView.render(a))), 'LOC_KHONG_CO MSG-19');
a.clearFilter();
a.openSearch(); a.setSearchQ('bao cao'); ok(a.UI.search.applied === '', 'chưa tìm trước 300 ms'); advance(300);
const R = a.searchHits(); ok(R && R.open.some((t) => t.title.includes('báo cáo')), 'tìm "bao cao" ra "báo cáo"');
const sh = DF.AppView.render(a); ok(sh.includes('<mark>báo cáo</mark>'), 'tô đậm "báo cáo" có dấu');
console.log('  Kết quả "bao cao":', R.open.map((t) => t.title).concat(R.done.map((t) => t.title + ' (đã xong)')).join(' | '));
a.setSearchQ('xin visa'); advance(300); ok(/Không tìm thấy việc nào cho "xin visa"/.test(strip(DF.AppView.render(a))), 'MSG-20');
a.setSearchQ('lms'); advance(300); ok(/app-snippet/.test(DF.AppView.render(a)), 'khớp ghi chú → dòng phụ');
a.searchCancel();
a.openDetail('t2'); a.setDetailTitle(''); ok(/Đang lưu/.test(DF.AppView.render(a)), 'đang tự lưu'); advance(500);
a.detailBack(); ok(a.S.tasks.find((t) => t.id === 't2').title === 'Nộp bài tập lớn môn Kinh tế vi mô' && a.UI.toast.text === 'Tên công việc không được để trống, đã giữ tên cũ', 'MSG-02 giữ tên cũ');
a.setTab('done'); a.clearDone(); ok(a.UI.dialog && a.UI.dialog.title === 'Xoá ' + a.doneTasks().length + ' việc đã hoàn thành?', 'MSG-12');
a.dialogOk(); ok(/Đã xoá \d+ việc/.test(a.UI.snack.text) && /Chưa có việc nào hoàn thành/.test(DF.AppView.render(a)), 'MSG-13 + MSG-14');
a.undo(); ok(a.doneTasks().length > 0, 'Hoàn tác xoá tất cả');
a.settings(); a.labelMgr(); a.labelEdit('l1'); a.labelRename('l1', 'học'); ok(a.UI.lerr === 'l1' && /Nhãn này đã có/.test(DF.AppView.render(a)), 'MSG-09');
a.labelDelete('l5'); ok(/Xoá nhãn &quot;Khách B&quot;\?|Xoá nhãn "Khách B"\?/.test(DF.AppView.render(a)), 'MSG-06'); a.dialogOk(); ok(!a.lab('l5'), 'xoá nhãn');
a.pageBack(); a.drafts(); a.S.draft = { title: 'x', due: null, time: null, prio: 0, labels: [], note: '', saved: '1' }; a.draftRestore('a1'); ok(a.UI.dialog && a.UI.dialog.msg === 'MSG-21', 'MSG-21');
a.dialogOk(); ok(a.UI.add && a.UI.add.isDraft && a.UI.add.title.startsWith('Hỏi anh Minh'), 'khôi phục bản nháp');
a.S.tab = 'today'; a.closeAdd(); a.openAdd(); a.openLabels('add'); a.labelQuery('Gia đình'); ok(/Tạo nhãn “Gia đình”/.test(DF.AppView.render(a)), 'dòng Tạo nhãn');
a.labelCreate(); ok((() => { const l = a.S.labels.find((x) => x.name === 'Gia đình'); return l && a.UI.picker.sel.includes(l.id); })(), 'tạo nhãn, chọn sẵn'); a.labelOk();
a.openDue('add'); a.duePick('2026-11-25'); ok(/Việc sẽ hiện là quá hạn/.test(DF.AppView.render(a)), 'ngày đã qua'); a.dueOk(); ok(a.UI.add.due === '2026-11-25', 'chọn hạn');
ok(L2.length > 20 && L2.every((e) => Array.isArray(e.refs) && 'step' in e && typeof e.text === 'string'), 'hook log có step/text/refs');
console.log('  Ví dụ log:', JSON.stringify(L2[L2.length - 1]));

/* 3. mount nhiều lần qua API, sự kiện qua DF.App.on */
console.log('== DF.App ==');
const glog = []; DF.App.on('log', (e, inst) => glog.push(inst));
const m1 = DF.App.mount(fakeEl(), { preset: 'SCR-07 / CO_VIEC', timers, now: () => 1e12 + T });
const m2 = DF.App.mount(fakeEl(), { preset: 'loc-khong-co', timers, now: () => 1e12 + T });
ok(m1.app !== m2.app && m1.key === 'SCR-07 / CO_VIEC' && m2.key === 'SCR-01 / LOC_KHONG_CO', 'mount 2 máy, preset cũ map sang mới');
ok(m1.el.innerHTML.includes('data-app-screen="SCR-07"') && m2.el.innerHTML.includes('data-app-screen="SCR-01"'), 'mỗi máy vẽ màn riêng');
DF.App.preset('SCR-09 / CO_KET_QUA'); ok(DF.App.current === m2 && m2.screen() === 'SCR-09', 'DF.App.preset vào máy mount gần nhất');
ok(glog.includes(m1) && glog.includes(m2), 'DF.App.on nhận log của cả 2 máy');
ok(DF.App.presets().length === 10, 'presets() nhóm theo 10 SCR: ' + DF.App.presets().map((x) => x.scr + ':' + x.items.length).join(' '));
DF.App.reset(); ok(m2.key === 'SCR-01 / CO_DU_LIEU', 'reset');

/* 3b. Template, màn mỗi file một hàm (đợt 2) */
console.log('== Template · màn ==');
const TPL_OF = { 'tpl-tab-screen': 'TplTabScreen', 'tpl-full-screen': 'TplFullScreen', 'tpl-bottom-sheet': 'TplBottomSheet' };
ok(Object.values(TPL_OF).every((f) => typeof DF[f] === 'function') && !('Screen' in DF), 'có DF.TplTabScreen, DF.TplFullScreen, DF.TplBottomSheet; đã bỏ DF.Screen');
const MAN = DF.AppScreens; ok(Object.keys(MAN).sort().join() === 'CAI_DAT,SCR-01,SCR-02,SCR-03,SCR-04,SCR-05,SCR-06,SCR-07,SCR-08,SCR-09,SCR-10', 'sổ màn có 10 SCR + Cài đặt: ' + Object.keys(MAN));
const tm = mk(); const dungTpl = {};
for (const p of DF.AppPresets.list) {
  DF.AppPresets.apply(tm, p.key); const h = DF.AppView.render(tm), page = DF.AppView.pageOf(tm), sheet = DF.AppView.sheetOf(tm);
  const root = (h.match(/^<div class="(tpl-[a-z-]+)"/) || [])[1];
  ok(root === MAN[page].template, p.key + ': màn nền ' + page + ' phải dùng ' + MAN[page].template + ', thấy ' + root);
  ok(!sheet || (MAN[sheet].template === 'tpl-bottom-sheet' && /data-slot="overlay"><div class="tpl-bottom-sheet">/.test(h)), p.key + ': sheet ' + sheet + ' nằm đầu slot overlay, bọc tpl-bottom-sheet');
  ok(!/class="ds-scrim [^"]/.test(h) && !/app-scrim-/.test(h), p.key + ': Scrim vẽ bằng DF.Scrim (không class app-scrim-*)');
  ok((h.match(/class="tpl-(tab|full)-screen"/g) || []).length === 1, p.key + ': đúng một template màn');
  [page, sheet].filter(Boolean).forEach((k) => { (dungTpl[MAN[k].template] = dungTpl[MAN[k].template] || new Set()).add(k); });
}
console.log('  Màn → template: ' + Object.entries(dungTpl).map(([t, v]) => t + ' ← ' + [...v].sort().join(', ')).join(' · '));
/* Thông báo: không sheet → slot notices của màn; có sheet → slot notices của Bottom Sheet */
DF.AppPresets.apply(tm, 'SCR-01 / DA_XOA_MSG_08'); ok(/data-slot="notices"><div class="ds-snackbar"/.test(DF.AppView.render(tm)), 'snackbar MSG-08 trong slot notices của Tab Screen');
DF.AppPresets.apply(tm, 'SCR-02 / DA_LUU_MSG_03'); { const h = DF.AppView.render(tm); ok(/tpl-bottom-sheet__notices" data-slot="notices"><div class="ds-snackbar"/.test(h) && /tpl-tab-screen__notices" data-slot="notices"><\/div>/.test(h), 'MSG-03 khi sheet mở: trong slot notices của Bottom Sheet, slot notices màn trống'); }
/* Prop mới */
const cb = DF.LabelCombobox({ query: ' Gia ', labels: [], showCreate: true, createDisabled: true });
ok(/<button class="sf-label-combobox__create" type="button" disabled>.*Tạo nhãn “Gia”<\/button><ul class="sf-label-combobox__options"/.test(cb), 'Label Combobox showCreate + createDisabled: dòng Tạo (tắt) trước danh sách');
ok(!/sf-label-combobox__create/.test(DF.LabelCombobox({ query: 'Gia', labels: [] })), 'Label Combobox mặc định không có dòng Tạo');
ok(!/Việc sẽ hiện là quá hạn/.test(DF.DatePicker({ status: 'warning' })) && /ds-date-picker__note.*Chữ X/.test(DF.DatePicker({ status: 'warning', warningText: 'Chữ X' })), 'Date Picker: chữ cảnh báo là prop warningText, Base không còn chữ Dayflow');
ok(DF.Scrim({}) === '<div class="ds-scrim"></div>' && DF.Scrim({ tone: 'clear' }) === '<div class="ds-scrim" data-tone="clear"></div>', 'DF.Scrim tone dim | clear');

/* 4. flows/luong.js (thay flow.js đã chuyển vào _archive/) */
ok(DF.FLOWS.flows.length === 12 && DF.FLOWS.steps.length === 57 && DF.FLOWS.steps.every((s) => DF.AppPresets.byKey[s.preset]), 'luong.js: ' + DF.FLOWS.flows.length + ' luồng, ' + DF.FLOWS.steps.length + ' bước, preset đều có');
ok(!('HANDOFF' in DF), 'không còn DF.HANDOFF');

console.log('\nKẾT QUẢ: ' + pass + ' đạt, ' + fail + ' lỗi');
process.exit(fail ? 1 : 0);
