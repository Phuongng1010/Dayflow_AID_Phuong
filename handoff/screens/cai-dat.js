/* Dayflow · Cài đặt (chưa có mã SCR, mã màn trong app: CAI_DAT) — TN01, F1.5: lối vào Nhãn (SCR-06) và Bản nháp (SCR-10).
   Template: Full Screen (DF.TplFullScreen). Lấp slot: header = Header sub-page "Cài đặt" · content = 2 dòng Settings Row navigation · notices, overlay do view.js truyền.
   Instance dùng: Header (snowflake), Settings Row (snowflake).
   Preset: SCR-06 / CAI_DAT. */
(function (g) {
  const DF = g.DF;
  const K = DF.AppScreenKit;

  function render(app, lop) {
    const S = app.S;
    return DF.TplFullScreen({ header: DF.Header({ type: 'sub-page', title: 'Cài đặt' }),
      content: K.gap(DF.SettingsRow({ type: 'navigation', icon: 'tag', title: 'Nhãn', value: String(S.labels.length), attrs: { 'data-app': 'labelmgr' } }) +
        DF.SettingsRow({ type: 'navigation', icon: 'pencil', title: 'Bản nháp', value: String(S.archive.length), attrs: { 'data-app': 'drafts' } })),
      notices: lop.notices, overlay: lop.overlay, time: lop.time, attrs: lop.attrs });
  }

  DF.AppScreens.CAI_DAT = { code: 'CAI_DAT', ten: 'Cài đặt', template: 'tpl-full-screen', render };
})(typeof window !== 'undefined' ? window : globalThis);
