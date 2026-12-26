# Noël · sáu điều dịu dàng

[Mở thiệp](https://phongmcdztop1-ux.github.io/Noel-chill/) · [Mã nguồn](https://github.com/phongmcdztop1-ux/Noel-chill)

Thiệp Giáng sinh chạy hoàn toàn trên trình duyệt, viết bằng Rust + Yew 0.23 và Trunk. `#intro` mở bằng phim chữ động **“Khế ước”** (~32,4 giây, 16 dòng lời nguyên bản, có nút bỏ qua), rồi tới màn giữ hộp quà 1,65 giây để vào phòng và mở sáu lời chúc trên cây thông. **Decor my tree** mở từ phòng (không còn tự bật ở bước 7): người xem tự dựng cây 3D từ từng cành và lá kim qua sáu bước, xem cực quang – tàu gỗ – quà 3D và có thể tạo card cây thông. Nhạc mặc định vẫn là Dáng Xinh; tài nguyên và nội dung gốc được giữ nguyên trong dự án.

## Trải nghiệm

- **Mở đầu:** phim chữ động **“Khế ước”** có 16 câu tiếng Việt và nhạc nguyên bản dài 32,4 giây. Piano, cello, celesta và dàn dây đệm cho bè ngân tổng hợp; lời Việt hiện theo từng ô nhịp. Phim chạy đầy đủ hiệu ứng và tự phát nhạc ở âm lượng 100%. Nếu trình duyệt chặn âm thanh, chạm vào phim hoặc nhấn phím mũi tên để nghe từ câu hiện tại. Nút **Bỏ qua** (`Esc` / `Enter` / `Space`) đưa bạn đến hộp quà. `?film_t=` đóng băng phim để kiểm thử. Xem [tổng phổ và cách dựng bằng mcp-music-studio](docs/KHE-UOC.md).
- **Trang trí phòng:** trong **Decor phòng → Nền phòng**, chọn **Gạch ấm**, **Gỗ thông** hoặc **Nền trơn** để đổi tường và sàn mà vẫn giữ vị trí đồ đạc. Chọn **Cất nội thất gốc** để tự bày phòng từ đầu. Cây thông, cửa ra vườn và Tiny vẫn hoạt động. **Bày lại nội thất gốc** giữ các chỉnh sửa trước đó, kể cả những món đã ẩn riêng. Để lấy lại từng món, chọn **Hiện lại** trong danh sách **Đồ có sẵn và đồ thêm**. Bấm **Lưu & áp dụng** để giữ bố cục trên máy.
- **Điều khiển cây:** kéo ngang hoặc dùng ←/→ trong phòng và xưởng cây, Home đặt lại góc nhìn. Hai đường ray chạy quanh gốc cây. Đầu máy, toa khách và toa quà được chiếu phối cảnh từ tọa độ 3D; cực quang nằm phía sau và mờ dần trước mép khung. Chế độ giảm chuyển động dừng tàu và các dải sáng.
- **Decor my tree** (mở từ phòng bằng nút cùng tên): xưởng sáu bước với tám bộ phối, 12 dáng và 24 loài cây (288 tổ hợp). Có thể tìm kiếm, lọc, đánh dấu yêu thích và lưu ảnh cây PNG 1.200 × 1.600. Cây có **12 bộ đồ trang trí**, trong đó bộ thứ 12 (chỉ số 11) **“Kho 200 mẫu”** trộn đủ **200 mẫu** thuộc 29 kiểu mô hình thủ tục; thanh trượt số món (12–60) luôn hiện với mọi bộ. Quanh cây có lớp hiệu ứng **cực quang** (quầng halo, 4 dải ribbon, 2 sóng, quầng sáng dưới gốc, 14 sao lấp lánh), **tàu gỗ** chạy vòng 2 lớp sau/trước canvas và 6 món quà trang trí SVG quanh gốc; 6 hộp quà treo là khối 3D CSS có vật lý lò xo (lắc, nâng, mở nắp khi mở quà), bỏ số 1..6 trên badge (quà đã mở chỉ còn dấu ★). Từ nút **Tạo card** (`#decor-card-open`) mở **card cây thông 1.080 × 1.350** với 3 tông màu (Cực quang, Ca cao, Đêm sao), sửa được tiêu đề/lời nhắn, hiệu ứng lật – quét sáng – 16 tia lấp lánh (tắt khi giảm chuyển động), **Sao chép ảnh** (tự tải PNG nếu trình duyệt chặn) và **Lưu PNG**. Chi tiết ở `docs/TREE-FX.md` và `docs/TREE-CARD.md`.
- Phòng gồm góc đọc sách (cửa vườn lớn đứng trên sàn, ghế bành, cửa sổ, kệ sách, Tiny, lò sưởi), cây và trình phát. Trên màn hẹp, người xem cuộn dọc để tới các điều khiển; ở màn ngang thấp (≤ 520 px cao), thẻ nhạc ẩn nhãn phụ (eyebrow, tên nghệ sĩ) để hai dòng lời không che thanh điều khiển. Kéo ngang hoặc dùng phím mũi tên để xoay cây, Home để đặt lại góc. Mở đủ sáu món quà sẽ hiện album.
- Nhạc mặc định là Dáng Xinh; danh sách 42 gợi ý mở tìm kiếm YouTube và kho radio có 259 bản thu giấy phép mở. Tùy chọn nhạc cho phép chọn tệp riêng và nhập lời LRC. Bộ chọn **Bài hát** trong thẻ nhạc (`#room-track-select`) đổi giữa Dáng Xinh và **Silent Night** (The Singing Sergeants · United States Air Force Band, 1990; Wikimedia Commons, Public Domain tại Hoa Kỳ, kèm LRC 17 câu); lựa chọn chỉ nhớ trong phiên (`sessionStorage`), được giữ khi ra sân rồi quay lại phòng. Lời nhạc hiển thị kinetic theo từ (tô sáng khi tới mốc enhanced LRC; với LRC thường thì chia đều thời lượng câu — nhịp ước lượng) bằng hai font OFL đóng gói sẵn: Playfair Display (câu hát) và Dancing Script (câu hướng dẫn). Tiny có thể nhảy theo nhịp phân tích tại máy, không cần micro. Chi tiết ở `docs/LYRICS-KINETIC.md` và `assets/audio/ATTRIBUTION.md`.
- Cánh cửa gỗ trong phòng mở ra **sân tuyết đêm**: cảnh nền 2D nhiều lớp (núi, hồ băng, cabin, đèn lồng, cây thông phủ tuyết) hoà cùng bầu trời cực quang động vẽ trên canvas, sao băng, tuyết rơi và những đốm lấp lánh. Có thể về lại căn phòng bất cứ lúc nào mà không mất nhạc đang phát.
- Ngoài sân có **Xưởng người tuyết 3D**: ba quả cầu tuyết và từng bộ phận (mắt, cúc áo, mũi cà rốt, nụ cười, cành tay, khuy áo, mũ, khăn, phụ kiện) là các lưới WebGL riêng được ghép dần theo từng bước. Chọn **8 dáng**, **10 kiểu mũ** (thêm sừng tuần lộc, mũ ngủ len, vòng thiên thần, mũ tai bèo), **10 khăn** (thêm caro, chấm tuyết, sọc kẹo, cực quang), 3 kiểu tay và **40 phụ kiện** (24 món cũ như máy ảnh, sách, tầm gửi, quả cầu tuyết, nơ đỏ, nến, chuông, ô tuyết, giày trượt băng, cáo cực quang, lá thư, tháp quà và 16 món đồ chơi/chibi mới: bánh gừng, tuần lộc con, bạn tuyết mini, hộp nhạc, đèn lồng giấy, cú mèo, sao băng, găng tay len, bít tất Giáng sinh, bánh kem tuyết, trống đồ chơi, lính hạt dẻ, nhà bánh gừng, kẹo bạc hà, tàu hỏa nhỏ, đũa sao), xoay ngắm, **Xây lại từng nét** để xem dựng, **Lưu ảnh** ra PNG. Mọi lựa chọn đều chọn được ngay từ lần đầu, không cần mở khoá; danh sách tuỳ chọn là dải cuộn ngang có nút mũi tên, kéo, lăn chuột và phím mũi tên. Tiến trình chơi (mở quà, tìm sao, gửi lời ước, lập kỷ lục ném tuyết và tạo card kỉ niệm) vẫn được đọc để chấm điểm card. Khi máy không có WebGL, xưởng tự chuyển sang bản Canvas2D và ghi rõ chế độ đang dùng.
- **Card kỉ niệm** trong xưởng người tuyết vẽ ảnh polaroid 1.080 × 1.350 ngay trên máy: nền bàn giấy kẻ ô theo ba tông màu (Cực quang, Ấm cúng, Đêm sao), khung polaroid trắng hơi nghiêng dán washi, ảnh chụp người tuyết (hoặc chân dung vector chính xác theo dáng/mũ/khăn/phụ kiện đang chọn), tiêu đề in đậm và lời nhắn tiếng Việt tự co chữ, **con dấu điểm 0–100 kèm hạng S/A/B/C/D và bảng phân rã điểm** (Phối đồ, Bộ sưu tập, Kỉ niệm, Phong cách), dải sóng âm, ngày tháng, số hiệu card và huy hiệu bộ sưu tập. Lưu PNG về máy hoặc **Sao chép ảnh** vào bộ nhớ tạm để dán nhanh (tự tải PNG nếu trình duyệt không cho phép), không gửi ảnh đi đâu; mẫu đã chọn được ghi nhớ trên trình duyệt. Khi mở card có hiệu ứng lật, quét ánh vàng và sao lấp lánh (tắt khi bật giảm chuyển động).
- **Trò chơi ném tuyết vô tận** vào ba chiếc đèn lồng: bắt đầu với 3 trái tim, mỗi đợt 6 lượt, vô số đợt với đèn vàng ×2, đèn băng hồi tim, bông tuyết thêm lượt, pháo tuyết cần né và trùm Tuyết tinh mỗi 4 đợt; sau mỗi đợt chọn một trong ba **Phép tuyết** (khiên, tim, điểm, băng, chuỗi, vàng) để xây lối chơi. Từ đợt 2, mỗi đợt có một **sự kiện** xoay vòng cố định và báo trước: **Mưa sao băng** (bắn sao băng vàng để thêm điểm), **Bão tuyết** (đèn đung đưa mạnh hơn, điểm ×1,25), **Đêm cực quang** (điểm ×2) và **Ông già Noel ghé thăm** (túi quà thưởng điểm, hồi 1 tim nếu còn thiếu). Nút **⛶ Phóng to** đưa game thành lớp phủ gần toàn màn hình có ngữ nghĩa hộp thoại (`role="dialog"`, `aria-modal`, nền `inert`, bẫy focus, safe-area), khoá cuộn trang và thu nhỏ lại bằng nút hoặc `Esc` (trả focus về nút phóng to). Có ngắm bằng chuột/chạm hoặc phím, hệ số chuỗi ×1–×6 và kỷ lục lưu trên máy. Ngoài ra còn **săn sáu ngôi sao ẩn** trong cảnh và **thả lời ước** lên cực quang (tối đa 8 lời, chỉ lưu trên trình duyệt này). Hợp đồng chi tiết ở `docs/WINTER-EXPANSION-CONTRACT.md` (mục Snowball).
- **Xưởng căn phòng** (nút *Decor phòng*) mở bố cục đang dùng. Kéo trực tiếp hoặc chọn trong **Đồ có sẵn và đồ thêm** để chỉnh thảm, cửa sổ, dây lá thông, kệ sách, lò sưởi, góc đọc sách và khung ảnh đĩa nhạc. Xóa sẽ ẩn món gốc; chọn lại để hiện. Cây, Tiny và cửa vườn chỉ cho di chuyển để giữ chức năng. **Về vị trí gốc** khôi phục đồ có sẵn và giữ đồ thêm. Xưởng có **220 mẫu đồ SVG nội tuyến** chia năm nhóm, tìm kiếm, lọc nhóm và ba bộ bày sẵn. Không tải tài nguyên ngoài; nguồn tham khảo ghi ở `docs/room-decor-research.md`.
  - **Ấm cúng** (12 món), **Lễ hội** (14 món) và **Tối giản** (7 món) cất nội thất gốc, thay các món thêm trong bản nháp và giữ nền đang chọn. Có thể hoàn tác cả bước trước khi lưu. **Xóa đồ thêm** chỉ dọn các món thêm. Nếu phòng chật hoặc bạn bày lại cả hai bộ, có thể di chuyển từng món bằng danh sách.
  - `noel-room-decor-v1` lưu nền ở `backdrop`, chỉnh sửa đồ gốc ở `originals` và đồ thêm ở `items`. Vẫn đọc mảng cũ và các bản v1 chỉ có `items`. Nếu bản cũ có đủ các món của một bộ theo đúng thứ tự và chưa chỉnh đồ gốc, phòng tự cất nội thất gốc khi hiển thị. Chỉ ghi dữ liệu khi bấm lưu.
  - Nếu trình duyệt chặn lưu, phòng vẫn hiện bố cục vừa áp dụng kèm cảnh báo. Mở lại xưởng để thử **Lưu & áp dụng** hoặc tải **Lưu PNG** trước khi rời phòng. Bố cục đã lưu trước đó vẫn được giữ nguyên nếu lần ghi mới thất bại.
  - **Lưu PNG** tải bưu thiếp 1600 × 1000 từ bản nháp hiện tại, với nền đã chọn và các món đang hiện theo lớp, vị trí, kích thước, góc xoay và hướng lật. Ảnh được tạo ngay trên máy, dùng được sau khi đã tải trang để lưu ngoại tuyến. Đợi thông báo tạo ảnh trước khi đóng xưởng. Xuất ảnh không thay đổi bố cục đã lưu.
  - Trên điện thoại, chạm mẫu để thấy món mới trong khung phòng. Vuốt vùng trống để cuộn đến công cụ. Khi đang kéo, nhấn `Esc` hoặc xoay màn hình để hủy lượt kéo. Với bàn phím, từ ô tìm kiếm nhấn `↓` hoặc `Enter` để đến kết quả, dùng mũi tên hoặc `Home`/`End` để duyệt, `Enter` để thêm rồi dùng mũi tên để di chuyển món vừa đặt. `Tab` đi từ danh mục sang khung phòng. `Esc` trong ô tìm kiếm xóa từ khóa trước khi đóng xưởng.
  - **Hoàn tác** (`Ctrl/⌘ Z`) và **Làm lại** (`Ctrl/⌘ Shift Z` hoặc `Ctrl Y`) giữ tối đa 50 bước trong lần mở xưởng hiện tại. Một lượt kéo, đổi bộ bày sẵn hay xóa tất cả đều tính là một bước. Khi đang nhập từ khóa, phím tắt chỉ sửa ô tìm kiếm. Chọn **Lưu & áp dụng** để giữ bố cục; đóng xưởng sẽ xóa lịch sử chỉnh sửa.
  - Gõ `den mat trang` hoặc `mini cay thong` để tìm theo tên và từ khóa, có dấu hoặc không dấu, theo bất kỳ thứ tự nào. **Đã dùng gần đây** hiện tối đa 8 mẫu vừa thêm hoặc nhân bản, mẫu mới nhất đứng đầu. Danh sách ở trong bộ nhớ; khi tải lại, xưởng lấy từ các món cuối bố cục đã lưu. Đóng xưởng sẽ xóa nội dung ô tìm kiếm. Ứng dụng không lưu truy vấn.
  - Khi thêm hoặc nhân bản, xưởng chọn chỗ theo tường, sàn và cửa sổ. Thử thêm bàn rồi bộ ấm trà, hoặc sofa rồi gối. Nếu mặt bàn đã có đồ hay bị xoay, món mới có thể được đặt ở chỗ trống khác. Bản sao giữ kích thước, góc xoay, hướng lật và lớp của bản gốc. Các món có sẵn giữ nguyên vị trí. Khi phòng chật, một số món vẫn có thể chồng lên nhau; bạn có thể kéo để chỉnh lại.
- Giao diện theo hệ thống thiết kế **Aurora & Clay**: `design-system.css` nạp trước `styles.css`, hiến chương ở `docs/DESIGN-SYSTEM.md`, báo cáo soát tĩnh ở `docs/GUI-AUDIT.md` và kiểm tra tự động bằng `node tools/ds-audit.mjs`.
- Ứng dụng dùng WebGL và có phương án Canvas2D. Service worker lưu giao diện, JS/CSS/WASM, MP3 và LRC mở đầu để mở lại khi mất mạng. Nhạc phòng, radio và liên kết bên ngoài vẫn có thể cần mạng.
  - Nếu quá trình cập nhật thiếu tệp mã, kiểu dáng hoặc âm thanh/lời phim bắt buộc, trình duyệt giữ bản ngoại tuyến đang hoạt động. Kết nối lại và mở trang để trình duyệt kiểm tra cập nhật. Khi thấy **Đã có bản mới của Noël**, hãy lưu bố cục trước khi chọn **Tải lại**.

## Chạy trên Linux / macOS

Cần Rust stable, target WebAssembly, Trunk 0.22.2. Không cần Node hay dịch vụ ngoài để chạy ứng dụng.

```sh
rustup target add wasm32-unknown-unknown
cargo install trunk --locked --version 0.22.2
trunk serve --release --address 127.0.0.1 --port 8080 --public-url ./
```

Nếu shell chưa tìm thấy Rust: thêm `$HOME/.cargo/bin` vào PATH. Mở http://127.0.0.1:8080. Trunk tự build lại khi mã thay đổi.

## Windows

Cài Rust stable với toolchain MSVC và Visual Studio Build Tools (C++), rồi chạy hai lệnh cài target/Trunk như trên trong PowerShell. `./run.ps1` mở Trunk tại thư mục dự án. Nếu chọn toolchain GNU, cần MinGW-w64 và `gcc` trên PATH; `.cargo/config.toml` không còn gắn đường dẫn riêng của một máy Windows.

## Build và kiểm tra

```sh
cargo fmt --check
cargo test --locked
cargo clippy --locked --target wasm32-unknown-unknown -- -D warnings
trunk build --release --public-url ./
python3 tools/serve.py --directory dist --port 8080
```

`dist/` là bản site tĩnh, dùng đường dẫn tương đối và có thể đặt dưới thư mục con. Cần phục vụ qua HTTP(S); mở `index.html` bằng `file://` không tải được WASM theo cách thông thường. Server local trên hỗ trợ HTTP Range cho tua audio, chỉ phục vụ bản đã build và không tự cập nhật mã. `python3 -m http.server` mặc định không hỗ trợ byte range; Chrome có thể không tua được MP3 trên server đó. Máy chủ triển khai cần hỗ trợ HTTP Range và MIME `application/wasm`.

Kiểm tra UI tùy chọn cần Chrome và Node 22 trở lên (WebSocket tích hợp), không cài thêm gói npm:

```sh
# Cần một server tĩnh đang phục vụ dist/ (ví dụ python3 tools/serve.py --directory dist --port 8080).
export CHROME_BIN="/duong/dan/toi/chrome"   # PowerShell: $env:CHROME_BIN = 'C:\...\chrome.exe'
export NOEL_GPU=1
export NOEL_URL=http://127.0.0.1:8080/
node tests/preset-layout.mjs
for suite in opening-audio decor tiny-collection outdoor snowman-collection room-decor room-originals room-export room-mobile intro-motion journey radio lyrics-kinetic gift-hold tree-ornaments tree-card tree-render foliage solid-tree tree-gifts winter resilience site-audit ui responsive; do
  node "tests/$suite.mjs" || break
done
node tools/ds-audit.mjs                     # kiểm tĩnh hệ thống thiết kế: token, tương phản, focus, z-index, vùng chạm
node tools/check-models.mjs                 # 220 mẫu phòng, 44 mẫu mỗi nhóm, không trùng id/tên
node tests/room-history.mjs                 # hoàn tác, làm lại và giới hạn lịch sử bản nháp
node tests/room-search.mjs                  # tìm kiếm tiếng Việt và danh sách gần đây
node tests/room-placement.mjs               # cửa sổ, mặt bàn, sàn, bản sao và đồ đã lưu
node tests/railway.mjs                      # 14 bánh tiếp xúc với hai ray trên cả vòng chạy
node tests/offline-update.mjs              # gián đoạn cập nhật, giữ bản cũ và thử lại
node tests/species-geometry.mjs
NOEL_GPU=1 node tests/winter-baseline.mjs after   # tùy chọn, đo lại baseline FPS/CPU của phòng
```

`tests/cdp.mjs` dùng khóa `artifacts/.chrome-launch.lock` để chạy từng Chrome một với hồ sơ riêng (`NOEL_TEST_WORKERS=1`), nên chạy các bộ tuần tự thay vì song song. Ảnh chụp headless dùng `optimizeForSpeed`, tạm dừng `#audio` khi chụp rồi phát lại nếu trước đó đang phát, và Chrome kiểm thử chạy `--mute-audio` (âm thanh không phát ra khi kiểm); lỗi quá hạn CDP ghi rõ method (với `Runtime.evaluate`, kèm 140 ký tự đầu của biểu thức). Cargo cũng nên chạy một job (`CARGO_BUILD_JOBS=1`, `./run.ps1` tự đặt). Ảnh chụp và báo cáo nằm trong `artifacts/`. Trình kiểm thử mặc định tắt GPU; `NOEL_GPU=1` bật ANGLE. Chỉ so sánh FPS khi môi trường và chế độ GPU giống nhau. Các bộ mới của đợt nâng cấp (`gift-hold`, `lyrics-kinetic`, `tree-ornaments`, `tree-card`) kiểm tra phim “Khế ước” (bỏ qua phim qua `#khe-uoc-skip`), lỗi giữ quà, lời nhạc/font/bài hát, kho 200 mẫu + hiệu ứng cây và card cây; kết quả thật do lead chạy tuần tự trên bản build mới và ghi trong `artifacts/`.

Trên Windows, `NOEL_GPU=1` dùng ANGLE với Direct3D 11. Đặt `NOEL_ANGLE=gl` để kiểm tra OpenGL nếu máy hỗ trợ.

### OhMyRust trong OpenCode

OpenCode tự tìm skill trong `.agents/skills/ohmyrust/`. `AGENTS.md` áp dụng cho cả dự án. `opencode.json` khai báo MCP cục bộ qua `tools/ohmyrust.mjs`, dùng thư mục `bin` của Cargo. Trên máy mới, cài đúng bản nguồn của [OhMyRust](https://github.com/agnogad/ohmyrust) (MIT), rồi mở OpenCode tại gốc repo:

```sh
cargo install --locked --git https://github.com/agnogad/ohmyrust --rev 78782d4efc517cc932921fc3313a1239f5812d09 ohmyrust
cargo install --locked cargo-machete --version 0.10.1
opencode mcp list
node tools/ohmyrust.mjs doctor
node tools/ohmyrust.mjs audit --summary
node tools/ohmyrust.mjs gate --receipt
node tools/ohmyrust.mjs inspect
```

`.ohmyrust/project.json` đặt Clippy cho WASM và chạy unit test trên máy phát triển, mỗi lần một luồng Cargo. Các báo cáo cục bộ của OhMyRust không đưa vào Git. Kiểm tra `degraded_steps` để biết công cụ còn thiếu. Rust không còn `extern` nội tuyến: các lời gọi JavaScript đi qua `globalThis.__noelBridge` do `assets/rust-bridge.js` gán (tải trong `index.html` trước ứng dụng), dùng `js_sys::Reflect`/`Function` và `Promise`; nhờ vậy biên nhận OhMyRust không còn bị đánh dấu `tainted`. Cần kiểm tra riêng các luồng trình duyệt. Gói skill, MCP và CLI chỉ dùng lúc phát triển.

### Phạm vi kiểm tra và rủi ro còn lại

| Ưu tiên | Phần rà soát | Cách kiểm tra và giới hạn |
| --- | --- | --- |
| P1 | Hành trình, bàn phím, mobile | `journey` kiểm tra trả tiêu điểm về đúng sao trong `src/room/`; `ui` kiểm tra quà trên cây, album và cá nhân hóa. `intro-motion` kiểm tra phim “Khế ước” (tự chạy, 16 dòng, bỏ qua, focus, `?film_t`, khôi phục cài đặt khi vào phòng) và phím điều hướng danh sách nhạc, hộp thoại vừa ở năm kích thước màn hình. `gift-hold` đo tâm hộp quà lệch ≤ 1 px trong 1,65 s ở bốn khung, cả chuột và Space/Enter, cùng hủy giữa chừng. `responsive` đo mười hai vùng chạm chính (hiện còn chấp nhận nút quay lại 44 × 32 px) và sáu hộp quà 44 px, xoay, đổi kích thước, chữ 200% và lời dài. |
| P1 | Cập nhật ngoại tuyến | `site-audit` kiểm tra manifest, metadata và JS/WASM. `opening-audio` xóa HTTP cache rồi mở ngoại tuyến để kiểm tra riêng MP3 và LRC mở đầu. |
| P1 | Quyền riêng tư và dữ liệu | `winter` kiểm tra ảnh lỗi, chú thích dạng văn bản, cảm biến và trình duyệt thiếu `createImageBitmap`. `resilience` thử dữ liệu hỏng, lỗi lưu và đo chữ khi xuất PNG. HTTPS chỉ là điều kiện định dạng; máy chủ nhạc bên ngoài có thể nhận yêu cầu từ trình duyệt người xem. Không đưa địa chỉ nhạc riêng tư vào liên kết. |
| P2 | Chuyển động và tải máy | Khi chưa lưu `noel-motion-v1`, trang dùng `prefers-reduced-motion`. Lựa chọn trong app có ưu tiên cao hơn. `tree-render`, `tree-gifts`, `tree-ornaments`, `foliage`, `solid-tree` kiểm tra WebGL, Canvas2D, phục hồi, kho 200 mẫu, hiệu ứng cực quang/tàu/quà 3D và vị trí quà. Các phép đo CPU trong `winter-baseline` cần Linux. |
| P1 | Sân tuyết và xưởng trang trí | `outdoor` mở cửa từ phòng, kiểm tra cực quang và hiệu ứng tuyết/lấp lánh có khung hình thật, săn đủ sáu sao, thả lời ước (kể cả chuỗi giống HTML), người tuyết WebGL Canvas2D/WebGL, gói lại, ảnh PNG, ném tuyết vô tận (sự kiện xoay vòng, boss mỗi 4 đợt, nút phóng to/thu nhỏ, khoá cuộn, Esc, kỷ lục), quay về phòng giữ nhạc, nạp lại trạng thái và bố cục 390 × 844 / 844 × 390 / 768 × 1024. `snowman-collection` kiểm tra danh mục không khoá (8 dáng, 10 mũ, 10 khăn, 3 tay, 40 phụ kiện), dải cuộn ngang (nút mũi tên, kéo, lăn chuột, phím mũi tên), 16 phụ kiện mới, tiến trình `noel:progress` và lưu cũ/hỏng/bị chặn chỉ dùng cho chấm điểm, hộp thoại card kỉ niệm 1.080 × 1.350, hiệu ứng mở card và giảm chuyển động, đổi tông/tiêu đề, lưu PNG, Sao chép ảnh (kể cả dự phòng tải PNG), ghi `{ cards }` một lần mỗi lần lưu và bố cục điện thoại/màn ngang. `room-decor` kiểm tra 220 mẫu, lọc/tìm kiếm, thêm/kéo/phím/công cụ/preset, lưu và nạp lại, dữ liệu hỏng/độc hại, chặn lưu và hộp thoại từ 320 × 568 đến 1440 × 900. |
| P2 | Lời nhạc, card cây & hệ thống thiết kế | `lyrics-kinetic` kiểm tra bộ chọn bài, Silent Night + LRC, tô từ kinetic, giữ bài khi ra sân/vào lại phòng, font đã nạp, reduced-motion và không tràn ngang. `tree-card` kiểm tra nút 44 px, card 1080 × 1350, 3 tông, sửa tiêu đề/lời nhắn + `noel-tree-card-v1`, sao chép + dự phòng, lưu PNG, reduced-motion, 3 khung, Esc trả focus. `tools/ds-audit.mjs` kiểm tĩnh token/tương phản/focus/z-index/vùng chạm; kết quả thật của các lần chạy do lead ghi trong `artifacts/`. |
| P2 | Độ phủ | Các phép đo DOM và PNG không đánh giá được cảm nhận về màu sắc, nét chữ, độ khớp nhạc hoặc cách đọc của trình đọc màn hình. Khi phát hành lớn, kiểm tra thêm Safari/iOS, Firefox, bàn phím ảo, chia sẻ hệ thống và điện thoại thật. Chưa có kiểm thử trên thiết bị thật cho WebGL yếu, cảm ứng đa điểm hoặc trình đọc màn hình. |

## Nội dung và lưu trữ

Nút **Viết thiệp của bạn** chỉ có trong phòng quà, sau phần mở đầu. Trình chỉnh có tên người gửi/nhận, chữ ký, mười lời dẫn, sáu tiêu đề/lời chúc, tên/nghệ sĩ/địa chỉ nhạc và lệch lời. Xem trước đủ sáu thiệp rồi chọn **Áp dụng và lưu**. Khôi phục mặc định chỉ thay bản xem trước, cần áp dụng để lưu. Có thể xuất/nhập tệp `.noel` định dạng văn bản có phiên bản; nội dung sai không thay bản hiện có.

`src/config.rs` chứa cấu trúc và giới hạn: tên 80 ký tự, chữ ký 120, mỗi lời dẫn 300, tiêu đề 100, mỗi lời chúc 1.200, tổng dữ liệu mã hóa tối đa 24 KB. Mặc định lấy tập trung từ `src/model/`. Văn bản được render an toàn bởi Yew, không chèn HTML. Nhạc ngoài chỉ nhận địa chỉ HTTPS công khai; người nhận cần truy cập được địa chỉ đó.

Ứng dụng dùng các khóa localStorage `noel-content-v1` (nội dung đã áp dụng), `noel-tree-v1` (thiết kế cây đã hoàn tất), `noel-favorite-species-v1` (loài cây đánh dấu yêu thích), `noel-tree-card-v1` (mẫu card cây thông: tiêu đề, lời nhắn, tông màu), `noel-room-decor-v1` (bố cục trang trí phòng, tối đa 60 món), `noel-snowman-v1` (dáng người tuyết), `noel-snowman-card-v1` (mẫu card kỉ niệm: tiêu đề, lời nhắn, tông màu), `noel-snowman-stats-v1` (số card đã tạo), `noel-snowball-best-v1` (kỷ lục ném tuyết), `noel-outdoor-stars-v1` (sáu sao đã tìm), `noel-aurora-wishes-v1` (tối đa 8 lời ước), `noel-keepsakes-v1` (ảnh, thư, điều ước), `noel-opened-gifts-v1` (quà đã mở) và `noel-volume-v1` (âm lượng bài hát). Riêng lựa chọn bài hát trong phòng nằm ở `sessionStorage['noel-room-track-v1']` (chỉ số bài, xóa khi rời phòng về màn đầu). Dữ liệu phòng, cây, người tuyết, card và sân tuyết chỉ nằm trên trình duyệt này, không đi kèm liên kết thiệp, tệp `.noel` hay ảnh xuất; mọi giá trị đọc lên đều được kiểm tra id, tọa độ, kích thước và làm sạch trước khi dùng.

Hiệu ứng âm thanh trong phòng mặc định tắt. Phim mở đầu và hộp quà luôn bật hoạt ảnh. Khi vào phòng, thiệp dùng lựa chọn ở Kỷ niệm → Âm và hình (`noel-motion-v1`) hoặc cài đặt hệ điều hành nếu chưa lưu. Máy tối đa 2 luồng/2 GB RAM hoặc bật tiết kiệm dữ liệu giảm hiệu ứng phụ. Giá trị `noel-effects-v1` từ bản cũ được bỏ qua. Khi lưu bị chặn, ứng dụng tiếp tục chạy tạm và báo đúng trạng thái. **Gói lại quà** bắt đầu lượt mới, giữ nội dung, kỷ niệm và thiết kế cây.

Liên kết tạo theo địa chỉ đang mở, nội dung nằm ở fragment `#card=…`, không cần backend hay upload. Người có link đọc được nội dung; nhạc và tệp lời chọn từ máy không tự đi kèm. Link từ localhost chỉ dùng được trên máy đó. Áp dụng nội dung xóa fragment để bản local không bị link cũ ghi đè sau khi tải lại. Các nền tảng chat chỉ thấy metadata và hình mặc định; fragment không tạo preview cá nhân. Dự án không tự đăng nội dung hay gửi liên kết cho ai.

Thanh tua dùng chuột, chạm và phím mũi tên/Home/End. Lời nhạc hiển thị kinetic theo từ: câu hiện tại dùng font Playfair Display, từ đã đọc sáng gradient vàng–kem–hồng kèm nhịp lấp lánh ngắn, câu trước/sau hiện mờ hai bên; đây là hiệu ứng trình bày (`docs/LYRICS-KINETIC.md`). Nhập LRC dạng `[00:12.34]Lời bài hát`, nhiều mốc câu, tag metadata và `[offset:500]` theo mili giây. Enhanced LRC dạng `[00:12]<00:12>Xin <00:12.80>chào` cho phép sáng từ theo mốc riêng. Mốc từ cần tăng dần, nằm trong câu; dữ liệu lỗi không thay lời đang dùng. Lời mặc định của Dáng Xinh giữ mốc câu cũ, **chưa căn nghe lại**; không bịa timestamp từng từ — với LRC thường, thời lượng câu được chia đều cho các từ để tô sáng (nhịp ước lượng). Silent Night có 17 câu tiếng Anh, mốc đặt theo cụm hát của bản thu (không phải bản chép lời chính thức; xem `assets/audio/ATTRIBUTION.md`). Chỉnh lệch âm để hiện sớm, dương để hiện muộn. LRC tự chọn chỉ tồn tại trong lần xem hiện tại.

Nút **❄ Kỷ niệm** ở xưởng và phòng mở ba mục, trên điện thoại nút chỉ hiện hình bông tuyết.

- **Ảnh và thư** lưu tối đa ba ảnh JPG, PNG, WebP mỗi tệp tối đa 8 MB. Trình duyệt thu ảnh về cạnh dài tối đa 800 px rồi lưu JPEG cùng chú thích, thư và điều ước vào `noel-keepsakes-v1`. Dữ liệu được lưu riêng khi bấm **Lưu và treo lên cây**, kể cả khi sau đó hủy sửa cây. Người có cùng hồ sơ trình duyệt có thể đọc các kỷ niệm này. Chọn **Gỡ**, xóa nội dung chữ rồi lưu để xóa. Ảnh và thư riêng không đi kèm liên kết, `.noel` hay PNG xuất ra.
- **Cầu tuyết** hiện lời ước khi chạm. Có thể cho phép lắc trên điện thoại hỗ trợ cảm biến chuyển động trong ngữ cảnh an toàn. Đóng bảng hoặc đổi mục sẽ ngắt cảm biến.
- **Âm và hình** bật tiếng nền, chỉnh âm lượng hiệu ứng riêng, nghe hộp nhạc hoặc ẩn điều khiển để ngắm cây. Nút **Trở lại** và Escape thoát chế độ ngắm. Khi trình duyệt thiếu API toàn màn hình, chế độ ngắm vẫn hoạt động trong cửa sổ.

**Decor my tree** trên thanh đầu phòng mở lại cây đã lưu. Chọn hoàn tất để áp dụng; Esc/nút đóng giữ thiết kế trước đó. Thiết kế được lưu riêng trên trình duyệt này, không đi kèm liên kết thiệp hoặc tệp `.noel`. Định dạng `tree-v2` thêm loại tán, vẫn đọc cây `tree-v1` cũ và giữ dáng, màu, đồ treo, tên; khóa localStorage tiếp tục là `noel-tree-v1`. Bộ đồ trang trí có 12 lựa chọn (7 bộ cũ giữ nguyên chỉ số; thêm Vườn kẹo ngọt, Rừng nhỏ, Biển băng, Cực quang và bộ thứ 12 — chỉ số 11 — “Kho 200 mẫu” trộn đủ 200 mẫu trong 29 kiểu mô hình); số món treo (12–60) chỉnh được với mọi bộ. Cây trong xưởng và trong phòng có cực quang, tàu gỗ, 6 quà trang trí quanh gốc và quà treo 3D vật lý; bấm **Tạo card** để mở card cây thông (mẫu lưu ở `noel-tree-card-v1`, không đi kèm `.noel`). Dữ liệu sai phiên bản/ngoài giới hạn dùng cây mặc định. Nếu trình duyệt chặn lưu, cây vẫn dùng được trong lần xem hiện tại và có thông báo.

## Lưu và chia sẻ ảnh

Mỗi lời chúc có **Lưu ảnh thiệp** và **Chia sẻ thiệp**; đoạn kết có ảnh tổng hợp sáu lời chúc. Canvas tạo PNG rộng 1.080 px, tự tăng chiều cao theo chữ. Đợi font cục bộ trước khi xuất, ngắt dòng dài và giữ dấu tiếng Việt. Thiệp xuất chỉ chứa nội dung và trang trí riêng, không có điều khiển trang hoặc ảnh từ URL ngoài nên không phụ thuộc CORS. Nếu Web Share với tệp không có hoặc thất bại, tải ảnh để chia sẻ thủ công; hủy bảng chia sẻ được báo là hủy. Trình duyệt vẫn quyết định thư mục tải/quyền chia sẻ.

## Cấu trúc và tài nguyên

- `src/main.rs` + `src/app/` quản lý cảnh, chuyển cảnh, toast và trình phát nhạc dùng chung.
- `intro.rs` + `src/intro/`, `art.rs`: phim mở đầu rồi giữ hộp quà 1,65 s, Tiny SVG và làng mùa đông. `assets/khe-uoc*.js`, `assets/audio/khe-uoc.*` và `khe-uoc.css` là phim “Khế ước”; chi tiết ở `docs/KHE-UOC.md`.
- `design-system.css`, `docs/DESIGN-SYSTEM.md`, `docs/GUI-AUDIT.md`, `tools/ds-audit.mjs`: hệ thống thiết kế Aurora & Clay (token `--ds-*`, tương phản, focus, vùng chạm 44 px, z-index, motion) và kiểm tra tĩnh.
- `room.rs` + `src/room/`, `tree.rs` + `src/tree/`, `snow.rs`: điều phối quà/dialog/finale, tương tác cây + nút HTML và tuyết.
- `decor.rs`, `tree_design.rs`: xưởng sáu bước, bộ lựa chọn (8 phối màu, 12 dáng, 24 loài, 12 bộ đồ trang trí), dữ liệu có phiên bản (`tree-v2`, đọc `tree-v1`) và validation. `src/decor/panels.rs` + `controls.rs` dựng bước “Treo đồ trang trí” với thanh trượt `ornament_count` 12–60 luôn hiện; `src/decor/footer.rs` có nút `#decor-card-open`.
- `crown.rs`, `foliage.rs`, `tree_render.rs`: Rust tính biên dạng 12 tán cây, cành, thân, lá kim, sương giá và sáu móc treo quà. `gift_layout.rs` chiếu tọa độ và tách vùng chạm khi các món quà chồng lên nhau. `tree_render.rs` gọi cầu JavaScript `globalThis.__noelBridge` (qua `js_sys`, không còn `extern`/inline JS); `assets/rust-bridge.js` gộp `assets/tree-bridge.js` (dẫn lại `src/tree_scene.js`) và `assets/export-bridge.js` (tải văn bản, sao chép liên kết, xuất card). `src/tree_scene.js` giữ thông số loài, bề mặt đặt đồ trang trí, ánh LED, WebGL/Canvas2D, chuyển động, phục hồi context và xuất ảnh cây; Trunk sao chép nó vào `dist/src/tree_scene.js` qua `data-target-path="src"`. Từ 25/12/2026 tệp còn chứa kho **200 mẫu trang trí** (`TREE_ORNAMENTS`, 29 kiểu mô hình, 12 bộ `TREE_ORNAMENT_PACKS`, công bố qua `window.__treeCatalog`), lớp hiệu ứng `.tree-fx` (cực quang, 4 dải, 2 sóng, 14 sao, tàu gỗ 2 lớp sau/trước canvas, 6 quà trang trí quanh gốc) và `createGiftPhysics` cho 6 quà treo 3D (CSS trong `tree-fx.css`); `src/tree/gifts.rs` dựng markup quà 3D và bỏ số 1..6 trên badge. Chi tiết ở `docs/TREE-FX.md`.
- `assets/tree-card.js` + `tree-card.css`: card cây thông 1.080 × 1.350 (3 tông Cực quang, Ca cao, Đêm sao; sửa tiêu đề/lời nhắn; lật lấp lánh; sao chép ảnh + dự phòng tải PNG; lưu PNG; `window.__treeCard`; `localStorage['noel-tree-card-v1']`), tài liệu `docs/TREE-CARD.md`.
- `assets/winter.js` quản lý ảnh, thư, cầu tuyết, Tiny và chế độ ngắm cây. `assets/winter-audio.js` tạo âm thanh bằng Web Audio. `winter.css` nối màu của bộ phối với xưởng, phòng và các bảng điều khiển.
- `outdoor.rs`, `outdoor.css`, `assets/outdoor.js`: cảnh sân tuyết và các thẻ nội dung; `assets/aurora.js` vẽ cực quang, sao, sao băng trên canvas; `assets/outdoor-fx.js` vẽ tuyết rơi và đốm lấp lánh (tôn trọng `data-motion="reduce"`). Ảnh nền là `assets/outdoor-landscape.svg`, cửa gỗ là `assets/room-door.svg` — đều là SVG tự vẽ.
- `assets/snowman.js` + `snowman.css`: bộ điều khiển xưởng người tuyết; `assets/snowman-engine.js` chọn engine, `assets/snowman-webgl.js` là trình dựng WebGL1 với shader riêng, `assets/snowman-geometry.js`, `assets/snowman-parts-body.js`, `assets/snowman-parts-outfit.js` dựng các lưới rời, `assets/snowman-fallback.js` là bản Canvas2D dự phòng, `assets/snowman-unlocks.js` giữ API tương thích và đọc tiến trình chơi cho việc chấm điểm (mọi món luôn chọn được, không có khoá) và `assets/snowman-card.js` vẽ card kỉ niệm 1.080 × 1.350. Hợp đồng nội bộ ở `docs/SNOWMAN-ENGINE-CONTRACT.md`.
- `assets/snowball.js` tự gắn vào thẻ trò chơi ném tuyết và tự chèn CSS của nó; gồm chế độ vô tận theo đợt, boss Tuyết tinh mỗi 4 đợt, Phép tuyết, sự kiện xoay vòng `meteor → blizzard → aurora → santa`, nút phóng to `#snowball-expand` (popover top-layer, khoá cuộn, Esc) và API debug `__snowball`. `assets/room-models.js` gộp `assets/models-furniture.js`, `models-lighting.js`, `models-textiles.js`, `models-decor.js`, `models-festive.js` (44 mẫu SVG mỗi nhóm). `assets/room-decor-state.js`, `assets/room-decor.js`, `room-decor.css` là trạng thái, giao diện và style của xưởng căn phòng. Hợp đồng tích hợp chung ở `docs/WINTER-EXPANSION-CONTRACT.md`; `tools/check-models.mjs` kiểm tra catalog mẫu.
- `decor.css`: bố cục xưởng vừa màn hình, khung xem, bộ lựa chọn và giao diện điện thoại/màn ngang thấp.
- `player.rs` + `src/player/` (`lyrics_view.rs` hiển thị lời kinetic theo từ, `track.rs` chọn bài đóng gói, `card.rs`, `settings_view.rs`, …), `lyrics.rs`: audio, seek và parse/đồng bộ lời. `src/model/music.rs` giữ `BUNDLED_TRACKS` (Dáng Xinh mặc định + Silent Night) và nhúng lời LRC Silent Night; `assets/audio/silent-night.mp3` + `.lrc` + `ATTRIBUTION.md`; bộ chọn `#room-track-select` lưu trong `sessionStorage['noel-room-track-v1']`. Hai font OFL mới `assets/fonts/DancingScript-Variable.ttf` và `assets/fonts/PlayfairDisplay-Variable.ttf` (kèm file giấy phép) khai báo `--lyric-script`/`--display-sparkle` trong `assets/fonts/fonts.css`; chi tiết ở `docs/LYRICS-KINETIC.md`.
- `config.rs`, `settings.rs` + `src/settings/`, `export.rs`: nội dung, cá nhân hóa/liên kết và xuất ảnh. `src/radio.rs` + `src/radio/` chứa 259 bản thu; `src/model.rs` + `src/model/` chứa dữ liệu gốc.

- `design-system.css` (nạp trước `styles.css`), `room.css`, `player.css`, `story.css` (CSS cũ còn nạp nhưng không còn trang chuyện), `khe-uoc.css`, `tree-fx.css`, `tree-card.css`, `share.css`, `motion.css` và `a11y.css` điều khiển từng phần giao diện. CSS của player được nhúng qua Rust. `assets/` chứa nhạc (`dang-xinh.mp3`, `audio/silent-night.mp3`), hình và phông chữ kèm giấy phép (`assets/fonts/LICENSE-*.txt`, `assets/audio/ATTRIBUTION.md`).
- Khi push lên `main`, GitHub Actions kiểm tra Rust, build Trunk, gắn mã commit vào phiên bản cache của `sw.js` và triển khai GitHub Pages. `target/`, `dist/` và `artifacts/` được tạo lại khi build hoặc kiểm thử.

## Nhạc cho mùa Giáng sinh 2026

Đối chiếu lần cuối: **24/12/2026**. `NOEL_TRACKS` trong `src/model/tracks.rs` hiện có **42 mục gợi ý** (liên kết tìm kiếm YouTube, không nhúng bản thu). `src/radio/` có **259 bản thu giấy phép mở** lấy từ các danh mục audio Giáng sinh trên Wikimedia Commons (Public domain, CC0, CC BY, CC BY-SA); mỗi mục lưu tác giả, giấy phép, liên kết giấy phép và trang nguồn Commons. Nút **Phát** truyền trực tiếp từ `upload.wikimedia.org` nên cần mạng; nguồn có thể thay đổi hoặc gỡ tệp. Đây là bản ghi do cộng đồng tải lên, không phải bản thu chính thức của nghệ sĩ.
**42 mục**: 30 mục cũ được giữ nguyên (20 mục gốc + 10 mục bổ sung đợt trước)
và **12 mục mới** (8 mục tiếng Việt/người Việt, 4 mục quốc tế 2026 được gắn rõ
nhãn `QUỐC TẾ 2026`).

Đây là danh sách gợi ý nghe thủ công, **không phải bảng xếp hạng** và không có
số liệu thứ hạng, lượt phát hay mức độ "viral" nào được tuyên bố. Trang không
đóng gói, tải về hay tự động phát bất kỳ bản thu nào trong danh sách này; nút
"Nghe" chỉ mở trang kết quả tìm kiếm YouTube ở tab mới khi người dùng bấm, và
kết quả trả về có thể là bản cover hoặc bản đăng lại không chính thức. Muốn
nghe ngay trong thiệp, hãy dùng "Tùy chỉnh" để chọn tệp nhạc bạn có quyền sử
dụng trên máy.

Nhãn của 12 mục mới: `MỚI 2026` (Thế giới này sẽ dịu dàng với em, ĐÊM NOEL),
`NOEL REMIX 2026` (MERRY CHRISTMAS!), `R&B · POP` (This Christmas),
`GIÁNG XUÂN` (Phố Vui Giáng Sinh), `SÁNG TÁC MỚI` (ba bài của Võ Thanh Phụng)
và `QUỐC TẾ 2026` (bốn mục quốc tế). Đây là nhãn mô tả nguồn gốc/thể loại, không
phải thứ hạng.

### 12 mục bổ sung (đối chiếu 23/12/2026)

#### Nhạc Việt / nghệ sĩ người Việt

- **Thế giới này sẽ dịu dàng với em — Kai Đinh, MIN & Hoàng Tôn (2026):**
  [Saobiz, 8/12/2026](https://saobiz.vn/kai-dinh-min-va-hoang-ton-gui-loi-chuc-diu-dang-den-khan-gia-mua-giang-sinh/),
  [Vietnam.vn (bản tiếng Anh)](https://www.vietnam.vn/en/kai-dinh-min-va-hoang-ton-tang-qua-giang-sinh-som-den-khan-gia).
  Nguồn ghi ca khúc phát hành tối 8/12/2026, nối tiếp loạt sản phẩm Giáng sinh
  của Kai Đinh (EP *mùa ôm ôm* 2025 đã có 5 bài trong 30 mục cũ). Chưa có nguồn
  về thứ hạng.
- **ĐÊM NOEL — Vương Thảo Như (2026):**
  [Spotify — trang nghệ sĩ Vương Thảo Như](https://open.spotify.com/artist/1ruQrJocanyz4N7TQYN5nf)
  (hiển thị *ĐÊM NOEL 2026* và đĩa đơn *ĐÊM NOEL (Song ca)*, 2026).
- **MERRY CHRISTMAS! — Em Như · Vương Thảo Như (2026):**
  [bài đăng trên trang Em Như](https://www.facebook.com/61587773833496/posts/122133068475259127/),
  [bài đăng trên YouTube](https://m.youtube.com/post/UgkxLqCwIri_TcBlV_cO0CWNKf4Uly2jZ5h6).
  Nguồn giới thiệu *MERRY CHRISTMAS!* nằm trong tuyển tập Noel Remix 2026 gồm 6
  sáng tác mới. Trang chính thức dùng tên "Em Như" kèm hashtag Vương Thảo Như;
  danh sách ghi cả hai để người nghe dễ tìm.
- **This Christmas — JYT (2026):**
  [Apple Music — This Christmas (Single), 2026](https://music.apple.com/us/album/this-christmas-single/6831737871),
  [Spotify](https://open.spotify.com/intl-vi/track/055Yy76UP5HAgTt8X0GN1C).
  Nguồn chỉ xác nhận đây là đĩa đơn Giáng sinh 2026; không có dữ liệu thứ hạng
  hay lượt nghe tại Việt Nam.
- **Phố Vui Giáng Sinh — Phan Hằng · Soong Music (2026):**
  [Gaana — phát hành 6/12/2026](https://gaana.com/album/ph-vui-ging-sinh),
  [Facebook Soong Music — Phố Vui Giáng Sinh](https://www.facebook.com/soongmusic/videos/christmas-song-2026-soongmusic-phanhangmusic-phovuigiangsinh/2471590620315643/).
  Sản phẩm của Phan Hằng và nhóm sáng tác/hoà âm độc lập Soong Music; không phải
  bản phát hành của nhãn lớn và chưa có số liệu thị trường.
- **Giáng Sinh Mình Có Nhau — Võ Thanh Phụng (2026):**
  [YouTube](https://www.youtube.com/watch?v=EUEIWACYemQ),
  [Facebook tác giả](https://www.facebook.com/vo.thanh.phung.929577/videos/1180584104306116/).
- **Hẹn Em Đêm Giáng Sinh — Võ Thanh Phụng (2026):**
  [YouTube](https://www.youtube.com/watch?v=r3k7Iq_AH1Y).
- **Giáng Sinh Trao Yêu Thương — Võ Thanh Phụng (2026):**
  [YouTube](https://www.youtube.com/watch?v=zj4PszBZYnc).
  Ba bài của Võ Thanh Phụng là sáng tác độc lập đăng trên kênh YouTube cá nhân
  (lượt xem còn rất khiêm tốn, chỉ vài chục đến vài trăm lượt tại thời điểm
  đối chiếu). Chúng được ghi nhận đúng bản chất là "sáng tác mới 2026, kênh
  nhỏ, nghe thử" — không phải ca khúc thịnh hành.

#### Quốc tế 2026 (gắn nhãn `QUỐC TẾ 2026` để phân biệt với nhạc Việt)

Nguồn chung: [Tuổi Trẻ, 23/12/2026 — "Nhạc Giáng sinh 2026 sôi động với Lisa
BlackPink, Lana Del Rey, Olivia Rodrigo…"](https://tuoitre.vn/nhac-giang-sinh-2026-soi-dong-voi-lisa-blackpink-lana-del-rey-olivia-rodrigo-100261223102553871.htm).

- **Calico Christmas — Lana Del Rey (2026):** ca khúc Giáng sinh đầu tiên của
  Lana Del Rey, phát hành ngày 3/12/2026 theo Tuổi Trẻ; chưa có nguồn về thứ
  hạng.
- **take me home (4 christmas) — Olivia Rodrigo (2026):** một trong hai sáng
  tác Giáng sinh đầu tay của Olivia Rodrigo trong tháng 12/2026, có MV riêng
  (Tuổi Trẻ); chưa có nguồn về thứ hạng.
- **Christmas Came Early — LISA (BLACKPINK) (2026):** ca khúc pop được LISA
  giới thiệu lần đầu ở phần encore đêm diễn *Viva La Lisa* tại Las Vegas (Tuổi
  Trẻ).
- **Christmas Wonderland — Ava Max (2026):** bản dance-pop nối tiếp
  *Christmas Without You* (2020) và *1 Wish* (2024), theo Tuổi Trẻ.

### 30 mục cũ (giữ nguyên)

Hai mươi mục đầu và mười mục bổ sung đợt trước vẫn giữ nguyên tiêu đề, nghệ sĩ,
nhãn và ghi chú; metadata của các bản thu cũ chưa được kiểm chứng lại toàn bộ
trong lần đối chiếu này. Nguồn của 10 mục bổ sung đợt trước:

- **Xmas Suy — Kai Đinh, SIVAN & Hngle (2025):**
  [Tuổi Trẻ, 10/12/2025](https://tuoitre.vn/mot-mua-giang-sinh-am-ap-voi-ep-mua-om-om-tu-kai-dinh-20251210115743986.htm),
  [Spotify](https://open.spotify.com/track/4Ktt8c7KiaC4n41LEzOv1R).
- **Giáng Sinh Có Ai Chưa — Thế Anh Shinichi (2024):**
  [Spotify](https://open.spotify.com/intl-vi/track/1MuDUqYVbV7sJgbCAZVbgt),
  [AllMusic, phát hành 12/12/2024](https://allmusic.com/album/release/gi%C3%A1ng-sinh-c%C3%B3-ai-ch%C6%B0a-mr0006681750).
- **Mùa Đông Yêu Thương — Khởi My, Kelvin Khánh, Bảo Thạch & Phục Phạm:**
  [MV YouTube](https://www.youtube.com/watch?v=mLPYYH12SXY).
- **Lời Chúc Giáng Sinh — Huỳnh Gia Tuấn:**
  [Nhac.vn](https://nhac.vn/bai-hat/loi-chuc-giang-sinh-huynh-gia-tuan-sonjeJ7).
- **Giáng Sinh Ấm Áp — Ron Vinh, Tịnh Uyên & Khánh Linh:**
  [VOV, 24/12/2021](https://vovlive.vn/giang-sinh-am-ap-f31993.html).
- **Ô Noel Lại Về; Đêm Nay Noel Về; Dư Âm Mùa Giáng Sinh; Ông Già Noel Ơi;
  Ông Già Noel Vui Tính:**
  [Tổng hợp bài hát mùa lễ 2026, mục 6–7](https://www.thegioididong.com/hoi-dap/bai-hat-giang-sinh-hay-nhat-1603130).
  Tên nhạc sĩ được ghi rõ là tác giả; người nghe tự chọn bản thể hiện.

### Lời bài hát mặc định ("Dáng Xinh")

- `LYRICS` trong `src/model/lyrics.rs` có 92 mốc câu của bài mặc định "Dáng Xinh"
  (Low G · Trungng), đi cùng `LYRIC_OFFSET = -1.0`; cả hai được giữ từ bản cũ
  và **chưa được xác minh lại bằng cách nghe từng câu**.
- Các mốc thời gian giữ nguyên, tăng dần và nằm trong thời lượng bài; không
  thêm, bớt hay dịch mốc khi chỉnh chữ.
- Lần rà soát 23/12/2026 đối chiếu các cụm lặp với bản lời hiển thị trên
  [Spotify](https://open.spotify.com/track/6JSMRJri3rKVc9PuB9em15) và
  [Musixmatch](https://www.musixmatch.com/lyrics/Low-G-16/D%C3%A1ng-Xinh) và chỉ
  sửa "U la trời" thành "U là trời" cho khớp lần xuất hiện trước trong cùng bài;
  "Oắn đờ phùn" và "Gẻmany" được giữ nguyên theo bản lời đang lưu hành.
- Người dùng vẫn có thể nhập tệp LRC riêng trong trình phát; định dạng và cách
  phân tích trong `src/lyrics.rs` không thay đổi.

### Bài hát đóng gói thêm & font lấp lánh (đợt 25/12/2026)

- **Silent Night** — The Singing Sergeants · United States Air Force Band (1990),
  `assets/audio/silent-night.mp3` (115,91 giây, 320 kbps). Nguồn Wikimedia Commons,
  **Public Domain tại Hoa Kỳ** (tác phẩm/lời hết thời hạn bảo hộ; bản thu của nhân viên
  Liên bang Hoa Kỳ, 17 U.S.C. § 105). Chi tiết tác giả, URL nguồn và SHA-1 ở
  `assets/audio/ATTRIBUTION.md`. Lời LRC (`silent-night.lrc`, 17 câu tiếng Anh của John
  F. Young, 1859 — public domain) được nhúng trong WASM qua `SILENT_NIGHT_LRC`; mốc đặt
  theo cụm hát/năng lượng bản thu, **không phải bản chép lời chính thức** và có thể tinh
  chỉnh trong tệp. `BUNDLED_TRACKS` trong `src/model/music.rs` đặt bài này ở chỉ số 1
  sau Dáng Xinh; `#room-track-select` trong thẻ nhạc đổi bài, lưu lựa chọn trong
  `sessionStorage['noel-room-track-v1']` (giữ khi ra sân rồi vào lại phòng, xóa khi về
  màn đầu). Không cắt ghép, không xử lý lại âm thanh, không tải lên lại máy chủ Wikimedia.
- **Font OFL 1.1:** `Dancing Script` (variable, `--lyric-script`, câu hướng dẫn) và
  `Playfair Display` (variable, `--display-sparkle`/`--ds-font-sparkle`, câu hát kinetic).
  Tệp trong `assets/fonts/` kèm `LICENSE-dancingscript.txt` / `LICENSE-playfairdisplay.txt`,
  khai báo `@font-face` `font-display: swap` trong `assets/fonts/fonts.css`; không gọi
  Google Fonts/CDN khi chạy. Chi tiết hiển thị lời ở `docs/LYRICS-KINETIC.md`.
- Không tải, không nhúng bản thu hay lời bài hát “Khế ước” (The Flob / CHIN); phim mở
  đầu dùng nhạc và lời nguyên bản của dự án (`docs/KHE-UOC.md`).

### Lưu ý khi cập nhật tiếp

- Giữ đủ 42 mục, tiêu đề không trùng, 30 mục đầu giữ nguyên nội dung; chỉnh 12
  mục mới phải cập nhật đồng thời `src/model/tracks.rs` và tệp này.
- Không thêm tuyên bố "hot", "viral", "Top 200", thứ hạng Spotify/TikTok hay
  BPM nếu không có nguồn kiểm chứng được; các tuyên bố đó đã bị gỡ khỏi danh
  sách.
- Chỉ ghi điều có trong nguồn đã dẫn; tránh nhận xét chủ quan như "giọng trong
  trẻo" hay "phong cách Americana" khi chưa có nguồn.
- Bài hát cũ giữ năm cũ hoặc "quen thuộc"; không gắn nhãn sáng tác mới 2026 cho
  sản phẩm phát hành trước đó.
- Không tải hay đóng gói bản thu từ danh sách gợi ý; không thay đổi bài đang phát trong phòng.
- Khi thêm mục mới, ghi rõ nguồn vào tệp này và giữ nhãn trung thực (ví dụ
  `MỚI 2026`, `SÁNG TÁC MỚI`, `QUỐC TẾ 2026`).

## Cành và lá kim — nguồn tham khảo

Yêu cầu cập nhật: tán cây phải đọc được như cây thông, có cành phân nhánh và từng lá kim rõ nét; có nhiều kiểu lá thật trong mục **Tán lá**. Tra cứu ngày 2026-12-05. Hình cây trong ứng dụng được dựng bằng geometry cục bộ, không tải ảnh hoặc tài nguyên của các nguồn dưới đây.

| Loại trong xưởng | Đặc điểm dùng để dựng | Tài liệu thực vật |
| --- | --- | --- |
| Thông Nordmann | *Abies nordmanniana*: lá dẹt, xanh bóng, hai dải trắng ở mặt dưới; lá trên ngắn hơn và hướng về đầu nhánh. Tán đầy, các nhánh con xòe tương đối phẳng. | [NC State — Nordmann fir](https://plants.ces.ncsu.edu/plants/abies-nordmanniana/) |
| Thông Fraser | *Abies fraseri*: kim dẹt ngắn, mặt dưới bạc, cành mọc theo vòng quanh thân. Dùng nhánh cong hướng lên và lá ngắn dựng hơn Nordmann. | [NC State — Fraser fir](https://plants.ces.ncsu.edu/plants/abies-fraseri/), [Christmas Tree Species](https://content.ces.ncsu.edu/christmas-tree-species) |
| Vân sam Na Uy | *Picea abies*: kim ngắn có bốn mặt, mọc quanh nhánh; nhánh con có dáng rủ. Dùng kim tỏa theo góc quanh cành con thay cho hai hàng lá dẹt. | [NC State — Norway spruce](https://plants.ces.ncsu.edu/plants/picea-abies/) |
| Vân sam xanh | *Picea pungens*: kim cứng nhọn tỏa quanh thân nhánh, màu xanh lam tới bạc; tán hình tháp, đặc hơn. | [NC State — Blue spruce](https://plants.ces.ncsu.edu/plants/picea-pungens/) |
| Thông Scots | *Pinus sylvestris*: lá hơi xoắn, mọc từng đôi; thân/cành có sắc nâu cam. Dùng cùng một gốc cho mỗi đôi kim dài và các cụm lá thưa hơn nhóm fir/spruce. | [NC State — Scots pine](https://plants.ces.ncsu.edu/plants/pinus-sylvestris/) |
| Thông trắng | *Pinus strobus*: chùm năm lá dài, mềm và linh hoạt, màu xanh lam lục; cành mọc theo vòng. Dùng năm kim tỏa từ một gốc và uốn nhẹ, tán mềm hơn. | [NC State — Eastern white pine](https://plants.ces.ncsu.edu/plants/pinus-strobus/) |

Đối chiếu bổ sung: [University of Illinois Extension — Tree Species](https://extension.illinois.edu/christmas-trees/tree-species) và [National Christmas Tree Association — Tree Characteristics](https://christmastree.org/dnn/All-About-Trees/Tree-Characteristics).

Đây là mô hình trang trí được cách điệu từ đặc điểm thực vật, không phải bản tái tạo kích thước sinh học. Kim được phóng nhẹ để còn thấy được ở khung điện thoại. Mười hai lựa chọn dáng cây điều chỉnh bề rộng, tầng cành, kiểu xoắn, vòm, chân váy và tháp; 24 loài cây thay đổi chiều dài, cách mọc kim, hướng cành, độ rủ và màu tự nhiên. Các màu hồng/champagne/cực quang vẫn là phối màu trang trí.

Lá dùng các mặt tam giác kín, gân giữa, sắc độ từ gốc tới đầu và ánh bạc nhẹ mặt dưới; thân/cành có thể tích và che khuất theo độ sâu. Ánh đèn là lớp riêng. Canvas2D dự phòng dùng cùng gốc/đầu lá với nét lá thuôn hai mặt; ảnh PNG dùng toàn bộ cành và lá.
