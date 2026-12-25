# Hệ thống thiết kế Noël — *Aurora & Clay*

**Hiến chương giao diện (GUI charter) cho mọi màn hình của Noël.**
Bản tiếng Việt; bảng đối chiếu tiêu đề tiếng Anh ngay bên dưới để tra cứu nhanh với tài liệu
UI/UX Pro Max.

> **English heading map** — `Brand personality` · `Style direction` · `Source data (UI-UX Pro Max)`
> · `Token reference` · `Typography` · `Component recipes` · `Motion` · `Accessibility`
> · `Z-index layers` · `Responsive & breakpoints` · `Iconography` · `Applying the system to new GUI`
> · `Anti-patterns` · `Governance & attribution`.

| | |
| --- | --- |
| **Phiên bản** | 1.0 — 24/12/2026 (đợt nâng cấp `docs/PLAN-2026-12.md`, nhóm A) |
| **Nguồn token** | `design-system.css` (nạp **trước** `styles.css`) |
| **Kiểm tra tự động** | `node tools/ds-audit.mjs` (bắt buộc PASS trước khi bàn giao GUI) |
| **Soát hiện trạng** | `docs/GUI-AUDIT.md` |
| **Dữ liệu nền** | [UI/UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) — giấy phép MIT |
| **Hiệu lực** | Mọi GUI hiện có và mọi GUI thêm mới từ nay. Không có ngoại lệ nếu chưa ghi vào tài liệu này. |

---

## 0. Dùng nhanh (TL;DR)

1. **Không viết màu / cỡ chữ / z-index / thời lượng “sống” rời rạc.** Dùng `var(--ds-*)` trong
   `design-system.css`. Token cũ của app (`--gold`, `--ink`, `--paper-ink`, `--night`, `--pine`,
   `--berry`, `--cream`, `--muted`, `--radius`, `--space`, `--font`, `--script`) vẫn hợp lệ và
   **không bị ghi đè**; khi sửa một tệp, ưu tiên thay dần bằng token `--ds-*` theo
   *Token adoption map* trong `docs/GUI-AUDIT.md`.
