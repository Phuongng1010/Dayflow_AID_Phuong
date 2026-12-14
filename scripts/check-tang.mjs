/* Dayflow · Kiểm luật tầng của design system.
   Chạy: node scripts/check-tang.mjs   (exit 1 nếu có lỗi)
   Luật một chiều: Token → Base ds- → Snowflake sf- → Template tpl- → Screen → Flow. Tầng nào chỉ dùng tầng dưới hoặc cùng tầng.
   Kiểm:
   1. Component đặt đúng thư mục tầng theo tiền tố class; mọi DF.<Hàm> dạng PascalCase có dòng // Component:.
   2. Base không gọi DF.<component Snowflake/Template>, không dùng class sf- / tpl-. Snowflake không dùng tpl-.
   3. "Lấy instance từ" khớp các DF.<Hàm>( thật sự gọi trong component, đúng tầng. Snowflake có "Sinh từ" và "Luật nghiệp vụ giữ bên trong".
   4. CSS của một tầng: mỗi rule có ít nhất một class của chính tầng đó (không tự định nghĩa class tầng khác).
   5. Màn (handoff/) và trang (platform/) không tạo class ds- / sf- / tpl- mới: class dùng phải có trong design-system. Không còn class df- cũ.
   6. platform/index.html nạp đủ file design-system, đúng thứ tự tầng; nạp đủ file màn handoff/screens/ (sau state.js, trước view.js, phu-tro.js, lop-phu.js đầu tiên).
   7. Template: có đủ dòng Chứa gì / Slot / Dùng ở màn / Vì sao có, không có "Luật nghiệp vụ" (template không chứa dữ liệu), slot khai báo khớp data-slot trong code.
   8. Màn (handoff/screens/scr-*.js, cai-dat.js): đầu file có Template / Instance dùng / Preset, gọi đúng một template DF.Tpl…( khớp dòng Template,
      ghi vào DF.AppScreens; không tự định nghĩa component (DF.<Tên> = …). view.js chỉ điều phối: không gọi DF.Tpl… */
import { ROOT, TANG, TOKENS, read, exists, files, fileTang, lopTrong, dongCua, hoCua, components, fnMap, goiTrong, SCREEN_CHUNG, screenFiles, screenHead } from './lib/ds.mjs';

const loi = [], canhBao = [];
const L = (m) => loi.push(m), W = (m) => canhBao.push(m);
const list = components();
const FN = fnMap(list);

/* ── 1. Component đúng thư mục, có dòng Component ── */
for (const c of list) {
  if (c.lop === '–') continue;
  const p = c.lop.split('-')[0];
  if (p !== c.tang.tienTo) L(`${c.file}:${c.line} ${c.ten}: class .${c.lop} có tiền tố ${p}- nhưng nằm ở thư mục tầng ${c.tang.ten} (${c.tang.tienTo}-)`);
  if (!c.fns.length) L(`${c.file}:${c.line} ${c.ten}: dòng Component thiếu DF.<Hàm>`);
}
for (const t of TANG) for (const f of files(t.thuMuc, ['.js'])) {
  const txt = read(f);
  for (const m of txt.matchAll(/\bDF\.([A-Z][a-z]\w*)\s*=(?!=)/g)) if (!FN[m[1]]) L(`${f}:${dongCua(txt, m.index)} DF.${m[1]} không có dòng // Component: ở đầu`);
}
/* Thư mục tầng không có file lạ */
for (const f of files('design-system', ['.js', '.css'])) if (f !== TOKENS && !fileTang(f)) L(`${f}: file JS/CSS nằm ngoài thư mục tầng (base/, snowflake/components/, snowflake/templates/)`);

