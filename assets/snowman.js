/* Noël — Xưởng người tuyết: bộ điều khiển giao diện cho <snowman-studio>.
 * Chỉ phụ thuộc vào snowman-engine.js; mọi lớp CSS đều có tiền tố "snowman-".
 */
import {
  createSnowmanEngine,
  DEFAULT_SNOWMAN,
  normalizeSnowmanConfig,
} from './snowman-engine.js';
import {
  EMPTY_PROGRESS,
  UNLOCKABLES,
  mergeProgress,
  progressFromEvent,
  readProgress,
  unlockStates,
  SNOWMAN_STATS_KEY,
} from './snowman-unlocks.js';
import {
  CARD_THEMES,
  DEFAULT_CARD_PREFS,
  normalizeCardPrefs,
  renderSnowmanCard,
  scoreSnowmanCard,
} from './snowman-card.js';

const TAG_NAME = 'snowman-studio';
const STORAGE_KEY = 'noel-snowman-v1';
const STORAGE_NOTICE = 'Trình duyệt đang chặn lưu… Thay đổi vẫn được giữ trong phiên này.';
const SAVE_FILENAME = 'nguoi-tuyet-noel.png';
const CARD_PREFS_KEY = 'noel-snowman-card-v1';
const CARD_FILENAME = 'card-nguoi-tuyet-noel.png';
const BUILD_DURATION_MS = 1600;
const REDUCED_BUILD_DURATION_MS = 240;

/* Đơn vị góc của engine.setView là radian. */
const POINTER_YAW_PER_PX = 0.008;
const POINTER_PITCH_PER_PX = 0.006;
const KEY_YAW_STEP = 0.14;
const KEY_PITCH_STEP = 0.1;
const PITCH_MIN = -0.55;
const PITCH_MAX = 0.55;

const OPTION_GROUPS = [
  {
    key: 'body',
    legend: 'Dáng',
    options: [
      { value: 'classic', label: 'Cổ điển' },
      { value: 'plump', label: 'Tròn đầy' },
      { value: 'tall', label: 'Cao ráo' },
      { value: 'petite', label: 'Nhỏ nhắn' },
      { value: 'pear', label: 'Quả lê' },
      { value: 'slim', label: 'Mảnh mai' },
      { value: 'chubby', label: 'Ú nu' },
      { value: 'giant', label: 'Khổng lồ' },
    ],
  },
  {
    key: 'hat',
    legend: 'Mũ',
    options: [
      { value: 'top', label: 'Mũ chóp' },
      { value: 'beanie', label: 'Mũ len' },
      { value: 'bucket', label: 'Mũ xô' },
      { value: 'crown', label: 'Vương miện' },
      { value: 'earmuffs', label: 'Chụp tai' },
      { value: 'santa', label: 'Mũ ông già Noel' },
      { value: 'reindeer', label: 'Sừng tuần lộc' },
      { value: 'nightcap', label: 'Mũ ngủ len' },
      { value: 'halo', label: 'Vòng thiên thần' },
      { value: 'trapper', label: 'Mũ tai bèo' },
    ],
  },
  {
    key: 'scarf',
    legend: 'Khăn',
    options: [
      { value: 'crimson', label: 'Đỏ thắm' },
      { value: 'emerald', label: 'Xanh lục bảo' },
      { value: 'gold', label: 'Vàng ấm' },
      { value: 'violet', label: 'Tím mơ' },
      { value: 'ice', label: 'Xanh băng' },
      { value: 'rainbow', label: 'Khăn cầu vồng' },
      { value: 'plaid', label: 'Khăn caro' },
      { value: 'snow-dots', label: 'Khăn chấm tuyết' },
      { value: 'candy-stripe', label: 'Khăn sọc kẹo' },
      { value: 'aurora', label: 'Khăn cực quang' },
    ],
  },
  {
    key: 'arms',
    legend: 'Tay',
    options: [
      { value: 'twig', label: 'Cành cây' },
      { value: 'curved', label: 'Cành cong' },
      { value: 'mittens', label: 'Găng tay' },
    ],
  },
];

const EXTRAS = [
  { value: 'bird', label: 'Chim én' },
  { value: 'lantern', label: 'Đèn lồng' },
  { value: 'broom', label: 'Chổi quét tuyết' },
  { value: 'cocoa', label: 'Cốc ca cao' },
  { value: 'holly', label: 'Nhánh nhựa ruồi' },
  { value: 'gift-sack', label: 'Túi quà' },
  { value: 'candy-cane', label: 'Kẹo gậy' },
  { value: 'star-friend', label: 'Sao ước' },
  { value: 'wings', label: 'Cánh cực quang' },
  { value: 'penguin', label: 'Chim cánh cụt' },
  { value: 'sled', label: 'Xe trượt tuyết' },
  { value: 'crystal', label: 'Bông tuyết pha lê' },
  { value: 'camera', label: 'Máy ảnh' },
  { value: 'book', label: 'Cuốn sách' },
  { value: 'mistletoe', label: 'Nhánh tầm gửi' },
  { value: 'snow-globe', label: 'Quả cầu tuyết' },
  { value: 'ribbon', label: 'Nơ đỏ may mắn' },
  { value: 'candle', label: 'Nến ấm' },
  { value: 'bell', label: 'Chuông vàng' },
  { value: 'umbrella', label: 'Ô tuyết' },
  { value: 'skates', label: 'Giày trượt băng' },
  { value: 'aurora-fox', label: 'Cáo cực quang' },
  { value: 'letter', label: 'Lá thư gửi Tiny' },
  { value: 'gift-tower', label: 'Tháp quà' },
  { value: 'gingerbread', label: 'Bánh gừng' },
  { value: 'mini-deer', label: 'Tuần lộc con' },
  { value: 'snow-buddy', label: 'Bạn tuyết mini' },
  { value: 'music-box', label: 'Hộp nhạc' },
  { value: 'paper-lantern', label: 'Đèn lồng giấy' },
  { value: 'owl', label: 'Cú mèo' },
  { value: 'shooting-star', label: 'Sao băng' },
  { value: 'mittens', label: 'Găng tay len' },
  { value: 'stocking', label: 'Bít tất Giáng sinh' },
  { value: 'cupcake', label: 'Bánh kem tuyết' },
  { value: 'toy-drum', label: 'Trống đồ chơi' },
  { value: 'nutcracker', label: 'Lính hạt dẻ' },
  { value: 'ginger-house', label: 'Nhà bánh gừng' },
  { value: 'peppermint', label: 'Kẹo bạc hà' },
  { value: 'tiny-train', label: 'Tàu hỏa nhỏ' },
  { value: 'star-wand', label: 'Đũa sao' },
];

/* Nhãn cho các dải cuộn ngang: [nút trái, nút phải, nhóm]. */
const RAIL_LABELS = {
  body: ['Cuộn dáng sang trái', 'Cuộn dáng sang phải', 'Chọn dáng người tuyết'],
  hat: ['Cuộn mũ sang trái', 'Cuộn mũ sang phải', 'Chọn kiểu mũ'],
  scarf: ['Cuộn khăn sang trái', 'Cuộn khăn sang phải', 'Chọn kiểu khăn'],
  arms: ['Cuộn tay sang trái', 'Cuộn tay sang phải', 'Chọn kiểu tay'],
  extras: ['Cuộn phụ kiện sang trái', 'Cuộn phụ kiện sang phải', 'Chọn phụ kiện'],
};

const RAIL_DRAG_THRESHOLD = 6;
const RAIL_ARROW_FRACTION = 0.7;
const CARD_REVEAL_MS = 900;
const CARD_COPY_STATUS = {
  busy: 'Đang sao chép ảnh…',
  copied: 'Đã sao chép ảnh card. Dán vào Zalo, Messenger hay Ghi chú để gửi ngay.',
  downloaded: 'Chưa sao chép được — Đã tải ảnh PNG về máy để bạn gửi ngay.',
  failed: 'Không sao chép được ảnh. Hãy thử Lưu card PNG.',
};

const CATALOG_SUMMARY = 'Bộ sưu tập: 8 dáng · 10 mũ · 10 khăn · 3 tay · 40 phụ kiện — chọn thoải mái, không cần mở khoá.';

const GROUP_LEGENDS = Object.fromEntries(OPTION_GROUPS.map(group => [group.key, group.legend]));
const OPTION_VALUES = Object.fromEntries(OPTION_GROUPS.map(group => [group.key, group.options.map(option => option.value)]));
const OPTION_LABELS = Object.fromEntries(OPTION_GROUPS.map(group => [
  group.key,
  new Map(group.options.map(option => [option.value, option.label])),
]));
const EXTRA_VALUES = EXTRAS.map(extra => extra.value);
const EXTRA_LABELS = new Map(EXTRAS.map(extra => [extra.value, extra.label]));

