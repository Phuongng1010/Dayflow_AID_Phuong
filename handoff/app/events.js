/* Dayflow · App chạy thật — gắn thao tác vào máy và API công khai DF.App.
   Chạm (click), gõ (input, IME tiếng Việt), phím (Enter, Esc), vuốt trái / phải và kéo (pointer).
   Hẹn giờ (snackbar 5 giây, hoàn thành 1 giây, tự lưu 500 ms, tìm 300 ms) nằm ở state; ở đây chỉ vẽ lại
   mỗi giây khi có snackbar để đếm ngược.
   Component DS không nhận data-act, nên thao tác được nhận theo class / aria-label của component.
   Cần nạp trước: design-system, app/state.js, app/view.js, app/presets.js.

   API:
     const m = DF.App.mount(el, { preset: 'SCR-01 / CO_DU_LIEU' });  // mount nhiều lần được, mỗi máy một state
     DF.App.preset('SCR-09 / CO_KET_QUA')   // máy mount gần nhất (hoặc m.preset(…))
     DF.App.presets()                       // [{ scr, items: [{ key, name, from }] }]
     DF.App.reset()                         // về dữ liệu mẫu
     DF.App.on('log' | 'change', fn)        // fn(data, instance); log = { time, step, text, refs }
     DF.App.OLD_MAP                         // khoá PRESET cũ → khoá mới */
