#!/usr/bin/env python3
"""Sinh các file prototype từ một nguồn duy nhất: prototype/tn02-hoan-thanh-mo-lai.html (engine).

Chạy ở gốc Dayflow/:  python3 scripts/build-prototype.py

Sinh ra (không sửa tay các file này):
  - prototype/dayflow-prototype.html      : engine với TN=0, trang gộp TN01–TN03 có menu chọn luồng (artifact chính)
  - prototype/tn01-quan-ly-task.html      : engine với TN=1 (artifact TN01)
  - prototype/tn03-xem-loc-tim-kiem.html  : engine với TN=3 (artifact TN03)
  - prototype/assets/app.css              : CSS của engine + phần riêng cho screens/
  - prototype/assets/app.js               : lõi engine (dữ liệu đọc từ data/*.json) + panel màn riêng
                                             (scripts/prototype-screen-panel.js)
"""
from pathlib import Path
import re, sys

ROOT = Path(__file__).resolve().parent.parent
P = ROOT / 'prototype'
ENGINE = P / 'tn02-hoan-thanh-mo-lai.html'
PANEL = ROOT / 'scripts' / 'prototype-screen-panel.js'

SCREEN_CSS = '''
/* ---------- Thêm cho file màn riêng ---------- */
[hidden]{display:none!important}
html,body{margin:0}
.back{display:inline-flex;align-items:center;gap:6px;min-height:36px;color:var(--fg-2);text-decoration:none;font-size:13px;font-weight:500}
.back:hover{color:var(--fg)}
.top .meta-line{margin:6px 0 0;font-size:13px;color:var(--fg-2)}
.boot-err{position:absolute;inset:44px 0 0 0;display:grid;place-items:center;padding:24px;text-align:center;color:var(--p-text2);font-size:14px}
.boot-err code{background:var(--p-trail);padding:2px 6px;border-radius:6px}
a.try{display:inline-flex;align-items:center;text-decoration:none;color:var(--fg)}
.step .lbl{font-weight:500}
.step .why{display:block;color:var(--fg-2);font-size:12.5px}
'''

SEED_FROM_DATA = '''let DATA=null; /* data/*.json, nạp trong boot() */
function seed(){ const c=JSON.parse(JSON.stringify(DATA)); return {tab:'today',labels:c.labels,tasks:c.tasks,everHad:true,
  pref:{today:{labels:[],prios:[],sort:'due'},upcoming:{labels:[],prios:[],sort:'due'},all:{labels:[],prios:[],sort:'due'}},
  collapse:{today:null,all:null},draft:null,archive:c.drafts,storageFull:false}; }
'''


def cut(s, start, end):
    a = s.index(start)
    b = s.index(end, a)
    return s[:a], s[a:b], s[b:]


def main():
    src = ENGINE.read_text(encoding='utf-8')
    if 'const TN=2;' not in src:
        sys.exit('Engine phải có dòng "const TN=2;"')

    # 1. Artifact TN01, TN03: cùng engine, chỉ đổi TN và tiêu đề
    for tn, name, title in ((0, 'dayflow-prototype.html', 'Dayflow Prototype'),
                            (1, 'tn01-quan-ly-task.html', 'Dayflow TN01 Prototype'),
                            (3, 'tn03-xem-loc-tim-kiem.html', 'Dayflow TN03 Prototype')):
        out = src.replace('const TN=2;', f'const TN={tn};', 1).replace(
            '<title>Dayflow TN02 Prototype</title>', f'<title>{title}</title>', 1)
        (P / name).write_text(out, encoding='utf-8')

    # 2. CSS
    css = re.search(r'<style>\n(.*?)</style>', src, re.S).group(1)
    css = re.sub(r'^/\* Layout:.*?\*/', '/* SINH TỰ ĐỘNG bởi scripts/build-prototype.py từ prototype/tn02-hoan-thanh-mo-lai.html. Không sửa tay. */', css, count=1, flags=re.S)
    (P / 'assets' / 'app.css').write_text(css.rstrip() + '\n' + SCREEN_CSS, encoding='utf-8')

    # 3. JS: lõi engine tới hết "Trạng thái mẫu", bỏ panel artifact
    js = re.search(r'<script>\n(.*?)</script>', src, re.S).group(1)
    core = js[:js.index('/* ============ Panel ============ */')]
    core = core.replace('const TN=2;', 'const TN=(window.SCREEN&&window.SCREEN.tn)||2;', 1)
    # seed() nội tuyến → đọc từ data/*.json
    before, _, after = cut(core, 'function seed(){', 'let S=seed(), seq=100;')
    core = before + SEED_FROM_DATA + after.replace('let S=seed(), seq=100;', 'let S=null, seq=100;', 1)
    head = ('/* SINH TỰ ĐỘNG bởi scripts/build-prototype.py từ prototype/tn02-hoan-thanh-mo-lai.html. Không sửa tay.\n'
            '   Dùng chung cho screens/*.html. Mỗi màn khai báo window.SCREEN = {id, title, tn, flow, states:{key:{label, why, refs, run, after}}}\n'
            '   rồi nạp file này. Trong run() có thể gọi PRESET[\'tên-trạng-thái\']() để dùng lại trạng thái mẫu của artifact. */\n')
    (P / 'assets' / 'app.js').write_text(head + core + PANEL.read_text(encoding='utf-8'), encoding='utf-8')
    print('Đã sinh: dayflow-prototype.html, tn01-quan-ly-task.html, tn03-xem-loc-tim-kiem.html, assets/app.css, assets/app.js')


if __name__ == '__main__':
    main()
