/* Noël — "Xưởng căn phòng": decorate the room with catalog props and keep the layout on this device. */
import { ROOM_MODELS, ROOM_CATEGORIES } from './room-models.js';
import { placeModel } from './room-placement.js';
import { originalEdits, layoutOriginals, positionOriginal, styleOriginal, stowFurnishings, concealed } from './room-originals.js';
import { downloadBlob, pngBlob } from './room-export.js';
import {
  DraftHistory, MAX_ITEMS, SCALE_MIN, SCALE_MAX, clamp, normalizeRotation, cloneItems, sanitizeItems,
  loadRoom, saveItems, modelFor, applyPlacedStyle, filterModels, recentModelIds, createPreset, backdropFor, isLegacyPreset,
} from './room-decor-state.js';

const STORAGE_OK_NOTE = 'Bố cục được lưu riêng trên trình duyệt này.';
const STORAGE_BLOCKED_NOTE = 'Trình duyệt đang chặn lưu — bố cục chỉ giữ trong lần xem này.';
const NO_SELECTION = 'Chưa chọn món nào';
const CLEAR_STATUS = 'Đã xóa đồ thêm. Đồ có sẵn vẫn ở nguyên vị trí.';
const SCALE_STEP = 0.12;
const ROTATE_STEP = 15;
const TOOLS = [
  ['room-decor-scale-down', '−', 'Thu nhỏ'], ['room-decor-scale-up', '+', 'Phóng to'],
  ['room-decor-rotate-left', '↺', 'Xoay trái'], ['room-decor-rotate-right', '↻', 'Xoay phải'],
  ['room-decor-flip', '⇋', 'Lật'], ['room-decor-layer', '⇅', 'Đổi lớp'],
  ['room-decor-duplicate', '⧉', 'Nhân bản'], ['room-decor-delete', '✕', 'Xóa món'],
  ['room-decor-clear', '⌫', 'Xóa đồ thêm', true],
];
const SELECTION_TOOLS = TOOLS.filter(tool => !tool[3]).map(tool => tool[0]);
const round1 = value => Math.round(value * 10) / 10;
const round2 = value => Math.round(value * 100) / 100;
const asElement = target => (target && typeof target.closest === 'function' ? target : null);
const liveDecorators = new Set();
const styleItem = (el, item) => item.selector ? styleOriginal(el, item) : applyPlacedStyle(el, item);
const TEMPLATE = `
<dialog id="room-decor-dialog" class="room-decor-dialog" aria-labelledby="room-decor-title">
  <div class="room-decor-shell">
    <header class="room-decor-header">
      <div class="room-decor-heading">
        <p class="room-decor-eyebrow">XƯỞNG CĂN PHÒNG</p>
        <h2 id="room-decor-title">Trang trí tổ ấm</h2>
        <p class="room-decor-subtitle">Chọn nền và kéo từng món để bày lại phòng. Chọn bộ bày sẵn sẽ cất nội thất gốc.</p>
      </div>
      <div class="room-decor-history" role="group" aria-label="Lịch sử chỉnh sửa">
        <button id="room-decor-undo" class="room-decor-tool" type="button" aria-label="Hoàn tác" aria-keyshortcuts="Control+Z Meta+Z" title="Hoàn tác (Ctrl/⌘ Z)" disabled><span aria-hidden="true">↶</span><span>Hoàn tác</span></button>
        <button id="room-decor-redo" class="room-decor-tool" type="button" aria-label="Làm lại" aria-keyshortcuts="Control+Shift+Z Meta+Shift+Z Control+Y" title="Làm lại (Ctrl/⌘ Shift Z)" disabled><span aria-hidden="true">↷</span><span>Làm lại</span></button>
      </div>
      <button id="room-decor-close" class="room-decor-close" type="button" aria-label="Đóng xưởng trang trí">×</button>
    </header>
    <div class="room-decor-main">
      <aside class="room-decor-catalog" aria-label="Danh mục món đồ">
        <label class="room-decor-search-label" for="room-decor-search">Tìm món đồ</label>
        <input id="room-decor-search" class="room-decor-search" type="search" placeholder="Thử: đèn bàn, cay thong…" autocomplete="off" spellcheck="false" enterkeyhint="search" aria-controls="room-decor-catalog-grid" />
        <div class="room-decor-cats" role="group" aria-label="Lọc theo nhóm món đồ">
          <button type="button" class="room-decor-cat is-active" data-category="all" aria-pressed="true">Tất cả</button>
          <button type="button" class="room-decor-cat" data-category="recent" aria-pressed="false">Đã dùng gần đây</button>
        </div>
        <p id="room-decor-model-count" class="room-decor-model-count" aria-live="polite"></p>
        <div id="room-decor-catalog-grid" class="room-decor-catalog-grid" role="group" aria-label="Mẫu trang trí. Dùng phím mũi tên để duyệt, Enter để thêm."></div>
        <p id="room-decor-catalog-empty" class="room-decor-empty" hidden></p>
      </aside>
      <div class="room-decor-stage-wrap">
        <div class="room-decor-canvas" tabindex="0" role="group" aria-label="Khung phòng để đặt món đồ"><div class="room-decor-items"></div></div>
        <p class="room-decor-hint">Kéo món đồ để sắp xếp · Mũi tên nhích 1% (Shift: 3%) · [ ] xoay · + − đổi cỡ · Delete để bỏ món.</p>
      </div>
      <aside class="room-decor-panel" aria-label="Bộ bày sẵn và công cụ">
        <section class="room-decor-section">
          <h3 class="room-decor-section-title" id="room-backdrop-title">Nền phòng</h3>
          <div class="room-backdrops" role="group" aria-labelledby="room-backdrop-title">
            <button type="button" data-backdrop="brick">Gạch ấm</button>
            <button type="button" data-backdrop="pine">Gỗ thông</button>
            <button type="button" data-backdrop="plain">Nền trơn</button>
          </div>
          <button type="button" id="room-furnishings">Cất nội thất gốc</button>
        </section>
        <section class="room-decor-section"><label class="room-decor-section-title" for="room-original-picker">Đồ có sẵn và đồ thêm</label>
          <div class="room-original-actions"><select id="room-original-picker"></select><button type="button" id="room-original-reset" title="Đặt lại đồ có sẵn, giữ đồ thêm">Về vị trí gốc</button></div>
        </section>
        <section class="room-decor-section"><h3 class="room-decor-section-title">Bộ bày sẵn</h3>
          <div class="room-decor-presets" role="group" aria-label="Bộ bày sẵn"><button type="button" class="room-decor-preset" data-preset="cozy">Ấm cúng</button><button type="button" class="room-decor-preset" data-preset="festive">Lễ hội</button><button type="button" class="room-decor-preset" data-preset="minimal">Tối giản</button></div>
        </section>
        <section class="room-decor-section"><h3 class="room-decor-section-title">Đang chọn</h3><p id="room-decor-selected-name" class="room-decor-selected-name">Chưa chọn món nào</p></section>
        <section class="room-decor-section"><h3 class="room-decor-section-title">Công cụ</h3><div class="room-decor-tools" role="group" aria-label="Công cụ chỉnh món đồ"></div></section>
      </aside>
    </div>
    <footer class="room-decor-footer">
      <div class="room-decor-footer-info"><p id="room-decor-storage-note" class="room-decor-storage-note">${STORAGE_OK_NOTE}</p><p id="room-decor-status" class="room-decor-status" role="status" aria-live="polite"></p></div>
      <p id="room-decor-placed" class="room-decor-placed">0 món</p>
      <button id="room-decor-export" class="room-decor-export" type="button" title="Tải bưu thiếp từ bản nháp về máy">Lưu PNG</button>
      <button id="room-decor-save" class="room-decor-save primary-button" type="button">Lưu &amp; áp dụng</button>
    </footer>
  </div>
</dialog>
<div class="toast" id="room-decor-warning" role="status" popover="manual"></div>`;

