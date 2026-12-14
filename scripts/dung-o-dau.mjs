/* Dayflow · Manifest "dùng ở đâu": component → tầng → sinh từ luồng nào → lấy instance từ → dùng ở màn nào.
   Chạy: node scripts/dung-o-dau.mjs   → ghi design-system/_generated/dung-o-dau.md (file máy sinh, không sửa tay).
   Nguồn:
   - Dòng đầu component trong design-system (// Component:, // Sinh từ:, // Lấy instance từ:).
   - Chỗ gọi DF.<Hàm>( trong handoff/ (màn, app).
   - Đầu file màn handoff/screens/*.js (Template, Instance dùng) → bảng Màn → template.
   - Dựng thật mọi preset SCR-xx / TEN của handoff/app (vm, không cần trình duyệt), xem class component nào hiện trên màn nào
     (tính cả component lồng bên trong, ví dụ Checkbox trong Task Row). */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { ROOT, TANG, read, files, components, dongCua, appNap, screenFiles, screenHead } from './lib/ds.mjs';

const list = components();

/* 1. Chỗ gọi trực tiếp trong handoff/ */
const goi = {};
for (const f of files('handoff', ['.js'])) {
  const txt = read(f);
  for (const m of txt.matchAll(/\bDF\.([A-Za-z_]\w*)\b/g)) {
    (goi[m[1]] = goi[m[1]] || []).push(path.basename(f) + ':' + dongCua(txt, m.index));
  }
}

/* 2. Dựng mọi preset, gom class theo màn */
const nap = appNap();
const win = { console, setTimeout, clearTimeout, setInterval: () => 0, clearInterval() {}, navigator: {} };
win.window = win; win.document = { getElementById: () => null, querySelectorAll: () => [] };
const ctx = vm.createContext(win);
for (const f of nap) vm.runInContext(read(f), ctx, { filename: f });
const DF = win.DF;
/* Hẹn giờ giả: dựng preset, rồi chạy một lượt các hẹn giờ đang chờ (vd đọc dữ liệu xong → màn lỗi LOI_TAI) và dựng lại */
let hen = [];
const app = DF.AppCore.create({ timers: { set: (fn) => { hen.push(fn); return hen.length; }, clear() {} }, now: () => 1e12 });
const hien = {}; /* class → { màn → số preset } */
const manTpl = {}; /* mã màn (theo file màn) → { template, preset: Set } */
for (const p of DF.AppPresets.list) {
  hen = [];
  DF.AppPresets.apply(app, p.key);
  const html = DF.AppView.render(app);
  const cho = hen; hen = []; cho.forEach((fn) => { try { fn(); } catch (e) { /* bỏ qua */ } });
  const html2 = DF.AppView.render(app);
  for (const k of [DF.AppView.pageOf(app), DF.AppView.sheetOf(app)].filter(Boolean)) { const o = (manTpl[k] = manTpl[k] || { template: DF.AppScreens[k].template, preset: new Set() }); o.preset.add(p.key); }
  const man = p.key.split(' / ')[0];
  const lop = new Set();
  for (const m of (html + html2).matchAll(/class="([^"]+)"/g)) m[1].split(/\s+/).forEach((c) => lop.add(c));
  lop.forEach((c) => { const o = (hien[c] = hien[c] || {}); o[man] = (o[man] || 0) + 1; });
}
const tongPreset = DF.AppPresets.list.length;

/* 3. Bảng */
const luong = (s) => [...new Set((s.match(/\b(?:F\d\.\d(?:\.\d)?(?:–F?\d\.\d\.\d)?|UC-\d\d)\b/g) || []))].join(', ') || '–';
const man = (c) => {
  if (c.lop === '–') return '–';
  const o = hien[c.lop]; if (!o) return '**chưa hiện ở preset nào**';
  return Object.keys(o).sort().map((k) => k + ' (' + o[k] + ')').join(', ');
};
const goiO = (c) => { const g = c.fns.flatMap((f) => goi[f] || []); if (!g.length) return '–';
  const byFile = {}; g.forEach((x) => { const [f, l] = x.split(':'); (byFile[f] = byFile[f] || []).push(l); });
  return Object.entries(byFile).map(([f, ls]) => f + ' ' + ls.join(', ')).join(' · '); };
const cell = (s) => String(s || '–').replace(/\|/g, '\\|');