2. **Màu chữ trên nền tối** dùng `--ds-ink`, `--ds-text-muted`, `--ds-gold`, `--ds-rose-soft`,
   `--ds-mint`, `--ds-text-danger`. **Không** dùng `--ds-rose` (#EC4899, 4.24:1) hay
   `--ds-red` (#DC2626, 3.10:1) làm màu chữ thường trên nền tối; chúng chỉ dành cho nền nút,
   đồ họa, viền, chữ lớn ≥ 24px hoặc gradient.
3. **Màu chữ trên giấy kem** dùng `--ds-text-on-paper`, `--ds-text-muted-on-paper`,
   `--ds-text-gold-on-paper`, `--ds-text-danger-on-paper` (đều ≥ 4.5:1 trên `#F8F0DF` và `#FFFDF7`).
4. **Nút chính** dùng token gradient vàng `--ds-gradient-gold` + chữ `--ds-text-on-accent`;
   **nút phụ** dùng `.ds-pill` / viền `--ds-border-strong`; **nút đỏ quà tặng** chỉ khi là hành
   động chính của một màn (1 CTA chính / khung nhìn).
5. **Chuyển động**: 150–400 ms cho UI, `--ds-ease-out` (`cubic-bezier(.16, 1, .3, 1)`), chỉ
   `transform` / `opacity` (ngoại lệ có kiểm soát: shimmer chữ, `box-shadow` glow). Tôn trọng
   **cả** `@media (prefers-reduced-motion: reduce)` **và** `html[data-motion="reduce"]`.
6. **Bàn phím**: ring `3px solid #ffd98f`, offset `3px` (a11y.css đang thắng với offset 3px;
   `styles.css` khai báo 4px). Không `outline: none` nếu không có ring thay thế.
7. **Chạm**: mọi điều khiển ≥ 44 × 44 px, cách nhau ≥ 8 px. Không hạ xuống 30–39px trong
   media query (lỗi đang có ở `decor.css` — xem GUI-AUDIT).
8. **Chữ**: thân bài ≥ 16px (mobile), nhãn nhỏ nhất 12px (`--ds-text-2xs`). Cấm 6–9px.
9. **z-index**: chỉ dùng thang `--ds-z-raised|sticky|overlay|dialog|toast` (10/20/30/50/60).
   `<dialog>` dùng `showModal()` (top layer), không cần z-index. Ngoại lệ đã đăng ký:
   `--ds-z-pwa: 95`, `--ds-z-sparkle: 120`, `--ds-z-skip-link: 400` (+ `.boot` 200/201 trong
   `index.html`).
10. Sau mỗi thay đổi GUI: chạy `node tools/ds-audit.mjs`, tự kiểm bằng *Checklist cho GUI mới*
    (§12), rồi để lead chạy test CDP (`tests/responsive.mjs`, `tests/ui.mjs`, …) — subagent
    **không** tự mở Chrome/Trunk/Cargo.

Thứ tự nạp trong `index.html` (đã thêm dòng 75):

```html
<link rel="stylesheet" href="./assets/fonts/fonts.css">
<link data-trunk rel="css" href="design-system.css">
<link data-trunk rel="css" href="styles.css">
```

---

## 1. Cá tính thương hiệu — *Brand personality*

Noël không phải một website bán hàng, cũng không phải dashboard. Đó là **một lá thư Giáng sinh
động**: đêm xanh thẳm, ánh nến vàng, một chú Tiny tinh nghịch, sáu món quà và một lời hứa mùa
đông. Giọng thiết kế:

| Trục | Noël là… | Noël không là… |
| --- | --- | --- |
| Nhiệt độ | Ấm, dịu, thân mật (“cậu / tớ”, “một chút nữa thôi”) | Lạnh lùng, hành chính, kêu gọi mua hàng |
| Năng lượng | Tinh nghịch có tiết chế, lấp lánh **có điểm nhấn** | Hỗn loạn, nhấp nháy khắp nơi, arcade |
| Chất liệu | Giấy kem, mực xanh rêu, kim tuyến vàng, thủy tinh mờ | Kim loại bóng loáng, neon cyber, phẳng vô hồn |
| Nhịp | Kể chuyện từng nhịp, một hành động chính mỗi màn | Popup dồn dập, nhiều CTA tranh nhau |
| Giọng chữ | Tiếng Việt tự nhiên, có dấu, câu ngắn, ấm | Tiếng Anh chen ngang, viết hoa cả câu dài, teencode |

**Ba tính từ khóa:** *Ấm — Lấp lánh — Kể chuyện.* Mọi quyết định GUI phải trả lời được: nó làm
căn phòng ấm hơn, hay chỉ làm màn hình ồn hơn?

---

## 2. Hướng phong cách — *Style direction*

Hướng đã chốt (khớp `docs/PLAN-2026-12.md` §3-A và dữ liệu UI/UX Pro Max):

| Lớp | Phong cách | Vai trò trong Noël | Nguồn `styles.csv` |
| --- | --- | --- | --- |
| Nền | **Aurora UI / Gradient Mesh** | Cực quang, dải sáng trôi 15–20s, nền đêm chuyển sắc; không bao giờ phủ lên chữ | #10 Aurora UI, #65 Gradient Mesh / Aurora Evolved |
| Bề mặt | **Claymorphism (tiết chế)** | Nút, thẻ, chip có viền sáng trong + bóng mềm nhiều lớp, cảm giác “nặn bằng đất sét mềm”; bóng đổ kép inset/outset | #9 Claymorphism, #19 Soft UI Evolution |
| Kể chuyện | **Storytelling-Driven** | Phim “Khế ước” → giữ hộp quà → phòng → sân tuyết; mỗi màn một nhịp cảm xúc, có nút bỏ qua | #27 Storytelling-Driven |
| Chữ động | **Kinetic Typography** | Phim mở đầu, lời nhạc trong phòng, tiêu đề lấp lánh | #48 Kinetic Typography |
| Chiều sâu | **3D & Hyperrealism (chỉ trong cảnh)** | Người tuyết WebGL, cây thông 3D, hộp quà 3D — nằm trong canvas, không phải để trang trí UI | #5 3D & Hyperrealism |
| Thủy tinh | **Glassmorphism (tùy chọn)** | `.ds-glass`, thanh điều hướng, panel nổi trên cảnh; luôn có nền đục dự phòng | #3 Glassmorphism |
| Ban đêm | **Dark Mode (OLED)** | Mặc định tối; chữ sáng trên nền teal sâu; không nền trắng toàn màn | #7 Dark Mode (OLED) |

**Bảng màu cảm xúc** — “Gift & Wishlist” (`colors.csv` #139: đỏ quà `#DC2626`, vàng `#D97706`,
hồng ngạc nhiên `#EC4899`, nền `#FFF1F2`, chữ `#0F172A`) được **chuyển ngữ** sang nền đêm của
Noël thay vì áp nguyên bảng sáng:

- `#DC2626` → nền nút/điểm nhấn hiếm (`--ds-red`), chữ trắng 4.83:1; trên giấy dùng `--ds-red-deep` (berry `#A84554`, 5.08:1).
- `#D97706` → `--ds-gold-deep`, chỉ cho đồ họa / chữ lớn trên nền tối; vàng chủ đạo của Noël vẫn là `--ds-gold #E3BD7C` (8.43:1).
- `#EC4899` → `--ds-rose` cho đồ họa, gradient, glow; chữ hồng dùng `--ds-rose-soft #FFB3C7` (8.92:1).
- `#FFF1F2` → vai trò “giấy kem” do `--ds-paper #F8F0DF` / `--ds-paper-bright #FFFDF7` đảm nhiệm.
- `#0F172A` → `--ds-ink` / `--ds-text-on-accent #102B2C` trên các nền vàng–mint–hồng nhạt.

**Tỷ lệ vàng:** 70% đêm xanh (night/pine) · 20% kem–trắng ấm (chữ, giấy) · 8% vàng · 2% đỏ/hồng
làm điểm nhấn. Không màn nào được có hai “nắng vàng” cạnh tranh (2 nút vàng to, 2 dòng gradient
chói, v.v.).

---

## 3. Dữ liệu nguồn từ UI/UX Pro Max

Repo: `https://github.com/nextlevelbuilder/ui-ux-pro-max-skill` (MIT), dữ liệu tại
`src/ui-ux-pro-max/data/*.csv`. Máy không có Python nên nhóm A đã đọc CSV bằng Node (không
chép dữ liệu vào repo). Các hàng đã trích và dùng:

| Tệp | Hàng | Điều rút ra cho Noël |
| --- | --- | --- |
| `products.csv` | #139 Gift & Wishlist | “Celebration warm pink/gold/red + surprise accent”; pattern Minimal & Direct + Conversion; Key Effects “large gaps 48px+, color shift hover, scroll-snap” → **scroll-snap cho rail**, khoảng thở rộng, hover đổi màu nhẹ |
| `products.csv` | #45 Music Streaming, #12 Gaming, #39 Wedding/Event Planning | Player tối + điểm nhấn rực; game cần immersion nhưng “performance critical”; sự kiện cần chất lãng mạn aurora |
| `colors.csv` | #139 Gift & Wishlist | Bộ màu vàng/đỏ/hồng ở §2 |
| `colors.csv` | #45 Music Streaming (`#0F0F23`, card `#1B1B30`, chữ `#F8FAFC`, accent xanh lá) | Tham chiếu cho dialog nhạc tối; Noël giữ teal thay vì tím |
| `colors.csv` | #28 Dating App (`#FFF1F2` nền, `#881337` chữ) | Tham chiếu cho “giấy hồng” nếu sau này có thiệp nền sáng |
| `styles.csv` | #9, #10, #27, #48, #5, #3, #7, #19, #15 Motion-Driven, #16 Micro-interactions | Hướng phong cách §2; điều kiện accessibility của từng style: contrast 4.5, keyboard, visible focus, reduced motion |
| `typography.csv` | #21 Vietnamese Friendly (Be Vietnam Pro), #46 Wedding/Romance (script + serif), #1 Classic Elegant (Playfair Display) | Be Vietnam Pro là **font thân bài bắt buộc**; display Pattaya / font lấp lánh mới (nhóm F) |
| `motion.csv` | #1 Hover Subtle (150–200ms, dịch < 2px), #3 Complex (tối đa 1–2 phần tử), #4 Scroll Reveal (300–400ms, lệch 8–16px), #7 Stagger Subtle (20–40ms/mục), #9 Stagger Complex (400–700ms, split text chỉ cho tiêu đề < 8 từ), #10 Page Transition (exit ≤ 250ms), #15–16 Loading (shimmer 1200–1600ms), #17 Carousel (có nút dừng), #18–20 Ambient (1–3 lớp, chu kỳ 3–8s + drift 20s+, có công tắc tắt) | Toàn bộ §7 Motion |
| `ux-guidelines.csv` | #7 Excessive Motion, #9 Reduced Motion, #10 Loading States, #12 Continuous Animation, #13 Transform Performance, #15 Z-Index Management, #19 Content Jumping, #22 Touch Target Size, #28 Focus States, #36 Color Contrast, #40 ARIA Labels, #41 Keyboard Navigation, #67 Readable Font Size, #69 Horizontal Scroll, #76 Contrast Readability, #99 Motion Sensitivity, #100 Focus Not Obscured, #103 Dragging Movements, #104 Target Size, #112 Text Reflow, #113 Essential Text Truncation, #135 Unsaved Changes, #138 Persistent Errors, #141 Modal Dialog Focus | §8 Accessibility, §9 z-index, checklist §12 và toàn bộ `docs/GUI-AUDIT.md` |
| `app-interface.csv` | #1 Icon Button Labels, #2 Form Labels, #6 Touch Target, #11 Modal Escape, #24 Respect Reduced Motion, #28 Safe Area Insets, #29 Light/Dark Contrast, #30 No Gesture-Only Actions, #31 Dragging Alternatives | Quy tắc nút icon, form, safe-area, thao tác kéo (cây, room-decor, snowman) phải có nút bấm thay thế |
| `ui-reasoning.csv` | #139 Gift & Wishlist (anti-pattern: “Muted colors + Low energy”), #152 Kids Learning (Claymorphism, “Soft press 200ms”), #45 Music Streaming (anti-pattern: “Cluttered layout + Poor audio player UX”), #39 Wedding/Event Planning (Aurora + Soft UI) | Không để giao diện nhợt nhạt; nhấn mềm 200ms; player gọn, không nhồi |

> Quy ước trích dẫn: khi thêm GUI mới, ghi vào PR/commit hoặc `docs/GUI-AUDIT.md` hàng dữ liệu
> nào đã dùng (tên tệp + số `No`). Không cần chạy lại Python; có thể đọc CSV trực tiếp.

---

## 4. Tham chiếu token — *Token reference*

Toàn bộ token nằm trong `:root` của `design-system.css` (tiền tố `--ds-`). Bảng dưới là bản
diễn giải; **tệp CSS là nguồn sự thật** và `tools/ds-audit.mjs` kiểm tra 119 token bắt buộc.

### 4.1. Màu nền & bề mặt

| Token | Giá trị | Dùng cho |
| --- | --- | --- |
| `--ds-bg` | `#102B2C` (= `--night`) | Nền trang ban đêm |
| `--ds-bg-deep` | `#071A20` | Backdrop, nền sâu sau cảnh |
| `--ds-surface-1` | `#163B3A` | Thẻ tối, panel |
| `--ds-surface-2` | `#1C4844` | Thẻ nổi, hover bề mặt |
| `--ds-surface-paper` / `--ds-surface-paper-bright` | `#F8F0DF` / `#FFFDF7` | Giấy thiệp, dialog giấy, card polaroid |
| `--ds-surface-glass` / `--ds-surface-glass-strong` | `rgba(9,30,34,.62)` / `rgba(7,22,27,.92)` | Kính mờ; bản đục khi không có `backdrop-filter` |
| `--ds-border` / `--ds-border-strong` / `--ds-border-subtle` | vàng kem alpha .22 / .44 / .12 | Viền thường, viền nhấn, đường kẻ mảnh |
| `--ds-border-paper` | `#D9CAA9` | Viền trên giấy |
| `--ds-border-gold` / `--ds-border-rose` / `--ds-border-mint` | alpha .72 / .60 / .55 | Viền trạng thái chọn theo sắc thái |
| `--ds-aurora-cyan` / `-violet` / `-pink` / `-amber` | `#7FD8C0` `#A78BFA` `#EC4899` `#FFD58A` | Đèn cực quang, glow, biểu đồ trang trí |
| `--ds-aurora-gradient` | 4 lớp radial | Nền aurora tĩnh (luôn đặt sau nội dung, `aria-hidden`) |

### 4.2. Màu chữ & tỷ lệ tương phản (đã kiểm bằng `tools/ds-audit.mjs`)

Ngưỡng WCAG 2.2 AA: **4.5:1** chữ thường, **3.0:1** chữ lớn (≥ 24px hoặc ≥ 18.66px đậm) và
thành phần giao diện. Các cặp dưới đây được audit kiểm ở **cả** `:root` và
`@media (prefers-contrast: more)` (44 cặp × 2 = 88 phép đo, tất cả đạt).

| Token chữ | Mã | Trên `--ds-bg` | Trên `--ds-surface-1` | Trên `--ds-surface-2` | Ghi chú |
| --- | --- | --- | --- | --- | --- |
| `--ds-ink` | `#F4EFDF` | **13.01** | **10.61** | **8.86** | Thân bài trên nền tối |
| `--ds-ink-strong` | `#FDF8EC` | **14.11** | **11.51** | — | Tiêu đề, chữ nhấn |
| `--ds-text-muted` | `#BCCBC0` | **8.86** | **7.23** | **6.04** | Chữ phụ |
| `--ds-text-soft` | `#9FB2A6` | **6.69** | **5.46** | **4.56** | Chú thích nhỏ (không nhỏ hơn 12px) |
| `--ds-gold` / `--ds-text-gold` | `#E3BD7C` | **8.43** | **6.88** | 5.75 | Eyebrow, nhãn vàng |
| `--ds-gold-strong` | `#FFD98F` | **11.09** | — | — | Fallback của chữ lấp lánh, hover vàng |
| `--ds-gold-deep` | `#D97706` | **4.70** | 3.83 (chỉ chữ lớn/đồ họa) | — | Màu “Gift gold” |
| `--ds-rose-soft` / `--ds-text-rose` | `#FFB3C7` | **8.92** | **7.28** | **6.08** | Chữ hồng hợp lệ |
| `--ds-rose` | `#EC4899` | 4.24 → **chỉ đồ họa/chữ lớn ≥ 3.0** | 3.46 | — | Không dùng làm chữ thường |
| `--ds-mint` / `--ds-text-mint` | `#8CE9D5` | **10.49** | **8.56** | **7.15** | Thành công, nhãn mint |
| `--ds-mint-soft` | `#C4F7EC` | **12.72** | **10.38** | — | Highlight mint |
| `--ds-danger-text` / `--ds-text-danger` | `#FF9FB4` | **7.74** | **6.32** | **5.28** | Lỗi trên nền tối (không dùng đỏ thuần) |

| Token chữ trên giấy | Mã | Trên `--ds-paper` | Trên `--ds-paper-bright` |
| --- | --- | --- | --- |
| `--ds-text-on-paper` | `#283E34` | **10.13** | **11.29** |
| `--ds-text-muted-on-paper` | `#55675C` | **5.32** | **5.93** |
| `--ds-text-gold-on-paper` | `#8A6420` | **4.72** | **5.26** |
| `--ds-text-danger-on-paper` | `#A84554` (berry) | **5.08** | **5.67** |

| Cặp nền/chuỗi đặc biệt | Tỷ lệ | Quy tắc |
| --- | --- | --- |
| `#FFFFFF` trên `--ds-red #DC2626` | **4.83** | Nút đỏ quà tặng (chữ trắng) |
| `#FFFFFF` trên `--ds-red-deep #A84554` | **5.76** | Nút berry |
| `--ds-text-on-accent #102B2C` trên `--ds-gold` / `-gold-strong` / `-mint` / `-mint-soft` / `-rose-soft` | **8.43 / 11.09 / 10.49 / 12.72 / 8.92** | Chữ trên nút vàng, mint, hồng nhạt |
| `--ds-gradient-gold` (stops `#FFE9BD → #E3BD7C → #C9975A`) + chữ `#102B2C` | **12.57 → 8.43 → 5.74** | Nút vàng; stop tối nhất vẫn ≥ 4.5 |
| `--ds-gradient-rose`, `--ds-gradient-gift` | không mang chữ | Chỉ trang trí: ruy băng, glow, nền không chữ |
| Chữ lấp lánh (`.ds-sparkle-text`: `#FFE9B8 #FFD98F #FFF7E0 #FFC9D8`) trên `--ds-bg` | 8.92 – 13+ | Không đặt trên giấy; tắt animation khi reduced motion; fallback màu đặc khi forced-colors/contrast |
| Chế độ `prefers-contrast: more` | muted `#E8EEE2` (≥ 8.62 trên surface-2), soft `#D5DED2`, paper-muted `#3C4C42` (8.04) | Token tự đổi trong `design-system.css`; a11y.css vẫn quản `--line` / `--muted` |

### 4.3. Chữ

| Token | Giá trị | Ghi chú |
| --- | --- | --- |
| `--ds-font-body` | `"Be Vietnam Pro", "Segoe UI", system-ui, …` | Thân bài, nhãn, nút, form — phủ đủ dấu tiếng Việt |
| `--ds-font-display` | `"Pattaya", "Be Vietnam Pro", … cursive` | Tiêu đề script, tên cây, lời chúc |
| `--ds-font-sparkle` | `var(--display-sparkle, "Pattaya"), …` | Đọc biến `--display-sparkle` do `assets/fonts/fonts.css` khai báo (`'Playfair Display', 'Be Vietnam Pro', Georgia, serif`); fallback Pattaya. `--lyric-script` = `'Dancing Script', 'Pattaya', cursive` |
| `--ds-text-2xs … --ds-text-2xl` | `.75 / .8125 / .875 / 1 / 1.125 / 1.375 / 1.75 rem` | 12 → 28px |
| `--ds-text-3xl / 4xl / 5xl` | `clamp(2rem, 1.2rem+3.4vw, 3.4rem)` / `clamp(2.5rem, 1.2rem+5.6vw, 5.2rem)` / `clamp(3rem, 1.4rem+8vw, 7.5rem)` | Tiêu đề lớn, tiêu đề phim; luôn có min/max |
| `--ds-leading-display / tight / snug / body / relaxed` | `1.08 / 1.2 / 1.4 / 1.6 / 1.75` | Display 1.08–1.2; thân bài 1.5–1.6 |
| `--ds-tracking-display / label / eyebrow` | `-.03em / .12em / .16em` | Chỉ tracking âm cho tiêu đề sans lớn; eyebrow viết hoa giãn chữ |

### 4.4. Khoảng cách, bán kính, bóng đổ

- **Spacing 4px:** `--ds-space-1…11` = 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80px.
  `--ds-gutter: clamp(16px, 3vw, 40px)`; `--ds-measure: 65ch`; `--ds-measure-display: 22ch`.
- **Safe area:** `--ds-safe-top/right/bottom/left` = `env(safe-area-inset-*, 0px)`;
  `--ds-header-h: 64px` cho `scroll-padding-top` / offset sticky.
- **Bán kính:** `xs 8 · sm 12 · md 16 · lg 22 (= --radius) · xl 28 · 2xl 36 · pill 999`.
  Clay dùng bán kính lớn (16–28px) + viền sáng trong; không trộn góc vuông 0px với bo tròn trong
  cùng một cụm (trừ biểu tượng nhỏ).
- **Bóng:** `--ds-shadow-clay` (viền sáng trong + đáy tối + đổ mềm), `--ds-shadow-clay-press`
  (lún khi nhấn), `--ds-shadow-card`, `--ds-shadow-paper`, `--ds-shadow-lift`,
  `--ds-shadow-glow-gold/rose/mint`, `--ds-shadow-focus` (quầng vàng 4px).

### 4.5. Chuyển động (tóm tắt token)

| Token | Giá trị | Dùng cho |
| --- | --- | --- |
| `--ds-ease-out` | `cubic-bezier(.16, 1, .3, 1)` | Mặc định cho mọi vào/hover/nhấn |
| `--ds-ease-spring` | `cubic-bezier(.34, 1.56, .64, 1)` | Nhấn clay nảy nhẹ (nút, chip, hộp quà) |
| `--ds-ease-in-out` | `cubic-bezier(.65, 0, .35, 1)` | Chuyển cảnh, morph |
| `--ds-ease-soft` | `cubic-bezier(.2, .7, .25, 1)` | Đồng bộ với các sheet hiện có (snowman/room-decor) |
| `--ds-dur-instant / fast / base / slow / slower` | `100 / 150 / 220 / 300 / 400 ms` | Nhấn, hover, tab, panel, chuyển cảnh |
| `--ds-dur-reveal` / `--ds-dur-cap` | `620ms` / `800ms` | Trần cho hiệu ứng vào và trần tuyệt đối cho transition UI |
| `--ds-dur-ambient` | `17s` | Chu kỳ trôi nền (khớp `motion.css`) |
| `--ds-stagger-tight / base / loose` | `30 / 55 / 80 ms` | 3–8 mục · 8–16 mục · tiêu đề ngắn ≤ 8 ký tự |

### 4.6. Tiêu điểm, chạm, z-index

| Token | Giá trị |
| --- | --- |
| `--ds-focus-color` / `--ds-focus-width` / `--ds-focus-offset` | `#FFD98F` / `3px` (4px khi `prefers-contrast: more`) / `3px` (4px khi contrast) |
| `--ds-shadow-focus` | `0 0 0 4px rgba(255,217,143,.22), 0 0 18px rgba(255,217,143,.35)` |
| `--ds-touch-min` / `--ds-touch-gap` | `44px` / `8px` |
| `--ds-z-base / raised / sticky / overlay / dialog / toast` | `0 / 10 / 20 / 30 / 50 / 60` |
| Ngoại lệ đã đăng ký | `--ds-z-pwa: 95`, `--ds-z-sparkle: 120`, `--ds-z-skip-link: 400` |

---

## 5. Quy tắc chữ — *Typography*

- **Hai giọng, một gia đình.** `Be Vietnam Pro` (400/500/600/700) cho mọi thứ người dùng phải
  đọc, bấm, nhập. `Pattaya` / `--ds-font-sparkle` chỉ cho **một** điểm nhấn mỗi khung nhìn: tên
  gọi, từ khóa trong tiêu đề, lời chúc lớn — không dùng cho nút, nhãn form, thông báo lỗi.
- **Tiếng Việt có dấu là mặc định.** Không đặt `text-transform: uppercase` lên câu dài tiếng
  Việt (dấu bị nặng, khó đọc); chỉ uppercase cho eyebrow ngắn ≤ 5 từ với `letter-spacing ≥ .12em`.
  Không dùng font script cho văn bản dài hoặc cỡ nhỏ: dấu dễ chồng, khó đọc.
- **Line-height:** display `1.08–1.2` (`--ds-leading-display` / `-tight`), tiêu đề thường
  `1.2–1.3`, thân bài `1.5–1.6` (`--ds-leading-body`), ghi chú `1.6–1.75`. Dùng số không đơn vị.
- **Cỡ chữ:** thân bài 16px (`--ds-text-md`), input ≥ 16px trên mobile (tránh iOS zoom, `share.css`
  đã làm đúng ở dòng 736). Nhãn nhỏ nhất **12px** (`--ds-text-2xs`); 13–14px cho metadata.
  **Cấm** cỡ 6–11px cho bất cứ chữ nào người dùng cần đọc (hiện còn nhiều ở `decor.css`,
  `snowman.css` — xem GUI-AUDIT).
- **Độ dài dòng:** thân bài ≤ 65ch (`--ds-measure`); display ≤ 22ch (`--ds-measure-display`).
  Dùng `text-wrap: balance` cho tiêu đề ngắn, `pretty` cho đoạn dẫn; không bao giờ cắt tiêu đề,
  nhãn nút, thông báo lỗi bằng `line-clamp` hoặc `text-overflow: ellipsis` (UX #113).
- **Co giãn:** mọi cỡ lớn dùng `clamp(min, fluid, max)` với **min ≥ 2rem** để ở 320px hoặc zoom
  200% chữ vẫn đọc được; không đặt `height` cố định cho khối chứa tiêu đề; không `overflow: hidden`
  trên khối chữ (trừ rail ngang có chủ đích).
- **Chữ lấp lánh:** `.ds-sparkle-text` (gradient vàng → kem → hồng, animation 7s) tối đa **một**
  phần tử mỗi khung nhìn, chỉ trên nền tối; tự tắt animation và rơi về màu đặc khi
  `prefers-reduced-motion`, `data-motion="reduce"`, `prefers-contrast: more`, `forced-colors`.
- **Nạp font:** mọi `@font-face` có `font-display: swap`; không tải font từ mạng ngoài (font
  trong `assets/fonts/` kèm giấy phép OFL: Be Vietnam Pro, Pattaya, Dancing Script, Playfair
  Display). `--display-sparkle` (Playfair Display) và `--lyric-script` (Dancing Script) do
  `fonts.css` khai báo và đã có trong kho; `--ds-font-sparkle` đọc `--display-sparkle`, fallback
  Pattaya.

---

## 6. Công thức thành phần — *Component recipes*

Mã dưới đây là mẫu chuẩn; tên lớp hiện có (`pill-button`, `primary-button`, …) giữ nguyên cho
tới khi chủ sở hữu tệp chuyển sang token. Khi viết CSS mới, ưu tiên token `.ds-*` và biến `--ds-*`.

### 6.1. Nút chính — vàng (khuyến nghị mặc định)

```css
.btn-primary {
  display: inline-flex; align-items: center; justify-content: center; gap: var(--ds-space-2);
  min-width: var(--ds-touch-min); min-height: var(--ds-touch-min);
  padding: 0 var(--ds-space-6); border-radius: var(--ds-radius-pill);
  border: 1px solid var(--ds-gold-strong);
  background: var(--ds-gradient-gold); color: var(--ds-text-on-accent);
  font: 700 var(--ds-text-sm)/1.2 var(--ds-font-body);
  box-shadow: var(--ds-shadow-glow-gold), var(--ds-shadow-clay);
  transition: transform var(--ds-dur-fast) var(--ds-ease-out),
              filter var(--ds-dur-fast) var(--ds-ease-out);
}
.btn-primary:hover { transform: translateY(-1px); filter: brightness(1.05); }
.btn-primary:active { transform: translateY(1px) scale(.97); box-shadow: var(--ds-shadow-clay-press); }
```

### 6.2. Nút phụ — kính / viền (`.ds-pill`)

Viền `--ds-border-strong`, nền `rgba(244,230,201,.06)`, chữ `--ds-ink`; khi chọn:
`aria-pressed="true"` → nền `--ds-gradient-gold`, chữ `--ds-text-on-accent`, glow vàng.
Nút phụ không bao giờ dùng màu đỏ.

### 6.3. Nút đỏ quà tặng (tối đa 1 / khung nhìn, chỉ cho hành động chính của “mở quà / gửi đi”)

```css
.btn-gift {
  min-height: var(--ds-touch-min); padding: 0 var(--ds-space-6);
  border-radius: var(--ds-radius-pill); border: 1px solid rgba(255,255,255,.18);
  background: var(--ds-red); color: var(--ds-text-on-red);
  box-shadow: var(--ds-shadow-glow-rose), var(--ds-shadow-clay);
}
.btn-gift:hover { filter: brightness(1.06); transform: translateY(-1px); }
```

Không dùng chữ trắng trên `--ds-gradient-gift` (stop vàng chỉ đạt 3.19:1 với chữ trắng).

### 6.4. Thẻ kính (`.ds-glass`)

`--ds-surface-glass`, viền `--ds-border`, `backdrop-filter: blur(14px) saturate(1.2)` (có
`@supports not` rơi về `--ds-surface-glass-strong`), bán kính `--ds-radius-lg`, bóng
`--ds-shadow-card`. Nội dung trong thẻ kính luôn dùng chữ `--ds-ink` trở lên; không đặt chữ
`--ds-text-soft` trên kính khi không kiểm được nền phía sau (nền phải tối).

### 6.5. Thẻ giấy / dialog giấy (thiệp, cài đặt, lời chúc)

Nền `--ds-surface-paper` hoặc `--ds-paper-bright`, chữ `--ds-text-on-paper`, viền
`--ds-border-paper`, bóng `--ds-shadow-paper`, bán kính `--ds-radius-lg` (mobile: 16px).
Tiêu đề dùng `--ds-font-display` xen kẽ `--ds-font-body` đậm; nút chính trong dialog giấy dùng
nền `--ds-red-deep` hoặc `--ds-text-on-paper` với chữ trắng, **không** dùng vàng nhạt trên giấy
(vàng nhạt `#E3BD7C` trên giấy chỉ ~1.6:1).

### 6.6. Rail cuộn ngang (`.ds-rail`) — cho người tuyết, sao, phụ kiện, preset

```html
<div class="ds-rail" role="group" aria-label="Phụ kiện"> …nút 44px… </div>
```

`overflow-x: auto; flex-wrap: nowrap; scroll-snap-type: x proximity; scroll-padding-inline: 4px;
overscroll-behavior-x: contain; scrollbar-width: thin` + thanh cuộn gradient vàng→hồng 6px;
phần tử `scroll-snap-align: start`. **Bắt buộc** kèm nút cuộn trái/phải ≥ 44px (hoặc nút
“xem thêm”) để không phụ thuộc thao tác kéo (WCAG 2.2 Dragging Movements, UX #103;
`app-interface.csv` #31), bàn phím Tab/Arrow hoạt động, và `:focus-visible { outline-offset: -2px }`
để ring không bị cắt. Không ẩn thanh cuộn hoàn toàn. `.snowman-options` đã được gắn thanh cuộn
mảnh trong `design-system.css` (vô hại khi còn `flex-wrap`).

### 6.7. Dialog

- Dùng `<dialog>` + `showModal()` (top layer, trap focus, Esc sẵn có). Không tự dựng overlay
  `position: fixed` trừ khi môi trường không hỗ trợ (khi đó cần `role="dialog" aria-modal="true"`,
  `z-index: var(--ds-z-dialog)`).
- `aria-labelledby` trỏ tới tiêu đề; `aria-describedby` tới đoạn dẫn; nút đóng **luôn có**
  `aria-label` tiếng Việt (“Đóng …”), kích thước 44px; đóng bằng Esc và click backdrop.
- Khi mở: chuyển focus vào tiêu đề/nút đóng; khi đóng: trả focus về nút đã mở (UX #141).
- Có thay đổi chưa lưu (form cài đặt, tên cây): hỏi xác nhận trước khi đóng (UX #135).
- Mobile: `width: min(100vw - 24px, …)`; `max-height: min(94dvh, …)`; cuộn bên trong dialog
  (`overscroll-behavior: contain`), không đẩy trang nền. Không dùng `100vh`.
- Vào/ra: 220–320ms `--ds-ease-out` (ví dụ `share.css:38` 320ms), không delay dài trước khi
  hiện nội dung; dưới reduced-motion hiện tức thì.

### 6.8. Toast & thông báo

- Toast: `role="status" aria-live="polite"`, `z-index: var(--ds-z-toast)`, nền
  `--ds-surface-glass-strong` hoặc giấy, chữ đạt 4.5:1; tự ẩn **chỉ** với xác nhận không quan
  trọng (UX #138). Lỗi lưu, lỗi tạo ảnh, lỗi nhập liệu phải hiện tại chỗ (inline, `role="alert"`)
  và **không tự biến mất**; ví dụ đúng: `#settings-dialog .form-error[role=alert]`
  (`src/settings/component.rs:93`).
- Thông báo trạng thái trong màn (đang phát, đã lưu, đã sao chép) dùng `role="status"`.

### 6.9. Nhãn, eyebrow, badge

- Eyebrow: 12px tối thiểu, `letter-spacing: .14–.18em`, màu `--ds-gold` (nền tối) /
  `--ds-text-gold-on-paper` (giấy), uppercase ngắn. Hiện nhiều eyebrow chỉ 9–10px → rủi ro.
- Badge đếm/điểm: dùng `font-variant-numeric: tabular-nums`, chừa sẵn chỗ (reserve space) để số
  nhảy không xô layout (UX #19, #118). Badge không thay thế nhãn nút.
- Trạng thái chọn không chỉ dựa vào màu: kèm `aria-pressed`, dấu ✓/viền sáng/độ dày viền
  (UX #37).

### 6.10. Form & lỗi

Nhãn hiển thị liên kết `for`/`id` (không chỉ placeholder); input `min-height: 44px`, chữ ≥16px
mobile, viền `--ds-paper-line`, focus ring đỏ berry `#8F3D48` trên giấy (share.css:212) hoặc
`--ds-focus-color` trên nền tối; lỗi đặt cạnh trường, `aria-describedby` + `aria-invalid`, sửa
xong thì xóa lỗi (UX #131); không khóa nút submit trước khi người dùng thử (UX #134); giữ dữ
liệu đã nhập khi lỗi (UX #133).

### 6.11. Vòng tiêu điểm (focus ring)

- Nền tối: `outline: 3px solid var(--ds-focus-color); outline-offset: 3px;` + tuỳ chọn
  `box-shadow: var(--ds-shadow-focus)` (motion.css:100-104).
- Giấy: `outline: 3px solid #8F3D48; outline-offset: 3px` (share.css:212).
- Thành phần nằm trong vùng `overflow: hidden` / rail: `outline-offset: -2px` (như
  `.snowball-canvas`, `motion.css`, `.ds-rail`).
- `forced-colors: active`: `outline-color: Highlight` (a11y.css:193-197).
- Không viết `:focus { outline: none }` trừ khi cùng khối hoặc khối kế tiếp có `:focus-visible`
  thay thế (audit sẽ cảnh báo).

---

## 7. Chuyển động — *Motion*

Lấy từ `motion.csv` (#1–#20) và `ux-guidelines.csv` (#7, #9, #12, #13, #99).

| Tình huống | Thời lượng | Easing | Ghi chú |
| --- | --- | --- | --- |
| Hover / nhấn nút | 100–200 ms | `--ds-ease-out` | Dịch chuyển < 2px + `scale(.96–.97)` khi nhấn; không animate `width/height/top/left` |
| Đổi trạng thái (chip, tab, màu) | 150–220 ms | `--ds-ease-out` | Chỉ `transform`, `opacity`, `color`, `background-color`, `border-color` |
| Panel / dialog / drawer | 220–320 ms | `--ds-ease-out` | Vào chậm hơn ra (exit ≤ 250ms); nội dung không chờ animation mới hiện |
| Reveal khi cuộn | 300–400 ms (tối đa 620ms) | `--ds-ease-out` | Lệch 8–16px; phần tử đã cuộn qua không ẩn lại; nội dung không được ẩn mặc định nếu thiếu JS |
| Stagger | 20–40 ms (3–8 mục) · 40–70 ms (8–16) · 60–100 ms (tiêu đề ngắn) | — | Tổng thời gian ≤ ~800 ms; không stagger quá 16 mục |
| Split text (phim, lyric) | 400–700 ms mỗi dòng/từ | `--ds-ease-out` | Chỉ tiêu đề/lời ≤ 8 từ mỗi cụm; luôn có `aria-label` đầy đủ + các mảnh `aria-hidden="true"` |
| Chuyển cảnh (scene) | 300–400 ms | `--ds-ease-in-out` / `--ds-ease-soft` | Không khóa điều hướng quá 250ms khi thoát |
| Ambient (aurora, tuyết rơi, glow) | 8–17 s mỗi lớp, tối đa 3 lớp | tuyến tính / `ease-in-out` | Chỉ `transform`/`opacity`; tạm dừng khi tab ẩn (`data-page-hidden`) hoặc offscreen; có công tắc giảm chuyển động |
| Loading / skeleton | 1.2–1.6 s mỗi vòng | `ease-in-out` | Chỉ khi chờ > 300ms; tôn trọng reduced motion (hiện trạng thái tĩnh) |
| Trần tuyệt đối | **800 ms** cho transition UI | — | Ngoại lệ: phim “Khế ước” (30–36 s, có tua/bỏ qua) và ambient |

**Quy tắc cứng**

1. **Chỉ `transform` và `opacity`** cho animation (kể cả `translate`, `scale`, `rotate` độc lập).
   Không animate `width`, `height`, `top`, `left`, `margin`, `font-size`, `box-shadow` (trừ glow
   tĩnh đổi tức thì), `filter: blur` khối lớn. Ngoại lệ có kiểm soát: `background-position` của
   `.ds-sparkle-text` (1 dòng tiêu đề), `filter: brightness()` trên nút (rẻ).
2. **Tối đa 1–2 phần tử chuyển động chính mỗi khung nhìn** (UX #7). Vòng lặp vô hạn chỉ dành cho
   ambient đã có công tắc và trạng thái tĩnh tương đương; không animation vô hạn trên biểu tượng
   trang trí.
3. **Tôn trọng cả hai công tắc**:
   ```css
   @media (prefers-reduced-motion: reduce) { /* tắt animation/transition của bạn */ }
   html[data-motion="reduce"] .your-thing { animation: none !important; transition: none !important; }
   ```
   Lưu ý hiện trạng: `index.html:7` đặt `data-motion="full"` trừ khi người dùng tự bật giảm
   trong app; vì vậy **chỉ** dựa vào `data-motion="reduce"` là chưa đủ cho người dùng hệ điều
   hành bật “giảm chuyển động” (xem GUI-AUDIT P1-01).
4. **Phim “Khế ước” / nội dung tự phát**: có nút “Bỏ qua phần mở đầu” ≥ 44px luôn thấy; sau khi
   phim chạy tự động, mọi chuyển động nền phải dừng hoặc giảm mạnh; với reduced motion hiện
   khung tĩnh có thể đọc ngay + nút vào thẳng; không có tiếng ồn đột ngột (âm thanh chỉ khi
   người dùng giữ quà / bấm).
5. **Không nhấp nháy > 3 lần/giây**; không parallax trên chữ; không scroll-jacking (UX #99).
6. **Dọn dẹp**: `will-change` gỡ sau khi animation xong; observer/listener gỡ khi unmount;
   animation dừng khi `document.hidden` hoặc phần tử ra khỏi khung nhìn.
7. **Ngân sách máy yếu** (máy đích 2 nhân / 8GB, Chrome thật đang mở): tối đa 2–3 lớp GPU cho
   ambient; tránh `backdrop-filter` chồng nhiều lớp; `[data-lite]` và `data-page-hidden` phải
   tắt được chuyển động trang trí.

---

## 8. Khả năng truy cập — *Accessibility*

| Hạng mục | Quy tắc | Kiểm bởi |
| --- | --- | --- |
| Tương phản | Chữ thường ≥ 4.5:1; chữ lớn (≥ 24px, hoặc ≥ 18.66px đậm) & icon/biên dạng điều khiển ≥ 3:1. Dùng bảng §4.2; không tự pha màu mới khi chưa đo | `ds-audit` (token), CDP/axe (runtime) |
| Tiêu điểm | Ring 3px vàng nhạt, offset 3–4px, thấy rõ trên mọi nền; focus không bị che bởi header/sticky (thêm `scroll-padding-top: calc(var(--ds-header-h) + var(--ds-safe-top))`); dialog trả focus về nút mở | `ds-audit` + CDP Tab |
| Bàn phím | Mọi thao tác làm được không cần chuột: kéo xoay cây → phím mũi tên/Home (đã có); kéo thanh rail → nút cuộn/Tab; kéo trang trí phòng → nút lên/xuống/xoay; Esc đóng dialog; Enter/Space kích hoạt nút | CDP + `tests/responsive.mjs` |
| Chạm | ≥ 44×44 px (kể cả trong media query ngắn); cách nhau ≥ 8px; vùng chạm có thể lớn hơn hình vẽ (padding trong suốt) | `ds-audit` + CDP |
| Tên truy cập | Nút icon có `aria-label` tiếng Việt; input có `<label for>` (kể cả `sr-only` khi thiết kế không muốn nhãn nhìn thấy); nhóm nút `role="group" aria-label`; SVG trang trí `aria-hidden="true"` | đọc mã + CDP |
| Trạng thái | `aria-pressed` cho nút bật/tắt, `aria-expanded` cho mục mở rộng, `aria-current="step"` cho bước đang chọn, `aria-live="polite"` cho trạng thái, `role="alert"` cho lỗi | đọc mã |
| Chữ động / split text | Phần tử cha có `aria-label` (hoặc `sr-only`) chứa **toàn bộ câu**; các mảnh chữ `aria-hidden="true"`; không đổi `aria-label` liên tục gây ồn; vùng lyric `aria-live="off"` | đọc mã + CDP |
| Reflow & zoom | 320px CSS và zoom 200% (tương đương 640px@2x hoặc 1440px@200%): không cuộn ngang, không cắt chữ, không mất nút; đơn vị `rem`/`dvh`/`svh`; không `100vh` | CDP `tests/responsive.mjs` |
| Safe area | Nội dung sát mép (skip link, PWA dock, phim toàn màn, header, dialog toàn màn, thanh điều khiển dưới) phải cộng `env(safe-area-inset-*)` | đọc mã |
| Trạng thái rỗng / lỗi | Danh sách rỗng có lời giải thích + hành động; lỗi nói rõ chuyện gì và làm gì tiếp; lỗi không tự biến mất; nút đang xử lý có nhãn “Đang …” và chặn bấm đúp | đọc mã + test |
| Reduced motion | Cả `prefers-reduced-motion` và `data-motion="reduce"`; tắt luôn parallax, split-text, sparkle, autoplay loop | `ds-audit` (một phần) + CDP |
| Contrast / forced colors | `prefers-contrast: more` nâng chữ phụ/viền; `forced-colors: active` dùng `Canvas/CanvasText/Highlight`, giữ viền | đọc CSS + CDP |
| Không chỉ dùng màu | Trạng thái chọn/khóa/lỗi kèm biểu tượng, chữ, hoặc viền khác kiểu | đọc mã |

---

## 9. Tầng z-index — *Z-index layers*

| Tầng | Token | Giá trị | Ví dụ | Quy tắc |
| --- | --- | --- | --- | --- |
| Nền | `--ds-z-base` | 0 | Cảnh, canvas, aurora | Không đặt z-index dương cho nền |
| Nổi trong cảnh | `--ds-z-raised` | 10 | Thẻ nổi, nhãn, preview | Trong stacking context của cảnh (`isolation: isolate`) |
| Dính / chrome | `--ds-z-sticky` | 20 | Header dính, thanh điều khiển cảnh, skip trong cảnh | Không che focus: cộng `scroll-padding-top` |
| Phủ | `--ds-z-overlay` | 30 | Scrim, drawer, game fullscreen overlay | Có nút đóng + Esc; trả focus |
| Dialog (dự phòng) | `--ds-z-dialog` | 50 | Chỉ khi không dùng được top layer | Ưu tiên `<dialog>.showModal()` |
| Toast | `--ds-z-toast` | 60 | `#toast`, popover trạng thái | Không che nút chính; `role="status"` |
| Ngoại lệ đã đăng ký | `--ds-z-pwa` 95 · `--ds-z-sparkle` 120 · `--ds-z-skip-link` 400 · `.boot` 200/201 | — | PWA dock, hạt lấp lánh, skip link, boot | Không dùng cho UI mới; muốn thêm phải cập nhật `Z_ALLOWLIST` trong `tools/ds-audit.mjs` kèm lý do |

- Không viết số z-index mới > 100. `ds-audit` sẽ cảnh báo mọi giá trị > 100 không có trong
  `Z_ALLOWLIST`.
- Hiện trạng dùng 0–12 rời rạc (xem histogram trong `ds-audit`); khi chạm tệp nào, gom về thang
  trên. `<dialog>` mở bằng `showModal()` luôn nằm trên top layer nên không cần z-index.
- `isolation: isolate` / `transform` / `filter` tạo stacking context mới — z-index bên trong
  không “đua” với bên ngoài.

---

## 10. Đáp ứng & điểm ngắt — *Responsive & breakpoints*

Thiết kế **mobile-first**, kiểm tối thiểu các khung:

| Khung | Vai trò | Lưu ý |
| --- | --- | --- |
| **320×568** | Sàn cứng | Không cuộn ngang; chữ ≥ 12px; tiêu đề clamp min 2rem; nút 44px; rail cuộn ngang |
| **360×640 / 390×844** | Điện thoại chính | 1 cột; dialog gần toàn màn (`calc(100vw - 24px)`); input 16px |
| **768×1024** | Tablet dọc | 2 cột ở studio; player chuyển layout 2–3 cột (room.css ≤1099px) |
| **844×390** (và ≤ 520px cao) | Điện thoại ngang | **Không hạ vùng chạm**; rút gọn nội dung phụ thay vì thu nhỏ nút/chữ; dùng `dvh` |
| **1440×900** | Máy để bàn chính | Bố cục đầy đủ; max-width nội dung 1360–1600px |
| **1920×1080** | Màn lớn | Không kéo giãn chữ quá 65ch; cảnh giữ tỷ lệ, căn giữa |
| **Zoom chữ 200%** | WCAG 1.4.4 | Không cắt chữ/nút; chiều cao khối chữ `auto`; không `height` cố định cho tiêu đề |

Điểm ngắt đang dùng trong mã (giữ nhất quán khi sửa): `380`, `420`, `480`, `520` (cao),
`600`, `699/700`, `760`, `880`, `950/1099`, `1100/1280`, `1500`. Quy tắc:

- Dùng `dvh`/`svh` (không `100vh`); `min-height` thay vì `height` cho khối nội dung.
- `@container` cho thành phần (player, dialog) khi có thể — hiện `room.css`, `player.css`,
  `snowball.js` đã dùng.
- Không có media query nào được đặt `min-height`/`min-width` < 44px cho nút, chip, tab, link.
- Landscape thấp (≤ 520 px cao): thẻ nhạc cạnh bên ẩn bớt nhãn phụ (`.mp-now-label.eyebrow`,
  tên nghệ sĩ) để hai dòng lời vẫn nằm trên thanh điều khiển (`room.css`, `player.css`); giữ
  nguyên vùng chạm 44px.
- `prefers-reduced-motion`, `prefers-contrast: more`, `forced-colors: active` là ba khối bắt
  buộc trong mọi tệp CSS mới.

---

## 11. Biểu tượng — *Iconography*

- **Bộ:** SVG nội tuyến / sprite `#sparkle`, `#snowflake` trong `art.rs`; emoji chỉ làm trang trí
  kèm `aria-hidden="true"` (ví dụ ô “Món nhỏ làm bằng tay” trong `decor/panels.rs:41`), không
  dùng emoji làm biểu tượng chức năng duy nhất.
- **Kiểu:** nét mảnh 1.6–2px, đầu bo tròn, `currentColor`; kích thước 20–24px bên trong vùng
  chạm 44px. Không trộn biểu tượng đặc (filled) và nét (outline) trong cùng một hàng.
- **Nút chỉ có icon:** bắt buộc `aria-label` tiếng Việt + `title` (nếu cần) và kích thước 44px
  (`#decor-close`, `#close-wish`, `.pwa-dismiss`, `.snowman-card-close` là mẫu đúng).
- **Nhất quán ngữ nghĩa:** ✦/✧ = lấp lánh, ❄ = tuyết, ♥ = yêu thích (kèm `aria-pressed`),
  ↶ = hoàn tác, →/← = tiến/lùi. Không dùng cùng một ký tự cho hai hành động khác nhau.
- **Không tải icon từ mạng**; mọi icon phải hoạt động offline (PWA).

---

## 12. Áp dụng cho GUI mới — *Applying the system to new GUI*

Quy trình 8 bước, bắt buộc cho mọi màn hình / thành phần mới:

1. **Viết câu mục tiêu** một dòng: người dùng là ai, cảm xúc gì, hành động chính là gì (1 CTA).
2. **Tra dữ liệu UI/UX Pro Max**: đọc `products.csv` / `styles.csv` / `colors.csv` /
   `typography.csv` / `ux-guidelines.csv` / `motion.csv` liên quan; ghi lại tên tệp + số `No`
   vào mô tả thay đổi. Không cần Python — dùng Node đọc CSV hoặc xem bảng §3.
3. **Chọn token, không chọn mã màu mới.** Nếu thật sự cần màu mới: thêm vào `design-system.css`
   dưới dạng `--ds-*`, thêm cặp vào `REQUIRED_PAIRS` trong `tools/ds-audit.mjs`, chạy audit.
4. **Dựng bố cục** bằng token khoảng cách/bán kính; chừa chỗ trước cho nội dung động (badge, lỗi,
   trạng thái tải) để không xô layout (UX #19); vùng chạm ≥ 44px.
5. **Viết CSS** trong tệp của màn (hoặc tệp chủ sở hữu), chỉ dùng `--ds-*` / token hiện có;
   thêm khối `@media (prefers-reduced-motion: reduce)` + `html[data-motion="reduce"]`,
   `@media (prefers-contrast: more)` và `@media (forced-colors: active)`.
6. **Bàn phím & trợ năng**: thứ tự Tab theo thị giác, `aria-label`/`aria-pressed`/`aria-live`,
   nút đóng dialog, trả focus, `aria-hidden` cho trang trí, văn bản thay thế cho canvas.
7. **Chạy `node --check`** cho JS mới (nếu có) và **`node tools/ds-audit.mjs`** → phải PASS,
   không thêm cảnh báo mới ngoài danh sách đã biết (hoặc ghi rõ lý do vào GUI-AUDIT).
8. **Bàn giao cho lead**: liệt kê tệp mới cần thêm vào `index.html`/`sw.js` (subagent không tự
   sửa hai tệp này), selector cho test CDP, các khung cần kiểm (320, 390, 768, 844×390, 1440,
   zoom 200%, reduced motion, contrast).

**Checklist rút gọn** (bản đầy đủ ở `docs/GUI-AUDIT.md` § Checklist):

- [ ] 1 CTA chính / khung nhìn; không cạnh tranh hai nút vàng
- [ ] Mọi màu chữ đạt ≥ 4.5:1 trên nền thực tế (không chỉ trên token)
- [ ] `:focus-visible` rõ trên mọi điều khiển, không bị che/cắt
- [ ] Vùng chạm ≥ 44px ở mọi breakpoint (kể cả 844×390)
- [ ] Không chữ < 12px; thân bài 16px; tiêu đề không bị cắt
- [ ] Không cuộn ngang ở 320px và zoom 200%
- [ ] Reduced motion (OS + trong app) hiện trạng thái tĩnh đọc được
- [ ] Safe area cho thành phần sát mép; `dvh` thay `vh`
- [ ] z-index trong thang `--ds-z-*`; dialog dùng `showModal()` + trả focus
- [ ] Lỗi inline, không tự biến mất; trạng thái rỗng có lối thoát
- [ ] `node tools/ds-audit.mjs` PASS

---

## 13. Phản mẫu — *Anti-patterns*

| Không làm | Vì sao | Làm thay thế |
| --- | --- | --- |
| Chữ 6–9px, `font-size: .5rem` cho nhãn | Không đọc được trên điện thoại/zoom, vi phạm UX #67 | `--ds-text-2xs` (12px) là sàn; rút gọn nội dung thay vì thu nhỏ chữ |
| `min-height: 30px` trong media query ngắn | Vùng chạm dưới 44px ở 844×390 | Giữ 44px; ẩn bớt nội dung phụ |
| Hồng `#EC4899` / đỏ `#DC2626` làm chữ trên nền tối | 4.24:1 và 3.10:1 | `--ds-rose-soft`, `--ds-danger-text` |
| Vàng nhạt `#E3BD7C` làm chữ trên giấy | ~1.6:1 | `--ds-text-gold-on-paper` (#8A6420) |
| Chữ trắng trên gradient đỏ–vàng | Stop vàng 3.19:1 | Chữ trắng trên đỏ đặc; hoặc chữ `#102B2C` trên gradient vàng |
| `z-index: 9999` | Đua z-index, che dialog/toast | Thang `--ds-z-*`; `showModal()` |
| `outline: none` không thay thế | Mất dấu bàn phím | `:focus-visible` + `--ds-shadow-focus` |
| Animate `width/height/top/left/margin` | Reflow mỗi khung hình, giật trên máy yếu | `transform`, `opacity` |
| Nhiều animation vô hạn, nhiều phần tử cùng nhảy | Rối, chóng mặt (UX #7, #12) | 1–2 điểm nhấn; ambient có công tắc |
| Chỉ dựa vào `prefers-reduced-motion` hoặc chỉ `data-motion` | Một nửa người dùng bị bỏ sót | Cả hai |
| Kéo làm cách duy nhất (rail, xoay cây, kéo trang trí) | WCAG 2.2 Dragging Movements | Nút bấm thay thế + bàn phím |
| `line-clamp` / `ellipsis` trên lỗi, tiêu đề, nhãn nút | Mất thông tin thiết yếu (UX #113) | Cho xuống dòng hoặc mở chi tiết |
| Lỗi chỉ hiện trong toast tự tắt | Người dùng không kịp đọc (UX #138) | Lỗi inline `role="alert"` |
| Dialog không trả focus / không đóng bằng Esc | Người dùng bàn phím bị kẹt (UX #141) | `<dialog>.showModal()` + trả focus |
| `100vh` cho overlay toàn màn | Bị thanh địa chỉ mobile che | `100dvh` / `100svh` |
| Thêm font/ảnh từ CDN | Vỡ offline, chậm, thiếu giấy phép | Nội tuyến hoặc tệp trong `assets/` kèm license |
| Đổi tên khóa localStorage / định dạng `.noel` khi làm GUI | Mất dữ liệu người dùng | Giữ nguyên khóa (`noel-*`, `tree-v2`, `.noel`) |
| Sửa `index.html` / `sw.js` khi không được giao | Xung đột tích hợp | Báo lead dòng cần thêm |

---

## 14. Quản trị & ghi công — *Governance & attribution*

- **Thẩm quyền:** tài liệu này + `design-system.css` + `tools/ds-audit.mjs` là chuẩn thi hành.
  Mọi thay đổi chuẩn phải sửa cả ba nơi (token → audit → tài liệu) và chạy lại audit.
- **Cổng kiểm tra:** bước 6 trong `docs/PLAN-2026-12.md` §4 (OhMyRust + test CDP tuần tự +
  `node tools/ds-audit.mjs`) và mọi đợt phát hành sau này. Test CDP chạy **tuần tự**, một Chrome
  duy nhất; không mở Chrome trong lúc soạn GUI.
- **Không phá tương thích:** giữ khóa lưu trữ, định dạng `.noel`, hành trình tiếng Việt, 259 bản
  thu radio, PWA/offline, kích thước dữ liệu, xử lý storage hỏng, vùng chạm 44px
  (`docs/PLAN-2026-12.md` §1).
- **Ghi công:** dữ liệu và phương pháp luận từ **UI/UX Pro Max**
  (https://github.com/nextlevelbuilder/ui-ux-pro-max-skill, giấy phép MIT) — các hàng CSV được
  trích dẫn ở §3; không phân phối lại mã nguồn của công cụ này. Font **Be Vietnam Pro** và
  **Pattaya** theo SIL Open Font License (xem `assets/fonts/LICENSE-*.txt`); hai font lấp lánh
  bổ sung **Dancing Script** và **Playfair Display** (SIL OFL 1.1,
  `assets/fonts/LICENSE-dancingscript.txt`, `assets/fonts/LICENSE-playfairdisplay.txt`, chi
  tiết ở `docs/LYRICS-KINETIC.md`).
- **Tệp liên quan:** `design-system.css` · `tools/ds-audit.mjs` · `docs/GUI-AUDIT.md` ·
  `docs/PLAN-2026-12.md` (kế hoạch đợt) · `assets/fonts/fonts.css` (font + `--display-sparkle`).
