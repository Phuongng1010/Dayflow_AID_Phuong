/* Test đường dẫn: file nạp trong platform/index.html có thật, thứ tự tầng, artifact-entry, cây thư mục design-system theo tầng,
   không còn nhắc đường dẫn cũ. Chạy: node scripts/test/test-duong-dan.js */
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('  FAIL:', m); } };

console.log('== Đường dẫn tương đối trong platform/index.html ==');
const idx = fs.readFileSync(ROOT + '/platform/index.html', 'utf8');
const refs = [...idx.matchAll(/\b(?:src|href)="([^"#][^"]*)"/g)].map((m) => m[1]).filter((u) => !/^(https?:)?\/\//.test(u));
refs.forEach((u) => { const p = path.resolve(ROOT + '/platform', u); ok(fs.existsSync(p), u + ' không có'); });
console.log('  ' + refs.length + ' đường dẫn, ' + refs.filter((u) => fs.existsSync(path.resolve(ROOT + '/platform', u))).length + ' có file');
const js = [...idx.matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]);
const css = [...idx.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map((m) => m[1]).filter((u) => !/^https?:/.test(u));
const at = (list, f) => list.findIndex((u) => u.endsWith(f));
const tang = (list, order) => { const i = order.map((f) => at(list, f)); return i.every((x, k) => x >= 0 && (k === 0 || x > i[k - 1])); };
ok(tang(css, ['tokens/tokens.css', 'base/base.css', 'snowflake/components/snowflake.css', 'snowflake/templates/tab-screen.css', 'handoff/app/app.css', 'platform.css']), 'CSS: tokens → base → snowflake → templates → app → platform');
ok(tang(js, ['base/icons.js', 'base/base.js', 'snowflake/components/snowflake.js', 'snowflake/templates/tab-screen.js', 'handoff/flows/luong.js', 'handoff/app/state.js', 'handoff/screens/phu-tro.js', 'handoff/screens/scr-01-danh-sach-viec.js', 'handoff/app/view.js', 'chon-phan-tu.js', 'platform.js']), 'JS: icons → base → snowflake → templates → handoff (state → màn → view) → platform');
ok(at(js, 'chon-phan-tu.js') > at(js, 'flows/nguon.js'), 'chon-phan-tu.js nạp sau nguon.js');
const ent = fs.readFileSync(ROOT + '/platform/artifact-entry.html', 'utf8');
ok(/location\.replace\('platform\/index\.html' \+ location\.hash\)/.test(ent), 'artifact-entry chuyển sang platform/index.html, giữ #…');

console.log('== Cây thư mục design-system theo tầng ==');
const ls = (d) => fs.readdirSync(ROOT + '/' + d).filter((n) => !n.startsWith('.')).sort();
ok(JSON.stringify(ls('design-system').filter((n) => n !== '_generated')) === JSON.stringify(['CLAUDE.md', 'base', 'snowflake', 'tokens']), 'design-system/ = ' + ls('design-system'));
ok(JSON.stringify(ls('design-system/base')) === JSON.stringify(['base.css', 'base.js', 'icons.js']), 'base/ = ' + ls('design-system/base'));
ok(ls('design-system/snowflake').every((n) => ['components', 'templates'].includes(n)), 'snowflake/ chỉ có components/, templates/: ' + ls('design-system/snowflake'));
ok(JSON.stringify(ls('handoff')) === JSON.stringify(['CLAUDE.md', '_archive', 'app', 'flows', 'screens']), 'handoff/ = ' + ls('handoff'));
ok(JSON.stringify(ls('design-system/snowflake/templates')) === JSON.stringify(['bottom-sheet.css', 'bottom-sheet.js', 'full-screen.css', 'full-screen.js', 'tab-screen.css', 'tab-screen.js']), 'templates/ = ' + ls('design-system/snowflake/templates'));
ok(ls('handoff/screens').every((n) => /^(scr-\d\d-[a-z0-9-]+|cai-dat|phu-tro|lop-phu)\.js$/.test(n)) && ls('handoff/screens').filter((n) => n.startsWith('scr-')).length === 10, 'screens/ = 10 file scr-xx-ten.js + cai-dat.js, phu-tro.js, lop-phu.js: ' + ls('handoff/screens'));
const cu = ['design-system/ds', 'design-system/icons', 'design-system/snowflake/chung', 'design-system/snowflake/tn01', 'design-system/snowflake/tn03', 'design-system/snowflake/snowflake.js', 'handoff/platform', 'handoff/index.html'];
ok(cu.every((d) => !fs.existsSync(ROOT + '/' + d)), 'file, thư mục cũ đã bỏ: ' + cu.filter((d) => fs.existsSync(ROOT + '/' + d)));
console.log('  design-system/:', ls('design-system').join(' '), '· base/:', ls('design-system/base').join(' '), '· snowflake/:', ls('design-system/snowflake').join(' '));

console.log('== Không còn nhắc đường dẫn cũ (bỏ qua vùng không được sửa: _archive/, decisions/, sources/, doc/, planning/) ==');
const BAD = [/handoff\/index\.html/, /handoff\/platform\//, /snowflake\/snowflake\.js/, /\bds\/ds\.(js|css)/, /\bicons\/icons\.js/, /snowflake\/(chung|tn01|tn02|tn03)\//, /\bchung\.(js|css)\b/, /\btn0[123]\.(js|css)\b/];
const SKIP = /(^|\/)(_archive|decisions|sources|doc|planning|\.git|node_modules|_generated)$/;
const hits = [];
(function walk(d) { for (const n of fs.readdirSync(d)) { const p = path.join(d, n), r = path.relative(ROOT, p);
  if (SKIP.test(r) || r === 'scripts/test/test-duong-dan.js') continue;
  const st = fs.statSync(p); if (st.isDirectory()) { walk(p); continue; }
  if (!/\.(md|html|js|mjs|css|json|txt|sh|py)$/.test(n)) continue;
  fs.readFileSync(p, 'utf8').split('\n').forEach((l, i) => { if (BAD.some((b) => b.test(l))) hits.push(r + ':' + (i + 1) + ': ' + l.trim().slice(0, 120)); }); } })(ROOT);
hits.forEach((h) => console.log('  ' + h)); ok(!hits.length, hits.length + ' chỗ còn nhắc đường dẫn cũ');
const khoa = []; for (const d of ['decisions', 'doc', 'planning']) { if (!fs.existsSync(ROOT + '/' + d)) continue;
  (function walk(x) { for (const n of fs.readdirSync(x)) { const p = path.join(x, n); if (fs.statSync(p).isDirectory()) walk(p); else if (BAD.some((b) => b.test(fs.readFileSync(p, 'utf8')))) khoa.push(path.relative(ROOT, p)); } })(ROOT + '/' + d); }
if (khoa.length) console.log('  (Không sửa, vùng chỉ đọc) còn nhắc đường dẫn cũ: ' + khoa.join(', '));

console.log('\nKẾT QUẢ test-duong-dan: ' + pass + ' đạt, ' + fail + ' lỗi');
process.exit(fail ? 1 : 0);
