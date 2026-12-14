/* Dayflow · Đọc design system theo tầng. Dùng chung cho check-tang.mjs, check-token.mjs, dung-o-dau.mjs.
   Node thuần, không cài gói. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const rel = (p) => path.relative(ROOT, p);
export const read = (p) => fs.readFileSync(path.isAbsolute(p) ? p : path.join(ROOT, p), 'utf8');
export const exists = (p) => fs.existsSync(path.isAbsolute(p) ? p : path.join(ROOT, p));

/* Tầng, từ dưới lên. Tầng trên được dùng tầng dưới hoặc cùng tầng, không bao giờ dùng ngược lên. */
export const TANG = [
  { ten: 'Base', khoa: 'base', thuMuc: 'design-system/base', tienTo: 'ds', bac: 1 },
  { ten: 'Snowflake', khoa: 'snowflake', thuMuc: 'design-system/snowflake/components', tienTo: 'sf', bac: 2 },
  { ten: 'Template', khoa: 'template', thuMuc: 'design-system/snowflake/templates', tienTo: 'tpl', bac: 3 }
];
export const TOKENS = 'design-system/tokens/tokens.css';
/* Màn (tầng Screen): mỗi màn một file, chọn template, lấp slot. Phụ trợ chung nạp trước các file màn */
export const SCREENS = 'handoff/screens';
export const SCREEN_CHUNG = ['handoff/screens/phu-tro.js', 'handoff/screens/lop-phu.js'];
export const screenFiles = () => files(SCREENS, ['.js']).filter((f) => !SCREEN_CHUNG.includes(f));
/* Thứ tự nạp app cho script chạy bằng vm (dung-o-dau, test): design system theo tầng → luồng → state → màn → view → preset */
export function appNap() {
  return [...TANG.flatMap((t) => [...files(t.thuMuc, ['icons.js']), ...files(t.thuMuc, ['.js']).filter((f) => !f.endsWith('icons.js'))]),
    'handoff/flows/luong.js', 'handoff/app/state.js', ...SCREEN_CHUNG, ...screenFiles(), 'handoff/app/view.js', 'handoff/app/presets.js'];
}
/* Đọc dòng đầu file màn: // hoặc /* … Template: … Instance dùng: … Preset: … */
export function screenHead(f) {
  const txt = read(f); const head = (txt.match(/^\/\*[\s\S]*?\*\//) || [''])[0];
  const lay = (k) => { const m = head.match(new RegExp(k + ':\\s*([\\s\\S]*?)(?=\\n\\s*[A-ZÀ-Ỹ][^:\\n]{2,30}:|\\*\\/)')); return m ? m[1].replace(/\s+/g, ' ').trim() : ''; };
  const ma = (txt.match(/DF\.AppScreens(?:\['([^']+)'\]|\.([A-Z_]+))\s*=/) || []);
  return { file: f, head, template: lay('Template'), instance: lay('Instance dùng'), preset: lay('Preset'), ma: ma[1] || ma[2] || '',
    tpl: [...new Set([...txt.matchAll(/\bDF\.(Tpl[A-Z]\w*)\s*\(/g)].map((m) => m[1]))] };
}
export const tangTheoTienTo = (p) => TANG.find((t) => t.tienTo === p);
export const tangTheoKhoa = (k) => TANG.find((t) => t.khoa === k);

/* Liệt kê file (đệ quy), bỏ _archive, _generated */
export function files(dir, ext) {
  const abs = path.join(ROOT, dir); if (!fs.existsSync(abs)) return [];
  const out = [];
  (function walk(d) {
    for (const n of fs.readdirSync(d).sort()) {
      const p = path.join(d, n);
      if (fs.statSync(p).isDirectory()) { if (!/^(_archive|_generated|node_modules)$/.test(n)) walk(p); continue; }
      if (!ext || ext.some((e) => n.endsWith(e))) out.push(rel(p));
    }
  })(abs);
  return out;
}
export const fileTang = (f) => TANG.find((t) => f === t.thuMuc || f.startsWith(t.thuMuc + '/'));

/* Class theo tầng: ds-…, sf-…, tpl-… (kể cả element __…). Không bắt biến CSS (--…) */
export const RE_LOP = /(?<![\w-])(ds|sf|tpl|df)-[a-z0-9]+(?:-[a-z0-9]+)*(?:__[a-z0-9]+(?:-[a-z0-9]+)*)?/g;
export const lopTrong = (text) => [...text.matchAll(RE_LOP)].map((m) => ({ lop: m[0], tienTo: m[1], index: m.index }));
export const dongCua = (text, index) => text.slice(0, index).split('\n').length;
export const hoCua = (lop) => lop.replace(/__.*/, '');

/* Đọc khối component trong file JS của một tầng.
   Đầu mỗi component:
     // Component: <Tên> · DF.<Hàm>[, DF.<Hàm> (element)] · .<lớp> | –
     // Sinh từ: …                       (Snowflake: bắt buộc)
     // Lấy instance từ: Tên (base), Tên (snowflake) | –
     // Luật nghiệp vụ giữ bên trong: …  (Snowflake: bắt buộc)
     // Vì sao ở Base: … · // Ghi chú: …
     Template thêm: // Chứa gì: … · // Slot: a, b, c · // Dùng ở màn: SCR-xx, … · // Vì sao có: …
   Khối code của component kéo tới đầu component kế tiếp. */
export function components() {
  const list = [];
  for (const t of TANG) for (const f of files(t.thuMuc, ['.js'])) {
    if (f.endsWith('/icons.js')) continue;
    const lines = read(f).split('\n');
    const heads = [];
    lines.forEach((l, i) => { if (/^\s*\/\/ Component: [^\s·]/.test(l)) heads.push(i); });
    heads.forEach((h, n) => {
      const meta = {}; let j = h;
      for (; j < lines.length && /^\s*\/\/ /.test(lines[j]); j++) {
        const m = lines[j].match(/^\s*\/\/ ([^:]+):\s?(.*)$/); if (m) meta[m[1].trim()] = m[2].trim();
      }
      const end = n + 1 < heads.length ? heads[n + 1] : lines.length;
      const parts = meta['Component'].split(' · ').map((s) => s.trim());
      const fns = [...(parts[1] || '').matchAll(/DF\.([A-Za-z_]\w*)/g)].map((m) => m[1]);
      const lop = (parts[2] || '–').replace(/^\./, '');
      const inst = meta['Lấy instance từ'] && meta['Lấy instance từ'] !== '–'
        ? [...meta['Lấy instance từ'].matchAll(/([A-Z][A-Za-z]+) \((base|snowflake|template)\)/g)].map((m) => ({ ten: m[1], tang: m[2] })) : [];
      list.push({ ten: parts[0], fns, lop, tang: t, file: f, line: h + 1, sinhTu: meta['Sinh từ'] || '', inst, instRaw: meta['Lấy instance từ'] || '',
        luat: meta['Luật nghiệp vụ giữ bên trong'] || '', viSao: meta['Vì sao ở Base'] || '', ghiChu: meta['Ghi chú'] || '',
        chuaGi: meta['Chứa gì'] || '', slot: meta['Slot'] ? meta['Slot'].split(',').map((x) => x.trim()).filter(Boolean) : [], dungO: meta['Dùng ở màn'] || '', viSaoCo: meta['Vì sao có'] || '',
        code: lines.slice(j, end).join('\n'), codeStart: j + 1 });
    });
  }
  return list;
}

/* DF.<Hàm> → component định nghĩa nó */
export function fnMap(list) { const m = {}; list.forEach((c) => c.fns.forEach((f) => { m[f] = c; })); return m; }
/* Các DF.<Hàm>( được gọi trong một đoạn code (chỉ hàm viết hoa: component) */
export const goiTrong = (code) => [...new Set([...code.matchAll(/\bDF\.([A-Z]\w*)\s*\(/g)].map((m) => m[1]))];

/* Đọc tokens.css: tên biến → nhóm (Primitive, Semantic, Dimension, Typography, Shadow) */
export function tokens() {
  const css = read(TOKENS); const map = {}; let nhom = '';
  for (const l of css.split('\n')) {
    const c = l.match(/\/\*\s*─+\s*([A-Za-zÀ-ỹ ]+)/);
    if (c) { const t = c[1].trim(); nhom = /Primitive/.test(t) ? 'Primitive' : /Semantic/.test(t) ? 'Semantic' : /Dimension/.test(t) ? 'Dimension' : /Typography/.test(t) ? 'Typography' : /Effect|Shadow/.test(t) ? 'Shadow' : /Text style/.test(t) ? 'Text style' : t; }
    const d = l.match(/^\s*(--[a-z0-9-]+)\s*:/); if (d) map[d[1]] = nhom;
  }
  return map;
}
