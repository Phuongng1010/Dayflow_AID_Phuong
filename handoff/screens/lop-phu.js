/* Dayflow · Màn (tầng Screen) — lớp phủ chồng lên mọi màn: thông báo (snackbar MSG-08/10/13, toast MSG-03/11), menu, hộp thoại.
   Không chọn template riêng: view.js đặt thông báo vào slot notices (của màn, hoặc của Bottom Sheet khi sheet đang mở),
   menu và hộp thoại vào slot overlay của template màn.
   Instance dùng: Snackbar (base), Menu (base), Dialog (base), Scrim (base).
   Preset có lớp phủ (lúc mở): thông báo SCR-01 / DA_XOA_MSG_08 · SCR-02 / DA_LUU_MSG_03 · SCR-03 / LOI_MSG_02 · SCR-07 / MO_LAI_MSG_11, DA_XOA_MSG_13 · SCR-10 / DA_XOA_HOAN_TAC;
     menu SCR-02 / MENU_UU_TIEN · SCR-03 / MENU · SCR-07 / MENU; hộp thoại SCR-06 / XOA_NHAN_MSG_06 · SCR-07 / XAC_NHAN_MSG_12 · SCR-10 / THAY_BAN_NHAP_MSG_21.
   Xuất: DF.AppLayers = { notices(app), menu(app), dialog(app) } */
(function (g) {
  const DF = g.DF;
  const C = DF.AppCore;

  /* Snackbar có Hoàn tác (đếm ngược 5 giây) và toast (có thể có "Xem") */
  function notices(app) {
    const UI = app.UI;
    return (UI.snack ? DF.Snackbar({ action: 'undo', message: UI.snack.text, seconds: Math.max(1, Math.ceil((UI.snack.until - app.nowMs()) / 1000)), attrs: { 'data-app': 'snack' } }) : '') +
      (UI.toast ? DF.Snackbar({ action: UI.toast.view ? 'view' : 'none', message: UI.toast.text, actionLabel: UI.toast.view ? 'Xem' : undefined, attrs: { 'data-app': 'toast' } }) : '');
  }

  /* Menu: Ưu tiên (SCR-02, SCR-03), ⋯ Đã xong (SCR-07), ⋯ Chi tiết (SCR-03), chip lọc kèm (SCR-09). Scrim trong suốt để chạm ra ngoài đóng menu */
  function menu(app) {
    const UI = app.UI, m = UI.menu; if (!m) return '';
    let items, pos = 'top-right';
    if (m.kind === 'prio') { items = [3, 2, 1, 0].map((p) => ({ label: C.PR[p], icon: 'flag', iconColor: ['neutral', 'blue', 'amber', 'red'][p], selected: m.cur === p })); pos = m.ctx === 'add' ? 'add' : 'detail-prio'; }
    else if (m.kind === 'done') items = [{ label: 'Xoá tất cả việc đã xong', icon: 'trash-2', type: app.doneTasks().length ? 'danger' : 'default', disabled: !app.doneTasks().length }];
    else if (m.kind === 'detail') items = [{ label: 'Xoá việc', icon: 'trash-2', type: 'danger', disabled: !(UI.detail && UI.detail.id) }];
    else if (m.kind === 's-status') { items = ['all', 'open', 'done'].map((k) => ({ label: C.ST[k], selected: UI.search.status === k })); pos = 'search'; }
    else if (m.kind === 's-label') { items = app.S.labels.length ? app.sortedLabels().map((l) => ({ label: l.name, icon: 'tag', selected: UI.search.labels.includes(l.id) })) : [{ label: 'Chưa có nhãn', disabled: true }]; pos = 'search'; }
    else if (m.kind === 's-prio') { items = [3, 2, 1, 0].map((p) => ({ label: C.PR[p], icon: 'flag', iconColor: ['neutral', 'blue', 'amber', 'red'][p], selected: UI.search.prios.includes(p) })); pos = 'search'; }
    else return '';
    return DF.Scrim({ tone: 'clear', attrs: { 'data-app-scrim': 'clear' } }) + '<div class="app-menu" data-pos="' + pos + '" data-kind="' + m.kind + '">' + DF.Menu({ items, attrs: { 'data-app-menu': m.kind } }) + '</div>';
  }

  /* Hộp thoại xác nhận / cảnh báo: MSG-06, MSG-07, MSG-12, MSG-21 (chữ do state truyền) */
  function dialog(app) {
    const gd = app.UI.dialog; if (!gd) return '';
    return DF.Scrim({ attrs: { 'data-app-scrim': 'dialog' } }) + '<div class="app-center">' + DF.Dialog({ type: gd.type, title: gd.title, body: gd.body, confirmLabel: gd.ok, cancelLabel: gd.cancel || 'Huỷ', attrs: { 'data-msg': gd.msg } }) + '</div>';
  }

  DF.AppLayers = { notices, menu, dialog };
})(typeof window !== 'undefined' ? window : globalThis);
