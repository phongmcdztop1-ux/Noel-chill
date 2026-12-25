# Phim chữ động “Khế ước” — trang mở đầu mới

Trang mở đầu không còn 10 câu chuyện Tiny. `#intro` mở bằng phim chữ động
**“Khế ước”** (~32,4 giây, 16 dòng lời **nguyên bản** tiếng Việt), sau đó —
hoặc ngay khi người dùng bỏ qua — hiện màn hình giữ hộp quà hiện tại để mở
phòng. Xưởng “Decor my tree” không còn tự bật ở bước 7; nó vẫn mở từ phòng
bằng nút `#decor-open`.

## 1. Bản quyền & cổng cắm bản thu hợp pháp

- Bài hát “Khế ước” (The Flob / CHIN) và bản thu trên mạng là tác phẩm **có
  bản quyền**. Dự án **không tải, không chép lời, không nhúng** bản thu hay lời
  của bài hát đó.
- 16 dòng lời trong `assets/khe-uoc-data.js` là lời **nguyên bản** của dự án,
  cùng chủ đề lời hẹn mùa đông giữa Tiny và người nhận; không trích dẫn lời bài
  hát có bản quyền.
- Nếu người dùng tự có quyền sử dụng hợp pháp một bản thu + lời (ví dụ tự thu,
  hoặc có giấy phép), có thể bật cổng cắm trong `assets/khe-uoc-track.js`:
  ```js
  export const KHE_UOC_TRACK = {
    enabled: true,
    audio: './assets/khe-uoc.mp3',
    lrc: './assets/khe-uoc.lrc',
    title: 'Khế ước',
    credit: '…nguồn/giấy phép…',
  };
  ```
  rồi đặt `assets/khe-uoc.mp3` + `assets/khe-uoc.lrc` hợp pháp vào thư mục
  `assets/`. Khi bật, phim thử phát audio và đồng bộ thời gian/lời theo
  `audio.currentTime`; nếu trình duyệt chặn tự phát hoặc thiếu tệp, phim vẫn
  chạy bằng đồng hồ nội bộ (với lời LRC đã nạp nếu có, nếu không thì lời nguyên
  bản). Mặc định `enabled: false` — không có yêu cầu mạng nào cho tệp này;
  `assets/khe-uoc-track.js` trong mã hiện tại giữ nguyên `enabled: false`.
- Không có tệp MP3/LRC “Khế ước” nào được đóng gói sẵn trong kho lúc phát hành.

## 2. Tệp và tích hợp

| Tệp | Vai trò |
| --- | --- |
| `assets/khe-uoc-data.js` | Dữ liệu phim: tiêu đề, 16 dòng lời + mốc `at`, phụ đề, dải chữ, thời lượng 32,4 s |
| `assets/khe-uoc-track.js` | Cổng cắm bản thu hợp pháp (`KHE_UOC_TRACK`, mặc định tắt) |
| `assets/khe-uoc.js` | Bộ phát phim: canvas tuyết/cực quang, chia ký tự, đồng hồ, bỏ qua, hook test, tự dọn sau khi xong và mount lại khi quay về màn đầu |
| `khe-uoc.css` | Bố cục phim, kinetic typography, responsive 320→1440, reduced-motion, forced-colors |
| `src/intro.rs` | `Intro` hai chặng Phim → Quà; lắng nghe `noel:film-done`; gỡ listener khi unmount |
| `src/intro/hold.rs` | `StoryMoment::{Film, Gift}` + giữ hộp quà 1,65 s như cũ |
| `src/intro/lifecycle.rs`, `backdrop.rs` | Bỏ phụ thuộc story/nav; giữ hiệu ứng nền/snowflake |
| `src/intro/{gift,input,motion}.rs` | Giữ hành vi quà, phím/chuột và nút giảm chuyển động (đã sửa chống lệch hộp quà, xem `tests/gift-hold.mjs`) |
| `story.css` | CSS cũ còn được `index.html` nạp nhưng không còn trang chuyện Tiny (mã chết, chờ dọn) |
| `docs/KHE-UOC.md` | Tài liệu này |
| `tests/intro-motion.mjs`, `tests/journey.mjs`, `tests/story.mjs`, `tests/gift-hold.mjs` | Kiểm thử phim, bỏ qua, focus, responsive, giữ quà và luồng phụ trợ |

**Trạng thái tích hợp (đã xong trong cây làm việc):**

