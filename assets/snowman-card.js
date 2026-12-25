/* Noël — Card kỉ niệm người tuyết (Canvas2D, 1080 × 1350).
 *
 * Thiết kế: một tấm ảnh thẻ (polaroid) giấy ngà hơi nghiêng, dán băng keo washi,
 * đặt trên mặt bàn giấy ô ly màu mận chín. Trên ảnh là:
 *   - tiêu đề in hoa đậm + dòng phụ nhỏ (tóm tắt dáng / mũ / khăn / phụ kiện);
 *   - khung ảnh lớn: ảnh chụp người tuyết thật (options.snowman) hoặc tranh
 *     vector vẽ ngay bằng Canvas2D theo options.config;
 *   - con dấu điểm rosette (điểm 0–100, hạng S/A/B/C/D, số sao) đóng lên góc ảnh;
 *   - lời nhắn, bảng điểm chi tiết 4 hạng mục, huy hiệu tròn, dải sóng âm và
 *     số seri phiên bản.
 *
 * Toàn bộ hình ảnh đều vẽ nội tuyến, không tải mạng, không đọc DOM lúc import.
 * Mọi yếu tố ngẫu nhiên đều dùng RNG có hạt giống cố định → cùng đầu vào luôn
 * cho cùng một data URL. Canvas luôn được phủ kín (opaque) 1080 × 1350.
 */

export const CARD_GRID = Object.freeze({ width: 1080, height: 1350 });

const CARD_W = CARD_GRID.width;
const CARD_H = CARD_GRID.height;
const TAU = Math.PI * 2;
const SANS = '"Be Vietnam Pro", system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
const TITLE_MAX = 40;
const NOTE_MAX = 90;

export const DEFAULT_CARD_PREFS = Object.freeze({
  title: 'Người tuyết của tôi',
  note: 'Mùa Noel ấm áp bên nhau',
  theme: 'aurora',
});

/* ------------------------------------------------------------------ themes -- */
/* Mỗi tông màu gồm: mặt bàn (desk), giấy polaroid (paper), mực in (ink), dải sóng
 * (wave), giấy bạc của con dấu (foil) và bảng màu cảnh tuyết trong ảnh (photo). */

const THEMES = Object.freeze({
  aurora: Object.freeze({
    id: 'aurora', label: 'Cực quang', accent: '#ffd7c2', background: '#1b0b2e',
    kicker: 'Cực quang mận chín',
    desk: ['#180a2b', '#2c1049', '#471a63'],
    grid: 'rgba(255,214,236,0.075)', gridMajor: 'rgba(255,214,236,0.15)',
    glowA: 'rgba(255,150,196,0.46)', glowB: 'rgba(112,226,209,0.34)', glowC: 'rgba(158,116,255,0.40)',
    art: 'aurora', artA: '#ffb3d2', artB: '#7fe8d6', artC: '#c9a6ff',
    paper: ['#fffdfa', '#f8f1ef', '#ebe0e6'], paperEdge: 'rgba(122,84,120,0.28)', paperInk: 'rgba(42,23,52,1)',
    ink: '#2a1734', inkSoft: '#6d5678', inkFaint: 'rgba(42,23,52,0.14)',
    accentInk: '#a85272', accent2Ink: '#1f8d84',
    tape: ['rgba(246,178,204,0.86)', 'rgba(124,224,206,0.78)'], tapeInk: 'rgba(255,255,255,0.62)',
    sealFill: ['#4b2359', '#260f33'], foil: ['#fff2da', '#f0bd9a', '#b96d8b'], sealInk: '#fff1e4',
    photo: ['#0b1b3a', '#20285f', '#4b2a6b'], photoGlowA: '#7fe8d6', photoGlowB: '#ffb0cf',
    hills: ['#cfd9ff', '#eef2ff', '#ffffff'], pine: '#111a3d',
    wave: ['#c65f86', '#f0a986', '#5fd3c4'], star: '#fff3dc',
    pillBg: 'rgba(42,23,52,0.055)', pillLine: 'rgba(42,23,52,0.16)',
  }),
  cozy: Object.freeze({
    id: 'cozy', label: 'Ấm cúng', accent: '#ffd08a', background: '#360d18',
    kicker: 'Rượu vang & kem',
    desk: ['#2a0912', '#4e131f', '#74252a'],
    grid: 'rgba(255,226,190,0.07)', gridMajor: 'rgba(255,226,190,0.14)',
    glowA: 'rgba(255,178,98,0.46)', glowB: 'rgba(255,112,88,0.30)', glowC: 'rgba(255,224,170,0.26)',
    art: 'cozy', artA: '#ffcf8a', artB: '#ff9d7a', artC: '#ffe9c9',
    paper: ['#fffaf0', '#f9edd9', '#eeddc2'], paperEdge: 'rgba(120,78,44,0.28)', paperInk: 'rgba(58,22,30,1)',
    ink: '#3a1620', inkSoft: '#7d5a53', inkFaint: 'rgba(58,22,30,0.14)',
    accentInk: '#b0502a', accent2Ink: '#9a6a1f',
    tape: ['rgba(206,92,76,0.82)', 'rgba(255,214,150,0.86)'], tapeInk: 'rgba(255,246,228,0.62)',
    sealFill: ['#71232b', '#3a0f18'], foil: ['#fff4d6', '#f3c577', '#b3772d'], sealInk: '#fff6e6',
    photo: ['#3a1220', '#7c2c2b', '#cb6a3d'], photoGlowA: '#ffd28a', photoGlowB: '#ff9b74',
    hills: ['#ffd9c2', '#ffe9d8', '#fff8ee'], pine: '#3a1420',
    wave: ['#c4522f', '#f0aa4e', '#ffd98f'], star: '#fff1d6',
    pillBg: 'rgba(58,22,30,0.055)', pillLine: 'rgba(58,22,30,0.16)',
  }),
  midnight: Object.freeze({
    id: 'midnight', label: 'Đêm sao', accent: '#ffe1a1', background: '#040c1d',
    kicker: 'Đêm sao & vàng',
    desk: ['#040b1c', '#0a1836', '#15284f'],
    grid: 'rgba(190,214,255,0.065)', gridMajor: 'rgba(190,214,255,0.13)',
    glowA: 'rgba(120,164,255,0.36)', glowB: 'rgba(255,220,156,0.30)', glowC: 'rgba(160,200,255,0.22)',
    art: 'midnight', artA: '#ffe1a1', artB: '#9fc0ff', artC: '#e8f0ff',
    paper: ['#fbfbf7', '#eef0f3', '#dfe3ec'], paperEdge: 'rgba(60,74,110,0.28)', paperInk: 'rgba(17,27,58,1)',
    ink: '#111b3a', inkSoft: '#566181', inkFaint: 'rgba(17,27,58,0.14)',
    accentInk: '#9b7526', accent2Ink: '#3558a8',
    tape: ['rgba(46,72,138,0.84)', 'rgba(240,200,116,0.86)'], tapeInk: 'rgba(255,240,205,0.62)',
    sealFill: ['#22335f', '#0b1531'], foil: ['#fff5d4', '#f2c96e', '#a97b28'], sealInk: '#fff6de',
    photo: ['#050d22', '#0d2048', '#1d3c73'], photoGlowA: '#ffe1a1', photoGlowB: '#8fb6ff',
    hills: ['#b9ccf5', '#dbe6ff', '#ffffff'], pine: '#06102a',
    wave: ['#e0b25a', '#f5d68f', '#7fa8ee'], star: '#fff6dc',
    pillBg: 'rgba(17,27,58,0.055)', pillLine: 'rgba(17,27,58,0.16)',
  }),
});

export const CARD_THEMES = Object.freeze(
  Object.values(THEMES).map(({ id, label, accent, background }) => Object.freeze({ id, label, accent, background })),
);

const THEME_IDS = Object.freeze(Object.keys(THEMES));
const CONTROL_RE = /[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff]/g;

function cleanText(value, max, fallback) {
  if (typeof value !== 'string') return fallback;
  const clean = value.replace(CONTROL_RE, ' ').replace(/\s+/g, ' ').trim();
  if (!clean) return fallback;
  const chars = Array.from(clean);
  return chars.length > max ? chars.slice(0, max).join('').trim() : clean;
}

function themeId(value) {
  const id = typeof value === 'string' ? value.trim().toLowerCase() : '';
  return THEME_IDS.includes(id) ? id : DEFAULT_CARD_PREFS.theme;
}

export function normalizeCardPrefs(input) {
  const source = input && typeof input === 'object' ? input : {};
  return {
    title: cleanText(source.title, TITLE_MAX, DEFAULT_CARD_PREFS.title),
    note: cleanText(source.note, NOTE_MAX, DEFAULT_CARD_PREFS.note),
    theme: themeId(source.theme),
  };
}

/* ------------------------------------------------------------ snowman look -- */
/* Danh mục trùng với xưởng người tuyết (assets/snowman.js) để card đọc được cả
 * config đã chuẩn hoá lẫn config thô từ localStorage. */

const LOOK_BODY = Object.freeze({
  classic: 'Cổ điển', plump: 'Tròn đầy', tall: 'Cao ráo', petite: 'Nhỏ nhắn',
  pear: 'Quả lê', slim: 'Mảnh mai', chubby: 'Ú nu', giant: 'Khổng lồ',
});
const LOOK_HAT = Object.freeze({
  top: 'Mũ chóp', beanie: 'Mũ len', bucket: 'Mũ xô', crown: 'Vương miện',
  earmuffs: 'Chụp tai', santa: 'Mũ ông già Noel',
  reindeer: 'Sừng tuần lộc', nightcap: 'Mũ ngủ đêm', halo: 'Vòng hào quang', trapper: 'Mũ tai bèo lông',
});
const LOOK_SCARF = Object.freeze({
  crimson: 'Đỏ thắm', emerald: 'Xanh lục bảo', gold: 'Vàng ấm',
  violet: 'Tím mơ', ice: 'Xanh băng', rainbow: 'Cầu vồng',
  plaid: 'Kẻ caro', 'snow-dots': 'Chấm tuyết', 'candy-stripe': 'Sọc kẹo bạc hà', aurora: 'Cực quang',
});
const LOOK_ARMS = Object.freeze({
  twig: 'Cành cây', curved: 'Cành cong', mittens: 'Găng tay',
});
const LOOK_EXTRAS = Object.freeze({
  bird: 'Chim én', lantern: 'Đèn lồng', broom: 'Chổi quét tuyết', cocoa: 'Cốc ca cao',
  holly: 'Nhánh nhựa ruồi', 'gift-sack': 'Túi quà', 'candy-cane': 'Kẹo gậy',
  'star-friend': 'Sao ước', wings: 'Cánh cực quang', penguin: 'Chim cánh cụt',
  sled: 'Xe trượt tuyết', crystal: 'Bông tuyết pha lê',
  camera: 'Máy ảnh', book: 'Cuốn sách', mistletoe: 'Cành tầm gửi', 'snow-globe': 'Quả cầu tuyết',
  ribbon: 'Nơ lụa', candle: 'Nến thơm', bell: 'Chuông vàng', umbrella: 'Ô che tuyết',
  skates: 'Giày trượt băng', 'aurora-fox': 'Cáo cực quang', letter: 'Lá thư', 'gift-tower': 'Tháp quà',
  gingerbread: 'Bánh gừng', 'mini-deer': 'Tuần lộc con', 'snow-buddy': 'Bạn tuyết mini', 'music-box': 'Hộp nhạc',
  'paper-lantern': 'Đèn lồng giấy', owl: 'Cú mèo', 'shooting-star': 'Sao băng', mittens: 'Găng tay len',
  stocking: 'Bít tất Giáng sinh', cupcake: 'Bánh kem tuyết', 'toy-drum': 'Trống đồ chơi', nutcracker: 'Lính hạt dẻ',
  'ginger-house': 'Nhà bánh gừng', peppermint: 'Kẹo bạc hà', 'tiny-train': 'Tàu hỏa nhỏ', 'star-wand': 'Đũa sao',
});

const BODY_VALUES = Object.freeze(Object.keys(LOOK_BODY));
const HAT_VALUES = Object.freeze(Object.keys(LOOK_HAT));
const SCARF_VALUES = Object.freeze(Object.keys(LOOK_SCARF));
const ARMS_VALUES = Object.freeze(Object.keys(LOOK_ARMS));
const EXTRA_VALUES = Object.freeze(Object.keys(LOOK_EXTRAS));

/* Trang phục "đặc sản" phải mở khoá qua tiến trình chơi (xem snowman-unlocks.js). */
const RARE_EXTRAS = Object.freeze(new Set([
  'gift-sack', 'candy-cane', 'star-friend', 'wings', 'penguin', 'sled', 'crystal',
  'ribbon', 'candle', 'bell', 'umbrella', 'skates', 'aurora-fox', 'letter', 'gift-tower',
]));

const DEFAULT_LOOK = Object.freeze({ body: 'classic', hat: 'top', scarf: 'crimson', arms: 'twig', extras: Object.freeze(['holly']) });

function pickFrom(value, list, fallback) {
  return typeof value === 'string' && list.includes(value) ? value : fallback;
}

function normalizeSnowmanConfig(input) {
  const source = input && typeof input === 'object' ? input : {};
  /* Không truyền extras (hoặc null) = người tuyết mặc định có nhánh nhựa ruồi;
   * truyền mảng rỗng [] = cố ý bỏ hết phụ kiện. */
  const extras = [];
  if (Array.isArray(source.extras)) {
    for (const value of source.extras) {
      if (typeof value === 'string' && EXTRA_VALUES.includes(value) && !extras.includes(value)) extras.push(value);
    }
  } else if (source.extras === undefined || source.extras === null) {
    extras.push(...DEFAULT_LOOK.extras);
  }
  return {
    body: pickFrom(source.body, BODY_VALUES, DEFAULT_LOOK.body),
    hat: pickFrom(source.hat, HAT_VALUES, DEFAULT_LOOK.hat),
    scarf: pickFrom(source.scarf, SCARF_VALUES, DEFAULT_LOOK.scarf),
    arms: pickFrom(source.arms, ARMS_VALUES, DEFAULT_LOOK.arms),
    extras,
  };
}

function lowerFirst(text) {
  const value = String(text ?? '');
  return value ? value.charAt(0).toLocaleLowerCase('vi') + value.slice(1) : '';
}

/** Tóm tắt dáng / mũ / khăn / tay / phụ kiện bằng tiếng Việt (một dòng ngắn). */
export function describeSnowmanLook(input) {
  const look = normalizeSnowmanConfig(input);
  const extras = look.extras.map(id => lowerFirst(LOOK_EXTRAS[id] || id));
  let extraPart = '';
  if (extras.length === 1) extraPart = ` · ${extras[0]}`;
  else if (extras.length === 2) extraPart = ` · ${extras[0]} và ${extras[1]}`;
  else if (extras.length > 2) extraPart = ` · ${extras[0]}, ${extras[1]} và ${extras.length - 2} món khác`;
  return `${LOOK_BODY[look.body]} · ${LOOK_HAT[look.hat]} · Khăn ${lowerFirst(LOOK_SCARF[look.scarf])} · Tay ${lowerFirst(LOOK_ARMS[look.arms])}${extraPart}`;
}

/* ------------------------------------------------------------------ scoring -- */
/*
 * CÔNG THỨC CHẤM ĐIỂM (tổng 100, làm tròn từng hạng mục, cộng dồn):
 *
 * 1. Phối đồ — tối đa 42
 *    · Dáng:   8 điểm nền + 1 nếu không phải "classic"            (8–9)
 *    · Mũ:     8 điểm nền + 1 nếu không phải "top"                (8–9)
 *    · Khăn:   8 điểm nền + 1 nếu không phải "crimson"            (8–9)
 *    · Tay:    6 điểm nền + 1 nếu không phải "twig"               (6–7)
 *    · Phụ kiện: 2 điểm cho mỗi món hợp lệ (không trùng), tối đa 8
 *    → Người tuyết mặc định (classic/top/crimson/twig + holly) = 32/42.
 *
 * 2. Bộ sưu tập — tối đa 20
 *    · 7 điểm nền (bạn đã bắt đầu sưu tầm) + round(13 × tỉ lệ mở khoá).
 *    · Tỉ lệ lấy từ `progress` nếu có: đếm 17 mốc mở khoá
 *      gifts ≥ 2/3/4/5/6, stars ≥ 3/6, wishes ≥ 2/4/6,
 *      snowball ≥ 40/80/120/220, cards ≥ 1/2/3;
 *      hoặc từ unlockedCount / unlockedTotal. Có cả hai thì lấy tỉ lệ cao hơn.
 *    → 0/17 = 7; 8/17 = 13; 16/17 = 19; 17/17 = 20.
 *
 * 3. Kỉ niệm — tối đa 20
 *    · Chân dung: 8 nếu có ảnh chụp thật (snapshot), 6 nếu tranh minh hoạ.
 *    · Tấm card này: 6 (luôn có, vì card đang được tạo).
 *    · Dấu mốc hành trình: +2 nếu cards ≥ 1, +2 nếu snowball ≥ 40,
 *      +2 nếu wishes ≥ 2 (tối đa 6).
 *    → Mặc định (chưa có ảnh, chưa chơi) = 12; đủ hết + ảnh thật = 20.
 *
 * 4. Phong cách — tối đa 18
 *    · Tông màu card hợp lệ: 6.
 *    · Điểm nhấn hiếm: +1 cho mỗi món trong {mũ santa, khăn rainbow,
 *      gift-sack, candy-cane, star-friend, wings, penguin, sled, crystal,
 *      ribbon, candle, bell, umbrella, skates, aurora-fox, letter, gift-tower}
 *      đang mang, tối đa 6.
 *    · Dấu ấn cá nhân: +2 có tiêu đề, +2 có lời nhắn, +1 tiêu đề khác mặc định,
 *      +1 lời nhắn khác mặc định (tối đa 6).
 *    → Mặc định = 10; trang bị đủ + tự viết lời nhắn = 18.
 *
 * TỔNG MẶC ĐỊNH = 32 + 7 + 12 + 10 = 61 (hạng C — "Dễ thương", 2 sao).
 * TỐI ĐA = 42 + 20 + 20 + 18 = 100 (hạng S — "Tuyệt tác", 5 sao).
 * Người tuyết đầy đủ + 16/17 mốc (chưa lưu card) + ảnh thật, chữ mặc định
 * = 95 (S); tự viết tiêu đề & lời nhắn = 97 (S); đủ 17/17 = 98–100 (S).
 *
 * Xếp hạng: S ≥ 95 · A ≥ 86 · B ≥ 74 · C ≥ 58 · D < 58 · sao = 5/4/3/2/1.
 */

export const SCORE_RANKS = Object.freeze([
  Object.freeze({ rank: 'S', min: 95, label: 'Tuyệt tác', stars: 5 }),
  Object.freeze({ rank: 'A', min: 86, label: 'Xuất sắc', stars: 4 }),
  Object.freeze({ rank: 'B', min: 74, label: 'Nổi bật', stars: 3 }),
  Object.freeze({ rank: 'C', min: 58, label: 'Dễ thương', stars: 2 }),
  Object.freeze({ rank: 'D', min: 0, label: 'Khởi đầu', stars: 1 }),
]);

const PROGRESS_KEYS = Object.freeze(['gifts', 'stars', 'wishes', 'snowball', 'cards']);

/* 17 mốc mở khoá tương ứng UNLOCKABLES trong snowman-unlocks.js:
 * gifts 2/3/4/5/6 (gift-sack, ribbon, candy-cane, candle, santa),
 * stars 3/6 (star-friend, wings), wishes 2/4/6 (rainbow, bell, umbrella),
 * snowball 40/80/120/220 (penguin, sled, skates, aurora-fox),
 * cards 1/2/3 (crystal, letter, gift-tower). */
const UNLOCK_RULES = Object.freeze([
  ['gifts', 2], ['gifts', 3], ['gifts', 4], ['gifts', 5], ['gifts', 6],
  ['stars', 3], ['stars', 6],
  ['wishes', 2], ['wishes', 4], ['wishes', 6],
  ['snowball', 40], ['snowball', 80], ['snowball', 120], ['snowball', 220],
  ['cards', 1], ['cards', 2], ['cards', 3],
]);

const OUTFIT_MAX = 42;
const COLLECTION_MAX = 20;
const KEEPSAKE_MAX = 20;
const STYLE_MAX = 18;

function clampInt(value, min, max, fallback = 0) {
  const n = typeof value === 'number' || typeof value === 'string' ? Number(value) : NaN;
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.round(n)));
}

function readProgress(input) {
  const src = input && typeof input === 'object' ? input : null;
  const progress = {};
  let hasAny = false;
  for (const key of PROGRESS_KEYS) {
    let value = 0;
    if (src) {
      const raw = src[key];
      if (typeof raw === 'number' || typeof raw === 'string') {
        const n = Number(raw);
        if (Number.isFinite(n)) {
          value = Math.min(9999, Math.max(0, Math.floor(n)));
          hasAny = true;
        }
      }
    }
    progress[key] = value;
  }
  return { progress, hasAny };
}

/* Tỉ lệ mở khoá: đếm 17 mốc từ `progress` và/hoặc dùng unlockedCount/unlockedTotal.
 * Nếu có cả hai thì lấy tỉ lệ cao hơn (tránh tụt điểm khi chỉ truyền progress một phần);
 * không có nguồn nào thì trả về null. */
function collectionInfo(input, progress, hasProgress) {
  let fromProgress = null;
  if (hasProgress) {
    let unlocked = 0;
    for (const [metric, target] of UNLOCK_RULES) if (progress[metric] >= target) unlocked += 1;
    fromProgress = { unlocked, total: UNLOCK_RULES.length };
  }
  const src = input && typeof input === 'object' ? input : {};
  const total = clampInt(src.unlockedTotal, 0, 999, 0);
  const fromCounts = total > 0
    ? { unlocked: Math.min(total, clampInt(src.unlockedCount, 0, 999, 0)), total }
    : null;
  if (fromProgress && fromCounts) {
    return fromProgress.unlocked / fromProgress.total >= fromCounts.unlocked / fromCounts.total ? fromProgress : fromCounts;
  }
  return fromProgress || fromCounts;
}

export function rankForScore(total) {
  let value = 0;
  const n = typeof total === 'number' || typeof total === 'string' ? Number(total) : NaN;
  if (Number.isFinite(n)) value = Math.min(100, Math.max(0, Math.round(n)));
  const tier = SCORE_RANKS.find(item => value >= item.min) || SCORE_RANKS[SCORE_RANKS.length - 1];
  return { total: value, rank: tier.rank, label: tier.label, stars: tier.stars };
}

function fnv1a(text) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

const SERIAL_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function makeSerial(seedText) {
  let n = fnv1a(seedText) || 0x9e3779b9;
  let out = '';
  for (let i = 0; i < 4; i += 1) {
    out += SERIAL_ALPHABET[n & 31];
    n = (Math.imul(n ^ (n >>> 15), 0x2c1b3c6d) + 0x297a2d39) >>> 0;
  }
  return `NOEL-24-${out}`;
}

/** Chấm điểm người tuyết + card kỉ niệm một cách xác định (0–100). */
export function scoreSnowmanCard(input = {}) {
  const source = input && typeof input === 'object' ? input : {};
  /* Chấp nhận cả { config: {...}, progress, ... } lẫn truyền thẳng config người tuyết. */
  const directLook = source.config === undefined
    && (typeof source.body === 'string' || typeof source.hat === 'string' || typeof source.scarf === 'string'
      || typeof source.arms === 'string' || Array.isArray(source.extras));
  const look = normalizeSnowmanConfig(directLook ? source : source.config);
  const theme = themeId(source.theme);
  const { progress, hasAny: hasProgress } = readProgress(source.progress);

  /* 1. Phối đồ */
  const bodyPts = 8 + (look.body !== DEFAULT_LOOK.body ? 1 : 0);
  const hatPts = 8 + (look.hat !== DEFAULT_LOOK.hat ? 1 : 0);
  const scarfPts = 8 + (look.scarf !== DEFAULT_LOOK.scarf ? 1 : 0);
  const armsPts = 6 + (look.arms !== DEFAULT_LOOK.arms ? 1 : 0);
  const extrasPts = Math.min(8, look.extras.length * 2);
  const outfitPts = Math.min(OUTFIT_MAX, bodyPts + hatPts + scarfPts + armsPts + extrasPts);

  /* 2. Bộ sưu tập */
  const collection = collectionInfo(source, progress, hasProgress);
  const ratio = collection ? Math.min(1, collection.unlocked / collection.total) : 0;
  const collectionPts = Math.min(COLLECTION_MAX, 7 + Math.round(ratio * (COLLECTION_MAX - 7)));

  /* 3. Kỉ niệm */
  const hasSnapshot = source.snapshot === true || source.hasSnapshot === true || Boolean(source.snowman);
  const portraitPts = hasSnapshot ? 8 : 6;
  const milestones = (progress.cards >= 1 ? 2 : 0) + (progress.snowball >= 40 ? 2 : 0) + (progress.wishes >= 2 ? 2 : 0);
  const keepsakePts = Math.min(KEEPSAKE_MAX, portraitPts + 6 + milestones);

  /* 4. Phong cách */
  const rareEquipped = (look.hat === 'santa' ? 1 : 0)
    + (look.scarf === 'rainbow' ? 1 : 0)
    + look.extras.filter(id => RARE_EXTRAS.has(id)).length;
  const rarePts = Math.min(6, rareEquipped);
  const title = source.title === undefined ? DEFAULT_CARD_PREFS.title : cleanText(source.title, TITLE_MAX, '');
  const note = source.note === undefined ? DEFAULT_CARD_PREFS.note : cleanText(source.note, NOTE_MAX, '');
  const touchPts = (title ? 2 : 0) + (note ? 2 : 0)
    + (title && title !== DEFAULT_CARD_PREFS.title ? 1 : 0)
    + (note && note !== DEFAULT_CARD_PREFS.note ? 1 : 0);
  const stylePts = Math.min(STYLE_MAX, 6 + rarePts + touchPts);

  const breakdown = [
    { id: 'outfit', label: 'Phối đồ', points: outfitPts, max: OUTFIT_MAX },
    { id: 'collection', label: 'Bộ sưu tập', points: collectionPts, max: COLLECTION_MAX },
    { id: 'keepsake', label: 'Kỉ niệm', points: keepsakePts, max: KEEPSAKE_MAX },
    { id: 'style', label: 'Phong cách', points: stylePts, max: STYLE_MAX },
  ];
  const total = Math.min(100, outfitPts + collectionPts + keepsakePts + stylePts);
  const tier = rankForScore(total);
  const serialSeed = [
    look.body, look.hat, look.scarf, look.arms, [...look.extras].sort().join(','),
    theme, String(total),
  ].join('|');

  return {
    total,
    rank: tier.rank,
    label: tier.label,
    stars: tier.stars,
    breakdown,
    serial: makeSerial(serialSeed),
  };
}

