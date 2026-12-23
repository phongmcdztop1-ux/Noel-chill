# Noël · sáu điều dịu dàng

Thiệp Giáng sinh chạy hoàn toàn trên trình duyệt, viết bằng Rust + Yew 0.23 và Trunk. Tiny kể mười lời dẫn và mở **Decor my tree** khi giới thiệu cây thông: người xem tự dựng cây 3D từ từng cành và lá kim qua sáu bước, rồi giữ quà 1,65 giây để vào phòng và mở sáu lời chúc trên cây vừa tạo. Nhạc mặc định là Dáng Xinh; giữ nguyên tài nguyên và nội dung gốc trong dự án.

## Chạy trên Linux / macOS

Cần Rust stable, target WebAssembly, Trunk 0.22.2. Không cần Node hay dịch vụ ngoài để chạy ứng dụng.

```sh
rustup target add wasm32-unknown-unknown
cargo install trunk --locked --version 0.22.2
trunk serve --release --address 127.0.0.1 --port 8080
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
NOEL_GPU=1 node tests/decor.mjs
NOEL_GPU=1 node tests/tree-render.mjs
NOEL_GPU=1 node tests/foliage.mjs
NOEL_GPU=1 node tests/solid-tree.mjs
NOEL_GPU=1 node tests/tree-gifts.mjs
NOEL_GPU=1 node tests/ui.mjs
NOEL_GPU=1 node tests/resilience.mjs
NOEL_GPU=1 node tests/responsive.mjs
NOEL_GPU=1 node tests/winter.mjs
NOEL_GPU=1 node tests/winter-baseline.mjs after
```

Chạy các script tuần tự vì dùng chung cổng CDP 9444. Script dùng profile Chrome riêng trên ổ đĩa trong `artifacts/` và xóa profile đó sau khi Chrome kết thúc; điều khiển chuột/phím/chạm bằng CDP, lưu báo cáo và screenshot ở `artifacts/`; không bật cờ ẩn thanh cuộn của Chrome. Bộ responsive kiểm tra bố cục vừa cả chiều rộng/cao không cần cuộn, đổi kích thước cùng trang theo cả hai chiều, ảnh tải đủ/giữ tỷ lệ/nằm trong khung, nửa đĩa sát đáy, lò sưởi, sáu vùng bấm quà riêng và chữ 200%. Đây là giả lập trình duyệt, không thay thế kiểm tra điện thoại thật, đọc màn hình hoặc nghe căn nhạc. Có thể đặt `CHROME_BIN` và `NOEL_URL` nếu đường dẫn/port khác. `NOEL_GPU=1` dùng ANGLE/OpenGL; mặc định tắt GPU để chạy được trong CI/container. FPS chỉ so sánh khi môi trường và chế độ GPU giống nhau.

## Nội dung và lưu trữ

Nút **Viết thiệp của bạn** chỉ có trong phòng quà, sau phần mở đầu. Trình chỉnh có tên người gửi/nhận, chữ ký, mười lời dẫn, sáu tiêu đề/lời chúc, tên/nghệ sĩ/địa chỉ nhạc và lệch lời. Xem trước đủ sáu thiệp rồi chọn **Áp dụng và lưu**. Khôi phục mặc định chỉ thay bản xem trước, cần áp dụng để lưu. Có thể xuất/nhập tệp `.noel` định dạng văn bản có phiên bản; nội dung sai không thay bản hiện có.

`src/config.rs` chứa cấu trúc và giới hạn: tên 80 ký tự, chữ ký 120, mỗi lời dẫn 300, tiêu đề 100, mỗi lời chúc 1.200, tổng dữ liệu mã hóa tối đa 24 KB. Mặc định lấy tập trung từ `src/model.rs`. Văn bản được render an toàn bởi Yew, không chèn HTML. Nhạc ngoài chỉ nhận địa chỉ HTTPS công khai; người nhận cần truy cập được địa chỉ đó.

