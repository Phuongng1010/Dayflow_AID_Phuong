/* Dayflow · Snowflake (tầng sf-) — component riêng Dayflow: biết dữ liệu hoặc luật của Dayflow (việc, nhãn, ưu tiên, hạn, bản nháp, lọc).
   Ghép từ Base (ds-). Chỉ dùng tầng dưới (token, icon, Base) hoặc cùng tầng (Snowflake); không dùng tpl-.
   Class .sf-<họ>, element .sf-<họ>__<tên>, variant → data-<prop>. Thư mục theo tầng; luồng sinh ra component là metadata ở đầu mỗi component:
     // Component: · // Sinh từ: (luồng, bước, màn, SRS/BR) · // Lấy instance từ: · // Luật nghiệp vụ giữ bên trong:
   Cần nạp trước: ../../base/icons.js, ../../base/base.js. Ví dụ:
     DF.TaskRow({ title: 'Viết báo cáo', priority: 'high', due: 'Hôm nay, 10:00', labels: [{ name: 'Công việc', color: 'sage' }] })
     DF.Header({ type: 'list', title: 'Hôm nay', filterActive: true })
   Khung màn (thanh trạng thái, slot, Tab Bar + FAB) không ở đây: là template tpl- ở ../templates/ (đợt 2 thay DF.Screen). */