class RoomDecorator extends HTMLElement {
  history = new DraftHistory();
  originals = []; savedOriginals = []; homes = [];
  backdrop = 'brick'; savedBackdrop = 'brick';
  stageObserver = new ResizeObserver(() => {
    if (!this.liveEl?.isConnected) return;
    const stage = this.liveEl.parentElement;
    const layout = layoutOriginals(stage, this.savedOriginals);
    if (this.editing && layout.length) {
      this.cancelDrag();
      this.measureRoom(stage, layout);
      this.originals = this.rebase(this.originals);
      for (const item of this.originals) {
        const el = this.itemsEl.querySelector(`[data-uid="${item.uid}"]`);
        if (el) styleOriginal(el, item);
      }
    }
  });
  recent = []; showingRecent = false;
  saved = []; draft = []; selectedUid = null; built = false; category = 'all'; drag = null; ctrl = null;
  observer = null; liveEl = null; modelButtons = new Map(); byId = new Map(); tools = {}; chips = []; presetBtns = [];
  exportJob = null;
  catalogFocus = null;
  editing = false;
  connectedCallback() {
    this.build();
    liveDecorators.add(this);
    const room = loadRoom();
    this.saved = room.items;
    this.savedBackdrop = this.backdrop = backdropFor(room.backdrop);
    this.savedOriginals = originalEdits(isLegacyPreset(room) ? stowFurnishings() : room.originals);
    this.recent = recentModelIds(this.saved.map(item => item.id).reverse());
    this.draft = cloneItems(this.saved);
    this.selectedUid = null; this.drag = null; this.category = 'all';
    if (this.searchEl) this.searchEl.value = '';
    this.resetStorageNote(); this.renderAll(); this.renderLive();
    this.ctrl = new AbortController();
    this.bind(this.ctrl.signal);
    this.observe();
  }
  disconnectedCallback() {
    this.stageObserver.disconnect();
    this.editing = false;
    this.hideStorageWarning();
    this.exportJob?.abort();
    this.history.clear();
    liveDecorators.delete(this);
    if (this.ctrl) { this.ctrl.abort(); this.ctrl = null; }
    if (this.observer) { this.observer.disconnect(); this.observer = null; }
    this.drag = null;
    if (this.dialog?.open) { try { this.dialog.close(); } catch { this.dialog.removeAttribute('open'); } }
  }

  /* ---------- DOM ---------- */