/* ── 2. Không dùng ngược lên ── */
const choPhep = (t) => TANG.filter((x) => x.bac <= t.bac).map((x) => x.tienTo);
for (const t of TANG) for (const f of files(t.thuMuc, ['.js', '.css'])) {
  const txt = read(f);
  for (const { lop, tienTo, index } of lopTrong(txt)) {
    if (tienTo === 'df') { L(`${f}:${dongCua(txt, index)} còn class cũ .${lop}`); continue; }
    if (!choPhep(t).includes(tienTo)) L(`${f}:${dongCua(txt, index)} tầng ${t.ten} dùng class .${lop} của tầng trên`);
  }
  for (const m of txt.matchAll(/"(ds|sf|tpl)-"/g)) if (!choPhep(t).includes(m[1])) L(`${f}:${dongCua(txt, m.index)} tầng ${t.ten} chọn theo tiền tố "${m[1]}-" của tầng trên`);
  if (f.endsWith('.js')) for (const m of txt.matchAll(/\bDF\.([A-Z]\w*)\s*\(/g)) {
    const c = FN[m[1]]; if (!c) { L(`${f}:${dongCua(txt, m.index)} gọi DF.${m[1]} không có trong design system`); continue; }
    if (c.tang.bac > t.bac) L(`${f}:${dongCua(txt, m.index)} tầng ${t.ten} gọi DF.${m[1]} của tầng ${c.tang.ten}`);
  }
}

/* ── 3. Lấy instance từ, Sinh từ, Luật nghiệp vụ ── */
for (const c of list) {
  const goi = goiTrong(c.code).filter((n) => !c.fns.includes(n));
  const ke = c.inst.map((x) => x.ten);
  const tenCua = (fn) => fn; /* tên trong "Lấy instance từ" là tên hàm DF.<Tên> */
  for (const n of goi) if (!ke.includes(tenCua(n))) L(`${c.file}:${c.line} ${c.ten}: gọi DF.${n} nhưng "Lấy instance từ" không ghi`);
  for (const x of c.inst) {
    const d = FN[x.ten];
    if (!d) { L(`${c.file}:${c.line} ${c.ten}: "Lấy instance từ" ghi ${x.ten} không có trong design system`); continue; }
    if (d.tang.khoa !== x.tang) L(`${c.file}:${c.line} ${c.ten}: ${x.ten} ghi (${x.tang}) nhưng thật ở tầng ${d.tang.khoa}`);
    if (d.tang.bac > c.tang.bac) L(`${c.file}:${c.line} ${c.ten} (${c.tang.ten}) lấy instance ${x.ten} của tầng trên ${d.tang.ten}`);
    if (!goi.includes(x.ten)) L(`${c.file}:${c.line} ${c.ten}: "Lấy instance từ" ghi ${x.ten} nhưng code không gọi DF.${x.ten}`);
  }
  if (!c.instRaw) L(`${c.file}:${c.line} ${c.ten}: thiếu dòng // Lấy instance từ: (ghi – nếu không có)`);
  if (c.tang.khoa === 'snowflake') {
    if (!c.sinhTu) L(`${c.file}:${c.line} ${c.ten}: Snowflake thiếu dòng // Sinh từ:`);
    if (!c.luat) L(`${c.file}:${c.line} ${c.ten}: Snowflake thiếu dòng // Luật nghiệp vụ giữ bên trong:`);
  }
  if (c.tang.khoa === 'base' && c.luat) L(`${c.file}:${c.line} ${c.ten}: Base có "Luật nghiệp vụ" → component này thuộc Snowflake`);
}

/* ── 7. Template: khung có slot, không dữ liệu ── */
for (const c of list.filter((x) => x.tang.khoa === 'template')) {
  for (const [k, v] of [['Chứa gì', c.chuaGi], ['Slot', c.slot.length], ['Dùng ở màn', c.dungO], ['Vì sao có', c.viSaoCo]]) if (!v) L(`${c.file}:${c.line} ${c.ten}: template thiếu dòng // ${k}:`);
  if (c.luat) L(`${c.file}:${c.line} ${c.ten}: template có "Luật nghiệp vụ" → template không chứa dữ liệu, luật thuộc Snowflake`);
  if (!c.fns.every((f) => f.startsWith('Tpl'))) L(`${c.file}:${c.line} ${c.ten}: hàm template đặt tên DF.Tpl…`);
  const slotCode = [...new Set([...c.code.matchAll(/data-slot="([a-z-]+)"/g)].map((m) => m[1]))];
  for (const x of c.slot) if (!slotCode.includes(x)) L(`${c.file}:${c.line} ${c.ten}: dòng Slot ghi "${x}" nhưng code không có data-slot="${x}"`);
  for (const x of slotCode) if (!c.slot.includes(x)) L(`${c.file}:${c.line} ${c.ten}: code có data-slot="${x}" nhưng dòng Slot không ghi`);
}
const TPL_FN = Object.fromEntries(list.filter((x) => x.tang.khoa === 'template').flatMap((c) => c.fns.map((f) => [f, c])));

/* ── 8. Màn: mỗi màn một file, chọn template, lấp slot ── */
for (const f of SCREEN_CHUNG) if (!exists(f)) L(`${f}: thiếu file phụ trợ chung của màn`);
for (const f of screenFiles()) {
  const h = screenHead(f);
  if (!/^handoff\/screens\/(scr-\d\d-[a-z0-9-]+|cai-dat)\.js$/.test(f)) L(`${f}: tên file màn phải là scr-xx-ten.js (hoặc cai-dat.js)`);
  for (const [k, v] of [['Template', h.template], ['Instance dùng', h.instance], ['Preset', h.preset]]) if (!v) L(`${f}: đầu file thiếu dòng "${k}:"`);
  if (!h.ma) L(`${f}: không ghi vào DF.AppScreens`);
  if (h.tpl.length !== 1) L(`${f}: màn phải gọi đúng một template DF.Tpl…( (đang gọi ${h.tpl.length ? h.tpl.join(', ') : 'không cái nào'})`);
  for (const t of h.tpl) { if (!TPL_FN[t]) L(`${f}: gọi DF.${t} không có trong design-system/snowflake/templates`); else if (!h.template.includes('DF.' + t)) L(`${f}: dòng Template không ghi DF.${t}`); }
}
for (const f of files('handoff', ['.js'])) {
  const txt = read(f);
  for (const m of txt.matchAll(/\bDF\.([A-Z][a-z]\w*)\s*=(?!=)/g)) if (!/^App/.test(m[1])) L(`${f}:${dongCua(txt, m.index)} màn tự định nghĩa component DF.${m[1]} (component đặt ở design-system)`);
}
{ const v = read('handoff/app/view.js'); for (const m of v.matchAll(/\bDF\.(Tpl\w*)\s*\(/g)) L(`handoff/app/view.js:${dongCua(v, m.index)} view.js chỉ điều phối, không gọi template DF.${m[1]} (template do file màn chọn)`); }

/* ── 4. CSS: mỗi rule có class của chính tầng ── */
for (const t of TANG) for (const f of files(t.thuMuc, ['.css'])) {
  const css = read(f).replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '));
  for (const m of css.matchAll(/([^{}@]+)\{[^{}]*\}/g)) {
    const sel = m[1].trim(); if (!sel || /^(from|to|\d+%)/.test(sel)) continue;
    for (const one of sel.split(',')) {
      const own = lopTrong(one).some((x) => x.tienTo === t.tienTo) || one.includes(t.tienTo + '-"');
      if (!own) L(`${f}:${dongCua(css, m.index + m[0].indexOf(one.trim()))} rule "${one.trim()}" không có class ${t.tienTo}- của tầng ${t.ten}: tầng này đang định nghĩa class tầng khác`);
    }
  }
}

/* ── 5. Màn, trang không tạo class mới ── */
const daCo = new Set();
for (const t of TANG) for (const f of files(t.thuMuc, ['.js', '.css'])) lopTrong(read(f)).forEach((x) => daCo.add(x.lop));
const ngoai = [...files('handoff', ['.js', '.css', '.html']), ...files('platform', ['.js', '.css', '.html'])];
for (const f of ngoai) {
  const txt = read(f);
  for (const { lop, tienTo, index } of lopTrong(txt)) {
    if (tienTo === 'df') { L(`${f}:${dongCua(txt, index)} còn class cũ .${lop}`); continue; }
    if (!daCo.has(lop)) L(`${f}:${dongCua(txt, index)} dùng class .${lop} không có trong design-system (màn không tự định nghĩa component)`);
  }
  if (f.startsWith('handoff/') && f.endsWith('.js')) for (const m of txt.matchAll(/class="((?:ds|sf|tpl)-[a-z0-9_-]+)/g))
    W(`${f}:${dongCua(txt, m.index)} màn tự viết markup class .${m[1]} thay vì gọi DF.* (nên có hàm trong design-system)`);
}

/* ── 6. platform/index.html nạp đúng thứ tự tầng ── */
const IDX = 'platform/index.html';
const html = read(IDX);
const bac = (u) => {
  if (u.includes('design-system/tokens/')) return 0;
  if (u.includes('design-system/base/icons.js')) return 1;
  if (u.includes('design-system/base/')) return 2;
  if (u.includes('design-system/snowflake/components/')) return 3;
  if (u.includes('design-system/snowflake/templates/')) return 4;
  if (u.includes('../handoff/')) return 5;
  return 6;
};
for (const [kind, re] of [['CSS', /<link rel="stylesheet" href="([^"]+)"/g], ['JS', /<script src="([^"]+)"/g]]) {
  const urls = [...html.matchAll(re)].map((m) => m[1]).filter((u) => !/^(https?:)?\/\//.test(u));
  urls.forEach((u, i) => {
    if (!exists('platform/' + u)) L(`${IDX}: ${kind} ${u} không có file`);
    if (i && bac(u) < bac(urls[i - 1])) L(`${IDX}: ${kind} ${u} nạp sau ${urls[i - 1]} — sai thứ tự tầng (token → base → snowflake → template → handoff → platform)`);
  });
  const ext = kind === 'CSS' ? '.css' : '.js';
  for (const t of TANG) for (const f of files(t.thuMuc, [ext])) if (!urls.some((u) => u === '../' + f)) L(`${IDX}: chưa nạp ${f}`);
  if (kind === 'CSS' && !urls.includes('../' + TOKENS)) L(`${IDX}: chưa nạp ${TOKENS}`);
}
{ /* Màn: nạp đủ, sau state.js, trước view.js; phụ trợ chung trước file màn */
  const urls = [...html.matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]);
  const at = (f) => urls.indexOf('../' + f);
  const st = at('handoff/app/state.js'), vw = at('handoff/app/view.js');
  const tat = [...SCREEN_CHUNG, ...screenFiles()];
  for (const f of tat) { const i = at(f); if (i < 0) { L(`${IDX}: chưa nạp ${f}`); continue; } if (i < st || (vw >= 0 && i > vw)) L(`${IDX}: ${f} phải nạp sau handoff/app/state.js, trước handoff/app/view.js`); }
  const chung = Math.max(...SCREEN_CHUNG.map(at)); for (const f of screenFiles()) if (at(f) >= 0 && at(f) < chung) L(`${IDX}: ${f} nạp trước phụ trợ chung (${SCREEN_CHUNG.join(', ')})`);
}

/* ── Kết quả ── */
const dem = TANG.map((t) => t.ten + ' ' + list.filter((c) => c.tang === t).length).join(' · ');
console.log('check-tang · ' + list.length + ' component (' + dem + ')');
canhBao.forEach((m) => console.log('  CẢNH BÁO: ' + m));
loi.forEach((m) => console.log('  LỖI: ' + m));
console.log('KẾT QUẢ check-tang: ' + loi.length + ' lỗi, ' + canhBao.length + ' cảnh báo');
process.exit(loi.length ? 1 : 0);
