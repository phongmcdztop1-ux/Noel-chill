# Lời nhạc kinetic, font lấp lánh & bài hát công cộng

Tài liệu này mô tả lớp lời nhạc theo từ trong phòng, hai font OFL mới và bài hát
đóng gói sẵn `Silent Night` (Public Domain). Mã liên quan: `src/lyrics.rs`,
`src/player/lyrics_view.rs`, `src/player/track.rs`, `src/model/music.rs`,
`player.css`, `assets/fonts/fonts.css`, `assets/audio/silent-night.*`.

## 1. Lời nhạc kinetic

- **Không chạy JS mỗi khung hình.** Rust render mỗi câu thành các `.lyric-token`
  chứa `.lyric-word` (cho cả LRC thường lẫn enhanced LRC). Khi con trỏ audio đi
  qua mốc, token nhận lớp `.is-lit` (với LRC thường, mốc từ được ước lượng đều
  theo thời lượng câu).
- **Enhanced LRC** (`[mm:ss.xx]<mm:ss.xx>từ ...`): mốc từ thật trong tệp được
  dùng nguyên vẹn. **LRC thường**: thời lượng câu (tới mốc câu kế tiếp, hoặc
  6 giây cho câu cuối) được chia đều cho các từ (84% đầu câu) để vẫn có hiệu
  ứng tô sáng theo từ; đây là nhịp ước lượng, không phải mốc thu âm.
- **Nhìn:** câu hiện tại dùng `Playfair Display` (700), chữ chưa đọc mờ màu tím
  nhạt; từ đã đọc chuyển gradient vàng–kem–hồng bạch kim (`background-clip:
  text`) kèm quầng `drop-shadow` và nhịp `lyric-shimmer` 3,4 giây. Mỗi từ trồi
  lên bằng `lyric-word-rise` với `--word-delay` so le. Câu trước/sau vẫn hiện
  mờ hai bên để giữ mạch bài hát.
- **Trợ năng:** `#current-lyric` có `role="group"`, `aria-label` là toàn câu,
  các mảnh chữ bên trong `aria-hidden="true"`, vùng lời `aria-live="off"`.
  Khi chưa có lời hoặc chưa tới câu đầu, câu hướng dẫn hiện bằng font script
  `Dancing Script` (nhãn `#current-lyric` cũng là câu hướng dẫn đó).
- **Giảm chuyển động:** `html[data-motion="reduce"]` và
  `@media (prefers-reduced-motion: reduce)` tắt animation/transition của từ;
  từ đã đọc vẫn có màu tương phản tĩnh (gradient dừng hoặc màu kem ở trạng thái
  chờ). Chế độ `forced-colors` dùng `Highlight` thay gradient.
- **Không tràn:** câu dài tự xuống dòng trong `.lyrics-viewport`; các quy tắc
  `@container music-card` hiện có vẫn áp dụng cho câu ngắn hơn ở thẻ thấp. Ở màn
  ngang thấp (`orientation: landscape`, `max-height: 520px`), thẻ nhạc cạnh bên ẩn
  `.mp-now-label.eyebrow` và tên nghệ sĩ (`room.css`), còn `player.css` giữ cỡ lời
  gọn để hai dòng lời vẫn nằm trên thanh điều khiển (đã kiểm bằng CDP).
- **Sửa lời thủ công:** nút “Thêm lời” trong cài đặt nhạc vẫn nạp tệp `.lrc`
  (tối đa 500 KB, 5.000 câu, kiểm tra mốc tăng dần) và thay lời đang hiển thị.

## 2. Font lấp lánh (OFL 1.1)

| Font | Tệp | Giấy phép | Vai trò |
| --- | --- | --- | --- |
| Dancing Script (variable) | `assets/fonts/DancingScript-Variable.ttf` | `assets/fonts/LICENSE-dancingscript.txt` | câu hướng dẫn / script mềm, `--lyric-script` |
| Playfair Display (variable) | `assets/fonts/PlayfairDisplay-Variable.ttf` | `assets/fonts/LICENSE-playfairdisplay.txt` | tiêu đề câu hát, `--display-sparkle` |

`assets/fonts/fonts.css` khai báo `@font-face` với `font-weight: 400 700` /
`400 900`, `font-display: swap` và biến `:root { --display-sparkle: ...;
--lyric-script: ... }`. Hai tệp được tải từ kho Google Fonts (`ofl/dancingscript`,
`ofl/playfairdisplay`) và đi kèm nguyên văn giấy phép OFL; không gọi mạng ngoài
khi chạy. `design-system.css` đã đọc `--display-sparkle` qua
`--ds-font-sparkle`; nếu thiếu, giao diện rơi về Pattaya.

## 3. Bài hát đóng gói sẵn