  build() {
    if (this.built) return;
    this.built = true;
    this.innerHTML = TEMPLATE;
    const q = id => this.querySelector(`#${id}`);
    this.dialog = q('room-decor-dialog'); this.closeBtn = q('room-decor-close'); this.searchEl = q('room-decor-search');
    this.countEl = q('room-decor-model-count'); this.gridEl = q('room-decor-catalog-grid'); this.emptyEl = q('room-decor-catalog-empty');
    this.canvasEl = this.querySelector('.room-decor-canvas'); this.itemsEl = this.querySelector('.room-decor-items');
    this.catsEl = this.querySelector('.room-decor-cats'); this.toolsEl = this.querySelector('.room-decor-tools');
    Object.assign(this.itemsEl.style, { position: 'absolute', inset: '0' }); // overlay matches the canvas box
    this.selectedNameEl = q('room-decor-selected-name'); this.statusEl = q('room-decor-status');
    this.placedEl = q('room-decor-placed'); this.storageNoteEl = q('room-decor-storage-note');
    this.warningEl = q('room-decor-warning');
    this.picker = q('room-original-picker'); this.resetOriginals = q('room-original-reset');
    this.backdrops = [...this.querySelectorAll('.room-backdrops button')];
    this.furnishings = q('room-furnishings');
    this.saveBtn = q('room-decor-save'); this.exportBtn = q('room-decor-export');
    this.undoBtn = q('room-decor-undo'); this.redoBtn = q('room-decor-redo');
    this.presetBtns = [...this.querySelectorAll('.room-decor-preset')];
    this.dialog.dataset.ready = '1';
    this.tools = {};
    this.toolsEl.innerHTML = TOOLS.map(([id, icon, label, danger]) =>
      `<button id="${id}" class="room-decor-tool${danger ? ' room-decor-tool-danger' : ''}" type="button" disabled><span class="room-decor-tool-icon" aria-hidden="true">${icon}</span><span class="room-decor-tool-label">${label}</span></button>`
    ).join('');
    // The toolbar is injected just above, so collect its buttons afterwards.
    for (const id of SELECTION_TOOLS) this.tools[id] = q(id);
    this.clearBtn = q('room-decor-clear');
  }
  buildCatalog() {
    for (const cat of ROOM_CATEGORIES) {
      const chip = document.createElement('button');
      chip.type = 'button'; chip.className = 'room-decor-cat'; chip.dataset.category = cat.id;
      chip.setAttribute('aria-pressed', 'false');
      chip.innerHTML = '<span class="room-decor-cat-icon" aria-hidden="true"></span><span class="room-decor-cat-label"></span>';
      chip.querySelector('.room-decor-cat-icon').textContent = cat.icon || '';
      chip.querySelector('.room-decor-cat-label').textContent = cat.label;
      this.catsEl.append(chip);
    }
    this.chips = [...this.catsEl.querySelectorAll('.room-decor-cat')];
    const frag = document.createDocumentFragment();
    for (const model of ROOM_MODELS) {
      this.byId.set(model.id, model);
      const btn = document.createElement('button');
      btn.type = 'button'; btn.className = 'room-decor-model'; btn.dataset.modelId = model.id;
      btn.tabIndex = -1;
      btn.innerHTML = `${model.svg}<span class="room-decor-model-name"></span>`;
      btn.querySelector('.room-decor-model-name').textContent = model.name;
      frag.append(btn);
      this.modelButtons.set(model.id, btn);
    }
    this.gridEl.replaceChildren(frag);
  }
  bind(signal) {
    const on = (el, type, fn) => el && el.addEventListener(type, fn, { signal });
    on(this.dialog, 'close', () => this.finishClose());
    on(this.dialog, 'cancel', event => {
      if (this.drag) { event.preventDefault(); this.cancelDrag(); }
    });
    on(this.closeBtn, 'click', () => this.closeDialog());
    on(this.saveBtn, 'click', () => this.saveDraft());
    for (const btn of this.backdrops) on(btn, 'click', () => {
      const next = backdropFor(btn.dataset.backdrop);
      if (this.drag || next === this.backdrop) return;
      this.history.record(this);
      this.backdrop = next;
      this.syncMeta();
      this.setStatus(`Đã chọn ${btn.textContent}. Vị trí các món vẫn giữ nguyên.`);
    });
    on(this.furnishings, 'click', () => {
      if (this.drag) return;
      const stow = !this.originals.some(item => item.stowed);
      this.history.record(this);
      this.originals = stowFurnishings(this.originals, stow);
      if (!this.getSelected()) this.selectedUid = null;
      this.renderAll();
      this.setStatus(stow ? 'Đã cất nội thất gốc. Chọn từng món trong danh sách để lấy lại.' : 'Đã bày lại nội thất gốc. Các món bạn ẩn riêng vẫn được giữ ẩn.');
    });
    on(this.picker, 'change', () => {
      if (this.drag) return;
      const item = this.originals.find(o => o.uid === this.picker.value) || this.findItem(this.picker.value);
      if (item && concealed(item)) {
        this.history.record(this); item.hidden = false; item.stowed = false; this.renderItems();
      }
      this.select(item?.uid); this.focusCanvas();
    });
    on(this.resetOriginals, 'click', () => {
      if (this.drag || !originalEdits(this.originals).length) return;
      this.history.record(this); this.originals = cloneItems(this.homes);
      this.selectedUid = null; this.renderAll(); this.setStatus('Đã khôi phục đồ có sẵn. Các món bạn thêm vẫn ở nguyên vị trí.');
    });
    on(this.exportBtn, 'click', () => { void this.exportDraft(); });
    on(this.undoBtn, 'click', () => this.restoreEdit(false));
    on(this.redoBtn, 'click', () => this.restoreEdit(true));
    on(this.dialog, 'keydown', event => this.onHistoryKey(event));
    on(this.searchEl, 'input', () => this.applyFilter());
    on(this.searchEl, 'search', () => this.applyFilter());
    on(this.searchEl, 'keydown', event => {
      if (event.isComposing || event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key === 'Escape' && this.searchEl.value) {
        event.preventDefault();
        this.searchEl.value = ''; this.applyFilter();
      } else if ((event.key === 'Enter' || event.key === 'ArrowDown') && this.catalogFocus) {
        event.preventDefault();
        this.catalogFocus.focus();
      }
    });
    on(this.catsEl, 'click', event => {
      const chip = asElement(event.target)?.closest('.room-decor-cat');
      if (chip && this.catsEl.contains(chip)) { this.category = chip.dataset.category || 'all'; this.applyFilter(); }
    });
    on(this.gridEl, 'focusin', event => this.setCatalogFocus(asElement(event.target)?.closest('.room-decor-model')));
    on(this.gridEl, 'keydown', event => this.onCatalogKey(event));
    on(this.gridEl, 'click', event => {
      const btn = asElement(event.target)?.closest('.room-decor-model');
      if (!btn || !this.gridEl.contains(btn)) return;
      const before = this.draft.length;
      this.addModel(this.byId.get(btn.dataset.modelId));
      if (this.draft.length === before) return;
      if (event.detail === 0) this.itemsEl.querySelector('.is-selected')?.focus();
      else if (event.pointerType === 'touch') this.canvasEl.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    });
    on(this.canvasEl, 'pointerdown', event => this.onCanvasPointerDown(event));
    on(this.itemsEl, 'pointerdown', event => this.onItemPointerDown(event));
    // A quick release can start a native fling and swallow the next tap on
    // Undo. Only the item being dragged owns the gesture; the room still scrolls.
    this.itemsEl.addEventListener('touchstart', event => {
      if (this.drag && event.cancelable) event.preventDefault();
    }, { passive: false, signal });
    on(this.itemsEl, 'click', event => this.onItemsClick(event));
    on(this.itemsEl, 'focusin', event => {
      if (!this.drag && event.target.dataset.uid) this.select(event.target.dataset.uid);
    });
    on(this.canvasEl, 'keydown', event => this.onStageKey(event));
    on(window, 'pointermove', event => this.onPointerMove(event));
    on(window, 'pointerup', event => this.onPointerUp(event));
    on(window, 'pointercancel', event => this.cancelDrag(event));
    on(window, 'blur', () => this.cancelDrag());
    on(window, 'resize', () => this.cancelDrag());
    on(window, 'pagehide', () => this.cancelDrag());
    on(document, 'visibilitychange', () => { if (document.hidden) this.cancelDrag(); });
    on(document, 'click', event => this.onDocumentClick(event));
    const handlers = {
      'room-decor-scale-down': () => this.scaleBy(-SCALE_STEP), 'room-decor-scale-up': () => this.scaleBy(SCALE_STEP),
      'room-decor-rotate-left': () => this.rotateBy(-ROTATE_STEP), 'room-decor-rotate-right': () => this.rotateBy(ROTATE_STEP),
      'room-decor-flip': () => this.flipSelected(), 'room-decor-layer': () => this.toggleLayer(),
      'room-decor-duplicate': () => this.duplicateSelected(), 'room-decor-delete': () => this.deleteSelected(true),
    };
    for (const [id, run] of Object.entries(handlers)) on(this.tools[id], 'click', run);
    on(this.clearBtn, 'click', () => this.clearDraft(true));
    for (const btn of this.presetBtns) on(btn, 'click', () => this.applyPreset(btn.dataset.preset, btn.textContent));
  }
  observe() {
    if (typeof MutationObserver !== 'function' || !document.body) return;
    this.observer = new MutationObserver(() => {
      if (document.getElementById('room-decor-live') !== this.liveEl) this.renderLive();
    });
    this.observer.observe(document.body, { childList: true, subtree: true });
  }