Ứng dụng dùng các khóa localStorage `noel-content-v1` (nội dung đã áp dụng), `noel-tree-v1` (thiết kế cây đã hoàn tất), `noel-keepsakes-v1` (ảnh, thư, điều ước), `noel-opened-gifts-v1` (quà đã mở) và `noel-volume-v1` (âm lượng bài hát). Hiệu ứng âm thanh mặc định tắt. Hoạt ảnh mặc định bật; nút ở màn đầu hoặc Kỷ niệm → Âm và hình giảm chuyển động và lưu vào `noel-motion-v1`. Lựa chọn này điều khiển `data-motion` riêng, không tự lấy từ hệ điều hành. Máy tối đa 2 luồng/2 GB RAM hoặc bật tiết kiệm dữ liệu giảm hiệu ứng phụ. Giá trị `noel-effects-v1` từ bản cũ được bỏ qua. Khi lưu bị chặn, ứng dụng tiếp tục chạy tạm và báo đúng trạng thái. **Gói lại quà** bắt đầu lượt mới, giữ nội dung, kỷ niệm và thiết kế cây.

Liên kết tạo theo địa chỉ đang mở, nội dung nằm ở fragment `#card=…`, không cần backend hay upload. Người có link đọc được nội dung; nhạc và tệp lời chọn từ máy không tự đi kèm. Link từ localhost chỉ dùng được trên máy đó. Áp dụng nội dung xóa fragment để bản local không bị link cũ ghi đè sau khi tải lại. Các nền tảng chat chỉ thấy metadata và hình mặc định; fragment không tạo preview cá nhân. Khi triển khai, đổi `og:image` và `twitter:image` trong `index.html` sang URL tuyệt đối của ảnh preview trên domain thật. Dự án không tự đăng nội dung hay gửi liên kết cho ai.

## Nhạc, lời hát và điều khiển

Giữ món quà bắt đầu nhạc từ thao tác người dùng. Về intro sẽ dừng nhạc, bỏ tệp cục bộ và lần giữ tiếp theo phát lại bài được cấu hình từ đầu. Nút phát và trạng thái theo sự kiện audio thực. Đĩa than trang trí xoay liên tục, ảnh `character.png` rộng bằng đĩa, nằm phía trên và chỉ chồng nhẹ lên viền. Tệp cục bộ không lưu qua tải lại; URL được thu hồi khi thay bài/rời phòng. Lỗi tải, lỗi giải mã, định dạng không hỗ trợ và trình duyệt chặn phát được diễn đạt riêng.

Nút bánh răng **Tùy chọn nhạc** cạnh thanh tua mở âm lượng, chọn bài, nhập LRC, khôi phục nhạc và chỉnh lệch lời trong một cửa sổ riêng. Esc hoặc nút đóng trả focus về bánh răng. Thẻ nhạc chính co giãn cùng phòng; khi màn thấp chỉ giữ câu lời hiện tại để các điều khiển luôn có chỗ. Tên bài dài rút gọn bằng dấu ba chấm, có tên đầy đủ khi rê chuột; trạng thái nằm cùng hàng nhận diện để dành chỗ cho câu lời dài.

Thanh tua dùng chuột, chạm và phím mũi tên/Home/End. Lời nhạc xuất hiện theo cụm với chuyển động nghiêng/rung và ánh sao; đây là hiệu ứng trình bày. Nhập LRC dạng `[00:12.34]Lời bài hát`, nhiều mốc câu, tag metadata và `[offset:500]` theo mili giây. Enhanced LRC dạng `[00:12]<00:12>Xin <00:12.80>chào` cho phép sáng từ theo mốc riêng. Mốc từ cần tăng dần, nằm trong câu; dữ liệu lỗi không thay lời đang dùng. Lời mặc định giữ mốc câu cũ, **chưa căn nghe lại**; không bịa timestamp từng từ. Chỉnh lệch âm để hiện sớm, dương để hiện muộn. LRC tự chọn chỉ tồn tại trong lần xem hiện tại.

