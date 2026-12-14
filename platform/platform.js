/* Dayflow · Platform handoff: 6 tab, định tuyến #hash.
   Tab Flow (chạy theo luồng) và tab App (chạy tự do) dùng chung máy DF.App và Inspect 5 ngăn (makeInspect).
   Cần nạp trước: design-system theo tầng (base/icons.js → base/base.js → snowflake/components/snowflake.js → snowflake/templates/*.js), ../handoff/flows/*.js (DF.FLOWS, DF.SOURCES, DF.REVIEW),
   ../handoff/app/state.js, ../handoff/screens/*.js, ../handoff/app/*.js (DF.App), chon-phan-tu.js (DF.SOURCES.elementKeys).
   Xuất DF.Inspect = { COMPONENTS, LAYERS, traceTree, traceHtml } (ngăn Component, lần ngược state) để test dùng. */
{
  const $ = (id) => document.getElementById(id);
  const esc = DF.esc;
  const F = DF.FLOWS, SRC = DF.SOURCES, REV = DF.REVIEW, C_ = DF.AppCore;
  const TNL = (tn) => tn + ' · ' + F.TN[tn];
  const SCRNAME = F.scrName, SCRTN = F.scrTn;
  const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const norm = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
  let view = '';

  /* Class → component, để ngăn Component đếm thành phần trên máy. Tầng theo tiền tố: .ds-* Base, .sf-* Snowflake, .tpl-* Template.
     Thứ tự trong một tầng: phần tử có 2 class (sf-empty-state sf-error-state) nhận tên của dòng đứng trước (Error State) khi lần ngược */
  const LAYERS = [['Base', 'base', 'Component base'], ['Snowflake', 'sf', 'Snowflake'], ['Template', 'tpl', 'Template']];
  const CL = (layer, list) => list.map(([cls, name]) => ({ cls, name, layer }));
  const COMPONENTS = [
    ...CL('Template', [['tpl-tab-screen', 'Tab Screen'], ['tpl-full-screen', 'Full Screen'], ['tpl-bottom-sheet', 'Bottom Sheet (template)']]),
    ...CL('Snowflake', [['sf-header', 'Header'], ['sf-tab-bar', 'Tab Bar'], ['sf-filter-bar', 'Filter Bar'], ['sf-swipe-action', 'Swipe Action'], ['sf-task-row', 'Task Row'], ['sf-priority-flag', 'Priority Flag'],
      ['sf-quick-add-sheet', 'Quick-Add Sheet'], ['sf-label-combobox', 'Label Combobox'], ['sf-multi-select-list', 'Multi-Select List'], ['sf-settings-row', 'Settings Row'],
      ['sf-color-palette', 'Color Palette'], ['sf-error-state', 'Error State'], ['sf-empty-state', 'Empty State']]),
    ...CL('Base', [['ds-fab', 'FAB'], ['ds-button', 'Button'], ['ds-icon-button', 'Icon Button'], ['ds-checkbox', 'Checkbox'], ['ds-switch', 'Switch'], ['ds-chip', 'Chip'],
      ['ds-color-dot', 'Color Dot'], ['ds-badge', 'Badge'], ['ds-text-field', 'Text Field'], ['ds-option', 'Option'], ['ds-bottom-sheet', 'Bottom Sheet'], ['ds-date-picker', 'Date Picker'], ['ds-menu', 'Menu'],
      ['ds-snackbar', 'Snackbar'], ['ds-dialog', 'Dialog'], ['ds-section-header', 'Section Header'], ['ds-skeleton-bar', 'Skeleton Bar'], ['ds-skeleton-list', 'Skeleton List'],
      ['ds-color-swatch', 'Color Swatch'], ['ds-keyboard', 'Keyboard'], ['ds-scrim', 'Scrim']])
  ];
  const layerKey = (layer) => LAYERS.find((l) => l[0] === layer)[1];

  /* Lần ngược state: cây template → slot → component (sf → ds) lấy từ DOM của máy.
     Đi theo children: phần tử có class component (COMPONENTS) là một nút; phần tử có data-slot là slot của template gần nhất;
     phần tử khác (wrapper của màn .app-…, phần khung của template) đi xuyên qua. Component nằm trong template mà ngoài slot là phần cố định. */
  function compOf(el) { const cl = el.classList; return cl ? COMPONENTS.find((c) => cl.contains(c.cls)) || null : null; }
  function traceNodes(el) {
    const out = [];
    for (const ch of el.children || []) {
      const c = compOf(ch), slot = ch.getAttribute && ch.getAttribute('data-slot');
      if (c) out.push({ name: c.name, layer: c.layer, kids: traceNodes(ch) });
      else if (slot) out.push({ slot, kids: traceNodes(ch) });
      else out.push(...traceNodes(ch));
    }
    return out;
  }
  /* Gộp anh em cùng tên (Task Row ×5), gộp con của chúng */
  function traceGroup(nodes) {
    const by = new Map();
    nodes.forEach((n) => { const k = n.slot ? 'slot:' + n.slot : n.layer + ':' + n.name; const g = by.get(k) || { ...n, n: 0, all: [] }; g.n++; g.all.push(...n.kids); by.set(k, g); });
    return [...by.values()].map((g) => ({ name: g.name, layer: g.layer, slot: g.slot, n: g.n, kids: traceGroup(g.all) }));
  }
  const traceTree = (root) => traceGroup(traceNodes(root));
  function traceHtml(nodes, inTpl) {
    if (!nodes.length) return '';
    return '<ul class="hd-trace">' + nodes.map((x) => x.slot
      ? '<li><span class="hd-trace-slot">slot ' + esc(x.slot) + '</span>' + (x.kids.length ? traceHtml(x.kids, false) : '<small> trống</small>') + '</li>'
      : '<li><span class="hd-trace-c" data-layer="' + layerKey(x.layer) + '">' + esc(x.name) + '</span>' + (x.n > 1 ? '<em>×' + x.n + '</em>' : '') +
        (inTpl && x.layer !== 'Template' ? '<small> cố định</small>' : '') + traceHtml(x.kids, x.layer === 'Template') + '</li>').join('') + '</ul>';
  }
  DF.Inspect = { COMPONENTS, LAYERS, traceTree, traceHtml };

  /* Link sâu preset: #app-<preset> (chữ thường, gạch nối), ví dụ "SCR-01 / DANG_LOC" → #app-scr-01-dang-loc */
  const slugOf = (k) => k.toLowerCase().replace(/\s*\/\s*/g, '-').replace(/_/g, '-');
  const SLUG = {}; DF.App.presets().forEach((gp) => gp.items.forEach((it) => { SLUG[slugOf(it.key)] = it.key; }));
  function appKeyOf(h) {
    if (h.startsWith('app-')) return has(SLUG, h.slice(4)) ? SLUG[h.slice(4)] : null;
    return has(DF.App.OLD_MAP, h) ? DF.App.OLD_MAP[h] : null; /* khoá cũ của prototype, vd #loc-khong-co */
  }
  /* Bước dùng preset làm điểm bắt đầu (chip ở tab Screens, tab App) */
  const STEPS_OF = {}; F.steps.forEach((s) => { (STEPS_OF[s.preset] = STEPS_OF[s.preset] || []).push(s); });

  /* ===== Tab 1–4: dựng khi mở lần đầu ===== */
  const cell = (html, note) => '<div class="hd-cell">' + html + (note ? '<small>' + note + '</small>' : '') + '</div>';
  const row = (items) => '<div class="hd-row">' + items.join('') + '</div>';
  const board = (html, note) => cell('<div class="hd-board">' + html + '</div>', note);
  const slotBox = (t) => '<div class="ds-slot-placeholder">' + esc(t) + '</div>';
  const sec = (title, body) => '<h3 class="hd-h3">' + title + '</h3>' + body;
  const P = ['high', 'medium', 'low', 'none'];
  const built = {};
  const BUILD = {
    token() {
      const vars = [];
      for (const sheet of document.styleSheets) { try { for (const r of sheet.cssRules) if (r.selectorText === ':root') for (const p of r.style) if (p.startsWith('--') && !vars.includes(p)) vars.push(p); } catch (e) {} }
      const sw = (list, cut) => list.map((n) => '<div><i style="background:var(' + n + ')"></i><span>' + n.slice(cut) + '</span></div>').join('');
      const colors = vars.filter((n) => n.startsWith('--color-'));
      $('t-bg').innerHTML = sw(colors.filter((n) => n.startsWith('--color-background')), 19);
      $('t-fg').innerHTML = sw(colors.filter((n) => !n.startsWith('--color-background')), 8);
      $('t-prim').innerHTML = sw(vars.filter((n) => /^--(neutral|sage|blue|lavender|cream|mint|red|amber|peach|rose|cyan|yellow|indigo|sand|base)-/.test(n)), 2);
      $('t-space').innerHTML = vars.filter((n) => n.startsWith('--spacing-')).map((n) => '<div class="hd-bar"><i style="width:calc(var(' + n + ') * 2 + 2px)"></i>' + n.slice(2) + '</div>').join('');
      $('t-rad').innerHTML = ['none', 'sm', 'md', 'lg', 'xl', 'full'].map((r) => cell('<div class="hd-rad" style="border-radius:var(--radius-' + r + ')"></div>', 'radius-' + r)).join('') +
        ['subtle', 'floating'].map((s) => cell('<div class="hd-rad" style="background:#fff;border-radius:16px;box-shadow:var(--shadow-' + s + ')"></div>', 'shadow-' + s)).join('');
    },
    ds() {
      $('g-ds').innerHTML = [
        ['Icon', row(DF.ICON_NAMES.map((n) => cell(DF.icon(n, 24), n)))],
        ['Button', row(['primary', 'secondary', 'danger', 'text'].map((t) => cell(DF.Button({ type: t, label: t === 'danger' ? 'Xoá nhãn' : 'Thêm việc', showIcon: t === 'primary' }), t)).concat(cell(DF.Button({ disabled: true }), 'disabled')))],
        ['Icon Button · FAB', row(['primary', 'secondary', 'ghost'].map((t) => cell(DF.IconButton({ type: t, icon: 'plus', label: 'Thêm' }), t)).concat(cell(DF.IconButton({ type: 'ghost', icon: 'flag', selected: true, label: 'Ưu tiên' }), 'selected'), cell(DF.FAB(), 'FAB')))],
        ['Checkbox', row(P.map((p) => cell(DF.Checkbox({ priority: p }), p)).concat(cell(DF.Checkbox({ completion: 'checked' }), 'checked'), cell(DF.Checkbox({ completion: 'done' }), 'done')))],
        ['Switch', row([cell(DF.Switch({ label: 'Tắt' }), 'off'), cell(DF.Switch({ checked: true, label: 'Bật' }), 'on')])],
        ['Chip · Color Dot · Badge', row([cell(DF.Chip({ type: 'value' }), 'value'), cell(DF.Chip({ type: 'value', filled: true, label: 'Hôm nay' }), 'value filled'), cell(DF.Chip({ type: 'filter', label: 'Nhãn' }), 'filter'),
          cell(DF.Chip({ type: 'filter', label: 'Nhãn: Công việc', selected: true }), 'filter selected'), cell(DF.Chip({ type: 'label', label: 'Công việc', color: 'blue' }), 'label'),
          cell(DF.ColorDot({ size: 'sm', color: 'blue' }) + ' ' + DF.ColorDot({ size: 'md', color: 'mint' }), 'color dot'), cell(DF.Badge({ type: 'count', count: 4 }), 'badge count'), cell(DF.Badge({ type: 'dot' }), 'badge dot')])],
        ['Text Field', row([board(DF.TextField({}), 'default'), board(DF.TextField({ type: 'search', placeholder: 'Tìm việc' }), 'search')])],
        ['Bottom Sheet · Date Picker', row([cell(DF.BottomSheet({ title: 'Chọn hạn', content: DF.DatePicker({}) }), 'Bottom Sheet + Date Picker'), cell(DF.DatePicker({ time: 'set', status: 'warning', warningText: 'Việc sẽ hiện là quá hạn' }), 'time set · warning · warningText (màn truyền)')])],
        ['Menu', row(['action', 'priority', 'sort', 'completed', 'completed-empty', 'detail'].map((t) => cell(DF.Menu({ type: t }), t)))],
        ['Snackbar · Dialog', row([cell(DF.Snackbar({}), 'undo'), cell(DF.Snackbar({ action: 'none', message: 'Đã chuyển về Hôm nay' }), 'none (toast)'), cell(DF.Dialog({ type: 'destructive' }), 'destructive · MSG-06'), cell(DF.Dialog({ type: 'confirm' }), 'confirm · MSG-21'), cell(DF.Dialog({ type: 'alert' }), 'alert · MSG-07')])],
        ['Section Header · Skeleton Bar · Skeleton List', row([board(DF.SectionHeader({}) + DF.SectionHeader({ title: 'Quá hạn', count: 2, tone: 'overdue' }) + DF.SectionHeader({ title: 'Đã xong', collapse: 'collapsed' }), 'Section Header'), cell(DF.SkeletonBar({ width: 220 }), 'Skeleton Bar'), board(DF.SkeletonList({}), 'Skeleton List')])],
        ['Option · Color Swatch', row([board('<ul style="margin:0;padding:0;list-style:none">' + DF.Option({ label: 'Công việc', leading: DF.ColorDot({ color: 'sage' }), selected: true }) + DF.Option({ label: 'Cá nhân', leading: DF.ColorDot({ color: 'blue' }) }) + DF.Option({ label: 'Đủ 3 nhãn', leading: '', disabled: true }) + '</ul>', 'Option · selected · disabled'),
          cell(DF.ColorSwatch({ color: 'blue' }) + ' ' + DF.ColorSwatch({ color: 'sage', selected: true }), 'Color Swatch')])],
        ['Keyboard · Scrim', row([cell(DF.Keyboard(), 'Keyboard (giả lập iOS)'), cell('<div style="position:relative;width:160px;height:96px">' + DF.Scrim({}) + '</div>', 'Scrim · tone dim'), cell('<div style="position:relative;width:160px;height:96px;outline:1px dashed var(--line)">' + DF.Scrim({ tone: 'clear' }) + '</div>', 'Scrim · tone clear')])]
      ].map(([t, b]) => sec(t, b)).join('');
    },
    snowflake() {
      $('g-sf').innerHTML = [
        ['Template (tpl-) · khung có slot, không dữ liệu', row([
          cell('<div class="hd-phone">' + DF.TplTabScreen({ header: DF.Header({ type: 'list' }), content: slotBox('slot content') }) + '</div>', 'Tab Screen · cố định: Tab Bar, FAB · slot header, content, notices, overlay · SCR-01, SCR-07'),
          cell('<div class="hd-phone">' + DF.TplFullScreen({ header: DF.Header({ type: 'sub-page' }), content: slotBox('slot content') }) + '</div>', 'Full Screen · slot header, content, footer, notices, overlay · SCR-03, 06, 09, 10, Cài đặt'),
          cell('<div class="hd-phone">' + DF.TplFullScreen({ header: DF.Header({ type: 'list' }), overlay: DF.TplBottomSheet({ sheet: DF.BottomSheet({ title: 'slot sheet', content: slotBox('nội dung sheet') }) }) }) + '</div>', 'Bottom Sheet (template) · cố định: Scrim · slot notices, sheet, below · SCR-02, 04, 05, 08')])],
        ['Tab Bar', row([cell(DF.TabBar({}), 'Tab Bar')])],
        ['Priority Flag', row(P.map((p) => cell(DF.PriorityFlag({ priority: p }), p)))],
        ['Task Row', row([board(DF.TaskRow({ priority: 'high' }), 'open · high'), board(DF.TaskRow({ title: 'Gửi báo cáo tuần cho chị Lan', overdue: true, due: 'Hôm qua', priority: 'high', showNote: false }), 'overdue'),
          board(DF.TaskRow({ completion: 'checked' }), 'checked'), board(DF.TaskRow({ completion: 'done', doneAt: 'Xong lúc 09:15', late: true }), 'done · Xong trễ'), board(DF.TaskRow({ highlighted: true, keyword: 'báo cáo', showNote: false }), 'highlighted')])],
        ['Swipe Action', row([board(DF.SwipeAction({ direction: 'left' }), 'left · Xoá'), board(DF.SwipeAction({ direction: 'right' }), 'right · Xong')])],
        ['Quick-Add Sheet', row([cell(DF.QuickAddSheet({}), 'empty'), cell(DF.QuickAddSheet({ value: 'Gửi hợp đồng cho Khách A', due: 'Hôm nay' }), 'filled'), cell(DF.QuickAddSheet({ status: 'error' }), 'error'), cell(DF.QuickAddSheet({ value: 'Mua giấy in', draft: true, showCounter: true }), 'draft · counter')])],
        ['Label Combobox', row(['default', 'create', 'limit', 'empty', 'app-limit'].map((m) => board(DF.LabelCombobox({ mode: m }), m)).concat(board(DF.LabelCombobox({ query: 'Gia', labels: [], showCreate: true }), 'default · showCreate'), board(DF.LabelCombobox({ mode: 'limit', query: 'Gia', showCreate: true, createDisabled: true }), 'limit · showCreate · createDisabled')))],
        ['Multi-Select List', row([board(DF.MultiSelectList({ type: 'labels' }), 'labels'), board(DF.MultiSelectList({ type: 'priority' }), 'priority')])],
        ['Filter Bar', row([board(DF.FilterBar({}), 'default'), board(DF.FilterBar({ active: true }), 'active'), board(DF.FilterBar({ active: true, priorityFilter: 'Thấp', resultCount: 0 }), 'active · 2 chip')])],
        ['Header', row([board(DF.Header({ type: 'list' }), 'list'), board(DF.Header({ type: 'list', filterActive: true }), 'list · filter active'), board(DF.Header({ type: 'done' }), 'done'),
          board(DF.Header({ type: 'detail' }), 'detail · Đã lưu'), board(DF.Header({ type: 'detail', autosave: 'processing' }), 'detail · Đang lưu…'), board(DF.Header({ type: 'sub-page' }), 'sub-page')])],
        ['Settings Row', row(['navigation', 'label', 'label-editing', 'draft'].map((t) => board(DF.SettingsRow({ type: t }), t)))],
        ['Color Palette', row([board(DF.ColorPalette({}), 'palette 12 màu')])],
        ['Empty State · Error State', row(['first-run', 'all-done-today', 'upcoming-empty', 'all-empty', 'no-done-yet', 'filter-no-result', 'search-no-result'].map((t) => board(DF.EmptyState({ type: t }), t)).concat(board(DF.ErrorState(), 'Error State')))]
      ].map(([t, b]) => sec(t, b)).join('');
    },
    /* Tab Screens: mỗi preset một máy tĩnh. App riêng, hẹn giờ không chạy, không gắn thao tác. Bấm máy → tab App ở preset đó */
    screens() {
      const still = { set: () => 0, clear() {} };
      const groups = DF.App.presets();
      $('scrFilter').innerHTML = ['Tất cả', ...groups.map((gp) => gp.scr)].map((c, i) => '<button class="hd-chip" type="button" data-scr="' + c + '" aria-pressed="' + (i === 0) + '">' + c + '</button>').join('');
      $('scrList').innerHTML = groups.map((gp) => '<section class="hd-scr" data-scr="' + gp.scr + '"><h2>' + gp.scr + ' · ' + esc(SCRNAME[gp.scr] || '') + '</h2><p>' + TNL(SCRTN[gp.scr] || 'TN01') + ' · ' + gp.items.length + ' trạng thái</p><div class="hd-grid">' +
        gp.items.map((it) => {
          const app = C_.create({ timers: still }); DF.AppPresets.apply(app, it.key);
          return '<article class="hd-card"><a class="hd-shot" href="#app-' + slugOf(it.key) + '" aria-label="Mở ' + esc(it.key) + ' ở tab App"><div class="hd-phone app-root" inert>' + DF.AppView.render(app) + '</div></a>' +
            '<b>' + esc(it.key.split(' / ')[1]) + '</b><span class="hd-card-n">' + esc(it.name) + '</span><code>' + esc(it.key) + '</code><div class="hd-uses">' +
            (STEPS_OF[it.key] || []).map((s) => '<a href="' + F.hashOf(s.id) + '">' + s.id + '</a>').join('') + '</div></article>';
        }).join('') + '</div></section>').join('');
      $('scrFilter').addEventListener('click', (e) => { const b = e.target.closest('[data-scr]'); if (!b) return;
        $('scrFilter').querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        $('scrList').querySelectorAll('.hd-scr').forEach((s) => { s.hidden = b.dataset.scr !== 'Tất cả' && s.dataset.scr !== b.dataset.scr; }); });
    }
  };

  /* ===== Dùng chung tab Flow và tab App: thu phóng máy, Inspect 5 ngăn ===== */
  function fitDevice(canvas, wrap, dev, zoom) {
    if (!canvas) return 1;
    const base = Math.min(1, Math.max(320, canvas.clientHeight - 110) / 836, Math.max(320, canvas.clientWidth - 32) / 399);
    const z = Math.max(.35, base * (zoom || 1));
    dev.style.transform = 'scale(' + z + ')';
    wrap.style.width = 399 * z + 'px'; wrap.style.height = 836 * z + 'px';
    return z;
  }

  /* Ngăn Component: đếm component .ds-* / .sf-* / .tpl-* trong máy, nhóm theo tầng Base / Snowflake / Template; chú giải màu viền; lần ngược state */
  function compBoxes(dev, mark, layers) {
    const rows = COMPONENTS.map((c) => { const els = [...dev.querySelectorAll('.' + c.cls)]; if (!els.length) return null;
      const vs = new Set(els.map((el) => Object.entries(el.dataset).filter(([k]) => !['id', 'group'].includes(k)).map(([k, v]) => k + '=' + v).join(' · ')).filter(Boolean));
      return { c, n: els.length, vs: [...vs] }; }).filter(Boolean);
    const grp = (layer) => rows.filter((r) => r.c.layer === layer).map((r) => '<button type="button" data-mark="' + r.c.cls + '" aria-pressed="' + (mark === r.c.cls) + '"><span>' + r.c.name + '</span><em>×' + r.n + '</em>' +
      (r.vs.length ? '<small>' + r.vs.slice(0, 4).map(esc).join('<br>') + (r.vs.length > 4 ? '<br>…' : '') + '</small>' : '') + '</button>').join('') || '<small>Không có trên màn này</small>';
    const legend = '<div class="hd-row-end"><span class="hd-legend">' + LAYERS.map(([l, k]) => '<span class="hd-trace-c" data-layer="' + k + '">' + l + '</span>').join('') + '</span>' +
      '<button class="hd-btn' + (layers ? ' pri' : '') + '" type="button" data-layers aria-pressed="' + !!layers + '">' + (layers ? 'Đang tô viền theo tầng' : 'Tô viền theo tầng') + '</button></div>';
    return legend + LAYERS.map(([l, k, title]) => '<div class="hd-box"><b class="hd-trace-c" data-layer="' + k + '">' + title + '</b><div class="hd-comp">' + grp(l) + '</div></div>').join('') +
      '<div class="hd-box"><b>Lần ngược state</b><p>Cây template → slot → component (Snowflake → Base) của trạng thái đang xem, đọc từ DOM của máy. "cố định" là phần template tự có, không phải slot.</p>' +
      (traceHtml(traceTree(dev), false) || '<small>Máy chưa vẽ.</small>') + '</div>';
  }

  /* Nút mã nguồn và thẻ nguồn (refBtn, srcCard của engine) */
  function refBtn(k) {
    const s = SRC.get(k); if (!s) return '';
    return '<button class="hd-ref" type="button" data-ref="' + k + '"' + (s.proto ? ' data-proto' : '') + ' title="' + esc(s.code + ' · ' + s.quote) + '">' + esc(s.label) + ' · ' + esc(s.code) + '</button>';
  }
  const refs = (keys) => '<div class="hd-refs">' + keys.map(refBtn).join('') + '</div>';
  function srcCard(k) {
    const s = SRC.get(k); if (!s) return '';
    return '<div class="hd-src"><div class="hd-src-h"><b>' + esc(s.docName) + '</b>' + (s.proto ? '<span class="hd-sev" data-sev="proto">CHƯA CÓ</span>' : '') +
      '<span class="hd-pill">' + esc(s.code) + '</span>' + (s.proto ? '' : '<span class="hd-pill">dòng ' + s.line + '</span>') + '</div>' +
      '<div class="hd-src-path"><code>' + esc(s.loc) + '</code>' + (s.proto ? '' : '<button class="hd-ref" type="button" data-copy="' + esc(s.loc) + '">Chép</button>') + '</div>' +
      '<blockquote class="hd-src-q">' + esc(s.quote) + '</blockquote></div>';
  }
  function srcGroup(title, keys, seen) {
    const ks = keys.filter((k) => !seen.has(k)); ks.forEach((k) => seen.add(k));
    if (!ks.length) return '';
    return '<span class="hd-k">' + esc(title) + ' · ' + ks.length + '</span>' + ks.map(srcCard).join('');
  }

  /* 10 tình huống giả lập, nhãn như simHTML() của engine */
  const SIMS = [
    ['TN01', [['full', 'Bộ nhớ đầy (MSG-07)'], ['12h', '+12 giờ cho bản nháp (BR-28)'], ['bg', 'App xuống nền (BR-09)']]],
    ['TN02', [['kill', 'Tắt app khi đang chờ hoàn tác']]],
    ['TN03', [['open', 'Mở app (DANG_TAI)'], ['err', 'Lỗi đọc dữ liệu (UC-08 E1)'], ['new', 'Người dùng mới (MSG-15)'], ['many', '+100 việc quá hạn (BR-29, 99+)'], ['nolabel', 'Xoá hết nhãn (SCR-08 "Chưa có nhãn")']]],
    ['', [['reset', 'Đặt lại dữ liệu']]]
  ];
  const PTABS = [['comp', 'Component'], ['trace', 'Truy nguồn'], ['log', 'Nhật ký'], ['review', 'Đối chiếu'], ['sim', 'Giả lập']];

  /* Inspect 5 ngăn cho một máy. o = { dev, wrap, ptabs, body, tnEl, inst(), tn(), label(), onGo(key), after() } */
  function makeInspect(o) {
    const ip = { ptab: 'comp', mark: null, layers: false, sel: null, tracing: false, tn: null, queued: false };
    function mark() {
      o.dev.querySelectorAll('.hd-mark').forEach((el) => el.classList.remove('hd-mark')); if (ip.mark) o.dev.querySelectorAll('.' + ip.mark).forEach((el) => el.classList.add('hd-mark'));
      /* Tô viền theo tầng: mỗi phần tử component nhận hd-l-base / hd-l-sf / hd-l-tpl (màu ở platform.css, chú giải ở ngăn Component) */
      LAYERS.forEach(([, k]) => o.dev.querySelectorAll('.hd-l-' + k).forEach((el) => el.classList.remove('hd-l-' + k)));
      if (ip.layers) COMPONENTS.forEach((c) => o.dev.querySelectorAll('.' + c.cls).forEach((el) => el.classList.add('hd-l-' + layerKey(c.layer))));
    }
    function setTrace(on) { ip.tracing = on; o.dev.classList.toggle('hd-tracing', on); if (!on) o.dev.querySelectorAll('.hd-trace-sel').forEach((x) => x.classList.remove('hd-trace-sel')); }
    function render() {
      const inst = o.inst(); if (!inst) return;
      const app = inst.app, scr = inst.screen(), cur = o.tn(), tn = ip.tn || cur;
      o.tnEl.textContent = cur;
      o.ptabs.innerHTML = PTABS.map(([k, n]) => '<button type="button" role="tab" data-aptab="' + k + '" aria-selected="' + (ip.ptab === k) + '">' + n +
        (k === 'log' ? '<em class="hd-n">' + app.logs.length + '</em>' : k === 'review' ? '<em class="hd-n">' + REV[tn].findings.length + '</em>' : '') + '</button>').join('');
      let html = '';
      if (ip.ptab === 'comp') {
        html = '<span class="hd-k">Component trên màn</span><h2>' + esc(scr) + (SCRNAME[scr] ? ' · ' + esc(SCRNAME[scr]) : '') + '</h2><p>Nhóm theo tầng Base / Snowflake / Template. Bấm một dòng để tô các instance trên máy. Dòng nhỏ là variant (data-*) đang dùng.</p>' + compBoxes(o.dev, ip.mark, ip.layers);
      } else if (ip.ptab === 'trace') {
        const seen = new Set();
        html = '<div class="hd-row-end"><span class="hd-k">Truy nguồn</span><button class="hd-btn' + (ip.tracing ? ' pri' : '') + '" type="button" data-trace aria-pressed="' + ip.tracing + '">' + (ip.tracing ? 'Đang chọn phần tử' : 'Chọn phần tử trên máy') + '</button></div>';
        if (ip.sel) {
          html += '<h2>' + esc(ip.sel.name) + '</h2><p>' + ip.sel.keys.length + ' nguồn. Đường dẫn tính từ thư mục gốc <span class="hd-code">Dayflow/</span>.</p>' +
            '<div><button class="hd-btn" type="button" data-clearsel>Xem nguồn của cả màn</button></div>' + srcGroup('Thành phần đã chọn', ip.sel.keys, seen);
        } else {
          const sk = SRC.screenKeys(app), extra = o.extraKeys ? o.extraKeys() : null;
          html += '<h2>' + esc(o.label()) + '</h2><p>Đường dẫn tính từ thư mục gốc <span class="hd-code">Dayflow/</span>; bấm "Chép" để dán vào editor. Nguồn "CHƯA CÓ" là chỗ prototype tự đặt, cần chốt.</p>' +
            (extra ? srcGroup(extra.name, extra.keys, seen) : '') +
            SRC.noticeKeys(app).map((n) => srcGroup(n.name, n.keys, seen)).join('') +
            srcGroup('Trạng thái mẫu', SRC.presetKeys(inst.key), seen) +
            srcGroup(sk.name, sk.keys, seen);
        }
        html += '<p>Bật "Chọn phần tử trên máy" rồi chạm một thành phần để xem nó đến từ tài liệu nào. Tắt để bấm thử app.</p>';
      } else if (ip.ptab === 'log') {
        const L = app.logs;
        html = '<div class="hd-row-end"><span class="hd-k">Nhật ký · ' + L.length + '</span><button class="hd-btn" type="button" data-clearlog' + (L.length ? '' : ' disabled') + '>Xoá nhật ký</button></div>' +
          '<p>Mỗi thao tác trên máy được ghi cùng bước flow và dòng tài liệu quy định thao tác đó. Bấm mã nguồn để mở thẻ ở ngăn Truy nguồn.</p>' +
          (L.length ? '<ul class="hd-log">' + L.map((l) => '<li><div class="hd-log-h"><time>' + esc(l.time) + '</time>' +
            (l.step ? '<span class="hd-step-id">' + esc(l.step) + '</span>' : '<span class="hd-step-id" data-off>ngoài flow</span>') + '<span>' + esc(l.text) + '</span></div>' + refs(l.refs) + '</li>').join('') + '</ul>'
            : '<p>Chưa có thao tác. Bấm thử trên máy hoặc chọn một trạng thái.</p>');
      } else if (ip.ptab === 'review') {
        const R = REV[tn], c = { lech: 0, thieu: 0, mo: 0 }; R.findings.forEach((f) => { c[f.sev]++; });
        html = '<span class="hd-k">Đối chiếu flow với PRD/SRS</span><div class="hd-filter" role="group" aria-label="Tính năng">' +
          ['TN01', 'TN02', 'TN03'].map((t) => '<button class="hd-chip" type="button" data-rtn="' + t + '" aria-pressed="' + (t === tn) + '">' + t + '</button>').join('') + '</div>' +
          '<p>So <span class="hd-code">design/flow.md</span> và quyết định research với PRD, SRS ' + tn + '. Mặc định theo ' + esc(o.tnWhy ? o.tnWhy() : 'TN của màn đang xem (' + scr + ' → ' + cur + ')') + '.</p>' +
          '<div class="hd-sum"><span class="hd-sev" data-sev="khop">' + R.matched.length + ' khớp</span><span class="hd-sev" data-sev="lech">' + c.lech + ' lệch</span><span class="hd-sev" data-sev="thieu">' + c.thieu + ' thiếu</span><span class="hd-sev" data-sev="mo">' + c.mo + ' mơ hồ</span></div>' +
          R.findings.map((f) => { const p = has(DF.App.OLD_MAP, f.go) ? DF.App.OLD_MAP[f.go] : null;
            return '<div class="hd-box"><div class="hd-src-h"><span class="hd-sev" data-sev="' + f.sev + '">' + REV.SEV[f.sev] + '</span></div><b>' + esc(f.title) + '</b><p>' + esc(f.body) + '</p><p><b>Đề xuất:</b> ' + esc(f.fix) + '</p>' + refs(f.refs) +
              (p ? '<div><button class="hd-btn" type="button" data-go="' + esc(p) + '">Xem trên máy · ' + esc(p) + '</button></div>' : '') + '</div>'; }).join('') +
          '<details class="hd-box hd-ok"><summary>' + R.matched.length + ' điểm đã khớp</summary><ul>' + R.matched.map(([t, r]) => '<li>' + esc(t) + refs(r) + '</li>').join('') + '</ul></details>';
      } else {
        const S = app.S, k = (x) => C_.SORTNAME[x];
        html = '<span class="hd-k">Giả lập</span><h2>Tình huống khó bấm ra trên máy thật</h2>' +
          SIMS.map(([t, btns]) => '<div class="hd-box"><b>' + (t || 'Dữ liệu') + '</b><div class="hd-sims">' + btns.map(([id, n]) => '<button class="hd-chip" type="button" data-sim="' + id + '"' + (id === 'full' ? ' aria-pressed="' + !!S.storageFull + '"' : '') + '>' + esc(n) + '</button>').join('') + '</div>' +
            (t === 'TN01' ? '<p>Bản nháp hiện tại: ' + (S.draft ? '"' + esc(S.draft.title || 'Không có tiêu đề') + '"' : 'không có') + ' · Bản nháp lưu trữ: ' + S.archive.length + '/20 · Nhãn: ' + S.labels.length + '/20</p>'
              : t === 'TN02' ? '<p>Chưa xong: ' + app.openTasks().length + ' · Đã xong: ' + app.doneTasks().length + ' · Hôm nay: ' + app.todayCount() + '</p>'
                : t === 'TN03' ? '<p>Hôm nay: ' + app.todayCount() + ' việc · Bộ lọc đang nhớ: ' + ['today', 'upcoming', 'all'].map((x) => C_.TABNAME[x] + ' ' + (app.hasFilter(app.pref(x)) ? 'có' : 'không') + ' / ' + k(app.pref(x).sort)).join(' · ') + '</p>' : '') + '</div>').join('');
      }
      o.body.innerHTML = html;
    }
    /* Vẽ lại sau khi máy vẽ xong (events.js vẽ ở microtask, đăng ký trước) */
    function later() { if (ip.queued) return; ip.queued = true; Promise.resolve().then(() => { ip.queued = false; if (o.after) o.after(); mark(); render(); }); }
    function fresh() { ip.sel = null; ip.tn = null; }

    o.ptabs.addEventListener('click', (e) => { const b = e.target.closest('[data-aptab]'); if (b) { ip.ptab = b.dataset.aptab; render(); } });
    o.body.addEventListener('click', (e) => {
      const inst = o.inst();
      const r = e.target.closest('[data-ref]'); if (r) { const s = SRC.get(r.dataset.ref); ip.sel = { keys: [s.key], name: s.code + ' · ' + s.docName }; ip.ptab = 'trace'; render(); return; }
      const c = e.target.closest('[data-copy]'); if (c) { const txt = c.dataset.copy; const fail = () => { c.textContent = 'Chọn để chép'; const rg = document.createRange(); rg.selectNodeContents(c.previousElementSibling); const s = getSelection(); s.removeAllRanges(); s.addRange(rg); };
        try { navigator.clipboard.writeText(txt).then(() => { c.textContent = 'Đã chép'; }, fail); } catch (_) { fail(); } return; }
      if (e.target.closest('[data-trace]')) { setTrace(!ip.tracing); render(); return; }
      if (e.target.closest('[data-clearsel]')) { ip.sel = null; setTrace(ip.tracing); o.dev.querySelectorAll('.hd-trace-sel').forEach((x) => x.classList.remove('hd-trace-sel')); render(); return; }
      if (e.target.closest('[data-clearlog]')) { inst.app.logs.length = 0; render(); return; }
      if (e.target.closest('[data-layers]')) { ip.layers = !ip.layers; mark(); render(); return; }
      const m = e.target.closest('[data-mark]'); if (m) { ip.mark = ip.mark === m.dataset.mark ? null : m.dataset.mark; mark(); render(); return; }
      const t = e.target.closest('[data-rtn]'); if (t) { ip.tn = t.dataset.rtn === o.tn() ? null : t.dataset.rtn; render(); return; }
      const g = e.target.closest('[data-go]'); if (g) { fresh(); o.onGo(g.dataset.go); return; }
      const s = e.target.closest('[data-sim]'); if (s) { inst.sim(s.dataset.sim); later(); }
    });
    /* Chọn phần tử (select() của engine): chặn thao tác của app ở pha capture, tra khoá nguồn của phần tử */
    const block = (e) => { if (ip.tracing && o.dev.contains(e.target)) { e.preventDefault(); e.stopPropagation(); } };
    ['pointerdown', 'mousedown', 'input', 'keydown'].forEach((ev) => o.wrap.addEventListener(ev, block, true));
    o.wrap.addEventListener('click', (e) => {
      if (!ip.tracing || !o.dev.contains(e.target)) return;
      e.preventDefault(); e.stopPropagation();
      const app = o.inst().app, hit = SRC.elementKeys(e.target, app, o.dev);
      o.dev.querySelectorAll('.hd-trace-sel').forEach((x) => x.classList.remove('hd-trace-sel'));
      if (hit) { hit.el.classList.add('hd-trace-sel'); ip.sel = { keys: hit.keys, name: hit.name }; }
      else { const sk = SRC.screenKeys(app); ip.sel = { keys: sk.keys, name: sk.name }; }
      ip.ptab = 'trace'; render();
    }, true);
    return { st: ip, render, later, mark, fresh };
  }

  /* ===== Tab 5: Flow · chạy theo luồng (cây TN → luồng → bước, máy DF.App, Inspect) =====
     Mở bước: bật preset của bước, hiện gợi ý. Log có `step` → đánh dấu bước đã đi (như hitSteps của engine).
     Log phát ra lúc đang bật preset chỉ tính cho chính bước đang mở. */
  const fl = { inst: null, step: null, free: null, q: '', closed: new Set(), hit: new Set(), zoom: 1, help: false, applying: false, ins: null };
  const chev = '<svg class="hd-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>';
  const flowOf = (s) => F.byFlow[s.flow];
  const nextOf = (s) => F.steps[F.steps.indexOf(s) + 1] || null;
  const flTn = () => fl.step ? fl.step.tn : (SCRTN[fl.inst.screen()] || 'TN01');

  function hitStep(id) { if (!has(F.byStep, id) || fl.hit.has(id)) return; fl.hit.add(id); }
  function checkKhi() { F.steps.forEach((s) => { if (s.khi && !fl.hit.has(s.id) && s.khi(fl.inst.app)) hitStep(s.id); }); }

  function renderTree() {
    const q = norm(fl.q.trim());
    const hit = (t) => !q || norm(t).includes(q);
    const body = Object.keys(F.TN).map((tn) => {
      const fs = F.flows.filter((f) => f.tn === tn).map((f) => ({ f, steps: f.steps.filter((s) => hit(s.id + ' ' + s.tx + ' ' + F.NHANH_TEN[s.nhanh]) || hit(f.id + ' ' + f.name) || hit(TNL(tn))) })).filter((x) => x.steps.length);
      if (!fs.length) return '';
      const open = !fl.closed.has(tn) || !!q;
      return '<div><button class="hd-tn" type="button" data-tog="' + tn + '" aria-expanded="' + open + '">' + chev + '<span>' + TNL(tn) + '</span><small>' + F.flows.filter((f) => f.tn === tn).length + '</small></button>' +
        (open ? fs.map(({ f, steps }) => { const fo = !fl.closed.has(f.id) || !!q; const done = f.steps.filter((s) => fl.hit.has(s.id)).length;
          return '<button class="hd-fl" type="button" data-tog="' + f.id + '" aria-expanded="' + fo + '">' + chev + '<b>' + f.id + '</b><span>' + esc(f.short) + '</span><small>' + (done ? done + '/' : '') + f.steps.length + '</small></button>' +
            (fo ? '<ul class="hd-steps">' + steps.map((s) => { const on = fl.step === s; const h = fl.hit.has(s.id);
              return '<li><button class="hd-step' + (on ? ' on' : '') + (h && !on ? ' hit' : '') + '" type="button" data-step="' + s.id + '"' + (on ? ' aria-current="step"' : '') + '><i>' + (h && !on ? '✓' : s.i + 1) + '</i><span>' + esc(s.tx) + '</span>' +
                (s.nhanh !== 'chinh' ? '<b class="hd-nhanh" data-nhanh="' + s.nhanh + '" title="' + esc(s.nhanhVi) + '">' + F.NHANH_TEN[s.nhanh] + '</b>' : '') + '</button></li>'; }).join('') + '</ul>' : ''); }).join('') : '') + '</div>';
    }).join('');
    /* Đếm bước theo loại nhánh (chú giải nhãn trên cây) */
    $('tree').innerHTML = (body || '<p class="hd-empty">Không có luồng hay bước nào khớp "' + esc(fl.q) + '".</p>') +
      '<p class="hd-nhanh-dem">Loại nhánh: ' + Object.keys(F.NHANH_TEN).map((k) => '<b class="hd-nhanh" data-nhanh="' + k + '">' + F.NHANH_TEN[k] + ' ' + F.nhanhDem[k] + '</b>').join(' ') + '</p>';
  }
  function renderCrumb() {
    const s = fl.step, f = s && flowOf(s), scr = fl.inst.screen();
    $('crumb').innerHTML = '<span>' + TNL(flTn()) + '</span>' +
      (s ? '<span aria-hidden="true">›</span><span>' + f.id + ' ' + esc(f.short) + '</span><span aria-hidden="true">›</span><b>' + (s.i + 1) + '. ' + esc(s.tx) + '</b>'
        : '<span aria-hidden="true">›</span><b>' + esc(fl.free || fl.inst.key || '') + '</b><span aria-hidden="true">·</span><span>Đang hiện ' + esc(scr) + (SCRNAME[scr] ? ' ' + esc(SCRNAME[scr]) : '') + '</span>');
  }
  function renderTip() {
    const s = fl.step;
    if (!s) { $('tip').innerHTML = '<span>Máy đang ở ' + esc(fl.inst.key || '') + '. Chọn một bước ở cột trái để chạy theo luồng.</span>'; return; }
    const n = nextOf(s), done = fl.hit.has(s.id);
    $('tip').innerHTML = '<span class="hd-dot" aria-hidden="true"></span><span><strong>' + s.id + '</strong> · ' + esc(s.hint) + '</span>' +
      (done ? '<span class="hd-done">Đã đi bước này</span>' : '') +
      (n ? '<button class="hd-btn' + (done ? ' pri' : '') + '" type="button" data-next>' + (flowOf(n) === flowOf(s) ? 'Bước tiếp · ' + n.id : 'Sang ' + n.flow + ' · ' + esc(flowOf(n).short)) + '</button>' : '<span>Hết mọi luồng.</span>');
  }
  function flowFit() { fitDevice($('canvas'), $('flowWrap'), $('flowDevice'), fl.zoom); $('zVal').textContent = Math.round(fl.zoom * 100) + '%'; }
  function renderFlow(push) {
    renderTree(); renderCrumb(); renderTip(); fl.ins.mark(); fl.ins.render(); flowFit();
    if (push && view === 'flow') {
      const h = fl.step ? F.hashOf(fl.step.id) : null;
      if (h && location.hash !== h) history.replaceState(null, '', h);
      const on = $('tree').querySelector('.hd-step.on'); if (on) on.scrollIntoView({ block: 'nearest' });
    }
  }
  function openStep(s, push = true) {
    fl.step = s; fl.free = null; fl.closed.delete(s.tn); fl.closed.delete(s.flow); fl.ins.fresh();
    fl.applying = true; try { fl.inst.preset(s.preset); } finally { fl.applying = false; }
    checkKhi(); renderFlow(push);
  }
  function openFree(key, push) {
    fl.step = null; fl.free = key; fl.ins.fresh();
    fl.applying = true; try { fl.inst.preset(key); } finally { fl.applying = false; }
    renderFlow(push);
  }
  function stepBy(d) {
    const i = fl.step ? F.steps.indexOf(fl.step) : -1;
    const j = i < 0 ? (d > 0 ? 0 : F.steps.length - 1) : Math.min(F.steps.length - 1, Math.max(0, i + d));
    if (j !== i) openStep(F.steps[j]);
  }

  BUILD.flow = function () {
    $('qIcon').innerHTML = DF.icon('search', 16);
    fl.inst = DF.App.mount($('flowDevice'));
    fl.ins = makeInspect({ dev: $('flowDevice'), wrap: $('flowWrap'), ptabs: $('flowPtabs'), body: $('flowPbody'), tnEl: $('flowTn'), inst: () => fl.inst, tn: flTn,
      tnWhy: () => fl.step ? 'TN của bước đang mở (' + fl.step.id + ' → ' + fl.step.tn + ')' : 'TN của màn đang xem (' + fl.inst.screen() + ' → ' + flTn() + ')',
      label: () => fl.step ? fl.step.id + ' · ' + fl.inst.key : (fl.inst.key || ''),
      extraKeys: () => fl.step ? { name: 'Bước ' + fl.step.id, keys: fl.step.refs } : null,
      onGo: (k) => openFree(k, true), after: () => { renderCrumb(); renderTip(); renderTree(); } });
    fl.inst.on('log', (l) => { if (l.step && (!fl.applying || (fl.step && l.step === fl.step.log))) hitStep(l.step); fl.ins.later(); });
    fl.inst.on('change', () => { if (!fl.applying) checkKhi(); fl.ins.later(); });
    $('tree').addEventListener('click', (e) => {
      const t = e.target.closest('[data-tog]'); if (t) { const k = t.dataset.tog; fl.closed.has(k) ? fl.closed.delete(k) : fl.closed.add(k); renderTree(); return; }
      const sp = e.target.closest('[data-step]'); if (sp) openStep(F.byStep[sp.dataset.step]);
    });
    $('stQ').addEventListener('input', (e) => { fl.q = e.target.value; renderTree(); });
    $('tip').addEventListener('click', (e) => { if (e.target.closest('[data-next]') && fl.step && nextOf(fl.step)) openStep(nextOf(fl.step)); });
    $('rerun').addEventListener('click', () => { if (fl.step) openStep(fl.step); else openFree(fl.free || fl.inst.key, false); });
    $('helpBtn').addEventListener('click', () => { fl.help = !fl.help; $('help').hidden = !fl.help; $('helpBtn').setAttribute('aria-expanded', String(fl.help)); });
    $('zIn').addEventListener('click', () => { fl.zoom = Math.min(1.6, Math.round((fl.zoom + .1) * 10) / 10); flowFit(); });
    $('zOut').addEventListener('click', () => { fl.zoom = Math.max(.5, Math.round((fl.zoom - .1) * 10) / 10); flowFit(); });
    addEventListener('keydown', (e) => {
      if (view !== 'flow' || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
      if (e.target.closest && e.target.closest('input,textarea,select,[contenteditable]')) return;
      e.preventDefault(); stepBy(e.key === 'ArrowRight' ? 1 : -1);
    });
    new ResizeObserver(() => { if (view === 'flow') flowFit(); }).observe($('canvas'));
  };

  /* ===== Tab 6: App · chạy tự do (trạng thái mẫu theo SCR, máy DF.App, Inspect) ===== */
  const ap = { inst: null, q: '', ins: null };
  const appTn = () => SCRTN[ap.inst.screen()] || 'TN01'; /* Cài đặt chưa có mã SCR → TN01 */
  function appList() {
    const q = norm(ap.q.trim()), cur = ap.inst && ap.inst.key;
    $('appList').innerHTML = DF.App.presets().map((gp) => {
      const items = gp.items.filter((it) => !q || norm(it.key + ' ' + it.name + ' ' + it.from.join(' ')).includes(q));
      if (!items.length) return '';
      return '<div class="hd-app-scr"><small>' + gp.scr + '</small><span>' + esc(SCRNAME[gp.scr] || '') + '</span></div>' +
        items.map((it) => '<button class="hd-app-item" type="button" data-preset="' + esc(it.key) + '" aria-pressed="' + (it.key === cur) + '"><code>' + esc(it.key.split(' / ')[1]) + '</code><span>' + esc(it.name) + '</span></button>').join('');
    }).join('') || '<p class="hd-empty">Không có trạng thái nào khớp.</p>';
  }
  function appCrumb() {
    if (!ap.inst) return; const k = ap.inst.key || '', scr = ap.inst.screen(), st = STEPS_OF[k] || [];
    $('appCrumb').innerHTML = '<span>Trạng thái</span><span aria-hidden="true">›</span><b>' + esc(k) + '</b><span aria-hidden="true">·</span><span>Đang hiện ' + esc(scr) + (SCRNAME[scr] ? ' ' + esc(SCRNAME[scr]) : '') + '</span>' +
      (st.length ? '<span aria-hidden="true">·</span><a class="hd-a" href="' + F.hashOf(st[0].id) + '">Chạy theo luồng ' + st[0].id + '</a>' : '');
  }
  function appFit() { fitDevice($('appCanvas'), $('appWrap'), $('appDevice'), 1); }
  function appHash() { if (!ap.inst || !ap.inst.key) return; const h = '#app-' + slugOf(ap.inst.key); if (view === 'app' && location.hash !== h) history.replaceState(null, '', h); }
  function setPreset(k) { ap.inst.preset(k); ap.ins.fresh(); appList(); appCrumb(); appHash(); ap.ins.mark(); ap.ins.render(); }

  BUILD.app = function () {
    $('appQIcon').innerHTML = DF.icon('search', 16);
    ap.inst = DF.App.mount($('appDevice'));
    ap.ins = makeInspect({ dev: $('appDevice'), wrap: $('appWrap'), ptabs: $('appPtabs'), body: $('appPbody'), tnEl: $('appTn'), inst: () => ap.inst, tn: appTn,
      label: () => ap.inst.key || '', onGo: setPreset, after: appCrumb });
    ap.inst.on('change', ap.ins.later);
    ap.inst.on('log', ap.ins.later);
    $('appList').addEventListener('click', (e) => { const b = e.target.closest('[data-preset]'); if (b) setPreset(b.dataset.preset); });
    $('appQ').addEventListener('input', (e) => { ap.q = e.target.value; appList(); });
    $('appReset').addEventListener('click', () => { ap.inst.reset(); ap.ins.fresh(); appList(); appCrumb(); appHash(); ap.ins.render(); });
    new ResizeObserver(() => { if (view === 'app') appFit(); }).observe($('appCanvas'));
    appList(); appCrumb(); ap.ins.render();
  };

  /* ===== Hash: #token #ds #snowflake #screens #flow #app
     #f1-1…#f3-3, #uc-08 (luồng) · #f1-1-3 (bước; #f1-1-3-2 cũ → bước) · #scr-01…#scr-10 (trạng thái đầu của màn, tab Flow)
     #app-<preset> · khoá cũ của prototype (vd #loc-khong-co) → preset qua DF.App.OLD_MAP, tab App ===== */
  const firstOf = (scr) => { const gp = DF.App.presets().find((x) => x.scr === scr); return gp ? gp.items[0].key : null; };
  function route() {
    const h = location.hash.slice(1).toLowerCase();
    const fh = F.fromHash(h);
    const scr = !fh && /^scr-\d\d$/.test(h) && firstOf(h.toUpperCase()) ? h.toUpperCase() : null;
    const appKey = fh || scr ? null : appKeyOf(h);
    const next = fh || scr ? 'flow' : (appKey || h.startsWith('app-')) ? 'app' : (['token', 'ds', 'snowflake', 'screens', 'flow', 'app'].includes(h) ? h : 'flow');
    view = next;
    document.querySelectorAll('.hd-view').forEach((v) => { v.hidden = v.id !== 'v-' + next; });
    document.querySelectorAll('.hd-tabs a').forEach((a) => { if (a.dataset.view === next) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    if (BUILD[next] && !built[next]) { BUILD[next](); built[next] = true; }
    if (next === 'flow') {
      if (fh) { if (fl.step !== fh.step) openStep(fh.step, true); else renderFlow(true); }
      else if (scr) openFree(firstOf(scr), false);
      else if (!fl.step && !fl.free) openStep(F.steps[0], false);
      else renderFlow(false);
    } else if (next === 'app') { if (appKey && ap.inst.key !== appKey) setPreset(appKey); else if (appKey) appHash(); appFit(); }
    else scrollTo(0, 0);
  }
  addEventListener('hashchange', route);
  route();
}