/* ---------------------------------------------------------------- primitives -- */

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function roundedPath(ctx, x, y, w, h, r) {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function fillRounded(ctx, x, y, w, h, r, fill) {
  roundedPath(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

function strokeRounded(ctx, x, y, w, h, r, stroke, lineWidth = 2) {
  roundedPath(ctx, x, y, w, h, r);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = lineWidth;
  ctx.stroke();
}

function fillCircle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fillStyle = fill;
  ctx.fill();
}

function strokeCircle(ctx, x, y, r, stroke, lineWidth = 2) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = lineWidth;
  ctx.stroke();
}

function drawSparkle(ctx, x, y, r, color, alpha = 1, waist = 0.16) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x + r * waist, y - r * waist, x + r, y);
  ctx.quadraticCurveTo(x + r * waist, y + r * waist, x, y + r);
  ctx.quadraticCurveTo(x - r * waist, y + r * waist, x - r, y);
  ctx.quadraticCurveTo(x - r * waist, y - r * waist, x, y - r);
  ctx.fill();
  ctx.restore();
}

function drawStar(ctx, x, y, r, color, { inner = 0.46, points = 5, stroke = null, lineWidth = 1.5 } = {}) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i += 1) {
    const radius = i % 2 === 0 ? r : r * inner;
    const angle = -Math.PI / 2 + (i * Math.PI) / points;
    const px = x + Math.cos(angle) * radius;
    const py = y + Math.sin(angle) * radius;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  if (color) {
    ctx.fillStyle = color;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
}

/** Vẽ chữ có giãn chữ (tracking) theo toạ độ neo; trả về bề rộng đã vẽ. */
function drawTracked(ctx, text, x, baselineY, spacing, align = 'left') {
  const chars = Array.from(text);
  const widths = chars.map(ch => ctx.measureText(ch).width);
  const total = widths.reduce((sum, width) => sum + width, 0) + spacing * Math.max(0, chars.length - 1);
  let cursor = align === 'center' ? x - total / 2 : align === 'right' ? x - total : x;
  ctx.save();
  ctx.textAlign = 'left';
  for (let i = 0; i < chars.length; i += 1) {
    ctx.fillText(chars[i], cursor, baselineY);
    cursor += widths[i] + spacing;
  }
  ctx.restore();
  return total;
}

function splitLongWord(ctx, word, maxWidth) {
  const parts = [];
  let current = '';
  for (const ch of Array.from(word)) {
    const next = current + ch;
    if (current && ctx.measureText(next).width > maxWidth) {
      parts.push(current);
      current = ch;
    } else {
      current = next;
    }
  }
  if (current) parts.push(current);
  return parts;
}

function wrapAll(ctx, text, maxWidth) {
  const safeWidth = Math.max(20, maxWidth);
  const words = cleanText(text, 400, '').split(' ').filter(Boolean);
  const tokens = [];
  for (const word of words) {
    if (ctx.measureText(word).width <= safeWidth) tokens.push(word);
    else tokens.push(...splitLongWord(ctx, word, safeWidth));
  }
  const lines = [];
  let line = '';
  for (const token of tokens) {
    const candidate = line ? `${line} ${token}` : token;
    if (!line || ctx.measureText(candidate).width <= safeWidth) {
      line = candidate;
    } else {
      lines.push(line);
      line = token;
    }
  }
  if (line) lines.push(line);
  return lines.length ? lines : [''];
}

function ellipsize(ctx, text, maxWidth) {
  let chars = Array.from(text);
  if (!chars.length) return '';
  while (chars.length > 1 && ctx.measureText(`${chars.join('')}…`).width > maxWidth) chars = chars.slice(0, -1);
  return `${chars.join('').trimEnd()}…`;
}

function fitWrapped(ctx, text, { maxWidth, maxLines, startSize, minSize, font, weight, style = 'normal', lineRatio = 1.25, maxHeight = 0 }) {
  let size = startSize;
  for (; size >= minSize; size -= 2) {
    ctx.font = `${style} ${weight} ${size}px ${font}`;
    const lines = wrapAll(ctx, text, maxWidth);
    const lineHeight = Math.round(size * lineRatio);
    /* maxHeight (tuỳ chọn): bảo đảm cả khối chữ không tràn khỏi vùng quy định */
    if (lines.length <= maxLines && (!maxHeight || lines.length * lineHeight <= maxHeight)) {
      return { lines, size, lineHeight };
    }
  }
  size = minSize;
  ctx.font = `${style} ${weight} ${size}px ${font}`;
  let lines = wrapAll(ctx, text, maxWidth);
  if (lines.length > maxLines) {
    lines = lines.slice(0, maxLines);
    lines[maxLines - 1] = ellipsize(ctx, lines[maxLines - 1], maxWidth);
  }
  return { lines, size, lineHeight: Math.round(size * lineRatio) };
}

function fitSingle(ctx, text, { maxWidth, startSize, minSize, font, weight, style = 'normal' }) {
  let size = startSize;
  for (; size >= minSize; size -= 1) {
    ctx.font = `${style} ${weight} ${size}px ${font}`;
    if (ctx.measureText(text).width <= maxWidth) break;
  }
  const finalSize = Math.max(minSize, size);
  ctx.font = `${style} ${weight} ${finalSize}px ${font}`;
  return { text: ctx.measureText(text).width <= maxWidth ? text : ellipsize(ctx, text, maxWidth), size: finalSize };
}

function withAlpha(hex, alpha) {
  if (typeof hex !== 'string' || hex.charAt(0) !== '#' || (hex.length !== 7 && hex.length !== 4)) return hex;
  const full = hex.length === 4 ? `#${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}` : hex;
  const r = parseInt(full.slice(1, 3), 16);
  const g = parseInt(full.slice(3, 5), 16);
  const b = parseInt(full.slice(5, 7), 16);
  return `rgba(${r},${g},${b},${Math.max(0, Math.min(1, alpha))})`;
}

/* ------------------------------------------------------------------ backdrop -- */
/* Mặt bàn giấy ô ly màu mận / rượu vang / xanh đêm + hoạ tiết riêng từng tông. */

function drawAuroraRibbons(ctx, palette) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const bands = [
    { y: 120, amp: 130, thick: 54, alpha: 0.16, x0: -80, x1: 1160, phase: 0.4 },
    { y: 250, amp: 90, thick: 34, alpha: 0.12, x0: -120, x1: 1200, phase: 2.1 },
    { y: 1120, amp: 150, thick: 48, alpha: 0.12, x0: 1200, x1: -120, phase: 1.2 },
    { y: 980, amp: 80, thick: 26, alpha: 0.10, x0: 1200, x1: -120, phase: 3.4 },
  ];
  for (const band of bands) {
    const dir = band.x1 > band.x0 ? 1 : -1;
    const grad = ctx.createLinearGradient(Math.min(band.x0, band.x1), band.y - band.amp, Math.max(band.x0, band.x1), band.y + band.amp);
    grad.addColorStop(0, palette.artA);
    grad.addColorStop(0.5, palette.artB);
    grad.addColorStop(1, palette.artC);
    ctx.strokeStyle = grad;
    ctx.lineCap = 'round';
    ctx.globalAlpha = band.alpha;
    ctx.lineWidth = band.thick;
    ctx.beginPath();
    ctx.moveTo(band.x0, band.y + Math.sin(band.phase) * band.amp * 0.5);
    ctx.bezierCurveTo(
      band.x0 + dir * 360, band.y - band.amp * Math.cos(band.phase),
      band.x0 + dir * 760, band.y + band.amp * Math.sin(band.phase + 0.8),
      band.x1, band.y + Math.cos(band.phase) * band.amp * 0.4,
    );
    ctx.stroke();
  }
  ctx.restore();
}

