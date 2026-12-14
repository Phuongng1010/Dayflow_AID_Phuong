/* Dayflow · SCR-03 Chi tiết việc — TN01, F1.4 (tự lưu BR-07, MSG-02, MSG-03), F2.1.6.
   Template: Full Screen (DF.TplFullScreen). Lấp slot: header = Header detail (Đã lưu / Đang lưu…) · content = ô tích + tiêu đề, ghi chú, dòng Hạn / Ưu tiên / Nhãn, giờ tạo · notices, overlay do view.js truyền.
   Instance dùng: Header (snowflake), Checkbox (base), Text Field (base), Settings Row navigation (snowflake). Tiêu đề nhiều dòng còn THIẾU COMPONENT (textarea .app-detail__title).
   Preset: SCR-03 / VIEC_DA_TAO, CHUA_CO_TIEU_DE, VIEC_DA_XONG, DANG_TU_LUU, LOI_MSG_02, MENU. */
(function (g) {
  const DF = g.DF;
  const C = DF.AppCore;
  const esc = DF.esc;
  const K = DF.AppScreenKit;

  function render(app, lop) {
    const D = app.UI.detail, created = !!D.id, t = created ? app.S.tasks.find((x) => x.id === D.id) : null, isDone = !!(t && t.status === 'DONE');
    const fieldRow = (key, icon, title, value) => DF.SettingsRow({ type: 'navigation', icon, title, value, attrs: { 'data-field': key } });
    const content = '<div class="app-detail">' +
      '<div class="app-detail__head">' + DF.Checkbox({ priority: isDone ? 'none' : K.PRIO[D.prio], completion: isDone ? 'done' : 'open', disabled: !created, label: (isDone ? 'Bỏ đánh dấu hoàn thành ' : 'Đánh dấu hoàn thành ') + D.title }) +
      /* THIẾU COMPONENT: ô tiêu đề nhiều dòng sửa tại chỗ (Detail Title) */
      '<textarea class="app-detail__title" rows="2" maxlength="200" placeholder="Tên công việc" aria-label="Tiêu đề" data-app-input="dTitle">' + esc(D.title) + '</textarea></div>' +
      (isDone ? '<p class="app-detail__done">' + DF.icon('check-circle', 16) + 'Đã hoàn thành lúc ' + esc(t.doneTime) + '</p>' : '') +
      DF.TextField({ label: 'Ghi chú', value: D.note, placeholder: 'Thêm ghi chú', showHelperText: false, showCounter: true, maxLength: 2000, attrs: { 'data-app-input': 'dNote' } }) +
      '<div class="app-fields">' +
      fieldRow('due', 'calendar', 'Hạn', D.due ? C.dueLabel(D.due, D.time) : 'Thêm hạn') +
      fieldRow('prio', 'flag', 'Ưu tiên', D.prio ? C.PR[D.prio] : 'Không') +
      fieldRow('labels', 'tag', 'Nhãn', D.labels.length ? K.labelsOf(app, D.labels).map((l) => l.name).join(', ') : 'Thêm nhãn') + '</div>' +
      (created ? '<p class="text-caption app-meta">Tạo lúc ' + esc(t.created) + ' · Sửa lúc ' + esc(t.updated) + '</p>' : '<p class="text-caption app-meta">Việc sẽ được tạo khi bạn nhập tên.</p>') +
      '</div>';
    return DF.TplFullScreen({ header: DF.Header({ type: 'detail', autosave: D.saving ? 'processing' : 'completed' }), content,
      notices: lop.notices, overlay: lop.overlay, time: lop.time, attrs: lop.attrs });
  }

  DF.AppScreens['SCR-03'] = { code: 'SCR-03', ten: 'Chi tiết việc', template: 'tpl-full-screen', render };
})(typeof window !== 'undefined' ? window : globalThis);