(function (g) {
  const DF = g.DF;
  const I = (n, s) => DF.icon(n, s);
  const esc = DF.esc, attr = DF.attr;

  // Component: Màu nhãn (hằng số) · DF.LABEL_COLORS · –
  // Sinh từ: BR-05 (12 màu nhãn) · F1.3.2 tạo nhãn tự gán màu kế tiếp (SCR-05), F1.5 đổi màu (SCR-06); chip nhãn ở mọi màn
  // Lấy instance từ: –
  // Luật nghiệp vụ giữ bên trong: 12 màu nhãn và thứ tự gán màu kế tiếp (BR-05)
  /* 12 màu nhãn (BR-05), thứ tự gán màu kế tiếp theo bảng Color Palette */
  DF.LABEL_COLORS = ['blue', 'lavender', 'sage', 'cream', 'mint', 'peach', 'rose', 'cyan', 'yellow', 'indigo', 'sand', 'neutral'];

  // Component: Priority Flag · DF.PriorityFlag · .sf-priority-flag
  // Sinh từ: F1.1.3 chọn Ưu tiên (BR-04) · SCR-02, SCR-03; dùng lại ở Dòng việc (SRS TN02 §7 #1) và SCR-08 (F3.1.2)
  // Lấy instance từ: –
  // Luật nghiệp vụ giữ bên trong: 4 mức ưu tiên Cao / Trung bình / Thấp / Không (BR-04), tên mức ở aria-label
  /* Priority Flag · priority high|medium|low|none */
  const PRIORITY_NAME = { high: 'Cao', medium: 'Trung bình', low: 'Thấp', none: 'Không' };
  DF.PriorityFlag = ({ priority = 'none' } = {}) =>
    '<span class="sf-priority-flag"' + attr({ 'data-priority': priority, role: 'img', 'aria-label': 'Ưu tiên ' + PRIORITY_NAME[priority] }) + '>' + I('flag', 16) + '</span>';

  // Component: Meta Item (element của Task Row) · DF.MetaItem · .sf-task-row__meta-item
  // Sinh từ: Dòng việc #3 dòng phụ (SRS TN02 §7) · SCR-01, SCR-07, SCR-09; hạn đỏ khi quá hạn, "Xong lúc", "Xong trễ" (BR-14, F2.2.1)
  // Lấy instance từ: –
  // Luật nghiệp vụ giữ bên trong: trạng thái dòng phụ: hạn quá hạn (error), Xong trễ (warning, BR-14)
  /* --task-row / Meta Item · status none|error|warning · icon · label */
  DF.MetaItem = ({ icon = 'calendar', label = 'Hôm nay, 10:00', status = 'none' } = {}) =>
    '<span class="sf-task-row__meta-item"' + attr({ 'data-status': status }) + '>' + I(icon, 16) + '<span>' + esc(label) + '</span></span>';

  // Component: Task Row · DF.TaskRow · .sf-task-row
  // Sinh từ: Dòng việc, thành phần dùng chung SCR-01, SCR-07, SCR-09 (SRS TN02 §7) · F2.1.1 ô tròn (BR-12, BR-13), F2.2.2 bỏ tích mở lại, F3.3.2 tô đậm phần khớp, F1.4 chạm mở SCR-03
  // Lấy instance từ: Checkbox (base), Chip (base), MetaItem (snowflake), PriorityFlag (snowflake)
  // Luật nghiệp vụ giữ bên trong: chọn dòng phụ theo trạng thái việc (chưa xong: hạn, đỏ khi quá hạn, cờ ưu tiên; đã xong: Xong lúc, Xong trễ), tô từ khoá tìm kiếm, nhãn đọc Hoàn thành / Mở lại (BR-12, BR-13, BR-14)
  /* Task Row · completion open|checked|done · overdue · highlighted (+ keyword) · showLabels · showNote
     title · priority · due · doneAt · late (Xong trễ) · labels [{name,color}] */
  DF.TaskRow = ({ title = 'Viết báo cáo tuần cho nhóm', completion = 'open', overdue = false, highlighted = false, keyword = '',
    priority = 'none', due = 'Hôm nay, 10:00', doneAt = '', late = false, labels = [{ name: 'Công việc', color: 'sage' }],
    showLabels = true, showNote = true, id, attrs = {} } = {}) => {
    let t = esc(title);
    if (highlighted && keyword) { const k = esc(keyword); const i = t.toLowerCase().indexOf(k.toLowerCase()); if (i >= 0) t = t.slice(0, i) + '<mark>' + t.slice(i, i + k.length) + '</mark>' + t.slice(i + k.length); }
    const meta = [];
    if (completion === 'done') {
      if (doneAt) meta.push(DF.MetaItem({ icon: 'check-circle', label: doneAt }));
      if (late) meta.push(DF.MetaItem({ icon: 'clock', label: 'Xong trễ', status: 'warning' }));
    } else if (due) meta.push(DF.MetaItem({ icon: 'calendar', label: due, status: overdue ? 'error' : 'none' }));
    if (completion !== 'done' && priority !== 'none') meta.push(DF.PriorityFlag({ priority }));
    if (showLabels) labels.forEach((l) => meta.push(DF.Chip({ type: 'label', label: l.name, color: l.color })));
    if (showNote) meta.push('<span role="img" aria-label="Có ghi chú" style="display:inline-flex">' + I('file-text', 16) + '</span>');
    return '<article class="sf-task-row"' + attr({ 'data-id': id, 'data-completion': completion, 'data-overdue': overdue, 'data-highlighted': highlighted, ...attrs }) + '>' +
      DF.Checkbox({ priority: completion === 'open' ? priority : 'none', completion, label: completion === 'open' ? 'Hoàn thành "' + title + '"' : 'Mở lại "' + title + '"' }) +
      '<div class="sf-task-row__content"><p class="sf-task-row__title">' + t + '</p>' +
      (meta.length ? '<div class="sf-task-row__meta">' + meta.join('') + '</div>' : '') + '</div></article>';
  };

  // Component: Swipe Action · DF.SwipeAction · .sf-swipe-action
  // Sinh từ: F1.2.1 vuốt trái lộ nút Xoá (UC-03, BR-09) · SCR-01. Hướng right: F2.1.1 vuốt phải > 40% (BR-12, SRS TN02 §7 Dòng việc #4), app chưa dùng
  // Lấy instance từ: TaskRow (snowflake)
  // Luật nghiệp vụ giữ bên trong: vuốt trái lộ Xoá (BR-09), vuốt phải lộ Xong (BR-12)
  /* Swipe Action · direction left (Xoá) | right (Xong) · task (props của Task Row) */
  DF.SwipeAction = ({ direction = 'left', task = { priority: 'high' } } = {}) =>
    '<div class="sf-swipe-action"' + attr({ 'data-direction': direction }) + '>' +
    (direction === 'left'
      ? '<button class="sf-swipe-action__button" type="button" data-action="delete">' + I('trash-2', 20) + '<span>Xoá</span></button>'
      : '<button class="sf-swipe-action__button" type="button" data-action="complete">' + I('check', 20) + '<span>Xong</span></button>') +
    DF.TaskRow(task) + '</div>';

  // Component: Header · DF.Header · .sf-header
  // Sinh từ: Header mọi màn · SCR-01 #1 list (SRS TN03 §7, F3.1.1, F3.3.1), SCR-07 #1 done (F2.3.1 menu ⋯), SCR-03 detail tự lưu (F1.4, BR-07), sub-page Cài đặt / SCR-06 / SCR-10 (F1.5)
  // Lấy instance từ: IconButton (base), Badge (base)
  // Luật nghiệp vụ giữ bên trong: list có Tìm, Lọc (chấm khi đang lọc), Cài đặt; done có menu ⋯; detail báo tự lưu Đã lưu / Đang lưu… (BR-07); sub-page có Quay lại. Không chuyển xuống Base vì các kiểu header gắn với màn và luật của Dayflow
  /* Header · type list|done|detail|sub-page · title · subtitle · filterActive · autosave completed|processing */
  DF.Header = ({ type = 'list', title, subtitle, filterActive = false, autosave = 'completed', attrs = {} } = {}) => {
    const a = attr({ 'data-type': type, ...attrs });
    if (type === 'list') return '<header class="sf-header"' + a + '><div class="sf-header__titles"><h1 class="sf-header__title">' + esc(title || 'Hôm nay') + '</h1><p class="sf-header__subtitle">' + esc(subtitle || 'Thứ Hai, 30 tháng 11') + '</p></div>' +
      '<div class="sf-header__actions">' + DF.IconButton({ type: 'ghost', icon: 'search', label: 'Tìm kiếm' }) +
      '<span class="sf-header__filter">' + DF.IconButton({ type: 'ghost', icon: 'filter', label: filterActive ? 'Lọc (đang lọc)' : 'Lọc' }) + (filterActive ? DF.Badge({ type: 'dot' }) : '') + '</span>' +
      DF.IconButton({ type: 'ghost', icon: 'settings', label: 'Cài đặt' }) + '</div></header>';
    if (type === 'done') return '<header class="sf-header"' + a + '><div class="sf-header__titles"><h1 class="sf-header__title">' + esc(title || 'Đã xong') + '</h1><p class="sf-header__subtitle">' + esc(subtitle || '12 việc') + '</p></div>' +
      '<div class="sf-header__actions">' + DF.IconButton({ type: 'ghost', icon: 'more-horizontal', label: 'Thêm' }) + '</div></header>';
    if (type === 'detail') return '<header class="sf-header"' + a + '>' + DF.IconButton({ type: 'ghost', icon: 'chevron-left', label: 'Quay lại' }) + '<span class="sf-header__spacer"></span>' +
      '<span class="sf-header__autosave" role="status"' + attr({ 'data-phase': autosave }) + '>' + I(autosave === 'completed' ? 'cloud' : 'rotate-ccw', 16) + (autosave === 'completed' ? 'Đã lưu' : 'Đang lưu…') + '</span>' +
      DF.IconButton({ type: 'ghost', icon: 'more-horizontal', label: 'Thêm' }) + '</header>';
    return '<header class="sf-header"' + a + '>' + DF.IconButton({ type: 'ghost', icon: 'chevron-left', label: 'Quay lại' }) + '<h1 class="sf-header__page-title">' + esc(title || 'Nhãn') + '</h1></header>';
  };

  // Component: Tab Bar · DF.TabBar · .sf-tab-bar
  // Sinh từ: tab bar SCR-01 #7 (SRS TN03 §7) · F2.3.1 mở tab Đã xong; khung mọi màn có thanh dưới
  // Lấy instance từ: Badge (base)
  // Luật nghiệp vụ giữ bên trong: 4 danh sách cố định của Dayflow (Hôm nay, Sắp tới, Tất cả, Đã xong), badge số việc trên tab Hôm nay. Chuyển từ Base lên vì biết danh sách của Dayflow
  /* Tab Bar · activeTab today|upcoming|all|done · todayCount (Badge trên tab Hôm nay) */
  const TABS = [['today', 'Hôm nay', 'sun'], ['upcoming', 'Sắp tới', 'calendar'], ['all', 'Tất cả', 'list'], ['done', 'Đã xong', 'check-circle']];
  DF.TabBar = ({ activeTab = 'today', todayCount = 3, attrs = {} } = {}) =>
    '<nav class="sf-tab-bar" role="tablist" aria-label="Danh sách"' + attr({ 'data-active-tab': activeTab, ...attrs }) + '>' + TABS.map(([k, l, ic]) =>
      '<button class="sf-tab-bar__item"' + attr({ type: 'button', role: 'tab', 'aria-selected': k === activeTab ? 'true' : 'false', 'aria-label': l, 'data-tab': k }) + '>' + I(ic, 22) +
      (k === 'today' && todayCount ? DF.Badge({ type: 'count', count: todayCount }) : '') + '</button>').join('') + '</nav>';

  // Component: Empty State · DF.EmptyState · .sf-empty-state
  // Sinh từ: SCR-01 người mới, hết việc từng danh sách, lọc không khớp (MSG-15…MSG-19) · SCR-07 chưa có việc xong (MSG-14) · SCR-09 không có kết quả (MSG-20)
  // Lấy instance từ: Button (base)
  // Luật nghiệp vụ giữ bên trong: 7 trường hợp rỗng của Dayflow, chữ MSG nguyên văn, nút Thêm việc / Xoá lọc theo trường hợp. Chuyển từ Base lên vì type là tình huống của Dayflow
  /* Empty State · type (7 trường hợp, nội dung theo MSG trong SRS) · keyword (cho search-no-result) */
  const EMPTY = {
    'first-run': { icon: 'inbox', hue: 'sage', heading: 'Bắt đầu bằng một việc nhỏ', body: 'Ghi lại việc bạn cần làm hôm nay.', action: ['primary', 'Thêm việc đầu tiên'] },
    'all-done-today': { icon: 'check-circle', hue: 'mint', heading: 'Bạn đã xong hết việc hôm nay!', action: ['secondary', 'Thêm việc'] },
    'upcoming-empty': { icon: 'calendar', hue: 'blue', heading: 'Chưa có việc nào sắp tới.', action: ['secondary', 'Thêm việc'] },
    'all-empty': { icon: 'list', hue: 'lavender', heading: 'Không còn việc nào đang chờ.', action: ['secondary', 'Thêm việc'] },
    'no-done-yet': { icon: 'check-circle', hue: 'cream', heading: 'Chưa có việc nào hoàn thành.', body: 'Việc bạn làm xong sẽ hiện ở đây' },
    'filter-no-result': { icon: 'filter', hue: 'neutral', heading: 'Không có việc nào khớp bộ lọc.', action: ['secondary', 'Xoá lọc'] },
    'search-no-result': { icon: 'search', hue: 'neutral', heading: 'Không tìm thấy việc nào cho "{q}"', body: 'Thử từ khoá khác hoặc kiểm tra chính tả' }
  };
  DF.EmptyState = ({ type = 'first-run', keyword = 'báo cáo', attrs = {} } = {}) => {
    const e = EMPTY[type];
    return '<div class="sf-empty-state"' + attr({ 'data-type': type, ...attrs }) + '>' +
      '<span class="sf-empty-state__icon" style="background:var(--color-background-support-' + e.hue + '-pale)">' + I(e.icon, 28) + '</span>' +
      '<div class="sf-empty-state__texts"><p class="sf-empty-state__heading">' + esc(e.heading.replace('{q}', keyword)) + '</p>' +
      (e.body ? '<p class="sf-empty-state__body">' + esc(e.body) + '</p>' : '') + '</div>' +
      (e.action ? DF.Button({ type: e.action[0], label: e.action[1] }) : '') + '</div>';
  };

  // Component: Error State · DF.ErrorState · .sf-error-state
  // Sinh từ: UC-08 E1 đọc dữ liệu thất bại · SCR-01 (trạng thái LOI)
  // Lấy instance từ: Button (base)
  // Luật nghiệp vụ giữ bên trong: chữ UC-08 E1 "Không tải được danh sách", nút Thử lại. Ở Snowflake vì dùng chung khung Empty State (Snowflake)
  /* Error State (UC-08 E1) */
  DF.ErrorState = () =>
    '<div class="sf-empty-state sf-error-state" role="alert"><span class="sf-empty-state__icon">' + I('alert-triangle', 28) + '</span>' +
    '<p class="sf-empty-state__heading">Không tải được danh sách</p>' + DF.Button({ type: 'secondary', label: 'Thử lại', showIcon: true, icon: 'rotate-ccw' }) + '</div>';

  // Component: Quick-Add Sheet · DF.QuickAddSheet · .sf-quick-add-sheet
  // Sinh từ: F1.1.1–F1.1.5 · SCR-02 (SRS TN01 §7) · UC-01, BR-01 (MSG-01), BR-06 chip mặc định, BR-28 bản nháp
  // Lấy instance từ: FieldHelper (base), Chip (base), IconButton (base), Button (base)
  // Luật nghiệp vụ giữ bên trong: MSG-01 khi để trống, 3 chip mặc định Hạn / Ưu tiên / Nhãn (BR-06), nút Lưu tắt khi trống, thẻ Bản nháp (BR-28), tối đa 200 ký tự
  /* Quick-Add Sheet · draft · filled · status none|error · showCounter · value
     · due / priority / label: giá trị đã chọn hiện trên chip (thêm trong code để flow hiện kết quả chọn) */
  DF.QuickAddSheet = ({ value = '', draft = false, status = 'none', showCounter = false, due = '', priority = '', label = '', maxLength = 200, attrs = {} } = {}) => {
    const filled = value.length > 0;
    return '<section class="sf-quick-add-sheet"' + attr({ role: 'dialog', 'aria-label': 'Thêm việc', 'data-draft': draft, 'data-filled': filled, 'data-status': status, ...attrs }) + '>' +
      '<input class="sf-quick-add-sheet__input"' + attr({ value, placeholder: 'Tên việc', 'aria-label': 'Tên việc', maxlength: maxLength, 'aria-invalid': status === 'error' ? 'true' : null }) + '>' +
      (status === 'error' ? DF.FieldHelper({ status: 'error', message: 'Vui lòng nhập tên công việc' }) : '') +
      '<div class="sf-quick-add-sheet__chips">' +
      (due ? DF.Chip({ type: 'value', filled: true, label: due, icon: 'calendar' }) : DF.Chip({ type: 'value', label: 'Hạn', icon: 'calendar' })) +
      (priority ? DF.Chip({ type: 'value', filled: true, label: priority, icon: 'flag' }) : DF.Chip({ type: 'value', label: 'Ưu tiên', icon: 'flag' })) +
      (label ? DF.Chip({ type: 'value', filled: true, label, icon: 'tag' }) : DF.Chip({ type: 'value', label: 'Nhãn', icon: 'tag' })) + '</div>' +
      '<div class="sf-quick-add-sheet__footer">' +
      (showCounter ? '<span class="ds-field__counter" style="margin-left:0">' + value.length + '/' + maxLength + '</span>' : '') +
      (draft ? '<span class="sf-quick-add-sheet__draft-tag">' + I('pencil', 14) + 'Bản nháp</span>' : '') +
      '<span class="sf-quick-add-sheet__spacer"></span>' +
      DF.IconButton({ type: 'ghost', icon: 'maximize-2', label: 'Mở chi tiết' }) +
      DF.Button({ type: 'primary', label: 'Lưu', disabled: !filled }) + '</div></section>';
  };

  // Component: Label Combobox · DF.LabelCombobox · .sf-label-combobox
  // Sinh từ: F1.3.1–F1.3.3 · SCR-05 (SRS TN01 §7) · BR-05 tối đa 3 nhãn (MSG-04), 20 nhãn (MSG-05)
  // Lấy instance từ: TextField (base), ColorDot (base), Option (base), FieldHelper (base)
  // Luật nghiệp vụ giữ bên trong: mỗi việc tối đa 3 nhãn (MSG-04), cả app tối đa 20 nhãn (MSG-05), tạo nhãn mới từ chữ đang gõ (BR-05)
  // Ghi chú: đợt 2 thêm showCreate, createDisabled: mode default / limit hiện dòng "Tạo nhãn …" ngay trên danh sách (khi chữ đang gõ không khớp nhãn nào). Trước đây màn cắt nút Tạo từ HTML mode create
  /* Label Combobox · mode default|create|limit|empty|app-limit · labels [{name,color,selected}] · query
     · showCreate (mode default|limit: thêm dòng "Tạo nhãn “{query}”" trên danh sách) · createDisabled (dòng Tạo bị tắt, vd đã đủ 3 nhãn) */
  const SAMPLE_LABELS = [{ name: 'Công việc', color: 'sage', selected: true }, { name: 'Cá nhân', color: 'blue' }, { name: 'Sức khoẻ', color: 'mint' }, { name: 'Học tập', color: 'lavender' }, { name: 'Gia đình', color: 'peach' }];
  DF.LabelCombobox = ({ mode = 'default', labels, query, showCreate = false, createDisabled = false, attrs = {} } = {}) => {
    const q = query != null ? query : (mode === 'create' || mode === 'app-limit' ? 'Gia đình' : '');
    let list = labels || SAMPLE_LABELS;
    if (mode === 'limit' && !labels) list = list.map((l, i) => ({ ...l, selected: i < 3 }));
    const maxed = list.filter((l) => l.selected).length >= 3;
    const search = DF.TextField({ type: 'search', value: mode === 'empty' ? '' : q, placeholder: 'Tìm hoặc tạo nhãn', showCancelButton: false });
    const create = (disabled) => '<button class="sf-label-combobox__create" type="button"' + (disabled ? ' disabled' : '') + '><span class="sf-label-combobox__plus">' + I('plus', 16) + '</span>Tạo nhãn “' + esc(q.trim()) + '”</button>';
    let body = '';
    if (mode === 'default' || mode === 'limit') body = (showCreate && q.trim() ? create(createDisabled) : '') + '<ul class="sf-label-combobox__options" role="listbox" aria-multiselectable="true">' +
      list.map((l) => DF.Option({ label: l.name, leading: DF.ColorDot({ size: 'md', color: l.color }), selected: l.selected, disabled: mode === 'limit' && maxed && !l.selected })).join('') + '</ul>' +
      (mode === 'limit' ? DF.FieldHelper({ message: 'Mỗi việc có tối đa 3 nhãn' }) : '');
    if (mode === 'create') body = create(false);
    if (mode === 'empty') body = '<p class="sf-label-combobox__empty">Chưa có nhãn. Gõ tên để tạo nhãn đầu tiên.</p>';
    if (mode === 'app-limit') body = DF.FieldHelper({ message: 'Bạn đã có 20 nhãn. Xoá bớt nhãn để tạo nhãn mới' });
    return '<div class="sf-label-combobox"' + attr({ 'data-mode': mode, ...attrs }) + '>' + search + body + '</div>';
  };

  // Component: Color Palette · DF.ColorPalette · .sf-color-palette
  // Sinh từ: F1.5 đổi màu nhãn · SCR-06 #5 (SRS TN01 §7) · UC-04, BR-05
  // Lấy instance từ: ColorSwatch (base)
  // Luật nghiệp vụ giữ bên trong: đúng 12 màu nhãn theo thứ tự DF.LABEL_COLORS (BR-05)
  /* --settings-row / Color Palette · selected (màu đang chọn) */
  DF.ColorPalette = ({ selected = 'sage' } = {}) =>
    '<div class="sf-color-palette" role="radiogroup" aria-label="Màu nhãn">' + DF.LABEL_COLORS.map((c) => DF.ColorSwatch({ color: c, selected: c === selected })).join('') + '</div>';

  // Component: Settings Row · DF.SettingsRow · .sf-settings-row
  // Sinh từ: F1.5 · SCR-06 (label, label-editing: UC-04, BR-05, MSG-09), SCR-10 (draft: BR-28, MSG-21), Cài đặt (navigation); navigation dùng cả ở SCR-03 dòng Hạn / Ưu tiên / Nhãn (F1.4)
  // Lấy instance từ: IconButton (base), ColorSwatch (base)
  // Luật nghiệp vụ giữ bên trong: 4 kiểu navigation / label / label-editing / draft: nhãn có màu và số việc (BR-05, MSG-09), bản nháp có Khôi phục (BR-28, MSG-21)
  /* Settings Row · type navigation|label|label-editing|draft */
  DF.SettingsRow = ({ type = 'navigation', title, value = '8', meta, icon = 'tag', color = 'sage', attrs = {} } = {}) => {
    const a = attr({ 'data-type': type, ...attrs });
    const del = DF.IconButton({ type: 'ghost', icon: 'trash-2', label: 'Xoá' });
    if (type === 'navigation') return '<button class="sf-settings-row" type="button"' + a + '>' + I(icon, 20) + '<span class="sf-settings-row__title">' + esc(title || 'Nhãn') + '</span><span class="sf-settings-row__value">' + esc(value) + '</span><span class="sf-settings-row__chevron">' + I('chevron-right', 20) + '</span></button>';
    if (type === 'label') return '<div class="sf-settings-row"' + a + '>' + DF.ColorSwatch({ color, size: 'row' }) + '<div class="sf-settings-row__texts"><span class="sf-settings-row__title">' + esc(title || 'Công việc') + '</span><span class="sf-settings-row__meta">' + esc(meta || '5 việc') + '</span></div>' + del + '</div>';
    if (type === 'label-editing') return '<div class="sf-settings-row"' + a + '>' + DF.ColorSwatch({ color, size: 'row' }) + '<input class="sf-settings-row__field"' + attr({ value: title || 'Công việc', 'aria-label': 'Tên nhãn' }) + '>' + del + '</div>';
    return '<div class="sf-settings-row"' + a + '><div class="sf-settings-row__texts"><span class="sf-settings-row__title">' + esc(title || 'Mua quà sinh nhật cho Minh') + '</span><span class="sf-settings-row__meta">' + esc(meta || 'Lưu lúc 09:12, hôm qua') + '</span></div>' +
      '<button class="sf-settings-row__restore" type="button">Khôi phục</button>' + del + '</div>';
  };

  // Component: Multi-Select List · DF.MultiSelectList · .sf-multi-select-list
  // Sinh từ: F3.1.2 chọn nhãn / ưu tiên · SCR-08 #1, #2 (SRS TN03 §7) · UC-09, BR-24
  // Lấy instance từ: Option (base), ColorDot (base), PriorityFlag (snowflake)
  // Luật nghiệp vụ giữ bên trong: 2 nhóm lọc Nhãn / Ưu tiên, chọn nhiều (BR-24)
  /* Multi-Select List · type labels|priority · items [{label,color|priority,selected}] */
  DF.MultiSelectList = ({ type = 'labels', items, attrs = {} } = {}) => {
    const list = items || (type === 'labels'
      ? [{ label: 'Công việc', color: 'sage', selected: true }, { label: 'Cá nhân', color: 'blue', selected: true }, { label: 'Sức khoẻ', color: 'mint' }, { label: 'Học tập', color: 'lavender' }]
      : [{ label: 'Cao', priority: 'high', selected: true }, { label: 'Trung bình', priority: 'medium' }, { label: 'Thấp', priority: 'low' }, { label: 'Không', priority: 'none' }]);
    return '<div class="sf-multi-select-list"' + attr({ 'data-type': type, ...attrs }) + '>' +
      '<div class="sf-multi-select-list__section"><span class="sf-multi-select-list__title">' + (type === 'labels' ? 'Nhãn' : 'Ưu tiên') + '</span><span class="sf-multi-select-list__hint">Chọn nhiều</span></div>' +
      '<ul class="sf-multi-select-list__options" role="listbox" aria-multiselectable="true">' + list.map((it) => DF.Option({
        label: it.label, selected: it.selected,
        leading: type === 'labels' ? DF.ColorDot({ size: 'md', color: it.color }) : DF.PriorityFlag({ priority: it.priority })
      })).join('') + '</ul></div>';
  };

  // Component: Filter Bar · DF.FilterBar · .sf-filter-bar
  // Sinh từ: F3.1.3–F3.1.4 hàng chip luôn hiện, F3.2 nút sắp xếp ghi tên · SCR-01 #2 (SRS TN03 §7) · UC-09, BR-22, BR-23, BR-24
  // Lấy instance từ: Chip (base)
  // Luật nghiệp vụ giữ bên trong: chip Nhãn / Ưu tiên luôn hiện, ghi "Nhãn: …" khi đang lọc, nút sắp xếp ghi tên, "n việc khớp bộ lọc" và Xoá lọc (BR-22, BR-23, BR-24)
  /* Filter Bar · active · labelFilter / priorityFilter (chữ trên chip khi đang lọc; '' = chip Nhãn không lọc) · sort · resultCount */
  DF.FilterBar = ({ active = false, labelFilter = 'Công việc', priorityFilter = '', sort = 'Theo hạn', resultCount = 3, attrs = {} } = {}) =>
    '<div class="sf-filter-bar"' + attr({ 'data-active': active, ...attrs }) + '>' +
    '<div class="sf-filter-bar__chips">' +
    (active && labelFilter ? DF.Chip({ type: 'filter', label: 'Nhãn: ' + labelFilter, selected: true }) : DF.Chip({ type: 'filter', label: 'Nhãn' })) + (active && priorityFilter ? DF.Chip({ type: 'filter', label: 'Ưu tiên: ' + priorityFilter, selected: true }) : DF.Chip({ type: 'filter', label: 'Ưu tiên' })) +
    '<button class="sf-filter-bar__sort" type="button" aria-haspopup="menu">' + I('arrow-up-down', 16) + '<span>' + esc(sort) + '</span>' + I('chevron-down', 16) + '</button></div>' +
    (active ? '<div class="sf-filter-bar__summary" role="status"><span>' + esc(resultCount) + ' việc khớp bộ lọc</span><button class="sf-filter-bar__clear" type="button">Xoá lọc</button></div>' : '') +
    '</div>';

})(window);