function drawCozyBokeh(ctx, palette, rand) {
  ctx.save();
  /* Vệt nắng ấm loang mềm từ góc trên bên phải (radial để không lộ cạnh hình chữ nhật) */
  const leak = ctx.createRadialGradient(1046, 8, 20, 1046, 8, 760);
  leak.addColorStop(0, 'rgba(255,196,120,0.36)');
  leak.addColorStop(0.5, 'rgba(255,170,110,0.14)');
  leak.addColorStop(1, 'rgba(255,196,120,0)');
  ctx.fillStyle = leak;
  ctx.fillRect(0, 0, CARD_W, CARD_H);
  const colors = [palette.artA, palette.artB, palette.artC];
  for (let i = 0; i < 18; i += 1) {
    const x = rand() * CARD_W;
    const y = rand() * CARD_H;
    const r = 24 + rand() * 74;
    const color = colors[i % colors.length];
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, withAlpha(color, 0.26));
    g.addColorStop(0.6, withAlpha(color, 0.10));
    g.addColorStop(1, withAlpha(color, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function drawMidnightSky(ctx, palette, rand) {
  ctx.save();
  for (let i = 0; i < 90; i += 1) {
    const x = rand() * CARD_W;
    const y = rand() * CARD_H;
    const r = 0.7 + rand() * 1.7;
    ctx.globalAlpha = 0.25 + rand() * 0.6;
    ctx.fillStyle = i % 5 === 0 ? palette.artA : '#eaf1ff';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  const constellations = [
    [[64, 96], [132, 148], [212, 104], [292, 172], [372, 128]],
    [[760, 1188], [836, 1236], [922, 1196], [994, 1258], [1048, 1212]],
  ];
  for (const points of constellations) {
    ctx.strokeStyle = 'rgba(196,218,255,0.26)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    points.forEach(([x, y], index) => (index === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.stroke();
    for (const [x, y] of points) drawSparkle(ctx, x, y, 7, palette.artC, 0.85);
  }
  ctx.restore();
}

function drawGridPaper(ctx, palette) {
  const cell = 36;
  ctx.save();
  /* Đường kẻ nhỏ */
  ctx.strokeStyle = palette.grid;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = 0; x <= CARD_W; x += cell) {
    ctx.moveTo(x + 0.5, 0);
    ctx.lineTo(x + 0.5, CARD_H);
  }
  for (let y = 0; y <= CARD_H; y += cell) {
    ctx.moveTo(0, y + 0.5);
    ctx.lineTo(CARD_W, y + 0.5);
  }
  ctx.stroke();
  /* Đường kẻ lớn mỗi 5 ô */
  ctx.strokeStyle = palette.gridMajor;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  for (let x = 0; x <= CARD_W; x += cell * 5) {
    ctx.moveTo(x + 0.5, 0);
    ctx.lineTo(x + 0.5, CARD_H);
  }
  for (let y = 0; y <= CARD_H; y += cell * 5) {
    ctx.moveTo(0, y + 0.5);
    ctx.lineTo(CARD_W, y + 0.5);
  }
  ctx.stroke();
  /* Chấm giao điểm */
  ctx.fillStyle = 'rgba(255,255,255,0.20)';
  for (let x = 0; x <= CARD_W; x += cell * 5) {
    for (let y = 0; y <= CARD_H; y += cell * 5) {
      ctx.beginPath();
      ctx.arc(x, y, 2, 0, TAU);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawBackdrop(ctx, palette, rand) {
  const base = ctx.createLinearGradient(0, 0, CARD_W, CARD_H);
  base.addColorStop(0, palette.desk[0]);
  base.addColorStop(0.52, palette.desk[1]);
  base.addColorStop(1, palette.desk[2]);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  const glows = [
    [-70, 30, 760, palette.glowA, 0.9],
    [CARD_W + 60, 180, 720, palette.glowB, 0.8],
    [140, CARD_H + 30, 820, palette.glowC, 0.7],
    [900, CARD_H - 140, 600, palette.glowB, 0.4],
  ];
  for (const [x, y, r, color, alpha] of glows) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, CARD_W, CARD_H);
    ctx.restore();
  }

  if (palette.art === 'aurora') drawAuroraRibbons(ctx, palette);
  else if (palette.art === 'cozy') drawCozyBokeh(ctx, palette, rand);
  else drawMidnightSky(ctx, palette, rand);

  drawGridPaper(ctx, palette);

  /* Đốm sáng nhỏ + hoa thị lấp lánh rải trên mặt bàn */
  for (let i = 0; i < 46; i += 1) {
    const x = 20 + rand() * (CARD_W - 40);
    const y = 20 + rand() * (CARD_H - 40);
    ctx.save();
    ctx.globalAlpha = 0.10 + rand() * 0.30;
    ctx.fillStyle = palette.star;
    ctx.beginPath();
    ctx.arc(x, y, 0.9 + rand() * 1.9, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  for (let i = 0; i < 14; i += 1) {
    const edge = i % 2 === 0;
    const x = edge ? (rand() < 0.5 ? 30 + rand() * 74 : CARD_W - 30 - rand() * 74) : 60 + rand() * (CARD_W - 120);
    const y = edge ? 60 + rand() * (CARD_H - 120) : (rand() < 0.5 ? 28 + rand() * 68 : CARD_H - 28 - rand() * 68);
    drawSparkle(ctx, x, y, 6 + rand() * 11, i % 3 === 0 ? palette.artA : palette.star, 0.30 + rand() * 0.45);
  }

  /* Vignette cho tập trung vào tấm ảnh */
  const vig = ctx.createRadialGradient(540, 660, 330, 540, 660, 990);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(0.72, 'rgba(6,2,12,0.26)');
  vig.addColorStop(1, 'rgba(6,2,12,0.62)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, CARD_W, CARD_H);
}

/* ----------------------------------------------------------- vector snowman -- */
/* Tranh minh hoạ người tuyết theo options.config (hoặc mặc định khi chưa có ảnh).
 * Toạ độ: gốc (0,0) tại tâm ảnh, ảnh rộng 756 × cao 512 → x ∈ [-378, 378], y ∈ [-256, 256]. */

const SCARF_PALETTE = Object.freeze({
  crimson: ['#e64961', '#a9213f', '#ff8a96'],
  emerald: ['#2fb491', '#166b5c', '#8df0cf'],
  gold: ['#f2c15f', '#b77b25', '#ffe6a6'],
  violet: ['#a57be8', '#643c9f', '#dcc3ff'],
  ice: ['#74c8f2', '#3682b8', '#d5f2ff'],
  rainbow: ['#ff5a5f', '#6a3bdc', '#ffd93d'],
  plaid: ['#c8323f', '#7c1c2a', '#f2d8b8'],
  'snow-dots': ['#2d4a7c', '#15264a', '#ffffff'],
  'candy-stripe': ['#d93443', '#a51f2e', '#fff5ea'],
  aurora: ['#3fd6c4', '#8a6cf0', '#ff9fd0'],
});
const RAINBOW_BANDS = Object.freeze(['#ff4d4d', '#ff9f1c', '#ffd93d', '#3ddc84', '#2ec4b6', '#3a86ff', '#8338ec']);

function bodySpec(look) {
  const base = {
    classic: { b: 86, m: 64, h: 46, gap: 0.28 },
    plump: { b: 96, m: 74, h: 52, gap: 0.28 },
    tall: { b: 74, m: 56, h: 42, gap: 0.20 },
    petite: { b: 64, m: 47, h: 35, gap: 0.34 },
    pear: { b: 102, m: 55, h: 43, gap: 0.26 },
    slim: { b: 72, m: 55, h: 41, gap: 0.24 },
    chubby: { b: 104, m: 84, h: 56, gap: 0.22 },
    giant: { b: 102, m: 82, h: 56, gap: 0.22 },
  }[look.body] || { b: 86, m: 64, h: 46, gap: 0.28 };
  const ground = 204;
  const by = ground - base.b;
  const my = by - (base.b + base.m - base.gap * Math.min(base.b, base.m));
  const hy = my - (base.m + base.h - 0.24 * Math.min(base.m, base.h));
  return { ...base, ground, by, my, hy, top: hy - base.h - 76 };
}

function drawMiniPine(ctx, x, baseY, height, color, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  const tiers = [
    [baseY - height * 0.62, baseY - height * 0.08, height * 0.38],
    [baseY - height * 0.80, baseY - height * 0.30, height * 0.29],
    [baseY - height * 0.98, baseY - height * 0.52, height * 0.20],
  ];
  for (const [top, bottom, half] of tiers) {
    ctx.beginPath();
    ctx.moveTo(x, top);
    ctx.lineTo(x + half, bottom);
    ctx.lineTo(x - half, bottom);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillRect(x - height * 0.03, baseY - height * 0.1, height * 0.06, height * 0.1);
  ctx.restore();
}

function drawPhotoSky(ctx, palette, theme, w, h, rand) {
  const g = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  g.addColorStop(0, palette.photo[0]);
  g.addColorStop(0.58, palette.photo[1]);
  g.addColorStop(1, palette.photo[2]);
  ctx.fillStyle = g;
  ctx.fillRect(-w / 2, -h / 2, w, h);

  const halo = ctx.createRadialGradient(0, 10, 20, 0, 10, 340);
  halo.addColorStop(0, withAlpha(palette.photoGlowA, 0.42));
  halo.addColorStop(0.55, withAlpha(palette.photoGlowB, 0.16));
  halo.addColorStop(1, withAlpha(palette.photoGlowB, 0));
  ctx.fillStyle = halo;
  ctx.fillRect(-w / 2, -h / 2, w, h);

  if (theme === 'aurora') {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const [y, amp, thick, alpha, phase] of [[-176, 46, 30, 0.34, 0.3], [-128, 34, 18, 0.26, 2.2], [-198, 26, 12, 0.20, 4.0]]) {
      const band = ctx.createLinearGradient(-378, 0, 378, 0);
      band.addColorStop(0, withAlpha(palette.photoGlowB, 0));
      band.addColorStop(0.3, palette.photoGlowB);
      band.addColorStop(0.68, palette.photoGlowA);
      band.addColorStop(1, withAlpha(palette.photoGlowA, 0));
      ctx.strokeStyle = band;
      ctx.globalAlpha = alpha;
      ctx.lineWidth = thick;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-380, y + Math.sin(phase) * amp);
      ctx.bezierCurveTo(-190, y - amp, -40, y + amp, 140, y - amp * 0.3);
      ctx.bezierCurveTo(250, y - amp * 0.9, 320, y + amp * 0.3, 390, y);
      ctx.stroke();
    }
    ctx.restore();
  } else if (theme === 'cozy') {
    const sun = ctx.createRadialGradient(210, -158, 6, 210, -158, 150);
    sun.addColorStop(0, 'rgba(255,214,150,0.55)');
    sun.addColorStop(0.5, 'rgba(255,170,110,0.22)');
    sun.addColorStop(1, 'rgba(255,170,110,0)');
    ctx.fillStyle = sun;
    ctx.fillRect(60, -256, 320, 320);
  } else {
    const mx = -196;
    const my = -150;
    const moonHalo = ctx.createRadialGradient(mx, my, 10, mx, my, 110);
    moonHalo.addColorStop(0, 'rgba(255,232,180,0.46)');
    moonHalo.addColorStop(1, 'rgba(255,232,180,0)');
    ctx.fillStyle = moonHalo;
    ctx.beginPath();
    ctx.arc(mx, my, 110, 0, TAU);
    ctx.fill();
    const moon = ctx.createRadialGradient(mx - 14, my - 14, 4, mx, my, 44);
    moon.addColorStop(0, '#fffdf2');
    moon.addColorStop(0.7, '#f7e9c4');
    moon.addColorStop(1, '#d8c08e');
    fillCircle(ctx, mx, my, 42, moon);
    ctx.fillStyle = 'rgba(170,140,90,0.22)';
    for (const [dx, dy, r] of [[-12, -8, 8], [12, 10, 10], [-4, 20, 5], [18, -14, 4]]) {
      ctx.beginPath();
      ctx.arc(mx + dx, my + dy, r, 0, TAU);
      ctx.fill();
    }
  }

  /* Sao nhỏ phía xa */
  for (let i = 0; i < 34; i += 1) {
    const x = -366 + rand() * 732;
    const y = -244 + rand() * 210;
    ctx.save();
    ctx.globalAlpha = 0.25 + rand() * 0.55;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x, y, 0.9 + rand() * 1.9, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  for (let i = 0; i < 6; i += 1) {
    drawSparkle(ctx, -340 + rand() * 680, -236 + rand() * 150, 5 + rand() * 7, palette.star, 0.4 + rand() * 0.4);
  }
}

function drawPhotoHills(ctx, palette, rand) {
  /* Đồi tuyết xa */
  ctx.fillStyle = withAlpha(palette.hills[0], 0.55);
  ctx.beginPath();
  ctx.moveTo(-380, 138);
  ctx.bezierCurveTo(-230, 78, -60, 120, 90, 96);
  ctx.bezierCurveTo(220, 74, 320, 104, 380, 86);
  ctx.lineTo(380, 258);
  ctx.lineTo(-380, 258);
  ctx.closePath();
  ctx.fill();

  /* Rặng thông */
  drawMiniPine(ctx, -262, 176, 118, palette.pine, 0.78);
  drawMiniPine(ctx, -212, 170, 86, palette.pine, 0.62);
  drawMiniPine(ctx, 258, 172, 104, palette.pine, 0.72);
  drawMiniPine(ctx, 304, 180, 130, palette.pine, 0.82);
  drawMiniPine(ctx, 206, 166, 72, palette.pine, 0.55);

  /* Đồi giữa */
  ctx.fillStyle = withAlpha(palette.hills[1], 0.82);
  ctx.beginPath();
  ctx.moveTo(-380, 186);
  ctx.bezierCurveTo(-260, 150, -130, 176, -10, 168);
  ctx.bezierCurveTo(120, 160, 250, 142, 380, 172);
  ctx.lineTo(380, 258);
  ctx.lineTo(-380, 258);
  ctx.closePath();
  ctx.fill();

  /* Mặt tuyết sân trước */
  const snow = ctx.createLinearGradient(0, 168, 0, 256);
  snow.addColorStop(0, palette.hills[2]);
  snow.addColorStop(0.55, palette.hills[1]);
  snow.addColorStop(1, withAlpha(palette.hills[0], 0.95));
  ctx.fillStyle = snow;
  ctx.beginPath();
  ctx.moveTo(-380, 208);
  ctx.bezierCurveTo(-230, 190, -120, 214, 20, 202);
  ctx.bezierCurveTo(160, 190, 268, 206, 380, 192);
  ctx.lineTo(380, 258);
  ctx.lineTo(-380, 258);
  ctx.closePath();
  ctx.fill();

  /* Bóng tuyết lấm tấm */
  for (let i = 0; i < 26; i += 1) {
    ctx.save();
    ctx.globalAlpha = 0.25 + rand() * 0.35;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(-340 + rand() * 680, 200 + rand() * 46, 2 + rand() * 6, 1 + rand() * 2, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
}

function drawSnowball(ctx, cx, cy, r) {
  const g = ctx.createRadialGradient(cx - r * 0.36, cy - r * 0.42, r * 0.06, cx, cy, r * 1.06);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.52, '#eef5ff');
  g.addColorStop(0.84, '#cddff5');
  g.addColorStop(1, '#a3bfe2');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, TAU);
  ctx.fill();
  ctx.save();
  ctx.globalAlpha = 0.6;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = Math.max(1.6, r * 0.04);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.92, Math.PI * 0.16, Math.PI * 0.52);
  ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = 'rgba(32,56,104,0.20)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, TAU);
  ctx.stroke();
}

function drawScarf(ctx, spec, look) {
  const pattern = SCARF_PALETTE[look.scarf] ? look.scarf : 'crimson';
  const [c0, c1, c2] = SCARF_PALETTE[pattern];
  const H = spec.h;
  const M = spec.m;
  /* Vòng khăn ôm phần dưới đầu, chừa chỗ cho nụ cười phía trên */
  const neckY = spec.hy + H * 0.98;
  const special = ['rainbow', 'plaid', 'snow-dots', 'candy-stripe', 'aurora'].includes(pattern);

  /* Đuôi khăn buông trước ngực */
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-H * 0.94, neckY - 4);
  ctx.quadraticCurveTo(-H * 1.46, neckY + M * 0.5, -H * 1.2, neckY + M * 1.05);
  ctx.lineTo(-H * 0.68, neckY + M * 1.12);
  ctx.quadraticCurveTo(-H * 0.86, neckY + M * 0.5, -H * 0.42, neckY - 2);
  ctx.closePath();
  if (pattern === 'candy-stripe') {
    ctx.fillStyle = c2;
  } else {
    const tail = ctx.createLinearGradient(-H * 1.4, neckY, -H * 0.5, neckY + M * 1.1);
    tail.addColorStop(0, c0);
    tail.addColorStop(0.55, c1);
    tail.addColorStop(1, c0);
    ctx.fillStyle = tail;
  }
  ctx.fill();

  /* Hoa văn trên đuôi khăn (cắt gọn trong hình đuôi khăn) */
  ctx.save();
  ctx.clip();
  const tx0 = -H * 1.7;
  const tx1 = -H * 0.2;
  const ty0 = neckY - 12;
  const ty1 = neckY + M * 1.24;
  if (pattern === 'rainbow') {
    for (let i = 0; i < 7; i += 1) {
      ctx.fillStyle = RAINBOW_BANDS[i];
      ctx.globalAlpha = 0.72;
      const yy = neckY + 4 + i * (M * 1.12 / 7);
      ctx.beginPath();
      ctx.moveTo(tx0, yy);
      ctx.lineTo(tx1, yy - 16);
      ctx.lineTo(tx1, yy - 16 + M * 1.12 / 7 + 2);
      ctx.lineTo(tx0, yy + M * 1.12 / 7 + 2);
      ctx.closePath();
      ctx.fill();
    }
  } else if (pattern === 'plaid') {
    /* Tartan đỏ - xanh lá với đường kem mảnh */
    const stepX = H * 0.66;
    const stepY = H * 0.62;
    for (let xx = tx0 + H * 0.16; xx < tx1; xx += stepX) {
      ctx.fillStyle = 'rgba(24,96,68,0.78)';
      ctx.fillRect(xx, ty0, H * 0.3, ty1 - ty0);
      ctx.fillStyle = 'rgba(255,238,205,0.72)';
      ctx.fillRect(xx + H * 0.4, ty0, Math.max(1.4, H * 0.055), ty1 - ty0);
      ctx.fillStyle = 'rgba(20,28,56,0.28)';
      ctx.fillRect(xx + H * 0.12, ty0, Math.max(1.2, H * 0.04), ty1 - ty0);
    }
    for (let yy = ty0 + H * 0.18; yy < ty1; yy += stepY) {
      ctx.fillStyle = 'rgba(24,96,68,0.78)';
      ctx.fillRect(tx0, yy, tx1 - tx0, H * 0.26);
      ctx.fillStyle = 'rgba(255,238,205,0.72)';
      ctx.fillRect(tx0, yy + H * 0.36, tx1 - tx0, Math.max(1.4, H * 0.055));
    }
  } else if (pattern === 'snow-dots') {
    const stepX = H * 0.46;
    const stepY = H * 0.44;
    const radius = Math.max(2.2, H * 0.075);
    let row = 0;
    for (let yy = ty0 + radius + 2; yy < ty1; yy += stepY) {
      for (let xx = tx0 + radius + (row % 2 ? stepX / 2 : 0); xx < tx1; xx += stepX) {
        ctx.fillStyle = 'rgba(255,255,255,0.92)';
        ctx.beginPath();
        ctx.arc(xx, yy, radius, 0, TAU);
        ctx.fill();
      }
      row += 1;
    }
  } else if (pattern === 'candy-stripe') {
    ctx.save();
    ctx.translate(-H * 0.98, neckY + M * 0.5);
    ctx.rotate(-0.52);
    for (let yy = -M * 1.8; yy < M * 2.0; yy += H * 0.52) {
      ctx.fillStyle = 'rgba(217,52,67,0.96)';
      ctx.fillRect(-H * 2.4, yy, H * 4.8, H * 0.27);
    }
    ctx.restore();
  } else if (pattern === 'aurora') {
    const glow = ctx.createLinearGradient(tx0, neckY, -H * 0.5, ty1);
    glow.addColorStop(0, 'rgba(63,214,196,0.65)');
    glow.addColorStop(0.35, 'rgba(138,108,240,0.55)');
    glow.addColorStop(0.7, 'rgba(255,159,208,0.65)');
    glow.addColorStop(1, 'rgba(63,214,196,0.35)');
    ctx.fillStyle = glow;
    ctx.fillRect(tx0, ty0, tx1 - tx0, ty1 - ty0);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const streak = ctx.createLinearGradient(-H * 1.5, 0, -H * 0.4, 0);
    streak.addColorStop(0, 'rgba(255,255,255,0)');
    streak.addColorStop(0.45, 'rgba(220,255,250,0.42)');
    streak.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = streak;
    ctx.beginPath();
    ctx.ellipse(-H * 1.02, neckY + M * 0.5, H * 0.24, M * 0.62, -0.2, 0, TAU);
    ctx.fill();
    ctx.restore();
    drawSparkle(ctx, -H * 1.1, neckY + M * 0.26, Math.max(3, H * 0.09), '#ffffff', 0.9);
    drawSparkle(ctx, -H * 0.9, neckY + M * 0.78, Math.max(2.4, H * 0.07), '#fff0fb', 0.85);
    drawSparkle(ctx, -H * 1.22, neckY + M * 0.94, Math.max(2, H * 0.06), '#d8fff8', 0.8);
  } else {
    ctx.globalAlpha = 0.42;
    ctx.strokeStyle = c2;
    ctx.lineWidth = Math.max(2, H * 0.08);
    ctx.beginPath();
    ctx.moveTo(-H * 1.08, neckY + M * 0.3);
    ctx.quadraticCurveTo(-H * 1.22, neckY + M * 0.62, -H * 1.1, neckY + M * 0.94);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-H * 0.84, neckY + M * 0.26);
    ctx.quadraticCurveTo(-H * 0.96, neckY + M * 0.6, -H * 0.82, neckY + M * 0.92);
    ctx.stroke();
  }
  ctx.restore();

  ctx.strokeStyle = 'rgba(18,20,46,0.22)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  /* Tua rua */
  ctx.strokeStyle = pattern === 'candy-stripe' ? c0 : (pattern === 'snow-dots' ? '#e8eefc' : c1);
  ctx.lineCap = 'round';
  ctx.lineWidth = Math.max(2, H * 0.065);
  for (let i = 0; i < 5; i += 1) {
    const fx = -H * 1.13 + i * H * 0.105;
    const fy = neckY + M * 1.06 - i * 2;
    ctx.beginPath();
    ctx.moveTo(fx, fy);
    ctx.lineTo(fx - 2, fy + H * 0.24);
    ctx.stroke();
  }
  ctx.restore();

  /* Vòng khăn quàng cổ */
  const bandPath = () => {
    ctx.beginPath();
    ctx.ellipse(0, neckY, H * 1.02, H * 0.3, 0, 0, TAU);
  };
  ctx.save();
  bandPath();
  if (pattern === 'rainbow') {
    const band = ctx.createLinearGradient(-H, 0, H, 0);
    RAINBOW_BANDS.forEach((color, index) => band.addColorStop(index / (RAINBOW_BANDS.length - 1), color));
    ctx.fillStyle = band;
  } else if (pattern === 'aurora') {
    const band = ctx.createLinearGradient(-H, 0, H, 0);
    band.addColorStop(0, '#3fd6c4');
    band.addColorStop(0.34, '#8a6cf0');
    band.addColorStop(0.68, '#ff9fd0');
    band.addColorStop(1, '#3fd6c4');
    ctx.fillStyle = band;
  } else if (pattern === 'candy-stripe') {
    ctx.fillStyle = '#fff5ea';
  } else {
    const band = ctx.createLinearGradient(-H, neckY - H * 0.3, H, neckY + H * 0.3);
    band.addColorStop(0, c0);
    band.addColorStop(0.55, c1);
    band.addColorStop(1, c0);
    ctx.fillStyle = band;
  }
  ctx.fill();

  /* Hoa văn trên vòng khăn */
  if (['plaid', 'snow-dots', 'candy-stripe', 'aurora'].includes(pattern)) {
    ctx.save();
    bandPath();
    ctx.clip();
    if (pattern === 'plaid') {
      ctx.fillStyle = 'rgba(24,96,68,0.8)';
      ctx.fillRect(-H * 0.7, neckY - H * 0.4, H * 0.28, H * 0.8);
      ctx.fillRect(H * 0.28, neckY - H * 0.4, H * 0.28, H * 0.8);
      ctx.fillRect(-H * 1.1, neckY - H * 0.1, H * 2.2, H * 0.2);
      ctx.fillStyle = 'rgba(255,238,205,0.8)';
      ctx.fillRect(-H * 0.36, neckY - H * 0.4, Math.max(1.4, H * 0.05), H * 0.8);
      ctx.fillRect(H * 0.62, neckY - H * 0.4, Math.max(1.4, H * 0.05), H * 0.8);
      ctx.fillRect(-H * 1.1, neckY + H * 0.12, H * 2.2, Math.max(1.4, H * 0.05));
      ctx.fillStyle = 'rgba(20,28,56,0.26)';
      ctx.fillRect(-H * 1.1, neckY - H * 0.03, H * 2.2, Math.max(1.2, H * 0.04));
    } else if (pattern === 'snow-dots') {
      const r = Math.max(2.4, H * 0.08);
      const step = H * 0.34;
      for (let row = 0; row < 2; row += 1) {
        const yy = neckY - H * 0.09 + row * H * 0.19;
        for (let xx = -H * 0.95 + (row ? step / 2 : 0); xx <= H * 0.95; xx += step) {
          ctx.fillStyle = 'rgba(255,255,255,0.95)';
          ctx.beginPath();
          ctx.arc(xx, yy, r, 0, TAU);
          ctx.fill();
        }
      }
    } else if (pattern === 'candy-stripe') {
      ctx.save();
      ctx.translate(0, neckY);
      ctx.rotate(-0.55);
      for (let xx = -H * 1.8; xx < H * 1.8; xx += H * 0.5) {
        ctx.fillStyle = '#d93443';
        ctx.fillRect(xx, -H * 0.5, H * 0.26, H * 1.0);
      }
      ctx.restore();
    } else if (pattern === 'aurora') {
      const glow = ctx.createLinearGradient(0, neckY - H * 0.3, 0, neckY + H * 0.3);
      glow.addColorStop(0, 'rgba(255,255,255,0.42)');
      glow.addColorStop(0.5, 'rgba(255,255,255,0.04)');
      glow.addColorStop(1, 'rgba(20,10,60,0.18)');
      ctx.fillStyle = glow;
      ctx.fillRect(-H * 1.1, neckY - H * 0.4, H * 2.2, H * 0.8);
      drawSparkle(ctx, -H * 0.52, neckY - H * 0.02, Math.max(3, H * 0.085), '#ffffff', 0.9);
      drawSparkle(ctx, H * 0.24, neckY + H * 0.05, Math.max(2.4, H * 0.07), '#fff0fb', 0.85);
      drawSparkle(ctx, H * 0.62, neckY - H * 0.06, Math.max(2, H * 0.055), '#d8fff8', 0.8);
    }
    ctx.restore();
  }

  ctx.strokeStyle = 'rgba(18,20,46,0.24)';
  ctx.lineWidth = 1.6;
  bandPath();
  ctx.stroke();
  ctx.globalAlpha = 0.5;
  ctx.strokeStyle = special ? 'rgba(255,255,255,0.6)' : c2;
  ctx.lineWidth = Math.max(1.8, H * 0.06);
  ctx.beginPath();
  ctx.ellipse(0, neckY - H * 0.05, H * 0.96, H * 0.15, 0, Math.PI * 0.08, Math.PI * 0.92);
  ctx.stroke();
  ctx.restore();
}

function drawArms(ctx, spec, look) {
  const baseY = spec.my - spec.m * 0.12;
  const stick = '#5c3622';
  const tipY = baseY - 22;
  for (const side of [-1, 1]) {
    const ax = side * spec.m * 0.86;
    const tipX = side * (spec.m + 74);
    ctx.save();
    ctx.strokeStyle = stick;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 6;
    if (look.arms === 'curved') {
      ctx.beginPath();
      ctx.moveTo(ax, baseY + 4);
      ctx.quadraticCurveTo(side * (spec.m + 42), baseY - 2, tipX, tipY - 6);
      ctx.stroke();
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(side * (spec.m + 38), baseY - 3);
      ctx.lineTo(side * (spec.m + 54), baseY - 1);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(ax, baseY + 4);
      ctx.lineTo(tipX, tipY);
      ctx.stroke();
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(side * (spec.m + 44), baseY - 12);
      ctx.lineTo(side * (spec.m + 60), baseY - 32);
      ctx.stroke();
    }
    if (look.arms === 'mittens') {
      const [c0, c1] = SCARF_PALETTE[look.scarf] || SCARF_PALETTE.crimson;
      ctx.save();
      ctx.translate(tipX, tipY);
      ctx.rotate(side * -0.45);
      const mg = ctx.createLinearGradient(-14, -14, 14, 14);
      mg.addColorStop(0, c0);
      mg.addColorStop(1, c1);
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.ellipse(side * 6, 0, 17, 13, 0, 0, TAU);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(side * 2, -12, 6, 9, side * 0.5, 0, TAU);
      ctx.fill();
      fillRounded(ctx, side * 6 - 15, -11, 9, 22, 4, '#fff4e2');
      ctx.restore();
    }
    ctx.restore();
  }
  return { tipX: -(spec.m + 70), tipY };
}

function drawHat(ctx, spec, look) {
  const H = spec.h;
  const hy = spec.hy;
  const topY = hy - H * 0.82;
  ctx.save();
  if (look.hat === 'beanie') {
    const dome = ctx.createLinearGradient(0, topY - H * 1.2, 0, topY);
    dome.addColorStop(0, '#e06371');
    dome.addColorStop(1, '#a62c44');
    ctx.fillStyle = dome;
    ctx.beginPath();
    ctx.moveTo(-H * 1.04, topY + 2);
    ctx.bezierCurveTo(-H * 1.08, topY - H * 0.9, -H * 0.5, topY - H * 1.3, 0, topY - H * 1.28);
    ctx.bezierCurveTo(H * 0.5, topY - H * 1.3, H * 1.08, topY - H * 0.9, H * 1.04, topY + 2);
    ctx.closePath();
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 3;
    for (let i = -5; i <= 5; i += 1) {
      ctx.beginPath();
      ctx.moveTo(i * H * 0.2, topY + 4);
      ctx.quadraticCurveTo(i * H * 0.24, topY - H * 0.6, i * H * 0.1, topY - H * 1.3);
      ctx.stroke();
    }
    ctx.restore();
    const cuff = ctx.createLinearGradient(0, topY - H * 0.24, 0, topY + H * 0.2);
    cuff.addColorStop(0, '#fff6e8');
    cuff.addColorStop(1, '#ecd6b8');
    fillRounded(ctx, -H * 1.1, topY - H * 0.24, H * 2.2, H * 0.44, H * 0.2, cuff);
    ctx.strokeStyle = 'rgba(150,110,70,0.28)';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 9; i += 1) {
      const x = -H * 0.88 + i * H * 0.22;
      ctx.beginPath();
      ctx.moveTo(x, topY - H * 0.18);
      ctx.lineTo(x, topY + H * 0.12);
      ctx.stroke();
    }
    const pom = ctx.createRadialGradient(-H * 0.1, topY - H * 1.44, 2, 0, topY - H * 1.36, H * 0.3);
    pom.addColorStop(0, '#ffffff');
    pom.addColorStop(1, '#d9e6f7');
    fillCircle(ctx, 0, topY - H * 1.38, H * 0.27, pom);
  } else if (look.hat === 'bucket') {
    const metal = ctx.createLinearGradient(-H, 0, H, 0);
    metal.addColorStop(0, '#7fb0cf');
    metal.addColorStop(0.45, '#4d82a8');
    metal.addColorStop(1, '#2b5677');
    ctx.fillStyle = metal;
    ctx.beginPath();
    ctx.moveTo(-H * 0.68, topY - H * 0.96);
    ctx.lineTo(-H * 1.04, topY + H * 0.08);
    ctx.lineTo(H * 1.04, topY + H * 0.08);
    ctx.lineTo(H * 0.68, topY - H * 0.96);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.30)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-H * 0.54, topY - H * 0.8);
    ctx.lineTo(-H * 0.78, topY - H * 0.06);
    ctx.stroke();
    fillRounded(ctx, -H * 1.14, topY - H * 0.08, H * 2.28, H * 0.24, H * 0.09, '#8fbdd8');
    ctx.strokeStyle = 'rgba(20,44,70,0.4)';
    ctx.lineWidth = 1.6;
    roundedPath(ctx, -H * 1.14, topY - H * 0.08, H * 2.28, H * 0.24, H * 0.09);
    ctx.stroke();
    ctx.strokeStyle = '#2b5677';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(side * H * 1.04, topY + H * 0.2, H * 0.26, side > 0 ? -0.4 : Math.PI - 1.2, side > 0 ? 1.2 : Math.PI + 0.4);
      ctx.stroke();
    }
  } else if (look.hat === 'crown') {
    const gold = ctx.createLinearGradient(-H, topY - H, H, topY);
    gold.addColorStop(0, '#ffe9a8');
    gold.addColorStop(0.5, '#f0b94f');
    gold.addColorStop(1, '#b77a22');
    ctx.fillStyle = gold;
    ctx.beginPath();
    ctx.moveTo(-H * 0.94, topY + H * 0.04);
    ctx.lineTo(-H * 0.98, topY - H * 0.92);
    ctx.lineTo(-H * 0.46, topY - H * 0.42);
    ctx.lineTo(0, topY - H * 1.18);
    ctx.lineTo(H * 0.46, topY - H * 0.42);
    ctx.lineTo(H * 0.98, topY - H * 0.92);
    ctx.lineTo(H * 0.94, topY + H * 0.04);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(110,72,16,0.45)';
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.stroke();
    fillRounded(ctx, -H * 0.96, topY - H * 0.14, H * 1.92, H * 0.3, H * 0.08, gold);
    ctx.strokeStyle = 'rgba(110,72,16,0.45)';
    ctx.stroke();
    for (const [gx, color] of [[-H * 0.5, '#e2455a'], [0, '#39b6b0'], [H * 0.5, '#8a5be0']]) {
      fillCircle(ctx, gx, topY + H * 0.01, H * 0.09, color);
      fillCircle(ctx, gx - H * 0.025, topY - H * 0.02, H * 0.03, 'rgba(255,255,255,0.7)');
    }
    for (const [px, py] of [[-H * 0.98, topY - H * 0.98], [0, topY - H * 1.24], [H * 0.98, topY - H * 0.98]]) {
      fillCircle(ctx, px, py, H * 0.11, '#ffe7a2');
      fillCircle(ctx, px - 1.5, py - 2, H * 0.04, 'rgba(255,255,255,0.85)');
    }
  } else if (look.hat === 'earmuffs') {
    ctx.strokeStyle = '#c04058';
    ctx.lineWidth = H * 0.22;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.ellipse(0, hy - H * 0.04, H * 1.04, H * 1.02, 0, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.24)';
    ctx.lineWidth = H * 0.06;
    ctx.beginPath();
    ctx.ellipse(0, hy - H * 0.04, H * 1.08, H * 1.06, 0, Math.PI * 1.18, Math.PI * 1.7);
    ctx.stroke();
    for (const side of [-1, 1]) {
      const ex = side * H * 1.0;
      const ey = hy + H * 0.06;
      const fluff = ctx.createRadialGradient(ex - H * 0.1, ey - H * 0.1, 2, ex, ey, H * 0.38);
      fluff.addColorStop(0, '#fff8ef');
      fluff.addColorStop(0.7, '#f2d7c4');
      fluff.addColorStop(1, '#d6a99a');
      fillCircle(ctx, ex, ey, H * 0.34, fluff);
      ctx.strokeStyle = 'rgba(120,70,60,0.25)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(ex, ey, H * 0.24, 0, TAU);
      ctx.stroke();
    }
  } else if (look.hat === 'santa') {
    const red = ctx.createLinearGradient(-H * 0.8, topY - H * 1.2, H * 0.8, topY);
    red.addColorStop(0, '#f25a62');
    red.addColorStop(0.6, '#cf2f44');
    red.addColorStop(1, '#981b31');
    ctx.fillStyle = red;
    ctx.beginPath();
    ctx.moveTo(-H * 0.92, topY + H * 0.06);
    ctx.bezierCurveTo(-H * 0.82, topY - H * 0.78, -H * 0.1, topY - H * 1.16, H * 0.34, topY - H * 1.08);
    ctx.bezierCurveTo(H * 0.86, topY - H * 0.96, H * 0.9, topY - H * 0.5, H * 0.98, topY + H * 0.06);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(90,10,24,0.35)';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-H * 0.62, topY - H * 0.3);
    ctx.quadraticCurveTo(-H * 0.42, topY - H * 0.76, H * 0.02, topY - H * 0.92);
    ctx.stroke();
    const brim = ctx.createLinearGradient(0, topY - H * 0.2, 0, topY + H * 0.28);
    brim.addColorStop(0, '#ffffff');
    brim.addColorStop(1, '#dfe7f2');
    fillRounded(ctx, -H * 1.1, topY - H * 0.18, H * 2.2, H * 0.44, H * 0.22, brim);
    ctx.strokeStyle = 'rgba(120,130,160,0.28)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    const pom = ctx.createRadialGradient(H * 0.5, topY - H * 1.2, 2, H * 0.6, topY - H * 1.1, H * 0.3);
    pom.addColorStop(0, '#ffffff');
    pom.addColorStop(1, '#dbe3ef');
    fillCircle(ctx, H * 0.62, topY - H * 1.06, H * 0.27, pom);
  } else if (look.hat === 'reindeer') {
    /* Sừng tuần lộc + tai + chiếc mũi đỏ phát sáng ở đầu mũi */
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const antler = draw => {
      ctx.strokeStyle = '#8a5a34';
      ctx.lineWidth = H * 0.15;
      draw();
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,224,180,0.38)';
      ctx.lineWidth = H * 0.05;
      draw();
      ctx.stroke();
    };
    for (const side of [-1, 1]) {
      const ear = ctx.createLinearGradient(side * H * 0.8, topY - H * 0.5, side * H * 1.25, topY - H * 0.1);
      ear.addColorStop(0, '#a9744a');
      ear.addColorStop(1, '#6f4426');
      ctx.fillStyle = ear;
      ctx.beginPath();
      ctx.ellipse(side * H * 0.98, topY - H * 0.36, H * 0.28, H * 0.16, side * -0.5, 0, TAU);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,220,190,0.45)';
      ctx.beginPath();
      ctx.ellipse(side * H * 1.0, topY - H * 0.36, H * 0.15, H * 0.08, side * -0.5, 0, TAU);
      ctx.fill();
      antler(() => {
        ctx.beginPath();
        ctx.moveTo(side * H * 0.34, topY - H * 0.12);
        ctx.bezierCurveTo(side * H * 0.5, topY - H * 0.72, side * H * 0.42, topY - H * 1.25, side * H * 0.74, topY - H * 1.68);
        ctx.moveTo(side * H * 0.47, topY - H * 0.76);
        ctx.quadraticCurveTo(side * H * 0.86, topY - H * 0.9, side * H * 0.92, topY - H * 1.22);
        ctx.moveTo(side * H * 0.46, topY - H * 0.56);
        ctx.quadraticCurveTo(side * H * 0.1, topY - H * 0.86, side * H * 0.16, topY - H * 1.12);
      });
    }
    const band = ctx.createLinearGradient(0, topY - H * 0.34, 0, topY + H * 0.04);
    band.addColorStop(0, '#9a6a3c');
    band.addColorStop(1, '#6b4324');
    fillRounded(ctx, -H * 0.96, topY - H * 0.32, H * 1.92, H * 0.34, H * 0.14, band);
    ctx.strokeStyle = 'rgba(255,220,160,0.6)';
    ctx.lineWidth = Math.max(1.8, H * 0.05);
    ctx.beginPath();
    ctx.moveTo(-H * 0.86, topY - H * 0.12);
    ctx.lineTo(H * 0.86, topY - H * 0.12);
    ctx.stroke();
    /* Mũi đỏ tuần lộc phủ lên đầu mũi cà rốt */
    const nx = H * 0.6;
    const ny = hy + H * 0.135;
    const glow = ctx.createRadialGradient(nx, ny, 1, nx, ny, H * 0.5);
    glow.addColorStop(0, 'rgba(255,110,110,0.55)');
    glow.addColorStop(1, 'rgba(255,110,110,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(nx, ny, H * 0.5, 0, TAU);
    ctx.fill();
    const nose = ctx.createRadialGradient(nx - H * 0.05, ny - H * 0.06, 1, nx, ny, H * 0.22);
    nose.addColorStop(0, '#ff9c96');
    nose.addColorStop(0.55, '#ee3f4f');
    nose.addColorStop(1, '#b8182e');
    fillCircle(ctx, nx, ny, H * 0.19, nose);
    fillCircle(ctx, nx - H * 0.06, ny - H * 0.07, H * 0.055, 'rgba(255,255,255,0.85)');
    ctx.restore();
  } else if (look.hat === 'nightcap') {
    /* Mũ ngủ dài rủ sang bên phải, sọc sao vàng, quả bông ở đuôi */
    ctx.save();
    const capGrad = ctx.createLinearGradient(-H * 0.8, topY - H * 1.2, H * 1.4, topY);
    capGrad.addColorStop(0, '#5f6fe0');
    capGrad.addColorStop(0.5, '#4b4fc4');
    capGrad.addColorStop(1, '#7d4bc4');
    ctx.fillStyle = capGrad;
    ctx.beginPath();
    ctx.moveTo(-H * 1.0, topY + H * 0.08);
    ctx.bezierCurveTo(-H * 1.04, topY - H * 0.82, -H * 0.52, topY - H * 1.3, H * 0.02, topY - H * 1.24);
    ctx.bezierCurveTo(H * 0.72, topY - H * 1.16, H * 1.44, topY - H * 0.94, H * 1.5, topY - H * 0.34);
    ctx.bezierCurveTo(H * 1.54, topY - H * 0.06, H * 1.16, topY - H * 0.02, H * 1.02, topY + H * 0.08);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(24,22,70,0.35)';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = 'rgba(255,226,150,0.42)';
    ctx.lineWidth = Math.max(3, H * 0.09);
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.moveTo(-H * 0.8 + i * H * 0.34, topY + H * 0.12);
      ctx.quadraticCurveTo(-H * 0.46 + i * H * 0.4, topY - H * 0.72, H * 0.24 + i * H * 0.34, topY - H * 1.22);
      ctx.stroke();
    }
    for (const [sx, sy, sr] of [[-0.34, -0.72, 0.1], [0.3, -0.74, 0.075], [0.94, -0.52, 0.09], [1.24, -0.26, 0.06]]) {
      drawStar(ctx, H * sx, topY + H * sy, H * sr, 'rgba(255,240,190,0.9)', { inner: 0.45, points: 5 });
    }
    ctx.restore();
    const cuff = ctx.createLinearGradient(0, topY - H * 0.2, 0, topY + H * 0.24);
    cuff.addColorStop(0, '#ffffff');
    cuff.addColorStop(1, '#dbe4f5');
    fillRounded(ctx, -H * 1.08, topY - H * 0.2, H * 2.16, H * 0.42, H * 0.21, cuff);
    ctx.strokeStyle = 'rgba(110,120,160,0.3)';
    ctx.lineWidth = 1.6;
    roundedPath(ctx, -H * 1.08, topY - H * 0.2, H * 2.16, H * 0.42, H * 0.21);
    ctx.stroke();
    const tipX = H * 1.58;
    const tipY = topY - H * 0.14;
    const pomG = ctx.createRadialGradient(tipX - H * 0.08, tipY - H * 0.1, 2, tipX, tipY, H * 0.32);
    pomG.addColorStop(0, '#fffdf6');
    pomG.addColorStop(0.7, '#f4e6cf');
    pomG.addColorStop(1, '#d5bfa2');
    fillCircle(ctx, tipX, tipY, H * 0.28, pomG);
    ctx.restore();
  } else if (look.hat === 'halo') {
    /* Vòng hào quang vàng lơ lửng, toả sáng phía trên đầu */
    ctx.save();
    const hx = 0;
    const hy2 = topY - H * 0.98;
    const glow = ctx.createRadialGradient(hx, hy2, H * 0.12, hx, hy2, H * 1.15);
    glow.addColorStop(0, 'rgba(255,232,150,0.62)');
    glow.addColorStop(0.55, 'rgba(255,214,110,0.22)');
    glow.addColorStop(1, 'rgba(255,214,110,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.ellipse(hx, hy2, H * 1.15, H * 0.62, 0, 0, TAU);
    ctx.fill();
    const ring = ctx.createLinearGradient(-H * 0.8, hy2 - H * 0.3, H * 0.8, hy2 + H * 0.3);
    ring.addColorStop(0, '#fff8d6');
    ring.addColorStop(0.45, '#ffd978');
    ring.addColorStop(1, '#e9a93c');
    ctx.save();
    ctx.shadowColor = 'rgba(255,214,110,0.95)';
    ctx.shadowBlur = 18;
    ctx.strokeStyle = ring;
    ctx.lineWidth = H * 0.17;
    ctx.beginPath();
    ctx.ellipse(hx, hy2, H * 0.78, H * 0.24, 0, 0, TAU);
    ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,253,235,0.85)';
    ctx.lineWidth = H * 0.05;
    ctx.beginPath();
    ctx.ellipse(hx, hy2, H * 0.78, H * 0.24, 0, Math.PI * 1.08, Math.PI * 1.86);
    ctx.stroke();
    drawSparkle(ctx, hx - H * 0.92, hy2 - H * 0.2, H * 0.15, '#fff3c4', 0.95);
    drawSparkle(ctx, hx + H * 0.96, hy2 - H * 0.14, H * 0.13, '#fff3c4', 0.9);
    drawSparkle(ctx, hx + H * 0.3, hy2 - H * 0.46, H * 0.1, '#fff9e0', 0.85);
    ctx.restore();
  } else if (look.hat === 'trapper') {
    /* Mũ tai bèo lông: chỏm mũ xanh rêu, viền lông dày, hai vành tai rủ với tua vàng */
    ctx.save();
    const fur = ctx.createLinearGradient(0, topY - H, 0, topY + H);
    fur.addColorStop(0, '#fff6e6');
    fur.addColorStop(0.6, '#ead4b4');
    fur.addColorStop(1, '#c9a67f');
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(side * H * 0.92, topY + H * 0.02);
      ctx.rotate(side * 0.12);
      const flap = ctx.createLinearGradient(0, -H * 0.2, 0, H * 0.95);
      flap.addColorStop(0, '#8a5a3c');
      flap.addColorStop(1, '#5c3724');
      fillRounded(ctx, -H * 0.3, -H * 0.22, H * 0.6, H * 1.04, H * 0.28, flap);
      ctx.strokeStyle = 'rgba(255,244,226,0.92)';
      ctx.lineWidth = H * 0.13;
      roundedPath(ctx, -H * 0.3, -H * 0.22, H * 0.6, H * 1.04, H * 0.28);
      ctx.stroke();
      ctx.strokeStyle = '#ffd98f';
      ctx.lineWidth = Math.max(2, H * 0.07);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, H * 0.82);
      ctx.lineTo(0, H * 1.08);
      ctx.stroke();
      fillCircle(ctx, 0, H * 1.14, H * 0.09, '#e7b45c');
      ctx.restore();
    }
    const crownG = ctx.createLinearGradient(0, topY - H, 0, topY);
    crownG.addColorStop(0, '#4f7b68');
    crownG.addColorStop(1, '#2e5245');
    ctx.fillStyle = crownG;
    ctx.beginPath();
    ctx.moveTo(-H * 1.04, topY + H * 0.06);
    ctx.bezierCurveTo(-H * 1.08, topY - H * 0.72, -H * 0.52, topY - H * 1.02, 0, topY - H * 1.02);
    ctx.bezierCurveTo(H * 0.52, topY - H * 1.02, H * 1.08, topY - H * 0.72, H * 1.04, topY + H * 0.06);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(16,34,28,0.35)';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,244,220,0.22)';
    ctx.lineWidth = Math.max(1.6, H * 0.05);
    for (const off of [-H * 0.36, 0, H * 0.36]) {
      ctx.beginPath();
      ctx.moveTo(off - H * 0.12, topY - H * 0.86);
      ctx.lineTo(off + H * 0.12, topY - H * 0.2);
      ctx.stroke();
    }
    fillRounded(ctx, -H * 1.14, topY - H * 0.26, H * 2.28, H * 0.46, H * 0.23, fur);
    ctx.strokeStyle = 'rgba(140,104,70,0.32)';
    ctx.lineWidth = 1.6;
    roundedPath(ctx, -H * 1.14, topY - H * 0.26, H * 2.28, H * 0.46, H * 0.23);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(150,110,74,0.42)';
    ctx.lineWidth = Math.max(1.4, H * 0.04);
    for (let i = -4; i <= 4; i += 1) {
      ctx.beginPath();
      ctx.moveTo(i * H * 0.23, topY - H * 0.18);
      ctx.lineTo(i * H * 0.23 + H * 0.05, topY + H * 0.1);
      ctx.stroke();
    }
    drawStar(ctx, 0, topY - H * 0.02, H * 0.16, '#f2c15f', { inner: 0.46, points: 5, stroke: 'rgba(120,80,20,0.5)', lineWidth: 1.3 });
    ctx.restore();
  } else {
    /* Mũ chóp */
    const silk = ctx.createLinearGradient(-H * 0.82, 0, H * 0.82, 0);
    silk.addColorStop(0, '#333d5c');
    silk.addColorStop(0.45, '#1f2740');
    silk.addColorStop(1, '#11162a');
    fillRounded(ctx, -H * 0.84, topY - H * 1.5, H * 1.68, H * 1.56, H * 0.08, silk);
    ctx.fillStyle = '#f0b95d';
    ctx.fillRect(-H * 0.84, topY - H * 0.42, H * 1.68, H * 0.2);
    ctx.strokeStyle = 'rgba(255,255,255,0.20)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-H * 0.62, topY - H * 1.36);
    ctx.lineTo(-H * 0.62, topY - H * 0.48);
    ctx.stroke();
    fillRounded(ctx, -H * 0.16, topY - H * 0.42, H * 0.32, H * 0.2, 3, '#ffe6a6');
    ctx.strokeStyle = '#8a5a1c';
    ctx.lineWidth = 2;
    roundedPath(ctx, -H * 0.16, topY - H * 0.42, H * 0.32, H * 0.2, 3);
    ctx.stroke();
    const brim = ctx.createLinearGradient(0, topY - H * 0.14, 0, topY + H * 0.16);
    brim.addColorStop(0, '#3a4566');
    brim.addColorStop(1, '#141a2e');
    fillRounded(ctx, -H * 1.32, topY - H * 0.12, H * 2.64, H * 0.26, H * 0.13, brim);
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    fillRounded(ctx, -H * 1.16, topY - H * 0.08, H * 1.0, H * 0.06, 3, 'rgba(255,255,255,0.18)');
  }
  ctx.restore();
}