Tiny kể đủ mười lời dẫn; chạm vào Tiny/lời kể hoặc nhấn Enter/Space để đi tiếp. Câu thứ tám mở xưởng trang trí; hoàn tất hoặc đóng xưởng sẽ tiếp tục câu thứ chín. Cây: kéo ngang hoặc phím mũi tên, Home đặt lại góc, Space/nút dừng tự xoay. Trong xưởng có thể kéo cả dọc để nghiêng cây. Chuột/focus trong cây tạm dừng để bấm quà ổn định. Quà phía sau có viền nét đứt nhưng vẫn mở được, không có lớp khuất chặn vùng bấm. Sáu quà luôn nằm trên cây, không chuyển thành hàng rời: cây nhỏ xếp ba cặp trên các tầng cành để giữ vùng bấm 44×44 px không chồng nhau; cây lớn giữ vị trí chiếu theo góc xoay. Vuốt dọc không làm phòng trượt khỏi bố cục vừa màn hình. Thiết lập giảm chuyển động của hệ thống dừng tự xoay, hiệu ứng CSS và hạt chuyển động; cây vẫn vẽ lại khi bạn xoay bằng tay.

## Decor my tree

Từ bước đầu, chọn một trong tám bộ phối. Bộ phối giữ tên và dáng cây, đồng thời chọn sẵn màu phòng, tán, đèn, đồ treo, chân cây và thảm. Có thể đổi riêng từng lựa chọn. Tuyết trên đầu cành và tuyết đang rơi có công tắc riêng. Bước đồ treo cho phép kết hợp mười món thủ công với bộ châu và dây. Thiết kế có phần mở rộng `~winter~` gồm mã bộ phối, mười cờ đồ treo, tuyết đọng và kiểu thảm. Bản cũ mở nguyên trạng cho tới khi người dùng chọn thêm đồ.

Nút **❄ Kỷ niệm** ở xưởng và phòng mở ba mục, trên điện thoại nút chỉ hiện hình bông tuyết.

- **Ảnh và thư** lưu tối đa ba ảnh JPG, PNG, WebP mỗi tệp tối đa 8 MB. Trình duyệt thu ảnh về cạnh dài tối đa 800 px rồi lưu JPEG cùng chú thích, thư và điều ước vào `noel-keepsakes-v1`. Dữ liệu được lưu riêng khi bấm **Lưu và treo lên cây**, kể cả khi sau đó hủy sửa cây. Người có cùng hồ sơ trình duyệt có thể đọc các kỷ niệm này. Chọn **Gỡ**, xóa nội dung chữ rồi lưu để xóa. Ảnh và thư riêng không đi kèm liên kết, `.noel` hay PNG xuất ra.
- **Cầu tuyết** hiện lời ước khi chạm. Có thể cho phép lắc trên điện thoại hỗ trợ cảm biến chuyển động trong ngữ cảnh an toàn. Đóng bảng hoặc đổi mục sẽ ngắt cảm biến.
- **Âm và hình** bật tiếng nền, chỉnh âm lượng hiệu ứng riêng, nghe hộp nhạc hoặc ẩn điều khiển để ngắm cây. Nút **Trở lại** và Escape thoát chế độ ngắm. Khi trình duyệt thiếu API toàn màn hình, chế độ ngắm vẫn hoạt động trong cửa sổ.

Xem [TASKS.md](TASKS.md) để tra từng phần và [VALIDATION.md](VALIDATION.md) để đối chiếu kiểm tra. `tests/winter-baseline.mjs` đọc tải CPU toàn máy từ `/proc/stat` trên Linux.