(function (g) {
  const DF = g.DF;
  const C = DF.AppCore;

  function bind(root, app) {
    let queued = false, rendering = false, composing = false, drag = null, suppressClick = false, alive = true;
    const doc = root.ownerDocument;

    /* ===== Vẽ ===== */
    function snapFocus() {
      const a = doc.activeElement; if (!a || !root.contains(a) || !/^(INPUT|TEXTAREA)$/.test(a.tagName)) return null;
      const cls = a.className, same = [...root.querySelectorAll(a.tagName.toLowerCase())].filter((x) => x.className === cls);
      let s = null, e = null; try { s = a.selectionStart; e = a.selectionEnd; } catch (_) {}
      return { tag: a.tagName.toLowerCase(), cls, i: same.indexOf(a), s, e };
    }
    function restoreFocus(f) {
      if (!f) return; const el = [...root.querySelectorAll(f.tag)].filter((x) => x.className === f.cls)[f.i]; if (!el) return;
      el.focus({ preventScroll: true }); try { if (f.s != null) el.setSelectionRange(f.s, f.e); } catch (_) {}
    }
    const HINT = { add: '.sf-quick-add-sheet__input', labQ: '.sf-label-combobox .ds-text-field__input', search: '.app-search .ds-text-field__input', labelEdit: '.sf-settings-row__field' };
    function applyHint() {
      const h = app.UI.focus; if (!h) return; app.UI.focus = null;
      if (h === 'sort') { const s = root.querySelector('.app-sort'); if (s && s.scrollIntoView) s.scrollIntoView({ block: 'center' }); return; }
      const el = root.querySelector(HINT[h]); if (!el) return;
      el.focus({ preventScroll: true }); try { const n = el.value.length; if (h === 'labelEdit') el.select(); else el.setSelectionRange(n, n); } catch (_) {}
    }
    function draw() {
      queued = false; if (!alive || composing || drag) return;
      rendering = true;
      const f = snapFocus();
      root.innerHTML = DF.AppView.render(app);
      restoreFocus(f); applyHint();
      rendering = false;
    }
    function schedule() { if (queued) return; queued = true; Promise.resolve().then(draw); }
    const offChange = app.on('change', schedule);
    const offVib = app.on('vibrate', () => { try { const n = g.navigator; if (n && n.vibrate && (!n.userActivation || n.userActivation.hasBeenActive)) n.vibrate(12); } catch (_) {} }); /* rung nhẹ BR-13 */
    const tick = g.setInterval(() => { if (app.UI.snack) schedule(); }, 1000);
    const clockTick = g.setInterval(schedule, 15000);

    /* ===== Chạm ===== */
    const idx = (el, sel, scope) => [...scope.querySelectorAll(sel)].indexOf(el);
    const rowId = (el) => { const r = el.closest('.sf-task-row[data-id]') || (el.closest('.sf-swipe-action') || el).querySelector('.sf-task-row[data-id]'); return r ? r.dataset.id : null; };
    function onClick(e) {
      if (suppressClick) { e.preventDefault(); return; }
      const t = e.target; const q = (sel) => { const el = t.closest(sel); return el && root.contains(el) ? el : null; };
      const b = t.closest('button'); if (b && b.disabled) return;
      const UI = app.UI; let el;

      /* Hộp thoại chặn mọi thứ phía sau */
      if (UI.dialog) { if ((el = q('.ds-dialog__actions .ds-button'))) { const all = [...el.parentNode.querySelectorAll('.ds-button')]; if (all.length > 1 && el === all[0]) app.dialogCancel(); else app.dialogOk(); } return; }
      if ((el = q('[data-app="snack"] .ds-snackbar__action'))) return app.undo();
      if ((el = q('[data-app="toast"] .ds-snackbar__action'))) return app.toastView();
      if (q('[data-app-scrim]')) { if (UI.menu) app.closeMenu(); else if (UI.sheet) app.closeSheet(); else if (UI.add) app.closeAdd(); return; }

      /* Menu */
      if ((el = q('.app-menu .ds-menu__item'))) {
        const kind = el.closest('.app-menu').dataset.kind, i = idx(el, '.ds-menu__item', el.closest('.ds-menu'));
        if (kind === 'prio') app.prioPick([3, 2, 1, 0][i]);
        else if (kind === 'done') app.clearDone();
        else if (kind === 'detail') app.detailDelete();
        else if (kind === 's-status') app.sStatus(['all', 'open', 'done'][i]);
        else if (kind === 's-label') { const l = app.sortedLabels()[i]; if (l) app.sLabel(l.id); }
        else if (kind === 's-prio') app.sPrio([3, 2, 1, 0][i]);
        return;
      }

      /* SCR-04 Chọn hạn */
      let sh;
      if ((sh = q('[data-app-sheet="due"]'))) {
        if (q('.ds-bottom-sheet__header .ds-icon-button')) return app.closeSheet();
        if ((el = q('.ds-date-picker__shortcut'))) { const i = idx(el, '.ds-date-picker__shortcut', sh), L = app.dueShortcuts(); return i < L.length ? app.duePick(L[i][1]) : app.dueClear(); }
        if ((el = q('.ds-date-picker__month .ds-icon-button'))) return app.dueMonth(el.getAttribute('aria-label') === 'Tháng trước' ? -1 : 1);
        if ((el = q('.ds-date-picker__day'))) { if (el.dataset.type === 'outside') return; const m = app.UI.picker.month; return app.duePick(C.iso(new Date(m.y, m.m, Number(el.textContent)))); }
        if (q('.ds-date-picker__row')) return app.dueToggleTime();
        if (q('.ds-bottom-sheet__footer .ds-button')) return app.dueOk();
        return;
      }
      /* SCR-05 Chọn nhãn */
      if ((sh = q('[data-app-sheet="labels"]'))) {
        if (q('.ds-bottom-sheet__done')) return app.labelOk();
        if (q('.sf-label-combobox__create')) return app.labelCreate();
        if ((el = q('.ds-option'))) { const c = app.labelChoices(), l = c.list[idx(el, '.ds-option', sh)]; if (l) app.labelToggle(l.id); return; }
        if (q('.ds-text-field__clear')) return app.labelQuery('');
        return;
      }
      /* SCR-08 Bộ lọc & sắp xếp */
      if ((sh = q('[data-app-sheet="filter"]'))) {
        if (q('.ds-bottom-sheet__header .ds-icon-button')) return app.closeSheet();
        if ((el = q('.sf-multi-select-list[data-type="labels"] .ds-option'))) { const l = app.sortedLabels()[idx(el, '.ds-option', el.closest('.sf-multi-select-list'))]; if (l) app.fToggleLabel(l.id); return; }
        if ((el = q('.sf-multi-select-list[data-type="priority"] .ds-option'))) return app.fTogglePrio([3, 2, 1, 0][idx(el, '.ds-option', el.closest('.sf-multi-select-list'))]);
        if ((el = q('.app-sort .ds-menu__item'))) return app.fSort(['due', 'prio', 'new'][idx(el, '.ds-menu__item', el.closest('.ds-menu'))]);
        if (q('[data-app="f-reset"]')) return app.fReset();
        if (q('.ds-bottom-sheet__footer .ds-button')) return app.applyFilter();
        return;
      }
      /* SCR-02 Thêm nhanh + bàn phím giả */
      if ((sh = q('[data-app-sheet="add"]'))) {
        if ((el = q('.sf-quick-add-sheet__chips .ds-chip'))) {
          const i = idx(el, '.ds-chip', el.parentNode);
          if (t.closest('.ds-chip__remove')) return [app.addClearDue, app.addClearPrio, () => app.addRemoveLabel()][i]();
          return [() => app.openDue('add'), () => app.openPrio('add'), () => app.openLabels('add')][i]();
        }
        if (q('[aria-label="Mở chi tiết"]')) return app.expand();
        if (q('.sf-quick-add-sheet__footer .ds-button')) return app.saveAdd(false);
        return;
      }
      if (q('.ds-keyboard__key[data-accent]')) { if (UI.add && !UI.page) app.saveAdd(true); else if (UI.page === 'search') app.searchNow(); return; }

      /* SCR-09 Tìm kiếm */
      if (q('.app-search .ds-text-field__cancel')) return app.searchCancel();
      if (q('.app-search .ds-text-field__clear')) return app.searchClear();
      if ((el = q('[data-app="s-menu"]'))) return app.searchMenu(el.dataset.k);
      if (q('[data-app="s-clearf"]')) return app.sClearF();

      /* Dòng việc */
      if ((el = q('.sf-swipe-action__button[data-action="delete"]'))) { const id = rowId(el); if (id) app.swipeDelete(id); return; }
      if (q('.sf-swipe-action .sf-task-row')) return app.closeSwipe();
      if (UI.swipe) app.closeSwipe();
      if ((el = q('.sf-task-row .ds-checkbox'))) { const id = rowId(el), tk = app.S.tasks.find((x) => x.id === id); if (!tk) return; return tk.status === 'DONE' ? app.reopen(id) : app.complete(id, 'circle'); }
      if ((el = q('.sf-task-row__content'))) { const id = rowId(el); if (id) app.openTask(id); return; }

      /* SCR-01 / SCR-07 */
      if ((el = q('.sf-tab-bar__item'))) return app.setTab(el.dataset.tab);
      if (q('.ds-fab')) return app.openAdd();
      if (q('[data-app="collapse"]')) return app.toggleCollapse();
      if (q('.sf-error-state .ds-button')) return app.retry();
      if (q('.sf-empty-state[data-type="filter-no-result"] .ds-button')) return app.clearFilter();
      if (q('.sf-empty-state .ds-button')) return app.emptyAdd();
      if (q('.sf-filter-bar__sort')) return app.openFilter(true);
      if (q('.sf-filter-bar__clear')) return app.clearFilter();
      if ((el = q('.sf-filter-bar__chips .ds-chip'))) { const kind = idx(el, '.ds-chip', el.parentNode) === 0 ? 'l' : 'p'; return el.dataset.selected === 'true' ? app.chipRemove(kind) : app.openFilter(false); }
      if (q('.sf-header[data-type="list"] [aria-label="Tìm kiếm"]')) return app.openSearch();
      if (q('.sf-header__filter .ds-icon-button')) return app.openFilter(false);
      if (q('.sf-header[data-type="list"] [aria-label="Cài đặt"]')) return app.settings();
      if (q('.sf-header[data-type="done"] [aria-label="Thêm"]')) return app.doneMenu();

      /* SCR-03 Chi tiết */
      if (q('.sf-header[data-type="detail"] [aria-label="Quay lại"]')) return app.detailBack();
      if (q('.sf-header[data-type="detail"] [aria-label="Thêm"]')) return app.detailMenu();
      if (q('.app-detail__head .ds-checkbox')) return app.detailComplete();
      if ((el = q('.app-detail [data-field]'))) { const k = el.dataset.field; return k === 'due' ? app.openDue('detail') : k === 'prio' ? app.openPrio('detail') : app.openLabels('detail'); }

      /* Cài đặt, SCR-06, SCR-10 */
      if (q('.sf-header[data-type="sub-page"] [aria-label="Quay lại"]')) return app.pageBack();
      if (q('[data-app="labelmgr"]')) return app.labelMgr();
      if (q('[data-app="drafts"]')) return app.drafts();
      if ((el = q('.app-palette .ds-color-swatch'))) return app.palPick(el.closest('.app-palette').dataset.id, idx(el, '.ds-color-swatch', el.closest('.app-palette')));
      const lr = q('.sf-settings-row[data-type="label"], .sf-settings-row[data-type="label-editing"]');
      if (lr) {
        const id = lr.dataset.id;
        if (t.closest('.ds-color-swatch')) return app.palToggle(id);
        if (t.closest('[aria-label="Xoá"]')) return app.labelDelete(id);
        if (t.closest('.sf-settings-row__title')) return app.labelEdit(id);
        return;
      }
      const dr = q('.sf-settings-row[data-type="draft"]');
      if (dr) { if (t.closest('.sf-settings-row__restore')) return app.draftRestore(dr.dataset.id); if (t.closest('[aria-label="Xoá"]')) return app.draftDelete(dr.dataset.id); }
    }

    /* ===== Gõ ===== */
    function onInput(e) {
      if (composing || e.isComposing) return;
      const t = e.target;
      if (t.matches('.sf-quick-add-sheet__input')) return app.setAddTitle(t.value);
      if (t.matches('[data-app-input="dTitle"]')) return app.setDetailTitle(t.value);
      if (t.closest('[data-app-input="dNote"]')) return app.setDetailNote(t.value);
      if (t.closest('[data-app-input="sQ"]')) return app.setSearchQ(t.value);
      if (t.closest('.sf-label-combobox')) return app.labelQuery(t.value);
    }
    function onChange(e) { if (e.target.matches('[data-app-input="dueTime"]')) app.dueSetTime(e.target.value); }
    function onCompStart() { composing = true; }
    function onCompEnd(e) { composing = false; onInput({ target: e.target }); }
    function onFocusOut(e) {
      if (rendering) return; const t = e.target;
      if ((t.matches('[data-app-input="dTitle"]') || t.closest('[data-app-input="dNote"]')) && app.UI.detail && app.UI.detail.saving) app.commitDetail();
      if (t.matches('.sf-settings-row__field')) { const r = t.closest('[data-id]'); if (r && app.UI.editLabel === r.dataset.id) app.labelRename(r.dataset.id, t.value); }
    }
    function onKey(e) {
      const t = e.target;
      if (e.key === 'Enter' && !e.isComposing) {
        if (t.matches('.sf-quick-add-sheet__input')) { e.preventDefault(); return app.saveAdd(true); }
        if (t.matches('.sf-settings-row__field')) { e.preventDefault(); return t.blur(); }
        if (t.closest('.sf-label-combobox')) { e.preventDefault(); return app.labelCreate(); }
        if (t.closest('[data-app-input="sQ"]')) { e.preventDefault(); return app.searchNow(); }
      }
      if (e.key === 'Escape') { if (app.UI.editLabel) { app.UI.editLabel = null; app.render(); return; } app.escape(); }
    }

    /* ===== Vuốt trái (Xoá) / phải (Xong) ===== */
    function onDown(e) {
      const r = e.target.closest('.sf-task-row[data-id]'); if (!r || !root.contains(r) || r.closest('.app-detail')) return;
      const inSwipe = !!r.closest('.sf-swipe-action');
      drag = { r, x: e.clientX, y: e.clientY, dx: 0, on: false, base: inSwipe ? -96 : 0, w: r.offsetWidth || 343, right: r.dataset.completion === 'open' && !inSwipe, id: r.dataset.id, pid: e.pointerId };
    }
    function onMove(e) {
      if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.on) { if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) { drag.on = true; drag.r.setAttribute('data-app-drag', ''); try { drag.r.setPointerCapture(drag.pid); } catch (_) {} } else return; }
      drag.dx = Math.min(drag.right ? drag.w * 0.7 : 0, Math.max(-120, drag.base + dx));
      drag.r.style.transform = 'translateX(' + drag.dx + 'px)';
    }
    function onUp() {
      if (!drag) return; const d = drag; drag = null;
      if (!d.on) return;
      suppressClick = true; g.setTimeout(() => { suppressClick = false; }, 60);
      d.r.removeAttribute('data-app-drag'); d.r.style.transform = '';
      if (d.dx > d.w * 0.4) app.complete(d.id, 'swipe');
      else if (d.dx > 0) { app.swipeRightShort(); schedule(); }
      else if (d.dx < -44) app.revealSwipe(d.id);
      else { app.closeSwipe(); schedule(); }
    }

    const L = [['click', onClick, true], ['input', onInput], ['change', onChange], ['compositionstart', onCompStart], ['compositionend', onCompEnd], ['focusout', onFocusOut], ['keydown', onKey],
      ['pointerdown', onDown], ['pointermove', onMove], ['pointerup', onUp], ['pointercancel', onUp]];
    L.forEach(([ev, fn, cap]) => root.addEventListener(ev, fn, !!cap));
    return {
      draw, schedule,
      destroy() { alive = false; offChange(); offVib(); g.clearInterval(tick); g.clearInterval(clockTick); L.forEach(([ev, fn, cap]) => root.removeEventListener(ev, fn, !!cap)); app.reset(); root.innerHTML = ''; }
    };
  }

  /* ===== API công khai ===== */
  const instances = [];
  const globalL = {};
  let last = null;
  const DEFAULT = 'SCR-01 / CO_DU_LIEU';

  function mount(el, opts = {}) {
    if (!el) throw new Error('DF.App.mount: thiếu phần tử');
    el.classList.add('app-root');
    const app = DF.AppCore.create(opts);
    const ui = bind(el, app);
    const inst = {
      app, el, key: null,
      preset(k) { inst.key = DF.AppPresets.apply(app, k); ui.draw(); return inst.key; },
      reset() { inst.key = DEFAULT; app.resetAll(); ui.draw(); },
      sim(k) { app.sim(k); },
      on(ev, fn) { return app.on(ev, (d) => fn(d, inst)); },
      screen() { return DF.AppView.screenCode(app); },
      html() { return DF.AppView.render(app); },
      destroy() { ui.destroy(); const i = instances.indexOf(inst); if (i >= 0) instances.splice(i, 1); if (last === inst) last = instances[instances.length - 1] || null; }
    };
    ['log', 'change'].forEach((ev) => app.on(ev, (d) => (globalL[ev] || []).forEach((fn) => fn(d, inst))));
    instances.push(inst); last = inst;
    inst.preset(opts.preset || DEFAULT);
    return inst;
  }
  function presets() {
    const out = [];
    DF.AppPresets.list.forEach((p) => { let gp = out.find((x) => x.scr === p.scr); if (!gp) out.push(gp = { scr: p.scr, items: [] }); gp.items.push({ key: p.key, name: p.name, from: p.from }); });
    return out;
  }
  const need = () => { if (!last) throw new Error('DF.App: chưa mount máy nào'); return last; };

  DF.App = {
    mount, presets,
    preset: (k) => need().preset(k),
    reset: () => need().reset(),
    sim: (k) => need().sim(k),
    on(ev, fn) { (globalL[ev] = globalL[ev] || []).push(fn); return () => { globalL[ev] = globalL[ev].filter((x) => x !== fn); }; },
    get current() { return last; },
    instances,
    OLD_MAP: DF.AppPresets.OLD_MAP,
    _bind: bind
  };
})(typeof window !== 'undefined' ? window : globalThis);
