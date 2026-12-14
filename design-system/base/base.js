/* Dayflow · Base (tầng ds-) — component dùng chung, không mang nghiệp vụ Dayflow. Bỏ app việc cần làm đi vẫn còn nghĩa.
   Mỗi hàm nhận object prop (lowerCamelCase, giá trị kebab-case), trả chuỗi HTML. Nhấn / focus do CSS :active / :focus-visible lo.
   Class .ds-<họ>, element .ds-<họ>__<tên>, variant → data-<prop>. Chỉ dùng tầng dưới (token, icon) hoặc cùng tầng (Base).
   Đầu mỗi component: // Component: · // Lấy instance từ: (component Base nó gọi) · // Vì sao ở Base: (khi cần giải thích).
   Cần nạp trước: icons.js. Ví dụ:
     DF.Button({ type: 'primary', label: 'Thêm việc' })
     DF.Chip({ type: 'filter', label: 'Nhãn', selected: true }) */
(function (g) {
  const DF = g.DF = g.DF || {};
  const I = (n, s) => DF.icon(n, s);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const attr = (o) => Object.entries(o).filter(([, v]) => v !== false && v != null).map(([k, v]) => v === true ? ' ' + k : ' ' + k + '="' + esc(v) + '"').join('');
  DF.esc = esc; DF.attr = attr;

  // Component: Button · DF.Button · .ds-button
  // Lấy instance từ: –
  /* Button · type primary|secondary|danger|text · disabled · showIcon + icon · label */
  DF.Button = ({ type = 'primary', label = 'Thêm việc', disabled = false, showIcon = false, icon = 'plus', state, full, attrs = {} } = {}) =>
    '<button class="ds-button"' + attr({ type: 'button', 'data-type': type, 'data-state': state, 'data-full': full, disabled, ...attrs }) + '>' +
    (showIcon ? I(icon, 20) : '') + '<span>' + esc(label) + '</span></button>';

  // Component: Icon Button · DF.IconButton · .ds-icon-button
  // Lấy instance từ: –
  /* Icon Button · type primary|secondary|utility|contextual|ghost · selected · icon · label (aria) */
  DF.IconButton = ({ type = 'ghost', icon = 'plus', selected = false, label = '', attrs = {} } = {}) =>
    '<button class="ds-icon-button"' + attr({ type: 'button', 'data-type': type, 'aria-pressed': selected ? 'true' : null, 'aria-label': label || icon, ...attrs }) + '>' +
    I(icon, type === 'primary' ? 24 : 20) + '</button>';

  // Component: FAB · DF.FAB · .ds-fab
  // Lấy instance từ: –
  /* FAB · state default|pressed */
  DF.FAB = ({ label = 'Thêm việc', state, attrs = {} } = {}) =>
    '<button class="ds-fab"' + attr({ type: 'button', 'aria-label': label, 'data-state': state, ...attrs }) + '>' + I('plus', 24) + '</button>';

  // Component: Checkbox · DF.Checkbox · .ds-checkbox
  // Lấy instance từ: –
  // Vì sao ở Base: ô tròn tích dùng chung. Prop priority chỉ là tông màu viền (high đỏ, medium hổ phách, low xanh), không biết luật ưu tiên
  /* Checkbox · priority high|medium|low|none · completion open|checked|done */
  DF.Checkbox = ({ priority = 'none', completion = 'open', disabled = false, label = 'Hoàn thành', attrs = {} } = {}) =>
    '<button class="ds-checkbox"' + attr({ type: 'button', role: 'checkbox', 'aria-checked': completion === 'open' ? 'false' : 'true', 'aria-label': label, 'data-priority': priority, 'data-completion': completion, disabled, ...attrs }) + '>' +
    '<span class="ds-checkbox__circle">' + I('check', 16) + '</span></button>';

  // Component: Switch · DF.Switch · .ds-switch
  // Lấy instance từ: –
  /* Switch · checked */
  DF.Switch = ({ checked = false, label = '', attrs = {} } = {}) =>
    '<button class="ds-switch"' + attr({ type: 'button', role: 'switch', 'aria-checked': checked ? 'true' : 'false', 'aria-label': label || null, ...attrs }) + '><span class="ds-switch__knob"></span></button>';

  // Component: Chip · DF.Chip · .ds-chip
  // Lấy instance từ: ColorDot (base)
  /* Chip · type value|filter|label · filled · selected · icon · label · color (Support hue, cho type=label) */
  DF.Chip = ({ type = 'value', label = 'Hạn', icon = 'calendar', filled, selected = false, color, attrs = {} } = {}) => {
    if (type === 'label') {
      const st = color ? 'background:var(--color-background-support-' + color + '-pale)' : null;
      return '<span class="ds-chip"' + attr({ 'data-type': 'label', 'data-filled': true, style: st, ...attrs }) + '>' + DF.ColorDot({ size: 'sm' }) + '<span class="ds-chip__label">' + esc(label) + '</span></span>';
    }
    const isFilled = type === 'filter' ? true : !!filled;
    let inner = '';
    if (type === 'value') inner = I(icon, 16) + '<span class="ds-chip__label">' + esc(label) + '</span>' + (isFilled ? '<span class="ds-chip__remove" aria-hidden="true">' + I('x', 16) + '</span>' : '');
    else inner = '<span class="ds-chip__label">' + esc(label) + '</span>' + I(selected ? 'x' : 'chevron-down', 16);
    return '<button class="ds-chip"' + attr({ type: 'button', 'data-type': type, 'data-filled': isFilled, 'data-selected': selected, 'aria-pressed': type === 'filter' ? String(!!selected) : null, ...attrs }) + '>' + inner + '</button>';
  };

  // Component: Color Dot · DF.ColorDot · .ds-color-dot
  // Lấy instance từ: –
  /* Color Dot · size sm|md · color (Support hue) */
  DF.ColorDot = ({ size = 'md', color } = {}) =>
    '<span class="ds-color-dot"' + attr({ 'data-size': size, 'aria-hidden': 'true', style: color && size === 'md' ? 'background:var(--color-background-support-' + color + '-pale)' : null }) + '></span>';

  // Component: Badge · DF.Badge · .ds-badge
  // Lấy instance từ: –
  /* Badge · type count|dot · count */
  DF.Badge = ({ type = 'count', count = 3 } = {}) =>
    '<span class="ds-badge"' + attr({ 'data-type': type }) + '>' + (type === 'count' ? esc(count) : '') + '</span>';

  // Component: Text Field · DF.TextField · .ds-text-field
  // Lấy instance từ: –
  /* Text Field · type default|search · filled · status none|error · label · value · placeholder
     · showLabel · showHelperText · helperText · showCounter · maxLength · showCancelButton · state (focus, xem trước) */
  DF.TextField = ({ type = 'default', label = 'Ghi chú', value = '', placeholder, showLabel = true, showHelperText = true, helperText = 'Ghi chú chỉ mình bạn thấy',
    showCounter = true, maxLength = 200, status = 'none', showCancelButton = true, state, id, attrs = {} } = {}) => {
    const filled = String(value).length > 0;
    const fid = id || 'tf-' + Math.random().toString(36).slice(2, 8);
    if (type === 'search') {
      return '<div class="ds-text-field"' + attr({ 'data-type': 'search', 'data-filled': filled, ...attrs }) + '>' +
        '<label class="ds-text-field__box">' + I('search', 20) +
        '<input class="ds-text-field__input" type="search"' + attr({ id: fid, value, placeholder: placeholder || 'Tìm việc, ghi chú, nhãn', 'aria-label': placeholder || 'Tìm kiếm' }) + '>' +
        '<button class="ds-text-field__clear" type="button" aria-label="Xoá chữ">' + I('x', 20) + '</button></label>' +
        (showCancelButton ? '<button class="ds-text-field__cancel" type="button">Huỷ</button>' : '') + '</div>';
    }
    return '<div class="ds-text-field"' + attr({ 'data-type': 'default', 'data-state': state, 'data-filled': filled, 'data-status': status, ...attrs }) + '>' +
      (showLabel ? '<label class="ds-text-field__label" for="' + fid + '">' + esc(label) + '</label>' : '') +
      '<div class="ds-text-field__box"><input class="ds-text-field__input"' + attr({ id: fid, value, placeholder: placeholder || 'Thêm ' + String(label).toLowerCase(), maxlength: maxLength, 'aria-invalid': status === 'error' ? 'true' : null }) + '>' +
      (state === 'focus' && filled ? '<button class="ds-text-field__clear" type="button" aria-label="Xoá chữ">' + I('x', 20) + '</button>' : '') + '</div>' +
      (showHelperText || showCounter ? '<div class="ds-text-field__footer">' +
        (showHelperText ? '<span class="ds-field__helper"' + attr({ 'data-status': status }) + '>' + esc(helperText) + '</span>' : '') +
        (showCounter ? '<span class="ds-field__counter">' + String(value).length + '/' + maxLength + '</span>' : '') + '</div>' : '') +
      '</div>';
  };

  // Component: Field Helper (element) · DF.FieldHelper · .ds-field__helper
  // Lấy instance từ: –
  /* --field / Helper (element) — dùng lại trong Snowflake */
  DF.FieldHelper = ({ status = 'none', message = '' } = {}) => '<span class="ds-field__helper"' + attr({ 'data-status': status }) + '>' + esc(message) + '</span>';

  // Component: Option · DF.Option · .ds-option
  // Sinh từ: dòng chọn có ô tích, dùng ở SCR-05 (Label Combobox) và SCR-08 (Multi-Select List)
  // Lấy instance từ: –
  // Vì sao ở Base: dòng chọn có ô tích, không biết nhãn hay ưu tiên; phần đầu dòng (leading) do component gọi truyền vào. Chuyển từ Snowflake (DF._snowflake.option) xuống. Ô tích vẽ bằng span class Checkbox, không gọi DF.Checkbox (không đặt button trong button)
  /* Option dùng chung cho Label Combobox và Multi-Select List */
  DF.Option = ({ label, leading, selected = false, disabled = false } = {}) =>
    '<li><button class="ds-option"' + attr({ type: 'button', role: 'option', 'aria-selected': selected ? 'true' : 'false', disabled }) + '>' +
    '<span class="ds-checkbox" aria-hidden="true"' + attr({ 'data-completion': selected ? 'checked' : 'open', 'data-priority': 'none' }) + '><span class="ds-checkbox__circle">' + I('check', 16) + '</span></span>' + leading + '<span>' + esc(label) + '</span></button></li>';

  // Component: Bottom Sheet · DF.BottomSheet · .ds-bottom-sheet
  // Lấy instance từ: IconButton (base), Button (base)
  /* Bottom Sheet · title · action close|done · content (HTML, slot) · showFooter · footerLabel */
  DF.BottomSheet = ({ title = 'Chọn hạn', action = 'close', content, showFooter = true, footerLabel = 'Lưu', attrs = {} } = {}) =>
    '<section class="ds-bottom-sheet"' + attr({ role: 'dialog', 'aria-label': title, ...attrs }) + '>' +
    '<div class="ds-bottom-sheet__grabber" aria-hidden="true"></div>' +
    '<header class="ds-bottom-sheet__header"><h2 class="ds-bottom-sheet__title">' + esc(title) + '</h2>' +
    (action === 'done' ? '<button class="ds-bottom-sheet__done" type="button">Xong</button>' : DF.IconButton({ type: 'ghost', icon: 'x', label: 'Đóng' })) + '</header>' +
    '<div class="ds-bottom-sheet__content">' + (content != null ? content : '<div class="ds-slot-placeholder">Nội dung sheet (cuộn được)</div>') + '</div>' +
    (showFooter ? '<div class="ds-bottom-sheet__footer">' + DF.Button({ type: 'primary', label: footerLabel }) + '</div>' : '') +
    '</section>';

  // Component: Date Picker · DF.DatePicker · .ds-date-picker
  // Lấy instance từ: IconButton (base), Switch (base), Chip (base)
  // Ghi chú: lối tắt, ngày, chữ cảnh báo do màn truyền vào. Đợt 2: chữ cảnh báo thành prop warningText (trước đây cứng chữ Dayflow "Việc sẽ hiện là quá hạn"); status=warning mà không có warningText thì không hiện dòng cảnh báo
  /* Date Picker · time none|set · status none|warning · warningText (chữ dòng cảnh báo khi status=warning, màn truyền)
     shortcuts: [{label, date, icon, selected}] · month · days: [{label, type default|today|past|outside, selected}] · timeValue */
  const WEEKDAYS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
  DF.DatePicker = ({ time = 'none', status = 'none', warningText = '', month = 'Tháng 12, 2026', timeValue = '17:00', shortcuts, days, attrs = {} } = {}) => {
    shortcuts = shortcuts || [
      { label: 'Hôm nay', date: 'T2, 30/11', icon: 'sun' },
      { label: 'Ngày mai', date: 'T3, 1/12', icon: 'calendar', selected: true },
      { label: 'Cuối tuần', date: 'T7, 5/12', icon: 'calendar' },
      { label: 'Tuần sau', date: 'T2, 7/12', icon: 'calendar' },
      { label: 'Bỏ hạn', date: '', icon: 'x' }
    ];
    if (!days) { days = [{ label: 30, type: 'outside' }]; for (let d = 1; d <= 31; d++) days.push({ label: d, type: 'default', selected: d === 1 }); for (let d = 1; d <= 3; d++) days.push({ label: d, type: 'outside' }); }
    return '<div class="ds-date-picker"' + attr({ 'data-time': time, 'data-status': status, ...attrs }) + '>' +
      '<div class="ds-date-picker__shortcuts" role="listbox" aria-label="Lối tắt">' + shortcuts.map((s) =>
        '<button class="ds-date-picker__shortcut"' + attr({ type: 'button', role: 'option', 'aria-selected': s.selected ? 'true' : 'false' }) + '>' + I(s.icon, 20) +
        '<span class="ds-date-picker__shortcut-label">' + esc(s.label) + '</span><span class="ds-date-picker__shortcut-date">' + esc(s.date) + '</span>' +
        '<span class="ds-date-picker__check">' + I('check', 20) + '</span></button>').join('') + '</div>' +
      '<div class="ds-date-picker__month"><h3 class="ds-date-picker__month-title">' + esc(month) + '</h3>' +
      DF.IconButton({ type: 'ghost', icon: 'chevron-left', label: 'Tháng trước' }) + DF.IconButton({ type: 'ghost', icon: 'chevron-right', label: 'Tháng sau' }) + '</div>' +
      '<div class="ds-date-picker__grid" role="grid">' + WEEKDAYS.map((w) => '<span class="ds-date-picker__weekday">' + w + '</span>').join('') +
      days.map((d) => '<button class="ds-date-picker__day"' + attr({ type: 'button', 'data-type': d.type || 'default', 'aria-selected': d.selected ? 'true' : null, disabled: d.type === 'outside' }) + '>' + esc(d.label) + '</button>').join('') + '</div>' +
      '<div class="ds-date-picker__row">' + I('clock', 20) + '<span>Thêm giờ</span>' + DF.Switch({ checked: time === 'set', label: 'Thêm giờ' }) + '</div>' +
      (time === 'set' ? '<div class="ds-date-picker__time">Giờ ' + DF.Chip({ type: 'value', filled: true, label: timeValue, icon: 'calendar' }) + '</div>' : '') +
      (status === 'warning' && warningText ? '<div class="ds-date-picker__note" role="status">' + I('alert-triangle', 16) + '<span>' + esc(warningText) + '</span></div>' : '') +
      '</div>';
  };

  // Component: Menu · DF.Menu, DF.MenuItem (element) · .ds-menu
  // Lấy instance từ: –
  // Ghi chú: MENU_PRESETS chỉ là bộ mục mẫu để trưng bày; màn truyền items
  /* Menu · type action|priority|sort|completed|completed-empty|detail (bộ mục mẫu) hoặc items tuỳ ý
     items: [{label, icon, iconColor, type default|danger, selected, disabled} | 'divider'] */
  const MENU_PRESETS = {
    action: [{ label: 'Đổi hạn', icon: 'calendar' }, { label: 'Nhãn', icon: 'tag' }, { label: 'Ưu tiên', icon: 'flag' }, 'divider', { label: 'Xoá việc', icon: 'trash-2', type: 'danger' }],
    priority: [{ label: 'Cao', icon: 'flag', iconColor: 'red', selected: true }, { label: 'Trung bình', icon: 'flag', iconColor: 'amber' }, { label: 'Thấp', icon: 'flag', iconColor: 'blue' }, { label: 'Không', icon: 'flag', iconColor: 'neutral' }],
    sort: [{ label: 'Theo hạn', selected: true }, { label: 'Theo ưu tiên' }, { label: 'Mới tạo trước' }],
    completed: [{ label: 'Xoá tất cả việc đã xong', icon: 'trash-2', type: 'danger' }],
    'completed-empty': [{ label: 'Xoá tất cả việc đã xong', icon: 'trash-2', disabled: true }],
    detail: [{ label: 'Xoá việc', icon: 'trash-2', type: 'danger' }]
  };
  DF.MenuItem = ({ label = 'Đổi hạn', icon, iconColor, type = 'default', selected = false, disabled = false } = {}) =>
    '<li><button class="ds-menu__item"' + attr({ type: 'button', role: 'menuitem', 'data-type': type, 'aria-checked': selected ? 'true' : null, disabled }) + '>' +
    (icon ? '<span style="display:contents;color:' + (iconColor ? 'var(--color-content-support-' + iconColor + '-base)' : 'inherit') + '">' + I(icon, 20) + '</span>' : '') +
    '<span>' + esc(label) + '</span>' + (selected ? I('check', 20) : '') + '</button></li>';
  DF.Menu = ({ type = 'action', items, attrs = {} } = {}) =>
    '<ul class="ds-menu"' + attr({ role: 'menu', 'data-type': type, ...attrs }) + '>' +
    (items || MENU_PRESETS[type] || []).map((it) => it === 'divider' ? '<li class="ds-menu__divider" role="separator"></li>' : DF.MenuItem(it)).join('') + '</ul>';

  // Component: Snackbar · DF.Snackbar · .ds-snackbar
  // Lấy instance từ: –
  /* Snackbar · action undo|view|none · message · seconds (đếm ngược Hoàn tác) · actionLabel */
  DF.Snackbar = ({ action = 'undo', message = 'Đã xoá "Viết báo cáo tuần cho nhóm"', seconds = 5, actionLabel, attrs = {} } = {}) =>
    '<div class="ds-snackbar"' + attr({ role: 'status', 'data-action': action, ...attrs }) + '>' +
    (action === 'undo' ? '<span class="ds-snackbar__countdown" aria-hidden="true">' + esc(seconds) + '</span>' : '') +
    '<span class="ds-snackbar__message">' + esc(message) + '</span>' +
    (action !== 'none' ? '<button class="ds-snackbar__action" type="button">' + esc(actionLabel || (action === 'undo' ? 'Hoàn tác' : 'Xem')) + '</button>' : '') + '</div>';

  // Component: Dialog · DF.Dialog · .ds-dialog
  // Lấy instance từ: Button (base)
  // Ghi chú: DIALOG_PRESETS chỉ là chữ mẫu để trưng bày; màn truyền title, body (MSG)
  /* Dialog · type destructive|confirm|alert · title · body · confirmLabel · cancelLabel */
  const DIALOG_PRESETS = {
    destructive: { title: 'Xoá nhãn "Công việc"?', body: 'Nhãn sẽ được gỡ khỏi 5 việc, các việc vẫn được giữ.', confirmLabel: 'Xoá nhãn' },
    confirm: { title: 'Thay bản nháp?', body: 'Ô nhập đang có bản nháp khác. Thay bằng bản nháp này? Bản nháp hiện tại sẽ được chuyển vào lưu trữ.', confirmLabel: 'Thay thế' },
    alert: { title: 'Không lưu được', body: 'Không lưu được vì bộ nhớ thiết bị đã đầy. Vui lòng giải phóng dung lượng rồi thử lại', confirmLabel: 'Đã hiểu' }
  };
  DF.Dialog = ({ type = 'destructive', title, body, confirmLabel, cancelLabel = 'Huỷ', attrs = {} } = {}) => {
    const p = DIALOG_PRESETS[type] || DIALOG_PRESETS.destructive;
    return '<div class="ds-dialog"' + attr({ role: type === 'alert' ? 'alertdialog' : 'dialog', 'aria-modal': 'true', 'data-type': type, ...attrs }) + '>' +
      '<h2 class="ds-dialog__title">' + esc(title || p.title) + '</h2><p class="ds-dialog__body">' + esc(body || p.body) + '</p>' +
      '<div class="ds-dialog__actions">' + (type === 'alert' ? '' : DF.Button({ type: 'secondary', label: cancelLabel })) +
      DF.Button({ type: type === 'destructive' ? 'danger' : 'primary', label: confirmLabel || p.confirmLabel }) + '</div></div>';
  };

  // Component: Section Header · DF.SectionHeader · .ds-section-header
  // Lấy instance từ: –
  /* Section Header · tone default|overdue · collapse expanded|collapsed|static · title · count · showCount */
  DF.SectionHeader = ({ title = 'Hôm nay', count = 6, showCount = true, tone = 'default', collapse = 'expanded', attrs = {} } = {}) => {
    const tag = collapse === 'static' ? 'div' : 'button';
    return '<' + tag + ' class="ds-section-header"' + attr({ type: tag === 'button' ? 'button' : null, 'aria-expanded': collapse === 'static' ? null : String(collapse === 'expanded'), 'data-tone': tone, 'data-collapse': collapse, ...attrs }) + '>' +
      '<span class="ds-section-header__title">' + esc(title) + '</span>' +
      (showCount ? '<span class="ds-section-header__count">' + esc(count) + '</span>' : '') +
      (collapse === 'static' ? '' : '<span class="ds-section-header__chevron">' + I(collapse === 'expanded' ? 'chevron-down' : 'chevron-right', 20) + '</span>') +
      '</' + tag + '>';
  };

  // Component: Skeleton Bar · DF.SkeletonBar · .ds-skeleton-bar
  // Lấy instance từ: –
  /* Skeleton Bar · width · height */
  DF.SkeletonBar = ({ width = 160, height = 12 } = {}) => '<span class="ds-skeleton-bar" style="width:' + (typeof width === 'number' ? width + 'px' : width) + ';height:' + height + 'px" aria-hidden="true"></span>';

  // Component: Skeleton List · DF.SkeletonList · .ds-skeleton-list
  // Sinh từ: UC-08 trạng thái DANG_TAI (SRS TN03 §4.1, skeleton 3 dòng) · SCR-01
  // Lấy instance từ: SkeletonBar (base)
  // Vì sao ở Base: khung đang tải chung, chỉ có số dòng, không đọc dữ liệu việc. Chuyển từ Snowflake tn03 xuống
  /* Skeleton List · rows */
  DF.SkeletonList = ({ rows = 3 } = {}) =>
    '<div class="ds-skeleton-list" role="status" aria-label="Đang tải">' + Array.from({ length: rows }, () =>
      '<div class="ds-skeleton-list__row"><span class="ds-skeleton-list__circle"></span><span class="ds-skeleton-list__lines">' + DF.SkeletonBar({ width: 220, height: 12 }) + DF.SkeletonBar({ width: 120, height: 10 }) + '</span></div>').join('') + '</div>';

  // Component: Color Swatch · DF.ColorSwatch · .ds-color-swatch
  // Sinh từ: F1.5 đổi màu nhãn · SCR-06 #5 (SRS TN01 §7) · UC-04, BR-05
  // Lấy instance từ: –
  // Vì sao ở Base: ô tròn màu chọn được, nhận tên màu Support bất kỳ, không biết nhãn. Danh sách 12 màu nhãn (BR-05) nằm ở Color Palette (Snowflake). Chuyển từ Snowflake tn01 xuống
  /* --settings-row / Color Swatch · selected · color · size (row = 28px ở đầu dòng nhãn) */
  DF.ColorSwatch = ({ color = 'sage', selected = false, size } = {}) =>
    '<button class="ds-color-swatch"' + attr({ type: 'button', role: 'radio', 'aria-checked': selected ? 'true' : 'false', 'aria-label': 'Màu ' + color, 'data-size': size, style: 'background:var(--color-background-support-' + color + '-pale)' }) + '>' + I('check', 18) + '</button>';

  // Component: Keyboard · DF.Keyboard · .ds-keyboard
  // Sinh từ: F1.1.1 bàn phím bật sẵn (SCR-02), F3.3.1 (SCR-09)
  // Lấy instance từ: –
  // Vì sao ở Base: bàn phím iOS giả lập, không biết việc. Chuyển từ Snowflake chung xuống
  /* Keyboard (giả lập iOS) */
  DF.Keyboard = () => {
    const row = (keys) => '<div class="ds-keyboard__row">' + keys.map((k) => typeof k === 'string' ? '<span class="ds-keyboard__key">' + k + '</span>' : '<span class="ds-keyboard__key"' + attr({ 'data-w': k.w, 'data-accent': k.accent }) + '>' + k.t + '</span>').join('') + '</div>';
    return '<div class="ds-keyboard" aria-hidden="true">' + row('qwertyuiop'.split('')) + row('asdfghjkl'.split('')) +
      row([{ t: '⇧', w: 'm' }, ...'zxcvbnm'.split(''), { t: '⌫', w: 'm' }]) + row([{ t: '123', w: 'l' }, { t: 'dấu cách', w: 'xl' }, { t: 'Xong', w: 'l', accent: true }]) + '</div>';
  };

  // Component: Scrim · DF.Scrim · .ds-scrim
  // Lấy instance từ: –
  // Vì sao ở Base: lớp nền phủ sau sheet, dialog, menu; không biết việc. Đợt 1 chỉ có class .ds-scrim, màn tự viết markup → đợt 2 thành hàm để màn và template gọi
  /* Scrim · tone dim (nền tối, mặc định) | clear (trong suốt: chặn chạm ra ngoài menu mà không làm tối) · attrs */
  DF.Scrim = ({ tone = 'dim', attrs = {} } = {}) =>
    '<div class="ds-scrim"' + attr({ 'data-tone': tone === 'dim' ? null : tone, ...attrs }) + '></div>';

})(window);
