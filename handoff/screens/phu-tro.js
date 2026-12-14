/* Dayflow · Màn (tầng Screen) — phần dùng chung của các file màn. Không phải component: chỉ là hàm phụ ghép dữ liệu vào DF.*.
   Xuất:
     DF.AppScreens = {}   sổ màn: mã → { code, ten, template, render(app, lop) }. Mỗi file scr-xx-ten.js tự ghi vào.
     DF.AppScreenKit      hàm phụ: row (dòng việc: Task Row / Swipe Action), labelsOf, color, stack, gap, PRIO, tabBar (prop Tab Bar)
   Cần nạp trước: design-system (base → snowflake → templates), ../app/state.js. Nạp trước mọi file scr-*.js, cai-dat.js, lop-phu.js. */
(function (g) {
  const DF = g.DF;
  const C = DF.AppCore;
  const esc = DF.esc;
  const PRIO = ['none', 'low', 'medium', 'high'];
  const color = (i) => DF.LABEL_COLORS[i] || 'neutral';
  const labelsOf = (app, ids, max = 3) => ids.slice(0, max).map((id) => app.lab(id)).filter(Boolean).map((l) => ({ name: l.name, color: color(l.color) }));
  /* Khối xếp dọc trong nội dung màn (class .app-, app.css) */
  const stack = (html) => '<div class="app-stack">' + html + '</div>';
  const gap = (html) => '<div class="app-gap">' + html + '</div>';

  /* ===== Dòng việc (Task Row / Swipe Action), dùng ở SCR-01, SCR-07, SCR-09 ===== */
  function row(app, t, o = {}) {
    const UI = app.UI, isDone = t.status === 'DONE', ing = !!app.CT[t.id], q = o.q || '';
    const over = !isDone && app.overdue(t);
    const due = !isDone && t.due ? (over ? 'Quá hạn · ' : '') + C.dueLabel(t.due, t.time) : '';
    const doneAt = isDone ? 'Xong lúc ' + t.doneTime + (o.showDay && t.doneDay !== C.TODAY ? ' · ' + C.dueLabel(t.doneDay) : '') : '';
    const labels = labelsOf(app, t.labels);
    const kw = q ? C.matchText(t.title, q) : '';
    const props = { id: t.id, title: t.title, completion: isDone ? 'done' : ing ? 'checked' : 'open', overdue: over, priority: PRIO[t.prio] || 'none', due, doneAt, late: isDone && !!t.late,
      labels, showLabels: labels.length > 0, showNote: !!t.note, highlighted: !!kw, keyword: kw };
    if (UI.swipe === t.id && !ing) return DF.SwipeAction({ direction: 'left', task: props });
    let html = DF.TaskRow(props);
    /* THIẾU COMPONENT: Task Row chưa có dòng phụ "đoạn ghi chú có phần khớp" (k210). Chèn tối giản vào cuối phần nội dung. */
    if (q && !kw && C.hits(t.note, q).length) html = html.replace(/<\/div><\/article>$/, snippet(t.note, q) + '</div></article>');
    return html;
  }
  function snippet(text, q) {
    const src = [...String(text)], h = C.hits(text, q); let out = '', i = 0;
    h.forEach(([a, b]) => { out += esc(src.slice(i, a).join('')) + '<mark class="app-snippet__hit">' + esc(src.slice(a, b).join('')) + '</mark>'; i = b; });
    return '<p class="app-snippet">' + out + esc(src.slice(i).join('')) + '</p>';
  }

  /* Prop của Tab Bar trong Tab Screen: tab đang mở, badge Hôm nay tối đa "99+" (BR-29) */
  const tabBar = (app) => ({ activeTab: app.S.tab, todayCount: Math.min(app.todayCount(), 100) > 99 ? '99+' : app.todayCount() });

  DF.AppScreens = {};
  DF.AppScreenKit = { PRIO, color, labelsOf, stack, gap, row, snippet, tabBar };
})(typeof window !== 'undefined' ? window : globalThis);