const out = [];
out.push('# Component dùng ở đâu');
out.push('');
out.push('> File máy sinh bởi `scripts/dung-o-dau.mjs`. **Không sửa tay.** Sửa dòng đầu component trong `design-system/` rồi chạy lại `node scripts/dung-o-dau.mjs` (hoặc `scripts/chay-kiem-tra.sh`).');
out.push('');
out.push('- **Luồng:** mã F/UC lấy từ dòng `// Sinh từ:`.');
out.push('- **Gọi trực tiếp ở:** dòng có `DF.<Hàm>` trong `handoff/`.');
out.push('- **Hiện ở màn:** dựng thật ' + tongPreset + ' preset của `handoff/app/presets.js` (lúc mở và sau một lượt hẹn giờ), đếm số preset của từng màn có class component (kể cả lồng trong component khác).');
out.push('');
for (const t of TANG) {
  const ds = list.filter((c) => c.tang === t);
  out.push('## ' + t.ten + ' (`' + t.tienTo + '-`, `' + t.thuMuc + '/`)');
  out.push('');
  if (!ds.length) { out.push('Chưa có component.'); out.push(''); continue; }
  if (t.khoa === 'template') {
    out.push('| Template | Hàm | Class | Chứa gì | Phần cố định lấy instance từ | Slot | Dùng ở màn (khai báo) | Gọi trực tiếp ở | Hiện ở màn (số preset) |');
    out.push('| --- | --- | --- | --- | --- | --- | --- | --- | --- |');
    for (const c of ds) out.push('| ' + [c.ten, c.fns.map((f) => '`DF.' + f + '`').join(', '), '`.' + c.lop + '`', c.chuaGi, cell(c.instRaw), c.slot.join(', '), c.dungO, goiO(c), man(c)].map(cell).join(' | ') + ' |');
    out.push('');
    continue;
  }
  out.push('| Component | Hàm | Class | Luồng | Lấy instance từ | Gọi trực tiếp ở | Hiện ở màn (số preset) |');
  out.push('| --- | --- | --- | --- | --- | --- | --- |');
  for (const c of ds) out.push('| ' + [c.ten, c.fns.map((f) => '`DF.' + f + '`').join(', '), c.lop === '–' ? '–' : '`.' + c.lop + '`', luong(c.sinhTu), cell(c.instRaw), goiO(c), man(c)].map(cell).join(' | ') + ' |');
  out.push('');
}
/* Màn → template: khai báo ở đầu file màn, đối chiếu với lúc dựng preset (màn nền + sheet đang mở) */
out.push('## Màn → template (`handoff/screens/`)');
out.push('');
out.push('Mỗi màn một file, chọn một template rồi lấp slot. Cột "Template khi dựng" lấy từ lúc dựng thật mọi preset (màn nền theo `pageOf`, sheet theo `sheetOf` của `handoff/app/view.js`).');
out.push('');
out.push('| Màn | File | Template (đầu file) | Template khi dựng | Số preset hiện màn này | Instance dùng (đầu file) |');
out.push('| --- | --- | --- | --- | --- | --- |');
for (const f of screenFiles()) {
  const h = screenHead(f), d = manTpl[h.ma];
  out.push('| ' + [h.ma, '`' + f.replace('handoff/screens/', '') + '`', h.tpl.map((x) => '`DF.' + x + '`').join(', '), d ? '`.' + d.template + '`' : '**chưa hiện ở preset nào**', d ? d.preset.size : 0, h.instance].map(cell).join(' | ') + ' |');
}
out.push('');
out.push('## Sinh từ (nguyên văn)');
out.push('');
for (const c of list.filter((x) => x.sinhTu)) out.push('- **' + c.ten + '** (' + c.tang.ten + '): ' + c.sinhTu);
out.push('');

const dich = path.join(ROOT, 'design-system/_generated/dung-o-dau.md');
fs.mkdirSync(path.dirname(dich), { recursive: true });
fs.writeFileSync(dich, out.join('\n'));
const chuaHien = list.filter((c) => c.lop !== '–' && !hien[c.lop]).map((c) => c.ten);
console.log('dung-o-dau · ' + list.length + ' component, ' + tongPreset + ' preset → design-system/_generated/dung-o-dau.md');
if (chuaHien.length) console.log('  Chưa hiện ở preset nào: ' + chuaHien.join(', '));