function lowerFirst(text) {
  const value = String(text ?? '');
  return value ? value.charAt(0).toLowerCase() + value.slice(1) : '';
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function errorText(error) {
  let text = '';
  if (typeof error === 'string') text = error;
  else if (error && typeof error.message === 'string') text = error.message;
  const clean = text.replace(/\s+/g, ' ').trim().replace(/[.!…]+$/, '');
  return (clean || 'lỗi không xác định').slice(0, 160);
}

function cloneConfig(config) {
  const source = config && typeof config === 'object' ? config : {};
  return normalizeSnowmanConfig({
    body: source.body,
    hat: source.hat,
    scarf: source.scarf,
    arms: source.arms,
    extras: Array.isArray(source.extras) ? [...source.extras] : undefined,
  });
}

function defaultConfig() {
  return cloneConfig(DEFAULT_SNOWMAN);
}

function configKey(config) {
  const extras = Array.isArray(config.extras) ? [...config.extras].sort() : [];
  return [config.body, config.hat, config.scarf, config.arms, extras.join(',')].join('|');
}

function describeConfig(config) {
  const body = OPTION_LABELS.body.get(config.body) || String(config.body || '');
  const hat = OPTION_LABELS.hat.get(config.hat) || String(config.hat || '');
  const scarf = OPTION_LABELS.scarf.get(config.scarf) || String(config.scarf || '');
  const arms = OPTION_LABELS.arms.get(config.arms) || String(config.arms || '');
  const extras = (Array.isArray(config.extras) ? config.extras : [])
    .map(value => lowerFirst(EXTRA_LABELS.get(value) || value));
  const extraSentence = extras.length
    ? `Phụ kiện: ${extras.join(', ')}.`
    : 'Chưa có phụ kiện thêm.';
  return `Người tuyết dáng ${lowerFirst(body)}, đội ${lowerFirst(hat)}, quàng khăn ${lowerFirst(scarf)}, tay ${lowerFirst(arms)}. ${extraSentence} Kéo để xoay, nhấp đúp để trả góc nhìn, hoặc dùng phím mũi tên khi canvas được chọn.`;
}

function summarizeConfig(config) {
  const body = OPTION_LABELS.body.get(config.body) || String(config.body || '');
  const hat = OPTION_LABELS.hat.get(config.hat) || String(config.hat || '');
  const scarf = OPTION_LABELS.scarf.get(config.scarf) || String(config.scarf || '');
  const arms = OPTION_LABELS.arms.get(config.arms) || String(config.arms || '');
  const extras = (Array.isArray(config.extras) ? config.extras : [])
    .map(value => lowerFirst(EXTRA_LABELS.get(value) || value));
  const extraPart = extras.length ? `, ${extras.join(' và ')}` : '';
  return `${body}, ${hat}, khăn ${lowerFirst(scarf)}, tay ${lowerFirst(arms)}${extraPart}`;
}

function cardSubtitle(config) {
  const body = OPTION_LABELS.body.get(config.body) || String(config.body || '');
  const hat = OPTION_LABELS.hat.get(config.hat) || String(config.hat || '');
  const scarf = OPTION_LABELS.scarf.get(config.scarf) || String(config.scarf || '');
  const arms = OPTION_LABELS.arms.get(config.arms) || String(config.arms || '');
  const extras = (Array.isArray(config.extras) ? config.extras : [])
    .map(value => EXTRA_LABELS.get(value) || value);
  let extraPart = 'Không phụ kiện';
  if (extras.length === 1) extraPart = extras[0];
  else if (extras.length === 2) extraPart = `${extras[0]} & ${extras[1]}`;
  else if (extras.length > 2) extraPart = `${extras.length} phụ kiện`;
  return `${body} · ${hat} · ${scarf} · ${arms} · ${extraPart}`;
}

function randomFrom(list) {
  const index = clamp(Math.floor(Math.random() * list.length), 0, list.length - 1);
  return list[index];
}

function pickRandomExtras(poolValues = EXTRA_VALUES) {
  const pool = [...poolValues];
  for (let index = pool.length - 1; index > 0; index -= 1) {
    const swapIndex = clamp(Math.floor(Math.random() * (index + 1)), 0, index);
    [pool[index], pool[swapIndex]] = [pool[swapIndex], pool[index]];
  }
  if (pool.length === 0) return [];
  const count = pool.length > 3 ? 2 + Math.floor(Math.random() * Math.min(3, pool.length - 1)) : Math.min(2, pool.length);
  return pool.slice(0, Math.min(count, pool.length));
}

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, ch => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[ch]));
}

function cardThemeList() {
  const source = Array.isArray(CARD_THEMES)
    ? CARD_THEMES
    : CARD_THEMES && typeof CARD_THEMES === 'object' ? Object.values(CARD_THEMES) : [];
  const list = [];
  for (const item of source) {
    if (!item || typeof item !== 'object') continue;
    const id = String(item.id || item.value || item.key || '').trim();
    if (!id) continue;
    list.push({ id, label: String(item.label || item.name || item.title || id) });
  }
  if (!list.length) list.push({ id: 'aurora', label: 'Cực quang' });
  return list;
}

function renderOptionButton(groupKey, option) {
  return `<button type="button" class="snowman-option" data-option="${escapeHtml(groupKey)}" data-value="${escapeHtml(option.value)}" aria-pressed="false">${escapeHtml(option.label)}</button>`;
}

function renderRail(groupKey, buttons) {
  const [prevLabel, nextLabel, railLabel] = RAIL_LABELS[groupKey] || ['Cuộn sang trái', 'Cuộn sang phải', 'Chọn tuỳ chọn'];
  const key = escapeHtml(groupKey);
  return `<div class="snowman-rail-wrap">
                <button type="button" class="snowman-rail-arrow snowman-rail-arrow--prev" data-rail="${key}" data-rail-dir="-1" aria-label="${escapeHtml(prevLabel)}" title="${escapeHtml(prevLabel)}">‹</button>
                <div class="snowman-options snowman-options--${key} snowman-rail" id="snowman-rail-${key}" data-rail="${key}" role="group" aria-label="${escapeHtml(railLabel)}" tabindex="-1">${buttons}</div>
                <button type="button" class="snowman-rail-arrow snowman-rail-arrow--next" data-rail="${key}" data-rail-dir="1" aria-label="${escapeHtml(nextLabel)}" title="${escapeHtml(nextLabel)}">›</button>
              </div>`;
}

function renderOptionGroup(group) {
  const buttons = group.options.map(option => renderOptionButton(group.key, option)).join('');
  return `<fieldset class="snowman-group snowman-group--${group.key}" data-group="${group.key}">
              <legend class="snowman-group-title">${escapeHtml(group.legend)}</legend>
              ${renderRail(group.key, buttons)}
            </fieldset>`;
}

function renderExtrasGroup() {
  const buttons = EXTRAS.map(extra => `<button type="button" class="snowman-option snowman-extra" data-extra="${escapeHtml(extra.value)}" aria-pressed="false">${escapeHtml(extra.label)}</button>`).join('');
  return `<fieldset class="snowman-group snowman-group--extras" data-group="extras">
              <legend class="snowman-group-title">Phụ kiện</legend>
              <p class="snowman-group-note">${EXTRAS.length} món — bật nhiều phụ kiện cùng lúc, chọn thoải mái không cần mở khoá.</p>
              ${renderRail('extras', buttons)}
            </fieldset>`;
}

const CARD_SPARKS_HTML = Array.from({ length: 18 }, (_, index) => {
  const angle = (index / 18) * Math.PI * 2 + (index % 3) * 0.23;
  const radius = 36 + (index % 4) * 6;
  const x = clamp(50 + Math.cos(angle) * radius, 7, 93);
  const y = clamp(50 + Math.sin(angle) * radius, 7, 93);
  const delay = ((index % 6) * 0.05).toFixed(2);
  const size = 8 + (index % 5) * 3;
  const colors = ['#ffe9a8', '#bfe9ff', '#ffd1e8', '#ffffff'];
  return `<span class="snowman-card-spark" aria-hidden="true" style="--snowman-spark-x:${x.toFixed(1)}%;--snowman-spark-y:${y.toFixed(1)}%;--snowman-spark-delay:${delay}s;--snowman-spark-size:${size}px;--snowman-spark-color:${colors[index % colors.length]}"></span>`;
}).join('');

function renderCardDialog() {
  const themes = cardThemeList().map(theme => `<label class="snowman-card-theme">
                  <input type="radio" name="snowman-card-theme" value="${escapeHtml(theme.id)}">
                  <span>${escapeHtml(theme.label)}</span>
                </label>`).join('');
  return `<dialog class="snowman-card-dialog" id="snowman-card-dialog" aria-labelledby="snowman-card-heading">
    <div class="snowman-card-form">
      <header class="snowman-card-header">
        <div>
          <p class="snowman-card-eyebrow">CARD KỈ NIỆM</p>
          <h4 class="snowman-card-heading" id="snowman-card-heading"><span class="snowman-card-heading-text">Lưu khoảnh khắc người tuyết</span></h4>
        </div>
        <button type="button" class="snowman-card-close" id="snowman-card-close" aria-label="Đóng card kỉ niệm">×</button>
      </header>
      <div class="snowman-card-body">
        <div class="snowman-card-preview">
          <canvas id="snowman-card-canvas" class="snowman-card-canvas" width="1080" height="1350" role="img" aria-label="Xem trước card kỉ niệm người tuyết"></canvas>
          <div class="snowman-card-sparks" aria-hidden="true">${CARD_SPARKS_HTML}</div>
        </div>
        <div class="snowman-card-fields">
          <label class="snowman-card-field" for="snowman-card-title-input">
            <span>Tiêu đề</span>
            <input id="snowman-card-title-input" name="title" type="text" maxlength="40" autocomplete="off" spellcheck="false">
          </label>
          <label class="snowman-card-field" for="snowman-card-note-input">
            <span>Lời nhắn</span>
            <textarea id="snowman-card-note-input" name="note" rows="3" maxlength="90"></textarea>
          </label>
          <fieldset class="snowman-card-themes">
            <legend>Màu card</legend>
            <div class="snowman-card-theme-list">${themes}</div>
          </fieldset>
          <section class="snowman-card-score" id="snowman-card-score" aria-label="Điểm thẻ kỉ niệm">
            <div class="snowman-card-score-head">
              <div class="snowman-card-score-total">
                <span class="snowman-card-score-kicker">Điểm kỉ niệm</span>
                <strong id="snowman-card-score-total">0</strong><span class="snowman-card-score-max">/100</span>
              </div>
              <span class="snowman-card-score-rank" id="snowman-card-score-rank">Hạng A</span>
            </div>
            <p class="snowman-card-score-caption" id="snowman-card-score-caption"></p>
            <ul class="snowman-card-score-list" id="snowman-card-score-breakdown"></ul>
          </section>
          <p class="snowman-card-note">Card được vẽ ngay trên máy, không gửi đi đâu: 1080 × 1350, sẵn sàng để lưu, sao chép và gửi tặng.</p>
          <div class="snowman-card-actions">
            <button type="button" id="snowman-card-download" class="snowman-action snowman-action--primary" aria-busy="false">Lưu card PNG</button>
            <button type="button" id="snowman-card-copy" class="snowman-action snowman-action--copy" aria-busy="false">Sao chép ảnh</button>
          </div>
          <p class="snowman-card-status" id="snowman-card-status" role="status" aria-live="polite"></p>
        </div>
      </div>
    </div>
  </dialog>`;
}

const FLAKES_HTML = Array.from({ length: 12 }, (_, index) => {
  const x = (index * 29 + 7) % 100;
  const delay = -(((index * 7) % 13) * 0.5);
  const duration = 6 + (index % 5) * 1.2;
  const size = 3 + (index % 4) * 1.4;
  return `<span class="snowman-flake" style="--snowman-x:${x}%;--snowman-delay:${delay.toFixed(1)}s;--snowman-duration:${duration.toFixed(1)}s;--snowman-size:${size.toFixed(1)}px"></span>`;
}).join('');