  /* ---------- Open / close / save ---------- */

  onDocumentClick(event) {
    if (!asElement(event.target)?.closest('#decor-room-open')) return;
    if (!liveDecorators.has(this) || this !== [...liveDecorators].pop()) return;
    event.preventDefault();
    this.open();
  }
  measureRoom(stage, layout) {
    const floor = parseFloat(getComputedStyle(stage, '::after').height) / stage.clientHeight || .14;
    const aspect = stage.clientWidth / stage.clientHeight;
    this.room = { aspect, floor: 100 * (1 - floor) };
    this.canvasEl.style.setProperty('--room-floor', `${100 * floor}%`);
    this.canvasEl.style.setProperty('--room-aspect', aspect);
    this.homes = layout.map((o, i) => ({ ...o, src: o.src || this.homes[i]?.src,
      x: o.homex, y: o.homey, bounds: undefined, scale: 1, rotation: 0, layer: 'back', flip: false, hidden: false, stowed: false }));
  }
  rebase(originals) {
    const edits = originalEdits(originals);
    return this.homes.map(home => positionOriginal(home, edits.find(o => o.id === home.id)));
  }
  open() {
    const dialog = this.dialog;
    if (!dialog || !this.isConnected || dialog.open) return;
    for (const other of liveDecorators) if (other !== this && other.dialog?.open) other.closeDialog();
    // Only parse the 220 SVG thumbnails if the visitor opens the editor.
    if (!this.modelButtons.size) this.buildCatalog();
    this.editing = true;
    this.backdrop = this.savedBackdrop;
    const stage = this.liveEl.parentElement;
    this.originals = layoutOriginals(stage, this.savedOriginals, true);
    this.measureRoom(stage, this.originals);
    this.history.clear();
    this.draft = cloneItems(this.saved);
    this.selectedUid = null; this.drag = null; this.category = 'all';
    this.setCatalogFocus(null);
    if (this.searchEl) this.searchEl.value = '';
    this.hideStorageWarning(); this.applyFilter(); this.renderAll(); this.setStatus('');
    try { dialog.showModal(); } catch {
      try { dialog.show(); } catch { dialog.setAttribute('open', ''); }
    }
    try { (this.closeBtn || dialog).focus({ preventScroll: true }); } catch { /* ignore */ }
    this.catsEl.scrollLeft = 0;
    this.gridEl.scrollTop = 0;
    this.querySelector('.room-decor-main').scrollTop = 0;
    this.querySelector('.room-decor-panel').scrollTop = 0;
  }
  closeDialog() {
    const dialog = this.dialog;
    if (!dialog) return;
    if (dialog.open && typeof dialog.close === 'function') { try { dialog.close(); } catch { dialog.removeAttribute('open'); } }
    else if (dialog.hasAttribute('open')) dialog.removeAttribute('open');
    this.finishClose();
  }
  finishClose() {
    if (this.dialog?.open || !this.editing) return; // ignore queued close events from an older session
    this.editing = false;
    this.exportJob?.abort();
    this.history.clear();
    this.drag = null; this.selectedUid = null; this.draft = cloneItems(this.saved);
    this.originals = []; this.homes = [];
    this.backdrop = this.savedBackdrop;
    this.searchEl.value = '';
    this.renderAll(); // stage mirrors the saved layout again as soon as the dialog closes
    const opener = document.getElementById('decor-room-open');
    if (opener && opener.isConnected) { try { opener.focus({ preventScroll: true }); } catch { /* ignore */ } }
  }
  saveDraft() {
    if (this.drag) { this.setStatus('Thả món đồ trước khi lưu nhé.'); return; }
    const applied = sanitizeItems(this.draft);
    this.savedOriginals = originalEdits(this.originals);
    this.savedBackdrop = this.backdrop;
    const stored = saveItems(applied, this.savedOriginals, this.savedBackdrop);
    this.saved = applied; this.selectedUid = null; this.drag = null;
    if (this.dialog) this.dialog.dataset.stored = stored ? '1' : '0';
    if (this.storageNoteEl) this.storageNoteEl.textContent = stored ? STORAGE_OK_NOTE : STORAGE_BLOCKED_NOTE;
    this.renderLive();
    this.closeDialog();
    // The footer is now hidden. Announce the failed write in the room too,
    // keeping the footer warning for the next visit to this draft.
    if (!stored) {
      const warning = this.warningEl;
      warning.classList.add('is-visible');
      try { warning.showPopover?.(); } catch { warning.removeAttribute('popover'); }
      warning.textContent = STORAGE_BLOCKED_NOTE;
      this.warningTimer = setTimeout(() => this.hideStorageWarning(), 6500);
    }
  }
  hideStorageWarning() {
    clearTimeout(this.warningTimer);
    if (this.warningEl.hidePopover && this.warningEl.matches(':popover-open')) this.warningEl.hidePopover();
    this.warningEl.classList.remove('is-visible');
    this.warningEl.textContent = '';
  }
  async exportDraft() {
    if (this.exportJob || !this.dialog.open) return;
    if (this.drag) { this.setStatus('Thả món đồ trước khi lưu ảnh nhé.'); return; }
    const job = new AbortController();
    const hadFocus = document.activeElement === this.exportBtn;
    this.exportJob = job;
    this.exportBtn.disabled = true;
    this.exportBtn.setAttribute('aria-busy', 'true');
    this.setStatus('Đang vẽ bưu thiếp PNG…');
    try {
      const blob = await pngBlob(cloneItems(this.draft), job.signal, cloneItems(this.originals), { ...this.room, backdrop: this.backdrop });
      if (job.signal.aborted || !this.dialog.open) return;
      downloadBlob(blob);
      this.setStatus('Đã tạo bưu thiếp PNG. Hãy kiểm tra mục tải xuống.');
    } catch {
      if (!job.signal.aborted) this.setStatus('Không tạo được ảnh PNG. Bản nháp vẫn còn, bạn thử lại nhé.');
    } finally {
      this.exportJob = null;
      this.exportBtn.disabled = false;
      this.exportBtn.removeAttribute('aria-busy');
      if (hadFocus && this.dialog.open && !job.signal.aborted && document.activeElement === document.body) {
        this.exportBtn.focus({ preventScroll: true });
      }
    }
  }
  resetStorageNote() {
    if (this.dialog) delete this.dialog.dataset.stored;
    if (this.storageNoteEl) this.storageNoteEl.textContent = STORAGE_OK_NOTE;
  }
  setStatus(text) { if (this.statusEl) this.statusEl.textContent = text || ''; }

