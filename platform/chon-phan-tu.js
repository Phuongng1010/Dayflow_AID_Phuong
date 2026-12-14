/* Dayflow · Chọn phần tử trên máy (Inspect, ngăn Truy nguồn): selector của phần tử trên máy → khoá nguồn.
   Phần hình thức trưng bày: chỉ phục vụ nút "Chọn phần tử trên máy" của trang. Dữ liệu nguồn (DOCS, T, preset → khoá) ở ../handoff/flows/nguon.js.
   Cần nạp sau ../handoff/flows/nguon.js (DF.SOURCES). Gắn thêm vào DF.SOURCES: elements, elementKeys(el, app, root). */
(function (g) {
  const DF = g.DF;
  const SRC = DF.SOURCES, uniq = SRC.uniq;

  /* ===== Nguồn theo thành phần: chép data-t / data-tn của engine prototype (select(), dòng ~1878), đổi selector sang component DF.* =====
     [selector, khoá, tên]. Chạm một phần tử: đi từ phần tử lên cha, gặp selector nào trước thì lấy. */
  const ELEMENTS = [
    ['.sf-swipe-action__button[data-action="delete"]', 's224 h210 f66 dx9 s42', 'Nút Xoá lộ ra khi vuốt trái'],
    ['.app-detail__head .ds-checkbox', 's307 h31 h108 h196 q124', 'Ô tròn hoàn thành ở Chi tiết'],
    ['.sf-task-row[data-completion="done"] .ds-checkbox', 'h219 h144 dd10 u61', 'Ô tròn đầy: bỏ tích để mở lại'],
    ['.sf-task-row .ds-checkbox', 'h206 h31 h32 h57 q112 u61 h271', 'Ô tròn hoàn thành'],
    ['.app-snippet', 'k210', 'Đoạn ghi chú có phần khớp'],
    ['.sf-task-row__content', 's176 s283 h211', 'Chạm để mở Chi tiết'],
    ['.sf-task-row', 'u69 h207 h211 s283', 'Dòng việc'],
    ['.ds-section-header[data-app="collapse"]', 'k32 k232 s69 k312 r188', 'Nhóm Quá hạn (thu gọn / mở rộng)'],
    ['[data-app-screen="SCR-07"] .ds-section-header', 'h218 h35 dd9 q134', 'Tiêu đề nhóm theo ngày + số việc'],
    ['[data-app-screen="SCR-09"] .ds-section-header', 'k255 k256 k39 dk10', 'Nhóm "Chưa xong" / "Đã xong"'],
    ['.ds-section-header', 'k232 k312 r131', 'Tiêu đề nhóm'],
    ['.sf-filter-bar__sort', 'f137 ds9 k244 x_sortbtn', 'Nút sắp xếp ghi tên'],
    ['.sf-filter-bar__clear', 'k231 k164 dl9 r141', '"Xoá lọc" cuối thanh chip'],
    ['.sf-filter-bar__chips .ds-chip', 'k231 dl10 k163', 'Chip bộ lọc (tên giá trị)'],
    ['.sf-filter-bar', 'k231 k67 dl9 f132 r141 f163', 'Thanh chip bộ lọc'],
    ['.ds-fab', 'k234 s120 s281 p119 u54', 'Nút "+"'],
    ['.sf-tab-bar__item[data-tab="done"]', 'h197 dd9', 'Tab Đã xong'],
    ['.sf-tab-bar__item[data-tab="today"]', 'k40 r117', 'Tab Hôm nay có badge'],
    ['.sf-tab-bar', 'k236 k219 u77', 'Tab bar'],
    ['.sf-header[data-type="list"] [aria-label="Tìm kiếm"]', 'k221 k198 f145', 'Nút Tìm kiếm'],
    ['.sf-header__filter', 'k220 k152 f130', 'Nút Lọc (chấm báo khi đang lọc)'],
    ['.sf-header[data-type="list"] [aria-label="Cài đặt"]', 's286 s287 x_settings', 'Nút Cài đặt'],
    ['.sf-header[data-type="list"]', 'k230', 'Header SCR-01'],
    ['.sf-header[data-type="done"] [aria-label="Thêm"]', 'h217 h178 dc9', 'Menu ⋯ Đã xong'],
    ['.sf-header[data-type="done"]', 'h217', 'Header Đã xong'],
    ['.sf-header[data-type="detail"] [aria-label="Quay lại"]', 's181 s41 s187 s188', 'Nút Quay lại'],
    ['.sf-header[data-type="detail"] [aria-label="Thêm"]', 's314 f70', 'Menu ⋯'],
    ['.sf-header__autosave', 's40 p64', 'Trạng thái tự lưu'],
    ['.app-menu[data-kind="done"] .ds-menu__item', 'h178 h188 dc9 q154', '"Xoá tất cả việc đã xong"'],
    ['.app-menu[data-kind="detail"] .ds-menu__item', 's224 s234 f70 p163', 'Xoá trong menu ⋯'],
    ['.app-menu[data-kind="prio"]', 's297 s36 s311', 'Menu Ưu tiên 4 mức'],
    ['.app-menu[data-kind^="s-"]', 'k254 k39 dk11 f147 x_smenu', 'Lọc kèm'],
    ['.sf-error-state', 'k122 x_loaderr', 'Màn lỗi tải danh sách'],
    ['.ds-skeleton-list', 'k63', 'DANG_TAI · Skeleton 3 dòng'],
    ['.sf-empty-state[data-type="first-run"]', 'k64 k113', 'MSG-15 · Người mới'],
    ['.sf-empty-state[data-type="all-done-today"]', 'k65 k114 k296', 'MSG-16 · Hết việc Hôm nay'],
    ['.sf-empty-state[data-type="upcoming-empty"]', 'k65 k297', 'MSG-17 · Hết việc Sắp tới'],
    ['.sf-empty-state[data-type="all-empty"]', 'k65 k298', 'MSG-18 · Hết việc Tất cả'],
    ['.sf-empty-state[data-type="no-done-yet"]', 'h151 h257', 'MSG-14 · Chưa có việc nào xong'],
    ['.sf-empty-state[data-type="filter-no-result"]', 'f133 k68 k299', 'MSG-19 · Không có việc nào khớp'],
    ['.sf-empty-state[data-type="search-no-result"]', 'k257 k209 k300 dk12 r167', 'MSG-20 · Không có kết quả'],
    ['.sf-quick-add-sheet__input', 's295 s33 s143 f53', 'Ô tiêu đề'],
    ['.sf-quick-add-sheet .ds-field__helper', 's397 s142', 'MSG-01'],
    ['.sf-quick-add-sheet__draft-tag', 's300 s84 p200', 'Nhãn "Bản nháp"'],
    ['.sf-quick-add-sheet .ds-field__counter', 's295 s143', 'Bộ đếm ký tự'],
    ['.sf-quick-add-sheet__chips .ds-chip:nth-child(1)', 's296 s133 f54 p135 p123', 'Chip Hạn'],
    ['.sf-quick-add-sheet__chips .ds-chip:nth-child(2)', 's297 s36 f54', 'Chip Ưu tiên'],
    ['.sf-quick-add-sheet__chips .ds-chip:nth-child(3)', 's298 s134 f54 s37', 'Chip Nhãn'],
    ['[aria-label="Mở chi tiết"]', 's299 s136 f58 p141', 'Icon Mở rộng'],
    ['.sf-quick-add-sheet__footer .ds-button', 's301 s123 s124 s125 p121', 'Nút Lưu'],
    ['.sf-quick-add-sheet', 's291 dt9', 'SCR-02 Thêm nhanh'],
    ['.ds-keyboard__key[data-accent]', 's124 s142 p121', 'Phím Xong trên bàn phím'],
    ['[data-app-screen="SCR-09"] .ds-keyboard', 'k199', 'Bàn phím bật sẵn'],
    ['.ds-keyboard', 's121 p119', 'Bàn phím bật sẵn'],
    ['[data-app-scrim="add"]', 's126 s82 f56', 'Chạm ra ngoài để đóng'],
    ['.ds-date-picker__note', 's321 p202 s35', 'Ghi chú ngày đã qua'],
    ['.ds-date-picker__shortcut', 's320 p137', 'Lối tắt'],
    ['.ds-date-picker__row', 's322', 'Thêm giờ'],
    ['.app-time', 's322', 'Thêm giờ'],
    ['.ds-date-picker__grid', 's321 s35', 'Lịch tháng'],
    ['.ds-date-picker__month', 's321 s35', 'Lịch tháng'],
    ['[data-app-sheet="due"] .ds-bottom-sheet__footer', 's324', 'Nút Xong'],
    ['[data-app-sheet="due"]', 's316 s133', 'SCR-04 Chọn hạn'],
    ['.sf-label-combobox__create', 's330 s134 f79 dn9 dn10 p139', 'Dòng "Tạo nhãn …"'],
    ['.sf-label-combobox .ds-text-field', 's330 f78 dn9', 'Ô tìm hoặc tạo nhãn'],
    ['.sf-label-combobox[data-mode="limit"]', 's400 s144', 'MSG-04'],
    ['.sf-label-combobox[data-mode="app-limit"]', 's401 s145', 'MSG-05'],
    ['.sf-label-combobox__options', 's331 s37', 'Danh sách nhãn'],
    ['[data-app-sheet="labels"] .ds-bottom-sheet__done', 's332 f80', 'Nút Xong'],
    ['[data-app-sheet="labels"]', 's326', 'SCR-05 Chọn nhãn'],
    ['.sf-multi-select-list[data-type="labels"]', 'k242 k167 k37 r139', 'Nhãn · chọn nhiều'],
    ['.sf-multi-select-list[data-type="priority"]', 'k243 k37 r139', 'Ưu tiên · chọn nhiều'],
    ['.app-sort', 'k244 k36 ds9 f137 r151', 'Sắp xếp · radio'],
    ['[data-app="f-reset"]', 'k245', 'Đặt lại'],
    ['[data-app-sheet="filter"] .ds-bottom-sheet__footer', 'k246 k155 k157 f131 f132 dl11', 'Nút "Xem {n} việc"'],
    ['[data-app-sheet="filter"] .ds-bottom-sheet__header .ds-icon-button', 'k157', 'Đóng: giữ bộ lọc cũ'],
    ['[data-app-sheet="filter"]', 'k238 k153', 'SCR-08 Bộ lọc & sắp xếp'],
    ['.app-search .ds-text-field__cancel', 'k252 k39', 'Nút Huỷ đóng màn'],
    ['.app-search .ds-text-field__clear', 'k252 k211', 'Nút ✕ xoá từ khoá'],
    ['.app-search', 'k252 k38', 'Ô tìm kiếm'],
    ['[data-app="s-clearf"]', 'k254', '"Xoá lọc" lọc kèm'],
    ['.app-chips', 'k254 k39 dk11 f147 x_smenu', 'Lọc kèm'],
    ['[data-app-screen="SCR-09"] .app-empty', 'k253 k72 f145', 'Gợi ý ban đầu (CHUA_NHAP)'],
    ['.app-detail__title', 's308 s33 s40 s41', 'Tiêu đề'],
    ['[data-app-input="dNote"] .ds-field__counter', 's34', 'Bộ đếm ghi chú'],
    ['[data-app-input="dNote"]', 's309 s34', 'Ghi chú'],
    ['.app-detail__done', 'h108 q126 x_donetime', '"Đã hoàn thành lúc {giờ}"'],
    ['[data-field="due"]', 's310 s133', 'Hạn'],
    ['[data-field="prio"]', 's311 s36', 'Ưu tiên'],
    ['[data-field="labels"]', 's312 s37', 'Nhãn'],
    ['.app-meta', 's313 s44 p151', 'Thông tin tạo / sửa'],
    ['.app-detail', 's303 f84', 'SCR-03 Chi tiết việc'],
    ['[data-app="labelmgr"]', 's286 s263 p177', 'Cài đặt → Nhãn'],
    ['[data-app="drafts"]', 's287 s38', 'Cài đặt → Bản nháp'],
    ['.app-palette', 's342 s37 x_palette', 'Bảng 12 màu'],
    ['.sf-settings-row[data-type="label"] .ds-color-swatch', 's342 s37 x_palette', 'Chấm màu nhãn'],
    ['.sf-settings-row[data-type="label"] [aria-label="Xoá"]', 's340 s402 s43 p181', 'Xoá nhãn'],
    ['.sf-settings-row[data-type="label-editing"]', 's339 s274 s275 p179', 'Đổi tên inline'],
    ['.app-edit .ds-field__helper', 's405 s274', 'MSG-09'],
    ['.sf-settings-row[data-type="label"]', 's338 p177', 'Danh sách nhãn'],
    ['[data-app-screen="SCR-06"] .app-empty', 's341 s242', 'Màn trống SCR-06'],
    ['.sf-settings-row[data-type="draft"] .sf-settings-row__restore', 's349 s406 f89', 'Chạm để khôi phục'],
    ['.sf-settings-row[data-type="draft"] [aria-label="Xoá"]', 's350 x_draftdel', 'Xoá bản nháp'],
    ['.sf-settings-row[data-type="draft"]', 's348', 'Danh sách bản nháp'],
    ['[data-app-screen="SCR-10"] .app-empty', 's351', 'Màn trống SCR-10'],
    ['[data-app-screen="CAI_DAT"]', 'x_settings s286 s287', 'Cài đặt (chưa có mã SCR)']
  ].map(([sel, keys, name]) => ({ sel, keys: keys.split(' '), name }));

  /* Khoá nguồn của một phần tử trên máy. Snackbar, toast, hộp thoại lấy khoá đang có trong state. Không khớp → null. */
  function elementKeys(el, app, root) {
    for (let x = el; x && x !== root && x.nodeType === 1; x = x.parentNode) {
      if (app && x.matches('[data-app="snack"]') && app.UI.snack) return { keys: uniq(app.UI.snack.refs || []), name: 'Snackbar hoàn tác', el: x };
      if (app && x.matches('[data-app="toast"]') && app.UI.toast) return { keys: uniq(app.UI.toast.refs || []), name: 'Thông báo', el: x };
      if (app && x.matches('.ds-dialog') && app.UI.dialog) return { keys: uniq(app.UI.dialog.refs || []), name: 'Hộp thoại ' + (app.UI.dialog.msg || ''), el: x };
      const hit = ELEMENTS.find((e) => x.matches(e.sel));
      if (hit) return { keys: uniq(hit.keys), name: hit.name, el: x };
    }
    return null;
  }

  SRC.elements = ELEMENTS;
  SRC.elementKeys = elementKeys;
})(typeof window !== 'undefined' ? window : globalThis);
