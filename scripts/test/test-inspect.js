/* Test Inspect: flows/*.js (DF.SOURCES, DF.REVIEW) + platform/platform.js tab App với DOM giả. Chạy: node scripts/test/test-inspect.js */
const vm = require('vm'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..');
const lsJs = (d) => fs.readdirSync(path.join(ROOT, d)).filter((n) => n.endsWith('.js')).sort().map((n) => d + '/' + n);
const TPL = lsJs('design-system/snowflake/templates');
const SCR = ['handoff/screens/phu-tro.js', 'handoff/screens/lop-phu.js', ...lsJs('handoff/screens').filter((f) => !/\/(phu-tro|lop-phu)\.js$/.test(f))];
const files = ['design-system/base/icons.js', 'design-system/base/base.js', 'design-system/snowflake/components/snowflake.js', ...TPL, 'handoff/flows/luong.js',
  'handoff/flows/nguon.js', 'handoff/flows/doi-chieu.js', 'handoff/app/state.js', ...SCR, 'handoff/app/view.js', 'handoff/app/presets.js', 'handoff/app/events.js', 'platform/chon-phan-tu.js', 'platform/platform.js'];
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('  FAIL:', m); } };

/* DOM giả: phần tử theo id, sự kiện, classList */
function el(id) {
  const L = {}, cls = new Set();
  return { id, _html: '', dataset: {}, style: {}, hidden: false, clientHeight: 900, clientWidth: 500, attrs: {},
    classList: { add: (c) => cls.add(c), remove: (c) => cls.delete(c), contains: (c) => cls.has(c), toggle: (c, on) => (on === undefined ? (cls.has(c) ? cls.delete(c) : cls.add(c)) : on ? cls.add(c) : cls.delete(c)) },
    set innerHTML(v) { this._html = v; }, get innerHTML() { return this._html; }, set textContent(v) { this._html = String(v); }, get textContent() { return this._html; },
    setAttribute(k, v) { this.attrs[k] = v; }, removeAttribute(k) { delete this.attrs[k]; },
    addEventListener(ev, fn, cap) { (L[ev] = L[ev] || []).push(fn); }, removeEventListener() {},
    fire(ev, e) { (L[ev] || []).forEach((fn) => fn(e)); },
    querySelector: () => null, querySelectorAll: () => [], contains: (x) => !!(x && x._in === id), scrollIntoView() {}, ownerDocument: { activeElement: null } };
}
const byId = {}; const $ = (id) => byId[id] || (byId[id] = el(id));
const winL = {};
const win = { console, Promise, setTimeout: (f) => 0, clearTimeout() {}, setInterval: () => 0, clearInterval() {}, navigator: {},
  ResizeObserver: class { observe() {} }, location: { hash: '' }, history: { replaceState(a, b, h) { win.location.hash = h; } },
  addEventListener(ev, fn) { (winL[ev] = winL[ev] || []).push(fn); }, scrollTo() {}, getSelection: () => ({ removeAllRanges() {}, addRange() {} }) };
win.window = win; win.globalThis = win;
win.document = { getElementById: $, querySelectorAll: () => [], querySelector: () => null, createElement: () => el('x'), styleSheets: [], createRange: () => ({ selectNodeContents() {} }) };
const ctx = vm.createContext(win);
for (const f of files) { try { vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx, { filename: f }); ok(true); } catch (e) { ok(false, f + ': ' + e.stack); } }
const DF = win.DF, S = DF.SOURCES, T = S.refs;
const go = async (h) => { win.location.hash = '#' + h; (winL.hashchange || []).forEach((fn) => fn()); await null; await null; };
/* Bấm giả trong Inspect: target.closest(sel) khớp theo [data-x] */
function tap(container, data) {
  const t = { dataset: data, textContent: '', previousElementSibling: {}, closest(sel) { const m = sel.match(/^\[data-([a-z-]+)\]$/); if (!m) return null; const k = m[1].replace(/-([a-z])/g, (_, c) => c.toUpperCase()); return k in data ? t : null; } };
  $(container).fire('click', { target: t, preventDefault() {}, stopPropagation() {} });
}