function buildMarkup() {
  return `<section class="snowman-panel" aria-labelledby="snowman-title">
  <header class="snowman-header">
    <p class="snowman-eyebrow">XƯỞNG NGƯỜI TUYẾT</p>
    <h3 class="snowman-title" id="snowman-title">Tạo người tuyết của riêng bạn</h3>
    <p class="snowman-helper">Chọn dáng, mũ, khăn và phụ kiện để thổi hồn vào chú người tuyết trắng xinh xắn. Kéo trên khung hình để xoay ngắm, nhấp đúp để trả góc nhìn, hoặc dùng phím mũi tên khi canvas được chọn.</p>
  </header>
  <div class="snowman-layout">
    <div class="snowman-stage-wrap">
      <div class="snowman-stage" id="snowman-stage">
        <canvas id="snowman-canvas" class="snowman-canvas" width="800" height="600" tabindex="0" role="img" aria-label="Người tuyết bằng tuyết trắng, có thể kéo để xoay và dùng phím mũi tên để đổi góc nhìn."></canvas>
        <div class="snowman-snowfall" aria-hidden="true">${FLAKES_HTML}</div>
        <span class="snowman-badge" id="snowman-backend" data-backend="none">Đang tải…</span>
      </div>
      <div class="snowman-progress-wrap">
        <div class="snowman-progress" id="snowman-progress" role="progressbar" aria-label="Tiến độ xây người tuyết" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" aria-valuetext="Đang chuẩn bị tuyết… 0%" aria-describedby="snowman-progress-text" style="--progress: 0">
          <span class="snowman-progress-fill" aria-hidden="true" style="width: 0%"></span>
        </div>
        <p class="snowman-progress-text" id="snowman-progress-text">Đang chuẩn bị tuyết… 0%</p>
      </div>
      <p class="snowman-hint">Kéo để xoay · Nhấp đúp để trả góc nhìn · Dùng phím mũi tên khi canvas được chọn.</p>
    </div>
    <div class="snowman-controls">
      <div class="snowman-collection" id="snowman-collection">
        <p class="snowman-collection-title">Bộ sưu tập đồ chơi</p>
        <p class="snowman-collection-summary" id="snowman-catalog-summary">${CATALOG_SUMMARY}</p>
      </div>
      ${OPTION_GROUPS.map(renderOptionGroup).join('\n      ')}
      ${renderExtrasGroup()}
      <div class="snowman-actions" role="group" aria-label="Thao tác với người tuyết">
        <button type="button" id="snowman-rewrap" class="snowman-action snowman-action--accent">Xây lại từng nét</button>
        <button type="button" id="snowman-random" class="snowman-action">Đổi dáng ngẫu nhiên</button>
        <button type="button" id="snowman-reset" class="snowman-action">Về mặc định</button>
        <button type="button" id="snowman-save" class="snowman-action snowman-action--primary">Lưu ảnh người tuyết</button>
        <button type="button" id="snowman-card" class="snowman-action snowman-action--gold">Tạo card kỉ niệm</button>
      </div>
    </div>
  </div>
  <p class="snowman-status" id="snowman-status" role="status" aria-live="polite" aria-atomic="true"></p>
</section>
${renderCardDialog()}`;
}

class SnowmanStudio extends HTMLElement {
  constructor() {
    super();
    this.engine = null;
    this.config = null;
    this._mounted = false;
    this._els = null;
    this._listeners = [];
    this._resizeObserver = null;
    this._resizeFrame = null;
    this._progressFrame = null;
    this._progressToken = 0;
    this._drag = null;
    this._lastView = { yaw: 0, pitch: 0 };
    this._engineError = null;
    this._storageBlocked = false;
    this._storageNoticeShown = false;
    this._pendingStorageNotice = false;
    this._memoryConfig = null;
    this._progress = EMPTY_PROGRESS;
    this._rails = null;
    this._railDrag = null;
    this._railSuppress = null;
    this._railSuppressTimer = null;
    this._railFrame = null;
    this._railObserver = null;
    this._cardPrefs = normalizeCardPrefs(DEFAULT_CARD_PREFS);
    this._cardImage = null;
    this._cardToken = 0;
    this._cardDownloading = false;
    this._cardCopying = false;
    this._cardRevealTimer = null;
    this._cardRevealHandler = null;
    this._cardRevealPreview = null;
    this._cardRevealDialog = null;
    this._cardReturnFocus = null;
  }

  connectedCallback() {
    if (this._mounted) return;
    this._mount();
  }

  disconnectedCallback() {
    this._teardown();
  }

  /* ---------- Vòng đời ---------- */

  _mount() {
    if (this._mounted) return;
    this._teardown();
    this._mounted = true;
    this._pendingStorageNotice = false;
    this.classList.add('snowman-studio');
    delete this.dataset.ready;
    delete this.dataset.backend;
    delete this.dataset.error;

    try {
      this._readStoredProgress();
      const raw = this._memoryConfig ? cloneConfig(this._memoryConfig) : this._readStoredConfig();
      /* Không còn khoá: vật phẩm đã lưu (kể cả đồ sưu tầm cũ) luôn được áp dụng. */
      const config = cloneConfig(raw);
      this.config = config;
      this._memoryConfig = cloneConfig(config);
      this._cardPrefs = this._readCardPrefs();
      this.innerHTML = buildMarkup();
      this._cacheElements();
      if (this._els.canvas) this._els.canvas.style.touchAction = 'none';

      this._syncCardInputs();
      this._syncControls();
      this._bindListeners();
      this._bootEngine();
    } catch (error) {
      this._engineError = error;
      this.dataset.error = '1';
      this._setBadge('', 'Chưa sẵn sàng');
      this._setStatus(`Không thể dựng xưởng người tuyết: ${errorText(error)}.`);
    }

    this.dataset.ready = '1';
  }

  _teardown() {
    this._mounted = false;
    this._stopBuildProgress();
    this._cancelResizeFrame();
    if (this._resizeObserver) {
      try { this._resizeObserver.disconnect(); } catch { /* đã ngắt */ }
      this._resizeObserver = null;
    }
    if (this._railObserver) {
      try { this._railObserver.disconnect(); } catch { /* đã ngắt */ }
      this._railObserver = null;
    }
    if (this._railFrame) {
      this._cancelFrame(this._railFrame);
      this._railFrame = null;
    }
    if (this._railSuppressTimer) {
      const win = this._getWindow();
      try {
        if (win && typeof win.clearTimeout === 'function') win.clearTimeout(this._railSuppressTimer);
        else clearTimeout(this._railSuppressTimer);
      } catch { /* hẹn giờ đã xong */ }
      this._railSuppressTimer = null;
    }
    this._railDrag = null;
    this._railSuppress = null;
    this._rails = null;
    this._drag = null;
    this._clearCardReveal();
    for (const entry of this._listeners.splice(0)) {
      try { entry.target.removeEventListener(entry.type, entry.handler, entry.options); } catch { /* phần tử đã rời DOM */ }
    }
    const engine = this.engine;
    this.engine = null;
    if (engine && typeof engine.dispose === 'function') {
      try { engine.dispose(); } catch { /* engine đã đóng */ }
    }
    this._cardToken += 1;
    this._cardDownloading = false;
    this._cardCopying = false;
    this._cardImage = null;
    this._closeDialog(this._els?.cardDialog, false);
    this._els = null;
    this._engineError = null;
    delete this.dataset.ready;
    delete this.dataset.backend;
    delete this.dataset.error;
  }

  _cacheElements() {
    this._els = {
      canvas: this.querySelector('#snowman-canvas'),
      stage: this.querySelector('#snowman-stage') || this.querySelector('.snowman-stage'),
      badge: this.querySelector('#snowman-backend'),
      progress: this.querySelector('#snowman-progress'),
      progressFill: this.querySelector('.snowman-progress-fill'),
      progressText: this.querySelector('#snowman-progress-text'),
      status: this.querySelector('#snowman-status'),
      catalogSummary: this.querySelector('#snowman-catalog-summary'),
      cardDialog: this.querySelector('#snowman-card-dialog'),
      cardPreview: this.querySelector('.snowman-card-preview'),
      cardCanvas: this.querySelector('#snowman-card-canvas'),
      cardTitleInput: this.querySelector('#snowman-card-title-input'),
      cardNoteInput: this.querySelector('#snowman-card-note-input'),
      cardDownload: this.querySelector('#snowman-card-download'),
      cardCopy: this.querySelector('#snowman-card-copy'),
      cardClose: this.querySelector('#snowman-card-close'),
      cardStatus: this.querySelector('#snowman-card-status'),
      cardOpen: this.querySelector('#snowman-card'),
      cardScoreTotal: this.querySelector('#snowman-card-score-total'),
      cardScoreRank: this.querySelector('#snowman-card-score-rank'),
      cardScoreCaption: this.querySelector('#snowman-card-score-caption'),
      cardScoreBreakdown: this.querySelector('#snowman-card-score-breakdown'),
    };
  }

  _getWindow() {
    return this.ownerDocument?.defaultView
      || (typeof window !== 'undefined' ? window : null);
  }

  _now() {
    const win = this._getWindow();
    const perf = win && win.performance;
    return perf && typeof perf.now === 'function' ? perf.now() : Date.now();
  }

  _requestFrame(callback) {
    const win = this._getWindow();
    if (win && typeof win.requestAnimationFrame === 'function') {
      return { kind: 'raf', id: win.requestAnimationFrame(callback) };
    }
    const timer = win && typeof win.setTimeout === 'function'
      ? win.setTimeout.bind(win)
      : setTimeout;
    return { kind: 'timeout', id: timer(() => callback(this._now()), 16) };
  }

  _cancelFrame(handle) {
    if (!handle) return;
    const win = this._getWindow();
    try {
      if (handle.kind === 'raf' && win && typeof win.cancelAnimationFrame === 'function') {
        win.cancelAnimationFrame(handle.id);
      } else if (win && typeof win.clearTimeout === 'function') {
        win.clearTimeout(handle.id);
      } else {
        clearTimeout(handle.id);
      }
    } catch { /* khung hình đã kết thúc */ }
  }

  /* ---------- Kho lưu ---------- */

  _readStoredConfig() {
    let raw = null;
    try {
      const win = this._getWindow();
      if (!win || !win.localStorage) throw new Error('localStorage không khả dụng');
      raw = win.localStorage.getItem(STORAGE_KEY);
    } catch {
      this._queueStorageNotice();
      return defaultConfig();
    }
    if (raw == null) return defaultConfig();

    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch {
      const fallback = defaultConfig();
      this._repairStoredConfig(fallback);
      return fallback;
    }
    try {
      return cloneConfig(parsed);
    } catch {
      const fallback = defaultConfig();
      this._repairStoredConfig(fallback);
      return fallback;
    }
  }

  _repairStoredConfig(config) {
    try {
      const win = this._getWindow();
      if (!win || !win.localStorage) throw new Error('localStorage không khả dụng');
      win.localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    } catch {
      this._queueStorageNotice();
    }
  }

  _persistConfig() {
    this._memoryConfig = cloneConfig(this.config);
    try {
      const win = this._getWindow();
      if (!win || !win.localStorage) throw new Error('localStorage không khả dụng');
      win.localStorage.setItem(STORAGE_KEY, JSON.stringify(this._memoryConfig));
    } catch {
      this._queueStorageNotice();
    }
  }

  _queueStorageNotice() {
    this._storageBlocked = true;
    if (!this._storageNoticeShown) this._pendingStorageNotice = true;
  }

  /* ---------- Tiến trình & vật phẩm mở khoá ---------- */

  _readStoredProgress() {
    let stored = EMPTY_PROGRESS;
    try {
      const win = this._getWindow();
      stored = readProgress(win && win.localStorage ? win.localStorage : null);
    } catch { stored = EMPTY_PROGRESS; }
    this._progress = mergeProgress(this._progress || EMPTY_PROGRESS, stored);
    return this._progress;
  }