function drawHolly(ctx, x, y, s, withBerries = true) {
  ctx.save();
  ctx.translate(x, y);
  for (const [ang, len] of [[-0.5, 1], [0.2, 1.06], [-0.12, 0.95]]) {
    ctx.save();
    ctx.rotate(ang);
    const g = ctx.createLinearGradient(-s * 0.4, 0, s * 0.6, 0);
    g.addColorStop(0, '#2e8b5e');
    g.addColorStop(1, '#155c3c');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(s * 0.36 * len, 0, s * 0.42 * len, s * 0.17, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(8,42,26,0.5)';
    ctx.lineWidth = Math.max(1, s * 0.04);
    ctx.beginPath();
    ctx.moveTo(-s * 0.04, 0);
    ctx.lineTo(s * 0.74 * len, 0);
    ctx.stroke();
    ctx.restore();
  }
  if (withBerries) {
    for (const [bx, by] of [[-s * 0.06, s * 0.06], [s * 0.08, -s * 0.08], [s * 0.14, s * 0.14]]) {
      const berry = ctx.createRadialGradient(bx - s * 0.05, by - s * 0.05, 1, bx, by, s * 0.16);
      berry.addColorStop(0, '#ff7c86');
      berry.addColorStop(1, '#c41f3a');
      fillCircle(ctx, bx, by, s * 0.14, berry);
    }
  }
  ctx.restore();
}

function drawWings(ctx, spec) {
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(side * spec.m * 0.72, spec.my - 14);
    ctx.scale(side, 1);
    const grad = ctx.createLinearGradient(0, -50, 190, 30);
    grad.addColorStop(0, 'rgba(127,232,214,0.95)');
    grad.addColorStop(0.5, 'rgba(150,170,255,0.86)');
    grad.addColorStop(1, 'rgba(255,170,212,0.72)');
    ctx.fillStyle = grad;
    const feathers = [[176, -0.86, 15, -10], [158, -0.62, 18, 0], [136, -0.40, 17, 14], [106, -0.18, 15, 27]];
    for (const [len, ang, width, offset] of feathers) {
      ctx.save();
      ctx.translate(6, offset);
      ctx.rotate(ang);
      ctx.beginPath();
      ctx.ellipse(len * 0.55, 0, len * 0.55, width, 0, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.35)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(len * 0.15, 0);
      ctx.lineTo(len * 0.95, 0);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }
}

function drawExtraStarFriend(ctx, x, y, s) {
  ctx.save();
  const glow = ctx.createRadialGradient(x, y, 2, x, y, s * 2.6);
  glow.addColorStop(0, 'rgba(255,228,150,0.68)');
  glow.addColorStop(0.55, 'rgba(255,200,110,0.22)');
  glow.addColorStop(1, 'rgba(255,200,110,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, s * 2.6, 0, TAU);
  ctx.fill();
  const star = ctx.createLinearGradient(x - s, y - s, x + s, y + s);
  star.addColorStop(0, '#fff6cf');
  star.addColorStop(0.55, '#ffd772');
  star.addColorStop(1, '#f0a93c');
  drawStar(ctx, x, y, s, star, { inner: 0.5, points: 5, stroke: 'rgba(150,96,20,0.45)', lineWidth: 2 });
  fillCircle(ctx, x - s * 0.2, y - s * 0.02, s * 0.075, '#3a2412');
  fillCircle(ctx, x + s * 0.2, y - s * 0.02, s * 0.075, '#3a2412');
  ctx.strokeStyle = '#3a2412';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(x, y + s * 0.1, s * 0.16, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  drawSparkle(ctx, x - s * 1.2, y - s * 0.9, s * 0.26, '#fff4cc', 0.9);
  drawSparkle(ctx, x + s * 1.15, y + s * 0.7, s * 0.2, '#fff4cc', 0.8);
  ctx.restore();
}

function drawExtraCrystal(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, s * 2.4);
  glow.addColorStop(0, 'rgba(170,236,255,0.62)');
  glow.addColorStop(0.6, 'rgba(140,200,255,0.20)');
  glow.addColorStop(1, 'rgba(140,200,255,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, s * 2.4, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(232,250,255,0.96)';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (let i = 0; i < 6; i += 1) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 3);
    ctx.lineWidth = s * 0.13;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(s, 0);
    ctx.stroke();
    ctx.lineWidth = s * 0.09;
    for (const [at, len] of [[0.5, 0.3], [0.78, 0.2]]) {
      ctx.beginPath();
      ctx.moveTo(s * at, 0);
      ctx.lineTo(s * (at + len * 0.7), -s * len * 0.72);
      ctx.moveTo(s * at, 0);
      ctx.lineTo(s * (at + len * 0.7), s * len * 0.72);
      ctx.stroke();
    }
    ctx.restore();
  }
  fillCircle(ctx, 0, 0, s * 0.2, 'rgba(210,244,255,0.95)');
  ctx.strokeStyle = 'rgba(120,190,235,0.7)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, s * 0.2, 0, TAU);
  ctx.stroke();
  drawSparkle(ctx, s * 1.15, -s * 0.8, s * 0.24, '#e9faff', 0.9);
  ctx.restore();
}

function drawExtraBird(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  const body = ctx.createLinearGradient(-16, -22, 16, 6);
  body.addColorStop(0, '#7fb6f2');
  body.addColorStop(1, '#3a6dc0');
  /* Đuôi */
  ctx.strokeStyle = '#2d579c';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(10, -6);
  ctx.lineTo(27, -13);
  ctx.moveTo(11, -3);
  ctx.lineTo(28, -4);
  ctx.stroke();
  /* Thân */
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.ellipse(0, -8, 16, 12, -0.22, 0, TAU);
  ctx.fill();
  /* Bụng */
  ctx.fillStyle = '#ffd9a0';
  ctx.beginPath();
  ctx.ellipse(-2, -2, 10, 6, -0.15, 0, TAU);
  ctx.fill();
  /* Cánh */
  ctx.fillStyle = '#2f5ca8';
  ctx.beginPath();
  ctx.ellipse(4, -9, 10, 5.5, 0.42, 0, TAU);
  ctx.fill();
  /* Đầu */
  fillCircle(ctx, -12, -19, 9, '#5d95e0');
  ctx.fillStyle = '#ff9d3c';
  ctx.beginPath();
  ctx.moveTo(-20, -20);
  ctx.lineTo(-30, -17);
  ctx.lineTo(-20, -14);
  ctx.closePath();
  ctx.fill();
  fillCircle(ctx, -14, -21, 1.9, '#16213a');
  fillCircle(ctx, -14.6, -21.6, 0.7, '#ffffff');
  ctx.restore();
}

function drawExtraPenguin(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  /* Chân */
  ctx.fillStyle = '#f29a3c';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(side * 12, -2, 11, 5, 0, 0, TAU);
    ctx.fill();
  }
  /* Thân */
  const body = ctx.createLinearGradient(-28, -84, 28, 0);
  body.addColorStop(0, '#34415f');
  body.addColorStop(1, '#121a2e');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.ellipse(0, -42, 29, 42, 0, 0, TAU);
  ctx.fill();
  /* Cánh */
  ctx.fillStyle = '#1c2742';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(side * 28, -40, 7, 20, side * 0.35, 0, TAU);
    ctx.fill();
  }
  /* Bụng */
  const belly = ctx.createLinearGradient(0, -66, 0, 2);
  belly.addColorStop(0, '#ffffff');
  belly.addColorStop(1, '#e2e9f3');
  ctx.fillStyle = belly;
  ctx.beginPath();
  ctx.ellipse(0, -34, 18, 29, 0, 0, TAU);
  ctx.fill();
  /* Mắt + má */
  fillCircle(ctx, -9, -58, 3, '#16213a');
  fillCircle(ctx, 9, -58, 3, '#16213a');
  fillCircle(ctx, -9.8, -59, 1, '#ffffff');
  fillCircle(ctx, 8.2, -59, 1, '#ffffff');
  ctx.fillStyle = 'rgba(255,130,140,0.5)';
  fillCircle(ctx, -15, -51, 3.6, 'rgba(255,130,140,0.5)');
  fillCircle(ctx, 15, -51, 3.6, 'rgba(255,130,140,0.5)');
  /* Mỏ */
  ctx.fillStyle = '#f59b35';
  ctx.beginPath();
  ctx.moveTo(-6, -54);
  ctx.lineTo(0, -46);
  ctx.lineTo(6, -54);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawExtraSled(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = '#a8422f';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const off of [-20, 0]) {
    ctx.beginPath();
    ctx.moveTo(-56, off - 2);
    ctx.lineTo(44, off - 2);
    ctx.quadraticCurveTo(62, off - 2, 62, off - 16);
    ctx.stroke();
  }
  ctx.strokeStyle = '#7d2e20';
  ctx.lineWidth = 4;
  for (const px of [-38, -10, 20]) {
    ctx.beginPath();
    ctx.moveTo(px, -2);
    ctx.lineTo(px, -28);
    ctx.stroke();
  }
  const wood = ctx.createLinearGradient(0, -36, 0, -22);
  wood.addColorStop(0, '#f0b56c');
  wood.addColorStop(1, '#c27f3c');
  fillRounded(ctx, -52, -36, 100, 12, 5, wood);
  ctx.strokeStyle = 'rgba(90,50,20,0.4)';
  ctx.lineWidth = 1.5;
  for (const px of [-34, -12, 10, 32]) {
    ctx.beginPath();
    ctx.moveTo(px, -34);
    ctx.lineTo(px, -26);
    ctx.stroke();
  }
  /* Hộp quà nhỏ trên xe */
  fillRounded(ctx, -26, -66, 34, 30, 5, '#3d8f7c');
  ctx.fillStyle = '#ffd98f';
  ctx.fillRect(-12, -66, 6, 30);
  ctx.fillRect(-26, -54, 34, 6);
  ctx.beginPath();
  ctx.ellipse(-12, -69, 8, 5, -0.5, 0, TAU);
  ctx.ellipse(0, -69, 8, 5, 0.5, 0, TAU);
  ctx.fill();
  ctx.restore();
}

function drawExtraGiftSack(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  const sack = ctx.createLinearGradient(-40, -70, 40, 4);
  sack.addColorStop(0, '#d24852');
  sack.addColorStop(0.55, '#a52a3c');
  sack.addColorStop(1, '#701a2c');
  ctx.fillStyle = sack;
  ctx.beginPath();
  ctx.moveTo(-22, -60);
  ctx.quadraticCurveTo(-48, -30, -40, -4);
  ctx.quadraticCurveTo(-20, 8, 0, 4);
  ctx.quadraticCurveTo(24, 8, 42, -6);
  ctx.quadraticCurveTo(48, -34, 22, -60);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(60,10,24,0.4)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,220,180,0.28)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-28, -34);
  ctx.quadraticCurveTo(-32, -18, -22, -8);
  ctx.stroke();
  /* Miệng túi + dây buộc */
  fillRounded(ctx, -20, -70, 40, 16, 7, '#e7b45c');
  fillRounded(ctx, -24, -62, 48, 8, 4, '#f6d48f');
  drawSparkle(ctx, 2, -26, 11, '#ffe4a3', 0.9);
  drawSparkle(ctx, -16, -14, 6, '#ffe4a3', 0.7);
  ctx.restore();
}

function drawExtraCandyCane(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  /* Gậy kẹo hình móc câu, sọc đỏ vẽ bằng nét đứt trên cùng một đường */
  const path = () => {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -68);
    ctx.bezierCurveTo(0, -100, 36, -102, 38, -72);
    ctx.bezierCurveTo(39, -58, 30, -52, 22, -56);
  };
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#fff7ea';
  ctx.lineWidth = 13;
  path();
  ctx.stroke();
  ctx.strokeStyle = '#e33a4d';
  ctx.lineWidth = 13;
  ctx.setLineDash([11, 12]);
  path();
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = 'rgba(90,20,30,0.22)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-5, -6);
  ctx.lineTo(-5, -66);
  ctx.stroke();
  ctx.restore();
}

function drawExtraCocoa(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  /* Khói */
  ctx.strokeStyle = 'rgba(255,255,255,0.62)';
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  for (const [sx, len] of [[-7, 20], [5, 26]]) {
    ctx.beginPath();
    ctx.moveTo(sx, -40);
    ctx.bezierCurveTo(sx - 8, -46, sx + 8, -52, sx, -40 - len);
    ctx.stroke();
  }
  /* Quai cốc */
  ctx.strokeStyle = '#b23a35';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(18, -22, 11, -Math.PI * 0.5, Math.PI * 0.5);
  ctx.stroke();
  /* Thân cốc */
  const mug = ctx.createLinearGradient(-20, 0, 20, 0);
  mug.addColorStop(0, '#e2584f');
  mug.addColorStop(0.55, '#c03a36');
  mug.addColorStop(1, '#932825');
  fillRounded(ctx, -20, -42, 40, 40, 8, mug);
  /* Kem + ca cao */
  ctx.fillStyle = '#fff3e0';
  ctx.beginPath();
  ctx.ellipse(0, -42, 20, 6.5, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#6a3a26';
  ctx.beginPath();
  ctx.ellipse(0, -42, 15, 4.4, 0, 0, TAU);
  ctx.fill();
  /* Kẹo dẻo nhỏ */
  fillCircle(ctx, -5, -45, 4.2, '#fffaf0');
  fillCircle(ctx, 5, -44, 3.6, '#ffd0d8');
  ctx.restore();
}

function drawExtraBroom(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = '#8a5a30';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(16, -134);
  ctx.lineTo(-4, -16);
  ctx.stroke();
  /* Chổi */
  const straw = ctx.createLinearGradient(-30, -18, 14, 8);
  straw.addColorStop(0, '#f0c672');
  straw.addColorStop(1, '#b9832f');
  ctx.fillStyle = straw;
  ctx.beginPath();
  ctx.moveTo(-10, -18);
  ctx.lineTo(-34, 2);
  ctx.quadraticCurveTo(-12, 10, 16, 4);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(110,70,18,0.45)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 6; i += 1) {
    ctx.beginPath();
    ctx.moveTo(-6 + i * 2, -14);
    ctx.lineTo(-24 + i * 7, 2 + (i % 2));
    ctx.stroke();
  }
  ctx.strokeStyle = '#c6414b';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-13, -16);
  ctx.lineTo(9, -10);
  ctx.stroke();
  ctx.restore();
}

function drawExtraLantern(ctx, x, y, palette) {
  ctx.save();
  ctx.translate(x, y);
  const glow = ctx.createRadialGradient(0, 8, 2, 0, 8, 58);
  glow.addColorStop(0, 'rgba(255,214,130,0.70)');
  glow.addColorStop(0.5, 'rgba(255,170,90,0.25)');
  glow.addColorStop(1, 'rgba(255,170,90,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 8, 58, 0, TAU);
  ctx.fill();
  /* Dây treo */
  ctx.strokeStyle = '#c9a35a';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(0, -26);
  ctx.lineTo(0, -8);
  ctx.stroke();
  /* Nóc */
  ctx.fillStyle = '#8f2e38';
  ctx.beginPath();
  ctx.moveTo(-15, -8);
  ctx.lineTo(15, -8);
  ctx.lineTo(9, -16);
  ctx.lineTo(-9, -16);
  ctx.closePath();
  ctx.fill();
  /* Lồng kính */
  const glass = ctx.createLinearGradient(0, -8, 0, 26);
  glass.addColorStop(0, '#fff3c9');
  glass.addColorStop(0.5, '#ffc66d');
  glass.addColorStop(1, '#f08a3c');
  fillRounded(ctx, -11, -8, 22, 34, 8, glass);
  ctx.strokeStyle = '#8f2e38';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, -8);
  ctx.lineTo(0, 26);
  ctx.stroke();
  ctx.lineWidth = 2.4;
  roundedPath(ctx, -11, -8, 22, 34, 8);
  ctx.stroke();
  /* Đáy */
  fillRounded(ctx, -13, 25, 26, 7, 3, '#8f2e38');
  /* Điểm sáng */
  fillCircle(ctx, -3, 6, 4, 'rgba(255,255,255,0.85)');
  void palette;
  ctx.restore();
}

/* --- Phụ kiện miễn phí mới: máy ảnh, sách, tầm gửi, quả cầu tuyết ------------ */

function drawExtraCamera(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(20,28,70,0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 34, 6.5, 0, 0, TAU);
  ctx.fill();
  /* Dây đeo hai bên */
  ctx.strokeStyle = '#7a3b2a';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-30, -26);
  ctx.quadraticCurveTo(-49, -8, -26, -2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(30, -26);
  ctx.quadraticCurveTo(49, -8, 26, -2);
  ctx.stroke();
  /* Thân máy */
  const body = ctx.createLinearGradient(0, -42, 0, -4);
  body.addColorStop(0, '#3d4a6e');
  body.addColorStop(1, '#1a2238');
  fillRounded(ctx, -32, -42, 64, 38, 8, body);
  ctx.strokeStyle = 'rgba(10,14,30,0.5)';
  ctx.lineWidth = 1.6;
  roundedPath(ctx, -32, -42, 64, 38, 8);
  ctx.stroke();
  fillRounded(ctx, -30, -40, 60, 11, 5, '#5b3a2e');
  fillRounded(ctx, -13, -49, 26, 10, 4, '#2a3350');
  fillRounded(ctx, 18, -46, 10, 6, 2, '#ffd98f');
  /* Ống kính */
  fillCircle(ctx, 0, -23, 17, '#141a2c');
  const lens = ctx.createRadialGradient(-5, -29, 2, 0, -23, 15);
  lens.addColorStop(0, '#9fdcff');
  lens.addColorStop(0.45, '#2e5c9a');
  lens.addColorStop(1, '#0e1730');
  fillCircle(ctx, 0, -23, 14, lens);
  strokeCircle(ctx, 0, -23, 14, '#9aa8c8', 2.2);
  fillCircle(ctx, -5, -28, 3.4, 'rgba(255,255,255,0.85)');
  fillCircle(ctx, -17, -35, 2.6, '#ff6a6a');
  ctx.restore();
}

function drawExtraBook(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.1);
  ctx.fillStyle = 'rgba(20,28,70,0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 32, 6.5, 0, 0, TAU);
  ctx.fill();
  /* Ruột sách */
  fillRounded(ctx, -23, -47, 55, 46, 5, '#fff4dc');
  /* Bìa sách */
  const cover = ctx.createLinearGradient(-28, -52, 24, 0);
  cover.addColorStop(0, '#2a7684');
  cover.addColorStop(1, '#12384a');
  fillRounded(ctx, -28, -52, 54, 50, 5, cover);
  fillRounded(ctx, -28, -52, 11, 50, 4, '#0d2a38');
  ctx.strokeStyle = 'rgba(8,24,36,0.45)';
  ctx.lineWidth = 1.4;
  roundedPath(ctx, -28, -52, 54, 50, 5);
  ctx.stroke();
  /* Nhãn tên sách */
  fillRounded(ctx, -11, -42, 30, 20, 4, 'rgba(255,244,222,0.94)');
  ctx.fillStyle = '#1b4a5a';
  ctx.fillRect(-6, -36, 20, 3);
  ctx.fillRect(-6, -30, 13, 3);
  drawStar(ctx, 3, -12, 7, '#ffd772', { inner: 0.46, points: 5 });
  /* Kẹp dấu trang đỏ */
  ctx.fillStyle = '#e25a5f';
  ctx.fillRect(16, -57, 6, 18);
  ctx.restore();
}

function drawExtraMistletoe(ctx, x, y, len, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  /* Dây treo */
  ctx.strokeStyle = '#d7b877';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -Math.max(10, len));
  ctx.lineTo(0, -8);
  ctx.stroke();
  /* Nơ đỏ nhỏ trên dây */
  ctx.fillStyle = '#d8344a';
  ctx.beginPath();
  ctx.ellipse(-5, -13, 5.5, 3.6, -0.45, 0, TAU);
  ctx.ellipse(5, -13, 5.5, 3.6, 0.45, 0, TAU);
  ctx.fill();
  fillCircle(ctx, 0, -12, 3, '#f2c15f');
  /* Lá tầm gửi xanh mướt */
  const leaf = (ang, length, width) => {
    ctx.save();
    ctx.rotate(ang);
    const g = ctx.createLinearGradient(0, 0, length, 0);
    g.addColorStop(0, '#3aa06c');
    g.addColorStop(1, '#17603e');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(length * 0.55, 0, length * 0.55, width, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(8,50,30,0.45)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(2, 0);
    ctx.lineTo(length, 0);
    ctx.stroke();
    ctx.restore();
  };
  leaf(Math.PI * 0.82, 34, 9);
  leaf(Math.PI * 0.18, 34, 9);
  leaf(Math.PI * 0.5, 28, 8);
  /* Quả trắng */
  for (const [bx, by, br] of [[-7, 3, 4.4], [7, 4, 4.4], [0, 11, 4.8]]) {
    const g = ctx.createRadialGradient(bx - 1.5, by - 1.5, 0.6, bx, by, br);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(1, '#c9d6ee');
    fillCircle(ctx, bx, by, br, g);
  }
  drawSparkle(ctx, -21, -5, 5, '#fff3c4', 0.9);
  drawSparkle(ctx, 21, 0, 4, '#fff3c4', 0.85);
  ctx.restore();
}

function drawExtraSnowGlobe(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(20,28,70,0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 1, 30, 6, 0, 0, TAU);
  ctx.fill();
  /* Đế gỗ có biển vàng */
  const base = ctx.createLinearGradient(0, -14, 0, 0);
  base.addColorStop(0, '#c98f4c');
  base.addColorStop(1, '#7a4a22');
  ctx.fillStyle = base;
  ctx.beginPath();
  ctx.moveTo(-22, -2);
  ctx.lineTo(22, -2);
  ctx.lineTo(18, -14);
  ctx.lineTo(-18, -14);
  ctx.closePath();
  ctx.fill();
  fillRounded(ctx, -27, -4, 54, 8, 4, base);
  fillRounded(ctx, -14, -10, 28, 4, 2, '#f2c15f');
  /* Quả cầu kính */
  const g = ctx.createRadialGradient(-8, -42, 2, 0, -32, 28);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.35, '#bfe6ff');
  g.addColorStop(0.8, '#4f8fd0');
  g.addColorStop(1, '#234a86');
  fillCircle(ctx, 0, -32, 25, g);
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, -32, 24, 0, TAU);
  ctx.clip();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(0, -12, 23, 10, 0, 0, TAU);
  ctx.fill();
  /* Cây thông nhỏ + người tuyết tí hon bên trong */
  ctx.fillStyle = '#2a7a5c';
  ctx.beginPath();
  ctx.moveTo(6, -16);
  ctx.lineTo(13, -36);
  ctx.lineTo(20, -16);
  ctx.closePath();
  ctx.fill();
  fillCircle(ctx, -7, -18, 4.2, '#ffffff');
  fillCircle(ctx, -7, -24, 3.2, '#ffffff');
  ctx.fillStyle = '#e64961';
  ctx.fillRect(-10, -22, 6, 2);
  for (const [sx, sy, sr] of [[-12, -42, 2], [6, -47, 1.8], [15, -33, 2], [-16, -30, 1.6], [0, -38, 1.5]]) {
    fillCircle(ctx, sx, sy, sr, 'rgba(255,255,255,0.92)');
  }
  ctx.restore();
  strokeCircle(ctx, 0, -32, 25, 'rgba(230,246,255,0.78)', 2.4);
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, -32, 18, Math.PI * 1.08, Math.PI * 1.42);
  ctx.stroke();
  drawSparkle(ctx, 21, -52, 5, '#fff6da', 0.95);
  ctx.restore();
}

