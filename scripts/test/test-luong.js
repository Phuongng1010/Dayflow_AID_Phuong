/* Test luồng: tab Flow chạy trên app thật (handoff/flows/luong.js + platform/platform.js), link #…, tab Screens. DOM giả. Chạy: node scripts/test/test-luong.js */
const vm = require('vm'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..');
const lsJs = (d) => fs.readdirSync(path.join(ROOT, d)).filter((n) => n.endsWith('.js')).sort().map((n) => d + '/' + n);
const TPL = lsJs('design-system/snowflake/templates');
const SCR = ['handoff/screens/phu-tro.js', 'handoff/screens/lop-phu.js', ...lsJs('handoff/screens').filter((f) => !/\/(phu-tro|lop-phu)\.js$/.test(f))];
const files = ['design-system/base/icons.js', 'design-system/base/base.js', 'design-system/snowflake/components/snowflake.js', ...TPL, 'handoff/flows/luong.js',
  'handoff/flows/nguon.js', 'handoff/flows/doi-chieu.js', 'handoff/app/state.js', ...SCR, 'handoff/app/view.js', 'handoff/app/presets.js', 'handoff/app/events.js', 'platform/chon-phan-tu.js', 'platform/platform.js'];
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('  FAIL:', m); } };

function el(id) {
  const L = {}, cls = new Set();
  return { id, _html: '', dataset: {}, style: {}, hidden: false, clientHeight: 900, clientWidth: 500, attrs: {},
    classList: { add: (c) => cls.add(c), remove: (c) => cls.delete(c), contains: (c) => cls.has(c), toggle: (c, on) => (on === undefined ? (cls.has(c) ? cls.delete(c) : cls.add(c)) : on ? cls.add(c) : cls.delete(c)) },
    set innerHTML(v) { this._html = v; }, get innerHTML() { return this._html; }, set textContent(v) { this._html = String(v); }, get textContent() { return this._html; },
    setAttribute(k, v) { this.attrs[k] = v; }, removeAttribute(k) { delete this.attrs[k]; },
    addEventListener(ev, fn) { (L[ev] = L[ev] || []).push(fn); }, removeEventListener() {},
    fire(ev, e) { (L[ev] || []).forEach((fn) => fn(e)); },
    querySelector: () => null, querySelectorAll: () => [], contains: (x) => !!(x && x._in === id), scrollIntoView() {}, ownerDocument: { activeElement: null } };
}
const byId = {}; const $ = (id) => byId[id] || (byId[id] = el(id));
const VIEWS = ['token', 'ds', 'snowflake', 'screens', 'flow', 'app'].map((v) => $('v-' + v));
const winL = {};
const win = { console, Promise, setTimeout: (() => { let n = 0; return () => ++n; })(), clearTimeout() {}, setInterval: () => 0, clearInterval() {}, navigator: {},
  ResizeObserver: class { observe() {} }, location: { hash: '' }, history: { replaceState(a, b, h) { win.location.hash = h; } },
  addEventListener(ev, fn) { (winL[ev] = winL[ev] || []).push(fn); }, scrollTo() {}, getSelection: () => ({ removeAllRanges() {}, addRange() {} }) };
win.window = win; win.globalThis = win;
win.document = { getElementById: $, querySelectorAll: (s) => (s === '.hd-view' ? VIEWS : []), querySelector: () => null, createElement: () => el('x'), styleSheets: [], createRange: () => ({ selectNodeContents() {} }) };
const ctx = vm.createContext(win);
for (const f of files) { try { vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx, { filename: f }); ok(true); } catch (e) { ok(false, f + ': ' + e.stack); } }
const DF = win.DF, FL = DF.FLOWS;
const tick = async () => { await null; await null; await null; };
const go = async (h) => { win.location.hash = '#' + h; (winL.hashchange || []).forEach((fn) => fn()); await tick(); };
const shown = () => VIEWS.filter((v) => !v.hidden).map((v) => v.id.slice(2)).join(',');
const tap = (container, data) => { const t = { dataset: data, closest(sel) { const m = sel.match(/^\[data-([a-z-]+)\]$/); if (!m) return null; const k = m[1].replace(/-([a-z])/g, (_, c) => c.toUpperCase()); return k in data ? t : null; } }; $(container).fire('click', { target: t, preventDefault() {}, stopPropagation() {} }); };
const stepHit = (id) => new RegExp('class="hd-step hit" type="button" data-step="' + id.replace(/\./g, '\\.') + '"').test($('tree').innerHTML);