  restoreEdit(redo) {
    if (this.drag) return;
    const state = redo ? this.history.redo(this) : this.history.undo(this);
    if (!state) return;
    const focused = document.activeElement;
    this.draft = state.draft; this.originals = this.rebase(state.originals); this.selectedUid = state.selectedUid;
    this.backdrop = state.backdrop;
    this.renderAll();
    if (!focused?.isConnected || focused.disabled) this.focusCanvas();
    this.setStatus(redo ? 'Đã làm lại.' : 'Đã hoàn tác.');
  }
  onHistoryKey(event) {
    if (event.defaultPrevented || event.isComposing || event.altKey || !(event.ctrlKey || event.metaKey)) return;
    if (event.target.isContentEditable || asElement(event.target)?.closest('input, textarea, select')) return;
    const key = event.key.toLowerCase();
    const redo = key === 'z' && event.shiftKey || key === 'y' && event.ctrlKey && !event.shiftKey;
    if (!redo && key !== 'z') return;
    event.preventDefault();
    this.restoreEdit(redo);
  }

  /* ---------- Catalog ---------- */

  setCatalogFocus(btn) {
    if (this.catalogFocus === btn) return;
    if (this.catalogFocus) this.catalogFocus.tabIndex = -1;
    this.catalogFocus = btn;
    if (btn) btn.tabIndex = 0;
  }
  onCatalogKey(event) {
    if (event.isComposing || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (!['Home', 'End', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return;
    const cards = [...this.gridEl.children].filter(btn => !btn.hidden);
    const index = cards.indexOf(event.target);
    if (index < 0) return;
    event.preventDefault();
    const columns = getComputedStyle(this.gridEl).gridTemplateColumns.split(' ').length;
    const next = { Home: 0, End: cards.length - 1, ArrowLeft: index - 1, ArrowRight: index + 1,
      ArrowUp: index - columns, ArrowDown: index + columns }[event.key];
    if (next < 0 && event.key === 'ArrowUp') this.searchEl.focus();
    else cards[next]?.focus();
  }

  rememberModel(id) {
    this.recent = recentModelIds([id, ...this.recent]);
    if (this.category === 'recent') this.applyFilter();
  }
  applyFilter() {
    const query = this.searchEl ? this.searchEl.value : '';
    const list = filterModels({ category: this.category, query, recent: this.recent });
    const recent = this.category === 'recent';
    // Keep keyboard traversal in the same order as the cards. Reuse SVG nodes.
    if (recent) {
      const focused = document.activeElement;
      const buttons = list.map(model => this.modelButtons.get(model.id));
      if (buttons.some((btn, i) => this.gridEl.children[i] !== btn)) {
        this.gridEl.prepend(...buttons);
        if (buttons.includes(focused)) focused.focus({ preventScroll: true });
      }
    } else if (this.showingRecent) {
      this.gridEl.replaceChildren(...this.modelButtons.values());
    }
    this.showingRecent = recent;
    this.gridEl.hidden = list.length === 0;
    const visible = new Set(list.map(model => model.id));
    for (const [id, btn] of this.modelButtons) {
      const hidden = !visible.has(id);
      if (btn.hidden !== hidden) btn.hidden = hidden;
    }
    const current = this.gridEl.contains(document.activeElement) ? document.activeElement : null;
    this.setCatalogFocus(current && !current.hidden ? current : this.modelButtons.get(list[0]?.id) || null);
    this.gridEl.scrollTop = 0;
    const filtered = this.category !== 'all' || query.trim() !== '';
    if (this.countEl) this.countEl.textContent = filtered ? `${list.length} / ${ROOM_MODELS.length} mẫu` : `${ROOM_MODELS.length} mẫu`;
    for (const chip of this.chips) {
      const active = chip.dataset.category === this.category;
      chip.setAttribute('aria-pressed', String(active)); chip.classList.toggle('is-active', active);
    }
    if (this.emptyEl) {
      const empty = list.length === 0;
      this.emptyEl.hidden = !empty;
      if (empty) this.emptyEl.textContent = recent && !this.recent.length
        ? 'Chọn món từ Tất cả để dùng lại ở đây.'
        : 'Không tìm thấy món phù hợp. Thử từ khóa hoặc nhóm khác nhé.';
    }
  }

  /* ---------- Live layer (saved layout inside #room) ---------- */

  renderLive() {
    this.stageObserver.disconnect();
    const host = document.getElementById('room-decor-live');
    this.liveEl = host || null;
    if (!host) return;
    host.closest('#room').dataset.backdrop = this.savedBackdrop;
    layoutOriginals(host.parentElement, this.savedOriginals);
    this.stageObserver.observe(host.parentElement);
    const frag = document.createDocumentFragment();
    for (const item of this.saved) {
      const model = modelFor(item);
      if (!model) continue;
      const span = document.createElement('span');
      span.className = 'room-decor-live-item'; span.setAttribute('aria-hidden', 'true');
      span.dataset.itemId = model.id; span.innerHTML = model.svg;
      applyPlacedStyle(span, item, { live: true });
      frag.append(span);
    }
    host.replaceChildren(frag);
    host.dataset.count = String(this.saved.length);
  }

  /* ---------- Draft stage ---------- */

  findItem(uid) { return this.draft.find(item => item.uid === uid) || this.originals.find(o => o.uid === uid && !concealed(o)) || null; }
  getSelected() { return this.findItem(this.selectedUid); }
  renderItems() {
    const wrap = this.itemsEl; if (!wrap) return;
    const frag = document.createDocumentFragment();
    this.picker.replaceChildren(new Option('Chọn đồ trong phòng…', ''));
    for (const item of this.originals) {
      this.picker.add(new Option(concealed(item) ? `Hiện lại: ${item.name}` : item.name, item.uid));
      if (concealed(item)) continue;
      const btn = document.createElement('button'), img = new Image();
      btn.type = 'button'; btn.className = 'room-original'; btn.dataset.uid = item.uid;
      btn.setAttribute('aria-label', item.name); btn.setAttribute('aria-pressed', String(item.uid === this.selectedUid));
      btn.classList.toggle('is-selected', item.uid === this.selectedUid);
      img.alt = ''; img.draggable = false; if (item.src) img.src = item.src;
      btn.append(img); styleOriginal(btn, item); frag.append(btn);
    }
    this.draft.forEach((item, index) => {
      const model = modelFor(item); if (!model) return;
      this.picker.add(new Option(`Món ${index + 1}: ${model.name}`, item.uid));
      const selected = item.uid === this.selectedUid;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `room-decor-placed-item${selected ? ' is-selected' : ''}`;
      btn.dataset.itemId = model.id; btn.dataset.uid = item.uid; btn.innerHTML = model.svg;
      btn.setAttribute('aria-label', `${model.name} — món thứ ${index + 1}`);
      btn.setAttribute('aria-pressed', String(selected));
      applyPlacedStyle(btn, item);
      btn.style.position = 'absolute'; btn.style.pointerEvents = 'auto'; btn.style.touchAction = 'none';
      frag.append(btn);
    });
    wrap.replaceChildren(frag);
  }
  renderAll() { this.renderItems(); this.syncMeta(); }
  syncMeta() {
    this.canvasEl.dataset.backdrop = this.backdrop;
    for (const btn of this.backdrops) btn.setAttribute('aria-pressed', String(btn.dataset.backdrop === this.backdrop));
    this.furnishings.textContent = this.originals.some(item => item.stowed) ? 'Bày lại nội thất gốc' : 'Cất nội thất gốc';
    const selected = this.getSelected();
    const model = selected?.selector ? selected : modelFor(selected);
    this.picker.value = selected?.uid || '';
    if (this.selectedNameEl) this.selectedNameEl.textContent = model ? model.name : NO_SELECTION;
    if (this.placedEl) this.placedEl.textContent = `${this.draft.length} món`;
    if (this.dialog) this.dialog.dataset.items = String(this.draft.length);
    this.updateToolbar();
  }
  updateToolbar() {
    const selected = this.getSelected();
    for (const [id, btn] of Object.entries(this.tools)) {
      if (btn) btn.disabled = !selected || selected.interactive || (id === 'room-decor-duplicate' && (selected.selector || this.draft.length >= MAX_ITEMS));
    }
    if (this.clearBtn) this.clearBtn.disabled = this.draft.length === 0;
    this.undoBtn.disabled = !this.history.canUndo;
    this.redoBtn.disabled = !this.history.canRedo;
  }
  select(uid) {
    const next = this.findItem(uid)?.uid || null;
    if (next === this.selectedUid) return;
    this.selectedUid = next;
    if (this.itemsEl) for (const el of this.itemsEl.children) {
      const on = el.dataset.uid === next;
      el.classList.toggle('is-selected', on); el.setAttribute('aria-pressed', String(on));
    }
    this.syncMeta();
    const item = this.getSelected();
    this.setStatus(item?.interactive ? 'Có thể di chuyển. Giữ món này để bạn vẫn dùng được trong phòng.' : item?.selector ? 'Xóa để ẩn. Chọn lại trong Đồ có sẵn để hiện.' : '');
  }
  addModel(model, source = null) {
    if (!model || this.drag) return;
    if (this.draft.length >= MAX_ITEMS) {
      this.setStatus(`Đã đủ ${MAX_ITEMS} món trong phòng. Xóa bớt một món trước khi thêm món mới nhé.`);
      return;
    }
    const item = placeModel(model, this.draft, source, this.originals, this.room);
    if (!item) {
      this.setStatus('Chưa tìm được chỗ vừa khung. Thử thu nhỏ món đồ nhé.');
      return;
    }
    this.history.record(this);
    if (item.id.startsWith('textiles-rug-') && item.layer === 'back') this.draft.unshift(item);
    else this.draft.push(item);
    this.selectedUid = item.uid;
    this.rememberModel(item.id);
    this.renderAll();
    this.setStatus(source ? `Đã nhân bản ${model.name}.` : `Đã thêm ${model.name}. Kéo để đặt hoặc dùng phím mũi tên.`);
  }

  /* ---------- Tools (operate on the selected draft item) ---------- */

  changeSelected(key, value) {
    const item = this.getSelected();
    if (!item || this.drag || (item.interactive && key !== 'x' && key !== 'y')) return;
    if (item.interactive) value = this.bound(item, key, value);
    if (item[key] === value) return;
    this.history.record(this);
    item[key] = value;
    const btn = this.itemsEl?.querySelector('.is-selected');
    if (btn) styleItem(btn, item);
    this.updateToolbar();
    this.setStatus('');
  }
  scaleBy(delta) {
    const item = this.getSelected(); if (!item) return;
    this.changeSelected('scale', round2(clamp(item.scale + delta, SCALE_MIN, SCALE_MAX)));
  }
  rotateBy(delta) {
    const item = this.getSelected(); if (!item) return;
    this.changeSelected('rotation', normalizeRotation(item.rotation + delta));
  }
  flipSelected() {
    const item = this.getSelected(); if (!item) return;
    this.changeSelected('flip', !item.flip);
  }
  toggleLayer() {
    const item = this.getSelected(); if (!item) return;
    this.changeSelected('layer', item.layer === 'front' ? 'back' : 'front');
  }
  duplicateSelected() {
    const item = this.getSelected(); if (!item) return;
    this.addModel(modelFor(item), item);
  }
  deleteSelected(focusCanvas = false) {
    const item = this.getSelected();
    if (item?.selector) {
      if (item.interactive || this.drag) return;
      this.history.record(this); item.hidden = true; this.selectedUid = null;
      this.renderAll(); this.setStatus(`Đã ẩn ${item.name}. Chọn lại trong Đồ có sẵn để hiện.`);
      if (focusCanvas) this.focusCanvas();
      return;
    }
    const index = this.draft.findIndex(item => item.uid === this.selectedUid);
    if (index < 0 || this.drag) return;
    this.history.record(this);
    const [removed] = this.draft.splice(index, 1);
    const model = modelFor(removed);
    this.drag = null; this.selectedUid = null; this.renderAll();
    this.setStatus(`Đã xóa ${model ? model.name : 'món đồ'} khỏi bố cục.`);
    if (focusCanvas) this.focusCanvas();
  }
  clearDraft(focusCanvas = false) {
    if (!this.draft.length || this.drag) return;
    this.history.record(this);
    this.drag = null; this.selectedUid = null; this.draft = [];
    this.renderAll();
    this.setStatus(CLEAR_STATUS);
    if (focusCanvas) this.focusCanvas();
  }
  focusCanvas() { this.canvasEl?.focus(); }

  /* ---------- Presets ---------- */

  applyPreset(key, label) {
    const items = createPreset(key);
    if (!items.length || this.drag) return;
    this.history.record(this);
    this.drag = null; this.selectedUid = null;
    this.originals = stowFurnishings(this.originals);
    this.draft = [];
    for (const template of items) {
      const item = placeModel(modelFor(template), this.draft, null, this.originals, this.room, template);
      this.draft.push(item || template);
    }
    this.renderAll();
    this.setStatus(`${label}: ${this.draft.length} món. Đã cất nội thất gốc (chưa lưu).`);
  }

  /* ---------- Pointer interactions ---------- */

  bound(item, axis, value) {
    const margin = item.interactive ? (axis === 'x' ? item.w : item.h) / 2 : 0;
    return clamp(round1(value), margin, 100 - margin);
  }

  onCanvasPointerDown(event) {
    if (this.drag || asElement(event.target)?.closest('[data-uid]')) return;
    this.select(null); this.focusCanvas();
  }
  onItemPointerDown(event) {
    if (this.drag || (event.pointerType === 'touch' && !event.isPrimary)) return;
    const btn = asElement(event.target)?.closest('[data-uid]');
    if (!btn || !this.itemsEl || !this.itemsEl.contains(btn)) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    const item = this.findItem(btn.dataset.uid); if (!item) return;
    this.select(item.uid);
    try { btn.focus({ preventScroll: true }); } catch { /* ignore */ }
    const rect = this.canvasEl.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    event.preventDefault();
    this.drag = { uid: item.uid, btn, pointerId: event.pointerId, startX: event.clientX, startY: event.clientY,
      originX: item.x, originY: item.y, rect };
    try { btn.setPointerCapture(event.pointerId); } catch { /* synthetic pointer */ }
  }
  onPointerMove(event) {
    const drag = this.drag; if (!drag) return;
    if (event.pointerId != null && drag.pointerId != null && event.pointerId !== drag.pointerId) return;
    // Capture may be lost while the button is still down. Window listeners
    // continue the drag, but discard it if the release happened outside.
    if (event.pointerType === 'mouse' && !(event.buttons & 1)) { this.cancelDrag(event); return; }
    const item = this.findItem(drag.uid);
    if (!item) { this.drag = null; return; }
    const dx = ((event.clientX - drag.startX) / drag.rect.width) * 100;
    const dy = ((event.clientY - drag.startY) / drag.rect.height) * 100;
    // Preview only. Commit a whole gesture as one edit on release.
    drag.x = dx ? this.bound(item, 'x', drag.originX + dx) : drag.originX;
    drag.y = dy ? this.bound(item, 'y', drag.originY + dy) : drag.originY;
    styleItem(drag.btn, { ...item, x: drag.x, y: drag.y });
    event.preventDefault();
  }
  cancelDrag(event) {
    const drag = this.drag;
    if (!drag || (event && drag.pointerId !== event.pointerId)) return;
    this.drag = null;
    const item = this.getSelected();
    if (item) styleItem(drag.btn, item);
    try { drag.btn.releasePointerCapture(drag.pointerId); } catch { /* already released */ }
  }
  onPointerUp(event) {
    const drag = this.drag;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const item = this.getSelected();
    if (item && drag.x != null && (item.x !== drag.x || item.y !== drag.y)) {
      this.history.record(this);
      item.x = drag.x; item.y = drag.y;
      this.updateToolbar();
      this.setStatus('');
    }
    this.cancelDrag(event);
  }
  onItemsClick(event) {
    if (this.drag) return;
    const btn = asElement(event.target)?.closest('[data-uid]');
    if (btn && this.itemsEl?.contains(btn)) this.select(btn.dataset.uid);
  }

  /* ---------- Keyboard on the stage ---------- */

  onStageKey(event) {
    if (event.defaultPrevented || event.isComposing || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'Escape' && this.drag) { event.preventDefault(); this.cancelDrag(); return; }
    const item = this.getSelected(); if (!item) return;
    const step = event.shiftKey ? 3 : 1;
    switch (event.key) {
      case 'ArrowLeft': this.changeSelected('x', round1(clamp(item.x - step, 0, 100))); break;
      case 'ArrowRight': this.changeSelected('x', round1(clamp(item.x + step, 0, 100))); break;
      case 'ArrowUp': this.changeSelected('y', round1(clamp(item.y - step, 0, 100))); break;
      case 'ArrowDown': this.changeSelected('y', round1(clamp(item.y + step, 0, 100))); break;
      case 'Delete': case 'Backspace': event.preventDefault(); this.deleteSelected(true); return;
      case '+': case '=': this.scaleBy(SCALE_STEP); break;
      case '-': this.scaleBy(-SCALE_STEP); break;
      case '[': this.rotateBy(-ROTATE_STEP); break;
      case ']': this.rotateBy(ROTATE_STEP); break;
      default: return;
    }
    event.preventDefault();
  }
}
if (!customElements.get('room-decorator')) customElements.define('room-decorator', RoomDecorator);