  _refreshProgress(detail) {
    let stored = EMPTY_PROGRESS;
    try {
      const win = this._getWindow();
      stored = readProgress(win && win.localStorage ? win.localStorage : null);
    } catch { stored = EMPTY_PROGRESS; }
    const previous = this._progress || EMPTY_PROGRESS;
    const next = mergeProgress(mergeProgress(previous, stored), progressFromEvent(detail));
    this._progress = next;
    this._syncUnlocks();
  }

  /* Mọi lựa chọn luôn mở: không còn khoá nào để đồng bộ trên DOM. Chỉ cập nhật
   * bộ nhớ tiến trình (cho điểm card) và vẽ lại card nếu đang mở. */
  _syncUnlocks() {
    if (!this._mounted) return;
    if (this._isDialogOpen(this._els?.cardDialog)) this._renderCardPreview();
  }

  _onProgressEvent = event => {
    this._refreshProgress(event && event.detail);
  };

  _onStorageEvent = () => {
    if (this.isConnected) this._refreshProgress();
  };

  _onWindowFocus = () => {
    if (this.isConnected) this._refreshProgress();
  };

  _onVisibilityChange = () => {
    if (this.isConnected && !this.ownerDocument?.hidden) this._refreshProgress();
  };

  /* ---------- Card kỉ niệm ---------- */

  _readCardPrefs() {
    let raw = null;
    try {
      const win = this._getWindow();
      raw = win && win.localStorage ? win.localStorage.getItem(CARD_PREFS_KEY) : null;
    } catch { raw = null; }
    if (!raw) return normalizeCardPrefs(DEFAULT_CARD_PREFS);
    try {
      return normalizeCardPrefs(JSON.parse(raw));
    } catch {
      return normalizeCardPrefs(DEFAULT_CARD_PREFS);
    }
  }

  _persistCardPrefs() {
    try {
      const win = this._getWindow();
      if (win && win.localStorage) win.localStorage.setItem(CARD_PREFS_KEY, JSON.stringify(this._cardPrefs));
    } catch { /* tuỳ chọn: lưu mẫu card không bắt buộc */ }
  }

  _syncCardInputs() {
    const prefs = this._cardPrefs || normalizeCardPrefs(DEFAULT_CARD_PREFS);
    if (this._els?.cardTitleInput) this._els.cardTitleInput.value = prefs.title;
    if (this._els?.cardNoteInput) this._els.cardNoteInput.value = prefs.note;
    for (const input of this.querySelectorAll('input[name="snowman-card-theme"]')) {
      input.checked = input.value === prefs.theme;
    }
  }

  _updateCardPrefsFromInputs() {
    const current = this._cardPrefs || normalizeCardPrefs(DEFAULT_CARD_PREFS);
    const title = this._els?.cardTitleInput ? this._els.cardTitleInput.value : current.title;
    const note = this._els?.cardNoteInput ? this._els.cardNoteInput.value : current.note;
    let theme = current.theme;
    for (const input of this.querySelectorAll('input[name="snowman-card-theme"]')) {
      if (input.checked) { theme = input.value; break; }
    }
    this._cardPrefs = normalizeCardPrefs({ title, note, theme });
    return this._cardPrefs;
  }

  _setCardStatus(message) {
    const node = this._els?.cardStatus || this.querySelector?.('#snowman-card-status');
    if (node) node.textContent = String(message ?? '');
  }

  _isDialogOpen(dialog) {
    return Boolean(dialog && (dialog.open === true || dialog.hasAttribute('open')));
  }

  _openDialog(dialog) {
    if (!dialog) return false;
    let opened = false;
    try {
      if (typeof dialog.showModal === 'function') {
        if (!dialog.open) dialog.showModal();
        opened = true;
      }
    } catch { opened = false; }
    if (!opened) {
      dialog.setAttribute('open', '');
      dialog.classList.add('snowman-card-dialog--fallback');
    }
    dialog.dataset.open = '1';
    this.dataset.cardOpen = '1';
    return true;
  }

  _closeDialog(dialog, restoreFocus = true) {
    if (!dialog) return;
    this._clearCardReveal();
    try {
      if (typeof dialog.close === 'function' && dialog.open) dialog.close();
      else dialog.removeAttribute('open');
    } catch {
      try { dialog.removeAttribute('open'); } catch { /* dialog đã rời DOM */ }
    }
    dialog.classList.remove('snowman-card-dialog--fallback');
    delete dialog.dataset.open;
    delete this.dataset.cardOpen;
    if (restoreFocus) {
      const target = this._els?.cardOpen || this.querySelector?.('#snowman-card');
      try {
        if (target && typeof target.focus === 'function') target.focus({ preventScroll: true });
      } catch { /* focus không khả dụng */ }
    }
  }

  _loadImage(dataUrl) {
    return new Promise(resolve => {
      if (typeof dataUrl !== 'string' || !/^data:image\//i.test(dataUrl)) {
        resolve(null);
        return;
      }
      const win = this._getWindow();
      const ImageCtor = win && win.Image;
      if (typeof ImageCtor !== 'function') {
        resolve(null);
        return;
      }
      const image = new ImageCtor();
      let settled = false;
      const done = value => {
        if (settled) return;
        settled = true;
        resolve(value);
      };
      image.onload = () => done(image);
      image.onerror = () => done(null);
      image.src = dataUrl;
      if (typeof image.decode === 'function') {
        image.decode().then(() => done(image)).catch(() => {
          if (image.complete && Number(image.naturalWidth) > 0) done(image);
        });
      }
    });
  }

  _syncCardScore(score) {
    const total = this._els?.cardScoreTotal || this.querySelector?.('#snowman-card-score-total');
    const rank = this._els?.cardScoreRank || this.querySelector?.('#snowman-card-score-rank');
    const caption = this._els?.cardScoreCaption || this.querySelector?.('#snowman-card-score-caption');
    const list = this._els?.cardScoreBreakdown || this.querySelector?.('#snowman-card-score-breakdown');
    const canvas = this._els?.cardCanvas || this.querySelector?.('#snowman-card-canvas');
    if (!score || !Number.isFinite(Number(score.total))) {
      if (total) total.textContent = '—';
      if (rank) rank.textContent = 'Chưa chấm';
      if (caption) caption.textContent = '';
      if (list) list.innerHTML = '';
      return;
    }
    const value = Math.max(0, Math.min(100, Math.round(Number(score.total))));
    if (total) total.textContent = String(value);
    if (rank) rank.textContent = `Hạng ${score.rank || '—'}`;
    if (caption) {
      const stars = '★'.repeat(Math.max(1, Math.min(5, Number(score.stars) || 1)));
      const label = score.label ? ` · ${score.label}` : '';
      const serial = score.serial ? ` · Mã ${score.serial}` : '';
      caption.textContent = `${stars}${label}${serial}`;
    }
    if (list) {
      const items = Array.isArray(score.breakdown) ? score.breakdown : [];
      list.innerHTML = items.map(item => {
        const label = escapeHtml(item && item.label ? item.label : '');
        const points = item && Number.isFinite(Number(item.points)) ? Math.round(Number(item.points)) : 0;
        const max = item && Number.isFinite(Number(item.max)) ? Math.round(Number(item.max)) : 0;
        return `<li><span>${label}</span><span>${points}/${max}</span></li>`;
      }).join('');
    }
    if (canvas) {
      canvas.dataset.score = String(value);
      canvas.dataset.rank = String(score.rank || '');
      canvas.dataset.serial = String(score.serial || '');
    }
  }

  _renderCardPreview() {
    const canvas = this._els?.cardCanvas || this.querySelector?.('#snowman-card-canvas');
    if (!canvas) return false;
    const prefs = this._cardPrefs || normalizeCardPrefs(DEFAULT_CARD_PREFS);
    const config = this.config || defaultConfig();
    const progress = this._progress || EMPTY_PROGRESS;
    /* Điểm "Bộ sưu tập" vẫn dựa trên tiến trình chơi thật (17 mốc), không
     * phải số vật phẩm đã mở khoá (vì mọi món luôn chọn được). */
    const earned = unlockStates(progress).filter(state => state.current >= state.target).length;
    const input = {
      snowman: this._cardImage || null,
      config,
      progress,
      title: prefs.title,
      note: prefs.note,
      theme: prefs.theme,
      subtitle: cardSubtitle(config),
      dateText: `Noël ${new Date().getFullYear()}`,
      unlockedCount: earned,
      unlockedTotal: UNLOCKABLES.length,
    };
    try {
      const rendered = renderSnowmanCard(canvas, input);
      let score = null;
      try { score = scoreSnowmanCard(input); } catch { score = null; }
      this._syncCardScore(score);
      return rendered !== false;
    } catch (error) {
      this._setCardStatus(`Không thể vẽ card: ${errorText(error)}.`);
      return false;
    }
  }

  _openCard = async () => {
    const dialog = this._els?.cardDialog;
    if (!dialog) return;
    this._cardToken += 1;
    const token = this._cardToken;
    this._cardImage = null;
    this._syncCardInputs();
    this._setCardStatus('');
    this._syncCardBusy();
    this._openDialog(dialog);
    this._renderCardPreview();
    this._playCardReveal(dialog);
    const first = this._els?.cardTitleInput || this._els?.cardClose;
    try {
      if (first && typeof first.focus === 'function') first.focus({ preventScroll: true });
    } catch { /* focus không khả dụng */ }

    let dataUrl = null;
    try {
      if (this.engine && typeof this.engine.snapshot === 'function') {
        const pending = this.engine.snapshot();
        dataUrl = pending && typeof pending.then === 'function' ? await pending : pending;
      }
    } catch { dataUrl = null; }
    if (token !== this._cardToken || !this._isDialogOpen(dialog)) return;
    const image = await this._loadImage(dataUrl);
    if (token !== this._cardToken || !this._isDialogOpen(dialog)) return;
    this._cardImage = image;
    this._renderCardPreview();
  };

  _closeCard() {
    const dialog = this._els?.cardDialog;
    this._persistCardPrefs();
    this._cardToken += 1;
    this._cardDownloading = false;
    this._cardCopying = false;
    this._clearCardReveal();
    this._syncCardBusy();
    this._cardImage = null;
    this._closeDialog(dialog, true);
  }