Xưởng có sáu bước: chọn dáng, thêm tán lá, mắc LED, treo đồ trang trí, chọn đỉnh và đặt tên/chậu. Khung xem 3D thêm từng phần theo tiến độ; quay lại một bước vẫn giữ những phần đã dựng. Có bốn dáng cây và sáu kiểu cành/lá: Nordmann, Fraser, vân sam Na Uy, vân sam xanh, Scots và thông trắng. Mỗi loại khác cách mọc lá, chiều dài kim, hướng cành, độ rủ và màu tự nhiên; có mẫu cành lá cùng mô tả riêng trong mục **Tán lá**. Sáu sắc lá cho phép giữ màu tự nhiên hoặc phối màu trang trí. Xem đặc điểm và nguồn tra cứu trong [TREE_REFERENCES.md](TREE_REFERENCES.md).

Có bảy lựa chọn LED (kể cả tắt), bốn nhịp sáng, bảy bộ đồ treo, bốn lựa chọn dây trang trí, sáu đỉnh và bốn kiểu đế. Mỗi bộ phối cho phép chỉnh thêm độ đầy của tán, độ sáng, số đồ treo và tuyết.

**Decor my tree** trên thanh đầu phòng mở lại cây đã lưu. Chọn hoàn tất để áp dụng; Esc/nút đóng giữ thiết kế trước đó. Thiết kế được lưu riêng trên trình duyệt này, không đi kèm liên kết thiệp hoặc tệp `.noel`. Định dạng `tree-v2` thêm loại tán, vẫn đọc cây `tree-v1` cũ và giữ dáng, màu, đồ treo, tên; khóa localStorage tiếp tục là `noel-tree-v1`. Dữ liệu sai phiên bản/ngoài giới hạn dùng cây mặc định. Nếu trình duyệt chặn lưu, cây vẫn dùng được trong lần xem hiện tại và có thông báo.

Thân nâu và cành có thể tích; tán gồm các tầng bề mặt liền bên dưới từng lá kim có gân, mặt và sắc độ, để cây vẫn đặc khi thu nhỏ hoặc tắt đèn. Chậu, vành chậu, đất, dây, quả châu và đỉnh cây đều là bề mặt 3D đặc, không ghép từ hạt. Chỉ ánh LED dùng hạt sáng; tuyết rơi là hiệu ứng riêng có thể tắt. Renderer WebGL thuần dùng ba lượt vẽ (cành lá → chậu/đồ treo → LED/tuyết), có khử răng cưa và độ sâu; kéo độ đầy chọn nhóm lá trên GPU, đổi LED/đồ treo dùng lại phần cành lá. Canvas2D dự phòng cũng vẽ tán liền, lá kim, chậu và đồ treo từ cùng dữ liệu. Không dùng thư viện đồ họa hoặc tài nguyên tải ngoài.

Ở bước cuối, **Lưu ảnh cây** xuất PNG 1.200×1.600 cùng tên cây để giữ làm kỷ niệm. Cây được dựng lại ở độ phân giải đầy đủ khi lưu, kể cả từ khung xem nhỏ trên điện thoại. Khi mở xưởng hoặc thiệp, cây trong phòng tạm ngừng vẽ phía sau; giảm chuyển động của hệ thống giữ cây đứng yên và cho phép xoay bằng tay.

## Lưu và chia sẻ ảnh

Mỗi lời chúc có **Lưu ảnh thiệp** và **Chia sẻ thiệp**; đoạn kết có ảnh tổng hợp sáu lời chúc. Canvas tạo PNG rộng 1.080 px, tự tăng chiều cao theo chữ. Đợi font cục bộ trước khi xuất, ngắt dòng dài và giữ dấu tiếng Việt. Thiệp xuất chỉ chứa nội dung và trang trí riêng, không có điều khiển trang hoặc ảnh từ URL ngoài nên không phụ thuộc CORS. Nếu Web Share với tệp không có hoặc thất bại, tải ảnh để chia sẻ thủ công; hủy bảng chia sẻ được báo là hủy. Trình duyệt vẫn quyết định thư mục tải/quyền chia sẻ.

## Cấu trúc và tài nguyên