| # | Bài | Nguồn | Giấy phép | Lời |
| --- | --- | --- | --- | --- |
| 0 | Dáng Xinh (mặc định, giữ nguyên) | `assets/dang-xinh.mp3` | như dự án cũ | `src/model/lyrics.rs` |
| 1 | Silent Night — The Singing Sergeants · United States Air Force Band (1990) | Wikimedia Commons, `File:Silent Night (1990) - Singing Sergeants - United States Air Force Band.mp3` | Public Domain (US) | `assets/audio/silent-night.lrc` |

- Chi tiết nguồn, giấy phép, SHA-1 và ghi chú căn mốc: `assets/audio/ATTRIBUTION.md`.
- `assets/audio/silent-night.mp3` dài 115,91 giây, 320 kbps; **không** cắt ghép.
- `assets/audio/silent-night.lrc` có 17 câu tiếng Anh (lời Silent Night của
  John F. Young, 1859 — Public Domain), mốc tăng dần trong khoảng 12–107 giây,
  được căn theo các cụm hát/năng lượng của bản thu (không phải bản chép lời
  chính thức; có thể tinh chỉnh mốc trong tệp mà không cần sửa mã).
- **Không** tải hay nhúng bản thu/lời “Khế ước” (The Flob / CHIN).

### Bộ chọn bài trong phòng

- `#room-track-select` nằm trong thẻ nhạc (nhãn “Bài hát”, `aria-label="Chọn
  bài hát trong phòng"`, cao tối thiểu 44 px). Lựa chọn ghi vào
  `sessionStorage['noel-room-track-v1']` (chỉ số bài; reset khi rời phòng về
  trang mở đầu). Nếu storage bị chặn, bộ chọn vẫn đổi bài trong phiên.
- Khi đổi bài: dừng bài cũ, đổi `audio.src` sang tệp đóng gói, nạp lại tên/nghệ
  sĩ/lời, đặt `offset = 0`, phát bài mới. Tệp nhạc tự thu vẫn dùng nút chọn tệp
  cũ; `#restore-music` đưa về bài mặc định (chỉ số 0) và xóa lựa chọn.
- **Quay lại phòng từ sân tuyết:** `keep_audio` giữ audio đang phát; khi người
  chơi vào lại phòng, `content_sync` đọc `sessionStorage`, thấy bài 1 đang phát
  thì giữ nguyên nguồn và khôi phục tên/lời thay vì kéo về Dáng Xinh.
- **Rời phòng về trang mở đầu:** `lifecycle` dọn audio về `content.music_src`,
  xóa khóa phiên; lần vào sau bắt đầu lại với bài mặc định.
- **Tệp nhạc tự thu:** nếu đang phát tệp blob khi vào lại phòng, luồng giữ tệp
  cục bộ cũ vẫn ưu tiên hơn bài đóng gói và hiển thị mục “Bài hát từ máy bạn”.

## 4. Kiểm thử

- `tests/ui.mjs`, `tests/radio.mjs`, `tests/resilience.mjs`: các luồng phát,
  tua, lời LRC thủ công, tệp lỗi, khôi phục bài mặc định và radio 259 bài.
- `tests/lyrics-kinetic.mjs` (mới, CDP): kiểm tra bộ chọn bài, nạp Silent Night,
  `#current-lyric` có `aria-label` + token `aria-hidden`, tô sáng theo từ, đổi
  qua lại, giữ bài khi ra sân rồi vào lại, font đã nạp, reduced-motion tắt
  animation, không tràn ngang ở 390×844.
- Kiểm tra tĩnh: `node --check` cho các tệp JS; đọc `assets/audio/silent-night.lrc`
  bằng chính bộ phân tích LRC của Rust (bài kiểm `cargo test` hoặc kiểm tra CDP).

## 5. Ghi chú tích hợp

- `index.html`: không cần thêm `<link>`/`<script>` cho nhóm này vì `fonts.css`
  đã được nạp sẵn và `player.css` do Rust nhúng trong WASM.
- `sw.js` (đã có): `./assets/fonts/DancingScript-Variable.ttf` và
  `./assets/fonts/PlayfairDisplay-Variable.ttf` nằm trong `CORE_ASSETS`;
  `assets/audio/silent-night.lrc` không nằm trong `CORE_ASSETS` vì WASM đã
  nhúng sẵn lời (tệp `.lrc` chỉ là bản sao để đọc/sửa tay). Âm thanh MP3 vẫn do
  trình duyệt cache như quy ước hiện tại. `VERSION` hiện là
  `noel-shell-v3-2026-12-25-aurora-4`.
- Ghi chú giảm chuyển động: `prefers-reduced-motion: reduce` trong
  `player.css` chỉ có hiệu lực khi `html` không mang `data-motion="full"`;
  `index.html` luôn đặt `data-motion` theo lựa chọn trong app (`noel-motion-v1`).
- Xem thêm `docs/KHE-UOC.md` (phim dùng chung hai font này) và
  `docs/DESIGN-SYSTEM.md` (token `--ds-font-sparkle`).
