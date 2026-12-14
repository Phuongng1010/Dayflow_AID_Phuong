/* Test component: nạp design system theo tầng, gọi mọi DF.<Tên>() với prop mặc định.
   Kiểm: trả chuỗi HTML, phần tử gốc mang class đúng tiền tố tầng (Base ds-, Snowflake sf-), không còn class df- cũ,
   tầng dưới nạp một mình vẫn chạy (Base không cần Snowflake). Chạy: node scripts/test/test-component.js */
const vm = require('vm'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('  FAIL:', m); } };
const TANG = [
  { ten: 'Base', tienTo: 'ds', files: ['design-system/base/icons.js', 'design-system/base/base.js'] },
  { ten: 'Snowflake', tienTo: 'sf', files: ['design-system/snowflake/components/snowflake.js'] },
  { ten: 'Template', tienTo: 'tpl', files: fs.readdirSync(path.join(ROOT, 'design-system/snowflake/templates')).filter((n) => n.endsWith('.js')).sort().map((n) => 'design-system/snowflake/templates/' + n) }
];
const w = { console }; w.window = w; const ctx = vm.createContext(w);
const truoc = new Set();
const tangCua = {};
for (const t of TANG) {
  for (const f of t.files) { try { vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx, { filename: f }); ok(true); } catch (e) { ok(false, f + ': ' + e.message); } }
  Object.keys(w.DF).filter((k) => !truoc.has(k)).forEach((k) => { truoc.add(k); tangCua[k] = t; });
  /* Gọi ngay khi mới nạp tới tầng này: component chỉ dùng tầng dưới hoặc cùng tầng nên phải chạy được */
  for (const [k, tt] of Object.entries(tangCua)) {
    if (tt !== t || !/^[A-Z][a-z]/.test(k) || typeof w.DF[k] !== 'function') continue;
    let html = '';
    try { html = w.DF[k](k === 'Option' ? { label: 'x', leading: '' } : undefined); } catch (e) { ok(false, t.ten + ' DF.' + k + '() lỗi khi chỉ nạp tới tầng ' + t.ten + ': ' + e.message); continue; }
    ok(typeof html === 'string' && html.length > 10, 'DF.' + k + ' không trả HTML');
    const first = (html.match(/class="([^"]+)"/) || [])[1] || '';
    ok(first.split(/\s+/).some((c) => c.startsWith(t.tienTo + '-')), 'DF.' + k + ' (' + t.ten + '): class gốc "' + first + '" không có tiền tố ' + t.tienTo + '-');
    ok(!/\bdf-[a-z]/.test(html), 'DF.' + k + ' còn class df-');
  }
}
const dem = (t) => Object.entries(tangCua).filter(([k, x]) => x === t && /^[A-Z][a-z]/.test(k)).length;
console.log('  Base ' + dem(TANG[0]) + ' hàm · Snowflake ' + dem(TANG[1]) + ' hàm · Template ' + dem(TANG[2]) + ' hàm · LABEL_COLORS ' + (w.DF.LABEL_COLORS || []).length + ' màu');
ok((w.DF.LABEL_COLORS || []).length === 12, 'LABEL_COLORS phải có 12 màu (BR-05)');
ok(dem(TANG[2]) === 3 && Object.keys(tangCua).filter((k) => tangCua[k] === TANG[2]).every((k) => k.startsWith('Tpl')), 'Template: 3 hàm DF.Tpl…');
/* Template không chứa dữ liệu: gọi rỗng thì slot rỗng, chỉ còn phần cố định */
const rong = w.DF.TplFullScreen(); ok(/data-slot="content"><\/main>/.test(rong) && !/sf-|ds-/.test(rong), 'Full Screen gọi rỗng: slot trống, không có component');
ok(/class="sf-tab-bar"[^]*class="ds-fab"/.test(w.DF.TplTabScreen()) && /class="ds-scrim"/.test(w.DF.TplBottomSheet()), 'phần cố định: Tab Screen có Tab Bar + FAB, Bottom Sheet có Scrim');
console.log('\nKẾT QUẢ test-component: ' + pass + ' đạt, ' + fail + ' lỗi');
process.exit(fail ? 1 : 0);