  /* Hiệu ứng mở card: gắn class is-revealing (CSS lo animation lật, quét sáng,
   * sao lấp lánh; chế độ giảm chuyển động tắt animation nên card hiện ngay),
   * gỡ sau ~900ms hoặc khi animation lật kết thúc. Mỗi lần mở đều chạy lại. */
  _playCardReveal(dialog) {
    if (!dialog) return;
    this._clearCardReveal();
    dialog.classList.remove('is-revealing');
    /* Ép trình duyệt tính lại kiểu để animation khởi động lại từ đầu. */
    void dialog.offsetWidth;
    dialog.classList.add('is-revealing');
    const preview = this._els?.cardPreview || dialog.querySelector('.snowman-card-preview');
    const onEnd = event => {
      if (event && event.target === preview) this._clearCardReveal();
    };
    if (preview && typeof preview.addEventListener === 'function') {
      preview.addEventListener('animationend', onEnd);
    }
    this._cardRevealPreview = preview;
    this._cardRevealHandler = onEnd;
    this._cardRevealDialog = dialog;
    const win = this._getWindow();
    const timer = win && typeof win.setTimeout === 'function' ? win.setTimeout.bind(win) : setTimeout;
    this._cardRevealTimer = timer(() => this._clearCardReveal(), CARD_REVEAL_MS);
  }

  _clearCardReveal() {
    const preview = this._cardRevealPreview;
    const handler = this._cardRevealHandler;
    const dialog = this._cardRevealDialog || this._els?.cardDialog;
    if (this._cardRevealTimer) {
      const win = this._getWindow();
      try {
        if (win && typeof win.clearTimeout === 'function') win.clearTimeout(this._cardRevealTimer);
        else clearTimeout(this._cardRevealTimer);
      } catch { /* hẹn giờ đã xong */ }
      this._cardRevealTimer = null;
    }
    if (preview && handler) {
      try { preview.removeEventListener('animationend', handler); } catch { /* phần tử đã rời DOM */ }
    }
    this._cardRevealPreview = null;
    this._cardRevealHandler = null;
    this._cardRevealDialog = null;
    if (dialog && dialog.classList) dialog.classList.remove('is-revealing');
  }

  _syncCardBusy() {
    const download = this._els?.cardDownload || this.querySelector?.('#snowman-card-download');
    if (download) {
      download.disabled = Boolean(this._cardDownloading || this._cardCopying);
      download.setAttribute('aria-busy', this._cardDownloading ? 'true' : 'false');
    }
    const copy = this._els?.cardCopy || this.querySelector?.('#snowman-card-copy');
    if (copy) {
      copy.disabled = Boolean(this._cardDownloading || this._cardCopying);
      copy.setAttribute('aria-busy', this._cardCopying ? 'true' : 'false');
    }
  }

  _canvasBlob(canvas) {
    return new Promise(resolve => {
      if (!canvas || typeof canvas.toBlob !== 'function') {
        resolve(null);
        return;
      }
      try {
        canvas.toBlob(blob => resolve(blob || null), 'image/png');
      } catch {
        resolve(null);
      }
    });
  }

  _recordCardCreated() {
    const previous = this._progress || EMPTY_PROGRESS;
    let count = Math.max(0, Math.floor(Number(previous.cards) || 0));
    let saved = false;
    let next = count + 1;
    try {
      const win = this._getWindow();
      const storage = win && win.localStorage ? win.localStorage : null;
      if (storage) {
        let stored = 0;
        try {
          const parsed = JSON.parse(storage.getItem(SNOWMAN_STATS_KEY) || 'null');
          const value = Number(parsed && parsed.cards);
          stored = Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;
        } catch { stored = 0; }
        count = Math.max(count, stored);
        next = count + 1;
        storage.setItem(SNOWMAN_STATS_KEY, JSON.stringify({ cards: next }));
        saved = true;
      }
    } catch { saved = false; }
    this._progress = mergeProgress(this._progress || EMPTY_PROGRESS, { cards: next });
    this._syncUnlocks();
    try {
      const win = this._getWindow();
      const Ctor = win && win.CustomEvent;
      if (win && typeof win.dispatchEvent === 'function' && typeof Ctor === 'function') {
        win.dispatchEvent(new Ctor('noel:progress', { detail: { cards: next } }));
      }
    } catch { /* sự kiện tiến trình là tuỳ chọn */ }
    return { cards: next, saved };
  }

  /* Tải một blob PNG (hoặc data URL dự phòng từ canvas) xuống máy. */
  async _downloadBlob(blob, canvas) {
    const doc = this.ownerDocument || document;
    let url = '';
    let revoke = false;
    if (blob) {
      const win = this._getWindow();
      if (win && win.URL && typeof win.URL.createObjectURL === 'function') {
        try {
          url = win.URL.createObjectURL(blob);
          revoke = Boolean(url);
        } catch { url = ''; revoke = false; }
      }
    }
    if (!url) {
      if (!canvas || typeof canvas.toDataURL !== 'function') throw new Error('không tạo được ảnh PNG');
      url = canvas.toDataURL('image/png');
      if (typeof url !== 'string' || !url.startsWith('data:image/')) throw new Error('không tạo được ảnh PNG');
    }
    const link = doc.createElement('a');
    link.href = url;
    link.download = CARD_FILENAME;
    link.hidden = true;
    (doc.body || this).appendChild(link);
    link.click();
    try { link.remove(); } catch { /* đã gỡ */ }
    if (revoke) {
      const win = this._getWindow();
      const revokeUrl = () => {
        try { if (win && win.URL && typeof win.URL.revokeObjectURL === 'function') win.URL.revokeObjectURL(url); } catch { /* bỏ qua */ }
      };
      if (win && typeof win.setTimeout === 'function') win.setTimeout(revokeUrl, 4000);
    }
  }

  _downloadCard = async () => {
    if (this._cardDownloading || this._cardCopying) return;
    const canvas = this._els?.cardCanvas;
    this._cardDownloading = true;
    this._syncCardBusy();
    try {
      this._updateCardPrefsFromInputs();
      this._persistCardPrefs();
      if (!this._renderCardPreview()) throw new Error('chưa vẽ được card');
      const blob = await this._canvasBlob(canvas);
      await this._downloadBlob(blob, canvas);
      const result = this._recordCardCreated();
      const message = result.saved
        ? 'Đã lưu card kỉ niệm 1080 × 1350 về máy.'
        : 'Đã lưu card kỉ niệm về máy. Trình duyệt chặn lưu tiến trình nên bộ sưu tập chỉ cập nhật trong phiên này.';
      this._setCardStatus(message);
      this._setStatus(message);
      if (this._isDialogOpen(this._els?.cardDialog)) this._renderCardPreview();
    } catch (error) {
      const message = `Không thể lưu card kỉ niệm: ${errorText(error)}.`;
      this._setCardStatus(message);
      this._setStatus(message);
    } finally {
      this._cardDownloading = false;
      this._syncCardBusy();
    }
  };

  /* Sao chép ảnh card vào clipboard (PNG). Nếu trình duyệt không hỗ trợ hoặc
   * từ chối, tự tải ảnh PNG về máy; không bao giờ ném lỗi và không tính vào
   * thống kê "card đã tạo" (chỉ lưu card mới tính). */
  _copyCard = async () => {
    if (this._cardCopying || this._cardDownloading) return;
    const canvas = this._els?.cardCanvas;
    this._cardCopying = true;
    this._syncCardBusy();
    this._setCardStatus(CARD_COPY_STATUS.busy);
    try {
      this._updateCardPrefsFromInputs();
      this._persistCardPrefs();
      if (!this._renderCardPreview()) throw new Error('chưa vẽ được card');
      const blob = await this._canvasBlob(canvas);
      if (!blob) throw new Error('không tạo được ảnh PNG');
      const win = this._getWindow();
      const nav = (win && win.navigator) || (typeof navigator !== 'undefined' ? navigator : null);
      const ItemCtor = typeof ClipboardItem === 'function'
        ? ClipboardItem
        : (win && typeof win.ClipboardItem === 'function' ? win.ClipboardItem : null);
      const canWrite = Boolean(nav && nav.clipboard && typeof nav.clipboard.write === 'function' && ItemCtor);
      if (canWrite) {
        try {
          await nav.clipboard.write([new ItemCtor({ 'image/png': blob })]);
          this._setCardStatus(CARD_COPY_STATUS.copied);
          this._setStatus(CARD_COPY_STATUS.copied);
          return;
        } catch { /* trình duyệt từ chối ghi clipboard — thử tải ảnh dự phòng */ }
      }
      try {
        await this._downloadBlob(blob, canvas);
        this._setCardStatus(CARD_COPY_STATUS.downloaded);
        this._setStatus(CARD_COPY_STATUS.downloaded);
      } catch {
        this._setCardStatus(CARD_COPY_STATUS.failed);
        this._setStatus(CARD_COPY_STATUS.failed);
      }
    } catch {
      this._setCardStatus(CARD_COPY_STATUS.failed);
      this._setStatus(CARD_COPY_STATUS.failed);
    } finally {
      this._cardCopying = false;
      this._syncCardBusy();
    }
  };

  _onCardField = event => {
    const target = event && event.target;
    if (!target) return;
    if (target.id !== 'snowman-card-title-input'
      && target.id !== 'snowman-card-note-input'
      && target.name !== 'snowman-card-theme') return;
    this._updateCardPrefsFromInputs();
    if (event.type === 'change') this._persistCardPrefs();
    this._renderCardPreview();
  };

  _onDialogClick = event => {
    const dialog = this._els?.cardDialog;
    if (!dialog) return;
    const target = event.target;
    const button = target && typeof target.closest === 'function' ? target.closest('button') : null;
    if (button && dialog.contains(button) && !button.disabled) {
      if (button.id === 'snowman-card-close') { this._closeCard(); return; }
      if (button.id === 'snowman-card-download') { void this._downloadCard(); return; }
      if (button.id === 'snowman-card-copy') { void this._copyCard(); return; }
    }
    if (target === dialog) this._closeCard();
  };

  _onDialogCancel = event => {
    if (event && event.cancelable) event.preventDefault();
    this._closeCard();
  };

  _onDialogKeyDown = event => {
    if (event && event.key === 'Escape') {
      if (event.cancelable) event.preventDefault();
      this._closeCard();
    }
  };

  _onDialogClose = () => {
    this._persistCardPrefs();
    this._cardImage = null;
    this._cardToken += 1;
    this._clearCardReveal();
    if (this.dataset.cardOpen) {
      delete this.dataset.cardOpen;
      const dialog = this._els?.cardDialog;
      if (dialog) {
        delete dialog.dataset.open;
        dialog.classList.remove('snowman-card-dialog--fallback');
      }
    }
  };

  /* ---------- Giao diện ---------- */

  _syncControls() {
    const config = this.config || defaultConfig();
    for (const button of this.querySelectorAll('[data-option]')) {
      const group = button.dataset.option;
      const value = button.dataset.value;
      const active = Boolean(group && value) && config[group] === value;
      button.setAttribute('aria-pressed', active ? 'true' : 'false');
    }
    const extras = new Set(Array.isArray(config.extras) ? config.extras : []);
    for (const button of this.querySelectorAll('[data-extra]')) {
      const value = button.dataset.extra;
      button.setAttribute('aria-pressed', value && extras.has(value) ? 'true' : 'false');
    }
    const canvas = this._els?.canvas;
    if (canvas) {
      try { canvas.setAttribute('aria-label', describeConfig(config)); } catch { /* canvas đã gỡ */ }
    }
    this._syncUnlocks();
  }