/* --- Phụ kiện mở khoá mới: nơ, nến, chuông, ô, giày trượt, cáo, thư, tháp quà - */

function drawExtraRibbon(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  const grad = ctx.createLinearGradient(-s, -s, s, s);
  grad.addColorStop(0, '#ffd98f');
  grad.addColorStop(0.45, '#f2a65a');
  grad.addColorStop(1, '#d2455c');
  /* Hai đuôi nơ */
  ctx.fillStyle = grad;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(side * s * 0.12, s * 0.12);
    ctx.quadraticCurveTo(side * s * 0.55, s * 0.55, side * s * 0.7, s * 0.98);
    ctx.lineTo(side * s * 0.36, s * 0.82);
    ctx.lineTo(side * s * 0.46, s * 1.08);
    ctx.quadraticCurveTo(side * s * 0.25, s * 0.62, 0, s * 0.2);
    ctx.closePath();
    ctx.fill();
  }
  /* Hai vòng nơ */
  for (const side of [-1, 1]) {
    const loop = ctx.createRadialGradient(side * s * 0.5, -s * 0.25, 2, side * s * 0.5, -s * 0.1, s * 0.72);
    loop.addColorStop(0, '#fff0c9');
    loop.addColorStop(0.5, '#f5ac62');
    loop.addColorStop(1, '#c93f58');
    ctx.fillStyle = loop;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(side * s * 0.36, -s * 0.72, side * s * 1.0, -s * 0.62, side * s * 0.96, -s * 0.06);
    ctx.bezierCurveTo(side * s * 0.92, s * 0.46, side * s * 0.3, s * 0.42, 0, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(110,30,40,0.32)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,244,214,0.6)';
    ctx.lineWidth = Math.max(1.4, s * 0.055);
    ctx.beginPath();
    ctx.moveTo(side * s * 0.22, -s * 0.12);
    ctx.quadraticCurveTo(side * s * 0.5, -s * 0.38, side * s * 0.76, -s * 0.22);
    ctx.stroke();
  }
  /* Nút thắt giữa */
  const knot = ctx.createRadialGradient(-s * 0.06, -s * 0.12, 1, 0, 0, s * 0.3);
  knot.addColorStop(0, '#fff2cf');
  knot.addColorStop(1, '#e07a4d');
  fillRounded(ctx, -s * 0.2, -s * 0.26, s * 0.4, s * 0.5, s * 0.16, knot);
  ctx.strokeStyle = 'rgba(110,30,40,0.32)';
  ctx.lineWidth = 1.3;
  roundedPath(ctx, -s * 0.2, -s * 0.26, s * 0.4, s * 0.5, s * 0.16);
  ctx.stroke();
  ctx.restore();
}

function drawExtraCandle(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(20,28,70,0.25)';
  ctx.beginPath();
  ctx.ellipse(0, 1, 20, 5, 0, 0, TAU);
  ctx.fill();
  /* Quầng lửa ấm */
  const glow = ctx.createRadialGradient(0, -62, 2, 0, -62, 54);
  glow.addColorStop(0, 'rgba(255,214,120,0.62)');
  glow.addColorStop(0.5, 'rgba(255,170,80,0.22)');
  glow.addColorStop(1, 'rgba(255,170,80,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, -62, 54, 0, TAU);
  ctx.fill();
  /* Chân nến đồng */
  const brass = ctx.createLinearGradient(-18, 0, 18, 0);
  brass.addColorStop(0, '#8a5a24');
  brass.addColorStop(0.5, '#f0c15a');
  brass.addColorStop(1, '#8a5a24');
  ctx.fillStyle = brass;
  ctx.beginPath();
  ctx.ellipse(0, -2, 18, 6, 0, 0, TAU);
  ctx.fill();
  fillRounded(ctx, -12, -8, 24, 8, 4, brass);
  /* Thân nến + sáp chảy */
  const wax = ctx.createLinearGradient(-10, 0, 10, 0);
  wax.addColorStop(0, '#fff3dc');
  wax.addColorStop(0.5, '#ffe3b8');
  wax.addColorStop(1, '#e8bd86');
  fillRounded(ctx, -10, -52, 20, 46, 7, wax);
  fillCircle(ctx, -7, -50, 5.5, '#fff0d2');
  fillCircle(ctx, 6, -48, 4.5, '#ffe9c4');
  fillCircle(ctx, -6, -42, 3.4, '#fff3da');
  fillCircle(ctx, 4, -38, 2.6, '#fff0d2');
  ctx.strokeStyle = 'rgba(150,100,50,0.35)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(0, -52);
  ctx.lineTo(0, -58);
  ctx.stroke();
  /* Ngọn lửa */
  const flame = ctx.createRadialGradient(0, -64, 1, 0, -64, 12);
  flame.addColorStop(0, '#fffbe0');
  flame.addColorStop(0.45, '#ffd65c');
  flame.addColorStop(1, '#f07a22');
  ctx.fillStyle = flame;
  ctx.beginPath();
  ctx.moveTo(0, -78);
  ctx.bezierCurveTo(8, -68, 7, -58, 0, -56);
  ctx.bezierCurveTo(-7, -58, -8, -68, 0, -78);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.beginPath();
  ctx.ellipse(0, -63, 2.2, 4.2, 0, 0, TAU);
  ctx.fill();
  drawSparkle(ctx, -20, -74, 4.5, '#ffe9a8', 0.9);
  drawSparkle(ctx, 19, -66, 3.6, '#ffe9a8', 0.85);
  ctx.restore();
}

function drawExtraBell(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  strokeCircle(ctx, 0, -24, 4.5, '#b8862e', 2.4);
  const gold = ctx.createLinearGradient(-16, -22, 16, 12);
  gold.addColorStop(0, '#fff3c0');
  gold.addColorStop(0.45, '#f2bf4e');
  gold.addColorStop(1, '#b57a22');
  ctx.fillStyle = gold;
  ctx.beginPath();
  ctx.moveTo(-9, -20);
  ctx.bezierCurveTo(-10, -8, -17, 0, -19, 8);
  ctx.quadraticCurveTo(0, 14, 19, 8);
  ctx.bezierCurveTo(17, 0, 10, -8, 9, -20);
  ctx.bezierCurveTo(6, -24, -6, -24, -9, -20);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(110,72,20,0.45)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  fillRounded(ctx, -20, 4, 40, 6, 3, '#ffe08f');
  ctx.strokeStyle = 'rgba(110,72,20,0.35)';
  ctx.lineWidth = 1.2;
  roundedPath(ctx, -20, 4, 40, 6, 3);
  ctx.stroke();
  fillCircle(ctx, 0, 14, 5, '#b57a22');
  fillCircle(ctx, -1.2, 12.6, 1.8, '#ffe6a6');
  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(-4, -8, 8, Math.PI * 0.85, Math.PI * 1.35);
  ctx.stroke();
  ctx.fillStyle = '#d93443';
  ctx.beginPath();
  ctx.ellipse(-5, -25, 5, 3.4, -0.5, 0, TAU);
  ctx.ellipse(5, -25, 5, 3.4, 0.5, 0, TAU);
  ctx.fill();
  fillCircle(ctx, 0, -24, 2.6, '#ffd98f');
  drawSparkle(ctx, 14, -20, 4, '#fff3c4', 0.9);
  ctx.restore();
}

/* --- Phụ kiện mở khoá mới (tiếp): ô, giày trượt, cáo cực quang, thư, tháp quà - */

function drawExtraUmbrella(ctx, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = 'rgba(20,28,70,0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 46, 8, 0, 0, TAU);
  ctx.fill();
  ctx.rotate(-0.13);
  /* Cán ô cắm xuống tuyết, ngọn vàng phía trên */
  ctx.strokeStyle = '#b88a45';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 4);
  ctx.lineTo(0, -150);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,228,176,0.55)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-1.4, -8);
  ctx.lineTo(-1.4, -140);
  ctx.stroke();
  fillCircle(ctx, 0, -172, 5.6, '#f2c15f');
  fillCircle(ctx, -1.6, -173.4, 1.8, 'rgba(255,248,220,0.9)');
  fillCircle(ctx, 0, 8, 12, '#f8fbff');
  /* Mái ô vòm với 6 múi xen kẽ đỏ - kem */
  const canopy = () => {
    ctx.beginPath();
    ctx.moveTo(-78, -86);
    ctx.bezierCurveTo(-70, -128, -38, -160, 0, -166);
    ctx.bezierCurveTo(38, -160, 70, -128, 78, -86);
    ctx.quadraticCurveTo(65, -64, 52, -86);
    ctx.quadraticCurveTo(39, -64, 26, -86);
    ctx.quadraticCurveTo(13, -64, 0, -86);
    ctx.quadraticCurveTo(-13, -64, -26, -86);
    ctx.quadraticCurveTo(-39, -64, -52, -86);
    ctx.quadraticCurveTo(-65, -64, -78, -86);
    ctx.closePath();
  };
  const base = ctx.createLinearGradient(0, -166, 0, -74);
  base.addColorStop(0, '#ef5567');
  base.addColorStop(1, '#bc243f');
  canopy();
  ctx.fillStyle = base;
  ctx.fill();
  ctx.save();
  ctx.clip();
  /* Các múi kem xen kẽ */
  const ribs = [-78, -52, -26, 0, 26, 52, 78];
  for (let i = 1; i < ribs.length - 1; i += 2) {
    const sx = ribs[i];
    const ex = ribs[i + 1];
    const mx = (sx + ex) / 2;
    ctx.fillStyle = 'rgba(255,241,218,0.94)';
    ctx.beginPath();
    ctx.moveTo(0, -168);
    ctx.quadraticCurveTo(sx * 0.5 + 4, -128, sx, -86);
    ctx.quadraticCurveTo(mx, -62, ex, -86);
    ctx.quadraticCurveTo(ex * 0.5 - 4, -128, 0, -168);
    ctx.closePath();
    ctx.fill();
  }
  /* Bóng đổ bên phải + vệt sáng bên trái */
  const shade = ctx.createLinearGradient(-78, 0, 78, 0);
  shade.addColorStop(0, 'rgba(255,255,255,0.14)');
  shade.addColorStop(0.45, 'rgba(255,255,255,0)');
  shade.addColorStop(1, 'rgba(48,8,38,0.30)');
  ctx.fillStyle = shade;
  ctx.fillRect(-84, -172, 168, 112);
  ctx.strokeStyle = 'rgba(92,22,40,0.32)';
  ctx.lineWidth = 2;
  for (const rx of ribs) {
    ctx.beginPath();
    ctx.moveTo(0, -168);
    ctx.quadraticCurveTo(rx * 0.52, -128, rx, -86);
    ctx.stroke();
  }
  /* Bông tuyết thêu giữa múi giữa */
  drawStar(ctx, 1, -116, 11, '#e2495b', { inner: 0.42, points: 6, stroke: 'rgba(255,240,214,0.85)', lineWidth: 1.6 });
  /* Tuyết đọng trên đỉnh ô */
  ctx.fillStyle = '#f8fbff';
  ctx.beginPath();
  ctx.moveTo(-32, -150);
  ctx.quadraticCurveTo(-18, -170, 0, -170);
  ctx.quadraticCurveTo(20, -170, 34, -148);
  ctx.quadraticCurveTo(20, -154, 12, -146);
  ctx.quadraticCurveTo(0, -158, -12, -146);
  ctx.quadraticCurveTo(-22, -156, -32, -150);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  canopy();
  ctx.strokeStyle = 'rgba(92,22,40,0.52)';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  /* Đầu mút cán ô */
  fillRounded(ctx, -4, -174, 8, 12, 4, '#d9a64d');
  ctx.restore();
}

function drawOneSkate(ctx, dx, dy, rot, s) {
  ctx.save();
  ctx.translate(dx, dy);
  ctx.rotate(rot);
  ctx.scale(s, s);
  /* Lưỡi trượt bằng thép */
  ctx.strokeStyle = 'rgba(16,24,52,0.32)';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-14, -4);
  ctx.lineTo(38, -4);
  ctx.quadraticCurveTo(52, -4, 54, -20);
  ctx.stroke();
  ctx.strokeStyle = '#e7f0fb';
  ctx.lineWidth = 4.4;
  ctx.beginPath();
  ctx.moveTo(-14, -5);
  ctx.lineTo(38, -5);
  ctx.quadraticCurveTo(52, -5, 54, -21);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-10, -6.4);
  ctx.lineTo(38, -6.4);
  ctx.stroke();
  /* Trụ đỡ lưỡi */
  ctx.fillStyle = '#7f93b4';
  ctx.fillRect(-8, -13, 6, 9);
  ctx.fillRect(26, -13, 6, 9);
  /* Đế giày */
  fillRounded(ctx, -18, -18, 54, 8, 3, '#34201a');
  /* Thân ủng da */
  const leather = ctx.createLinearGradient(-16, -76, 44, -16);
  leather.addColorStop(0, '#8a4a34');
  leather.addColorStop(0.5, '#6b3426');
  leather.addColorStop(1, '#48221b');
  ctx.fillStyle = leather;
  ctx.beginPath();
  ctx.moveTo(-16, -18);
  ctx.lineTo(-17, -64);
  ctx.quadraticCurveTo(-17, -76, -5, -76);
  ctx.lineTo(12, -74);
  ctx.lineTo(14, -44);
  ctx.quadraticCurveTo(38, -42, 44, -26);
  ctx.quadraticCurveTo(47, -18, 38, -18);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(34,14,12,0.5)';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  /* Mũi giày bóng + đường may */
  const cap = ctx.createRadialGradient(31, -31, 2, 32, -28, 18);
  cap.addColorStop(0, 'rgba(255,214,170,0.38)');
  cap.addColorStop(1, 'rgba(255,214,170,0)');
  ctx.fillStyle = cap;
  ctx.beginPath();
  ctx.arc(31, -29, 16, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,220,182,0.42)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(14, -42);
  ctx.quadraticCurveTo(16, -32, 14, -21);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-14, -28);
  ctx.quadraticCurveTo(6, -24, 18, -26);
  ctx.stroke();
  /* Viền lông ở cổ ủng */
  const fur = ctx.createLinearGradient(0, -86, 0, -66);
  fur.addColorStop(0, '#fffaf0');
  fur.addColorStop(1, '#e4cfb4');
  fillRounded(ctx, -21, -84, 36, 15, 7, fur);
  ctx.strokeStyle = 'rgba(140,104,72,0.36)';
  ctx.lineWidth = 1.4;
  roundedPath(ctx, -21, -84, 36, 15, 7);
  ctx.stroke();
  for (const fx of [-13, -5, 3, 10]) {
    ctx.beginPath();
    ctx.moveTo(fx, -80);
    ctx.lineTo(fx + 1, -70);
    ctx.stroke();
  }
  /* Dây buộc chéo */
  ctx.strokeStyle = '#fff0d8';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  for (const ly of [-64, -55, -46]) {
    ctx.beginPath();
    ctx.moveTo(-10, ly);
    ctx.lineTo(7, ly + 5);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(9, ly);
    ctx.lineTo(-9, ly + 5);
    ctx.stroke();
  }
  fillCircle(ctx, -10, -61, 2.4, '#f2c15f');
  fillCircle(ctx, 9, -58, 2.4, '#f2c15f');
  fillCircle(ctx, -10, -43, 2.4, '#f2c15f');
  fillCircle(ctx, 9, -42, 2.4, '#f2c15f');
  /* Dây da buộc hai giày */
  ctx.strokeStyle = '#b07a3c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-4, -82);
  ctx.quadraticCurveTo(-2, -98, 16, -96);
  ctx.stroke();
  ctx.restore();
}

function drawExtraSkates(ctx, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = 'rgba(20,28,70,0.28)';
  ctx.beginPath();
  ctx.ellipse(4, 2, 54, 8, 0, 0, TAU);
  ctx.fill();
  drawOneSkate(ctx, -22, -2, -0.09, 0.96);
  drawOneSkate(ctx, 14, -6, 0.12, 0.96);
  drawSparkle(ctx, -46, -52, 6, '#e8fbff', 0.9);
  drawSparkle(ctx, 52, -78, 5, '#e8fbff', 0.85);
  ctx.restore();
}

function drawExtraAuroraFox(ctx, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  /* Bóng đổ */
  ctx.fillStyle = 'rgba(20,28,70,0.3)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 46, 8, 0, 0, TAU);
  ctx.fill();
  /* Quầng cực quang phía sau */
  const aura = ctx.createRadialGradient(8, -56, 4, 8, -56, 88);
  aura.addColorStop(0, 'rgba(110,238,220,0.34)');
  aura.addColorStop(0.45, 'rgba(150,124,255,0.22)');
  aura.addColorStop(0.78, 'rgba(255,150,214,0.12)');
  aura.addColorStop(1, 'rgba(255,150,214,0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(8, -56, 88, 0, TAU);
  ctx.fill();
  /* Dải cực quang bay lượn */
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineCap = 'round';
  const wisp = (width, alpha, color, draw) => {
    ctx.strokeStyle = color;
    ctx.globalAlpha = alpha;
    ctx.lineWidth = width;
    draw();
    ctx.stroke();
  };
  wisp(9, 0.42, '#63ead9', () => {
    ctx.beginPath();
    ctx.moveTo(34, -26);
    ctx.bezierCurveTo(68, -48, 62, -92, 34, -112);
  });
  wisp(5, 0.5, '#c7b8ff', () => {
    ctx.beginPath();
    ctx.moveTo(36, -34);
    ctx.bezierCurveTo(60, -52, 54, -84, 38, -100);
  });
  wisp(7, 0.38, '#8f8cff', () => {
    ctx.beginPath();
    ctx.moveTo(-32, -30);
    ctx.bezierCurveTo(-66, -46, -68, -84, -46, -106);
  });
  wisp(4, 0.46, '#ffb2dd', () => {
    ctx.beginPath();
    ctx.moveTo(-34, -40);
    ctx.bezierCurveTo(-56, -54, -54, -80, -44, -94);
  });
  ctx.restore();
  /* Đuôi cáo lớn cuộn bên phải, nhuộm gradient cực quang */
  const tail = ctx.createLinearGradient(16, -40, 66, -78);
  tail.addColorStop(0, '#35bfb6');
  tail.addColorStop(0.42, '#6c7fe6');
  tail.addColorStop(0.76, '#b06fe8');
  tail.addColorStop(1, '#ff9fd2');
  ctx.fillStyle = tail;
  ctx.beginPath();
  ctx.moveTo(14, -14);
  ctx.bezierCurveTo(46, -2, 82, -30, 64, -70);
  ctx.bezierCurveTo(56, -92, 30, -96, 22, -72);
  ctx.bezierCurveTo(16, -54, 26, -34, 14, -14);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(18,26,74,0.3)';
  ctx.lineWidth = 2;
  ctx.stroke();
  /* Chóp đuôi trắng như tuyết */
  const tip = ctx.createLinearGradient(30, -72, 56, -94);
  tip.addColorStop(0, 'rgba(255,255,255,0.25)');
  tip.addColorStop(0.55, 'rgba(255,250,255,0.94)');
  tip.addColorStop(1, '#ffffff');
  ctx.fillStyle = tip;
  ctx.beginPath();
  ctx.moveTo(36, -84);
  ctx.bezierCurveTo(48, -94, 60, -86, 64, -70);
  ctx.bezierCurveTo(56, -78, 46, -80, 36, -84);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(22, -40);
  ctx.quadraticCurveTo(46, -42, 48, -66);
  ctx.stroke();
  /* Thân ngồi */
  const body = ctx.createLinearGradient(-28, -70, 28, -4);
  body.addColorStop(0, '#54ded0');
  body.addColorStop(0.55, '#7c8eea');
  body.addColorStop(1, '#8a63d8');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(-30, -2);
  ctx.bezierCurveTo(-40, -30, -28, -60, -11, -72);
  ctx.lineTo(11, -72);
  ctx.bezierCurveTo(30, -58, 39, -28, 29, -2);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(18,26,74,0.28)';
  ctx.lineWidth = 2;
  ctx.stroke();
  /* Ức trắng mềm */
  const chest = ctx.createLinearGradient(0, -64, 0, -18);
  chest.addColorStop(0, '#ffffff');
  chest.addColorStop(1, '#e6efff');
  ctx.fillStyle = chest;
  ctx.beginPath();
  ctx.ellipse(0, -40, 16, 25, 0, 0, TAU);
  ctx.fill();
  /* Hai chân trước với bàn chân trắng */
  for (const side of [-1, 1]) {
    const leg = ctx.createLinearGradient(0, -28, 0, 0);
    leg.addColorStop(0, side < 0 ? '#6fdcd6' : '#887fe6');
    leg.addColorStop(1, side < 0 ? '#47aebc' : '#655bbd');
    fillRounded(ctx, side * 10 - 6, -27, 12, 25, 6, leg);
    fillRounded(ctx, side * 10 - 7, -7, 14, 8, 4, '#f9fbff');
  }
  /* Hai tai nhọn phía sau đầu */
  for (const side of [-1, 1]) {
    const ear = ctx.createLinearGradient(side * 12, -122, side * 26, -88);
    ear.addColorStop(0, '#ff9fd2');
    ear.addColorStop(0.5, '#b777e4');
    ear.addColorStop(1, '#6e82e4');
    ctx.fillStyle = ear;
    ctx.beginPath();
    ctx.moveTo(side * 8, -98);
    ctx.lineTo(side * 25, -126);
    ctx.lineTo(side * 29, -92);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(18,26,74,0.32)';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,226,244,0.85)';
    ctx.beginPath();
    ctx.moveTo(side * 15, -100);
    ctx.lineTo(side * 23, -117);
    ctx.lineTo(side * 25, -98);
    ctx.closePath();
    ctx.fill();
  }
  /* Đầu cáo */
  const head = ctx.createLinearGradient(-24, -108, 24, -68);
  head.addColorStop(0, '#73e8dc');
  head.addColorStop(0.52, '#7fb4f0');
  head.addColorStop(1, '#9874e6');
  ctx.fillStyle = head;
  ctx.beginPath();
  ctx.moveTo(-25, -92);
  ctx.quadraticCurveTo(-29, -110, -10, -112);
  ctx.quadraticCurveTo(0, -114, 10, -112);
  ctx.quadraticCurveTo(29, -110, 25, -92);
  ctx.quadraticCurveTo(28, -76, 12, -70);
  ctx.quadraticCurveTo(0, -65, -12, -70);
  ctx.quadraticCurveTo(-28, -76, -25, -92);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(18,26,74,0.3)';
  ctx.lineWidth = 2;
  ctx.stroke();
  /* Má bờm trắng hai bên */
  for (const side of [-1, 1]) {
    ctx.fillStyle = 'rgba(255,250,255,0.9)';
    ctx.beginPath();
    ctx.moveTo(side * 20, -86);
    ctx.lineTo(side * 32, -78);
    ctx.lineTo(side * 21, -72);
    ctx.closePath();
    ctx.fill();
  }
  /* Mõm trắng + mũi đen + miệng cười */
  const muzzle = ctx.createLinearGradient(0, -88, 0, -66);
  muzzle.addColorStop(0, '#ffffff');
  muzzle.addColorStop(1, '#e4edff');
  ctx.fillStyle = muzzle;
  ctx.beginPath();
  ctx.ellipse(0, -78, 17, 12.5, 0, 0, TAU);
  ctx.fill();
  fillCircle(ctx, 0, -82, 5, '#1d2442');
  fillCircle(ctx, -1.6, -83.6, 1.6, 'rgba(255,255,255,0.75)');
  ctx.strokeStyle = '#252a4c';
  ctx.lineWidth = 1.8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -77);
  ctx.quadraticCurveTo(-4, -72, -8, -75);
  ctx.moveTo(0, -77);
  ctx.quadraticCurveTo(4, -72, 8, -75);
  ctx.stroke();
  /* Mắt to long lanh */
  for (const side of [-1, 1]) {
    fillCircle(ctx, side * 10.5, -94, 4.4, '#18203e');
    fillCircle(ctx, side * 10.5 - 1.4, -95.6, 1.7, '#ffffff');
    fillCircle(ctx, side * 10.5 + 1.5, -92.4, 0.9, 'rgba(255,255,255,0.65)');
    ctx.fillStyle = 'rgba(255,140,180,0.35)';
    ctx.beginPath();
    ctx.ellipse(side * 16.5, -86, 4.4, 2.6, 0, 0, TAU);
    ctx.fill();
  }
  /* Hạt sáng cực quang */
  drawSparkle(ctx, 54, -98, 8, '#b9fff4', 0.95);
  drawSparkle(ctx, -48, -82, 6.5, '#ffd0ef', 0.9);
  drawSparkle(ctx, -22, -124, 5, '#e7e0ff', 0.85);
  drawSparkle(ctx, 28, -16, 4.5, '#d9fff8', 0.8);
  ctx.restore();
}