1. `index.html`:
   - `<link data-trunk rel="css" href="khe-uoc.css">` (sau `a11y.css`, trước `tree-card.css`/`tree-fx.css`)
   - `<script type="module" src="./assets/khe-uoc.js"></script>` (script tự dò
     `#khe-uoc-film` do Rust render và mount phim; không cần gọi thủ công).
2. `sw.js`: đã thêm `./assets/khe-uoc.js`, `./assets/khe-uoc-data.js`,
   `./assets/khe-uoc-track.js` vào `CORE_ASSETS` và nâng `VERSION` lên
   `noel-shell-v3-2026-12-25-aurora-4`. Không thêm `khe-uoc.mp3`/`khe-uoc.lrc`
   vì đó là cổng cắm tuỳ chọn.
3. Không còn module `src/intro/story.rs` / `src/intro/nav.rs` (đã xoá).
   `INTRO_STORY`/`TREE_STORY_STEP` không còn được intro dùng. `story.css` vẫn
   còn trong `index.html` như CSS cũ chưa dọn.

## 3. Luồng & hành vi

- **Tự phát:** sau khi WASM render `#intro`, `assets/khe-uoc.js` mount phim,
  chạy rAF + `performance.now()` (hoặc `audio.currentTime` nếu bật cổng cắm).
  Dòng hiện tại đổi theo mốc `at`; mỗi dòng được dựng lại thành các
  `.khe-uoc-word` và `.khe-uoc-char` để chạy mask-reveal/blur-in theo ký tự.
- **Bỏ qua:** nút `#khe-uoc-skip` (≥ 48 px, còn 44 px ở màn ngang thấp
  `orientation: landscape` ≤ 520 px cao; `aria-label="Bỏ qua phần mở đầu"`)
  hoặc phím `Escape` / `Enter` / `Space`. Phím tắt chỉ áp dụng khi focus ở
  thân trang/phim hoặc chính `#khe-uoc-skip`; nếu đang focus trên điều khiển
  khác (skip link, logo, nút chuyển chuyển động…) thì điều khiển đó giữ phím
  của mình. Bỏ qua khi đang gõ IME hoặc giữ Alt/Ctrl/Meta. Bấm bỏ qua phát
  `noel:film-done` với `detail.reason='skip'`.
- **Hết phim:** đồng hồ chạm 32,4 s tự phát `noel:film-done`
  (`detail.reason='complete'`), hủy rAF và gỡ toàn bộ listener.
- **Rust nhận phim xong:** listener `window` `noel:film-done` đặt
  `film_done=true`; `#intro` đổi `data-chapter="gift"`, render nội dung giữ quà
  hiện tại và focus `#open-gift`. Giữ hộp quà vẫn 1,65 s, ring, hủy giữa chừng,
  bàn phím và `data-motion="reduce"` như cũ. Listener được gỡ trong cleanup của
  `use_effect_with`.
- **Giảm chuyển động:** `data-motion="reduce"` (nút `#intro-motion-toggle` hoặc
  Kỷ niệm → Âm và hình, ghi `localStorage['noel-motion-v1']`) tắt animation/
  transition của ký tự, ẩn canvas/aura/marquee; dòng vẫn đổi theo mốc và hiện
  tĩnh, chữ giữ tương phản. `@media (prefers-reduced-motion: reduce)` trong
  `khe-uoc.css` chỉ áp dụng khi `html` **không** mang `data-motion="full"`;
  `index.html` luôn đặt `data-motion` là `full` hoặc `reduce`, nên lựa chọn
  trong app đang quyết định (chưa tự bật theo hệ điều hành). `assets/khe-uoc.js`
  kiểm cùng điều kiện qua `isReduced()`.
- **Hook kiểm thử:** `?film_t=12.5` đóng băng phim tại 12,5 s (không tự chạy
  tiếp, không tự kết thúc); `window.__kheUoc = { seek(t), snapshot(), complete(),
  skip(), destroy() }`.
  `snapshot()` trả `{ state, reason, done, time, duration, progress, lineIndex,
  line, lineCount, frozen, reduced, accent, source, track }`. Hook chỉ gắn khi
  phim đang chạy; `finish()` xóa `window.__kheUoc` (mount lại tạo hook mới), nên
  test cần lấy `snapshot()` từ giá trị `complete()`/`skip()` trả về.