  _setStatus(message) {
    let text = String(message ?? '');
    if (this._pendingStorageNotice) {
      this._pendingStorageNotice = false;
      if (!this._storageNoticeShown) {
        this._storageNoticeShown = true;
        text = text ? `${text} ${STORAGE_NOTICE}` : STORAGE_NOTICE;
      }
    }
    const status = this._els?.status || this.querySelector?.('#snowman-status');
    if (status) status.textContent = text;
  }

  _setBadge(backend, label) {
    const badge = this._els?.badge || this.querySelector?.('#snowman-backend');
    if (badge) {
      badge.textContent = label;
      badge.dataset.backend = backend || 'none';
    }
    if (backend) this.dataset.backend = backend;
    else delete this.dataset.backend;
  }

  _currentBackend() {
    const fromCanvas = String(this._els?.canvas?.dataset?.backend || '').toLowerCase();
    if (fromCanvas === 'webgl' || fromCanvas === 'canvas2d') return fromCanvas;
    let fromEngine = '';
    try { fromEngine = String(this.engine?.backend || '').toLowerCase(); } catch { fromEngine = ''; }
    if (fromEngine === 'webgl' || fromEngine === 'canvas2d') return fromEngine;
    return '';
  }

  _syncBackend() {
    const backend = this._currentBackend();
    if (backend) {
      this._setBadge(backend, backend === 'webgl' ? 'WebGL 3D' : 'Canvas 2D');
    } else if (!this.engine) {
      this._setBadge('', 'Chưa sẵn sàng');
    }
  }

  _setProgress(percent, text) {
    const value = clamp(Number.isFinite(percent) ? percent : 0, 0, 100);
    const progress = this._els?.progress;
    if (progress) {
      progress.style.setProperty('--progress', value.toFixed(1).replace(/\.0$/, ''));
      progress.setAttribute('aria-valuenow', String(Math.round(value)));
      if (typeof text === 'string') progress.setAttribute('aria-valuetext', text);
    }
    const fill = this._els?.progressFill;
    if (fill) fill.style.width = `${value.toFixed(1)}%`;
    const label = this._els?.progressText;
    if (label && typeof text === 'string') label.textContent = text;
  }

  /* ---------- Tiến độ xây ---------- */

  _reducedMotion() {
    return Boolean(this.ownerDocument?.documentElement?.dataset?.motion === 'reduce');
  }