function drawExtraLetter(ctx, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = 'rgba(20,28,70,0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 38, 7, 0, 0, TAU);
  ctx.fill();
  ctx.rotate(-0.12);
  /* Tờ thư thò ra phía sau */
  const paper = ctx.createLinearGradient(0, -86, 0, -42);
  paper.addColorStop(0, '#fffdf6');
  paper.addColorStop(1, '#f1e2c8');
  fillRounded(ctx, -27, -82, 54, 42, 4, paper);
  ctx.strokeStyle = 'rgba(146,106,68,0.35)';
  ctx.lineWidth = 1.4;
  roundedPath(ctx, -27, -82, 54, 42, 4);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(120,88,62,0.42)';
  ctx.lineWidth = 1.8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-17, -69);
  ctx.lineTo(15, -69);
  ctx.moveTo(-17, -62);
  ctx.lineTo(8, -62);
  ctx.stroke();
  /* Phong bì */
  const env = ctx.createLinearGradient(0, -58, 0, -10);
  env.addColorStop(0, '#fff7e6');
  env.addColorStop(0.6, '#f7e6c8');
  env.addColorStop(1, '#e6cba4');
  fillRounded(ctx, -38, -58, 76, 48, 5, env);
  ctx.strokeStyle = 'rgba(120,82,46,0.55)';
  ctx.lineWidth = 2;
  roundedPath(ctx, -38, -58, 76, 48, 5);
  ctx.stroke();
  /* Nếp gấp tam giác trên và hai cạnh dưới */
  ctx.strokeStyle = 'rgba(132,92,54,0.5)';
  ctx.lineWidth = 1.8;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-36, -55);
  ctx.lineTo(0, -31);
  ctx.lineTo(36, -55);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(132,92,54,0.3)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-36, -13);
  ctx.lineTo(-10, -33);
  ctx.moveTo(36, -13);
  ctx.lineTo(10, -33);
  ctx.stroke();
  /* Con dấu sáp đỏ với ngôi sao vàng */
  const wax = ctx.createRadialGradient(-2.5, -34.5, 1, 0, -32, 12);
  wax.addColorStop(0, '#f46770');
  wax.addColorStop(0.55, '#cf2d42');
  wax.addColorStop(1, '#951a30');
  fillCircle(ctx, 0, -32, 11.5, wax);
  strokeCircle(ctx, 0, -32, 11.5, 'rgba(90,12,28,0.42)', 1.6);
  drawStar(ctx, 0, -32, 6.4, '#ffd980', { inner: 0.46, points: 5, stroke: 'rgba(120,62,10,0.45)', lineWidth: 1 });
  fillCircle(ctx, -4.4, -37.4, 2.2, 'rgba(255,220,210,0.55)');
  /* Tem thư góc trên phải */
  fillRounded(ctx, 18, -55, 16, 18, 2, '#fffdf4');
  ctx.strokeStyle = '#4f88b8';
  ctx.lineWidth = 1.2;
  roundedPath(ctx, 18, -55, 16, 18, 2);
  ctx.stroke();
  drawStar(ctx, 26, -46, 5, '#4f88b8', { inner: 0.42, points: 6 });
  /* Nhánh nhựa ruồi nhỏ góc trái */
  drawHolly(ctx, -27, -51, 14, true);
  drawSparkle(ctx, 34, -68, 5, '#fff3cf', 0.9);
  ctx.restore();
}

function drawGiftBox(ctx, x, top, w, h, rot, colors, ribbon, pattern) {
  ctx.save();
  ctx.translate(x, top + h);
  ctx.rotate(rot);
  const hw = w / 2;
  const body = ctx.createLinearGradient(-hw, 0, hw, 0);
  body.addColorStop(0, colors[0]);
  body.addColorStop(0.55, colors[1]);
  body.addColorStop(1, colors[2]);
  fillRounded(ctx, -hw, -h, w, h, 6, body);
  ctx.strokeStyle = 'rgba(18,16,48,0.32)';
  ctx.lineWidth = 1.8;
  roundedPath(ctx, -hw, -h, w, h, 6);
  ctx.stroke();
  ctx.save();
  roundedPath(ctx, -hw, -h, w, h, 6);
  ctx.clip();
  if (pattern === 'dots') {
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    const step = Math.max(12, w * 0.19);
    let row = 0;
    for (let yy = -h + 9; yy < 0; yy += step) {
      for (let xx = -hw + 8 + (row % 2 ? step / 2 : 0); xx < hw; xx += step) {
        ctx.beginPath();
        ctx.arc(xx, yy, Math.max(2, step * 0.14), 0, TAU);
        ctx.fill();
      }
      row += 1;
    }
  } else if (pattern === 'stripes') {
    ctx.strokeStyle = 'rgba(255,255,255,0.24)';
    ctx.lineWidth = Math.max(3, w * 0.055);
    for (let xx = -hw - h; xx < hw + h; xx += Math.max(12, w * 0.17)) {
      ctx.beginPath();
      ctx.moveTo(xx, 0);
      ctx.lineTo(xx + h, -h);
      ctx.stroke();
    }
  }
  /* Nắp hộp */
  const lid = ctx.createLinearGradient(0, -h - 8, 0, -h + 8);
  lid.addColorStop(0, 'rgba(255,255,255,0.35)');
  lid.addColorStop(0.45, 'rgba(255,255,255,0.12)');
  lid.addColorStop(1, 'rgba(12,10,36,0.2)');
  ctx.fillStyle = lid;
  ctx.fillRect(-hw, -h - 6, w, 14);
  /* Dải ruy băng dọc */
  const vg = ctx.createLinearGradient(-7, 0, 7, 0);
  vg.addColorStop(0, ribbon[1]);
  vg.addColorStop(0.45, ribbon[0]);
  vg.addColorStop(1, ribbon[2]);
  ctx.fillStyle = vg;
  ctx.fillRect(-6, -h - 7, 12, h + 7);
  /* Dải ruy băng ngang */
  ctx.fillStyle = ribbon[0];
  ctx.fillRect(-hw, -h * 0.42 - 4, w, 9);
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  ctx.fillRect(-hw, -h * 0.42 - 4, w, 2.4);
  /* Vệt sáng giấy gói */
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.fillRect(-hw + 5, -h + 4, 5, h - 8);
  ctx.fillStyle = 'rgba(16,12,44,0.14)';
  ctx.fillRect(hw - 8, -h + 4, 5, h - 8);
  ctx.restore();
  /* Nơ trên nắp */
  const bowY = -h - 7;
  for (const side of [-1, 1]) {
    const loop = ctx.createLinearGradient(side * 4, bowY - 13, side * 19, bowY + 2);
    loop.addColorStop(0, ribbon[0]);
    loop.addColorStop(1, ribbon[1]);
    ctx.fillStyle = loop;
    ctx.beginPath();
    ctx.moveTo(0, bowY + 2);
    ctx.bezierCurveTo(side * 6, bowY - 17, side * 24, bowY - 15, side * 21, bowY - 2);
    ctx.bezierCurveTo(side * 19, bowY + 8, side * 7, bowY + 6, 0, bowY + 2);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(18,16,48,0.28)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(side * 6, bowY - 3);
    ctx.quadraticCurveTo(side * 12, bowY - 9, side * 17, bowY - 4);
    ctx.stroke();
  }
  fillRounded(ctx, -5, bowY - 6, 10, 11, 4, ribbon[0]);
  ctx.strokeStyle = 'rgba(18,16,48,0.3)';
  ctx.lineWidth = 1.2;
  roundedPath(ctx, -5, bowY - 6, 10, 11, 4);
  ctx.stroke();
  ctx.restore();
}

function drawExtraGiftTower(ctx, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = 'rgba(20,28,70,0.3)';
  ctx.beginPath();
  ctx.ellipse(2, 2, 60, 10, 0, 0, TAU);
  ctx.fill();
  /* Bốn hộp quà xếp chồng, mỗi hộp một tông màu + hoa văn riêng */
  drawGiftBox(ctx, 2, -46, 96, 46, -0.025,
    ['#3cb7b0', '#218b93', '#14586c'], ['#ffe7a8', '#f7c868', '#c78c2e'], 'dots');
  drawGiftBox(ctx, -3, -80, 76, 36, 0.035,
    ['#a862c4', '#7a3f9d', '#4c246d'], ['#ffd6e5', '#ff9eb5', '#d96387'], 'stripes');
  drawGiftBox(ctx, 3, -111, 58, 32, -0.03,
    ['#f0707b', '#d23f55', '#982039'], ['#fff3db', '#ffe2b0', '#d6a667'], 'dots');
  drawGiftBox(ctx, -1, -136, 36, 26, 0.02,
    ['#ffe089', '#f2b94d', '#c98627'], ['#7be3d6', '#2aa8a8', '#156b7c'], 'stripes');
  /* Ngôi sao vàng trên đỉnh tháp */
  const sx = -1;
  const sy = -180;
  const glow = ctx.createRadialGradient(sx, sy, 1, sx, sy, 20);
  glow.addColorStop(0, 'rgba(255,229,140,0.8)');
  glow.addColorStop(1, 'rgba(255,229,140,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(sx, sy, 20, 0, TAU);
  ctx.fill();
  drawStar(ctx, sx, sy, 12, '#ffe27a', { inner: 0.46, points: 5, stroke: '#b47c22', lineWidth: 1.6 });
  fillCircle(ctx, sx - 3, sy - 3.6, 2, 'rgba(255,255,255,0.85)');
  drawSparkle(ctx, 48, -152, 6, '#fff3cf', 0.9);
  drawSparkle(ctx, -48, -118, 5, '#fff3cf', 0.85);
  drawSparkle(ctx, 36, -64, 4.5, '#ffe6ae', 0.8);
  ctx.restore();
}

/* --- 16 phụ kiện đồ chơi / chibi mới (miễn phí, không khoá) ---------------- */

function drawExtraGingerbread(ctx, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = 'rgba(20,28,70,0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 26, 5.5, 0, 0, TAU);
  ctx.fill();
  const dough = ctx.createLinearGradient(-16, -56, 18, -4);
  dough.addColorStop(0, '#e6aa68');
  dough.addColorStop(1, '#b9743a');
  ctx.strokeStyle = '#a8642e';
  ctx.lineCap = 'round';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-12, -30);
  ctx.lineTo(-24, -18);
  ctx.moveTo(12, -30);
  ctx.lineTo(24, -18);
  ctx.moveTo(-7, -8);
  ctx.lineTo(-9, 2);
  ctx.moveTo(7, -8);
  ctx.lineTo(9, 2);
  ctx.stroke();
  fillRounded(ctx, -15, -42, 30, 34, 12, dough);
  fillCircle(ctx, 0, -50, 14, dough);
  ctx.strokeStyle = '#fff7ec';
  ctx.lineWidth = 2.4;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(side * 13, -34);
    ctx.lineTo(side * 20, -22);
    ctx.moveTo(side * 9, -5);
    ctx.lineTo(side * 10, 1);
    ctx.stroke();
  }
  fillCircle(ctx, -5, -53, 2.1, '#2a1608');
  fillCircle(ctx, 5, -53, 2.1, '#2a1608');
  ctx.beginPath();
  ctx.arc(0, -50, 6, 0.2 * Math.PI, 0.8 * Math.PI);
  ctx.stroke();
  fillCircle(ctx, 0, -33, 3, '#d6394f');
  fillCircle(ctx, 0, -23, 3, '#1f8f6a');
  ctx.restore();
}

function drawExtraMiniDeer(ctx, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = 'rgba(20,28,70,0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 28, 5.5, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#7a4a28';
  ctx.lineCap = 'round';
  ctx.lineWidth = 5;
  for (const dx of [-13, 11]) {
    ctx.beginPath();
    ctx.moveTo(dx, -16);
    ctx.lineTo(dx, 1);
    ctx.stroke();
  }
  ctx.fillStyle = '#2e1d12';
  for (const dx of [-13, 11]) fillCircle(ctx, dx, 1, 3.4, '#2e1d12');
  const coat = ctx.createLinearGradient(-20, -36, 18, 0);
  coat.addColorStop(0, '#cf9660');
  coat.addColorStop(1, '#a86b3c');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.ellipse(0, -22, 19, 12, -0.08, 0, TAU);
  ctx.fill();
  fillCircle(ctx, -16, -28, 4.5, '#f8ead2');
  ctx.fillStyle = '#b87844';
  fillRounded(ctx, -8, -44, 12, 20, 6, '#b87844');
  fillCircle(ctx, -10, -50, 11, '#c98e58');
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(-10 + side * 11, -58, 4.5, 8, side * 0.5, 0, TAU);
    ctx.fillStyle = '#a86b3c';
    ctx.fill();
    ctx.strokeStyle = '#e3b584';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-10 + side * 5, -60);
    ctx.lineTo(-10 + side * 8, -74);
    ctx.moveTo(-10 + side * 7, -68);
    ctx.lineTo(-10 + side * 13, -70);
    ctx.moveTo(-10 + side * 5, -64);
    ctx.lineTo(-10 + side * 1, -70);
    ctx.stroke();
  }
  fillCircle(ctx, -13, -53, 2, '#1b2236');
  fillCircle(ctx, -6, -53, 2, '#1b2236');
  fillCircle(ctx, -20, -48, 4, '#ff5068');
  fillCircle(ctx, -21, -49.5, 1.3, 'rgba(255,255,255,0.85)');
  ctx.strokeStyle = '#d3263f';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(-9, -42, 7, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  fillCircle(ctx, -10, -35, 3, '#efb93c');
  ctx.restore();
}

function drawExtraSnowBuddy(ctx, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = 'rgba(20,28,70,0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 24, 5.5, 0, 0, TAU);
  ctx.fill();
  strokeCircle(ctx, 0, -16, 16, '#c5d6ec', 2);
  fillCircle(ctx, 0, -16, 16, '#f8fbff');
  fillCircle(ctx, 0, -40, 11.5, '#f8fbff');
  fillCircle(ctx, 0, -56, 9, '#f8fbff');
  ctx.strokeStyle = '#8a5a30';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-10, -40);
  ctx.lineTo(-22, -48);
  ctx.moveTo(-18, -46);
  ctx.lineTo(-22, -40);
  ctx.moveTo(10, -40);
  ctx.lineTo(22, -48);
  ctx.moveTo(18, -46);
  ctx.lineTo(22, -40);
  ctx.stroke();
  fillRounded(ctx, -10, -74, 20, 4, 2, '#26304a');
  fillRounded(ctx, -7, -90, 14, 16, 3, '#33405f');
  fillRounded(ctx, -7, -82, 14, 4, 2, '#d3263f');
  ctx.strokeStyle = '#d3263f';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(0, -49, 10, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  fillRounded(ctx, 5, -48, 5, 14, 2.5, '#b01d34');
  fillCircle(ctx, -3.5, -58, 1.6, '#1b2236');
  fillCircle(ctx, 3.5, -58, 1.6, '#1b2236');
  ctx.fillStyle = '#ff9a3c';
  ctx.beginPath();
  ctx.moveTo(0, -55);
  ctx.lineTo(10, -52);
  ctx.lineTo(0, -50);
  ctx.closePath();
  ctx.fill();
  fillCircle(ctx, 0, -24, 1.8, '#1b2236');
  fillCircle(ctx, 0, -16, 1.8, '#1b2236');
  fillCircle(ctx, 0, -8, 1.8, '#1b2236');
  ctx.restore();
}

function drawExtraMusicBox(ctx, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = 'rgba(20,28,70,0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 30, 5.5, 0, 0, TAU);
  ctx.fill();
  strokeCircle(ctx, 0, -104, 16, 'rgba(255,233,168,0.35)', 1.5);
  const notes = [[-12, -90, 1], [8, -102, 0.85], [-2, -114, 0.7]];
  for (const [nx, ny, ns] of notes) {
    ctx.save();
    ctx.translate(nx, ny);
    ctx.scale(ns, ns);
    ctx.fillStyle = '#ffe08a';
    ctx.beginPath();
    ctx.ellipse(0, 0, 5, 3.6, -0.4, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#ffe08a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(4.5, -1);
    ctx.lineTo(4.5, -16);
    ctx.lineTo(12, -12);
    ctx.stroke();
    ctx.restore();
  }
  fillRounded(ctx, -26, -26, 52, 26, 5, '#d95d7c');
  fillRounded(ctx, -27, -33, 54, 9, 4, '#f7a1b8');
  fillRounded(ctx, -25, -44, 50, 8, 4, '#8f2a4c');
  ctx.strokeStyle = '#efb93c';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-22, -40);
  ctx.lineTo(22, -40);
  ctx.stroke();
  fillRounded(ctx, -4, -28, 8, 9, 2, '#ffd166');
  fillCircle(ctx, 0, -14, 7, '#ffe9a8');
  drawStar(ctx, 0, -14, 5.5, '#efb93c', { inner: 0.45, points: 5 });
  ctx.strokeStyle = '#efb93c';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(26, -17);
  ctx.lineTo(34, -17);
  ctx.lineTo(34, -9);
  ctx.stroke();
  fillCircle(ctx, 34, -9, 3.2, '#efb93c');
  ctx.restore();
}

function drawExtraPaperLantern(ctx, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  const glow = ctx.createRadialGradient(0, -78, 2, 0, -78, 46);
  glow.addColorStop(0, 'rgba(255,196,112,0.62)');
  glow.addColorStop(1, 'rgba(255,150,80,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, -78, 46, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#8a5a30';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 2);
  ctx.lineTo(0, -126);
  ctx.stroke();
  fillRounded(ctx, -17, -104, 34, 44, 15, '#e2584f');
  const body = ctx.createLinearGradient(0, -104, 0, -60);
  body.addColorStop(0, '#ffd08a');
  body.addColorStop(0.5, '#ff9a52');
  body.addColorStop(1, '#d9384f');
  fillRounded(ctx, -14, -101, 28, 38, 13, body);
  ctx.strokeStyle = 'rgba(255,235,180,0.75)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(0, -101);
  ctx.lineTo(0, -63);
  ctx.moveTo(-9, -97);
  ctx.quadraticCurveTo(-11, -82, -9, -67);
  ctx.moveTo(9, -97);
  ctx.quadraticCurveTo(11, -82, 9, -67);
  ctx.stroke();
  fillRounded(ctx, -12, -112, 24, 9, 3, '#8f2e38');
  fillRounded(ctx, -11, -65, 22, 7, 3, '#8f2e38');
  fillCircle(ctx, 0, -117, 3.4, '#efb93c');
  ctx.strokeStyle = '#efb93c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -58);
  ctx.lineTo(0, -46);
  ctx.stroke();
  fillCircle(ctx, 0, -44, 3, '#ff6b7f');
  ctx.restore();
}

function drawExtraOwl(ctx, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = 'rgba(20,28,70,0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 22, 5.5, 0, 0, TAU);
  ctx.fill();
  for (const side of [-1, 1]) {
    ctx.fillStyle = '#4a3326';
    ctx.beginPath();
    ctx.ellipse(side * 19, -24, 6.5, 17, side * 0.25, 0, TAU);
    ctx.fill();
  }
  const coat = ctx.createLinearGradient(0, -52, 0, 0);
  coat.addColorStop(0, '#9a7252');
  coat.addColorStop(1, '#6b4a34');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.ellipse(0, -24, 19, 24, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#fff2da';
  ctx.beginPath();
  ctx.ellipse(0, -18, 12, 15, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#d9bf9a';
  ctx.lineWidth = 1.6;
  for (const [fx, fy] of [[-6, -16], [5, -12], [-2, -9], [6, -21], [-7, -24]]) {
    ctx.beginPath();
    ctx.arc(fx, fy, 3.2, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }
  for (const side of [-1, 1]) {
    fillCircle(ctx, side * 8, -34, 8.5, '#fff7e8');
    fillCircle(ctx, side * 8, -34, 5.6, '#ffb62e');
    fillCircle(ctx, side * 8, -34, 2.6, '#1b1a22');
    fillCircle(ctx, side * 8 - 1.6, -35.6, 1.2, '#ffffff');
    ctx.fillStyle = '#5b3d2a';
    ctx.beginPath();
    ctx.moveTo(side * 6, -52);
    ctx.lineTo(side * 12, -62);
    ctx.lineTo(side * 14, -50);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffb62e';
    ctx.beginPath();
    ctx.ellipse(side * 11, -4, 5.5, 3, side * 0.2, 0, TAU);
    ctx.fill();
  }
  ctx.fillStyle = '#ff9a2e';
  ctx.beginPath();
  ctx.moveTo(-3.5, -31);
  ctx.lineTo(3.5, -31);
  ctx.lineTo(0, -24);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawExtraShootingStar(ctx, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  const trail = ctx.createLinearGradient(0, 0, 92, 66);
  trail.addColorStop(0, 'rgba(255,233,150,0.95)');
  trail.addColorStop(0.45, 'rgba(150,225,255,0.55)');
  trail.addColorStop(1, 'rgba(190,150,255,0)');
  ctx.strokeStyle = trail;
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(8, 6);
  ctx.quadraticCurveTo(48, 28, 96, 70);
  ctx.stroke();
  ctx.lineWidth = 2.4;
  ctx.strokeStyle = 'rgba(255,255,255,0.7)';
  ctx.beginPath();
  ctx.moveTo(6, -2);
  ctx.quadraticCurveTo(44, 14, 86, 50);
  ctx.stroke();
  const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 34);
  glow.addColorStop(0, 'rgba(255,233,150,0.8)');
  glow.addColorStop(1, 'rgba(255,233,150,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, 34, 0, TAU);
  ctx.fill();
  drawStar(ctx, 0, 0, 19, '#ffe27a', { inner: 0.46, points: 5, stroke: '#c58f2a', lineWidth: 1.6 });
  fillCircle(ctx, 0, -2, 9.5, '#fff6cf');
  fillCircle(ctx, -3.8, -3, 1.9, '#3a2412');
  fillCircle(ctx, 3.8, -3, 1.9, '#3a2412');
  ctx.strokeStyle = '#3a2412';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(0, 0, 3.3, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  fillCircle(ctx, -6.4, 1.2, 1.6, 'rgba(255,150,170,0.7)');
  fillCircle(ctx, 6.4, 1.2, 1.6, 'rgba(255,150,170,0.7)');
  drawSparkle(ctx, -34, 12, 5, '#fff3cf', 0.9);
  drawSparkle(ctx, 26, 42, 4.5, '#c8f6ff', 0.85);
  drawSparkle(ctx, 56, 8, 4, '#ffe6fb', 0.8);
  ctx.restore();
}

function drawExtraMittens(ctx, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = 'rgba(20,28,70,0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 30, 5.5, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#f3e3c8';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-14, -30);
  ctx.quadraticCurveTo(0, -46, 14, -30);
  ctx.stroke();
  const pairs = [[-15, -0.24, '#ff7d92', '#e2415c', '#8f1a34', -1], [15, 0.24, '#4fc7a4', '#1f8f6e', '#0e5441', 1]];
  for (const [ox, rot, hi, mid, dark, side] of pairs) {
    ctx.save();
    ctx.translate(ox, -18);
    ctx.rotate(rot);
    const body = ctx.createLinearGradient(-12, -16, 12, 16);
    body.addColorStop(0, hi);
    body.addColorStop(1, mid);
    fillRounded(ctx, -11, -8, 22, 26, 10, body);
    fillCircle(ctx, side * 11, 6, 7, side < 0 ? hi : mid);
    fillRounded(ctx, -11, -16, 22, 10, 4, '#fff3e2');
    ctx.strokeStyle = dark;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-10, -11);
    ctx.lineTo(10, -11);
    ctx.stroke();
    fillCircle(ctx, -3, 6, 2, 'rgba(255,255,255,0.5)');
    fillCircle(ctx, 4, 9, 1.6, 'rgba(255,255,255,0.45)');
    fillCircle(ctx, 1, 2, 1.6, 'rgba(255,255,255,0.45)');
    ctx.restore();
  }
  ctx.restore();
}

function drawExtraStocking(ctx, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = 'rgba(20,28,70,0.28)';
  ctx.beginPath();
  ctx.ellipse(2, 2, 25, 5.5, 0, 0, TAU);
  ctx.fill();
  /* Quà thò ra miệng tất */
  fillRounded(ctx, -17, -44, 16, 14, 3, '#2f9e7a');
  fillRounded(ctx, -9, -43, 4, 13, 1.5, '#ffd166');
  fillRounded(ctx, -5, -41, 15, 12, 3, '#efb93c');
  fillRounded(ctx, 0, -40, 4, 11, 1.5, '#d6394f');
  const sock = ctx.createLinearGradient(-18, -34, 18, 0);
  sock.addColorStop(0, '#f0526b');
  sock.addColorStop(1, '#b81c34');
  fillRounded(ctx, -15, -34, 28, 32, 9, sock);
  ctx.save();
  ctx.translate(8, -6);
  ctx.rotate(-0.1);
  fillRounded(ctx, -9, -5, 26, 16, 8, '#d3263f');
  fillCircle(ctx, 14, 2, 7.5, '#fff7ee');
  ctx.restore();
  ctx.fillStyle = '#fff7ee';
  for (let i = 0; i < 4; i += 1) fillCircle(ctx, -13 + i * 7.4, -34, 6.2, '#fff7ee');
  fillRounded(ctx, -17, -40, 32, 8, 4, '#fff7ee');
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-8, -22);
  ctx.lineTo(-4, -22);
  ctx.moveTo(2, -14);
  ctx.lineTo(6, -14);
  ctx.stroke();
  ctx.restore();
}

function drawExtraCupcake(ctx, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = 'rgba(20,28,70,0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 26, 5.5, 0, 0, TAU);
  ctx.fill();
  /* Giấy bọc sọc xanh */
  ctx.fillStyle = '#4fa8d8';
  ctx.beginPath();
  ctx.moveTo(-20, -8);
  ctx.lineTo(20, -8);
  ctx.lineTo(15, -34);
  ctx.lineTo(-15, -34);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#a8e0f6';
  ctx.lineWidth = 2.4;
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath();
    ctx.moveTo(i * 7.2, -9);
    ctx.lineTo(i * 5.4, -33);
    ctx.stroke();
  }
  /* Kem xoắn ốc hồng */
  fillCircle(ctx, -9, -44, 12, '#ffd0de');
  fillCircle(ctx, 9, -44, 12, '#ffc2d3');
  fillCircle(ctx, 0, -52, 11, '#fff0f5');
  fillCircle(ctx, 0, -62, 6, '#ffd0de');
  fillRounded(ctx, -17, -38, 34, 9, 5, '#ffb8cb');
  /* Anh đào + lá */
  ctx.strokeStyle = '#3d8f4a';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(1, -67);
  ctx.quadraticCurveTo(8, -78, 14, -74);
  ctx.stroke();
  fillCircle(ctx, 0, -70, 5.6, '#ff5068');
  fillCircle(ctx, -1.8, -72, 1.6, 'rgba(255,255,255,0.85)');
  /* Hạt đường nhiều màu */
  for (const [cx, cy, col] of [[-11, -46, '#ffd166'], [10, -48, '#5fd3c4'], [-3, -54, '#b06bff'], [6, -38, '#ff8a5c']]) {
    fillCircle(ctx, cx, cy, 1.8, col);
  }
  ctx.restore();
}

function drawExtraToyDrum(ctx, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = 'rgba(20,28,70,0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 27, 5.5, 0, 0, TAU);
  ctx.fill();
  ctx.save();
  ctx.translate(-16, -18);
  ctx.rotate(-0.9);
  ctx.strokeStyle = '#e3b584';
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 14);
  ctx.lineTo(0, -26);
  ctx.stroke();
  fillCircle(ctx, 0, -29, 4.4, '#fff3df');
  ctx.restore();
  const shell = ctx.createLinearGradient(-22, 0, 22, 0);
  shell.addColorStop(0, '#b81c34');
  shell.addColorStop(0.5, '#e0354d');
  shell.addColorStop(1, '#a5162c');
  ctx.fillStyle = shell;
  ctx.beginPath();
  ctx.moveTo(-22, -38);
  ctx.lineTo(-22, -12);
  ctx.quadraticCurveTo(0, -4, 22, -12);
  ctx.lineTo(22, -38);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fff3dc';
  ctx.beginPath();
  ctx.ellipse(0, -38, 22, 7, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#efb93c';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(0, -38, 22, 7, 0, 0, TAU);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(0, -12, 22, 7, 0.06, 0, Math.PI);
  ctx.stroke();
  ctx.strokeStyle = '#ffe6a8';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  for (let i = -4; i <= 4; i += 1) {
    const dx = i * 4.2;
    ctx.lineTo(dx, -24 + (i % 2 ? -5 : 5));
  }
  ctx.stroke();
  drawStar(ctx, 0, -24, 5, '#ffe6a8', { inner: 0.45, points: 5 });
  ctx.save();
  ctx.translate(16, -18);
  ctx.rotate(0.9);
  ctx.strokeStyle = '#e3b584';
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 14);
  ctx.lineTo(0, -26);
  ctx.stroke();
  fillCircle(ctx, 0, -29, 4.4, '#fff3df');
  ctx.restore();
  ctx.restore();
}

