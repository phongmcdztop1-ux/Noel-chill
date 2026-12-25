# Soát giao diện Noël theo UI/UX Pro Max — `docs/GUI-AUDIT.md`

**Đợt:** 24/12/2026 · **Nhóm:** A (Design System / UI-UX) · **Chuẩn đối chiếu:**
[`docs/DESIGN-SYSTEM.md`](DESIGN-SYSTEM.md) + `design-system.css` + dữ liệu UI/UX Pro Max.

> **Cập nhật sau đợt nhạc phim:** P1-01 đã được sửa trong `index.html` và kiểm tra bằng
> `tests/intro-motion.mjs`. Khi chưa lưu lựa chọn, thiệp dùng cài đặt giảm chuyển động của hệ điều hành.
>
> **Ghi chú trạng thái (thêm 25/12/2026 khi rà tài liệu):** đây là **báo cáo lịch sử**
> của nhóm A (soát tĩnh ngày 24/12, kèm ghi chú cập nhật 25/12 cho nhóm D và H). Báo cáo
> không phản ánh đầy đủ trạng thái mã sau khi các nhóm B–H hoàn tất phần mã; trạng thái
> hiện tại xem `docs/PLAN-2026-12.md` §0 và các tài liệu `docs/KHE-UOC.md`,
> `docs/TREE-FX.md`, `docs/TREE-CARD.md`, `docs/LYRICS-KINETIC.md`. Một số mục P1/P2
> (ví dụ P1-01 OS reduced-motion, P1-06 xác nhận CDP) vẫn cần lead/QA chốt trước phát hành.
>
> **Cập nhật 25/12 (rá cuối, trước kiểm trình duyệt):** `assets/snowball.js` đã bổ sung
> ngữ nghĩa dialog cho overlay phóng to (SB-01: `role="dialog"`/`aria-modal`, `aria-labelledby`
> tới tiêu đề game, nền `inert` + `aria-hidden`, bẫy Tab, Esc + trả focus, safe-area,
> `z-index` theo `--ds-z-dialog`, tương phản) và sửa `prefersReduced()` theo hợp đồng `data-motion`
> (`reduce`, hoặc OS reduce khi `data-motion` không phải `full`; `full` thắng OS), bọc khối
> `prefers-reduced-motion` bằng `html:not([data-motion="full"])` (SB-03). Các dòng bên dưới ghi
> “theo OS” hiểu theo hợp đồng này. **Kết quả cuối 25/12:** build release và toàn bộ bộ CDP hiện có
> đã chạy lại tuần tự — PASS (riêng `winter-baseline` SKIP vì thiếu `/proc/stat` của Linux);
> `ds-audit` PASS 0 lỗi / 14 cảnh báo migration. SB-01/SB-03 đã qua **QA chuyên sâu overlay trên
> bản deploy** (6/6 check: dialog/inert/bẫy Tab/Esc + fallback không Popover API); QA online đạt
> 52/52 check. Các mục P2/P3 còn mở (chữ nhỏ, `forced-colors`, token `--snowball-*`, P1-01 OS
> reduced-motion toàn cục) giữ nguyên và được ghi rõ trong báo cáo bàn giao.

> **Phương pháp.** Soát **tĩnh** toàn bộ bề mặt GUI: đọc `index.html`, mọi tệp `*.css` ở gốc,
> CSS nhúng trong `assets/*.js` (chính là `assets/snowball.js`), mã Rust dựng markup
> (`src/**/*.rs`) và JS dựng DOM (`assets/*.js`), chạy `node tools/ds-audit.mjs`
> (**PASS — 0 lỗi, 14 cảnh báo** ở lần soát 24/12; chạy lại sau rá cuối 25/12 vẫn PASS — 0 lỗi,
> 14 cảnh báo). **Không** mở Chrome, Trunk, Cargo hay Playwright (theo
> `docs/PLAN-2026-12.md` §1); vì vậy các mục ghi “cần CDP xác nhận” là rủi ro suy ra từ mã,
> không phải kết luận đo đạc runtime. Các nhóm B–H đang sửa song song một số bề mặt; chỗ nào
> đang được thay thế ghi rõ **[đang thay thế]** kèm luật chung để nhóm đó đối chiếu.
>
> **Thang mức độ** — **P0** mất dữ liệu / không dùng được · **P1** vi phạm AA rõ ràng hoặc lỗi
> UX nghiêm trọng · **P2** rủi ro trung bình · **P3** mỹ quan / nhất quán / nợ kỹ thuật.
>
> **Chủ sở hữu (owner):** A design system · B giữ hộp quà · C phim “Khế ước” · D xưởng người
> tuyết + card · E card cây + footer/studio decor · F lời nhạc + font + bài hát · G cây thông
> · H ném tuyết · **Lead** (index.html, sw.js, styles/room/outdoor/share/winter/decor/decor.css, tích hợp) · **QA**.

---

## 1. Tóm tắt điều hành

| # | Bề mặt | Kết luận | Owner chính | Vấn đề nổi bật |
| --- | --- | --- | --- | --- |
| 1 | Toàn cục: token, focus, z-index, chạm, chữ, reduced motion, safe-area | **Đạt có rủi ro** | Lead | Nền tảng a11y tốt (focus ring toàn cục, `button` 44px, `prefers-contrast`/`forced-colors` ở 5 tệp); **3 lỗ hổng P1**: OS reduced-motion bị bỏ qua, thiếu safe-area, chữ 6–11px + vùng chạm co nhỏ trong media query |
| 2 | Mở đầu / phim “Khế ước” **[C thay thế]** | **Chờ thay thế — audit theo luật chung** | C | `section#intro[tabindex=0]` đang bị `outline:none` (styles.css:10); 11 luật cho phim mới ở §3 |
| 3 | Giữ hộp quà (`#open-gift`) | **Cần sửa (P1)** | B | Lỗi lệch hộp quà khi nhãn đổi câu (grid `1fr 1fr`, styles.css:261-265); nhãn giữ `.hold-hint` 9.6px; thiếu thông báo tiến trình cho SR |
| 4 | Phòng (`#room`) | **Đạt có rủi ro** | Lead / G / F | Vùng chạm 44px ở thanh sao & nút quay lại đúng; nhưng nhãn sao 7.7px (room.css:593), nút replay 34px ở landscape (room.css:1052), seek 28px!important cũ (room.css:1028, đã bị player.css phủ) |
| 5 | Trình phát nhạc + lời kinetic **[F nâng cấp]** | **Đạt có rủi ro** | F / Lead | Seek 44px, play 44px, focus ring đủ; lỗi bị `line-clamp:2` (player.css:134-150), lời trước `opacity:.56` cỡ 11.5px, nhãn 9.6px; `player.css` chèn runtime (player.rs:43) |
| 6 | Xưởng người tuyết + card | **Đạt có rủi ro** | D | **D đã bàn giao (25/12):** bỏ khóa, rail 44px + `scroll-snap`, card có trạng thái sao chép/lật; còn 31 khai báo chữ < 12px (min 9.0px), input card 12.5px, card thiếu safe-area, fallback z 60 trùng toast; đã qua CDP chung, còn QA chuyên sâu cho rail/reveal |
| 7 | Decor my tree (6 bước, preview) | **Cần sửa (P1)** | Lead / E | **147 khai báo chữ < 12px** (94 chỗ < 10px, nhỏ nhất 6.4px) và **14 chỗ vùng chạm < 44px** trong decor.css (riêng compact: nút 30–39px); Esc hủy không hỏi khi đã sửa |
| 8 | Trang trí phòng (`#room-decor-dialog`) | **Đạt có rủi ro (P2)** | Lead | Chuẩn nhất dự án: token riêng, 44px, focus mint, scrollbar mảnh, reduced/contrast/forced-colors; còn `100vh` (1066-1068, 1158-1160), nhãn 9.3–10.6px |
| 9 | Ngoài sân + săn sao + lời ước | **Đạt có rủi ro** | Lead | Sao 44px, form có label sr-only + `role=status`; chữ eyebrow 8.6–10.2px khi mobile; thiếu trạng thái rỗng cho `#wish-list`; `aria-label` trên div không role (outdoor.rs:57) |
| 10 | Ném tuyết + fullscreen | **Đã bổ sung mã — đã qua CDP chung, còn QA chuyên sâu (P1)** | H | **H đã thêm (25/12):** nút phóng to 44px `aria-pressed`, overlay top-layer `100dvh`, khóa cuộn, Esc trả focus, sự kiện `role=status`. **Rá cuối 25/12 (đã qua CDP chung):** overlay có `role="dialog"`/`aria-modal`, nền `inert`, bẫy focus, safe-area, `z-index` ≤ 50, contrast; `prefersReduced()` theo hợp đồng `data-motion`/OS (`full` thắng OS; SB-01/SB-03). Còn mở: 15 chữ < 12px (SB-02), `prefers-contrast`/`forced-colors` (SB-04), token `--snowball-*` (SB-05) |
| 11 | Cài đặt “Viết thiệp của bạn” | **Đạt có rủi ro (P2)** | Lead | Rất chuẩn: ring berry trên giấy, input 16px mobile, lỗi `role=alert`, reduced/contrast/forced-colors; đóng không hỏi khi bẩn; nhiều nhãn 10.6–11.5px |
| 12 | Dialog lời chúc + đoạn kết | **Đạt có rủi ro (P2)** | Lead | Native dialog + `aria-labelledby/describedby`; metadata 8.8–11px; hiệu ứng mở trễ 0.85s + backdrop 1.6s (winter.css:117-118); “gói lại” không hỏi |
| 13 | Playlist + Tùy chỉnh nhạc | **Đạt** | F | Search có `:focus-visible`, nút 44px, nhãn đầy đủ; nhãn nhỏ 10.6–11.5px |
| 14 | Góc kỷ niệm (winter panel) | **Đạt có rủi ro (P2)** | Lead | 44px cho nút/checkbox, showModal + trả focus; thiếu khối reduced/contrast/forced-colors OS; input text chưa có `min-height:44px` |
| 15 | PWA / màn khởi động (boot) | **Đạt có rủi ro (P2)** | Lead | Tương phản tốt, có `role=status` + retry 44px; nợ token (inline hex, font system, z 200/201, thiếu safe-area) |
| 16 | Đáp ứng 320 → 1920 + zoom 200% | **Đạt có rủi ro** | Lead / tất cả | Test hiện có phủ tràn ngang + 44px ở 5 khung; rủi ro tập trung ở dialog decor/snowman/card khi zoom 200% và landscape ≤ 520px cao |

**Không phát hiện P0** qua đọc tĩnh. Các điểm cần CDP xác nhận trước khi phát hành: (a) focus
không bị che trong dialog/rail, (b) reflow zoom 200% cho dialog decor/card/cài đặt, (c) OS
reduced-motion sau khi sửa P1-01, (d) 44px thực tế trong `decor.css` sau khi E/lead sửa.

**Kết quả `node tools/ds-audit.mjs` (lần soát 24/12; chạy lại 25/12 sau rá cuối vẫn PASS — 0 lỗi,
14 cảnh báo):** `PASS — 0 failures, 14 warnings`
· 151 token `--ds-*` (119 bắt buộc, 0 thiếu) · 88/88 cặp tương phản đạt · 19 nguồn CSS được
quét (17 tệp CSS gốc + `<style>` trong `index.html` + CSS nhúng trong `assets/snowball.js`) · 158 khai báo
z-index số (4 giá trị > 100, tất cả trong allowlist) · 2 quy tắc chạm < 44px cũ đã bị
`player.css` phủ · 0/11 tệp thành phần dùng token `--ds-*` (đang chuyển đổi).

---

## 2. Toàn cục (mọi màn hình)

### 2.1. Đã đạt (ghi nhận)

- **Focus ring toàn cục:** `:focus-visible{outline:3px solid #ffd98f;outline-offset:3px}`
  (a11y.css:125-128) + nền `styles.css:5` (3px `--gold`, offset 4px) + `design-system.css`
  (cùng giá trị a11y.css). 14/14 tệp CSS gốc có ít nhất một luật `:focus-visible` riêng;
  `forced-colors` dùng `Highlight` (a11y.css:193-197); `prefers-contrast: more` tăng ring lên
  4px (a11y.css:169-178).
- **Vùng chạm nền:** `button{min-width:44px;min-height:44px}` (styles.css:5); input range
  `min-height:44px`; thanh sao phòng 44px (room.css:576); nút phương tiện 44px (player.css:285,324).
- **Chữ không bị chặn bởi CSS toàn cục:** `html,body{min-height:100%}`; không có
  `overflow-x:hidden` toàn trang che lỗi tràn.
- **Motion safety net:** `html[data-motion="reduce"] *{animation:none!important;transition:none!important}`
  (a11y.css:159-165); `data-page-hidden` tạm dừng animation (motion.css:171-174,
  journey.css:19); 12/14 tệp CSS gốc có luật `data-motion="reduce"`.
- **Skip link + PWA dock:** 44px, `z-index` 400/95, có safe-area, hiện khi focus (a11y.css:8-121).
- **Tương phản nền tối:** các cặp chủ lực của app đều đạt AA (đo bằng Node): `--ink` trên
  `--night` 13.01 · `--muted` trên `--night` 8.86 · `--gold` trên `--night` 8.43 · `--paper-ink`
  trên `--cream` 10.13 · `#9fb2a6` (room footer) 6.69 · `#8fac9b` (decor) 5.59 · `#a6c0c9`
  (snowman) 8.56 · `#b7cdc6` (snowball) 8.02 · `#6d5f49` trên giấy 6.10.

### 2.2. Vấn đề