  _prefersReducedMotion() {
    if (this._reducedMotion()) return true;
    try {
      const win = this._getWindow();
      return Boolean(win && typeof win.matchMedia === 'function' && win.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch { return false; }
  }

  _stopBuildProgress() {
    this._progressToken += 1;
    if (this._progressFrame) {
      this._cancelFrame(this._progressFrame);
      this._progressFrame = null;
    }
  }

  _startBuildProgress({ initial = false } = {}) {
    this._stopBuildProgress();
    if (!this.engine) {
      this._setProgress(0, 'Chưa thể xây người tuyết');
      return;
    }
    const canvas = this._els?.canvas;
    const prefix = initial ? 'Đang chuẩn bị tuyết' : 'Đang xây từng nét';
    const duration = this._reducedMotion() ? REDUCED_BUILD_DURATION_MS : BUILD_DURATION_MS;
    const token = this._progressToken;
    const started = this._now();
    let sawRebuilding = canvas?.dataset?.rebuilding === '1';
    this._setProgress(0, `${prefix}… 0%`);

    const step = () => {
      if (token !== this._progressToken || !this._mounted) return;
      this._progressFrame = null;
      const rebuilding = canvas?.dataset?.rebuilding === '1';
      if (rebuilding) sawRebuilding = true;
      const elapsed = Math.max(0, this._now() - started);
      let percent = Math.min(100, (elapsed / duration) * 100);
      /* Engine báo đã lắp xong sớm hơn 1600ms thì hoàn tất thanh tiến độ theo nó. */
      if (sawRebuilding && !rebuilding && elapsed > 64) percent = 100;
      if (percent >= 100) {
        this._setProgress(100, 'Đã xây xong 100%');
        return;
      }
      this._setProgress(percent, `${prefix}… ${Math.round(percent)}%`);
      this._progressFrame = this._requestFrame(step);
    };
    this._progressFrame = this._requestFrame(step);
  }

  /* ---------- Engine ---------- */

  _onFrame = () => {
    try {
      const backend = this._currentBackend();
      if (!backend) return;
      const label = backend === 'webgl' ? 'WebGL 3D' : 'Canvas 2D';
      const badge = this._els?.badge;
      if (!badge || badge.dataset.backend !== backend || badge.textContent !== label) {
        this._syncBackend();
      }
    } catch { /* không để lỗi giao diện cắt vòng vẽ */ }
  };

  _bootEngine() {
    const canvas = this._els?.canvas;
    if (!canvas) {
      this._failEngine(new Error('không tìm thấy khung vẽ'));
      return;
    }
    let engine = null;
    try {
      engine = createSnowmanEngine(canvas, { onFrame: this._onFrame });
      if (!engine || typeof engine.setConfig !== 'function') {
        throw new Error('bộ vẽ người tuyết không hợp lệ');
      }
      this.engine = engine;
      engine.setConfig(cloneConfig(this.config), { rebuild: true });
      if (typeof engine.start === 'function') engine.start();
      this._syncBackend();
      this._observeResize();
      const resized = this._safeResize(true);
      this._startBuildProgress({ initial: true });
      if (resized) this._setStatus('Người tuyết đã sẵn sàng. Kéo để xoay hoặc chọn phụ kiện nhé.');
    } catch (error) {
      this.engine = null;
      if (engine && typeof engine.dispose === 'function') {
        try { engine.dispose(); } catch { /* engine chưa kịp khởi tạo */ }
      }
      this._failEngine(error);
    }
  }

  _failEngine(error) {
    this._engineError = error;
    this.dataset.error = '1';
    this._stopBuildProgress();
    this._setBadge('', 'Chưa sẵn sàng');
    this._setProgress(0, 'Chưa thể xây người tuyết');
    this._setStatus(`Không thể khởi động xưởng người tuyết: ${errorText(error)}. Các nút tùy chỉnh vẫn hoạt động nhưng chưa thể vẽ người tuyết.`);
  }

  _observeResize() {
    const win = this._getWindow();
    const ResizeObserverCtor = win && win.ResizeObserver;
    if (typeof ResizeObserverCtor !== 'function') return;
    const target = this._els?.stage || this._els?.canvas;
    if (!target) return;
    try {
      this._resizeObserver = new ResizeObserverCtor(() => this._scheduleResize());
      this._resizeObserver.observe(target);
    } catch {
      this._resizeObserver = null;
    }
  }

  _scheduleResize() {
    if (this._resizeFrame) return;
    this._resizeFrame = this._requestFrame(() => {
      this._resizeFrame = null;
      this._safeResize(true);
    });
  }

  _cancelResizeFrame() {
    if (!this._resizeFrame) return;
    this._cancelFrame(this._resizeFrame);
    this._resizeFrame = null;
  }

  _safeResize(announce = true) {
    if (!this.engine || typeof this.engine.resize !== 'function') return true;
    try {
      this.engine.resize();
      return true;
    } catch (error) {
      if (announce) this._setStatus(`Không thể căn lại khung vẽ: ${errorText(error)}.`);
      return false;
    }
  }

  _engineUnavailable(action) {
    const detail = this._engineError ? ` (${errorText(this._engineError)})` : '';
    return `Không thể ${action}: xưởng chưa khởi động được${detail}. Lựa chọn của bạn vẫn được ghi nhớ.`;
  }

  /* ---------- Thay đổi cấu hình ---------- */

  _selectOption(group, value) {
    const labels = OPTION_LABELS[group];
    if (!labels || !labels.has(value)) return;
    const current = this.config || defaultConfig();
    if (current[group] === value) return;
    const next = cloneConfig({ ...current, [group]: value });
    this._applyConfig(next, {
      source: 'option',
      group,
      value,
      rebuild: group === 'body',
    });
  }

  _toggleExtra(value) {
    if (!EXTRA_LABELS.has(value)) return;
    const current = this.config || defaultConfig();
    const currentExtras = Array.isArray(current.extras) ? current.extras : [];
    const had = currentExtras.includes(value);
    const extras = had
      ? currentExtras.filter(item => item !== value)
      : [...currentExtras, value];
    const next = cloneConfig({ ...current, extras });
    this._applyConfig(next, {
      source: 'extra',
      extra: value,
      added: !had,
      rebuild: false,
    });
  }

  _applyConfig(next, meta) {
    this.config = next;
    this._memoryConfig = cloneConfig(next);
    this._persistConfig();
    this._syncControls();

    if (this.engine && typeof this.engine.setConfig === 'function') {
      try {
        this.engine.setConfig(cloneConfig(next), { rebuild: Boolean(meta.rebuild) });
        this._syncBackend();
      } catch (error) {
        this._stopBuildProgress();
        this._setProgress(0, 'Chưa thể vẽ người tuyết');
        if (!meta.silent) this._setStatus(`Không thể vẽ người tuyết: ${errorText(error)}. Lựa chọn của bạn vẫn được ghi nhớ.`);
        return;
      }
    } else {
      this._stopBuildProgress();
      this._setProgress(0, 'Chưa thể vẽ người tuyết');
      if (!meta.silent) this._setStatus(this._engineUnavailable('vẽ người tuyết'));
      return;
    }

    if (meta.rebuild) this._startBuildProgress({ initial: false });
    if (!meta.silent) this._setStatus(this._configMessage(meta));
    /* Chỉ cuộn tới lựa chọn mới khi cả bộ trang phục đổi (ngẫu nhiên / mặc
     * định); khi bấm một nút trong dải thì nút đó vốn đã nằm trong tầm nhìn. */
    if (this._rails && (meta.source === 'reset' || meta.source === 'random')) {
      this._revealSelectedOptions();
    }
  }

  _configMessage(meta) {
    if (meta.source === 'option') {
      const legend = GROUP_LEGENDS[meta.group] || meta.group;
      const label = OPTION_LABELS[meta.group]?.get(meta.value) || meta.value;
      return `Đã đổi ${String(legend).toLowerCase()} thành ${label}.`;
    }
    if (meta.source === 'extra') {
      const label = lowerFirst(EXTRA_LABELS.get(meta.extra) || meta.extra);
      return meta.added
        ? `Đã thêm ${label} vào người tuyết.`
        : `Đã bỏ ${label} khỏi người tuyết.`;
    }
    if (meta.source === 'reset') return 'Đã đưa người tuyết về mặc định.';
    if (meta.source === 'random') return `Đã đổi dáng ngẫu nhiên: ${summarizeConfig(this.config)}.`;
    return 'Đã cập nhật người tuyết.';
  }

  /* ---------- Hành động ---------- */

  _rewrap() {
    if (!this.engine || typeof this.engine.setConfig !== 'function') {
      this._stopBuildProgress();
      this._setProgress(0, 'Chưa thể xây lại người tuyết');
      this._setStatus('Không thể xây lại người tuyết: xưởng chưa khởi động được.');
      return;
    }
    try {
      this.engine.setConfig(cloneConfig(this.config || defaultConfig()), { rebuild: true });
      this._syncBackend();
      this._startBuildProgress({ initial: false });
      this._setStatus('Đang xây lại từng nét…');
    } catch (error) {
      this._stopBuildProgress();
      this._setProgress(0, 'Chưa thể xây lại người tuyết');
      this._setStatus(`Không thể xây lại người tuyết: ${errorText(error)}.`);
    }
  }

  _randomize() {
    const current = this.config || defaultConfig();
    const currentKey = configKey(current);
    const hats = OPTION_VALUES.hat;
    const scarves = OPTION_VALUES.scarf;
    const extrasPool = EXTRA_VALUES;
    let candidate = null;
    for (let attempt = 0; attempt < 32; attempt += 1) {
      const next = cloneConfig({
        body: randomFrom(OPTION_VALUES.body),
        hat: randomFrom(hats.length ? hats : [DEFAULT_SNOWMAN.hat]),
        scarf: randomFrom(scarves.length ? scarves : [DEFAULT_SNOWMAN.scarf]),
        arms: randomFrom(OPTION_VALUES.arms),
        extras: pickRandomExtras(extrasPool),
      });
      if (configKey(next) !== currentKey) {
        candidate = next;
        break;
      }
    }
    if (!candidate) {
      const bodies = OPTION_VALUES.body;
      const nextBody = bodies[(bodies.indexOf(current.body) + 1) % bodies.length];
      candidate = cloneConfig({ ...current, body: nextBody });
      if (configKey(candidate) === currentKey) {
        const altHat = hats.find(value => value !== current.hat);
        if (altHat) candidate = cloneConfig({ ...current, hat: altHat });
      }
    }
    this._applyConfig(candidate, { source: 'random', rebuild: true });
  }

  _reset() {
    const next = defaultConfig();
    this._applyConfig(next, { source: 'reset', rebuild: true });
  }

  _save = async () => {
    let dataUrl = null;
    let link = null;
    try {
      if (!this.engine || typeof this.engine.snapshot !== 'function') {
        this._setStatus('Không thể lưu ảnh người tuyết: xưởng chưa khởi động được.');
        return;
      }
      const pending = this.engine.snapshot();
      dataUrl = pending && typeof pending.then === 'function' ? await pending : pending;
      if (typeof dataUrl !== 'string' || !/^data:image\//i.test(dataUrl)) {
        throw new Error('ảnh chụp chưa sẵn sàng');
      }
      const doc = this.ownerDocument || document;
      link = doc.createElement('a');
      link.href = dataUrl;
      link.download = SAVE_FILENAME;
      link.hidden = true;
      (doc.body || this).appendChild(link);
      link.click();
      this._setStatus('Đã lưu ảnh người tuyết về máy.');
    } catch (error) {
      this._setStatus(`Không thể lưu ảnh người tuyết: ${errorText(error)}.`);
    } finally {
      if (link) {
        try { link.remove(); } catch { /* đã gỡ */ }
      }
      if (dataUrl) {
        try {
          const win = this._getWindow();
          if (win && win.URL && typeof win.URL.revokeObjectURL === 'function') {
            win.URL.revokeObjectURL(dataUrl);
          }
        } catch { /* data URL không cần thu hồi */ }
      }
    }
  };

  /* ---------- Dải cuộn ngang (mũ / khăn / dáng / tay / phụ kiện) ---------- */

  _bindRails() {
    this._rails = new Map();
    const wraps = Array.from(this.querySelectorAll('.snowman-rail-wrap'));
    for (const wrap of wraps) {
      const rail = wrap.querySelector('.snowman-rail');
      if (!rail) continue;
      let key = rail.dataset.rail || '';
      if (!key && typeof rail.id === 'string' && rail.id.startsWith('snowman-rail-')) {
        key = rail.id.slice('snowman-rail-'.length);
      }
      if (!key) continue;
      rail.dataset.rail = key;
      const prev = wrap.querySelector('.snowman-rail-arrow--prev');
      const next = wrap.querySelector('.snowman-rail-arrow--next');
      this._rails.set(key, { wrap, rail, prev, next });
      this._listen(rail, 'scroll', this._onRailScroll, { passive: true });
      this._listen(rail, 'wheel', this._onRailWheel, { passive: false });
      this._listen(rail, 'keydown', this._onRailKeyDown);
      this._listen(rail, 'pointerdown', this._onRailPointerDown);
      this._listen(rail, 'pointermove', this._onRailPointerMove);
      this._listen(rail, 'pointerup', this._onRailPointerEnd);
      this._listen(rail, 'pointercancel', this._onRailPointerEnd);
      this._listen(rail, 'lostpointercapture', this._onRailPointerEnd);
      this._listen(rail, 'click', this._onRailClickCapture, true);
    }
    const controls = this.querySelector('.snowman-controls');
    const win = this._getWindow();
    const ResizeObserverCtor = win && win.ResizeObserver;
    if (controls && typeof ResizeObserverCtor === 'function') {
      try {
        this._railObserver = new ResizeObserverCtor(() => this._scheduleRailUpdate());
        this._railObserver.observe(controls);
        for (const entry of this._rails.values()) this._railObserver.observe(entry.rail);
      } catch { this._railObserver = null; }
    }
    this._revealSelectedOptions();
    this._scheduleRailUpdate();
  }

  _scheduleRailUpdate() {
    if (this._railFrame) return;
    this._railFrame = this._requestFrame(() => {
      this._railFrame = null;
      this._updateRailArrows();
    });
  }

  _onWindowResize = () => {
    this._scheduleRailUpdate();
  };

  _onRailScroll = event => {
    const rail = event && event.currentTarget;
    if (rail) this._updateRailArrowsFor(rail);
  };

  _updateRailArrows() {
    if (!this._rails) return;
    for (const entry of this._rails.values()) this._updateEntryArrows(entry);
  }

  _updateRailArrowsFor(rail) {
    if (!this._rails || !rail) return;
    const entry = this._rails.get(rail.dataset.rail);
    if (entry) this._updateEntryArrows(entry);
  }

  _updateEntryArrows(entry) {
    if (!entry || !entry.rail) return;
    const rail = entry.rail;
    const max = Math.max(0, rail.scrollWidth - rail.clientWidth);
    const pos = clamp(rail.scrollLeft, 0, max);
    if (entry.prev) entry.prev.disabled = max <= 1 || pos <= 1;
    if (entry.next) entry.next.disabled = max <= 1 || pos >= max - 1;
    if (rail.style && typeof rail.style.setProperty === 'function') {
      rail.style.setProperty('--snowman-fade-start', max <= 1 || pos <= 1 ? '0px' : '18px');
      rail.style.setProperty('--snowman-fade-end', max <= 1 || pos >= max - 1 ? '0px' : '18px');
    }
  }

  _scrollRail(key, dir) {
    const entry = this._rails && this._rails.get(key);
    if (!entry || !dir) return;
    const rail = entry.rail;
    const max = Math.max(0, rail.scrollWidth - rail.clientWidth);
    if (max <= 1) return;
    const step = Math.max(120, Math.round(rail.clientWidth * RAIL_ARROW_FRACTION));
    const delta = step * (dir < 0 ? -1 : 1);
    const target = clamp(rail.scrollLeft + delta, 0, max);
    try {
      if (typeof rail.scrollTo === 'function') {
        rail.scrollTo({ left: target, behavior: this._prefersReducedMotion() ? 'auto' : 'smooth' });
      } else {
        rail.scrollLeft = target;
      }
    } catch {
      rail.scrollLeft = target;
    }
    this._scheduleRailUpdate();
  }

  _ensureOptionVisible(rail, option) {
    if (!rail || !option || typeof option.getBoundingClientRect !== 'function') return;
    const box = option.getBoundingClientRect();
    const view = rail.getBoundingClientRect();
    if (!view.width || !box.width) return;
    const pad = 6;
    if (box.left >= view.left + pad && box.right <= view.right - pad) return;
    /* Căn giữa nút đang chọn trong dải. Vị trí này nằm sát điểm snap của chính
     * nút đó nên dù trình duyệt có bật scroll-snap thì nút vẫn trọn trong tầm nhìn. */
    const max = Math.max(0, rail.scrollWidth - rail.clientWidth);
    const offset = box.left - view.left;
    const target = rail.scrollLeft + offset - Math.max(pad, (view.width - box.width) / 2);
    const next = clamp(target, 0, max);
    if (Math.abs(next - rail.scrollLeft) > 0.5) rail.scrollLeft = next;
  }

  _revealSelectedOptions() {
    if (!this._rails) return;
    for (const entry of this._rails.values()) {
      const active = entry.rail.querySelector('[aria-pressed="true"]');
      if (active) this._ensureOptionVisible(entry.rail, active);
    }
    this._updateRailArrows();
  }

  _onRailWheel = event => {
    const rail = event && event.currentTarget;
    if (!rail) return;
    if (event.ctrlKey) return;
    const max = rail.scrollWidth - rail.clientWidth;
    if (max <= 1) return;
    /* Chỉ chuyển bánh xe dọc thành cuộn ngang; cuộn ngang thuần để trình duyệt lo. */
    if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? rail.clientWidth : 1;
    const delta = event.deltaY * unit;
    if (!delta) return;
    const before = clamp(rail.scrollLeft, 0, max);
    const atStart = before <= 0.5 && delta < 0;
    const atEnd = before >= max - 0.5 && delta > 0;
    if (atStart || atEnd) return;
    rail.scrollLeft = clamp(before + delta, 0, max);
    if (event.cancelable) event.preventDefault();
  };

  _onRailKeyDown = event => {
    if (!event || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
    const key = event.key;
    if (key !== 'ArrowLeft' && key !== 'ArrowRight') return;
    const rail = event.currentTarget;
    if (!rail) return;
    const target = event.target && typeof event.target.closest === 'function'
      ? event.target.closest('button.snowman-option')
      : null;
    if (!target || !rail.contains(target)) return;
    const buttons = Array.from(rail.querySelectorAll('button.snowman-option'));
    const index = buttons.indexOf(target);
    if (index < 0) return;
    const nextIndex = clamp(index + (key === 'ArrowRight' ? 1 : -1), 0, buttons.length - 1);
    if (event.cancelable) event.preventDefault();
    if (nextIndex === index) {
      this._ensureOptionVisible(rail, target);
      return;
    }
    const next = buttons[nextIndex];
    try { next.focus({ preventScroll: true }); } catch { try { next.focus(); } catch { /* bỏ qua */ } }
    this._ensureOptionVisible(rail, next);
    this._updateRailArrowsFor(rail);
  };

  _onRailPointerDown = event => {
    const rail = event && event.currentTarget;
    if (!rail) return;
    if (event.isPrimary === false) return;
    if (event.pointerType === 'mouse' && typeof event.button === 'number' && event.button !== 0) return;
    if (rail.scrollWidth <= rail.clientWidth + 1) return;
    this._railDrag = {
      rail,
      pointerId: event.pointerId,
      startX: event.clientX,
      lastX: event.clientX,
      moved: false,
    };
  };

  _onRailPointerMove = event => {
    const drag = this._railDrag;
    if (!drag || !event || event.pointerId !== drag.pointerId) return;
    const dx = event.clientX - drag.startX;
    if (!drag.moved) {
      if (Math.abs(dx) < RAIL_DRAG_THRESHOLD) return;
      drag.moved = true;
      drag.lastX = event.clientX;
      drag.rail.classList.add('is-dragging');
      try {
        if (typeof drag.rail.setPointerCapture === 'function') drag.rail.setPointerCapture(event.pointerId);
      } catch { /* pointerId tổng hợp không thể bắt con trỏ */ }
      try {
        const win = this._getWindow();
        const selection = win && typeof win.getSelection === 'function' ? win.getSelection() : null;
        if (selection && typeof selection.removeAllRanges === 'function') selection.removeAllRanges();
      } catch { /* bỏ qua */ }
    }
    const step = event.clientX - drag.lastX;
    drag.lastX = event.clientX;
    drag.rail.scrollLeft -= step;
    if (event.cancelable) event.preventDefault();
  };

  _onRailPointerEnd = event => {
    const drag = this._railDrag;
    if (!drag) return;
    if (event && event.pointerId !== undefined && event.pointerId !== drag.pointerId) return;
    this._railDrag = null;
    drag.rail.classList.remove('is-dragging');
    try {
      if (typeof drag.rail.releasePointerCapture === 'function'
        && (typeof drag.rail.hasPointerCapture !== 'function' || drag.rail.hasPointerCapture(drag.pointerId))) {
        drag.rail.releasePointerCapture(drag.pointerId);
      }
    } catch { /* con trỏ đã được nhả */ }
    if (drag.moved) {
      const rail = drag.rail;
      this._railSuppress = rail;
      const win = this._getWindow();
      const timer = win && typeof win.setTimeout === 'function' ? win.setTimeout.bind(win) : setTimeout;
      if (this._railSuppressTimer) {
        try {
          if (win && typeof win.clearTimeout === 'function') win.clearTimeout(this._railSuppressTimer);
          else clearTimeout(this._railSuppressTimer);
        } catch { /* bỏ qua */ }
      }
      this._railSuppressTimer = timer(() => {
        this._railSuppressTimer = null;
        if (this._railSuppress === rail) this._railSuppress = null;
      }, 0);
    }
    this._updateRailArrowsFor(drag.rail);
  };

  _onRailClickCapture = event => {
    const rail = event && event.currentTarget;
    if (!rail || this._railSuppress !== rail) return;
    this._railSuppress = null;
    if (event.cancelable) event.preventDefault();
    if (typeof event.stopPropagation === 'function') event.stopPropagation();
  };

  /* ---------- Góc nhìn ---------- */

  _readView() {
    let view;
    try { view = this.engine?.getView?.(); } catch { view = null; }
    let yaw;
    let pitch;
    if (Array.isArray(view) && view.length >= 2) {
      yaw = Number(view[0]);
      pitch = Number(view[1]);
    } else if (view && typeof view === 'object') {
      yaw = Number(view.yaw);
      pitch = Number(view.pitch);
    }
    if (Number.isFinite(yaw) && Number.isFinite(pitch)) {
      this._lastView = { yaw, pitch };
      return { yaw, pitch };
    }
    return { ...this._lastView };
  }

  _applyView(yaw, pitch) {
    if (!this.engine || typeof this.engine.setView !== 'function') return false;
    const safeYaw = Number.isFinite(yaw) ? yaw : 0;
    const safePitch = clamp(Number.isFinite(pitch) ? pitch : 0, PITCH_MIN, PITCH_MAX);
    try {
      this.engine.setView(safeYaw, safePitch);
      this._lastView = { yaw: safeYaw, pitch: safePitch };
      return true;
    } catch (error) {
      this._setStatus(`Không thể xoay người tuyết: ${errorText(error)}.`);
      return false;
    }
  }

  _onPointerDown = event => {
    const canvas = this._els?.canvas;
    if (!canvas || !this.engine) return;
    if (event.isPrimary === false) return;
    if (event.pointerType === 'mouse' && typeof event.button === 'number' && event.button !== 0) return;
    const view = this._readView();
    this._drag = {
      pointerId: event.pointerId,
      lastX: event.clientX,
      lastY: event.clientY,
      yaw: view.yaw,
      pitch: view.pitch,
    };
    try {
      if (typeof canvas.setPointerCapture === 'function') canvas.setPointerCapture(event.pointerId);
    } catch { /* pointerId tổng hợp không thể bắt con trỏ */ }
    canvas.classList.add('snowman-canvas--dragging');
  };

  _onPointerMove = event => {
    const drag = this._drag;
    if (!drag || event.pointerId !== drag.pointerId) return;
    if (!this.engine) {
      this._endDrag();
      return;
    }
    const dx = event.clientX - drag.lastX;
    const dy = event.clientY - drag.lastY;
    if (!dx && !dy) return;
    drag.lastX = event.clientX;
    drag.lastY = event.clientY;
    drag.yaw += dx * POINTER_YAW_PER_PX;
    drag.pitch = clamp(drag.pitch - dy * POINTER_PITCH_PER_PX, PITCH_MIN, PITCH_MAX);
    if (!this._applyView(drag.yaw, drag.pitch)) {
      this._endDrag();
      return;
    }
    if (event.cancelable) event.preventDefault();
  };

  _onPointerEnd = event => {
    if (this._railDrag) this._onRailPointerEnd(event);
    const drag = this._drag;
    if (!drag) return;
    if (event && event.pointerId !== undefined && event.pointerId !== drag.pointerId) return;
    this._endDrag();
  };

  _onWindowBlur = () => {
    if (this._drag) this._endDrag();
  };

  _endDrag() {
    const drag = this._drag;
    this._drag = null;
    const canvas = this._els?.canvas;
    if (!canvas) return;
    canvas.classList.remove('snowman-canvas--dragging');
    if (drag && typeof canvas.releasePointerCapture === 'function') {
      try {
        if (typeof canvas.hasPointerCapture !== 'function' || canvas.hasPointerCapture(drag.pointerId)) {
          canvas.releasePointerCapture(drag.pointerId);
        }
      } catch { /* con trỏ đã được nhả */ }
    }
  }

  _onDoubleClick = () => {
    this._resetView();
  };

  _resetView() {
    if (!this.engine) return;
    if (this._applyView(0, 0)) this._setStatus('Đã trả góc nhìn về mặc định.');
  }

  _onKeyDown = event => {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
    let yawDelta = 0;
    let pitchDelta = 0;
    switch (event.key) {
      case 'ArrowLeft': yawDelta = -KEY_YAW_STEP; break;
      case 'ArrowRight': yawDelta = KEY_YAW_STEP; break;
      case 'ArrowUp': pitchDelta = KEY_PITCH_STEP; break;
      case 'ArrowDown': pitchDelta = -KEY_PITCH_STEP; break;
      default: return;
    }
    if (!this.engine || typeof this.engine.setView !== 'function') return;
    if (event.cancelable) event.preventDefault();
    const view = this._readView();
    this._applyView(view.yaw + yawDelta, clamp(view.pitch + pitchDelta, PITCH_MIN, PITCH_MAX));
  };

  /* ---------- Sự kiện ---------- */

  _listen(target, type, handler, options) {
    if (!target || typeof target.addEventListener !== 'function') return;
    target.addEventListener(type, handler, options);
    this._listeners.push({ target, type, handler, options });
  }

  _bindListeners() {
    this._listen(this, 'click', this._onClick);
    const canvas = this._els?.canvas;
    if (canvas) {
      this._listen(canvas, 'pointerdown', this._onPointerDown);
      this._listen(canvas, 'pointermove', this._onPointerMove);
      this._listen(canvas, 'pointerup', this._onPointerEnd);
      this._listen(canvas, 'pointercancel', this._onPointerEnd);
      this._listen(canvas, 'lostpointercapture', this._onPointerEnd);
      this._listen(canvas, 'dblclick', this._onDoubleClick);
      this._listen(canvas, 'keydown', this._onKeyDown);
    }
    const win = this._getWindow();
    if (win) {
      this._listen(win, 'pointerup', this._onPointerEnd);
      this._listen(win, 'pointercancel', this._onPointerEnd);
      this._listen(win, 'blur', this._onWindowBlur);
      this._listen(win, 'noel:progress', this._onProgressEvent);
      this._listen(win, 'storage', this._onStorageEvent);
      this._listen(win, 'focus', this._onWindowFocus);
      this._listen(win, 'resize', this._onWindowResize);
    }
    const doc = this.ownerDocument;
    if (doc) this._listen(doc, 'visibilitychange', this._onVisibilityChange);
    this._bindRails();
    const dialog = this._els?.cardDialog;
    if (dialog) {
      this._listen(dialog, 'input', this._onCardField);
      this._listen(dialog, 'change', this._onCardField);
      this._listen(dialog, 'click', this._onDialogClick);
      this._listen(dialog, 'cancel', this._onDialogCancel);
      this._listen(dialog, 'keydown', this._onDialogKeyDown);
      this._listen(dialog, 'close', this._onDialogClose);
    }
  }

  _onClick = event => {
    const target = event.target;
    const button = target && typeof target.closest === 'function' ? target.closest('button') : null;
    if (!button || !this.contains(button) || button.disabled) return;
    if (button.dataset.rail && button.dataset.railDir) {
      this._scrollRail(button.dataset.rail, Number(button.dataset.railDir) || 0);
      return;
    }
    if (button.dataset.option) {
      this._selectOption(button.dataset.option, button.dataset.value || '');
      return;
    }
    if (button.dataset.extra) {
      this._toggleExtra(button.dataset.extra);
      return;
    }
    switch (button.id) {
      case 'snowman-rewrap': this._rewrap(); break;
      case 'snowman-random': this._randomize(); break;
      case 'snowman-reset': this._reset(); break;
      case 'snowman-save': void this._save(); break;
      case 'snowman-card': void this._openCard(); break;
      default: break;
    }
  };
}

if (!customElements.get(TAG_NAME)) {
  customElements.define(TAG_NAME, SnowmanStudio);
}

export { SnowmanStudio };