function drawExtraNutcracker(ctx, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = 'rgba(20,28,70,0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 22, 5.5, 0, 0, TAU);
  ctx.fill();
  /* Ủng + chân */
  fillRounded(ctx, -11, -9, 10, 10, 3, '#1c1c26');
  fillRounded(ctx, 1, -9, 10, 10, 3, '#1c1c26');
  fillRounded(ctx, -10, -26, 8, 18, 3, '#fff6ea');
  fillRounded(ctx, 2, -26, 8, 18, 3, '#fff6ea');
  /* Áo xanh + đai vàng */
  const coat = ctx.createLinearGradient(-16, -58, 16, -20);
  coat.addColorStop(0, '#4f86e0');
  coat.addColorStop(1, '#2f5fb8');
  fillRounded(ctx, -15, -58, 30, 35, 6, coat);
  fillRounded(ctx, -15, -40, 30, 5, 2, '#efb93c');
  fillRounded(ctx, -3, -41, 6, 7, 1.5, '#ffe08a');
  for (const by of [-52, -33, -27]) fillCircle(ctx, 0, by, 2, '#ffe08a');
  for (const side of [-1, 1]) {
    fillRounded(ctx, side * 15 - 5, -57, 15, 7, 3, '#efb93c');
    ctx.strokeStyle = side < 0 ? '#2f5fb8' : '#4f86e0';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(side * 17, -52);
    ctx.lineTo(side * 21, -34);
    ctx.stroke();
    fillCircle(ctx, side * 21, -32, 4.5, '#fff6ea');
  }
  /* Đầu + ria + mũ chóp đen */
  fillCircle(ctx, 0, -68, 12, '#f6c9a4');
  fillRounded(ctx, -12, -70, 24, 14, 6, '#fff6ea');
  fillCircle(ctx, -4.5, -72, 1.8, '#1c1c26');
  fillCircle(ctx, 4.5, -72, 1.8, '#1c1c26');
  fillCircle(ctx, -8, -65, 2.4, 'rgba(239,107,124,0.65)');
  fillCircle(ctx, 8, -65, 2.4, 'rgba(239,107,124,0.65)');
  fillRounded(ctx, -13, -82, 26, 5, 2, '#1c1c26');
  fillRounded(ctx, -10, -106, 20, 25, 3, '#23232f');
  fillRounded(ctx, -10, -94, 20, 4, 2, '#efb93c');
  drawStar(ctx, 0, -100, 5, '#ffe08a', { inner: 0.45, points: 5 });
  /* Quyền trượng */
  ctx.strokeStyle = '#efb93c';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-22, -2);
  ctx.lineTo(-22, -84);
  ctx.stroke();
  drawStar(ctx, -22, -90, 7, '#ffe9a8', { inner: 0.45, points: 5, stroke: '#b47c22', lineWidth: 1.2 });
  ctx.restore();
}

function drawExtraGingerHouse(ctx, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = 'rgba(20,28,70,0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 3, 52, 8, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#8f5527';
  ctx.fillRect(24, -86, 10, 26);
  fillCircle(ctx, 29, -90, 5, '#ffffff');
  fillCircle(ctx, 36, -98, 3.6, 'rgba(255,255,255,0.8)');
  const wall = ctx.createLinearGradient(0, -52, 0, 0);
  wall.addColorStop(0, '#c07a40');
  wall.addColorStop(1, '#9a5a2c');
  fillRounded(ctx, -38, -52, 76, 54, 4, wall);
  /* Mái kem phủ tuyết */
  ctx.fillStyle = '#fff6ec';
  ctx.beginPath();
  ctx.moveTo(-46, -48);
  ctx.lineTo(0, -92);
  ctx.lineTo(46, -48);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#f1d6dc';
  ctx.lineWidth = 2;
  for (const [px, py] of [[-38, -50], [-28, -56], [-18, -64], [-8, -72], [4, -72], [14, -64], [24, -56], [36, -50]]) {
    ctx.beginPath();
    ctx.arc(px, py + 4, 5.5, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.stroke();
  }
  /* Cửa + cửa sổ sáng đèn + kẹo màu */
  fillRounded(ctx, -8, -28, 16, 28, 7, '#c9253d');
  fillCircle(ctx, 4, -15, 1.6, '#efb93c');
  for (const side of [-1, 1]) {
    fillRounded(ctx, side * 24 - 9, -36, 18, 16, 3, '#ffe08a');
    ctx.strokeStyle = '#fff6ec';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(side * 24, -36);
    ctx.lineTo(side * 24, -20);
    ctx.moveTo(side * 15, -28);
    ctx.lineTo(side * 33, -28);
    ctx.stroke();
  }
  for (const [cx, cy, col] of [[-22, -60, '#e2415c'], [-6, -72, '#2fb491'], [10, -66, '#ffd166'], [24, -58, '#5fa8ff']]) {
    fillCircle(ctx, cx, cy, 3.2, col);
  }
  for (const side of [-1, 1]) {
    fillRounded(ctx, side * 12 - 3, -29, 6, 29, 3, side < 0 ? '#fff7ee' : '#ffd6dc');
  }
  ctx.restore();
}

function drawExtraPeppermint(ctx, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = 'rgba(20,28,70,0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 30, 5.5, 0, 0, TAU);
  ctx.fill();
  const candies = [[10, -16, 14, '#e2415c', '#ff8a9c'], [-15, -11, 10.5, '#1f9e74', '#5fd3a8']];
  for (const [cx, cy, r, col, hi] of candies) {
    fillCircle(ctx, cx, cy, r, '#fff7f2');
    ctx.strokeStyle = col;
    ctx.lineWidth = Math.max(2, r * 0.2);
    ctx.beginPath();
    ctx.arc(cx, cy, r - 1.5, 0, TAU);
    ctx.stroke();
    ctx.lineWidth = Math.max(1.8, r * 0.16);
    ctx.beginPath();
    for (let i = 0; i <= 24; i += 1) {
      const a = i * 0.42;
      const rad = (i / 24) * r * 0.86;
      const px = cx + Math.cos(a) * rad;
      const py = cy + Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    fillCircle(ctx, cx - r * 0.35, cy - r * 0.38, r * 0.16, hi);
    fillCircle(ctx, cx - r * 0.46, cy - r * 0.48, r * 0.07, '#ffffff');
  }
  ctx.restore();
}

function drawExtraTinyTrain(ctx, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = 'rgba(20,28,70,0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 46, 7, 0, 0, TAU);
  ctx.fill();
  /* Khói */
  for (const [sx, sy, sr, al] of [[-30, -52, 7, 0.85], [-39, -64, 6, 0.65], [-32, -75, 4.6, 0.45]]) {
    ctx.fillStyle = `rgba(255,255,255,${al})`;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, TAU);
    ctx.fill();
  }
  /* Đầu máy đỏ + cabin xanh */
  fillRounded(ctx, -38, -32, 40, 20, 8, '#d3263f');
  fillRounded(ctx, -38, -24, 5, 12, 2, '#efb93c');
  fillCircle(ctx, -39, -24, 6.5, '#efb93c');
  fillCircle(ctx, -39, -24, 3.4, '#ffe08a');
  fillRounded(ctx, -10, -44, 22, 32, 4, '#1f8f6a');
  fillRounded(ctx, -13, -48, 28, 6, 3, '#14674c');
  fillRounded(ctx, -4, -38, 10, 10, 2, '#ffe9a8');
  fillRounded(ctx, -30, -42, 8, 12, 2, '#1c1c26');
  fillRounded(ctx, -32, -45, 12, 4, 2, '#efb93c');
  /* Toa xanh dương chở quà */
  fillRounded(ctx, 16, -28, 26, 16, 4, '#2f5fb8');
  fillRounded(ctx, 24, -36, 11, 9, 2, '#f0526b');
  fillRounded(ctx, 27, -36, 3, 9, 1, '#ffe6a8');
  ctx.strokeStyle = '#efb93c';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(11, -18);
  ctx.lineTo(17, -18);
  ctx.stroke();
  /* Bánh xe */
  for (const [wx, wr] of [[-29, 7.5], [-12, 7.5], [0, 6.5], [22, 6.5], [34, 6.5]]) {
    fillCircle(ctx, wx, -9, wr, '#1c1c26');
    fillCircle(ctx, wx, -9, wr * 0.45, '#efb93c');
  }
  ctx.restore();
}

function drawExtraStarWand(ctx, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = 'rgba(20,28,70,0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 20, 5, 0, 0, TAU);
  ctx.fill();
  /* Que kẹo xoắn */
  ctx.strokeStyle = '#fff4e2';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(10, -70);
  ctx.stroke();
  ctx.strokeStyle = '#f08aa6';
  ctx.lineWidth = 2;
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.moveTo(0, -2);
  ctx.lineTo(10, -68);
  ctx.stroke();
  ctx.setLineDash([]);
  /* Nơ hồng */
  for (const side of [-1, 1]) {
    ctx.fillStyle = side < 0 ? '#ff7d9a' : '#ff9db4';
    ctx.beginPath();
    ctx.ellipse(10 + side * 11, -66, 9, 5.5, side * 0.35, 0, TAU);
    ctx.fill();
  }
  fillCircle(ctx, 10, -66, 4, '#ffe08a');
  /* Ngôi sao cười phát sáng */
  const glow = ctx.createRadialGradient(12, -90, 2, 12, -90, 30);
  glow.addColorStop(0, 'rgba(255,233,150,0.78)');
  glow.addColorStop(1, 'rgba(255,233,150,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(12, -90, 30, 0, TAU);
  ctx.fill();
  drawStar(ctx, 12, -90, 20, '#ffe27a', { inner: 0.46, points: 5, stroke: '#c58f2a', lineWidth: 1.6 });
  fillCircle(ctx, 12, -90, 10, '#fff6cf');
  fillCircle(ctx, 8.4, -91, 1.9, '#3a2412');
  fillCircle(ctx, 15.6, -91, 1.9, '#3a2412');
  ctx.strokeStyle = '#3a2412';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(12, -88, 3.3, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  fillCircle(ctx, 5.8, -87, 1.6, 'rgba(255,150,170,0.7)');
  fillCircle(ctx, 18.2, -87, 1.6, 'rgba(255,150,170,0.7)');
  drawSparkle(ctx, -12, -100, 4.5, '#fff3cf', 0.9);
  drawSparkle(ctx, 34, -106, 4, '#ffe6fb', 0.85);
  drawSparkle(ctx, 30, -72, 3.5, '#c8f6ff', 0.8);
  ctx.restore();
}

function drawVectorSnowman(ctx, spec, look, palette) {
  const extras = new Set(look.extras);
  /* Dáng khổng lồ / ú nu chiếm chiều cao lớn hơn để khác biệt rõ với dáng cổ điển;
   * dáng nhỏ nhắn bị giới hạn scale nên trông nhỏ hơn hẳn. */
  const targetH = look.body === 'giant' ? 424 : look.body === 'chubby' ? 406 : 392;
  const scale = Math.min(1.02, targetH / (spec.ground - spec.top));
  ctx.save();
  ctx.translate(-14, 222);
  ctx.scale(scale, scale);
  ctx.translate(0, -spec.ground);

  /* Bóng đổ trên tuyết */
  const shadow = ctx.createRadialGradient(0, 204, 10, 0, 204, spec.b * 1.5);
  shadow.addColorStop(0, 'rgba(22,34,80,0.42)');
  shadow.addColorStop(1, 'rgba(22,34,80,0)');
  ctx.fillStyle = shadow;
  ctx.beginPath();
  ctx.ellipse(0, 204, spec.b * 1.5, spec.b * 0.32, 0, 0, TAU);
  ctx.fill();

  if (extras.has('wings')) drawWings(ctx, spec);
  const armTip = drawArms(ctx, spec, look);

  /* Vật phẩm đặt hai bên / phía sau */
  if (extras.has('aurora-fox')) drawExtraAuroraFox(ctx, -spec.b - 168, 203, 0.94);
  if (extras.has('gift-tower')) drawExtraGiftTower(ctx, -spec.b - 88, 202, 0.94);
  if (extras.has('umbrella')) drawExtraUmbrella(ctx, spec.b + 124, 200, 0.94);
  if (extras.has('broom')) drawExtraBroom(ctx, -spec.b - 146, 198);
  if (extras.has('sled')) drawExtraSled(ctx, spec.b + 168, 202);
  if (extras.has('candy-cane')) drawExtraCandyCane(ctx, spec.b + 62, 194);
  if (extras.has('penguin')) drawExtraPenguin(ctx, -spec.b - 82, 200);
  if (extras.has('gift-sack')) drawExtraGiftSack(ctx, spec.b + 22, 200);

  /* Ba khối tuyết */
  drawSnowball(ctx, 0, spec.by, spec.b);
  drawSnowball(ctx, 0, spec.my, spec.m);
  drawSnowball(ctx, 0, spec.hy, spec.h);

  /* Cúc áo */
  for (const fy of [spec.my - spec.m * 0.34, spec.my + spec.m * 0.02, spec.my + spec.m * 0.38]) {
    const r = Math.max(4, spec.m * 0.075);
    fillCircle(ctx, 0, fy, r, '#20283c');
    fillCircle(ctx, -r * 0.3, fy - r * 0.3, r * 0.32, 'rgba(255,255,255,0.45)');
  }

  /* Khăn quàng */
  drawScarf(ctx, spec, look);

  /* Khuôn mặt */
  const H = spec.h;
  const hy = spec.hy;
  ctx.fillStyle = 'rgba(255,130,150,0.34)';
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(side * H * 0.6, hy + H * 0.22, H * 0.2, H * 0.12, 0, 0, TAU);
    ctx.fill();
  }
  for (const side of [-1, 1]) {
    fillCircle(ctx, side * H * 0.34, hy - H * 0.2, H * 0.1, '#1b2236');
    fillCircle(ctx, side * H * 0.34 - H * 0.03, hy - H * 0.23, H * 0.035, '#ffffff');
  }
  const carrot = ctx.createLinearGradient(0, hy, H * 0.86, hy + H * 0.2);
  carrot.addColorStop(0, '#ffb04a');
  carrot.addColorStop(1, '#e2681a');
  ctx.fillStyle = carrot;
  ctx.beginPath();
  ctx.moveTo(0, hy - H * 0.02);
  ctx.lineTo(H * 0.82, hy + H * 0.12);
  ctx.lineTo(0, hy + H * 0.22);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(130,52,10,0.35)';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.fillStyle = '#1b2236';
  for (let i = 0; i < 5; i += 1) {
    const a = Math.PI * (0.2 + (i / 4) * 0.6);
    const mx = Math.cos(a) * H * 0.36;
    const my = hy + H * 0.34 + Math.sin(a) * H * 0.24;
    ctx.beginPath();
    ctx.arc(mx, my, H * 0.07, 0, TAU);
    ctx.fill();
  }

  /* Mũ */
  drawHat(ctx, spec, look);

  /* Nhánh nhựa ruồi cài trên đầu */
  if (extras.has('holly')) drawHolly(ctx, -H * 0.74, spec.hy - H * 0.86, H * 0.5, true);

  /* Phụ kiện phía trước */
  if (extras.has('bird')) drawExtraBird(ctx, armTip.tipX + 14, armTip.tipY - 12);
  if (extras.has('lantern')) {
    const lx = -(spec.m + 46);
    const ly = spec.my + 10;
    ctx.strokeStyle = '#c9a35a';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(armTip.tipX + 4, armTip.tipY + 2);
    ctx.quadraticCurveTo(lx - 2, spec.my - 10, lx, ly - 26);
    ctx.stroke();
    drawExtraLantern(ctx, lx, ly, palette);
  }
  /* Hàng phụ kiện đặt trên tuyết phía trước (trái → phải)
   * [giày trượt, sách, máy ảnh, ca cao, nến, quả cầu tuyết, chuông, thư, nơ] */
  if (extras.has('skates')) drawExtraSkates(ctx, -222, 216, 0.72);
  if (extras.has('book')) drawExtraBook(ctx, -150, 215);
  if (extras.has('camera')) drawExtraCamera(ctx, -86, 219);
  if (extras.has('cocoa')) drawExtraCocoa(ctx, -28, 214);
  if (extras.has('candle')) drawExtraCandle(ctx, 20, 218);
  if (extras.has('snow-globe')) drawExtraSnowGlobe(ctx, 66, 214);
  if (extras.has('bell')) drawExtraBell(ctx, 110, 217);
  if (extras.has('letter')) drawExtraLetter(ctx, 154, 214, 0.8);
  if (extras.has('ribbon')) drawExtraRibbon(ctx, 198, 217, 20);
  /* Nhánh tầm gửi treo lơ lửng bên phải đầu người tuyết */
  if (extras.has('mistletoe')) drawExtraMistletoe(ctx, spec.b + 26, spec.hy - H * 1.36, Math.max(70, H * 1.72), 1.12);
  if (extras.has('star-friend')) drawExtraStarFriend(ctx, -spec.b - 92, spec.hy - H * 1.7 - 40, 26);
  if (extras.has('crystal')) drawExtraCrystal(ctx, spec.m + 120, spec.hy - spec.h * 1.6, 38);

  /* 16 phụ kiện đồ chơi / chibi mới: xếp hai bên và hàng trước, bám mặt tuyết */
  if (extras.has('snow-buddy')) drawExtraSnowBuddy(ctx, -spec.b - 156, 208, 0.82);
  if (extras.has('gingerbread')) drawExtraGingerbread(ctx, -spec.b - 122, 220, 0.88);
  if (extras.has('paper-lantern')) drawExtraPaperLantern(ctx, -spec.b - 94, 208, 0.95);
  if (extras.has('music-box')) drawExtraMusicBox(ctx, -spec.b - 62, 222, 0.9);
  if (extras.has('star-wand')) drawExtraStarWand(ctx, -spec.b - 30, 220, 0.95);
  if (extras.has('mittens')) drawExtraMittens(ctx, -spec.b - 2, 224, 0.95);
  if (extras.has('shooting-star')) drawExtraShootingStar(ctx, spec.b + 118, spec.hy - H * 1.4 - 74, 0.9);
  if (extras.has('owl')) drawExtraOwl(ctx, spec.b + 28, 214, 0.95);
  if (extras.has('stocking')) drawExtraStocking(ctx, spec.b + 64, 222, 0.9);
  if (extras.has('tiny-train')) drawExtraTinyTrain(ctx, spec.b + 100, 222, 0.78);
  if (extras.has('ginger-house')) drawExtraGingerHouse(ctx, spec.b + 160, 216, 0.72);
  if (extras.has('nutcracker')) drawExtraNutcracker(ctx, spec.b + 198, 214, 0.86);
  if (extras.has('mini-deer')) drawExtraMiniDeer(ctx, spec.b + 238, 212, 0.82);
  if (extras.has('cupcake')) drawExtraCupcake(ctx, -44, 228, 0.9);
  if (extras.has('peppermint')) drawExtraPeppermint(ctx, 2, 228, 0.95);
  if (extras.has('toy-drum')) drawExtraToyDrum(ctx, 46, 228, 0.9);

  ctx.restore();
}

function drawVectorScene(ctx, w, h, palette, theme, look, placeholder, rand) {
  ctx.save();
  ctx.translate(w / 2, h / 2);
  drawPhotoSky(ctx, palette, theme, w, h, rand);
  drawPhotoHills(ctx, palette, rand);
  const spec = bodySpec(look);
  drawVectorSnowman(ctx, spec, look, palette);
  if (placeholder) {
    /* Nhãn nhỏ cho biết đây là tranh minh hoạ khi chưa có ảnh chụp thật */
    ctx.save();
    ctx.font = `600 17px ${SANS}`;
    const label = 'Ảnh minh hoạ';
    const tw = ctx.measureText(label).width;
    fillRounded(ctx, -w / 2 + 22, -h / 2 + 22, tw + 52, 38, 19, 'rgba(10,10,28,0.46)');
    strokeRounded(ctx, -w / 2 + 22, -h / 2 + 22, tw + 52, 38, 19, 'rgba(255,255,255,0.28)', 1.5);
    drawSparkle(ctx, -w / 2 + 43, -h / 2 + 41, 8, '#fff3d6', 0.95);
    ctx.fillStyle = 'rgba(255,248,236,0.95)';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, -w / 2 + 58, -h / 2 + 42);
    ctx.restore();
  }
  ctx.restore();
}

/* ------------------------------------------------------------- photo window -- */

function imageInfoOf(image) {
  if (!image) return null;
  try {
    const w = Number(image.naturalWidth || image.videoWidth || image.width);
    const h = Number(image.naturalHeight || image.videoHeight || image.height);
    return Number.isFinite(w) && Number.isFinite(h) && w > 0 && h > 0 ? { w, h } : null;
  } catch { return null; }
}

function drawSnapshotCover(ctx, image, info, x, y, w, h) {
  try {
    const scale = Math.max(w / info.w, h / info.h);
    const dw = info.w * scale;
    const dh = info.h * scale;
    /* Ảnh chụp thường rộng hơn khung một chút → cắt đều hai bên.
     * Ảnh dọc hiếm gặp → neo lệch lên trên để không cắt mất mũ người tuyết. */
    const dx = x + (w - dw) / 2;
    const dy = dh > h ? y + (h - dh) * 0.36 : y + (h - dh) / 2;
    ctx.drawImage(image, dx, dy, dw, dh);
    return true;
  } catch {
    return false;
  }
}

function drawPhoto(ctx, palette, theme, image, info, look, hasConfig, rand) {
  const x = -378;
  const y = -280;
  const w = 756;
  const h = 512;
  const r = 26;

  /* Bóng mềm dưới khung ảnh để khung "nổi" trên giấy */
  ctx.save();
  ctx.shadowColor = 'rgba(24,12,40,0.28)';
  ctx.shadowBlur = 22;
  ctx.shadowOffsetY = 8;
  fillRounded(ctx, x, y, w, h, r, '#1c1228');
  ctx.restore();

  ctx.save();
  roundedPath(ctx, x, y, w, h, r);
  ctx.clip();

  let drew = false;
  if (image && info) {
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, palette.photo[0]);
    g.addColorStop(0.6, palette.photo[1]);
    g.addColorStop(1, palette.photo[2]);
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);
    drew = drawSnapshotCover(ctx, image, info, x, y, w, h);
  }
  if (!drew) {
    ctx.save();
    ctx.translate(x, y);
    drawVectorScene(ctx, w, h, palette, theme, look, !hasConfig, rand);
    ctx.restore();
  }

  /* Lớp kính: loá chéo nhẹ, tối dần ở đáy, tuyết bay mờ trước ống kính */
  const sheen = ctx.createLinearGradient(x, y, x + w * 0.62, y + h * 0.8);
  sheen.addColorStop(0, 'rgba(255,255,255,0.20)');
  sheen.addColorStop(0.3, 'rgba(255,255,255,0.05)');
  sheen.addColorStop(0.52, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(x, y, w, h);

  const bottom = ctx.createLinearGradient(0, y + h * 0.62, 0, y + h);
  bottom.addColorStop(0, 'rgba(6,8,30,0)');
  bottom.addColorStop(1, 'rgba(6,8,30,0.40)');
  ctx.fillStyle = bottom;
  ctx.fillRect(x, y, w, h);

  for (let i = 0; i < 16; i += 1) {
    const fx = x + 20 + rand() * (w - 40);
    const fy = y + rand() * h;
    const fr = 6 + rand() * 12;
    ctx.save();
    ctx.globalAlpha = 0.10 + rand() * 0.12;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(fx, fy, fr, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  for (let i = 0; i < 34; i += 1) {
    const sx = x + 10 + rand() * (w - 20);
    const sy = y + 8 + rand() * (h - 16);
    const sr = 1.1 + rand() * 2.6;
    const alpha = 0.22 + rand() * 0.55;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, TAU);
    ctx.fill();
    ctx.restore();
    if (i % 9 === 0) drawSparkle(ctx, sx, sy, 5 + rand() * 4, '#ffffff', 0.5 + rand() * 0.35);
  }
  for (let i = 0; i < 3; i += 1) {
    const gx = x + w * (0.2 + 0.3 * i) + rand() * 40;
    const gy = y + 54 + rand() * 60;
    const gg = ctx.createRadialGradient(gx, gy, 0, gx, gy, 130);
    gg.addColorStop(0, 'rgba(255,255,255,0.10)');
    gg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = gg;
    ctx.fillRect(x, y, w, h * 0.62);
  }
  ctx.restore();

  strokeRounded(ctx, x, y, w, h, r, 'rgba(18,12,36,0.32)', 2.5);
  ctx.save();
  roundedPath(ctx, x + 3, y + 3, w - 6, h - 6, r - 3);
  ctx.strokeStyle = 'rgba(255,255,255,0.42)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.restore();
}

/* ------------------------------------------------------------ polaroid parts -- */

function drawTape(ctx, cx, cy, w, h, angle, palette, variant) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  const hw = w / 2;
  const hh = h / 2;
  const teeth = 5;
  const tooth = 5;
  ctx.beginPath();
  ctx.moveTo(-hw, -hh);
  ctx.lineTo(hw, -hh);
  for (let i = 1; i <= teeth; i += 1) ctx.lineTo(hw + (i % 2 ? tooth : -tooth * 0.4), -hh + (h * i) / teeth);
  ctx.lineTo(-hw, hh);
  for (let i = teeth - 1; i >= 0; i -= 1) ctx.lineTo(-hw + (i % 2 ? -tooth : tooth * 0.4), -hh + (h * i) / teeth);
  ctx.closePath();

  ctx.save();
  ctx.shadowColor = 'rgba(12,4,20,0.38)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 6;
  ctx.shadowOffsetX = 2;
  const fill = ctx.createLinearGradient(-hw, -hh, hw, hh);
  fill.addColorStop(0, palette.tape[0]);
  fill.addColorStop(0.5, palette.tape[1]);
  fill.addColorStop(1, palette.tape[0]);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.clip();
  if (variant % 2 === 0) {
    ctx.strokeStyle = palette.tapeInk;
    ctx.lineWidth = 6;
    ctx.globalAlpha = 0.42;
    for (let x = -hw - h; x < hw + h; x += 24) {
      ctx.beginPath();
      ctx.moveTo(x, hh + 4);
      ctx.lineTo(x + h + 8, -hh - 4);
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = palette.tapeInk;
    ctx.globalAlpha = 0.5;
    for (let row = -1; row <= 1; row += 1) {
      for (let x = -hw + 12 + (row % 2 ? 12 : 0); x < hw; x += 24) {
        ctx.beginPath();
        ctx.arc(x, row * 13, 2.8, 0, TAU);
        ctx.fill();
      }
    }
  }
  const gloss = ctx.createLinearGradient(0, -hh, 0, hh);
  gloss.addColorStop(0, 'rgba(255,255,255,0.36)');
  gloss.addColorStop(0.36, 'rgba(255,255,255,0.06)');
  gloss.addColorStop(1, 'rgba(0,0,0,0.10)');
  ctx.globalAlpha = 1;
  ctx.fillStyle = gloss;
  ctx.fillRect(-hw - 8, -hh, w + 16, h);
  ctx.restore();
  ctx.restore();
}

function rosettePath(ctx, cx, cy, bumps, orbit, bumpR, core) {
  ctx.beginPath();
  for (let i = 0; i < bumps; i += 1) {
    const a = (i / bumps) * TAU - Math.PI / 2;
    const bx = cx + Math.cos(a) * orbit;
    const by = cy + Math.sin(a) * orbit;
    ctx.moveTo(bx + bumpR, by);
    ctx.arc(bx, by, bumpR, 0, TAU);
  }
  ctx.moveTo(cx + core, cy);
  ctx.arc(cx, cy, core, 0, TAU);
}

function drawSeal(ctx, cx, cy, score, palette) {
  const bumps = 24;
  const bumpR = 15;
  const orbit = 77;
  const core = 80;

  /* Bóng đổ mềm của con dấu */
  ctx.save();
  ctx.shadowColor = 'rgba(8,3,18,0.50)';
  ctx.shadowBlur = 26;
  ctx.shadowOffsetY = 13;
  ctx.shadowOffsetX = 3;
  ctx.fillStyle = '#0a0414';
  rosettePath(ctx, cx, cy, bumps, orbit, bumpR, core);
  ctx.fill();
  ctx.restore();

  /* Viền răng cưa bằng giấy bạc */
  const foil = ctx.createLinearGradient(cx - 90, cy - 92, cx + 88, cy + 92);
  foil.addColorStop(0, palette.foil[0]);
  foil.addColorStop(0.34, palette.foil[1]);
  foil.addColorStop(0.58, palette.foil[0]);
  foil.addColorStop(0.82, palette.foil[2]);
  foil.addColorStop(1, palette.foil[1]);
  rosettePath(ctx, cx, cy, bumps, orbit, bumpR, core);
  ctx.fillStyle = foil;
  ctx.fill();
  fillCircle(ctx, cx, cy, 71, foil);
  /* Vân sáng nhẹ trên vành */
  ctx.save();
  ctx.globalAlpha = 0.5;
  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, 75, Math.PI * 1.08, Math.PI * 1.62);
  ctx.stroke();
  ctx.restore();

  /* Mặt trong màu mực đậm */
  const disc = ctx.createRadialGradient(cx - 20, cy - 26, 4, cx, cy, 66);
  disc.addColorStop(0, palette.sealFill[0]);
  disc.addColorStop(1, palette.sealFill[1]);
  fillCircle(ctx, cx, cy, 64, disc);
  strokeCircle(ctx, cx, cy, 64, withAlpha(palette.foil[0], 0.85), 2.6);
  strokeCircle(ctx, cx, cy, 57, withAlpha(palette.foil[0], 0.30), 1.4);

  /* Điểm số lớn */
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.font = `700 58px ${SANS}`;
  ctx.fillStyle = palette.sealInk;
  ctx.shadowColor = 'rgba(0,0,0,0.38)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 3;
  ctx.fillText(String(score.total), cx, cy + 13);
  ctx.restore();

  ctx.save();
  ctx.font = `700 12px ${SANS}`;
  ctx.fillStyle = palette.foil[0];
  drawTracked(ctx, 'ĐIỂM', cx, cy + 35, 3.6, 'center');
  ctx.restore();

  drawSparkle(ctx, cx - 40, cy - 10, 5, palette.foil[0], 0.72);
  drawSparkle(ctx, cx + 40, cy - 10, 5, palette.foil[0], 0.72);

  /* Huy hiệu hạng nhỏ gắn góc trên bên phải */
  const tx = cx + 57;
  const ty = cy - 57;
  ctx.save();
  ctx.shadowColor = 'rgba(8,4,18,0.42)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 5;
  fillCircle(ctx, tx, ty, 26, palette.foil[2]);
  ctx.restore();
  const tab = ctx.createLinearGradient(tx - 24, ty - 24, tx + 24, ty + 24);
  tab.addColorStop(0, palette.foil[0]);
  tab.addColorStop(0.55, palette.foil[1]);
  tab.addColorStop(1, palette.foil[2]);
  fillCircle(ctx, tx, ty, 25, tab);
  strokeCircle(ctx, tx, ty, 25, 'rgba(255,255,255,0.6)', 2.2);
  strokeCircle(ctx, tx, ty, 20.5, withAlpha(palette.sealFill[1], 0.28), 1.2);
  const rankText = String(score.rank || 'C').slice(0, 2);
  ctx.save();
  ctx.font = `700 ${rankText.length > 1 ? 21 : 29}px ${SANS}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = palette.sealFill[1];
  ctx.fillText(rankText, tx, ty + 1.5);
  ctx.restore();
}

function drawBreakdown(ctx, x, y, width, items, palette) {
  const gap = 22;
  const colW = (width - gap) / 2;
  const list = Array.isArray(items) ? items.slice(0, 4) : [];
  for (let index = 0; index < list.length; index += 1) {
    const item = list[index] || {};
    const col = index % 2;
    const row = Math.floor(index / 2);
    const ix = x + col * (colW + gap);
    const iy = y + row * 36;
    const max = Number.isFinite(Number(item.max)) && Number(item.max) > 0 ? Number(item.max) : 100;
    const pts = Math.min(max, Math.max(0, Math.round(Number(item.points) || 0)));
    const rawLabel = cleanText(typeof item.label === 'string' ? item.label : '', 26, 'Mục');
    ctx.save();
    ctx.font = `600 16px ${SANS}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    const label = fitSingle(ctx, rawLabel, { maxWidth: colW - 78, startSize: 16, minSize: 12, font: SANS, weight: 600 });
    ctx.font = `600 ${label.size}px ${SANS}`;
    ctx.fillStyle = palette.ink;
    ctx.fillText(label.text, ix, iy + 14);
    ctx.font = `600 15px ${SANS}`;
    ctx.textAlign = 'right';
    ctx.fillStyle = palette.inkSoft;
    ctx.fillText(`${pts}/${max}`, ix + colW, iy + 14);
    ctx.restore();
    fillRounded(ctx, ix, iy + 22, colW, 6, 3, palette.inkFaint);
    const ratio = Math.min(1, pts / max);
    if (ratio > 0) {
      const grad = ctx.createLinearGradient(ix, 0, ix + colW, 0);
      grad.addColorStop(0, palette.wave[0]);
      grad.addColorStop(0.55, palette.wave[1]);
      grad.addColorStop(1, palette.wave[2]);
      fillRounded(ctx, ix, iy + 22, Math.max(6, colW * ratio), 6, 3, grad);
    }
  }
}