- **Dọn dẹp & mount lại:** khi phim xong hoặc bị bỏ qua (`finish()`), rAF bị
  hủy, listener `keydown` (capture), `visibilitychange`, `resize` và click của
  `#khe-uoc-skip` bị gỡ; `releaseAudio()` gỡ listener của audio, tạm dừng, xóa
  `src` và thả tham chiếu; `window.__kheUoc` của phiên đó bị xóa (chỉ khi còn
  trỏ đúng API cũ). `destroy()` chạy cùng các bước dọn này. Observer cấp module
  vẫn theo dõi `#khe-uoc-film` để mount phim mới khi `#intro` được dựng lại lúc
  người xem quay về màn đầu; mỗi lần mount tạo stage/canvas/listener và
  `window.__kheUoc` mới, không tái sử dụng trạng thái phim cũ.

## 4. Thiết kế & trợ năng

- Hướng “Aurora & Clay + Kinetic Typography”: nền xanh đêm, cực quang mờ, tuyết
  nhẹ, dải chữ chạy trên đường cong SVG (`#khe-uoc-ribbon-path`), tiêu đề
  “Khế ước” dùng `--lyric-script` (Dancing Script) với gradient vàng–hồng, câu
  phim dùng `--display-sparkle` (Playfair Display) với gradient đổi theo
  `data-accent` (`gold`, `cream`, `rose`, `mint`).
- `#khe-uoc-line` có `role="group"` + `aria-label` đầy đủ câu; các
  `.khe-uoc-word`/`.khe-uoc-char` mang `aria-hidden="true"`. Câu trước/sau là
  ghost trang trí `aria-hidden="true"`; vùng lời `aria-live="off"`.
- Focus: khi phim mount, focus đặt trên `#khe-uoc-skip` để người dùng bàn phím
  bỏ qua ngay; `util::focus_id("intro")` bỏ qua khi focus đang ở `#khe-uoc-skip`
  nên hiệu ứng của `#intro` không cướp focus; khi phim xong, Rust chuyển focus
  sang `#open-gift`.
- Vùng chạm nút bỏ qua ≥ 48 px; bố cục dùng `dvh`/`env(safe-area-inset-*)`,
  không tràn ngang ở 320×568, 390×844, 844×390 và 1440×900.
- Không dùng ảnh/font/âm thanh ngoài; canvas vẽ thủ tục, không tải mạng.

## 5. Kiểm thử

- `tests/story.mjs` cung cấp `finishStory(api)` (bấm `#khe-uoc-skip` nếu phim
  còn), `enterRoom(api)` (giữ quà 1,75 s) và `openStudio(api)` (vào phòng rồi
  bấm `#decor-open`) để các luồng cũ dùng lại. `tests/gift-hold.mjs` cũng bỏ
  qua phim bằng `#khe-uoc-skip` (không dùng selector story cũ).
- `tests/intro-motion.mjs`: kiểm tra phim tự chạy, chia ký tự + `aria-label`,
  seek/đổi accent, `?film_t` đóng băng, nút giảm chuyển động + reload, bố cục
  390×844 / 844×390 / 320×568, bỏ qua bằng nút + focus, `complete()`, rồi luồng
  quà → phòng → nhạc/playlist như bộ kiểm cũ.
- `tests/journey.mjs`: kiểm tra không còn markup chuyện cũ, bỏ qua phim, giữ
  quà, mở studio từ phòng và các kiểm tra Decor/hành trình khác.
- Các bộ khác dùng `finishStory`/`openStudio` (`decor`, `gift-hold`, `ui`,
  `responsive`, `outdoor`, `radio`, `winter`, `resilience`, `site-audit`,
  `tiny-collection`, `lyrics-kinetic`, `tree-ornaments`, `tree-card`, …) — lead
  chạy lại tuần tự sau khi build; tài liệu này không ghi kết quả thay báo cáo
  kiểm thử.
- Hạ tầng kiểm thử (mô tả mã, không phải kết quả chạy): Chrome headless chạy
  `--mute-audio` nên âm thanh phim/nhạc không phát ra; ảnh chụp dùng
  `optimizeForSpeed`, tạm dừng `#audio` khi chụp rồi phát lại nếu trước đó đang phát;
  lỗi quá hạn CDP ghi rõ method/biểu thức `Runtime.evaluate`; các bộ chạy tuần tự một
  Chrome (`NOEL_TEST_WORKERS=1`, khóa `artifacts/.chrome-launch.lock`) và Cargo một job
  (`CARGO_BUILD_JOBS=1`).