- `src/main.rs` quản lý cảnh, chuyển cảnh và trình phát nhạc dùng chung.
- `intro.rs`, `art.rs`: lời dẫn, giữ quà, Tiny SVG và làng mùa đông.
- `room.rs`, `tree.rs`, `snow.rs`: điều phối quà/dialog/finale, tương tác cây + nút HTML và tuyết.
- `decor.rs`, `tree_design.rs`: xưởng sáu bước, bộ lựa chọn, dữ liệu có phiên bản và validation.
- `tree_scene.js`, `tree_render.rs`: thân/cành và từng lá kim 3D WebGL/Canvas2D, ánh LED, chuyển động, phục hồi context và xuất ảnh cây; Rust gọi renderer qua wasm-bindgen.
- `assets/winter.js` quản lý ảnh, thư, cầu tuyết, Tiny và chế độ ngắm cây. `assets/winter-audio.js` tạo âm thanh bằng Web Audio. `winter.css` nối màu của bộ phối với xưởng, phòng và các bảng điều khiển.
- `decor.css`: bố cục xưởng vừa màn hình, khung xem, bộ lựa chọn và giao diện điện thoại/màn ngang thấp.
- `player.rs`, `lyrics.rs`: audio, seek và parse/đồng bộ lời.
- `config.rs`, `settings.rs`, `export.rs`: nội dung, cá nhân hóa/liên kết và xuất ảnh.
- `styles.css`: một hệ biến màu/kiểu chữ, bố cục, media query và container query. Intro và phòng cao bằng viewport động; tiêu đề có hàng riêng, nội dung trong `.room-content` tự chia chiều cao, không còn vùng cuộn `.room-scroll`. Bảng nhạc dài nằm thấp bên trái, lò sưởi chuyển vào vị trí cửa sổ cũ; cửa sổ nằm giữa ảnh cá nhân và cây thông. Trên màn nhỏ, thẻ nhạc/cảnh tự thu gọn; màn ngang thấp đặt điều khiển cạnh tên bài. Tường gạch mở rộng lên sát dưới thanh đầu trang, phủ toàn chiều ngang tới đáy phòng; độ đậm được giữ ở 0,78. Đĩa/ảnh ở đáy chồng vào cảnh phòng, player và footer nằm phía trước. Đường kính đổi theo chiều rộng và chiều cao cần cho cả ảnh lẫn nửa đĩa, không dùng giới hạn cố định 640 px. Cây Canvas giữ tỷ lệ; lò/cửa sổ/Tiny vừa khung theo cả hai chiều. Cửa sổ thiệp/tùy chọn dài có thể cuộn riêng để đọc đủ nội dung.
- `assets/`: nhạc, font có giấy phép, bìa, hình gốc và SVG. `album.jpg` là bìa nhỏ trong player. Đĩa than ở giữa mép dưới màn hình, chỉ lộ nửa vòng; ảnh `character.png` rộng bằng đường kính đĩa, giữ tỷ lệ 290:283 và độ trong suốt. Ảnh nằm phía trên, chỉ chồng 3,5% đường kính vào mép đĩa để vẫn thấy rõ nửa vòng bên dưới. Trên điện thoại ảnh lệch trái, cây bên phải có khoảng cách với ảnh để quà vẫn bấm được. Nếu tải ảnh chính thất bại, dùng `character-original.png` làm dự phòng. Tệp gốc này, `mẫu.html` và MP3 ở gốc được giữ nguyên làm nguồn; hai tệp ở gốc không được Trunk copy vào dist.

Không thêm dependency Rust/npm mới cho nâng cấp; chỉ bật feature web-sys có sẵn. Font TTF tự host để giữ đầy đủ dấu tiếng Việt; chưa có công cụ chuyển WOFF2 trong môi trường. Nhạc preload metadata; bìa 442×442 được dùng đúng kích thước hiển thị và xuất preview dùng tài nguyên local.

