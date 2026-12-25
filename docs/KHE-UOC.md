# Phim chữ động “Khế ước” — trang mở đầu mới

Trang mở đầu không còn 10 câu chuyện Tiny. `#intro` mở bằng phim chữ động
**“Khế ước”** (~32,4 giây, 16 dòng lời **nguyên bản** tiếng Việt), sau đó —
hoặc ngay khi người dùng bỏ qua — hiện màn hình giữ hộp quà hiện tại để mở
phòng. Xưởng “Decor my tree” không còn tự bật ở bước 7; nó vẫn mở từ phòng
bằng nút `#decor-open`.

## 1. Nhạc phim và cách dựng lại

- Bài hát “Khế ước” (The Flob / CHIN) và bản thu trên mạng là tác phẩm **có
  bản quyền**. Dự án **không tải, không chép lời, không nhúng** bản thu hay lời
  của bài hát đó.
- 16 dòng lời trong `assets/khe-uoc-data.js` là lời **nguyên bản** của dự án,
  cùng chủ đề lời hẹn mùa đông giữa Tiny và người nhận; không trích dẫn lời bài
  hát có bản quyền.
- `assets/audio/khe-uoc.mp3` và `khe-uoc.lrc` đi kèm thiệp. Sau 0,4 giây lấy đà,
  mỗi câu ứng với một ô nhịp 3/4, 90 BPM. Piano, cello, celesta và dàn dây đệm
  cho bè ngân nguyên âm tổng hợp. Lời Việt hiển thị trên màn hình. Xem nguồn
  và giấy phép ở [ATTRIBUTION.md](../assets/audio/ATTRIBUTION.md).
- Phim thử phát với âm lượng đã lưu (mặc định 42%). Khi trình duyệt chặn tự phát,
  chọn **Bật nhạc** để nghe từ câu hiện tại. **Tắt nhạc** giữ đồng bộ thời gian.
  Khi thiếu nhạc, phim vẫn chạy 32,4 giây; khi thiếu LRC, phim dùng lời tích hợp.
  Chế độ `?film_t=` bỏ qua cả hai yêu cầu của bộ phát.

Để dựng lại, chuẩn bị mã nguồn [mcp-music-studio](https://github.com/linxule/mcp-music-studio)
0.16.0 ở thư mục riêng, cài Bun, Node và FFmpeg có libmp3lame. Trong thư mục Studio:

```sh
bun install --frozen-lockfile
node scripts/build-reader.mjs
```

Từ thư mục gốc Noël, chạy `bun tools/render-khe-uoc.mjs <thư-mục-Studio> [đường-dẫn-ffmpeg]`.
Lệnh ghi lại MP3 và LRC. Không cần cài các công cụ này để xem thiệp hay build bằng Trunk.

## 2. Tệp và tích hợp

| Tệp | Vai trò |
| --- | --- |
| `assets/khe-uoc-data.js` | Dữ liệu phim: tiêu đề, 16 dòng lời + mốc `at`, phụ đề, dải chữ, thời lượng 32,4 s |
| `assets/khe-uoc-track.js` | `KHE_UOC_TRACK`, mặc định bật nhạc phim nguyên bản |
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
   `./assets/khe-uoc-track.js`, MP3 và LRC mở đầu vào `CORE_ASSETS`.
   Phim tải MP3 nguyên tệp và phát qua URL Blob; các yêu cầu Range vẫn đi thẳng ra mạng.
3. Không còn module `src/intro/story.rs` / `src/intro/nav.rs` (đã xoá).
   `INTRO_STORY`/`TREE_STORY_STEP` không còn được intro dùng. `story.css` vẫn
   còn trong `index.html` như CSS cũ chưa dọn.

## 3. Luồng & hành vi

- **Tự phát:** sau khi WASM render `#intro`, `assets/khe-uoc.js` mount phim,
  chạy theo `audio.currentTime` khi nhạc phát, nếu không dùng `performance.now()`.
  Dòng hiện tại đổi theo mốc `at`; mỗi dòng được dựng lại thành các
  `.khe-uoc-word` và `.khe-uoc-char`. Câu màu hồng dùng Dancing Script, hiện theo
  từng từ để giữ nét nối; câu khác dùng Playfair Display và hiện theo ký tự.
- **Bỏ qua:** nút `#khe-uoc-skip` (≥ 48 px, còn 44 px ở màn ngang thấp
  `orientation: landscape` ≤ 520 px cao; `aria-label="Bỏ qua phần mở đầu"`)
  hoặc phím `Escape` / `Enter` / `Space`. Phím tắt chỉ áp dụng khi focus ở
  thân trang/phim hoặc chính `#khe-uoc-skip`; nếu đang focus trên điều khiển
  khác (skip link, logo, nút chuyển chuyển động…) thì điều khiển đó giữ phím
  của mình. Phím tắt bị vô hiệu khi gõ IME hoặc giữ Shift/Alt/Ctrl/Meta. Bấm bỏ qua phát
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
  tĩnh, chữ giữ tương phản. Lần đầu lấy `prefers-reduced-motion` của hệ điều hành;
  lựa chọn đã lưu có ưu tiên cao hơn. Chế độ giảm chuyển động cập nhật mỗi 100 ms.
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

- `tests/opening-audio.mjs`: tự phát bị chặn, bật/tắt, 16 câu, tự kết thúc, phát ngoại tuyến và gỡ phim giữa chừng.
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