| ID | Mức | Owner | Bằng chứng | Mô tả & việc cần làm |
| --- | --- | --- | --- | --- |
| **G-01** | **P1** | Lead (+D,H,F) | `index.html:7`; `assets/snowball.js:290-299`; ma trận `prefers-reduced-motion` bên dưới | **OS “giảm chuyển động” bị bỏ qua.** Script khởi động đặt `data-motion="full"` trừ khi localStorage là `'reduce'`; `prefersReduced()` của snowball (bản cũ) trả `false` ngay khi `data-motion==='full'` — **đã sửa trong mã 25/12: giờ trả `true` khi `data-motion='reduce'` hoặc OS reduce lúc `data-motion` không phải `'full'` (`'full'` thắng OS; SB-03)**. Các tệp `styles.css`, `story.css`, `journey.css`, `room.css`, `decor.css`, `winter.css` **không có** `@media (prefers-reduced-motion: reduce)` nào, chỉ dựa vào `data-motion="reduce"`. Hệ quả: người dùng bật giảm chuyển động ở Windows/iOS vẫn thấy aurora 17s, parallax, tuyết, animation phòng. Vi phạm UX #9/#99, `app-interface.csv` #24. **Sửa:** (1) `index.html:7`: `reduce` nếu stored === `'reduce'` **hoặc** (không có stored và `matchMedia('(prefers-reduced-motion: reduce)').matches`); chỉ đặt `'full'` khi người dùng chủ động bấm “Bật hoạt ảnh” (lưu `'full'`); (2) snowball `prefersReduced()`: trả `true` khi `data-motion==='reduce'`, hoặc OS reduce khi `data-motion` không phải `'full'` (`'full'` thắng OS; **đã làm — SB-03**); (3) lead thêm khối `@media (prefers-reduced-motion: reduce)` cho 6 tệp trên (có thể chép từ `motion.css:193-202`). |
| **G-02** | **P1** | Lead, C, D, H | Chỉ 10 lần `env(safe-area-inset-*)` toàn dự án: a11y.css (7), room-decor.css (1), share.css (1), winter.css (1) | **Thiếu safe-area.** `styles.css`, `story.css`, `room.css`, `outdoor.css`, `snowman.css`, `player.css`, `decor.css`, CSS nhúng snowball và `.boot` (index.html:95) không cộng `env(safe-area-inset-*)`. Trên iPhone có tai thỏ / thanh cử chỉ: phim toàn màn (C), nút đóng dialog toàn màn (`decor.css:48-49` `width:100vw;height:100dvh;border:0`), card dialog (`snowman.css:1407`), header phòng/sân, overlay fullscreen ném tuyết (H) dễ bị che. **Sửa:** dùng `--ds-safe-top/right/bottom/left`; padding khung toàn màn `max(16px, var(--ds-safe-*))`; nút đóng cách mép trên/phải ≥ safe area. |
| **G-03** | **P1** | Lead, E, D, F, H | Bảng đếm bên dưới | **Chữ quá nhỏ diện rộng.** 377 khai báo `font-size` < 12px trong 11 tệp thành phần CSS gốc (379 nếu kể `a11y.css`; chưa kể 15 trong `snowball.js`), hàng trăm chỗ 7–11px; nhỏ nhất 6.4px (`decor.css:48-50`), 7.68px (`room.css:593`), 8.64px (`outdoor.css:683`), 8.96px (`snowman.css:1268`, `snowball.js:131`). UX #67 (body ≥ 16px mobile, chữ phải đọc được), #112. **Sửa:** sàn 12px (`--ds-text-2xs`) cho nhãn/metadata, 16px thân bài & input mobile; rút gọn nội dung thay vì thu nhỏ chữ; không hạ cỡ chữ trong media query. Ưu tiên `decor.css` (P1), rồi `snowman.css`, `room.css`, `player.css`, `room-decor.css`, `outdoor.css`, `styles.css`, `snowball.js`. |
| **G-04** | **P2** | Lead | `ds-audit` histogram (chạy lại 25/12 sau rá cuối): `-3×1 -2×2 -1×18 0×16 1×30 2×29 3×17 4×13 5×10 6×5 7×1 8×2 9×1 10×1 11×1 12×2 20×1 60×2 95×1 100×1 120×1 200×1 201×1 400×1` | **z-index không theo thang.** Histogram trên là của lần chạy `ds-audit` ngày 25/12 sau rá cuối: 158 khai báo số; overlay ném tuyết đã dùng `var(--ds-z-dialog, 50)` nên không còn 70. Vẫn còn giá trị rời rạc, gần như không dùng 10/20/30/50; chỉ 4 giá trị > 100 (đều allowlist: skip-link 400, sparkle 120, boot 200/201). Không có lỗi stacking đã biết nhưng dễ sinh đua z-index khi thêm overlay (UX #15). **Sửa:** theo *Token adoption map*; UI mới chỉ dùng `--ds-z-*`; giá trị > 100 mới phải thêm vào `Z_ALLOWLIST` (`tools/ds-audit.mjs`) kèm lý do. |
| **G-05** | **P2** | Lead | `ds-audit` cảnh báo `TOUCH_UNDER_44` | **Vùng chạm < 44px (không tính primary đã allowlist):** `decor.css` 14 khai báo (xem D-02), `room.css` 2 (`.wordmark` 40px tại 976; nút replay 34px tại 1052), `styles.css` 4 (`.room-footer .text-button` 32px tại 238, 258; `.track-link` 36px tại 406, 34px tại 412). Ngoài ra `.music-seek` 32px!important (styles.css:79) và 28px!important (room.css:1028) là luật cũ đã bị `player.css:324` (44px!important) phủ lúc chạy — audit ghi nhận là “legacy superseded”, nên xóa khi chạm tệp. |
| **G-06** | **P2** | Lead | Ma trận bên dưới | **`prefers-contrast: more` / `forced-colors: active` không đều:** có ở `a11y.css`, `outdoor.css`, `snowman.css`, `room-decor.css`, `share.css`; **thiếu** ở `styles.css`, `story.css`, `journey.css`, `room.css`, `decor.css`, `player.css`, `winter.css`. Không có `prefers-reduced-motion` ở 6 tệp (G-01). **Sửa:** thêm 3 khối (reduced-motion, contrast-more, forced-colors) cho mọi tệp khi chạm; ưu tiên `decor.css` (dialog toàn màn) và `player.css` (dialog tối). |
| **G-07** | **P2** | Lead | `index.html:95-96`, `index.html:100` | **`.boot` inline chưa theo hệ thống:** hex cứng (`#102b2c`, `#f8f0df`, `#e3bd7c`, `#204e40`), `z-index:200/201`, `font:16px/1.8 system-ui` (không phải Be Vietnam Pro), `padding:28px` không có safe-area, không có `@media (prefers-contrast: more)`. Tương phản đạt (#e3bd7c trên #102b2c = 8.43; #f8f0df = 13.19). **Sửa (giữ inline vì là CSS critical):** `padding: max(28px, env(safe-area-inset-top)) max(20px, env(safe-area-inset-right)) max(28px, env(safe-area-inset-bottom)) max(20px, env(safe-area-inset-left))`; `font-family:"Be Vietnam Pro",system-ui,sans-serif`; có thể viết `var(--ds-bg,#102b2c)` để tự nhận token khi stylesheet đã nạp. Giữ `role="status"`, nút retry 44px (đạt). |
| **G-08** | **P3** | Lead | `src/player.rs:43`; `styles.css:4` | **Hai nguồn token & CSS chèn runtime:** `:root` cũ nằm trong `styles.css:4` (minify một dòng), token mới ở `design-system.css`; `player.css` do WASM chèn bằng `include_str!` sau khi app chạy → trước lúc đó player trong phòng dùng CSS cũ (`styles.css:79` seek 32px). Không phá gì nhưng gây FOUC nhẹ và lệch cache với CSS Trunk băm. **Đề xuất:** giữ nguyên trong đợt này; ghi nhận để lead cân nhắc đưa `player.css` vào `<link data-trunk>` ở đợt sau (khi đó bỏ `include_str!`), và luôn giữ `--ds-*` là nguồn màu mới. |
| **G-09** | **P3** | Tất cả | `ds-audit` mục 6 | **Chưa tệp thành phần nào dùng `var(--ds-*)`** (0/11). Token đã sẵn sàng; chuyển đổi theo *Token adoption map* (§21). Mỗi khi một tệp chuyển xong, thêm tên tệp vào `TOKEN_REQUIRED` trong `tools/ds-audit.mjs` để khóa hồi quy. |
| **G-10** | **P3** | Lead | 6 tệp CSS gốc; chỉ `story.css` có 1 `@media (hover: hover)` | **Hover không được bảo vệ:** hiệu ứng `translateY(-1px/-2px)`, đổi viền, glow trên `:hover` không nằm trong `@media (hover: hover) and (pointer: fine)` → dính trạng thái hover trên cảm ứng, dễ tưởng là đang chọn. Không chặn phát hành; bọc dần khi sửa tệp. |

**Ma trận media query theo tệp** (đếm bằng Node trên mã nguồn; `data-motion` = luật cho công tắc
trong app):

| Tệp | `prefers-reduced-motion` | `data-motion="reduce"` | `prefers-contrast: more` | `forced-colors` |
| --- | --- | --- | --- | --- |
| `styles.css` | 0 | 8 | 0 | 0 |
| `story.css` | 0 | 11 | 0 | 0 |
| `journey.css` | 0 | 5 | 0 | 0 |
| `room.css` | 0 | 10 | 0 | 0 |
| `decor.css` | 0 | 23 | 0 | 0 |
| `outdoor.css` | 1 | 10 | 1 | 1 |
| `snowman.css` | 1 | 17 | 2 | 1 |
| `room-decor.css` | 1 | 10 | 1 | 1 |
| `player.css` | 1 | 14 | 0 | 0 |
| `share.css` | 1 | 8 | 1 | 1 |
| `winter.css` | 0 | 4 | 0 | 0 |
| `motion.css` | 1 | 9 | 0 | 0 |
| `a11y.css` | 2 | 5 | 1 | 2 |
| `assets/snowball.js` (CSS nhúng) | 2 | 6 | 0 | 0 |
| `design-system.css` (mới) | 1 | 10 | 2 | 1 |

**Bảng đếm chữ < 12px** (khai báo `font-size` trong CSS; nguồn: script quét tĩnh của nhóm A):

| Tệp | < 10px | 10–12px | Ví dụ nhỏ nhất |
| --- | --- | --- | --- |
| `decor.css` | 94 | 53 | `.decor-header-copy>p` 6.4px (`decor.css:48`); `.decor-preview-label` 7.2px (`decor.css:50`) |
| `styles.css` | 16 | 34 | `.wish-number` .58rem = 9.3px (`styles.css:110`); `.intro-eyebrow` .6rem (`styles.css:145`) |
| `snowman.css` | 7 | 24 | `.snowman-card-score-kicker` .56rem = 9.0px (`snowman.css:1268`) — số đếm đã giảm sau bản D 25/12 |
| `player.css` | 8 | 20 | `.mp-now-label` .6rem = 9.6px (`player.css:71`) |
| `room.css` | 15 | 11 | `.journey-stars small` .48rem = 7.7px (`room.css:593`) |
| `room-decor.css` | 12 | 15 | `.room-decor-eyebrow` .58rem = 9.3px (`room-decor.css:128`); `.room-decor-model-name` .64rem (389) |
| `outdoor.css` | 7 | 11 | `.outdoor-weather-chip` .54rem = 8.6px (`outdoor.css:682`) |
| `share.css` | 3 | 18 | `.settings-summary-hint` .66rem = 10.6px (`share.css:275`) |
| `story.css` | 12 | 2 | sẽ được thay bởi phim C |
| `winter.css` | 2 | 7 | `.winter-panel header small` .62rem (`winter.css:26`) |
| `journey.css` | 4 | 2 | `.album-wish small` .55rem (`journey.css:18`) |
| `assets/snowball.js` | 4 | 11 (tổng 15 < 12px) | `.snowball-target-state` clamp(.56rem…) = 8.96px (`snowball.js:131`) — gồm cả CSS expanded mới |

---

## 3. Màn hình mở đầu / phim “Khế ước” — **[đang thay thế bởi nhóm C]**

**Hiện trạng** (sẽ bị thay): `src/intro.rs:74-94` dựng `section#intro[tabindex="0"]` với 10 câu
chuyện click-to-advance (`src/intro/story.rs`) rồi mới tới màn giữ quà; `src/intro.rs:87` có
nút `#intro-motion-toggle` (`aria-pressed`, 44px nhờ luật `button` nền); footer
`.scene-footer` cỡ `.72rem` = 11.5px (`styles.css:6`).

| ID | Mức | Owner | Bằng chứng | Mô tả |
| --- | --- | --- | --- | --- |
| I-01 | P2 | C | `styles.css:10` (`.scene-intro:focus{outline:none}`), `src/intro.rs:75` | Container `section#intro` có `tabindex="0"` (để nhận phím) nhưng bị xóa outline khi focus → người dùng bàn phím không thấy focus đang ở đâu. Phim mới: hoặc bỏ `tabindex` khỏi section (gắn listener lên `window`/document), hoặc thêm `:focus-visible` ring. Audit đang allowlist selector này với lý do “C thay thế”. |
| I-02 | P2 | C | `styles.css:6` | Chữ footer/controls 11.5px. Phim mới: chữ điều khiển ≥ 13px, nút “Bỏ qua phần mở đầu” ≥ 44px, chữ phụ ≥ 12px. |
| I-03 | P2 | C | `story.css:578-596`, `story.css:11-21` | Nền từng chương là gradient tối chuyển sắc; chữ trên đó đạt tương phản hiện tại nhưng khi thêm aurora/canvas chuyển động phải giữ lớp scrim tĩnh phía sau chữ. |

### 3.1. Luật chung bắt buộc cho phim “Khế ước” (C đối chiếu trước khi bàn giao)

| ID | Mức | Luật | Cách kiểm |
| --- | --- | --- | --- |
| F-01 | P1 | **Chữ toàn màn:** dùng cỡ kiểu `clamp(2.5rem, min(11vw, 16dvh), 7.5rem)` để 844×390 không tràn (dòng 1–2 dòng, mỗi dòng ≤ 18–20 ký tự tiếng Việt); `line-height: 1.08–1.12`; `max-width: 22ch`; `text-wrap: balance`; không cắt dòng, không `white-space: nowrap` trên câu dài; 320px không cuộn ngang/không cắt dấu. | Ảnh chụp 320×568, 390×844, 844×390, 1440×900; so khớp `snapshot()` |
| F-02 | P1 | **Tương phản trên nền động:** đặt lớp scrim tĩnh (ví dụ `linear-gradient(180deg, rgba(7,20,26,.55), rgba(7,20,26,.85))` hoặc radial tối quanh khối chữ) giữa canvas aurora và chữ; chữ dùng `--ds-ink-strong` / `--ds-gold-strong` / `--ds-rose-soft` (≥ 8.9:1 trên `--ds-bg`); **không** dùng `--ds-rose` (#EC4899, 4.24:1) hay chữ trắng trên gradient đỏ–vàng. Đo tương phản pixel ở khung sáng nhất của phim. | Đo màu nền thực tế tại tâm từng dòng chữ (canvas sampling) ≥ 4.5:1 |
| F-03 | P1 | **Điều khiển:** nút “Bỏ qua phần mở đầu” luôn hiển thị, ≥ 44×44px, nằm trong vùng an toàn (`top/right: max(12px, var(--ds-safe-*))`), `z-index` ≤ `--ds-z-sticky` (20); `aria-label` rõ; Esc bỏ qua; Enter/Space kích hoạt; ring `:focus-visible` thấy rõ trên nền tối; giữ công tắc giảm chuyển động (`aria-pressed`) hoặc đưa vào vùng truy cập được. Ẩn nút chỉ khi phim đã kết thúc. | Tab tới nút ngay lần đầu; CDP click/Esc/Enter |
| F-04 | P1 | **Reduced motion (cả `prefers-reduced-motion` và `data-motion="reduce"`):** không blur-in/typewriter/shake/parallax/hạt bay; hiện khung tĩnh đầy đủ (toàn bộ dòng hoặc dòng đầu + nút vào thẳng), chữ nguyên vẹn, không chờ hết 30–36s; nút bỏ qua vẫn hoạt động; `?film_t=` vẫn cho ảnh tĩnh. | CDP `emulateMedia` + đặt `data-motion="reduce"` |
| F-05 | P1 | **Safe area & viewport:** khung phim `min-height: 100dvh` (không `100vh`); padding chữ/điều khiển cộng `--ds-safe-*`; thanh tiến trình hairline cách mép dưới ≥ safe-bottom + 12px. | Mã + CDP |
| F-06 | P1 | **Split text / trợ năng:** mỗi dòng/cụm có `aria-label` đầy đủ hoặc `sr-only` chứa nguyên câu; mọi mảnh ký tự/từ `aria-hidden="true"`; không thay đổi `aria-label` liên tục; vùng phim không `aria-live`; tiêu đề phim dùng `<h1>` ẩn/đọc được; nút bỏ qua có tên truy cập. | Kiểm accessibility tree bằng CDP |
| F-07 | P2 | **Hiệu năng máy yếu (2 nhân, Chrome thật đang mở):** không tạo hủy DOM mỗi khung hình (tạo span một lần, đổi class); chỉ animate `transform`/`opacity`; blur tối đa trên 1 dòng; canvas hạt ≤ ~60 hạt hoặc CSS thuần; tạm dừng mọi vòng lặp khi `document.hidden`/`data-page-hidden`/`[data-lite]`; khi phim xong (`noel:film-done`) dừng/hủy canvas, gỡ listener, không để animation nền chạy tiếp trong màn giữ quà. | Đọc mã + FPS test của lead |
| F-08 | P2 | **Nhạc mở đầu:** có nút bật/tắt, dùng đồng hồ dự phòng nếu trình duyệt chặn tự phát, dừng khi phim bị gỡ. | `tests/opening-audio.mjs` |
| F-09 | P2 | **z-index & lớp:** không vượt 60 (audit cảnh báo > 100); chữ/nút không bị hạt tuyết hay vignette che (pointer-events none cho lớp trang trí); focus không bị thanh tiến trình/overlay che (UX #100). | `node tools/ds-audit.mjs` + CDP |
| F-10 | P2 | **Kết thúc & dự phòng:** nếu JS phim lỗi, `#intro` vẫn hiện được màn giữ quà hoặc lỗi boot có nút thử lại; sau khi bỏ qua, focus chuyển tới `#open-gift` (hoặc tiêu đề giữ quà); `#intro` không còn `outline:none` khi focus (I-01). | CDP + đọc mã |
| F-11 | P3 | **Chuyển động:** vào dòng 400–700ms `--ds-ease-out`; stagger ký tự 30–60ms, từ 60–90ms; tổng mỗi dòng ≤ 800ms sau khi dòng bắt đầu; dòng trước mờ dần nhưng vẫn đọc được (opacity ≥ .55 với chữ ≥ 16px và tương phản đo được ≥ 3:1 cho chữ lớn); không nhấp nháy > 3Hz. | Đọc mã + quay chậm/`film_t` |

---

## 4. Màn hình giữ hộp quà (`#open-gift`) — nhóm B

**Đạt:** nút `#open-gift` là `<button type="button">` có `aria-label="Nhấn giữ để mở món quà"`
+ `aria-describedby="hold-hint"` (`src/intro/gift.rs:47`); vùng chạm 210px (compact:
`min(180px, 40dvh)`, `styles.css:147, 265`); `touch-action:none`, chặn menu chuột phải; có
`pointercancel`/`lostpointercapture`/`onblur` hủy giữ; trạng thái `.is-holding`/`.is-opening`
điều khiển bằng state Rust (`src/intro/hold.rs`); reduced motion có nhánh xử lý trong
`hold.rs` (`util::reduced_motion`); SVG ring `aria-hidden`.

| ID | Mức | Owner | Bằng chứng | Mô tả & việc cần làm |
| --- | --- | --- | --- | --- |
| **GH-01** | **P1** | **B** | `styles.css:261-265`; `src/intro/gift.rs:62`; `docs/PLAN-2026-12.md` §3-B | **Hộp quà lệch khi nhãn đổi câu (lỗi đang sửa).** `.intro-gift-content{display:grid;grid-template-columns:1fr 1fr}` với `.gift-stage{grid-column:2;grid-row:1 / span 4}` và các phần tử còn lại ở cột 1: khi `#hold-label` đổi câu dài/ngắn, cột `1fr` co giãn → cột 2 (chứa hộp quà) dịch ngang. **Yêu cầu nghiệm thu:** `grid-template-columns: minmax(0,1fr) minmax(0,1fr)` (hoặc đặt `min-width`/`inline-size` cố định cho cột chữ), nhãn `#hold-label` có `min-height` theo `em`/2 dòng và `text-wrap: balance`, không `white-space: nowrap`; tâm `#open-gift` lệch ≤ 1px trong 1,65s ở 1440×900, 390×844, 844×390, 320×568, cả chuột và Space/Enter (`tests/gift-hold.mjs`). |
| **GH-02** | P2 | B | `styles.css:23`, `styles.css:149`; `story.css:422` | **Nhãn hướng dẫn 9.6px.** `.hold-hint{font-size:.6rem;min-height:28px}` (compact `min-height:42px` ở 149) — đây là hướng dẫn của hành động chính, phải ≥ 13px (`--ds-text-xs/sm`), `letter-spacing: .08–.1em`, màu `#f0cd8f` (đạt tương phản trên nền tối). Giữ chỗ cố định cho 2 dòng để không nhảy layout. |
| **GH-03** | P2 | B | `src/intro/gift.rs:47-62`; `src/intro/hold.rs` | **Tiến trình giữ chưa được thông báo cho trình đọc màn hình.** Ring tiến trình là SVG `aria-hidden`; không có `role="progressbar"`/`aria-valuenow` hay vùng `aria-live` báo “đang mở… xong”. Đề xuất: thêm `<span class="sr-only" role="status" aria-live="polite">` chỉ cập nhật ở mốc 50% và 100% (không bắn mỗi khung hình), hoặc đặt `aria-valuemin/max/now` lên ring; nhãn `#hold-label` đổi câu thì không cần live. |
| **GH-04** | P3 | B | `styles.css:23`, `styles.css:145`; `src/intro/gift.rs:32` | `.intro-eyebrow` 9.6px (`styles.css:145`) → 12px; `.intro-subtitle` 12.8px ổn. `.hold-dot` nhấp nháy phải tắt dưới reduced motion (kiểm trong `story.css`/`hold`). |
| **GH-05** | P2 | B | `src/intro/gift.rs:47`; `styles.css:5` | **Focus ring:** nút tròn đã có `border-radius:50%` nên ring bo theo; kiểm tra ring không bị `.gift-halo`/`overflow` cắt và tương phản vàng trên nền `#102b2c` (8.43:1). Khi nhấn giữ bằng bàn phím, không được mất ring. |

**Không đổi:** thời lượng giữ 1,65s, thông điệp, khóa lưu trữ, hành vi hủy giữa chừng.

---

## 5. Phòng (`#room`) — lead / G / F

**Đạt:** `section#room` có `aria-labelledby="room-title"` (`src/room/component.rs:104`); nút
cửa `#open-outdoor` có `aria-label` + `aria-describedby`, 44px+ (`.room-door` rộng 24.5% khung,
`room.css:618`, `aria-label` ở `room_art.rs:20`); Tiny đồng hành `button.room-companion`
`min-width/height:44px`, `aria-label`, `aria-describedby`, focus ring riêng (`room.css:320,370`);
6 nút sao hành trình 44×44 (`room.css:576`); seek 44px nhờ `player.css:324`; phòng dùng `dvh`
và container queries; `data-page-hidden` dừng animation trang trí.

| ID | Mức | Owner | Bằng chứng | Mô tả & việc cần làm |
| --- | --- | --- | --- | --- |
| R-01 | P1→P2 | Lead | `room.css:976, 1052`; `styles.css:238, 258, 406, 412`; `room.css:1028` | **Vùng chạm dưới 44px trong khung ngắn/landscape:** `#room .wordmark` min-height 40px (`room.css:976`), nút `.room-replay-controls button` 34px (`room.css:1052`) — đúng khung 844×390; `.music-seek` 28px!important (`room.css:1028`) đã bị `player.css:324` phủ nhưng nên xóa; `.room-footer .text-button` 32px (`styles.css:237,257`), `.track-link` 34–36px (`styles.css:405,411`). **Sửa:** giữ ≥ 44px; nếu thiếu chỗ thì ẩn bớt nội dung phụ thay vì thu nhỏ nút. |
| R-02 | P2 | Lead | `room.css:593` | `.journey-stars small{font-size:.48rem}` = **7.7px** — nhãn số dưới nút sao. Tăng lên 12px hoặc bỏ số hiển thị (chỉ `sr-only` “Món quà 1/6”) để khớp tinh thần bỏ số của nhóm G. |
| R-03 | P2 | Lead | `room.css:524-563`, `822-850`, `889-918`, `712`, `730`, `749`, `945` | Nhãn player/footer nhỏ: `.player-bottom` .6rem (850), `.room-footer` .64rem (730, 918), `#back-button` .7rem (712), `.room-footer-dedication` .64rem (730), nút replay .64–.68rem (749, 945). Nâng sàn 12px cho metadata, 13px cho nút. |
| R-04 | P3 | Lead | `room.css:731` | `.room-footer-dedication` bị `overflow:hidden;text-overflow:ellipsis;white-space:nowrap` ở desktop → lời đề tặng (không thiết yếu) bị cắt im lặng; cho phép 2 dòng hoặc thêm `title`. |
| R-05 | P2 | Lead | `winter.css:117-118` (`finale-dialog[open]{animation-delay:.85s}`, `::backdrop` 1.6s) | **Đoạn kết hiện trễ 0,85s** và backdrop mờ dần 1,6s: cảm giác “đơ” sau khi mở hết 6 quà; không có nhánh OS reduced-motion (chỉ `data-motion`). **Sửa:** vào ≤ 300ms, bỏ delay hoặc ≤ 150ms; dưới `prefers-reduced-motion` hiện tức thì. |
| R-06 | P2 | G | `styles.css:92` (`.gift-badge` 18px, `aria-hidden`?), `room.css` `.tree-gift` 44px | **Cây thông & 6 hộp quà:** giữ 6 nút 44px (test `responsive.mjs:181-182` đang khóa), badge số → dấu sao/ribbon không chứa thông tin chỉ bằng màu; nếu bỏ số hiển thị, giữ tên truy cập “Món quà 1/6…” trong `aria-label`. Lưu ý G-01 (reduced motion) cho hiệu ứng hộp quà 3D/aurora mới. |
| R-07 | P3 | Lead | `room.css:669`, `motion.css:100-142` | Hover lift (`room-door`, `room-companion`, `album-wish`, `music-card`, `decor-choice`) không bọc `@media (hover:hover)` → dính hover trên cảm ứng (G-10). |
| R-08 | P3 | Lead | `winter.css:112-118`, `room.css:71-73` | Khi mở đoạn kết, `.room-wall` giảm opacity .42 và `.tree-drawing` tăng sáng; kiểm tra tương phản nội dung phía sau dialog không quan trọng (dialog là modal, nền bị `::backdrop` `#071b1be6` phủ) → ổn. |

---

## 6. Trình phát nhạc + lời kinetic (`#room .music-card`, dialog nhạc) — nhóm F / lead

**Đạt:** nút play 44px (`player.css:287-300`), seek 44px (`player.css:324-339`, có `:focus-visible`
ở 341), cụm play/pause–seek–settings 44px; nút mở playlist/settings 44px (`player.css:150`);
cover lỗi có nút thử lại 44px + `aria-label` (`player.css:46`, `player/card.rs:62`); cover
`width/height=442` chống nhảy layout + `alt` tiếng Việt (`card.rs:54`); vùng lời
`aria-live="off"` (`src/player/lyrics_view.rs:32`); dialog playlist/settings dùng `<dialog>`
+ `showModal()` (`playlist_actions.rs:14`, `settings_actions.rs:34`), có `aria-labelledby`,
nút đóng 44px + `aria-label`; `#audio-volume` có `aria-valuetext`; vùng focus ring đầy đủ
(`player.css:439-451`); có khối reduced-motion (`player.css:1342`); chữ trong dialog tối
`#f7ecdf` trên nền tối đạt tương phản cao.

| ID | Mức | Owner | Bằng chứng | Mô tả & việc cần làm |
| --- | --- | --- | --- | --- |
| **P-01** | **P2** | **F** | `player.css:134-150` | **Lỗi bị cắt bằng `line-clamp: 2`.** `.audio-status` dùng `display:-webkit-box; -webkit-line-clamp:2; overflow:hidden` cho cả trạng thái lỗi `.is-error` (#ffc6bd). Thông báo lỗi (ví dụ “Không phát được tệp…”) có thể bị cắt mất phần hướng dẫn. UX #113, #138. **Sửa:** `.audio-status.is-error{display:block;-webkit-line-clamp:unset;overflow:visible;white-space:normal}`; giữ clamp cho trạng thái thường nếu muốn. |
| **P-02** | **P2** | **F** | `player.css:197-203`, `219-225`, `69-75`, `120-131` | **Lời trước mờ + nhỏ:** `.lyric-neighbor` .72rem = 11.5px, `.lyric-before{opacity:.56}` → tương phản hiệu dụng của dòng trước tụt dưới 4.5:1; `.mp-now-label` .6rem = 9.6px; `.artist` .72rem. Lời nhạc là nội dung chính. **Sửa:** dòng trước ≥ 13px, opacity ≥ .72 (hoặc màu `--ds-text-soft` không giảm opacity), nhãn “Đang phát” ≥ 12px. |
| **P-03** | **P2** | **F** | `src/player/lyrics_view.rs:32-43`; `player.css:226-270`; `docs/PLAN-2026-12.md` §3-F | **Hợp đồng cho lời kinetic mới:** (1) mỗi dòng hiện tại có `aria-label` đầy đủ hoặc `sr-only` nguyên câu, các `.lyric-word`/ký tự `aria-hidden="true"`; (2) giữ `aria-live="off"` trên `.lyrics-viewport`; (3) chỉ animate `color`/`opacity`/`text-shadow`/`transform` trên **từ đang hát** (tối đa 1–2 phần tử), không blur toàn dòng mỗi khung hình; (4) reduced motion (cả OS + `data-motion`): tô sáng tĩnh từng từ hoặc chỉ dòng, không nhấp nháy; (5) 320px/390px không tràn (đã có `overflow-wrap:anywhere` ở `.lyric-token`, `player.css:252`); (6) font lấp lánh: khai báo `--display-sparkle` trong `assets/fonts/fonts.css` kèm file license OFL; hiện `fonts.css` **chưa có** biến này nên `--ds-font-sparkle` đang rơi về Pattaya; (7) không dùng `--ds-sparkle-text` đồng thời với hiệu ứng từng từ (chọn một). |
| P-04 | P2 | F | `player.css:69-150`, `room.css:850`; `.snowball`-style clamp | Nhãn phụ nhỏ (xem P-02); `.player-bottom` .6rem (`room.css:850`). Nâng sàn 12px. |
| P-05 | P2 | F | `player.css:1259-1340` (bottom sheet), `1342` | Dialog nhạc trên điện thoại là bottom sheet: kiểm tra nút đóng và hàng cuối không bị thanh cử chỉ che (cộng `--ds-safe-bottom`); thêm `@media (prefers-contrast: more)` + `forced-colors` (G-06). |
| P-06 | P3 | Lead | `src/player.rs:43`; `styles.css:79` | `player.css` chèn runtime (G-08) → trước khi WASM chạy, player tạm dùng CSS cũ (seek 32px). Chấp nhận trong đợt này; xóa `.music-seek` cũ khi chạm `styles.css`. |
| P-07 | P3 | F | `player.css:854+` | Playlist: thẻ bài hát có `.track-link` 44px (`player.css:1172`) ✓; `.track-number` 26px chỉ là trang trí (ổn); màu `em` badge `#ffd2e3` trên `#f4b3cf1f` — kiểm tương phản trên nền thực tế của dialog (nền tối, ước ≥ 7:1). Không thấy vấn đề chặn. |

**Cập nhật 25/12 (đã kiểm CDP chung):** thẻ nhạc cạnh bên ở màn ngang thấp (`orientation: landscape`,
`max-height: 520px`) đã ẩn `.mp-now-label.eyebrow` và `.artist` (`room.css:1034-1037`, lặp lại
ở `≤700px`; `player.css:1472-1480` giữ cỡ lời gọn) để hai dòng lời vẫn nằm gọn trên thanh điều
khiển. Đây là sửa bố cục, không đóng P-02 (chữ lời trước/nhãn phụ vẫn nhỏ) hay P-05.

**Không đổi:** khóa `noel-content-v1`, LRC parser, 259 bản thu radio, `dang-xinh.mp3`.

---

## 7. Xưởng người tuyết + card kỷ niệm — nhóm D (đang làm lại)

> **Cập nhật 25/12:** nhóm D đã bàn giao phần lớn bản làm lại trong cây làm việc
> (`assets/snowman.js`, `snowman.css` mới). Các mục dưới đây phản ánh trạng thái **hiện tại**:
> khóa đã bỏ, rail cuộn ngang đã có, card đã có trạng thái sao chép. Không còn mục P1 nào
> trong xưởng người tuyết; còn lại P2/P3 và việc xác nhận bằng CDP.

**Đạt (đã kiểm tĩnh trên mã hiện tại):** **không còn khóa** — `assets/snowman-unlocks.js:1-10`
ghi rõ mọi lựa chọn luôn mở (`ALL_UNLOCKED`), `snowman.js:288-317` dựng nút không có
`data-unlock`/badge khóa; **rail ngang** `.snowman-rail-wrap` lưới `44px minmax(0,1fr) 44px`,
nút mũi tên 44×44 (`snowman.css:445-450, 514-524`), `.snowman-rail` `overflow-x:auto;
scroll-snap-type:x proximity` (`454-470`), nút `.snowman-option` 44px + `scroll-snap-align:start`
(`506-512`), mỗi rail `role="group" aria-label` (`snowman.js:292-300`), kéo/Arrow/bánh xe
xử lý trong JS; nút hành động/đóng/theme/field 44px; focus-visible riêng; có
`@media (prefers-reduced-motion: reduce)` (`snowman.css:1677`), `prefers-contrast: more`
(`1728`), `forced-colors: active` (`1805`) bên cạnh `data-motion="reduce"`; dialog card dùng
`showModal()` + fallback (`snowman.js:795-811`), trả focus về nút mở (`813-831`), status
`#snowman-card-status role="status" aria-live="polite"` (`378, 786-789`); sao chép ảnh phân
biệt trạng thái bận/đã sao chép/tải PNG dự phòng/lỗi (`CARD_COPY_STATUS` `158-162`,
`_copyCard` `1149-1190`); hiệu ứng lật/loé card có lớp `is-revealing` và được dọn khi đóng.

| ID | Mức | Owner | Bằng chứng | Mô tả & việc cần làm |
| --- | --- | --- | --- | --- |
| **SM-01** | **P2** | **D** | `snowman.css` (31 khai báo < 12px, 7 chỗ < 10px, nhỏ nhất 9.0px) — ví dụ `1167` (.78rem), `1268` (.56rem), `1466` (.58rem ở ≤480), `1495` (.6rem), `1501` (.62rem) | **Chữ nhỏ:** nhãn nhóm, badge, gợi ý, metadata card và nút vẫn 9–11.5px (xem bảng §2.2 — số đếm đã giảm còn 31 do D gom CSS). Nâng sàn 12px cho nhãn/nút; giữ 16px cho nội dung chính; không hạ cỡ trong media query. |
| **SM-02** | **P2** | **D** | `snowman.css:1157-1167` | **Input/textarea trong card 12.5px** (`.snowman-card-field input, textarea{font-size:.78rem}`) → iOS tự phóng zoom khi focus. Đặt 16px (`--ds-text-md`) trên mobile như `share.css:736`. |
| **SM-03** | **P2** | **D** | `snowman.css:1603-1606`; 0 lần `safe-area-inset` trong `snowman.css` | **Card dialog mobile thiếu safe-area:** `width: calc(100vw - 16px); max-height: 94dvh` không cộng `env(safe-area-inset-*)`; nút đóng và hàng nút cuối (Lưu PNG / Sao chép ảnh) có thể sát thanh cử chỉ. Thêm `padding`/`margin` theo `var(--ds-safe-bottom)` và an toàn hai bên. |
| SM-04 | P3 | D | `snowman.css:923-926` | Fallback `.snowman-card-dialog--fallback{z-index:60}` trùng `--ds-z-toast` (60) → nếu toast hiện cùng lúc, thứ tự hiển thị không xác định. Đổi sang `var(--ds-z-dialog)` (50) để toast (60) luôn nổi trên. |
| **SM-05** | **P2** | **D** + QA | `snowman.js:288-317, 980+`; `snowman.css:445-560, 1677` | **Cần CDP xác nhận bàn giao mới:** (a) mũi tên rail 44px hoạt động, ẩn/disabled đúng ở đầu–cuối, ring focus không bị `overflow-x` cắt (kiểm cả kéo chuột và Arrow); (b) 18+ món chọn được ngay, không còn chữ “mở khóa”; (c) hiệu ứng lật/loé card ≤ 800ms và tắt hoàn toàn dưới **cả** `prefers-reduced-motion` (OS) lẫn `data-motion="reduce"`; (d) `#snowman-card-status` đọc được bằng SR, không tự ẩn khi lỗi; (e) focus trả về `#snowman-card` sau khi đóng; (f) fallback không `showModal` vẫn đóng được bằng Esc. Các điểm này chưa chạy trong đợt A. |
| SM-06 | P3 | D | `snowman.css:8-15` | Bộ biến `--snowman-*` + hex mới của rail chưa dùng `--ds-*` (gold, mint, rose, ink, muted, ease, shadow) → ánh xạ theo *Token adoption map* (map §21) khi D chạm tệp. |

---

## 8. Decor my tree (6 bước + preview) — lead / nhóm E

**Đạt:** `<dialog id="decor-dialog">` + `showModal()` (`decor/studio.rs:51,85`), có
`aria-labelledby`/`aria-describedby`, `oncancel` đóng; focus vào `#decor-step-title` khi mở và
khi đổi bước (`studio.rs:55,62-70`); bước có `aria-current="step"`, nhãn đầy đủ
(`decor/workspace.rs:24-31`); lựa chọn là radio ẩn + `:focus-within` outline
(`decor.css:26`); tên cây có `aria-invalid` + `aria-describedby` (`decor/panels.rs:69`);
tiến trình `aria-live="polite"` (`workspace.rs:34`); preview là nội dung trang trí có
`aria-live` cho lời Tiny (`decor/preview.rs:19`); không có lưới tràn ngang; dialog dùng
`dvh` (`decor.css:1,47-50`); bảng màu atelier đạt tương phản (muted `#a1b9ac` trên `#16322d`
= 6.58:1; strong `#dbe3d0` = 10.41:1; gold `#e9c994` = 8.67:1); có 23 luật
`html[data-motion="reduce"]`.

| ID | Mức | Owner | Bằng chứng | Mô tả & việc cần làm |
| --- | --- | --- | --- | --- |
| **D-01** | **P1** | **Lead / E** | `decor.css` (147 khai báo < 12px; xem bảng §2.2) — ví dụ `13-14, 22, 27, 30, 34, 38, 48-50` | **Chữ nhỏ nhất dự án:** `.decor-preview-label` .55rem (8.8px) / small .53rem (8.5px) (`13-14`); `.decor-steps button>span` .55rem, `>small` .52rem (`22`); `.decor-choice-copy strong` .66rem / `small` .52rem (`27`); `.decor-eyebrow` .5rem (`24`), `.decor-footer-note small` .55rem (`38`); media ≤760/≤380/≤500px cao còn hạ xuống **.40–.45rem (6.4–7.2px)** (`48-50`). Đây là màn hình nhiều chữ hướng dẫn nhất nhưng chữ lại nhỏ nhất. **Sửa:** đặt sàn `--ds-text-2xs` (12px) cho mọi nhãn/mô tả; mô tả lựa chọn (`strong`) 14–16px, `small` 12px; bỏ hẳn các luật hạ cỡ chữ trong media query (rút gọn bằng cách ẩn bớt mô tả phụ nếu thiếu chỗ). |
| **D-02** | **P1** | **Lead / E** | `decor.css:17, 32, 34, 39, 48, 49, 50` | **Vùng chạm co xuống 30–39px:** `.decor-view-controls .tree-rotation-toggle, .decor-reset-view` 38px → 34px (`48`) → **30px** (`50`); `.decor-preset` min-height 38px (`34`); `.decor-save-image` 36px (`39`) → 32px (`48`) → **30px** (`50`); `.decor-close` 38px (`48`) → **34px** (`50`, nền 44px ở `7`); `.decor-next`/`.decor-back` **39px** (`50`); `.decor-steps button` 42px (`48`) → **38px** (`50`); `.decor-choice` compact 43px (`30`), 65px ở `50`; `.decor-slider input[type=range]` min-height **35px** (`32`, thắng luật nền 44px vì specificity cao hơn). Đây là các nút chính (đóng, bước, lưu ảnh, xoay cây, quay lại/tiếp) — vi phạm 44px rõ ràng ở 760px và 844×390. **Sửa:** giữ ≥ 44×44px ở mọi media query; nút xoay cây/reset dùng vùng chạm trong suốt 44px quanh icon 30px (`padding`/`::after`); slider `min-height: var(--ds-touch-min)`. |
| D-03 | P2 | Lead / E | `decor/studio.rs:72-82` | **Esc/Đóng bỏ thiết kế đang sửa không hỏi.** `cancel` gọi `onclose` ngay; `close` cũng vậy. Với cây 6 bước đã sửa (draft khác `props.design`), người dùng mất toàn bộ thay đổi không cảnh báo (UX #135). **Sửa:** so `draft != *props.design`; nếu bẩn thì mở hộp thoại xác nhận nhỏ (“Bỏ thay đổi？” / “Tiếp tục sửa” / “Bỏ thay đổi”), Esc lần đầu chỉ đóng hộp xác nhận; hoặc lưu nháp vào state phiên. |
| D-04 | P2 | Lead / E | `decor.css` (0 khối `prefers-reduced-motion`, `prefers-contrast`, `forced-colors`) | Thiếu 3 khối media theo G-06; backdrop `blur(14px)` toàn màn (`decor.css:2`) khá nặng trên GPU yếu → giảm còn 6–8px hoặc bỏ blur khi `[data-lite]`. |
| D-05 | P2 | E | `src/decor/preview.rs:20`; `decor.css` `.decor-celebration` 32 hạt + z 7 | Hiệu ứng ăn mừng khi hoàn tất: 32 phần tử bay + chờ 1700ms (`decor/footer.rs:33`) trước khi đóng; dưới reduced motion đã đặt 0ms (tốt). Kiểm tra tổng thời gian hiệu ứng ≤ ~1,6s, không lặp vô hạn, không chặn thao tác; chữ “Đang gói phép màu…” rõ ràng. |
| D-06 | P2 | E | `decor/panels.rs:69`; `decor/footer.rs:40` | Nút “Mang cây vào phòng” bị `disabled` khi tên trống; hint dưới ô tên giải thích (ổn theo UX #134), nhưng khi bấm vào bước 6 người dùng chưa thấy lỗi cho tới khi gõ; cân nhắc `aria-live="polite"` cho hint hoặc chỉ chặn khi submit và focus ô tên. Không chặn phát hành. |
| D-07 | P3 | E / Lead | `decor.css:17, 34-39`; z 5/6/7 | Nhiều `z-index` nội bộ (3–7) trong dialog; gom về `--ds-z-raised/sticky` khi chạm tệp. |
| **D-08** | **P2** | **E** | `docs/PLAN-2026-12.md` §3-E | **Card cây thông mới:** áp cùng chuẩn card người tuyết: canvas 1080×1350 `role="img"` + `aria-label` mô tả cây; dialog/overlay có tiêu đề + nút đóng 44px + Esc + trả focus; nút Lưu PNG/Sao chép ảnh ≥ 44px, trạng thái “Đang tạo ảnh…” + thông báo `role="status"` không tự ẩn khi lỗi; lấp lánh ≤ 800ms, tắt dưới cả hai reduced-motion; chữ trên card ≥ 24px cho nội dung chính, không cắt lời nhắn; không thêm `z-index` > 60. |

---

## 9. Trang trí phòng (`#room-decor-dialog`) — lead

**Đạt:** bộ biến `--rd-*` gọn (`room-decor.css:11-25`); dialog `min(96vw,1420px)` ×
`min(94dvh,960px)` (`33`); backdrop blur 10px + scrim tối (`69`); nút đóng 44px (`168`);
focus ring mint 2px (`197`) đạt tương phản trên nền tối; thanh cuộn mảnh vàng (`217-228`);
nút lọc 44px (`297`), thẻ món đồ 44px (`354`), focus-visible (`409`); trạng thái rỗng có lời
nhắc (`414`); `prefers-reduced-motion` (`1245`), `prefers-contrast` (`1286`), `forced-colors`
(`1320`); focus vào nút đóng khi mở và trả focus về nút mở (`assets/room-decor.js:203-221`);
canvas có `tabindex="0" role="group" aria-label` + hướng dẫn (`room-decor.js:55`).

| ID | Mức | Owner | Bằng chứng | Mô tả & việc cần làm |
| --- | --- | --- | --- | --- |
| RD-01 | P2 | Lead | `room-decor.css:1066-1068`, `1158-1160` | **`100vh` trong khối chiều cao thấp** (`height: calc(100vh - 12px)`, `max-height: calc(100vh - 8px)`) → trên iOS Safari thanh địa chỉ làm tràn mép dialog. Đổi sang `100dvh` (UX #20). `journey.css:17` có `100vh` trong `calc` transform-origin của hiệu ứng mở thiệp — chỉ ảnh hưởng điểm gốc animation, không tràn; ghi nhận P3. |
| RD-02 | P2 | Lead | `room-decor.css:128, 255, 332, 389, 439` | **Chữ 9.3–10.6px:** eyebrow .58rem, nhãn tìm kiếm .6rem, đếm mẫu .62rem, **tên món đồ .64rem** (10.2px — chữ người dùng phải đọc để chọn), gợi ý .66rem. Nâng tên món đồ ≥ 12px (lý tưởng 13px), metadata ≥ 12px; grid `minmax(92px,1fr)` có thể nới lên 104–112px khi tên to hơn. |
| RD-03 | P2 | Lead | `room-decor.css` (không có `100dvh` cho mobile? đã có `dvh` chính) | Kiểm tra padding an toàn cho dialog ở 320×568 (hiện `room-decor.css:1024+` có khối riêng): thêm `env(safe-area-inset-bottom)` cho footer khi dialog chiếm gần toàn màn. |
| RD-04 | P3 | Lead | `assets/room-decor.js:55` | `role="group"` trên vùng canvas tương tác: group không phải role tương tác; thêm `aria-describedby` trỏ tới `.room-decor-hint` (hướng dẫn kéo/phím) để SR đọc được cách dùng. |
| RD-05 | P3 | Lead | `room-decor.css:69`; bộ biến `--rd-*` | Backdrop `blur(10px) saturate(1.15)`: cân nhắc giảm cho `[data-lite]`; ánh xạ `--rd-gold → --ds-gold-strong`, `--rd-brass → --ds-gold`, `--rd-mint → --ds-mint`, `--rd-ink → --ds-ink`, `--rd-muted → --ds-text-muted`, `--rd-line → --ds-border`, `--rd-ease → --ds-ease-soft` (map §21). |

---

## 10. Ngoài sân + săn sao + lời ước (`#outdoor`) — lead / H

**Đạt:** `section#outdoor` `aria-labelledby` (`outdoor.rs:26`); header wordmark + nút quay lại
có `aria-label` (41, 46); 6 nút sao 44×44 (`outdoor.css:344-347`), `role="group" aria-label`
+ `aria-pressed` (outdoor.rs:64-76); form ước có `<label class="sr-only" for="wish-input">`,
`role="status" aria-live="polite"` (106-112); canvas trang trí `aria-hidden`; có khối
reduced-motion, contrast, forced-colors (`outdoor.css:708+`); ảnh nền SVG `alt=""` kích thước
cố định (chống nhảy layout).

| ID | Mức | Owner | Bằng chứng | Mô tả & việc cần làm |
| --- | --- | --- | --- | --- |
| O-01 | P2 | Lead | `outdoor.css:220, 270, 465, 594, 604, 635-642, 682` | **Chữ eyebrow/chip 8.6–10.2px:** `.outdoor-weather-chip` .54rem ở ≤420px (`682`), chip hero .62rem (`642`), eyebrow thẻ .58rem (`465`), eyebrow footer .56rem (`594`), ghi chú .66rem (`604`). Nâng sàn 12px; chip thời tiết có thể rút gọn còn 1 chip ở ≤420px thay vì thu chữ. |
| **O-02** | **P2** | **Lead** | `outdoor.rs:106-112`; `assets/outdoor.js:118-132` | **Thiếu trạng thái rỗng cho `#wish-list`:** khi chưa có lời ước, JS `replaceChildren()` để `<ul>` trống, không có lời nhắc (UX #79). Thêm `<p id="wish-empty">Chưa có lời ước nào — hãy là người đầu tiên thả sao nhé.</p>` (ẩn/hiện theo `wishes.length`) hoặc `li.outdoor-wish-empty`. |
| O-03 | P2 | Lead | `outdoor.css` (không có `env(safe-area-inset-*)`); `outdoor.rs:40-49` | Thiếu safe-area cho header/nút quay lại và footer (G-02). |
| O-04 | P3 | Lead | `src/outdoor.rs:57` | `<div class="outdoor-hero-chips" aria-label="…">` không có role → `aria-label` trên div trơ không được công bố; thêm `role="group"` (hoặc bỏ `aria-label`, dùng `<ul>`). |
| O-05 | P3 | Lead | `outdoor.css:220+` (`backdrop-filter` 7 lần); trang có 3 khối nặng | Trang sân gom snowman WebGL + snowball canvas + aurora canvas + snowfall: theo dõi FPS trên máy yếu (test `winter-baseline`/`outdoor` của lead); đảm bảo canvas dừng khi tab ẩn (`data-page-hidden`). Nút “Về căn phòng ấm” có 2 nơi (header + footer) — tốt cho người dùng cuộn dài. |

---

## 11. Trò chơi ném tuyết (`#snowball-game`) — nhóm H (đang thêm sự kiện + fullscreen)

> **Cập nhật 25/12:** nhóm H đã thêm nút phóng to, overlay top-layer, sự kiện và thông báo.
> **Rá cuối 25/12:** overlay phóng to đã có ngữ nghĩa dialog modal trong mã (SB-01), và
> `prefersReduced()`/khối media reduced-motion đã sửa (SB-03) — **đã qua bộ CDP chung, còn
> chờ QA chuyên sâu cho overlay phóng to trước khi đóng hẳn**. Còn mở: chữ < 12px (SB-02),
> `prefers-contrast`/`forced-colors` (SB-04), token `--snowball-*`/`z-index:8`/nhớ phiên (SB-05).
> Hợp đồng ở `docs/WINTER-EXPANSION-CONTRACT.md` mục Snowball đã cập nhật theo mã
> `assets/snowball.js` hiện tại.

**Đạt (đã kiểm tĩnh trên mã hiện tại):** CSS nhúng có tiền tố `#snowball-game.snowball-game`
(không rò rỉ toàn cục); nút đích/nút phép/nút hành động 44px; focus-visible cho
canvas/nút/đích; canvas `tabindex="0" role="application"` + `aria-label` hướng dẫn phím; nút
`#snowball-expand` có `aria-pressed`, `aria-label` đổi “Phóng to/Thu nhỏ” (`snowball.js:444,
918-924`), `.snowball-button--expand` `min-width:44px` (`snowball.js:201`); overlay dùng
top-layer popover (`popover="manual"` + `showPopover()`, `865-877`), `position:fixed; inset:0;
height:100dvh` (`206-211`), khóa cuộn nền có lưu/khôi phục vị trí (`886-911`), Esc đóng và
trả focus về nút phóng to (`953-965`), toggle cũng trả focus (`955`), canvas resize qua
`ResizeObserver`/`resize` (`3530, 3555`); sự kiện có `#snowball-event role="status"
aria-live="polite" aria-atomic="true"` (`424`) và thông báo qua `#snowball-status`
(`role="status"`, `446`, `setStatus` `547`), điểm/sự kiện đọc bằng chữ; `#snowball-status`
`aria-live="polite" aria-atomic="true"`; bảng điểm `<dl aria-label="Bảng điểm">`, nhãn tim
`aria-label="x trên 3 tim"`; đích có `aria-pressed` + `aria-label` động; phép có `aria-label`
đầy đủ; container queries cho 3 bố cục; có `@media (prefers-reduced-motion: reduce)` và
`[data-motion="reduce"]` (`270-277`); màu chữ trên nền đạt (muted `#b7cdc6` trên `#0f3437` =
8.02:1); hiệu ứng hạt giảm khi `prefersReduced()` (`840-852`).

| ID | Mức | Owner | Bằng chứng | Mô tả & việc cần làm |
| --- | --- | --- | --- | --- |
| **SB-01** | **P1 → đã qua CDP chung + QA overlay online** | **H** + QA | `assets/snowball.js` (`DIALOG_ATTRS`, `applyDialogSemantics`, `restoreBackgroundInert`, `onWindowKeyDown`; CSS `.is-expanded`) | **Đã bổ sung trong mã (25/12) và đã qua bộ CDP chung (PASS).** Khi phóng to: game nhận `role="dialog"`, `aria-modal="true"`, `aria-labelledby="snowball-dialog-title"` (và `aria-label` dự phòng), các sibling ngoài game được đặt `inert` + `aria-hidden` (khôi phục đúng trạng thái cũ khi đóng), Tab/Shift+Tab được bẫy trong overlay, focus vào nút phóng to/điểm vào hợp lệ, Esc hoặc nút “Thu nhỏ” đóng và trả focus về `#snowball-expand`; padding overlay cộng `--ds-safe-*`/`env(safe-area-inset-*)`; `z-index: var(--ds-z-dialog, 50)` thay cho 70. **Đã qua QA chuyên sâu trên bản deploy (25/12, 6/6 check):** 40 lần Tab/Shift+Tab không thoát overlay, nền `inert` + `aria-hidden` (khôi phục đúng khi đóng), Esc trả focus `#snowball-expand`, và nhánh fallback không Popover API vẫn phủ đúng viewport nhờ gỡ `overflow`/`backdrop-filter` của `.snowball-card` (`viewport-fit=cover` + safe-area cho bảng chọn phép). |
| **SB-02** | **P2** | **H** | `snowball.js` (CSS nhúng: 15 khai báo < 12px, 4 chỗ < 10px, nhỏ nhất `.snowball-target-state` clamp `.56rem` = **8.96px**) | **Chữ nhỏ + ellipsis (còn mở):** `.snowball-stat dt` .6rem, `.snowball-corner` .62rem, `.snowball-target-state` clamp(.56rem… .64rem), `.snowball-perk-desc` .67rem / `.snowball-perk-stack` .62rem, trạng thái expanded .7rem / .72rem; nhiều chỗ kèm `text-overflow: ellipsis; white-space: nowrap`. Nâng sàn 12px; bỏ ellipsis trên nhãn trạng thái đích (để xuống dòng hoặc rút gọn câu). |
| **SB-03** | **P1 → đã qua CDP chung + QA overlay online** | **H** + Lead | `assets/snowball.js` (`prefersReduced`, khối `@media (prefers-reduced-motion: reduce)` trong CSS nhúng) | **Đã sửa trong mã (25/12) — đã kiểm bằng bộ CDP chung (PASS).** `prefersReduced()` trả `true` khi `data-motion === 'reduce'`, hoặc khi `data-motion` không phải `'full'` và OS khớp `matchMedia('(prefers-reduced-motion: reduce)')` (`'full'` thắng OS); khối CSS `@media (prefers-reduced-motion: reduce)` được bọc `html:not([data-motion="full"])` để lựa chọn “Bật hoạt ảnh” trong app thắng. Không còn là lỗi riêng của game; **P1-01 toàn cục vẫn mở** vì `index.html` vẫn đặt `data-motion="full"` theo mặc định (và các tệp CSS khác chưa có media OS). |
| **SB-04** | **P2** | **H** | `assets/snowball.js` — vẫn 0 lần `prefers-contrast`, 0 lần `forced-colors`; màu chữ/nền overlay đã chỉnh trong rá cuối | **Còn mở một phần:** thiếu `@media (prefers-contrast: more)` và `@media (forced-colors: active)` cho game (chữ/viền/đích/nút/canvas focus); thêm tối thiểu tăng viền đích + `outline-color: Highlight` cho canvas/nút dưới `forced-colors`, viền `CanvasText` cho bảng điểm/perk. Tương phản overlay phóng to đã được chỉnh trong mã, cần đo/kiểm khi chạy CDP. |
| SB-05 | P3 | H | `snowball.js:516`; `206-237` | Bộ biến `--snowball-*` trùng vai trò `--ds-*` (`--snowball-ink → --ds-ink`, `-muted → --ds-text-muted`, `-gold → --ds-gold-strong`, `-pine/-deep → --ds-surface-1/-bg-deep`, `-red → --ds-red`, `-ice → --ds-aurora-cyan`) → ánh xạ khi chạm; `S.expanded` khởi tạo `false` (`516`) nên trạng thái phóng to không được nhớ trong phiên — cân nhắc lưu `sessionStorage` nếu muốn; `z-index:8` cho bảng phép (`233`) gom về `--ds-z-raised` khi đổi token. Thời lượng transition .14–.18s đã đúng khoảng 150–200ms. |

---

## 12. Cài đặt “Viết thiệp của bạn” (`#settings-dialog`) — lead

**Đạt (thuộc nhóm mẫu mực nhất dự án):** `<dialog id="settings-dialog">` có
`aria-labelledby="settings-title" aria-describedby="settings-lead"` (`src/settings/component.rs:61`),
nút đóng 44×44 `aria-label="Đóng cá nhân hóa"` (62), sticky luôn với tới (`share.css:47-54`);
chiều rộng `min(1020px, calc(100vw - 24px))`, `max-height:min(92dvh,940px)` (14-17);
input/textarea `min-height:46px` (190), nhãn + gợi ý + đếm ký tự (`aria-describedby`, 155-182);
16px chữ form ở mobile để tránh iOS zoom (`share.css:736-739`); lỗi form `role="alert"`
(`component.rs`, `share.css:353-372`); focus ring berry `#8f3d48`/`#a84550` trên giấy
(`share.css:204-217`), ring vàng nhạt `#ffe2a8` trên rail preview tối (`217`); hàng gập/mở
`details > summary` `min-height:54px` (`share.css:228-232`); có đủ 3 khối `prefers-reduced-motion` (769),
`prefers-contrast: more` (779), `forced-colors: active` (802).

| ID | Mức | Owner | Bằng chứng | Mô tả & việc cần làm |
| --- | --- | --- | --- | --- |
| **ST-01** | **P2** | Lead | `share.css:11, 780` | `--sd-gold: #b98a45` chỉ đạt ~3.0:1 trên giấy `#fffdf7` (dùng cho viền/đường kẻ thì tạm ổn, không dùng làm chữ thường); hiện chưa thấy chỗ dùng làm chữ, nhưng khi đổi sang token nên thay bằng `--ds-text-gold-on-paper` (`#8A6420`, 4.72:1) cho mọi chữ/vàng trên giấy và giữ `#b98a45` chỉ làm trang trí. Khối contrast-more đã đổi thành `#7a5220` (đạt) — tốt. |
| ST-02 | P2 | Lead | `share.css:275` và các hint `.66–.72rem` | Nhãn/gợi ý/đếm ký tự 10.6–11.5px (21 khai báo < 12px trong `share.css`). Nâng sàn 12px cho hint, 14–16px cho mô tả; chữ trong preview card cũng vậy. |
| ST-03 | P2 | Lead | `component.rs:61-62`; `share.css:47-58` | **Đóng khi đã sửa không hỏi:** `onclose` chỉ đóng; form nhiều trường (tên người nhận, lời chúc, nhạc, ảnh) — đóng nhầm/Esc mất nội dung đang gõ (UX #135, #141). Thêm xác nhận khi form “bẩn” (so với bản đã lưu) hoặc tự lưu nháp trình duyệt; nếu không làm trong đợt này, ghi rõ giới hạn. |
| ST-04 | P3 | Lead | `share.css:183-196`; `styles.css:110` | Hai tầng CSS cho cùng dialog (`styles.css:110` + `share.css`): dễ lệch khi sửa. Khi chuyển token, gom giá trị giấy về `--ds-surface-paper(-bright)`, `--ds-border-strong`, `--ds-text-*` và bỏ dần khối trùng trong `styles.css` (chỉ khi lead chắc chắn không ảnh hưởng dialog `#wish-dialog`). |
| ST-05 | P3 | Lead | `share.css:769-777` | Reduced-motion đã tắt `transform` hover/active cho nút đóng và tab; tốt. Kiểm tra thêm ảnh preview động (nếu có) đứng yên dưới chế độ này. |

---

## 13. Dialog lời chúc (`#wish-dialog`) + Đoạn kết (`#finale-dialog`) — lead / G

**Đạt:** native `<dialog>` với `showModal()`; `#wish-dialog` có `aria-labelledby="wish-title"`
+ `aria-describedby="wish-message"` (`src/room/wish_dialog.rs:18`), nút đóng 44px
`aria-label="Đóng lời chúc"` (19), nội dung chữ là văn bản thật (không phải ảnh), có
`prefers-reduced-motion`/`contrast`/`forced-colors` qua `styles.css`/`winter.css`/`share.css`
tuỳ phần; `#finale-dialog` `aria-labelledby="finale-title"`, danh sách kỷ vật là nút thật
`album-wish` (`finale_dialog.rs:25`) để mở lại từng lời chúc; focus ring trên giấy đổi sang
berry `#85494a` (`styles.css:110` — `:focus-visible{outline-color:#85494a}`) đạt tương phản trên
`#f8f0df`/`#fff8ec`.

| ID | Mức | Owner | Bằng chứng | Mô tả & việc cần làm |
| --- | --- | --- | --- | --- |
| **WF-01** | **P2** | Lead | `winter.css:117-118` | **Đoạn kết hiện trễ:** `.finale-dialog[open]{animation-delay:.85s}` và `::backdrop` mờ dần 1.6s → sau khi mở hết 6 quà người dùng thấy “đơ” gần 1 giây; backdrop chậm làm nền lộ rõ. Giảm delay ≤ 150ms, tổng vào ≤ 400ms; dưới `prefers-reduced-motion` (OS) phải tức thì (hiện chỉ có `data-motion`). |
| WF-02 | P2 | Lead | `styles.css:110`; `wish_dialog.rs:18-24`, `finale_dialog.rs:17-28` | Chữ metadata trên giấy nhỏ: `.wish-number` .58rem = 9.3px, `.wax-seal:after` .62rem, `.eyebrow` .63rem, `.finale-note` .65rem, `.finale-keepsakes` .7–.76rem, `.wish-from` .72rem. Nâng sàn 12px cho metadata, 14–16px cho danh sách kỷ vật (tên lời chúc là nội dung bấm được). |
| WF-03 | P2 | Lead / G | `winter.css:109`; `room.css` | `.wish-dialog` có 6 biến thể màu `--seal` (đỏ, nâu, hồng, tím, xanh, lục) — con dấu trang trí `aria-hidden`; kiểm tra chữ trên từng nền giấy giữ nguyên `#3d2e26`/`#805c35` (đạt trên `#f8f0df`), nhưng đường kẻ/viền vàng nhạt `#b79b6c55` gần như vô hình trên giấy (trang trí, không chặn). Không đổi màu chữ theo `--seal`. |
| WF-04 | P2 | Lead | `finale_dialog.rs:25` | Nút `.album-wish` mở lại lời chúc: đảm bảo ≥ 44px (kiểm CDP; `winter.css` không đặt min-height riêng cho lớp này) và focus quay lại đúng kỷ vật vừa mở khi đóng `#wish-dialog` (hiện dựa vào native close — cần CDP xác nhận). |
| WF-05 | P2 | Lead | `winter.css:117-118`; `finale_dialog.rs:17` | **Đóng “gói lại” không hỏi** khi đang xem đoạn kết: đây là nội dung cảm xúc, không phải mất dữ liệu (lời chúc đã lưu) → chấp nhận được; nhưng nên giữ nút “Về căn phòng”/“Gói lại” rõ ràng và trả focus về hộp quà/nút mở. Esc đóng được (native). |
| WF-06 | P3 | Lead | `winter.css:111-112`; `styles.css:110` `dialog[open]{animation:fade-up .25s}` | Hai animation mở cùng lúc (`fade-up` + `rise-card`) — kiểm tra không giật trên máy yếu; nên thống nhất một hiệu ứng. |

---

## 14. Playlist + Tùy chỉnh nhạc (`#playlist-dialog`, `#music-settings-dialog`) — nhóm F

**Đạt:** cả hai là `<dialog>` native + `showModal()` (`playlist_actions.rs:14`,
`settings_actions.rs:34`; markup `playlist_view.rs:41`, `settings_view.rs:30`) có
`aria-labelledby`; nút mở playlist/cài nhạc 44px + `aria-label` + `aria-haspopup="dialog"`
(`card.rs:72`); ô tìm kiếm playlist có `:focus-visible` và nhãn; thẻ bài hát `.track-link`
44px (`player.css:1172`); có khối reduced-motion (`player.css:1342`); thanh cuộn mảnh;
focus ring trong dialog tối đạt; nút đóng 44px.

| ID | Mức | Owner | Bằng chứng | Mô tả & việc cần làm |
| --- | --- | --- | --- | --- |
| **PL-01** | **P2** | **F** | `player.css` (không có `prefers-contrast: more`, `forced-colors: active`); `settings_view.rs:30` | Dialog nhạc là vùng tối cao mật độ (playlist dài, bộ lọc, form nhạc tuỳ chỉnh) nhưng thiếu khối contrast/forced-colors (G-06). Thêm tối thiểu: `forced-colors` cho viền/ô nhập/nút (dùng `Canvas/CanvasText/Highlight`), `contrast-more` tăng viền input và nhãn phụ. |
| PL-02 | P2 | F | `player.css:1259-1340` | **Bottom sheet mobile:** kiểm tra vùng chạm cuối sheet + nút đóng không bị thanh cử chỉ che (`padding-bottom: max(16px, var(--ds-safe-bottom))`); khi bàn phím ảo mở (tìm kiếm) sheet không đẩy nút đóng ra ngoài. |
| PL-03 | P2 | F | `playlist_view.rs:41+` | Ô tìm kiếm lọc playlist: cần `role="status"`/`aria-live="polite"` báo “Tìm thấy N bài”/“Không tìm thấy bài nào” (UX #79 trạng thái rỗng khi lọc); kiểm tra trạng thái rỗng hiện có chưa — nếu chưa, thêm lời nhắc. |
| PL-04 | P3 | F | `player.css:854+` | Bộ lọc/nút thể loại, badge `em` (`#ffd2e3` trên nền tối) — giữ tương phản ≥ 4.5:1 khi đổi sang `--ds-rose-soft`; không dùng `--ds-rose` làm chữ. |
| PL-05 | P3 | F | `src/player.rs:43`; `player.css` không nằm trong `index.html` | CSS dialog nhúng runtime: khi lead đưa `player.css` vào `<link data-trunk>` ở đợt sau, cần giữ thứ tự sau `design-system.css` và chạy lại `ds-audit` + test nhạc. |

---

## 15. Góc kỷ niệm (`dialog.winter-panel`) — lead / G

**Đạt:** `<dialog class="winter-panel">` có `aria-label="Góc kỷ niệm của Tiny"`
(`assets/winter.js:75`); nút mở `.winter-launch` `aria-haspopup="dialog"` + `aria-label`
(74); nút đóng/đổi tab/chọn ảnh/checkbox `min-height:44px; min-width:44px` (`winter.css:15,20`),
nút tab `aria-pressed` (`winter.js:243`); `showModal()` (234), focus vào nút đầu khi mở (252),
điều hướng mũi tên (268), Esc/đóng (315), trả focus; quả cầu tuyết là `<button>` có
`aria-label`, thông điệp `aria-live="polite"` (`winter.css:56-59`, `winter.js:88-89`);
`exit-winter-view` có safe-area + `z-index:20` (`winter.css:132`); `[data-lite]` tắt hiệu ứng.
Panel rộng `min(490px, calc(100vw - 20px))`, `max-height: calc(100dvh - 24px)` (`winter.css:23`).

| ID | Mức | Owner | Bằng chứng | Mô tả & việc cần làm |
| --- | --- | --- | --- | --- |
| **WP-01** | **P2** | Lead / G | `winter.css` (không có `@media (prefers-reduced-motion: reduce)`, `prefers-contrast`, `forced-colors`; chỉ `data-motion` ở 140) | Thêm 3 khối media theo G-06; đặc biệt `prefers-reduced-motion` để `.snow-globe.swirling span{animation:flurry 2.6s}` (56) và hiệu ứng mở panel tắt khi OS yêu cầu. |
| WP-02 | P2 | Lead | `winter.css:26-40, 48, 59, 138` | Chữ nhỏ: header small .62rem, nav button .72rem → **.66rem ở ≤380px** (138), file-selector .74rem, `winter-check` .7rem ở ≤560 (137), caption ảnh/ghi chú ~.77rem. Nâng sàn 12px cho nút tab và nhãn; không hạ cỡ trong media query. |
| WP-03 | P2 | Lead | `winter.css:36` | Ô nhập text một dòng (`input:not([type=checkbox])`) chưa có `min-height:44px` (chỉ textarea có, 37) — thêm `min-height:44px`; file-selector button cũng cần vùng chạm ≥ 44px (hiện padding 8px, chữ .74rem). |
| WP-04 | P2 | Lead | `winter.css:23`; `winter.js:75` | Panel gần toàn màn trên điện thoại nhỏ nhưng chưa cộng `env(safe-area-inset-*)` cho padding trên/dưới; thêm `padding-top: max(…, env(safe-area-inset-top))`, `padding-bottom: max(…, env(safe-area-inset-bottom))`. |
| WP-05 | P3 | Lead / G | `winter.js:74`; `winter.css:137-139` | Ở ≤950px nút mở chỉ còn icon (`span+span{display:none}`) — vẫn còn `aria-label` đầy đủ (tốt), nhưng kiểm tra vùng chạm vẫn 44px. Chế độ “ngắm cây” (`winter-view`) ẩn `.decor-workspace` bằng `visibility:hidden` (tốt cho Tab) — xác nhận CDP. |
| WP-06 | P3 | G | `winter.css:50-55` | Ảnh kỷ niệm trong `figure` nền giấy `#fff6e3`, chữ `#562e25` (tương phản cao); nút xoá/chỉnh ảnh trong `.winter-album` đã 44px. Giữ `alt`/tiêu đề ảnh do người dùng nhập, escape đúng (Rust/JS dùng textContent). |

---

## 16. PWA, màn khởi động (boot), theme-color — lead

**Đạt:** `.skip-link` 44px, `z-index:400` allowlist, có safe-area, hiện khi focus
(`a11y.css:8-43`); `.pwa-dock` `z-index:95`, safe-area, nút 44px, focus-visible 3px vàng
(`a11y.css:44-121`); `.boot` có `role="status" aria-live="polite"`, màu `#f8f0df`/`#e3bd7c`
trên `#102b2c` đạt 13.2:1/8.4:1, nút thử lại có `min-height:44px` (kiểm trong CSS inline),
`noscript` có thông điệp tiếng Việt; `sw.js` không bị đợt này chạm.

| ID | Mức | Owner | Bằng chứng | Mô tả & việc cần làm |
| --- | --- | --- | --- | --- |
| **PB-01** | **P2** | Lead | `index.html:95-96` (inline boot) | `.boot` dùng `font:16px/1.8 system-ui` (không phải Be Vietnam Pro), hex cứng, `z-index:200/201`, `padding:28px` không có safe-area. Giữ inline (critical) nhưng đổi sang `padding: max(28px, env(safe-area-inset-top)) …`; `font-family:"Be Vietnam Pro",system-ui,sans-serif`; dùng `var(--ds-bg, #102b2c)` khi stylesheet đã nạp; thêm `@media (prefers-contrast: more)` trong khối inline. |
| PB-02 | P2 | Lead | `index.html` khối boot (retry) | Khi boot lỗi và hiện `#boot-recovery`/`#boot-retry` (`index.html:110-112`), không thấy đoạn mã chuyển focus vào nút thử lại/thông báo lỗi — người dùng bàn phím/trình đọc màn hình có thể không biết đã có nút. Gọi `.focus()` trên `#boot-retry` sau khi bỏ `hidden` (và đảm bảo `role="alert"` cho thông điệp lỗi). |
| PB-03 | P2 | Lead | `index.html` inline CSS | Inline boot không có `:focus-visible` riêng — trước khi CSS ngoài nạp, nút thử lại dựa vào ring mặc định của trình duyệt (vẫn thấy, nhưng không khớp hệ thống). Thêm ring vàng 3px cho `#boot-retry:focus-visible` ngay inline. |
| PB-04 | P3 | Lead | `index.html:9`; `styles.css` `--night:#102b2c` | `theme-color` là `#142e2b` lệch nhẹ so với nền app `#102b2c` → thanh trình duyệt mobile có dải màu khác khi cuộn. Thống nhất `#102b2c` hoặc `--ds-bg` (theme-color không đọc biến CSS; đặt hex khớp). |
| PB-05 | P3 | Lead | `a11y.css:74-75, 118-120` | `.pwa-update > span` .74rem → .68rem ở ≤360px (10.9px) — tăng lên 12px; nút PWA vẫn 44px. PWA dock đè lên nội dung trang (fixed, pointer-events) — chấp nhận vì có nút đóng 44px và `[hidden]`. |

---

## 17. Đáp ứng, zoom 200%, landscape ngắn & safe area — lead / QA

**Đã có bằng chứng tự động (đọc `tests/responsive.mjs`, không chạy lại trong đợt A):**
bộ khung kiểm `320×568`, `390×844`, `768×1024`, `1440×900`, `844×390` (và `ui.mjs` có
`2560×1440`); kiểm tràn ngang, vùng chạm nút chính ≥ 44px, footer nằm trong màn hình ở
390/320, wall ấm hiển thị; test `ui.mjs` kiểm cây DOM gọn và luồng bàn phím. `onboarding`
dùng `dvh`/`svh` phần lớn; các dialog đều có `max-height` theo `dvh` (trừ 4 chỗ `100vh`
trong `room-decor.css`).

**Hạ tầng headless (mô tả mã, không phải kết quả chạy):** ảnh chụp CDP dùng
`Page.captureScreenshot` với `optimizeForSpeed: true`, tạm dừng `#audio` khi chụp rồi phát lại
nếu trước đó đang phát; lỗi quá hạn CDP ghi rõ method (với `Runtime.evaluate`, kèm 140 ký tự
đầu của biểu thức); Chrome kiểm thử chạy `--mute-audio` (âm thanh phim/nhạc không phát ra khi
kiểm) và chỉ một Chrome tại một thời điểm nhờ khóa `artifacts/.chrome-launch.lock`
(`NOEL_TEST_WORKERS=1`); Cargo chạy một job (`CARGO_BUILD_JOBS=1`, `./run.ps1` tự đặt). `tests/gift-hold.mjs` bỏ qua phim qua
`#khe-uoc-skip` (không còn dùng selector story cũ).

| ID | Mức | Owner | Bằng chứng | Mô tả & việc cần làm |
| --- | --- | --- | --- | --- |
| **V-01** | **P2** | Lead / QA | `tests/responsive.mjs:179` | Test chấp nhận `#back-button` cao ≥ **32px** (`width >= 44 && height >= 32`) — mâu thuẫn charter 44×44 (và với G-05: `room.css:976` đang 40px, `styles.css:237/257` 32px ở khung ngắn). Sau khi sửa R-01, siết test thành `height >= 44`; đồng thời thêm kiểm tra 44px cho nút trong `decor.css`/`room.css` ở `844×390`. |
| V-02 | P2 | Lead | `room-decor.css:1066, 1068, 1158, 1160`; `journey.css:17` | `calc(100vh - …)` trong khối chiều cao thấp của decor phòng → đổi `100dvh` (UX #20). `journey.css:17` chỉ dùng `100vh` cho `transform-origin` hiệu ứng mở thiệp — không gây tràn nhưng nên đổi `100dvh`/`100svh` cho nhất quán. |
| V-03 | P2 | Lead / QA | Các dialog toàn màn: `decor.css:48-50`, `snowman.css:1407`, `share.css:730`, `winter.css:23`, `player.css:1259+` | **Zoom 200% / reflow (WCAG 1.4.10):** chưa có test nào mô phỏng zoom 200% (tương đương viewport 640×360 CSS px ở cửa sổ 1280×720). Rủi ro cao nhất: studio 6 bước (nhiều cột + chữ 6–10px), card người tuyết (2 cột thông tin, nút hàng cuối), bảng cài đặt 2 cột, decor phòng 3 cột. **Việc cần làm:** thêm vào `tests/responsive.mjs` (hoặc test riêng) phép đo ở `deviceScaleFactor`/zoom 200%: không tràn ngang, không cắt chữ, nút chính vẫn ≥ 44px CSS, cuộn dọc trong dialog tới được nút cuối; kiểm bằng CDP thật trước phát hành. |
| V-04 | P2 | Tất cả | G-02; ma trận media §2.2 | **Safe area:** bổ sung `env(safe-area-inset-*)`/`--ds-safe-*` cho khung toàn màn (phim C, decor studio `decor.css:47-50`, card người tuyết `snowman.css:1407`, bottom sheet nhạc `player.css:1259+`, overlay fullscreen ném tuyết H, header/footer sân `outdoor.css`, phòng `room.css`, `.boot`). Ưu tiên khung có nút đóng ở góc trên/phải và thanh hành động dưới. |
| V-05 | P2 | Lead / QA | `decor.css:48-50`; `room.css:976, 1052`; `styles.css:238, 258, 406, 412` | **Landscape ngắn (844×390, 667×375):** đây là điểm yếu nhất — nhiều nút co còn 30–39px (D-02, R-01) đúng lúc người dùng cầm ngang. Nguyên tắc: ẩn bớt nội dung phụ (mô tả, eyebrow) thay vì thu nhỏ chữ/nút; giữ 44px; chiều cao dialog dùng `dvh` + cuộn nội bộ. |
| V-06 | P3 | Lead | `room-decor.css:33` (`min(96vw,1420px)` × `min(94dvh,960px)`) | Ở 1920/2560 dialog decor phòng rộng tối đa 1420px — ổn; kiểm tra grid 3 cột không kéo giãn icon quá lớn; không có tràn ngang. Header phòng ở ≤380px còn `1rem`/`.63rem` chữ (`winter.css:139`) — nhỏ nhưng hiếm; nâng khi chạm. |
| V-07 | P3 | QA | `tests/ui.mjs`, `tests/responsive.mjs`, `tests/site-audit.mjs` | Bộ test hiện có đã kiểm focus-visible cho vài thành phần, `prefers-contrast` rule, 44px nút chính; nên bổ sung assert cho: focus ring không bị cắt trong dialog cuộn, `aria-live` không bắn liên tục, 44px ở `decor.css`/`room.css` khung ngắn, OS reduced-motion (sau P1-01). |

---

## 18. Hiệu năng & chuyển động trên máy yếu — tất cả

**Bối cảnh thiết bị (theo `README.md`/charter):** máy 2 nhân, GPU Intel UHD 610, 8GB RAM,
Chrome thật đang mở. Ngân sách chuyển động của hệ thống: `--ds-dur-*` 100–800ms, ambient
17s, stagger 30–80ms; chỉ animate `transform`/`opacity`/`filter` nhẹ; tôn trọng
`data-page-hidden` và `[data-lite]`.

**Quan sát tĩnh:**

- **`backdrop-filter`:** 29 lần trong CSS/JS thành phần (chưa kể 5 utility trong
  `design-system.css`): `snowman.css` 8, `outdoor.css` 7, `decor.css` 3, `room-decor.css` 3,
  `a11y.css` 2, `room.css` 2, `winter.css` 2, `player.css` 1, CSS nhúng `snowball.js` 1.
  Nhiều lớp blur chồng nhau (dialog + backdrop + header + card) trên GPU yếu dễ tụt FPS.
  `design-system.css` có `.ds-glass` kèm fallback `@supports not (backdrop-filter: blur(1px))`
  và tắt blur dưới `data-lite` — các tệp cũ chưa có fallback tương đương.
- **Vòng lặp/canvas:** aurora, tuyết, sparkle, cây WebGL (`tree.rs`), ném tuyết, snow-globe,
  decor celebration (32 hạt) — `data-page-hidden` đã dừng một phần (`motion.css:171-174`,
  `journey.css:19`); `[data-lite]` phủ `motion.css`, `outdoor.css`, `room.css`, `story.css`,
  `styles.css`, `winter.css` nhưng chưa phủ `decor.css` (backdrop blur 14px), `room-decor.css`,
  `snowman.css`, `player.css`, `snowball.js`.
- **Không có bằng chứng nhấp nháy > 3 lần/giây** trong mã đọc được (icon/star twinkle dùng
  opacity chậm 2–5s); phim C và hiệu ứng mới (lấp lánh card, sự kiện ném tuyết) phải tự kiểm.

| ID | Mức | Owner | Bằng chứng | Mô tả & việc cần làm |
| --- | --- | --- | --- | --- |
| **PF-01** | **P2** | C, D, E, H | 29 lần `backdrop-filter`; các tệp chưa có `[data-lite]` | Khi chạm tệp: giảm blur (≤ 8px) hoặc bỏ hẳn backdrop blur dưới `[data-lite]`/`prefers-reduced-transparency`; tránh chồng 2 lớp blur; dùng nền đặc fallback (`@supports not`). Phim C: canvas hạt ≤ 60 hạt, chỉ `transform/opacity`, dừng khi `hidden`/xong phim (F-07). |
| PF-02 | P2 | Lead / QA | `tests/site-audit.mjs`, `tests/ui.mjs` | Chưa có test FPS/frame budget tự động. Thêm phép đo nhẹ (rAF đếm frame trong 2s khi mở phòng/sân/phim, ngưỡng tham khảo ≥ 30fps trên máy yếu; không chặn CI nếu môi trường headless) và kiểm `matchMedia('(prefers-reduced-motion: reduce)')` sau P1-01. |
| PF-03 | P3 | Lead | `decor.css:2` (`blur(14px)`), `room-decor.css:69` (`blur(10px)`), `snowman.css` 8 chỗ, `outdoor.css` 7 chỗ | Ưu tiên xử lý blur ở dialog toàn màn vì phủ toàn viewport; các blur nhỏ trên chip/nút có thể giữ. |
| PF-04 | P3 | Tất cả | `motion.css:171-174`; `journey.css:19`; 6 tệp có `[data-lite]` | Rà soát khi thêm hiệu ứng mới: mọi animation lặp phải dừng khi `document.hidden`, `data-page-hidden`, `[data-lite]` hoặc reduced motion (cả OS lẫn công tắc). |

---

## 19. Danh sách sửa ưu tiên

### 19.1. P0 — không phát hiện

Không có lỗi P0 nào được chứng minh bằng đọc tĩnh (không có mất dữ liệu chắc chắn, không có
bề mặt chính không dùng được). Các luồng dễ thành P0 nếu sửa sai cần CDP kiểm trước phát hành:
giữ hộp quà → mở phòng, 6 hộp quà → đoạn kết, lưu ảnh/thiệp (xia), hoạt động offline sau cập
nhật SW. Đợt A **không chạy** các luồng này.

### 19.2. P1 — chặn phát hành (nên xong trước khi giao bản cuối)

| Ưu tiên | Vấn đề | ID nguồn | Owner chính | Việc đầu tiên & tiêu chí xong |
| --- | --- | --- | --- | --- |
| **P1-01** | OS “giảm chuyển động” bị bỏ qua | G-01, SB-03, R-05, WP-01, D-04, P-05 | **Lead** + F, H, C | Sửa `index.html:7` ưu tiên `matchMedia('(prefers-reduced-motion: reduce)')` khi chưa có lựa chọn lưu; `prefersReduced()` trong `snowball.js` trả `true` khi `data-motion="reduce"` hoặc OS reduce lúc `data-motion` không phải `full` (`full` thắng OS); thêm `@media (prefers-reduced-motion: reduce)` cho `styles.css`, `story.css`, `journey.css`, `room.css`, `decor.css`, `winter.css`, `player.css` (đang thiếu), `snowball.js` (CSS). Xong khi bật OS reduce (chưa từng bấm công tắc) mọi animation dừng, kể cả phim mới. *(Rá cuối 25/12: `assets/snowball.js` đã sửa trong mã — SB-03; `index.html` và các tệp CSS còn lại của P1-01 vẫn mở.)* |
| **P1-02** | Chữ < 12px diện rộng (377 khai báo; nhỏ nhất 6.4px) | G-03, D-01, SM-01, R-02, R-03, O-01, P-02, P-04, ST-02, WF-02, SB-02, RD-02, WP-02, GH-02, GH-04, I-02, PB-05 | **Lead/E** (decor), D, F, Lead, H | Bắt đầu `decor.css` (147 khai báo) → `styles.css` → `snowman.css` → `player.css` → `room.css` → `room-decor.css` → `outdoor.css` → `share.css` → `winter.css` → `snowball.js`. Sàn 12px cho nhãn/metadata, 16px cho thân bài & input mobile; không hạ cỡ trong media query. Tiêu chí: quét lại không còn khai báo chữ hiệu dụng < 12px (trừ ghi chú hợp lệ có lý do). |
| **P1-03** | Vùng chạm < 44×44px (nút chính 30–39px ở landscape/compact; test cho phép 32px) | G-05, D-02, R-01, V-01, V-05 | **Lead/E** + QA | Sửa `decor.css:17,30,32,34,39,48-50` (giữ 44px mọi media, vùng chạm trong suốt nếu icon nhỏ); `room.css:976,1052`, `styles.css:238,258,406,412`; xóa `.music-seek` cũ; siết `tests/responsive.mjs:179` thành `height >= 44`; thêm assert 44px cho `decor.css`. Tiêu chí: `ds-audit` còn 0 cảnh báo TOUCH_UNDER_44 (không tính ngoại lệ đã tài liệu hoá). |
| **P1-04** | Thiếu safe-area cho khung toàn màn | G-02, V-04, SM-03, SB-01, P-05, WP-04, O-03, PB-01 | **Lead**, C, D, H | Dùng `--ds-safe-*`/`env(safe-area-inset-*)` cho phim C, decor studio, card người tuyết, bottom sheet nhạc, overlay ném tuyết, header/footer sân/phòng, `.boot`. Tiêu chí: CDP giả lập tai thỏ (hoặc kiểm computed padding) không còn nút đóng/thanh hành động sát mép. |
| **P1-05** | Hộp quà bị lệch ngang khi nhãn đổi câu | GH-01 | **B** | Đổi grid cột cố định `minmax(0,1fr) minmax(0,1fr)` + `min-height` cho `#hold-label`; tâm hộp quà lệch ≤ 1px ở 5 khung; giữ 1.65s và ngữ nghĩa. |
| **P1-06** | **[D đã xử lý tĩnh — đã qua CDP chung, còn QA chuyên sâu]** Xưởng người tuyết: bỏ khóa + rail thay danh sách wrap | SM-05 | **D** + QA | Mã hiện tại đã có `ALL_UNLOCKED` (`snowman-unlocks.js:1-10`), không còn UI khóa, rail `scroll-snap` + mũi tên 44px + `role="group"` (`snowman.js:288-317`; `snowman.css:445-524`). Việc còn lại: QA chuyên sâu xác nhận mũi tên rail 44px, ring không bị cắt, kéo/Arrow, card reveal ≤ 800ms tắt dưới cả hai reduced-motion; xử lý SM-01…SM-03 (P2) và ghi nhận đủ ≥ 12–16 món mới. |
| **P1-07** | Hợp đồng phim “Khế ước” mới | I-01, F-01…F-06 | **C** | Đạt 6 luật P1 ở §3.1: cỡ chữ clamp theo `dvh`, scrim tương phản trên nền động, nút bỏ qua 44px luôn thấy + Esc/Enter/Space, reduced motion tĩnh cho cả OS, `100dvh` + safe-area, split text có `aria-label` đầy đủ + mảnh `aria-hidden`. Kèm kiểm 320px và 844×390. |
| **P1-08** | Nội dung mới đang làm phải đạt chuẩn ngay khi bàn giao | D-08 (card cây E), P-03 (lời kinetic F), SB-01 + SB-03 (fullscreen ném tuyết H), F-07 (hiệu năng phim C) | **E, F, H, C** | Card cây 1080×1350 + nút 44px + clipboard trung thực + reduced motion; lời kinetic giữ `aria-live="off"`, split text có nhãn đầy đủ, chỉ tô từ đang hát, tĩnh dưới reduced motion, font `--display-sparkle` có license; **ném tuyết H đã bổ sung trong mã** ngữ nghĩa `role="dialog"`/`aria-modal` + `aria-labelledby`, nền `inert`/`aria-hidden`, bẫy Tab, Esc + trả focus, safe-area, `z-index` theo `--ds-z-dialog` (50) và sửa `prefersReduced()` theo hợp đồng `data-motion`/OS (`full` thắng OS; SB-01/SB-03) — **đã qua bộ CDP chung, còn QA chuyên sâu**; phim dừng vòng lặp khi xong/ẩn tab. Lead kiểm trước khi merge. |

### 19.3. P2/P3 — theo chủ sở hữu (sau hoặc song song P1)

| Owner | P2 cần làm (ID) | P3 dọn dần (ID) |
| --- | --- | --- |
| **Lead** | G-02 (nếu chưa gom vào P1-04) · G-04 z-index · G-06 media blocks · G-07/PB-01 `.boot` token + font + safe-area · PB-02 focus lỗi boot · PB-03 ring boot · R-04 footer cắt chữ · R-05 đoạn kết trễ · O-02 trạng thái rỗng lời ước · O-03 safe-area sân · RD-01 `100vh` · RD-02 chữ decor phòng · RD-03 safe-area footer · ST-01 `--sd-gold` · ST-02 chữ cài đặt · ST-03 xác nhận đóng khi bẩn · WF-01 delay đoạn kết · WF-02 chữ giấy · WF-03 seal · WF-04 nút kỷ vật 44px · WF-05 đóng · WP-01 media winter · WP-02 chữ winter · WP-03 input/file 44px · WP-04 safe-area panel · V-01 test 44px · V-02 `100vh` · V-03 test zoom 200% · V-05 landscape ngắn | G-08 player runtime · G-10 hover · R-07 hover · O-04 `role="group"` chips · RD-04 describedby · PB-04 theme-color · PB-05 chữ PWA · V-06/V-07 test bổ sung · WF-06 animation trùng · ST-04/05 trùng CSS |
| **E** | D-03 xác nhận đóng studio khi đã sửa · D-04 media decor + blur · D-05 hiệu ứng ăn mừng · D-06 hint tên cây · D-08 card cây | D-07 z nội bộ decor |
| **D** | SM-01 chữ snowman · SM-02 input 16px · SM-03 safe-area card · SM-05 xác nhận CDP rail/reveal/clipboard | SM-04 z fallback 60 → 50 · SM-06 biến `--snowman-*` + hex rail → `--ds-*` |
| **F** | P-01 lỗi bị line-clamp · P-02 lời trước mờ/nhỏ · P-03 hợp đồng lời kinetic · P-04 nhãn nhỏ · P-05 bottom sheet safe-area + contrast/forced · PL-01 contrast/forced dialog nhạc · PL-02 bottom sheet · PL-03 trạng thái lọc rỗng | P-06 `.music-seek` cũ · P-07 badge/contrast · PL-04 token màu · PL-05 link player.css sau |
| **C** | F-01…F-06 (P1-07) · F-07 hiệu năng · F-08 không autoplay · F-09 z/lớp · F-10 kết thúc/dự phòng | F-11 nhịp chuyển động |
| **G** | R-06 cây/hộp quà 44px + thông tin không chỉ bằng màu · WF-03 · WP-06 ảnh kỷ niệm | Hover/3D nhẹ khi chạm tệp |
| **H** | SB-02 chữ game · SB-04 `prefers-contrast`/`forced-colors` (SB-01 và SB-03 đã qua bộ CDP chung, còn QA chuyên sâu cho overlay phóng to) | SB-05 biến `--snowball-*` → `--ds-*` + nhớ trạng thái phóng to trong phiên + `z-index:8` nội bộ |
| **B** | GH-02 `.hold-hint` ≥ 13px · GH-03 thông báo tiến trình giữ cho SR · GH-05 ring không bị cắt | GH-04 `.intro-eyebrow` 12px |
| **QA** | Bổ sung test: OS reduced-motion, 44px decor/room khung ngắn, zoom 200%, focus không bị che trong dialog cuộn, trạng thái rỗng; đã chạy bộ CDP chung (PASS), còn QA chuyên sâu cho rail người tuyết (`SM-05`) và overlay ném tuyết (focus trap/Esc/safe-area, `SB-01`) | PF-02 đo FPS nhẹ |

### 19.4. Thứ tự thực hiện đề xuất (3 đợt)

1. **Đợt sửa nóng (trước khi chốt bản):** P1-01 (lead, 1 tệp + JS nhỏ; riêng `assets/snowball.js` đã sửa SB-03 trong mã), P1-02/P1-03 (decor + room/styles + test), P1-04, P1-05, P1-07, P1-08 (H đã bổ sung SB-01/SB-03 trong mã — đã qua bộ CDP chung, còn QA chuyên sâu). P1-06 D đã xử lý tĩnh — đã qua CDP chung, còn QA chuyên sâu. Mỗi đợt sửa chạy `node tools/ds-audit.mjs` + test liên quan **lần lượt**.
2. **Đợt ổn định (P2):** chữ nhỏ còn lại, xác nhận đóng khi bẩn (studio, cài đặt), đoạn kết trễ, trạng thái rỗng lời ước, input/card/sheet 44px + safe-area, media blocks cho `decor.css`/`player.css`/`winter.css`/`snowball.js`, bottom sheet nhạc, lỗi bị clamp, lời trước mờ.
3. **Đợt dọn nợ (P3):** chuyển token theo *Token adoption map*, gom biến trùng, z-index về thang, hover guard, `.boot`/theme-color, xóa luật cũ, bổ sung test.

---

## Checklist cho GUI mới

> Dùng cho **mọi** bề mặt/component mới hoặc sửa lớn (phim, card, overlay, dialog, rail, game,
> màn hình mới). Đánh dấu từng ô hoặc ghi rõ lý do miễn trừ ngay trong PR/commit; đối chiếu
> [`docs/DESIGN-SYSTEM.md`](DESIGN-SYSTEM.md) và chạy `node tools/ds-audit.mjs` trước khi báo
> hoàn thành. Bản rút gọn nằm trong `docs/DESIGN-SYSTEM.md` §12; bản đầy đủ dưới đây.

### A. Token & màu sắc

- [ ] Không thêm bảng màu mới: mọi màu lấy từ `--ds-*` (`design-system.css`), có fallback hex khi cần chống FOUC (`var(--ds-gold, #e3bd7c)`).
- [ ] Không định nghĩa lại token cũ (`--gold`, `--ink`, `--night`, `--pine`, `--berry`, `--cream`, `--muted`, `--paper-ink`, `--radius`, `--space`, `--font`, `--script`); chỉ đọc hoặc ánh xạ sang `--ds-*`.
- [ ] Mọi cặp chữ/nền dùng trong component đạt **≥ 4.5:1** (chữ thường), **≥ 3:1** (chữ lớn ≥ 24px hoặc ≥ 18.66px đậm, icon/biên tập). Đã kiểm ở cả chế độ thường và `prefers-contrast: more`; cặp mới thêm vào `REQUIRED_PAIRS` của `tools/ds-audit.mjs`.
- [ ] Không dùng `--ds-rose` (#EC4899, 4.24:1) hay `--ds-red` (#DC2626, 3.10:1) làm **chữ thường** trên nền tối: dùng `--ds-rose-soft`, `--ds-danger-text`; `--ds-red` chỉ làm nền/icon và chữ trắng trên nền đỏ.
- [ ] Không dùng chữ vàng nhạt (`--ds-gold`, `--ds-gold-strong`) trên giấy sáng: dùng `--ds-text-gold-on-paper` (`#8A6420`, 4.72:1 trên `--ds-paper`).
- [ ] `--ds-gold-deep` chỉ dùng cho đồ hoạ/đường kẻ/chữ lớn, không làm chữ thường trên `--ds-surface-1` (3.83:1).
- [ ] Không truyền tin chỉ bằng màu: luôn kèm chữ, icon có `aria-hidden`, hoặc hình dạng/hoạ tiết (UX #37).
- [ ] Gradient có điểm dừng đủ tương phản với chữ đặt trên đó; với nền động (aurora/canvas) có **lớp scrim tĩnh** phía sau chữ và đo tại điểm sáng nhất.
- [ ] `color-scheme` đúng: vùng tối `dark`, giấy `light`; `theme-color` khớp nền app (`#102b2c`).

### B. Chữ & nội dung

- [ ] Sàn chữ **12px** (`--ds-text-2xs`) cho nhãn/metadata; thân bài ≥ 16px (`--ds-text-md`); input/textarea/select mobile **≥ 16px** để tránh iOS zoom; không hạ cỡ chữ trong media query để “nhét” nội dung — ẩn bớt nội dung phụ thay vì thu nhỏ chữ.
- [ ] Dùng thang `--ds-text-2xs … 5xl`, `--ds-leading-*`, `--ds-tracking-*`; tiêu đề `text-wrap: balance`, đoạn `text-wrap: pretty`/`max-width: var(--ds-measure)` (65ch).
- [ ] Không cắt chữ quan trọng bằng `overflow:hidden`, `line-clamp`, `text-overflow:ellipsis` hoặc `white-space:nowrap` (đặc biệt thông báo lỗi, lời nhạc, nhãn nút, tên món đồ). Nếu bắt buộc cắt trang trí, có `title`/nội dung đầy đủ trong DOM.
- [ ] Tiếng Việt có dấu hiển thị đủ, không rơi dấu, không tràn ngang ở 320px; `overflow-wrap:anywhere` cho chuỗi dài do người dùng nhập.
- [ ] Font mới khai báo trong `assets/fonts/fonts.css` (ví dụ `--display-sparkle`), có giấy phép (OFL) và file font local/offline; không gọi CDN ngoài.
- [ ] Nội dung mới giữ văn phong tiếng Việt ấm, ngắn, rõ; trạng thái rỗng/đang tải/lỗi đều có câu chữ cụ thể (UX #79, #10, #138).

### C. Vùng chạm, focus & bàn phím

- [ ] Mọi control bấm/kéo/chạm được (kể cả icon nhỏ, nút đóng, slider, chip, thẻ trong rail) có vùng chạm **≥ 44×44px** (`--ds-touch-min`) ở **mọi** breakpoint, kể cả landscape ngắn 844×390; khoảng cách giữa các mục ≥ 8px (`--ds-touch-gap`). Nếu icon nhỏ hơn, mở rộng vùng chạm trong suốt bằng padding/`::after`.
- [ ] Không dùng `outline:none` thiếu `:focus-visible`; container nhận focus (`tabindex`) phải có ring thấy được hoặc bỏ `tabindex`.
- [ ] Ring đạt tương phản ≥ 3:1 với cả nền kế bên; trên giấy dùng màu berry đậm (`#85494a` / `--ds-red-deep`), trên tối dùng `--ds-focus-color`; ring không bị `overflow:hidden` của cha cắt (thêm padding hoặc `outline-offset` âm hợp lý).
- [ ] Thứ tự Tab logic, không bẫy focus ngoài ý muốn; mọi hành động làm được bằng chuột/cảm ứng đều làm được bằng bàn phím (WCAG 2.2 — kéo thả phải có nút/Arrow thay thế).
- [ ] Focus không bị thanh dính/header/overlay che khi cuộn tới (UX #100).
- [ ] Dialog dùng `<dialog>` + `showModal()` hoặc `role="dialog" aria-modal="true"`; có `aria-labelledby` (và `aria-describedby` nếu cần); Esc đóng; focus vào control đầu/tiêu đề; **trả focus về nút mở**; nền `inert`/không Tab ra ngoài.
- [ ] Overlay toàn màn (phim, game, card) có nút đóng/bỏ qua **luôn hiển thị** ≥ 44px, hỗ trợ Esc (và Enter/Space nếu là nút), khóa cuộn nền có bù thanh cuộn, mở khóa khi đóng.
- [ ] Đóng dialog/studio khi đã sửa dữ liệu: có xác nhận hoặc lưu nháp (UX #135, #141).

### D. Trợ năng & ngữ nghĩa

- [ ] Cấu trúc heading đúng (một `<h1>` mỗi màn hình/flow, không nhảy cấp); landmark `section` có `aria-labelledby`.
- [ ] Control thật: `<button type="button">`, `<a href>`, `<input>` + `<label>`; không gắn `onclick` lên `<div>`/`<span>` không có role/bàn phím.
- [ ] `aria-label` chỉ đặt trên phần tử có role được phép (không đặt trên `<div>` trơ — thêm `role="group"` hoặc dùng `<ul>`); icon trang trí `aria-hidden="true"`.
- [ ] Ảnh nội dung có `alt` tiếng Việt; ảnh trang trí `alt=""`; canvas trang trí `aria-hidden`; canvas tương tác có `role`, `tabindex`, `aria-label` hướng dẫn phím và điều khiển phím thật.
- [ ] Trạng thái động (lưu, sao chép, tìm kiếm, sự kiện game, tiến trình) thông báo qua `role="status"`/`aria-live="polite"` **tiết chế** (không bắn mỗi khung hình); lỗi dùng `role="alert"`; nội dung lỗi không tự ẩn.
- [ ] Split text/kinetic: mỗi câu có `aria-label` đầy đủ hoặc `.sr-only` nguyên câu; mọi mảnh chữ trang trí `aria-hidden="true"`; vùng lời nhạc `aria-live="off"`; không đổi `aria-label` liên tục.
- [ ] Form: nhãn hiển thị hoặc `.sr-only` gắn `for`; gợi ý `aria-describedby`; lỗi `aria-invalid` + thông báo cạnh trường; `autocomplete` phù hợp; không chặn dán.
- [ ] Bàn phím đầy đủ cho rail/slider/cây: Arrow, Home/End, Enter/Space; trạng thái `aria-pressed`/`aria-current`/`aria-selected` đúng; `aria-pressed` không mâu thuẫn nhãn (nút hành động “Giảm chuyển động” không nên dùng `aria-pressed` gây nghĩa ngược).
- [ ] Kiểm accessibility tree bằng CDP cho bề mặt mới (tên, role, trạng thái, thứ tự focus).

### E. Chuyển động & hiệu năng

- [ ] Tôn trọng **cả hai** tín hiệu: `@media (prefers-reduced-motion: reduce)` (OS) **và** `html[data-motion="reduce"]` (công tắc trong app). Dưới reduced motion: không parallax/shake/typewriter/burst/lật thẻ/aurora chạy; nội dung tĩnh đầy đủ vẫn đọc và dùng được ngay (không bắt chờ hiệu ứng).
- [ ] Chỉ animate `transform`, `opacity` (và `filter` nhẹ); tránh animate `width/height/top/left/box-shadow` trên màn lớn; không blur toàn màn mỗi khung hình.
- [ ] Thời lượng theo `--ds-dur-*` (thường 150–300ms; vào ≤ 700ms; ambient dài); easing `--ds-ease-out`/`--ds-ease-soft`; stagger 30–80ms; không nhấp nháy > 3 lần/giây (WCAG 2.3.1).
- [ ] Mọi vòng lặp/`requestAnimationFrame`/timer dừng khi `document.hidden`, `data-page-hidden`, `[data-lite]`, hoặc khi bề mặt đóng/hủy; gỡ listener, `cancelAnimationFrame`, `ResizeObserver.disconnect()` khi unmount/đóng.
- [ ] Hạn chế `backdrop-filter`: tối đa 1 lớp blur chính, ≤ 8–10px trên dialog toàn màn, có fallback nền đặc `@supports not (backdrop-filter: …)` và tắt dưới `[data-lite]`/máy yếu.
- [ ] Canvas: giới hạn hạt/đối tượng (≤ ~60 hạt nền), DPR tối đa 2, resize theo `ResizeObserver`, dừng khi ẩn; game giữ ổn định trên GPU Intel UHD 610.
- [ ] Không tự phát âm thanh/video khi chưa có cử chỉ người dùng; tôn trọng luồng nhạc bắt đầu từ giữ hộp quà.
- [ ] Ảnh/media có `width`/`height` hoặc `aspect-ratio` chống nhảy layout (UX #19).

### F. Bố cục, viewport & thiết bị

- [ ] Dùng `100dvh`/`100svh` (không `100vh`) cho khung toàn màn, dialog, overlay; `min-height: 100dvh` thay vì `height` cố định khi nội dung có thể dài.
- [ ] Cộng `--ds-safe-top/right/bottom/left` (`env(safe-area-inset-*)`) cho padding khung toàn màn, nút đóng góc trên/phải, thanh hành động dưới, thanh tiến trình.
- [ ] Kiểm 320×568, 390×844, 768×1024, 844×390, 1440×900, 1920×1080/2560×1440: không tràn ngang, không cắt dấu tiếng Việt, không mất nút chính, nội dung cuộn được trong dialog.
- [ ] Kiểm **zoom 200%** (viewport CSS ~640×360 hoặc `deviceScaleFactor` tương đương): không tràn ngang, chữ không bị cắt, nút chính vẫn ≥ 44px CSS, cuộn dọc tới được nút cuối; nếu bố cục nhiều cột, có breakpoint chuyển 1 cột.
- [ ] Landscape ngắn (≤ 500px cao): ẩn bớt nội dung phụ, không thu nhỏ chữ/nút; dialog vẫn đóng được và cuộn tới hành động cuối.
- [ ] Không dùng `position:fixed` che nút quan trọng; nếu có thanh dính, chừa `scroll-padding`/`padding` tương ứng.
- [ ] Vùng chạm và bố cục đúng cả khi bàn phím ảo mở (input focus trong dialog/bottom sheet).

### G. Chế độ hiển thị đặc biệt

- [ ] Có khối `@media (prefers-contrast: more)`: tăng viền/độ đậm nhãn phụ, giữ tương phản ≥ 7:1 cho chữ chính nếu được; không phá bố cục.
- [ ] Có khối `@media (forced-colors: active)`: dùng `Canvas`, `CanvasText`, `Highlight`, `HighlightText`, `ButtonText`, bỏ `box-shadow`/gradient trang trí, giữ viền/outline thấy được; không mất icon mang nghĩa.
- [ ] Có fallback `@supports not (backdrop-filter: blur(1px))` cho bề mặt kính.
- [ ] `hover` effects bọc `@media (hover: hover) and (pointer: fine)` để không dính hover trên cảm ứng.
- [ ] `prefers-reduced-transparency` (nếu dùng kính) và `prefers-color-scheme` không làm vỡ giao diện (app mặc định tối; giấy giữ `color-scheme: light`).

### H. Hoàn tất & kiểm chứng

- [ ] `node tools/ds-audit.mjs` **PASS** (0 fail); nếu thêm tệp CSS mới ở gốc, tệp tự được quét; thêm vào `TOKEN_REQUIRED` khi đã chuyển token.
- [ ] `node tools/ds-audit.mjs --verbose` xem lại các cặp tương phản mới; `--strict-html` PASS nếu có sửa `index.html` (link `design-system.css` phải đứng trước `styles.css`).
- [ ] Build: `trunk build --release --public-url ./` (do lead/QA chạy — nhóm A không chạy trong đợt này).
- [ ] Chạy **lần lượt** các test trình duyệt liên quan (một Cargo job, một Chrome tại một thời điểm theo `AGENTS.md`): `ui.mjs`, `responsive.mjs`, `site-audit.mjs`, test riêng của bề mặt (ví dụ `gift-hold.mjs`, test phim/card/snowball), kèm kiểm reduced-motion OS và focus bằng CDP.
- [ ] Không sửa `sw.js`, khóa lưu trữ, định dạng đã lưu hoặc luồng tiếng Việt ngoài phạm vi; không thêm dependency npm; không nhúng CDN.
- [ ] Nếu thêm `<link data-trunk rel="css">` mới: đặt **sau** `design-system.css` (lý tưởng ngay sau nó), tối thiểu trước `styles.css` nếu tệp dùng utility `.ds-*`; không xóa link của tệp khác.
- [ ] Ghi lại quyết định miễn trừ (nếu có) vào PR/commit kèm ID checklist và lý do; cập nhật *Token adoption map* khi tệp đã chuyển đổi.

---

## Token adoption map

**Hiện trạng (đo bởi `node tools/ds-audit.mjs`):** `design-system.css` có 151 token `--ds-*`
(119 bắt buộc, 0 thiếu); **0/11 tệp thành phần** dùng `var(--ds-*)` → 11 cảnh báo
`TOKEN_NOT_ADOPTED` (không phải lỗi). `a11y.css` và `motion.css` là hạ tầng, được miễn cảnh
báo nhưng vẫn nên chuyển dần. Token nằm ở `:root` nên **thứ tự nạp không ảnh hưởng giá trị**
(vẫn nên nạp `design-system.css` trước để utility `.ds-*` và cascade thống nhất). Bản đồ dưới
đây là hợp đồng chuyển đổi cho từng tệp; **không đổi bố cục/hành vi trong cùng bước chuyển
token** trừ khi đó là một mục P1 riêng.

| Tệp | Hiện trạng | Token & thay đổi cụ thể | Owner | Đợt |
| --- | --- | --- | --- | --- |
| `styles.css` | `:root` legacy (1 dòng), hold/gift, nền giấy dialog, focus offset 4px (bị `a11y.css` phủ), `.hold-hint` 9.6px, touch 32–36px, `.music-seek` 32px cũ | Giữ tên cũ làm **alias** (`--night: var(--ds-bg)`, `--gold: var(--ds-gold)`, `--cream: var(--ds-paper)`, `--berry: var(--ds-red-deep)`, `--muted: var(--ds-text-muted)`, `--paper-ink: var(--ds-paper-ink)`, `--ink: var(--ds-ink)`); nền giấy → `--ds-surface-paper`, viền `--ds-border-paper`, chữ `--ds-text-on-paper`/`--ds-text-gold-on-paper`; ring giấy `#85494a` (giữ hoặc `--ds-red-deep`); `.hold-hint` → `--ds-text-xs` + `min-height` 2 dòng; `.room-footer .text-button`/`.track-link` → `--ds-touch-min`; xóa `.music-seek` cũ; z-index nội bộ → `--ds-z-*`; màu gradient/glow → `--ds-gradient-*`/`--ds-shadow-glow-*`; thêm `prefers-reduced-motion` OS | **Lead** (+B cho khối gift/hold) | 1 |
| `a11y.css` | Hạ tầng focus/motion/skip/PWA; z 400, 95; safe-area; `.pwa-update` 10.9–11.8px | `:focus-visible` → `--ds-focus-width/-offset/-color`; `prefers-contrast` → 4px/`#ffe9b8` (giữ); `.skip-link` `z-index: var(--ds-z-skip-link)`; `.pwa-dock` `var(--ds-z-pwa)`; chữ PWA → `--ds-text-sm`/`--ds-text-2xs`; nền/chữ PWA → `--ds-bg-deep`/`--ds-ink`; **giữ** giá trị allowlist trong `ds-audit` nếu còn literal | Lead | 3 (miễn cảnh báo) |
| `motion.css` | Hạ tầng animation/ambient; sparkle z 120 | Thời lượng/easing → `--ds-dur-*`/`--ds-ease-*`; `z-index: var(--ds-z-sparkle)` (giữ allowlist 120); màu lấp lánh → `--ds-aurora-*`/`--ds-gold-strong` | Lead | 3 (miễn cảnh báo) |
| `story.css` | Sẽ được phim C thay thế; 12 khai báo chữ < 10px; không có `prefers-reduced-motion` | Nếu còn dùng làm fallback: nền/chữ → `--ds-bg`/`--ds-ink`/`--ds-text-muted`/`--ds-gold-strong`; đại từ `--ds-font-display`; motion → `--ds-dur-*`/`--ds-ease-*`; thêm media OS reduced-motion. Nếu C thay hoàn toàn, xóa link/khối cũ cùng lead | **C** (hoặc Lead nếu giữ) | 1–2 |
| `journey.css` | Hiệu ứng mở thiệp; `.album-wish small` 8.8px; `100vh` trong transform-origin | `100vh` → `100dvh`; chữ → sàn 12px; nền/đường → `--ds-border-gold`, `--ds-surface-2`; thời lượng → `--ds-dur-*`; thêm `prefers-reduced-motion` OS (hiện chỉ `data-motion`) | Lead | 2 |
| `room.css` | Layout phòng, sao hành trình, footer; chữ 7.5–11.2px; touch 34–40px ở landscape; `.music-seek` 28px!important cũ; z 4–12 | Nền/tường/viền → `--ds-night-*`, `--ds-surface-*`, `--ds-border-*`; vàng → `--ds-gold-strong`; chữ → `--ds-ink`/`--ds-text-muted`/`--ds-text-soft`; sao/footer/replay → `--ds-space-*`, sàn 12px, nút 44px; xóa `.music-seek` cũ cùng F; z → `--ds-z-raised`/`--ds-z-sticky`; radius/shadow → `--ds-radius-*`/`--ds-shadow-card`; hover bọc `@media (hover:hover)` | Lead (+F cho nhạc) | 2 |
| `decor.css` | Studio 6 bước: atelier palette riêng, 147 khai báo chữ < 12px, touch 30–43px, 0 media OS/contrast/forced, z 5–7, blur 14px | Giữ biến theme (`--decor-*`/`[data-theme]`) nhưng ánh xạ màu nền/chữ/viền/vàng sang `--ds-night-*`, `--ds-surface-*`, `--ds-ink`, `--ds-text-muted`, `--ds-gold-strong`, `--ds-border-*`, `--ds-radius-*`, `--ds-shadow-clay`; **chữ**: sàn `--ds-text-2xs`, mô tả lựa chọn `--ds-text-sm`, bỏ hạ cỡ ở media; **touch**: `--ds-touch-min` mọi nơi; thêm 3 khối media (OS reduced, contrast, forced); safe-area; z → `--ds-z-raised/sticky`; blur ≤ 8px + tắt `[data-lite]`; `.snowman-options` hook giữ nguyên/ghi đè bởi D | **Lead / E** | 1 |
| `outdoor.css` | Sân tuyết, săn sao, lời ước: 18 chữ < 12px, 7 blur, z 8, không safe-area, 5 breakpoint | Nền trời/aurora → `--ds-gradient-night`, `--ds-aurora-*`; kính → `--ds-surface-glass` + fallback `@supports not`; vàng → `--ds-gold-strong`; chữ → `--ds-ink`/`--ds-text-muted`/`--ds-text-soft`; chip/eyebrow → sàn 12px; `--ds-space-*`, `--ds-radius-*`; nút sao → `--ds-touch-min`; safe-area header/footer; z → `--ds-z-sticky` (header), `--ds-z-raised`; thời lượng → `--ds-dur-*`; hover guard | Lead | 2 |
| `snowman.css` | Xưởng người tuyết + card (bản D 25/12): đã bỏ khóa, rail + card mới dùng hex cục bộ; `--snowman-*` trùng vai trò; 31 chữ < 12px; input card 12.5px; card thiếu safe-area; fallback z 60 | `--snowman-ink/gold/mint/rose/muted/line/ease` → `--ds-ink`/`--ds-gold-strong`/`--ds-mint`/`--ds-rose-soft`/`--ds-text-muted`/`--ds-border`/`--ds-ease-soft`; thay hex mới của rail/card bằng `--ds-gradient-*`, `--ds-surface-glass`, `--ds-gold-strong`, `--ds-mint`, `--ds-rose-soft`, `--ds-shadow-clay`; chữ → sàn 12px, input card → `--ds-text-md` (16px); nền/scrim → `--ds-bg-deep`; shadow/radius → `--ds-radius-*`; card dialog safe-area; fallback z 60 → `--ds-z-dialog` (50); giữ nguyên 3 khối reduced/contrast/forced (đã tốt) và bổ sung OS reduced cho JS | **D** (+Lead duyệt token) | 1–2 |
| `room-decor.css` | Decor phòng: `--rd-*` gọn, 44px, mint ring, đủ 3 media; 27 chữ < 12px; 4 `100vh`; blur 10px; thiếu safe-area footer | `--rd-gold → --ds-gold-strong`, `--rd-brass → --ds-gold`, `--rd-mint → --ds-mint`, `--rd-ink → --ds-ink`, `--rd-muted → --ds-text-muted`, `--rd-line → --ds-border`, `--rd-ease → --ds-ease-soft`; nền/scrim → `--ds-night-*`/`--ds-bg-deep`; `100vh` → `100dvh`; chữ tên món ≥ 12px (lý tưởng 13px), metadata 12px; `--ds-space-*`/`--ds-radius-*`; safe-area footer; `aria-describedby` hint (JS) | Lead | 2 |
| `player.css` | Nhạc + lời kinetic, chèn runtime (`src/player.rs:43`): chữ 9–11.5px, lời trước opacity .56, lỗi bị clamp, thiếu contrast/forced, bottom sheet chưa safe-area | Kính/nền → `--ds-surface-glass-strong`, `--ds-bg-deep`; vàng → `--ds-gold-strong`; hồng → `--ds-rose-soft` (không dùng `--ds-rose` làm chữ), mint → `--ds-mint`; gradient đĩa thanh → `--ds-gradient-gold`; chữ → `--ds-text-2xs/xs`, nhãn phụ 12px, lời trước ≥ 13px + opacity ≥ .72/màu `--ds-text-soft`; lỗi `.is-error` bỏ clamp; safe-area bottom sheet; thêm contrast/forced; thời lượng/easing → `--ds-dur-*`/`--ds-ease-*`; font lấp lánh dùng `--ds-font-sparkle` (F khai báo `--display-sparkle` trong `assets/fonts/fonts.css`); ring → `--ds-focus-*` | **F** (+Lead khi đưa vào `<link>`) | 1–2 |
| `share.css` | Cài đặt giấy: `--sd-*`, a11y tốt, 21 chữ < 12px, `--sd-gold` 3.04:1 nếu làm chữ, focus berry | `--sd-ink → --ds-text-on-paper`, `--sd-line → --ds-border-paper`, `--sd-paper → --ds-surface-paper-bright`, `--sd-gold` (chữ) → `--ds-text-gold-on-paper` (giữ `#b98a45` chỉ viền trang trí hoặc bỏ), `--sd-berry → --ds-red-deep`; lỗi `#742833` trên `#fbe7e1` → cặp `--ds-text-danger-on-paper`/nền danger nhạt; gợi ý/đếm → `--ds-text-2xs`; gutter → `--ds-gutter`; ring giấy `#85494a`/`--ds-red-deep`; z → `--ds-z-*`; thêm xác nhận đóng khi bẩn | Lead | 2 |
| `winter.css` | Góc kỷ niệm + hiệu ứng đoạn kết: biến `--shine*`; 9 chữ < 12px; không media OS/contrast/forced; đoạn kết trễ .85s | Giữ biến đổi theo mùa (`--shine`) nhưng thay nền/chữ/viền chung bằng `--ds-night-*`/`--ds-ink`/`--ds-border-*`; shared button radius/padding → `--ds-radius-*`, `--ds-space-*`; chữ tab/nhãn → sàn 12px; input + file-selector 44px; safe-area panel; thêm 3 khối media; delay đoạn kết ≤ 150ms; z → `--ds-z-sticky`/`--ds-z-raised` | Lead / G | 2 |
| `assets/snowball.js` (CSS nhúng) | Chuỗi CSS + logic trong JS (bản H 25/12, rá cuối): đã có expand/overlay `100dvh`, sự kiện live, dialog modal + nền `inert` + bẫy focus, safe-area, `z-index` overlay theo `--ds-z-dialog`, `prefersReduced` theo hợp đồng `data-motion`/OS (`full` thắng OS); còn biến `--snowball-*`, 15 chữ < 12px, `z-index:8` cục bộ, thiếu `prefers-contrast`/`forced-colors` | Thay literal trong chuỗi CSS bằng `var(--ds-*, fallback)` (token `:root` có sẵn khi JS chèn): `--snowball-ink → --ds-ink`, `-muted → --ds-text-muted`, `-gold → --ds-gold-strong`, `-pine → --ds-surface-1`, `-deep → --ds-bg-deep`, `-red → --ds-red`, `-ice → --ds-aurora-cyan`; nền/scrim → `--ds-bg-deep`; chữ → sàn 12px, bỏ ellipsis nhãn trạng thái; `prefersReduced()` trả `true` khi `data-motion='reduce'` hoặc OS reduce lúc `data-motion` không phải `'full'` (`'full'` thắng OS) và bọc media bằng `html:not([data-motion="full"])` (đã làm — SB-03); overlay `z-index` → `var(--ds-z-dialog, 50)` và padding dùng `--ds-safe-*` (đã làm — SB-01); còn `z-index:8` của bảng phép → `--ds-z-raised`, thêm `prefers-contrast`/`forced-colors`, hover guard; giữ nguyên 44px/focus/events hiện có | **H** (+Lead duyệt) | 1–2 |
| `index.html` `<style>` boot | Inline critical: hex cứng, `system-ui`, z 200/201 (allowlist), không safe-area, thiếu ring/contrast | `background: var(--ds-bg, #102b2c)`, chữ `var(--ds-ink, #f8f0df)`, mark `var(--ds-gold, #e3bd7c)`, nền nút `var(--ds-pine, #204e40)`; font `"Be Vietnam Pro", system-ui, sans-serif` (hoặc `var(--ds-font-body, …)`); padding cộng `env(safe-area-inset-*)`; thêm `:focus-visible` vàng + `prefers-contrast`; z 200/201 giữ allowlist kèm chú thích lý do (trên PWA 95, dưới skip 400); focus `#boot-retry` khi lỗi | Lead | 2 |
| `khe-uoc.css` *(mới — C)* | Chưa tồn tại | **Bắt buộc dùng `--ds-*` ngay từ đầu**: nền `--ds-bg-deep`/`--ds-gradient-night`, aurora `--ds-aurora-*`, chữ `--ds-ink-strong`/`--ds-gold-strong`/`--ds-rose-soft`, scrim `--ds-bg-deep` alpha, chữ `--ds-text-*` (clamp theo `dvh`), nút `--ds-touch-min`, `--ds-safe-*`, `--ds-z-sticky`, `--ds-dur-*`/`--ds-ease-*`, media OS reduced + contrast + forced. Thêm `<link data-trunk rel="css" href="khe-uoc.css">` sau `design-system.css`; thêm tệp vào `TOKEN_REQUIRED` | **C** (+Lead link) | 1 |
| `tree-card.css`, `tree-fx.css` *(mới — E)* | Chưa tồn tại | Dùng `--ds-paper*`/`--ds-gold-strong`/`--ds-rose-soft`/`--ds-mint` cho card & hiệu ứng; `--ds-shadow-paper`/`--ds-shadow-clay`; `--ds-text-2xs`+ trên card (nội dung chính ≥ 24px trong ảnh 1080×1350); nút `--ds-touch-min`; z ≤ `--ds-z-dialog`; reduced motion + contrast + forced; link sau `design-system.css`; thêm vào `TOKEN_REQUIRED` | **E** (+Lead link) | 1 |
| `assets/fonts/fonts.css` | Chỉ có Be Vietnam Pro + Pattaya; chưa có `--display-sparkle` | F khai báo `--display-sparkle: "<Font>", "Pattaya", cursive` kèm `@font-face` local + giấy phép OFL; `--ds-font-sparkle` trong DS đã trỏ tới biến này nên không cần sửa `design-system.css` | **F** | 1–2 |

### Quy trình chuyển đổi một tệp (an toàn, không hồi quy)

1. **Chọn 1 tệp** theo thứ tự ưu tiên bên dưới; đọc `docs/DESIGN-SYSTEM.md` mục token liên quan.
2. **Thay từng nhóm**: nền → chữ → viền → bóng/bo góc → khoảng cách → chuyển động → focus/z/safe-area. Dùng `var(--ds-*, <giá trị cũ>)` khi cần fallback trong giai đoạn chuyển tiếp; giữ nguyên giá trị cũ ở cuối `var()` để so sánh trực quan.
3. **Không đổi bố cục/hành vi** trong cùng bước; các fix P1 (chữ, touch, safe-area, reduced motion) tách commit hoặc ghi rõ trong mô tả.
4. **Chạy** `node tools/ds-audit.mjs` — phải **PASS**; cảnh báo `TOKEN_NOT_ADOPTED` cho tệp đó biến mất; thêm cặp tương phản mới (nếu có) vào `REQUIRED_PAIRS`.
5. **Khóa hồi quy:** thêm tên tệp vào `TOKEN_REQUIRED` trong `tools/ds-audit.mjs` (hiện `[]`); từ đó tệp thiếu `var(--ds-*)` sẽ thành lỗi.
6. **Kiểm trực quan + test liên quan** (một Chrome, lần lượt) và cập nhật cột “Hiện trạng” của bảng này.

### Thứ tự chuyển đổi đề xuất

- **Đợt 1 (cùng fix P1):** `decor.css` (E/Lead), `styles.css` (Lead; B giữ khối gift), `snowman.css` (D), `player.css` (F), các tệp mới `khe-uoc.css` / `tree-card.css` / `tree-fx.css` (dùng token ngay từ đầu), `fonts.css` (`--display-sparkle`).
- **Đợt 2:** `room.css`, `outdoor.css`, `room-decor.css`, `share.css`, `winter.css`, `assets/snowball.js`, `<style>` boot trong `index.html`, `journey.css`, `story.css` (hoặc xóa khi C thay xong).
- **Đợt 3 (dọn nợ):** `a11y.css`, `motion.css`, gom biến `--snowman-*`/`--rd-*`/`--snowball-*`/`--sd-*` còn sót, xóa alias legacy khi không còn chỗ đọc, cập nhật `TOKEN_EXPECTED`/`TOKEN_REQUIRED` và allowlist z trong `tools/ds-audit.mjs`.

> **Lưu ý cascade:** `design-system.css` cố ý **không** restyle component. Khi một tệp chuyển sang
> token, không thêm luật đè toàn cục vào `design-system.css`; sửa trực tiếp trong tệp sở hữu.
> Nếu cần utility mới dùng chung, đề xuất nhóm A bổ sung lớp `.ds-*` opt-in kèm kiểm tương phản.

---

## 22. Nguồn, giấy phép & giới hạn

- **Nguồn phương pháp:** UI/UX Pro Max (MIT) — các bảng CSV đã trích xuất bằng Node, không
  Python: `products.csv`, `colors.csv`, `styles.csv`, `typography.csv`, `motion.csv`,
  `ux-guidelines.csv`, `app-interface.csv`, `ui-reasoning.csv`. Các hàng đã dùng được liệt kê
  đầy đủ trong [`docs/DESIGN-SYSTEM.md`](DESIGN-SYSTEM.md) §3 (ví dụ Gift & Wishlist
  `colors.csv` #139; Aurora UI `styles.csv` #10/#65; Claymorphism #9/#19; Storytelling #27;
  Kinetic Type #48; 3D in-scene #5; dark night #7; Be Vietnam Pro #21; UX #7/#9/#10/#12/#13/
  #15/#19/#22/#28/#36/#40/#41/#67/#69/#76/#99/#100/#103/#104/#112/#113/#135/#138/#141).
- **Giấy phép:** UI/UX Pro Max theo giấy phép MIT; ghi công đầy đủ trong `docs/DESIGN-SYSTEM.md`
  §14. Font Be Vietnam Pro và Pattaya theo SIL Open Font License (giấy phép đi kèm trong
  `assets/fonts/`); font mới do F thêm phải có giấy phép tương ứng.
- **Phạm vi đã soát:** `index.html`, các tệp `*.css` ở gốc, CSS nhúng trong `assets/snowball.js`,
  markup Rust (`src/**/*.rs`) và JS dựng DOM (`assets/*.js`) cho tất cả bề mặt GUI; chạy
  `node tools/ds-audit.mjs` ngày 24/12 và chạy lại ngày 25/12 sau rá cuối: PASS, 0 lỗi,
  14 cảnh báo (3 nhóm `TOUCH_UNDER_44` + 11 `TOKEN_NOT_ADOPTED`), `--verbose`, `--json`,
  `--strict-html` và các fixture âm trong thư mục tạm (đã xóa).
- **Giới hạn:** đây là **soát tĩnh**. Nhóm A **không** mở Chrome, Trunk, Cargo, npm hay
  Playwright; không đo pixel, không chạy accessibility tree, không kiểm FPS, không xác nhận
  focus thực tế sau khi đóng dialog, không chạy `trunk build --release` hay test trình duyệt.
  Mọi mục ghi “cần CDP xác nhận” là giả thuyết có căn cứ từ mã, cần lead/QA chạy kiểm trước khi
  phát hành: (1) focus không bị che và focus trả về đúng nút mở trong `#decor-dialog`,
  `#settings-dialog`, `#wish-dialog`/`#finale-dialog`, playlist/settings nhạc, `winter-panel`,
  card người tuyết; (2) reflow zoom 200%; (3) OS reduced-motion sau P1-01; (4) 44px thực tế sau
  khi sửa `decor.css`/`room.css`/`styles.css`; (5) tương phản hiệu dụng của lời trước
  (`player.css` opacity) và nền gradient động của phim C; (6) FPS trên GPU yếu.
- **Ngoài phạm vi:** hành vi `sw.js`/offline, hiệu năng Rust/WASM, nội dung âm nhạc/giấy phép
  bài hát, văn phong biên tập ngoài tiếng Việt và các luồng không thuộc GUI. Nhóm A không sửa
  `sw.js`, không sửa CSS/JS/Rust của nhóm khác, không sửa tài liệu `docs/PLAN-2026-12.md`.
- **Thời điểm:** bắt đầu 24/12/2026, cập nhật 25/12/2026. Các nhóm B–H sửa song song trong lúc
  soát: **D** (xưởng người tuyết: bỏ khóa, rail, card) và **H** (ném tuyết: phóng to, sự kiện,
  thông báo) đã bàn giao trong cây làm việc — §7, §11, §19 và *Token adoption map* đã cập nhật
  theo mã hiện tại (kèm việc CDP còn lại). **C** (phim), **E** (card cây + footer), **F** (lời
  kinetic/font) vẫn đang thay thế: các mục ghi **[đang thay thế]** là luật chung để nhóm đó đối
  chiếu. Số dòng trích dẫn đúng theo snapshot đã đọc; các tệp khác (styles, player, snowball,
  snowman…) có thể tiếp tục thay đổi sau thời điểm này — chạy lại `node tools/ds-audit.mjs` và
  đối chiếu lại trước khi phát hành.
- **Rá cuối 25/12 (sau kiểm trình duyệt):** SB-01/SB-03 của `assets/snowball.js`, dọn phim
  “Khế ước” sau khi xong (`docs/KHE-UOC.md`), landscape thấp của player (`room.css`/`player.css`)
  và `overflow: clip` cho `.tree-fx` (`docs/TREE-FX.md`) đã được ghi nhận trong tài liệu này.
  Nhóm A không chạy build/CDP; kết quả build release và bộ CDP chung của lead ghi ở ghi chú đầu
  tài liệu (PASS, riêng `winter-baseline` SKIP vì thiếu `/proc/stat` của Linux).

---

*Soát bởi nhóm A (Design System / UI-UX) · xuất kèm `design-system.css`, `docs/DESIGN-SYSTEM.md`
và `tools/ds-audit.mjs`.*






