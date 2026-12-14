/* Dayflow · SCR-04 Chọn hạn (bottom sheet) — TN01, F1.1.3, F1.4.4.
   Template: Bottom Sheet (DF.TplBottomSheet), đặt trong slot overlay của màn nền. Lấp slot: sheet = Bottom Sheet "Chọn hạn" (Date Picker + ô giờ) · notices do view.js truyền.
   Instance dùng: Bottom Sheet (base), Date Picker (base, warningText "Việc sẽ hiện là quá hạn" do màn truyền). Ô giờ sửa được còn THIẾU COMPONENT (.app-time).
     Phần cố định của template: Scrim (base).
   Preset: SCR-04 / CHUA_CO_HAN, DA_CO_HAN, NGAY_DA_QUA, THEM_GIO. */
(function (g) {
  const DF = g.DF;
  const C = DF.AppCore;
  const esc = DF.esc;

  function render(app, lop) {
    const p = app.UI.picker, sel = p.due, m = p.month;
    const first = new Date(m.y, m.m, 1), start = (first.getDay() + 6) % 7, n = new Date(m.y, m.m + 1, 0).getDate(), prevN = new Date(m.y, m.m, 0).getDate();
    const days = [];
    for (let i = 0; i < start; i++) days.push({ label: prevN - start + 1 + i, type: 'outside' });
    for (let i = 1; i <= n; i++) { const s = C.iso(new Date(m.y, m.m, i)), k = C.diff(s, C.TODAY); days.push({ label: i, type: k < 0 ? 'past' : k === 0 ? 'today' : 'default', selected: s === sel }); }
    for (let i = 1; days.length % 7; i++) days.push({ label: i, type: 'outside' });
    const shortcuts = app.dueShortcuts().map(([label, s]) => { const x = C.d(s); return { label, date: C.DOW[x.getDay()] + ', ' + x.getDate() + '/' + (x.getMonth() + 1), icon: label === 'Hôm nay' ? 'sun' : 'calendar', selected: s === sel }; });
    if (p.had) shortcuts.push({ label: 'Bỏ hạn', date: '', icon: 'x' });
    const past = !!sel && C.diff(sel, C.TODAY) < 0, hasTime = p.time !== null && p.time !== undefined;
    const content = DF.DatePicker({ month: 'Tháng ' + (m.m + 1) + ', ' + m.y, days, shortcuts, time: hasTime ? 'set' : 'none', timeValue: p.time || '09:00',
      status: past ? 'warning' : 'none', warningText: past ? 'Việc sẽ hiện là quá hạn' : '' }) +
      /* THIẾU COMPONENT: ô chọn giờ sửa được (Date Picker chỉ hiện chip giờ) */
      (hasTime ? '<input class="app-time" type="time" value="' + esc(p.time) + '" aria-label="Giờ" data-app-input="dueTime">' : '');
    const sheet = DF.BottomSheet({ title: 'Chọn hạn', content, footerLabel: 'Xong', attrs: { 'data-app-sheet': 'due', 'data-empty': sel ? null : 'true' } });
    return DF.TplBottomSheet({ scrimAttrs: { 'data-app-scrim': 'sheet' }, notices: lop.notices, sheet });
  }

  DF.AppScreens['SCR-04'] = { code: 'SCR-04', ten: 'Chọn hạn', template: 'tpl-bottom-sheet', render };
})(typeof window !== 'undefined' ? window : globalThis);