Repository: https://github.com/phongmcdztop1-ux/Noel-chill. Website: https://phongmcdztop1-ux.github.io/Noel-chill/. `.github/workflows/check.yml` kiểm tra mã; `pages.yml` build và triển khai khi push lên `main`. Kết quả kiểm tra lịch sử nằm trong [VALIDATION.md](VALIDATION.md). Lượt sửa hoạt ảnh 22/12/2026 có kiểm thử riêng `tests/intro-motion.mjs`; các suite cũ mô phỏng giảm chuyển động qua hệ điều hành cần được cập nhật sang công tắc `data-motion`. Xem [ANIMATION_UPGRADES.md](ANIMATION_UPGRADES.md) cho đề xuất và [MUSIC_SOURCES.md](MUSIC_SOURCES.md) cho nguồn nhạc.

### Cập nhật 22/12/2026

- Tiny giữ timeline nhảy qua các câu chuyện, có nút giảm chuyển động ở màn đầu.
- Mỗi lần bấm phát từ trạng thái tạm dừng đều đưa bài hát về giây 0.
- Danh sách 30 gợi ý Noel Việt mở tìm kiếm YouTube, không tự phát các bài đó trong thiệp.
- Các đoạn mô tả giảm chuyển động “của hệ thống” phía trên thuộc hành vi cũ; hiện công tắc trong ứng dụng điều khiển việc dừng hiệu ứng/tự xoay.

### Cập nhật 23/12/2026 · Tiny và bộ sưu tập cây

- Màn đầu ưu tiên Tiny ở giữa, lời thoại nằm dưới với số câu và hướng dẫn tiếp tục; màn ngang thấp dùng hai cột.
- 24 mẫu cây thuộc bốn nhóm, có nút lọc trong bước Tán lá. Kết hợp với bốn dáng tạo 96 tổ hợp dáng/loài. Sáu chỉ số loài cũ được giữ nguyên.
- Mỗi mẫu có thông số cành/lá riêng và dùng chung pipeline dựng mesh. Máy yếu/màn nhỏ giảm số mẫu lá và nhánh phụ; không phải cơ chế bảo đảm FPS.
- `node tests/species-geometry.mjs` kiểm tra hình học 96 tổ hợp và 24 cây chi tiết đầy đủ. `tests/tiny-collection.mjs` kiểm tra bố cục, bộ lọc, 24 preview và Canvas2D fallback qua Chrome CDP.
- [DESIGN_DIRECTION.md](DESIGN_DIRECTION.md) ghi rõ phần đã làm và ý tưởng cho các màn sau. Cây được cách điệu; không dùng làm tài liệu nhận diện loài.

### Theo chân Tiny · xưởng, phòng quà và album

- Tiny mang phong bì theo tên người nhận rồi dẫn tới cửa rừng. Vườn ươm có tìm kiếm
  kết hợp lọc nhóm; chọn cây sẽ thay lời giới thiệu trong xưởng.
- Trong phòng, chạm Tiny để đổi lời dẫn; sáu ngôi sao là lối mở quà bổ sung, dùng được
  bằng bàn phím. Album cuối đêm cho đọc lại từng điều ước, lưu ảnh hoặc gói lại quà.
- Nút **Nhảy theo nhạc** bật phân tích bass cục bộ tùy chọn, có ba cường độ. Dùng
  nhịp CSS khi trình duyệt thiếu `captureStream` hoặc phát nhạc từ nguồn khác origin.
  Công tắc giảm chuyển động ưu tiên hơn chế độ nhảy. Không có ghi âm micro.
- Renderer bỏ bớt cập nhật neo quà khi hình đứng yên, giảm trần độ phân giải/tần suất
  vẽ khi thời gian gọi vẽ CPU cao kéo dài. Không thay đổi định dạng cây cũ.
- `node tests/journey.mjs` kiểm tra tìm kiếm, hội thoại, bố cục phòng, đủ sáu quà,
  album và reset. `node tests/rhythm.mjs` dùng tín hiệu WAV 90 Hz trong Chrome để
  kiểm tra capture, nhún theo bass, giảm chuyển động, đổi bài và fallback.
