/* Dayflow · SCR-02 Thêm nhanh (bottom sheet) — TN01, F1.1 (UC-01, BR-01 MSG-01, BR-06, BR-28).
   Template: Bottom Sheet (DF.TplBottomSheet), đặt trong slot overlay của màn nền. Lấp slot: sheet = Quick-Add Sheet · below = Keyboard · notices do view.js truyền.
   Scrim của template mang data-app-scrim="add" (chạm ra ngoài → đóng, giữ bản nháp).
   Instance dùng: Quick-Add Sheet (snowflake), Keyboard (base). Phần cố định của template: Scrim (base).
   Preset: SCR-02 / TRONG, CO_CHIP_MAC_DINH, DANG_GO, CO_CHIP, BAN_NHAP, LOI_MSG_01, BO_DEM_180, BO_DEM_200, DA_LUU_MSG_03, MENU_UU_TIEN, TRUOC_MO_RONG. */
(function (g) {
  const DF = g.DF;
  const C = DF.AppCore;
  const K = DF.AppScreenKit;

  function render(app, lop) {
    const a = app.UI.add, ok = a.title.trim().length > 0, len = a.title.length;
    /* Bộ đếm ≥ 200 chưa có trạng thái đỏ trong component (ghi ở thieu-component.md) */
    const sheet = DF.QuickAddSheet({ value: a.title, draft: !!a.isDraft, status: a.err && !ok ? 'error' : 'none', showCounter: len >= 180,
      due: a.due ? C.dueLabel(a.due, a.time) : '', priority: a.prio ? C.PR[a.prio] : '', label: K.labelsOf(app, a.labels).map((l) => l.name).join(', '),
      attrs: { 'data-app-sheet': 'add', 'data-max': len >= 200 ? 'true' : null } });
    return DF.TplBottomSheet({ scrimAttrs: { 'data-app-scrim': 'add' }, notices: lop.notices, sheet, below: DF.Keyboard() });
  }

  DF.AppScreens['SCR-02'] = { code: 'SCR-02', ten: 'Thêm nhanh', template: 'tpl-bottom-sheet', render };
})(typeof window !== 'undefined' ? window : globalThis);