function drawWaveform(ctx, x, centerY, width, maxH, score, palette, theme) {
  const count = 46;
  const pitch = width / count;
  const barW = Math.max(2.4, pitch * 0.46);
  const seed = fnv1a(`${score.serial}|${score.total}|${score.rank}|${theme}`);
  const rand = mulberry32(seed ^ 0x7a3c19b5);
  const phase = (seed % 628) / 100;
  const grad = ctx.createLinearGradient(x, 0, x + width, 0);
  grad.addColorStop(0, palette.wave[0]);
  grad.addColorStop(0.5, palette.wave[1]);
  grad.addColorStop(1, palette.wave[2]);
  ctx.save();
  for (let i = 0; i < count; i += 1) {
    const t = (i + 0.5) / count;
    const envelope = Math.pow(Math.sin(Math.PI * t), 0.55) * 0.88 + 0.12;
    const pulse = 0.55 + 0.45 * Math.abs(Math.sin(t * 21 + phase));
    const noise = 0.35 + 0.65 * Math.pow(rand(), 1.25);
    const amp = envelope * pulse * (0.45 + 0.55 * noise);
    const h = Math.max(5, Math.min(maxH, maxH * (0.14 + 0.86 * amp)));
    const bx = x + i * pitch + (pitch - barW) / 2;
    ctx.globalAlpha = 0.82 + 0.16 * Math.min(1, h / maxH);
    fillRounded(ctx, bx, centerY - h / 2, barW, h, barW / 2, grad);
  }
  ctx.restore();
}

function drawEmblem(ctx, cx, cy, r, palette) {
  ctx.save();
  ctx.shadowColor = 'rgba(8,4,18,0.35)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 5;
  fillCircle(ctx, cx, cy, r, palette.sealFill[1]);
  ctx.restore();
  const disc = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  disc.addColorStop(0, palette.sealFill[0]);
  disc.addColorStop(1, palette.sealFill[1]);
  fillCircle(ctx, cx, cy, r, disc);
  strokeCircle(ctx, cx, cy, r, palette.foil[1], 2.4);
  strokeCircle(ctx, cx, cy, r - 4.5, withAlpha(palette.foil[0], 0.42), 1);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = palette.foil[0];
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const arm = r - 9;
  for (let i = 0; i < 6; i += 1) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 3);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -arm);
    ctx.moveTo(0, -arm + 9);
    ctx.lineTo(-4.6, -arm + 4.4);
    ctx.moveTo(0, -arm + 9);
    ctx.lineTo(4.6, -arm + 4.4);
    ctx.stroke();
    ctx.restore();
  }
  fillCircle(ctx, 0, 0, 2.8, palette.foil[0]);
  ctx.restore();
}

function drawChip(ctx, cx, cy, text, palette) {
  ctx.save();
  ctx.font = `600 14px ${SANS}`;
  const label = fitSingle(ctx, text, { maxWidth: 140, startSize: 14, minSize: 11, font: SANS, weight: 600 });
  ctx.font = `600 ${label.size}px ${SANS}`;
  const tw = ctx.measureText(label.text).width;
  const w = Math.min(176, Math.max(96, tw + 44));
  const h = 32;
  const x = cx - w / 2;
  const y = cy - h / 2;
  fillRounded(ctx, x, y, w, h, h / 2, palette.pillBg);
  strokeRounded(ctx, x, y, w, h, h / 2, palette.pillLine, 1.4);
  drawSparkle(ctx, x + 18, cy, 6, palette.accentInk, 0.9);
  ctx.fillStyle = palette.ink;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(label.text, x + 29, cy + 1);
  ctx.restore();
}

/* ------------------------------------------------------------- polaroid card -- */

const PAPER_W = 868;
const PAPER_H = 1116;
const PAPER_ROT = -0.0385;
const PAPER_CX = 540;
const PAPER_CY = 678;

function drawPolaroid(ctx, palette, theme, data) {
  const { prefs, subtitle, dateText, look, image, info, hasConfig, score, collection, randPaper, randPhoto } = data;
  const W = PAPER_W;
  const H = PAPER_H;
  const left = -W / 2;
  const top = -H / 2;
  const right = W / 2;
  const innerL = left + 56;
  const innerR = right - 56;

  ctx.save();
  ctx.translate(PAPER_CX, PAPER_CY);
  ctx.rotate(PAPER_ROT);

  /* 1. Bóng đổ hai lớp: bóng môi trường lớn + bóng tiếp xúc sát giấy */
  ctx.save();
  ctx.shadowColor = 'rgba(4,1,10,0.58)';
  ctx.shadowBlur = 80;
  ctx.shadowOffsetY = 44;
  ctx.shadowOffsetX = 10;
  fillRounded(ctx, left, top, W, H, 10, '#130a1d');
  ctx.restore();
  ctx.save();
  ctx.shadowColor = 'rgba(4,1,10,0.36)';
  ctx.shadowBlur = 22;
  ctx.shadowOffsetY = 10;
  ctx.shadowOffsetX = 3;
  fillRounded(ctx, left, top, W, H, 10, '#130a1d');
  ctx.restore();

  /* 2. Độ dày tập giấy (cạnh dưới) + mặt giấy */
  fillRounded(ctx, left, top + 5, W, H - 2, 10, palette.paper[2]);
  const paperG = ctx.createLinearGradient(left, top, right, top + H);
  paperG.addColorStop(0, palette.paper[0]);
  paperG.addColorStop(0.5, palette.paper[1]);
  paperG.addColorStop(1, palette.paper[2]);
  roundedPath(ctx, left, top, W, H, 10);
  ctx.fillStyle = paperG;
  ctx.fill();
  strokeRounded(ctx, left + 0.8, top + 0.8, W - 1.6, H - 1.6, 10, palette.paperEdge, 1.6);

  /* 3. Thớ giấy, vân sáng và hạt li ti */
  ctx.save();
  roundedPath(ctx, left, top, W, H, 10);
  ctx.clip();
  const sheen = ctx.createLinearGradient(left, top, left + W * 0.62, top + H * 0.34);
  sheen.addColorStop(0, 'rgba(255,255,255,0.55)');
  sheen.addColorStop(0.55, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(left, top, W, H);
  const warmth = ctx.createLinearGradient(right, top + H, left + W * 0.3, top + H * 0.55);
  warmth.addColorStop(0, withAlpha(palette.wave[0], 0.10));
  warmth.addColorStop(1, withAlpha(palette.wave[0], 0));
  ctx.fillStyle = warmth;
  ctx.fillRect(left, top, W, H);
  for (let i = 0; i < 230; i += 1) {
    const gx = left + randPaper() * W;
    const gy = top + randPaper() * H;
    const gr = 0.6 + randPaper() * 1.5;
    ctx.save();
    ctx.globalAlpha = 0.03 + randPaper() * 0.05;
    ctx.fillStyle = i % 3 === 0 ? '#ffffff' : palette.ink;
    ctx.beginPath();
    ctx.arc(gx, gy, gr, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  ctx.strokeStyle = withAlpha(palette.ink, 0.04);
  ctx.lineWidth = 1;
  for (let i = 0; i < 5; i += 1) {
    const fx = left + 70 + randPaper() * (W - 140);
    const fy = top + 70 + randPaper() * (H - 140);
    ctx.beginPath();
    ctx.moveTo(fx, fy);
    ctx.quadraticCurveTo(fx + 24 + randPaper() * 30, fy + (randPaper() - 0.5) * 22, fx + 64 + randPaper() * 40, fy + (randPaper() - 0.5) * 26);
    ctx.stroke();
  }
  ctx.restore();

  /* 4. Hàng đầu: nhãn nhỏ bên trái, thương hiệu bên phải */
  ctx.save();
  ctx.font = `700 15px ${SANS}`;
  ctx.fillStyle = palette.accentInk;
  ctx.textBaseline = 'alphabetic';
  drawSparkle(ctx, innerL + 6, -494, 7, palette.accentInk, 0.92);
  drawTracked(ctx, 'KỶ NIỆM MÙA NOËL', innerL + 20, -488, 3.2, 'left');
  ctx.font = `700 21px ${SANS}`;
  ctx.fillStyle = palette.ink;
  ctx.textAlign = 'right';
  ctx.fillText('noël × Tiny', innerR, -487);
  ctx.restore();
  ctx.save();
  ctx.font = `700 21px ${SANS}`;
  const brandW = ctx.measureText('noël × Tiny').width;
  drawSparkle(ctx, innerR - brandW - 16, -494, 8, palette.accentInk, 0.95);
  ctx.restore();

  /* 5. Tiêu đề in hoa đậm, tự co & xuống tối đa 2 dòng trong khoảng [-466, -330] */
  const titleText = Array.from(prefs.title.toLocaleUpperCase('vi')).join('');
  const zoneTop = -466;
  const zoneH = 136;
  const titleLayout = fitWrapped(ctx, titleText, {
    maxWidth: innerR - innerL, maxLines: 2, startSize: 82, minSize: 42,
    font: SANS, weight: 700, lineRatio: 1.04, maxHeight: zoneH + 2,
  });
  const blockH = titleLayout.lineHeight * titleLayout.lines.length;
  const startY = zoneTop + Math.max(0, (zoneH - blockH) / 2);
  ctx.save();
  ctx.font = `700 ${titleLayout.size}px ${SANS}`;
  ctx.fillStyle = palette.ink;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  titleLayout.lines.forEach((line, index) => {
    ctx.fillText(line, innerL, startY + titleLayout.size * 0.82 + index * titleLayout.lineHeight);
  });
  ctx.restore();

  /* 6. Dòng phụ nhỏ: subtitle truyền vào hoặc tóm tắt dáng/mũ/khăn/phụ kiện */
  const subText = subtitle || describeSnowmanLook(look);
  const subLayout = fitSingle(ctx, subText, { maxWidth: innerR - innerL - 24, startSize: 20, minSize: 13, font: SANS, weight: 600 });
  /* Dòng phụ bám ngay dưới dòng tiêu đề cuối, không vượt quá mốc -302 */
  const lastTitleBaseline = startY + titleLayout.size * 0.82 + (titleLayout.lines.length - 1) * titleLayout.lineHeight;
  const subBaseline = Math.min(-302, lastTitleBaseline + titleLayout.size * 0.34 + 30);
  ctx.save();
  ctx.font = `600 ${subLayout.size}px ${SANS}`;
  ctx.fillStyle = palette.inkSoft;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  drawSparkle(ctx, innerL + 7, subBaseline - 6, 7.5, palette.accentInk, 0.95);
  ctx.fillText(subLayout.text, innerL + 22, subBaseline);
  ctx.restore();

  /* 7. Khung ảnh lớn: ảnh chụp thật hoặc tranh vector */
  drawPhoto(ctx, palette, theme, image, info, look, hasConfig, randPhoto);

  /* 8. Lời nhắn (trái) — tự co, tối đa 3 dòng trong vùng [252, 372] */
  const noteLayout = fitWrapped(ctx, prefs.note, {
    maxWidth: 566, maxLines: 3, startSize: 30, minSize: 21, font: SANS, weight: 500, lineRatio: 1.32,
  });
  ctx.save();
  ctx.font = `500 ${noteLayout.size}px ${SANS}`;
  ctx.fillStyle = palette.ink;
  ctx.globalAlpha = 0.86;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  noteLayout.lines.forEach((line, index) => {
    ctx.fillText(line, innerL, 252 + noteLayout.size * 0.82 + index * noteLayout.lineHeight);
  });
  ctx.restore();

  /* 9. Con dấu điểm rosette + hạng + sao + chip bộ sưu tập (cột phải) */
  const sealX = 300;
  const sealY = 262;
  drawSeal(ctx, sealX, sealY, score, palette);

  const rankLayout = fitSingle(ctx, score.label, { maxWidth: 176, startSize: 18, minSize: 13, font: SANS, weight: 700 });
  ctx.save();
  ctx.font = `700 ${rankLayout.size}px ${SANS}`;
  ctx.fillStyle = palette.ink;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(rankLayout.text, sealX, 376);
  ctx.restore();

  const stars = clampInt(score.stars, 1, 5, 3);
  for (let i = 0; i < 5; i += 1) {
    const sx = sealX + (i - 2) * 22;
    if (i < stars) {
      drawStar(ctx, sx, 396, 8, palette.accentInk, { inner: 0.46, points: 5, stroke: withAlpha(palette.foil[0], 0.55), lineWidth: 1.2 });
    } else {
      drawStar(ctx, sx, 396, 8, null, { inner: 0.46, points: 5, stroke: withAlpha(palette.ink, 0.30), lineWidth: 1.4 });
    }
  }
  const chipText = collection ? `Bộ sưu tập ${collection.unlocked}/${collection.total}` : 'Bộ sưu tập mới';
  drawChip(ctx, sealX, 434, chipText, palette);

  /* 10. Bảng điểm 4 hạng mục (trái, 2 cột × 2 dòng) */
  drawBreakdown(ctx, innerL, 384, 578, score.breakdown, palette);

  /* 11. Đường kẻ mảnh ngăn chân card */
  ctx.save();
  ctx.strokeStyle = withAlpha(palette.ink, 0.16);
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(innerL, 462);
  ctx.lineTo(innerR, 462);
  ctx.stroke();
  drawSparkle(ctx, innerR, 462, 5, palette.accentInk, 0.75);
  ctx.restore();

  /* 12. Chân card: huy hiệu tròn + dải sóng âm + ngày & số seri */
  const stripY = 492;
  drawEmblem(ctx, innerL + 28, stripY, 26, palette);

  const waveX = innerL + 74;
  const waveW = 476;
  drawWaveform(ctx, waveX, stripY, waveW, 50, score, palette, theme);

  const dateLayout = fitSingle(ctx, dateText, { maxWidth: 190, startSize: 20, minSize: 13, font: SANS, weight: 700 });
  ctx.save();
  ctx.font = `700 ${dateLayout.size}px ${SANS}`;
  ctx.fillStyle = palette.ink;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(dateLayout.text, innerR, 490);
  ctx.restore();

  ctx.save();
  ctx.font = `600 13px ${SANS}`;
  ctx.fillStyle = palette.accentInk;
  const serialChars = Array.from(cleanText(score.serial, 20, 'NOEL-24-0000'));
  let spacing = 2.2;
  const widthAt = value => serialChars.reduce((sum, ch) => sum + ctx.measureText(ch).width, 0) + value * Math.max(0, serialChars.length - 1);
  while (spacing > 0.4 && widthAt(spacing) > 190) spacing -= 0.2;
  drawTracked(ctx, serialChars.join(''), innerR, 511, spacing, 'right');
  ctx.restore();

  /* 13. Hai dải băng keo washi dán góc trên */
  drawTape(ctx, left + 80, top + 8, 176, 46, -0.6, palette, 0);
  drawTape(ctx, right - 80, top + 8, 176, 46, 0.6, palette, 1);

  ctx.restore();
}

/* -------------------------------------------------------------------- render -- */

function normalizeScoreOverride(custom, auto) {
  if (!custom || typeof custom !== 'object') return auto;
  const raw = Number(custom.total);
  if (!Number.isFinite(raw)) return auto;
  const total = Math.min(100, Math.max(0, Math.round(raw)));
  const tier = rankForScore(total);
  let breakdown = auto.breakdown;
  if (Array.isArray(custom.breakdown) && custom.breakdown.length) {
    breakdown = custom.breakdown.slice(0, 4).map((item, index) => {
      const src = item && typeof item === 'object' ? item : {};
      const fallback = auto.breakdown[index] || { id: `muc-${index}`, label: 'Mục', max: 25 };
      const max = clampInt(src.max, 1, 100, fallback.max);
      return {
        id: cleanText(typeof src.id === 'string' ? src.id : '', 24, fallback.id),
        label: cleanText(typeof src.label === 'string' ? src.label : '', 24, fallback.label),
        points: clampInt(src.points, 0, max, 0),
        max,
      };
    });
    for (let i = breakdown.length; i < 4; i += 1) breakdown.push(auto.breakdown[i]);
  }
  return {
    total,
    rank: typeof custom.rank === 'string' && custom.rank.trim() ? cleanText(custom.rank, 2, tier.rank).toUpperCase() : tier.rank,
    label: cleanText(custom.label, 24, tier.label) || tier.label,
    stars: clampInt(custom.stars, 1, 5, tier.stars),
    breakdown,
    serial: cleanText(custom.serial, 20, auto.serial) || auto.serial,
  };
}

export function renderSnowmanCard(canvas, options = {}) {
  if (!canvas || typeof canvas.getContext !== 'function') return false;
  let ctx;
  try {
    canvas.width = CARD_W;
    canvas.height = CARD_H;
    ctx = canvas.getContext('2d');
  } catch {
    return false;
  }
  if (!ctx) return false;
  try {
    const input = options && typeof options === 'object' ? options : {};
    const prefs = normalizeCardPrefs(input);
    const palette = THEMES[prefs.theme];
    const subtitle = cleanText(input.subtitle, 140, '');
    const dateText = cleanText(input.dateText, 28, 'Noël 2026');

    const hasConfig = Boolean(input.config && typeof input.config === 'object');
    const look = normalizeSnowmanConfig(input.config);

    const info = imageInfoOf(input.snowman);
    const image = info ? input.snowman : null;

    const totalRaw = Number(input.unlockedTotal);
    const unlockedTotal = Number.isFinite(totalRaw) && totalRaw > 0 ? Math.min(99, Math.floor(totalRaw)) : 0;
    const countRaw = Number(input.unlockedCount);
    const unlockedCount = unlockedTotal > 0 && Number.isFinite(countRaw) && countRaw >= 0
      ? Math.min(unlockedTotal, Math.floor(countRaw))
      : 0;

    const progressInfo = readProgress(input.progress);
    const collection = collectionInfo(input, progressInfo.progress, progressInfo.hasAny);
    const autoScore = scoreSnowmanCard({
      config: input.config,
      progress: input.progress,
      unlockedCount,
      unlockedTotal,
      snapshot: Boolean(image),
      theme: prefs.theme,
      title: prefs.title,
      note: prefs.note,
    });
    const score = normalizeScoreOverride(input.score, autoScore);

    const themeSeed = prefs.theme === 'cozy' ? 0xc0f21e : prefs.theme === 'midnight' ? 0x3d17a5 : 0xa0f1c3;
    const randBg = mulberry32(themeSeed ^ 0x51f15e);
    const randPhoto = mulberry32(fnv1a(`${score.serial}|${look.body}|${look.hat}|${look.scarf}|${look.arms}|${look.extras.join(',')}|${prefs.theme}`) ^ 0x2f6b41d9);
    const randPaper = mulberry32(0x9e3779b9 ^ fnv1a(prefs.theme));
    const randSnow = mulberry32(0x1b873593 ^ fnv1a(`${prefs.theme}|${prefs.title}`));

    ctx.save();
    ctx.clearRect(0, 0, CARD_W, CARD_H);
    /* Nền bàn giấy ô ly phủ kín toàn bộ canvas (opaque) */
    ctx.save();
    drawBackdrop(ctx, palette, randBg);
    ctx.restore();

    /* Bụi tuyết / hoa thị mờ trên mặt bàn, nằm dưới tấm ảnh */
    for (let i = 0; i < 16; i += 1) {
      ctx.save();
      ctx.globalAlpha = 0.22 + randSnow() * 0.4;
      ctx.fillStyle = palette.star;
      ctx.beginPath();
      ctx.arc(randSnow() * CARD_W, randSnow() * CARD_H, 1 + randSnow() * 2.6, 0, TAU);
      ctx.fill();
      ctx.restore();
    }

    drawPolaroid(ctx, palette, prefs.theme, {
      prefs, subtitle, dateText, look, image, info, hasConfig, score, collection,
      randPaper, randPhoto,
    });

    /* Vài hoa thị nhỏ trên lớp bàn gần góc ảnh */
    for (let i = 0; i < 8; i += 1) {
      const corner = i % 4;
      const cx = corner === 0 || corner === 3 ? 26 + randSnow() * 56 : CARD_W - 26 - randSnow() * 56;
      const cy = corner < 2 ? 30 + randSnow() * 64 : CARD_H - 30 - randSnow() * 64;
      drawSparkle(ctx, cx, cy, 5 + randSnow() * 7, i % 2 ? palette.artA : palette.star, 0.35 + randSnow() * 0.4);
    }

    ctx.restore();
    return true;
  } catch {
    return false;
  }
}