(async () => {
  /* 1. Nguồn */
  console.log('== Nguồn (flows/nguon.js) ==');
  const keys = Object.keys(T), byDoc = {};
  keys.forEach((k) => { byDoc[T[k][0]] = (byDoc[T[k][0]] || 0) + 1; });
  console.log('  Số khoá nguồn:', keys.length, JSON.stringify(byDoc));
  ok(keys.every((k) => S.docs[T[k][0]]), 'mọi khoá trỏ tới tài liệu có trong DOCS');
  ok(keys.filter((k) => k.startsWith('x_')).every((k) => S.get(k).label === 'CHƯA CÓ'), 'khoá x_ hiện CHƯA CÓ');
  for (const [id, d] of Object.entries(S.docs)) {
    if (id === 'proto') continue;
    const p = path.join(ROOT, d.path), ex = fs.existsSync(p); ok(ex, 'DOCS.' + id + ' không tồn tại: ' + d.path);
    if (ex) { const n = fs.readFileSync(p, 'utf8').split('\n').length; const bad = keys.filter((k) => T[k][0] === id && T[k][1] > n); ok(!bad.length, d.path + ': dòng vượt số dòng file (' + n + '): ' + bad.join(' ')); }
  }
  console.log('  DOCS:', Object.values(S.docs).filter((d) => d.short !== 'CHƯA CÓ').length, 'đường dẫn đều tồn tại trên đĩa');
  const missEl = S.elements.flatMap((e) => e.keys).filter((k) => !T[k]); ok(!missEl.length, 'khoá phần tử thiếu trong T: ' + missEl);
  const missSc = Object.values(S.screens).flatMap((s) => s[0]).filter((k) => !T[k]); ok(!missSc.length, 'khoá màn thiếu trong T: ' + missSc);
  console.log('  Phần tử truy được:', S.elements.length, '· màn:', Object.keys(S.screens).length);

  /* 2. Mỗi preset: khoá nguồn, khoá trong log tra được */
  console.log('== Preset → khoá nguồn ==');
  let qT = [], hid = 0, now = 0; const timers = { set(fn, ms) { const h = ++hid; qT.push({ h, at: now + ms, fn }); return h; }, clear(h) { qT = qT.filter((x) => x.h !== h); } };
  const adv = (ms) => { const end = now + ms; for (;;) { qT.sort((a, b) => a.at - b.at); const x = qT[0]; if (!x || x.at > end) break; qT.shift(); now = x.at; x.fn(); } now = end; };
  const app = DF.AppCore.create({ timers, now: () => 1e12 + now }); const logs = []; app.on('log', (e) => logs.push(e));
  const noOwn = [], badLog = new Set();
  for (const p of DF.AppPresets.list) {
    ok(p.key in S.presets, 'thiếu map preset: ' + p.key);
    const pk = S.presetKeys(p.key);
    (S.presets[p.key] || []).forEach((k) => ok(!!T[k], p.key + ': khoá map không có trong T: ' + k));
    DF.AppPresets.apply(app, p.key);
    const sk = S.screenKeys(app);
    ok(pk.length + sk.keys.length > 0, p.key + ' không có khoá nguồn');
    if (!pk.length) noOwn.push(p.key);
    adv(6000);
  }
  logs.forEach((l) => l.refs.forEach((k) => { if (!T[k]) badLog.add(k); }));
  ok(!badLog.size, 'khoá trong log không tra được: ' + [...badLog]);
  console.log('  ' + DF.AppPresets.list.length + ' preset, mọi preset có khoá (màn + trạng thái). Preset không có khoá riêng:', noOwn.length ? noOwn.join(', ') : 'không có');
  console.log('  Log đã chạy:', logs.length, 'dòng, khoá refs đều tra được trong T');
  /* thao tác thêm để quét refs của state (snackbar, hộp thoại) */
  DF.AppPresets.apply(app, 'SCR-07 / CO_VIEC'); app.clearDone(); ok((app.UI.dialog.refs || []).every((k) => T[k]), 'refs hộp thoại MSG-12'); app.dialogOk(); ok(app.UI.snack.refs.every((k) => T[k]), 'refs snackbar MSG-13');
  ok(S.noticeKeys(app).length === 1, 'noticeKeys thấy snackbar');

  /* 3. 10 tình huống giả lập */
  console.log('== Giả lập ==');
  const SIMK = ['full', '12h', 'bg', 'kill', 'open', 'err', 'new', 'many', 'nolabel', 'reset'];
  for (const k of SIMK) { let err = null, n0 = 0; try { DF.AppPresets.apply(app, 'SCR-02 / DANG_GO'); app.closeAdd(); n0 = logs.length; app.sim(k); adv(2000); DF.AppView.render(app); } catch (e) { err = e; } ok(!err, 'sim ' + k + ': ' + (err && err.stack)); console.log('  ' + (err ? 'LỖI' : 'ok  ') + ' sim(' + k + ')' + (logs.length > n0 ? ' → ' + logs[logs.length - 1].text : '')); }
  logs.forEach((l) => l.refs.forEach((k) => ok(!!T[k], 'sim log khoá ' + k)));

  /* 4. Đối chiếu */
  console.log('== Đối chiếu (flows/doi-chieu.js) ==');
  let nf = 0;
  for (const tn of ['TN01', 'TN02', 'TN03']) {
    const R = DF.REVIEW[tn]; ok(R && R.findings.length && R.matched.length, tn + ' rỗng');
    const c = { lech: 0, thieu: 0, mo: 0 }; R.findings.forEach((f) => { c[f.sev]++; nf++; f.refs.forEach((k) => ok(!!T[k], tn + ' finding khoá ' + k)); ok(!!DF.App.OLD_MAP[f.go], tn + ' go không map được preset: ' + f.go); });
    R.matched.forEach(([, r]) => r.forEach((k) => ok(!!T[k], tn + ' khớp khoá ' + k)));
    console.log('  ' + tn + ': ' + R.findings.length + ' điểm (' + c.lech + ' lệch, ' + c.thieu + ' thiếu, ' + c.mo + ' mơ hồ) · ' + R.matched.length + ' khớp');
  }
  console.log('  Tổng finding:', nf);

  /* 5. Platform tab App: Inspect 5 ngăn, link sâu */
  console.log('== Platform tab App ==');
  await go('app-scr-01-dang-loc');
  const inst = DF.App.current; ok(inst && inst.key === 'SCR-01 / DANG_LOC', '#app-scr-01-dang-loc → ' + (inst && inst.key));
  ok($('appPtabs').innerHTML.length > 0 && /scr-01-dang-loc/.test(win.location.hash), 'mở tab App (BUILD.app chạy, hash giữ)');
  ok(/data-aptab="trace"/.test($('appPtabs').innerHTML) && /Nhật ký/.test($('appPtabs').innerHTML), 'thanh 5 ngăn');
  await go('loc-khong-co'); ok(inst.key === 'SCR-01 / LOC_KHONG_CO' && win.location.hash === '#app-scr-01-loc-khong-co', 'khoá cũ #loc-khong-co → ' + inst.key + ' ' + win.location.hash);
  await go('app'); ok(inst.key === 'SCR-01 / LOC_KHONG_CO', '#app giữ trạng thái');
  tap('appPtabs', { aptab: 'trace' }); let h = $('appPbody').innerHTML;
  ok(/Trạng thái mẫu/.test(h) && /SCR-01 Danh sách việc/.test(h) && /doc\/ba\/srs\/03-tn03-xem-loc-tim-kiem\.md:\d+/.test(h), 'Truy nguồn: thẻ trạng thái + màn, có đường dẫn');
  tap('appList', { preset: 'SCR-01 / THEO_UU_TIEN' }); h = $('appPbody').innerHTML; ok(/CHƯA CÓ/.test(h) && /prototype tự đặt/.test(h), 'khoá x_ hiện CHƯA CÓ');
  tap('appPtabs', { aptab: 'log' }); h = $('appPbody').innerHTML; ok(/F3\.2\.2/.test(h) && /data-ref="k36"/.test(h), 'Nhật ký có dòng log + nút mã');
  tap('appPbody', { ref: 'k36' }); h = $('appPbody').innerHTML; ok(/Thành phần đã chọn/.test(h) && /BR-/.test(h), 'bấm mã → thẻ ở Truy nguồn');
  tap('appPtabs', { aptab: 'log' }); inst.app.complete('t3', 'circle'); await null; await null; ok(/Chạm ô tròn/.test($('appPbody').innerHTML), 'log trực tiếp từ on(log)');
  tap('appPbody', { clearlog: '' }); ok(/Chưa có thao tác/.test($('appPbody').innerHTML) && inst.app.logs.length === 0, 'xoá nhật ký');
  tap('appPtabs', { aptab: 'review' }); h = $('appPbody').innerHTML; ok(/TN03/.test(h) && /khớp/.test(h) && /data-go=/.test(h), 'Đối chiếu theo TN của màn (SCR-01 → TN03)');
  for (const tn of ['TN01', 'TN02', 'TN03']) { tap('appPbody', { rtn: tn }); h = $('appPbody').innerHTML; ok((h.match(/class="hd-box"><div class="hd-src-h"><span class="hd-sev"/g) || []).length === DF.REVIEW[tn].findings.length, 'ngăn Đối chiếu dựng ' + tn); console.log('  Đối chiếu ' + tn + ': dựng ' + DF.REVIEW[tn].findings.length + ' thẻ'); }
  tap('appPbody', { go: 'SCR-02 / MENU_UU_TIEN' }); ok(inst.key === 'SCR-02 / MENU_UU_TIEN', 'chạm mục Đối chiếu → bật preset');
  tap('appPtabs', { aptab: 'sim' }); h = $('appPbody').innerHTML; const nb = (h.match(/data-sim=/g) || []).length; ok(nb === 10, 'Giả lập có ' + nb + ' nút');
  for (const k of ['full', '12h', 'bg', 'kill', 'open', 'err', 'new', 'many', 'nolabel', 'reset']) { let err = null; try { tap('appPbody', { sim: k }); await null; await null; } catch (e) { err = e; } ok(!err, 'nút sim ' + k + ' ' + (err && err.message)); }
  tap('appPtabs', { aptab: 'comp' }); ok(/Component trên màn/.test($('appPbody').innerHTML), 'ngăn Component');
  /* chọn phần tử: phần tử giả .ds-fab */
  const fab = { nodeType: 1, _in: 'appDevice', classList: { add() {}, remove() {} }, parentNode: null, matches: (s) => s === '.ds-fab' };
  tap('appPbody', { trace: '' }); ok($('appDevice').classList.contains('hd-tracing'), 'bật chọn phần tử');
  $('appWrap').fire('click', { target: fab, preventDefault() {}, stopPropagation() {} }); h = $('appPbody').innerHTML; ok(/Nút &quot;\+&quot;|Nút "\+"/.test(h) && /k234|BR-/.test(h), 'chạm FAB → nguồn của phần tử');
  /* Ngăn Component theo tầng, tô viền, lần ngược state */
  tap('appPtabs', { aptab: 'comp' }); h = $('appPbody').innerHTML;
  ok(/data-layer="base">Component base/.test(h) && /data-layer="sf">Snowflake/.test(h) && /data-layer="tpl">Template/.test(h), 'ngăn Component nhóm Base / Snowflake / Template');
  ok(/hd-legend/.test(h) && /data-layers/.test(h) && /Lần ngược state/.test(h), 'có chú giải màu, nút tô viền theo tầng, mục Lần ngược state');
  tap('appPbody', { layers: '' }); ok(/Đang tô viền theo tầng/.test($('appPbody').innerHTML), 'bật tô viền theo tầng'); tap('appPbody', { layers: '' });
  ok(DF.Inspect.COMPONENTS.filter((c) => c.layer === 'Template').length === 3 && DF.Inspect.COMPONENTS.every((c) => c.cls.startsWith({ Base: 'ds-', Snowflake: 'sf-', Template: 'tpl-' }[c.layer])), 'COMPONENTS: tầng khớp tiền tố class');
  /* Lần ngược trên DOM dựng từ HTML thật của preset (cây phần tử tối giản: children, classList, getAttribute) */
  const dom = (html) => { const root = { children: [], classList: { contains: () => false }, getAttribute: () => null }; const st = [root];
    for (const t of html.match(/<[^>]+>|[^<]+/g) || []) { if (!t.startsWith('<')) continue; if (t.startsWith('</')) { st.pop(); continue; }
      const tag = t.match(/^<([a-z0-9]+)/)[1], cls = (t.match(/ class="([^"]*)"/) || [, ''])[1].split(/\s+/), slot = (t.match(/ data-slot="([^"]*)"/) || [])[1] || null;
      const n = { children: [], classList: { contains: (c) => cls.includes(c) }, getAttribute: (k) => (k === 'data-slot' ? slot : null) }; st[st.length - 1].children.push(n);
      if (!/^(input|br|img|hr|path|circle|line|polyline|rect|polygon)$/.test(tag) && !t.endsWith('/>')) st.push(n); }
    return root; };
  const flat = (nodes, d = 0) => nodes.flatMap((x) => [' '.repeat(d) + (x.slot ? 'slot ' + x.slot : x.layer + ' ' + x.name + (x.n > 1 ? ' ×' + x.n : '')), ...flat(x.kids, d + 1)]);
  const tr = mk => { const a2 = DF.AppCore.create({ timers: { set: () => 0, clear() {} }, now: () => 1e12 }); DF.AppPresets.apply(a2, mk); return DF.Inspect.traceTree(dom(DF.AppView.render(a2))); };
  let t1 = tr('SCR-04 / DA_CO_HAN'), f1 = flat(t1);
  ok(t1.length === 1 && t1[0].name === 'Tab Screen' && t1[0].kids.map((x) => x.slot || x.name).join() === 'header,content,Tab Bar,FAB,notices,overlay', 'lần ngược SCR-04: Tab Screen → slot header, content, cố định Tab Bar + FAB, slot notices, overlay: ' + t1[0].kids.map((x) => x.slot || x.name));
  const ov = t1[0].kids.find((x) => x.slot === 'overlay'); ok(ov.kids[0].name === 'Bottom Sheet (template)' && ov.kids[0].kids.map((x) => x.slot || x.name).join() === 'Scrim,notices,sheet,below' && ov.kids[0].kids[2].kids[0].name === 'Bottom Sheet', 'slot overlay → Bottom Sheet (template) → Scrim cố định, slot sheet → Bottom Sheet (base)');
  ok(f1.some((l) => /^ +Snowflake Task Row ×\d+$/.test(l)) && f1.some((l) => /^ +Base Checkbox ×\d+$/.test(l)), 'Task Row (sf) gộp ×n, Checkbox (ds) lồng bên trong');
  const t2 = tr('SCR-09 / CO_KET_QUA'); ok(t2[0].name === 'Full Screen' && t2[0].kids.map((x) => x.slot || x.name).join() === 'header,content,footer,notices,overlay', 'SCR-09: Full Screen 5 slot');
  console.log('  Lần ngược SCR-04 / DA_CO_HAN (' + f1.length + ' dòng):\n    ' + f1.slice(0, 14).join('\n    '));
  let fe = null; try { await go('flow'); await go('f2-1-2'); } catch (e) { fe = e; } ok(!fe && /F2\.1/.test($('crumb').innerHTML), 'tab Flow vẫn chạy');

  console.log('\nKẾT QUẢ: ' + pass + ' đạt, ' + fail + ' lỗi');
  process.exit(fail ? 1 : 0);
})();