(async () => {
  /* 1. Dữ liệu luồng */
  console.log('== flows/luong.js ==');
  const nSteps = FL.steps.length;
  console.log('  ' + FL.flows.length + ' luồng, ' + nSteps + ' bước · ' + Object.keys(FL.TN).map((t) => t + ':' + FL.flows.filter((f) => f.tn === t).map((f) => f.id + '(' + f.steps.length + ')').join(' ')).join(' | '));
  ok(FL.flows.length === 12 && nSteps === 57, 'số luồng/bước');
  FL.steps.forEach((s) => { ok(!!DF.AppPresets.byKey[s.preset], s.id + ' preset không tồn tại: ' + s.preset); ok(DF.App.OLD_MAP[s.go] === s.preset, s.id + ' preset khác map của khoá cũ ' + s.go);
    ok(s.hint && s.log === s.id && s.refs.length, s.id + ' thiếu gợi ý / mã ghi nhận / refs'); s.refs.forEach((k) => ok(!!DF.SOURCES.get(k), s.id + ' ref không tra được ' + k)); });
  console.log('  Preset bắt đầu khác nhau:', new Set(FL.steps.map((s) => s.preset)).size, '· mọi preset tồn tại, refs tra được trong DF.SOURCES');
  const flowInst = DF.App.instances.find((i) => i.el.id === 'flowDevice');
  ok(flowInst && shown() === 'flow', 'tải trang (hash rỗng) → tab Flow, máy đã mount: ' + shown());
  ok(/data-aptab="sim"/.test($('flowPtabs').innerHTML) && (($('flowPtabs').innerHTML.match(/data-aptab=/g) || []).length === 5), 'Inspect tab Flow có 5 ngăn');

  /* 3. Đánh dấu bước đã đi nhờ log (thao tác qua state/API) */
  console.log('== Đánh dấu bước đã đi ==');
  /* Chạy trước khi mở lần lượt mọi bước, để bước kiểm chưa từng được đánh dấu */
  const seen = []; flowInst.on('log', (l) => seen.push(l));
  const A = () => flowInst.app;
  const CASES = [
    ['F1.1.4', (a) => a.saveAdd(false)],
    ['F1.2.2', (a) => a.swipeDelete(a.UI.swipe)],
    ['F1.3.3', (a) => a.labelOk()],
    ['F1.4.3', (a) => { a.setDetailTitle(''); a.detailBack(); }],
    ['F1.5.3', (a) => a.labelDelete('l5')],
    ['F2.1.2', (a) => a.complete('t4', 'circle')],
    ['F2.2.2', (a) => a.reopen('d1')],
    ['F2.3.2', (a) => a.dialogOk()],
    ['F2.3.4', (a) => a.doneMenu(), 'khi'],
    ['UC-08.2', (a) => a.setTab('all')],
    ['F3.1.5', (a) => a.clearFilter()],
    ['F3.2.1', (a) => { a.fSort('prio'); a.applyFilter(); }, 'F3.2.2'],
    ['F3.3.2', (a) => a.sStatus('done'), 'F3.3.3']
  ];
  /* Log lúc bật preset của bước khác không được tính: F1.4.2 bật VIEC_DA_TAO (log F1.4.1) */
  await go('f1-4-2'); ok(!stepHit('F1.4.1'), 'log F1.4.1 của preset không đánh dấu F1.4.1 khi đang mở F1.4.2');
  const seenFlows = new Set();
  for (const [sid, act, other] of CASES) {
    const target = other && other !== 'khi' ? other : sid;
    await go(FL.hashOf(sid).slice(1));
    const before = target === sid ? /Đã đi bước này/.test($('tip').innerHTML) : stepHit(target);
    const n0 = seen.length; act(A()); await tick();
    const after = target === sid ? /Đã đi bước này/.test($('tip').innerHTML) && /hd-btn pri" type="button" data-next/.test($('tip').innerHTML) : stepHit(target);
    const lg = seen.slice(n0).filter((l) => l.step === target);
    ok(!before && after, sid + ' → ' + target + ' trước=' + before + ' sau=' + after);
    if (other !== 'khi') ok(lg.length > 0, sid + ' không có log step ' + target);
    seenFlows.add(FL.byStep[sid].flow);
    console.log('  ' + (!before && after ? 'ok  ' : 'LỖI ') + 'mở ' + sid.padEnd(7) + ' thao tác → ' + target.padEnd(7) + ' đã đi' + (other === 'khi' ? ' (nhận theo trạng thái, không có log riêng)' : ' nhờ log: ' + (lg[0] ? lg[0].text : '-')));
  }
  ok(seenFlows.size === 12, 'mỗi luồng có ít nhất một bước được kiểm: ' + seenFlows.size);
  /* nút Bước tiếp */
  await go('f2-2-2'); tap('tip', { next: '' }); await tick(); ok(win.location.hash === '#f2-2-3' && flowInst.key === FL.byStep['F2.2.3'].preset, 'nút Bước tiếp → F2.2.3');
  const doneCnt = /<b>F2\.2<\/b><span>[^<]*<\/span><small>(\d+)\/6<\/small>/.exec($('tree').innerHTML); ok(doneCnt && +doneCnt[1] >= 1, 'cây đếm số bước đã đi của F2.2: ' + (doneCnt && doneCnt[0]));
  /* Đối chiếu "Xem trên máy" ở tab Flow → chạy tự do trên máy Flow */
  tap('flowPbody', { go: 'SCR-02 / MENU_UU_TIEN' }); await tick(); ok(flowInst.key === 'SCR-02 / MENU_UU_TIEN' && /SCR-02 \/ MENU_UU_TIEN/.test($('crumb').innerHTML), 'Đối chiếu ở tab Flow bật preset');

  /* 2. Mở từng bước */
  console.log('== Mở từng bước ==');
  let opened = 0;
  for (const s of FL.steps) {
    let err = null; try { await go(FL.hashOf(s.id).slice(1)); } catch (e) { err = e; }
    ok(!err, s.id + ' lỗi: ' + (err && err.stack));
    ok(flowInst.key === s.preset, s.id + ' preset ' + flowInst.key + ' ≠ ' + s.preset);
    ok($('crumb').innerHTML.includes(s.flow) && $('tip').innerHTML.includes(s.id), s.id + ' crumb/gợi ý');
    ok(/class="hd-step on"[^>]*data-step="/.test($('tree').innerHTML) && $('tree').innerHTML.includes('data-step="' + s.id + '" aria-current="step"'), s.id + ' cây không tô bước');
    ok(win.location.hash === FL.hashOf(s.id), s.id + ' hash ' + win.location.hash);
    if (!err) opened++;
  }
  console.log('  Mở ' + opened + '/' + nSteps + ' bước không lỗi, đúng preset, gợi ý, hash');
  /* Ngăn Inspect chạy được trên máy Flow */
  for (const k of ['comp', 'trace', 'log', 'review', 'sim']) { let e = null; try { tap('flowPtabs', { aptab: k }); } catch (x) { e = x; } ok(!e && $('flowPbody').innerHTML.length > 50, 'ngăn ' + k + ' ở tab Flow'); }
  tap('flowPtabs', { aptab: 'trace' }); ok(/Bước F3\.3\.5/.test($('flowPbody').innerHTML), 'Truy nguồn có nhóm refs của bước đang mở');
  tap('flowPtabs', { aptab: 'review' }); ok(/TN của bước đang mở \(F3\.3\.5 → TN03\)/.test($('flowPbody').innerHTML), 'Đối chiếu theo TN của bước');

  /* 4. Link */
  console.log('== Link ==');
  const flowLinks = ['f1-1', 'f1-2', 'f1-3', 'f1-4', 'f1-5', 'f2-1', 'f2-2', 'f2-3', 'uc-08', 'f3-1', 'f3-2', 'f3-3'];
  for (const h of flowLinks) { await go(h); const f = FL.flows.find((x) => x.id.toLowerCase().replace('.', '-') === h); ok(shown() === 'flow' && flowInst.key === f.steps[0].preset && win.location.hash === FL.hashOf(f.steps[0].id), '#' + h + ' → ' + win.location.hash + ' ' + flowInst.key); }
  await go('f1-1-3-2'); ok(win.location.hash === '#f1-1-3' && flowInst.key === 'SCR-04 / DA_CO_HAN', 'link khung cũ #f1-1-3-2 → bước F1.1.3');
  await go('uc-08-4'); ok(flowInst.key === 'SCR-01 / DANG_TAI', '#uc-08-4');
  const groups = DF.App.presets();
  for (const gp of groups) { const h = gp.scr.toLowerCase(); await go(h); ok(shown() === 'flow' && flowInst.key === gp.items[0].key && $('crumb').innerHTML.includes(gp.items[0].key) && win.location.hash === '#' + h, '#' + h + ' → ' + flowInst.key); }
  console.log('  ' + flowLinks.length + ' link luồng, ' + nSteps + ' link bước, ' + groups.length + ' link #scr-xx');
  let nOld = 0;
  for (const [k, v] of Object.entries(DF.App.OLD_MAP)) { await go(k); const ai = DF.App.instances.find((i) => i.el.id === 'appDevice'); ok(shown() === 'app' && ai.key === v && /^#app-/.test(win.location.hash), 'khoá cũ #' + k + ' → ' + (ai && ai.key)); nOld++; }
  let nApp = 0; const appInst = DF.App.instances.find((i) => i.el.id === 'appDevice');
  for (const gp of groups) for (const it of gp.items) { const sl = 'app-' + it.key.toLowerCase().replace(/\s*\/\s*/g, '-').replace(/_/g, '-'); await go(sl); ok(appInst.key === it.key && win.location.hash === '#' + sl, '#' + sl); nApp++; }
  console.log('  ' + nOld + ' khoá cũ → tab App, ' + nApp + ' link #app-<preset>');
  const keep = flowInst.key; await go('flow'); ok(shown() === 'flow' && flowInst.key === keep, '#flow giữ máy Flow như cũ: ' + keep);

  /* 4b. Loại nhánh của bước */
  console.log('== Loại nhánh ==');
  const F = DF.FLOWS, LOAI = ['chinh', 'loi', 'rong', 'huy', 'canh-bao'];
  ok(F.steps.every((s) => LOAI.includes(s.nhanh)), 'mọi bước có nhanh thuộc ' + LOAI.join('|'));
  ok(F.steps.every((s) => s.nhanh === 'chinh' || s.nhanhVi), 'bước khác chinh có lý do');
  ok(LOAI.reduce((n, k) => n + F.nhanhDem[k], 0) === F.steps.length, 'bảng đếm cộng đủ ' + F.steps.length + ' bước');
  ok(F.steps.filter((s) => /MSG-1[4-9]|MSG-20/.test(s.tx) && !/Hoàn tác|popup/.test(s.tx)).every((s) => s.nhanh === 'rong'), 'bước nêu MSG màn trống (MSG-14…MSG-20) là rong');
  ok(F.steps.filter((s) => /popup MSG|→ MSG-06/.test(s.tx)).every((s) => s.nhanh === 'canh-bao'), 'bước nêu popup xác nhận là canh-bao');
  ok(F.steps.filter((s) => /^Bấm Hoàn tác/.test(s.tx)).every((s) => s.nhanh === 'huy'), 'bước Bấm Hoàn tác là huy');
  await go('flow'); const TR = $('tree').innerHTML;
  ok((TR.match(/<b class="hd-nhanh" data-nhanh="(loi|rong|huy|canh-bao)"/g) || []).length === F.steps.length - F.nhanhDem.chinh + 4, 'cây luồng hiện nhãn nhánh cho mọi bước khác chinh (+ 4 nhãn ở bảng đếm)');
  ok(/class="hd-nhanh-dem"/.test(TR), 'cây có dòng đếm theo loại nhánh');
  console.log('  Đếm theo loại nhánh: ' + LOAI.map((k) => k + ' ' + F.nhanhDem[k]).join(' · '));

  /* 5. Tab Component base, Snowflake */
  console.log('== Tab Component base, Snowflake ==');
  await go('ds'); const GD = $('g-ds').innerHTML; await go('snowflake'); const GS = $('g-sf').innerHTML;
  ok(GD.length > 1000 && GD.includes('class="ds-keyboard"') && GD.includes('class="ds-option"') && !GD.includes('sf-'), 'tab Component base chỉ có component Base (ds-), gồm Keyboard, Option');
  ok(GS.length > 1000 && GS.includes('class="sf-tab-bar"') && GS.includes('sf-empty-state') && GS.includes('sf-error-state'), 'tab Snowflake có Tab Bar, Empty State, Error State');
  ok(['tpl-tab-screen', 'tpl-full-screen', 'tpl-bottom-sheet'].every((c) => GS.includes('class="' + c + '"')), 'tab Snowflake trưng bày 3 template');
  ok(!/\bdf-[a-z]/.test(GD + GS), 'không còn class df-');
  console.log('  Base ' + GD.length + ' ký tự HTML · Snowflake ' + GS.length);
  /* 6. Tab Screens */
  console.log('== Tab Screens ==');
  await go('screens'); const H = $('scrList').innerHTML;
  const cards = H.split('<article class="hd-card">').slice(1);
  ok(cards.length === 76, 'số máy ' + cards.length);
  ok(cards.every((c) => /class="hd-phone app-root" inert>/.test(c) && /class="tpl-(tab|full)-screen"/.test(c) && /href="#app-scr-\d\d-/.test(c)), 'máy tĩnh, có link sang tab App');
  ok(!/data-app-screen="SCR-01"[^]*data-app-screen="SCR-01"/.test('') && (H.match(/class="hd-scr"/g) || []).length === 10, '10 nhóm SCR');
  const scrOf = cards.map((c) => (c.match(/data-app-screen="([^"]+)"/) || [])[1]);
  console.log('  ' + cards.length + ' máy trong ' + (H.match(/class="hd-scr"/g) || []).length + ' nhóm; màn vẽ ra: ' + JSON.stringify(scrOf.reduce((o, s) => (o[s] = (o[s] || 0) + 1, o), {})));
  console.log('  Chip bước dưới máy: ' + (H.match(/<a href="#(f\d-\d-\d|uc-08-\d)">/g) || []).length);
  ok(DF.App.instances.length === 2, 'Screens không mount máy mới: ' + DF.App.instances.length);

  console.log('\nKẾT QUẢ: ' + pass + ' đạt, ' + fail + ' lỗi');
  process.exit(fail ? 1 : 0);
})();
