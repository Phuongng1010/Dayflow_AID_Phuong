/* Dayflow · Kiểm token của component.
   Chạy: node scripts/check-token.mjs   (exit 1 nếu có lỗi)
   Kiểm:
   1. CSS / JS component (Base, Snowflake, Template, handoff/app) không đọc thẳng biến Primitive.
      Component chỉ đọc Semantic, Dimension, Typography, Shadow.
   2. Mọi var(--…) dùng đều khai báo trong tokens.css, hoặc là biến cục bộ khai báo trong cùng file.
      var() ghép chuỗi trong JS ('--color-background-support-' + màu + '-pale') phải khớp ít nhất một token.
   3. Cảnh báo (không lỗi): token khai báo mà không ai dùng (không component, app hay token khác đọc). */
import { TANG, TOKENS, read, files, dongCua, tokens } from './lib/ds.mjs';

const loi = [], canhBao = [];
const TK = tokens();
const ten = Object.keys(TK);
const dung = new Set();

/* Token đọc token khác (Semantic → Primitive) và class .text-* trong tokens.css cũng tính là dùng */
const tkCss = read(TOKENS);
for (const m of tkCss.matchAll(/var\((--[a-z0-9-]+)/g)) dung.add(m[1]);

const nguon = [
  ...TANG.flatMap((t) => files(t.thuMuc, ['.css', '.js'])),
  ...files('handoff/app', ['.css', '.js'])
];
for (const f of nguon) {
  const txt = read(f).replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '));
  const cucBo = new Set([...txt.matchAll(/(?:^|[;{\s])(--[a-z0-9-]+)\s*:/g)].map((m) => m[1]));
  /* var(--tên) tĩnh */
  for (const m of txt.matchAll(/var\((--[a-z0-9-]+)(['"]?)/g)) {
    const v = m[1], line = dongCua(txt, m.index);
    if (m[2] === "'" || m[2] === '"') {
      /* ghép chuỗi: 'var(--a-' + x + '-b)' */
      const rest = txt.slice(m.index + m[0].length);
      const suf = (rest.match(/^\s*\+[^+]+\+\s*['"]([a-z0-9-]*)\)/) || [])[1];
      if (suf === undefined) { canhBao.push(`${f}:${line} var(${v}… ghép chuỗi, không đọc được phần sau`); continue; }
      const re = new RegExp('^' + v.replace(/-/g, '\\-') + '[a-z0-9-]+' + suf.replace(/-/g, '\\-') + '$');
      const khop = ten.filter((n) => re.test(n));
      if (!khop.length) loi.push(`${f}:${line} var(${v}…${suf}) không khớp token nào trong tokens.css`);
      khop.forEach((n) => { dung.add(n); if (TK[n] === 'Primitive') loi.push(`${f}:${line} var(${v}…${suf}) khớp token Primitive ${n}`); });
      continue;
    }
    dung.add(v);
    if (cucBo.has(v) && !(v in TK)) continue;
    if (!(v in TK)) { loi.push(`${f}:${line} var(${v}) không khai báo trong tokens.css hay trong file`); continue; }
    if (TK[v] === 'Primitive') loi.push(`${f}:${line} var(${v}) là Primitive: component chỉ đọc Semantic / Dimension / Typography / Shadow`);
  }
}

const khongDung = ten.filter((n) => !dung.has(n));
const theoNhom = {};
khongDung.forEach((n) => { (theoNhom[TK[n]] = theoNhom[TK[n]] || []).push(n); });

console.log('check-token · ' + ten.length + ' token khai báo, ' + nguon.length + ' file component / app');
Object.entries(theoNhom).forEach(([g, l]) => console.log('  CẢNH BÁO: ' + l.length + ' token ' + g + ' khai báo mà không ai dùng: ' + l.join(', ')));
canhBao.forEach((m) => console.log('  CẢNH BÁO: ' + m));
loi.forEach((m) => console.log('  LỖI: ' + m));
console.log('KẾT QUẢ check-token: ' + loi.length + ' lỗi, ' + (khongDung.length + canhBao.length) + ' cảnh báo (' + khongDung.length + ' token không dùng)');
process.exit(loi.length ? 1 : 0);
