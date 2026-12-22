# Kiểm chứng Noël ngày 13/12/2026

Bản mùa đông chạy tại [máy chủ local](http://127.0.0.1:8080/). Tài liệu [TASKS.md](TASKS.md) mô tả chi tiết tương tác và cách nghiệm thu từng phần. [README.md](README.md) có lệnh để chạy lại các bài thử.

## Bản dựng và dữ liệu

- Rust qua 11 bài thử, kiểm tra định dạng, `cargo check` và Clippy với `-D warnings` trên `wasm32-unknown-unknown`. Trunk dựng release với đường dẫn tương đối. Đã so từng byte của 31 tệp tải qua HTTP với `dist/`, đối chiếu thêm mã vẽ cây, CSS mùa đông và thư mục tài nguyên với mã nguồn. Các tệp SVG đều phân tích được dưới dạng XML.
- Các bài thử dùng hồ sơ Chrome riêng. Kiểm tra đọc `tree-v1`, `tree-v2` và phần mở rộng mùa đông, cấu hình hỏng, đóng xưởng để hủy thay đổi và trường hợp chặn lưu. Ảnh, thư và điều ước lưu riêng. Khi xóa kỷ niệm, thiết kế vẫn còn.
- Đã loại hai kế hoạch cũ và bảng tiến độ cũ. Lịch sử tới 06/12 nằm bên dưới. Tên tệp `artifacts/*-report.json` được dùng lại mỗi lần chạy nên số liệu cũ trong phần lịch sử có thể khác các tệp hiện tại.

## Kết quả Chrome

Chín báo cáo cuối cùng trong `artifacts/` đều có `complete: true`, tổng cộng **745 kiểm tra đạt** trên cùng bản release. Mỗi hàng ghi số mục được bộ thử xác nhận, bao gồm các lần lặp trên nhiều kích thước, góc xoay và sau khi tải lại trang.

| Bộ kiểm tra | Số mục | Nội dung chính |
| --- | ---: | --- |
| [winter](artifacts/winter-report.json) | 52 | Tám bộ phối, hai chế độ nền, ảnh, thư, điều ước, Tiny, âm thanh, cảm biến, chế độ ngắm, sáu quà |
| [solid-tree](artifacts/solid-tree-report.json) | 52 | Độ đặc, dây đèn, đồ treo, tuyết và Canvas2D |
| [decor](artifacts/decor-report.json) | 42 | Sáu bước, lưu ảnh, hủy sửa, dữ liệu cũ |
| [responsive](artifacts/responsive-report.json) | 388 | Kích thước, chồng lấn, vùng bấm, khung cảnh và chữ phóng lớn |
| [tree-render](artifacts/tree-render-report.json) | 72 | Biến thể, mất và khôi phục WebGL, kéo trên Canvas2D |
| [tree-gifts](artifacts/tree-gifts-report.json) | 15 | Neo, xoay, nhấn quà và giảm chuyển động |
| [foliage](artifacts/foliage-report.json) | 36 | Sáu kiểu lá, độ phủ và bộ nhớ đệm |
| [ui](artifacts/ui-report.json) | 57 | Điều khiển, nhạc, cá nhân hóa, xem lại đoạn kết và gói lại |
| [resilience](artifacts/resilience-report.json) | 31 | Chặn tài nguyên, thử lại, xuất thiệp dài và chia sẻ |

Trong hai lần đi từ câu chuyện tới phòng, Chrome ghi nhận đúng một lệnh phát từ giây 0 khi bắt đầu giữ quà. Khi vào phòng, cùng phần tử âm thanh vẫn phát và thời gian tiếp tục tăng. Bài thử mở lại và gói quà đợi hiệu ứng đưa thiệp vào vị trí kết thúc trước khi đo tọa độ nút. Bài thử tải ảnh cây đợi sự kiện tải của Chrome rồi kiểm tra tệp PNG thực tế.

- Khi mô phỏng ẩn trang, `AudioContext` chuyển sang `suspended`. Khi trang hiện lại, trạng thái trở về `running`. Tắt rồi bật lại chỉ để một ngữ cảnh chạy. Rời phòng đóng cả hai ngữ cảnh đã tạo và dừng bài hát.
- Thử với ảnh PNG 290 × 283, PNG ngang 1.200 × 630 và WebP dọc 600 × 1.200. Ba ảnh xem trước là JPEG kích thước 290 × 283, 800 × 420 và 400 × 800. Bộ thử xác nhận ẩn nút thêm khi đủ ba ảnh, từ chối SVG, JPEG hỏng và tệp trên 8 MB. Nhấn Escape bỏ hai ảnh và phần thư mới trong bản nháp, giữ ảnh và thư đã lưu.
- [Kiểm tra bổ sung quanh ngưỡng 500 px](artifacts/winter-landscape.json) ở chiều rộng 1.440 px và bốn chiều cao từ 499 đến 502 px cho thấy tâm cửa sổ, lò sưởi, Tiny, nút Kỷ niệm và sáu quà đều nằm trên đúng phần tử. Phép đo này được ghi riêng ngoài 745 mục ở bảng trên.

## Hiệu năng trong phòng

`NOEL_GPU=1 node tests/winter-baseline.mjs after` dùng Chrome headless 1440 × 900, bật chuyển động sau khi vào phòng. Mốc so sánh là ngay trước phần nâng cấp mùa đông, sau lần sửa tán và dây LED.

| Lần đo | Thời gian | Khung trình duyệt | Khung vẽ cây | Phần tử DOM | CPU toàn máy bận |
| --- | ---: | ---: | ---: | ---: | ---: |
| [Trước](artifacts/winter-before.json) | 4,038 giây | 53 (13,13 FPS) | 51 (12,63 FPS) | 515 | 99,67% |
| [Sau](artifacts/winter-after.json) | 4,016 giây | 242 (60,25 FPS) | 121 (30,13 FPS) | 571 | 44,73% |
| [Đo lại](artifacts/winter-repeat.json) | 4,016 giây | 242 (60,25 FPS) | 121 (30,13 FPS) | 571 | 37,73% |

Ở lượt đo lại, máy tự chọn chế độ nhẹ. Cửa sổ, lò và góc đọc sách dùng phiên bản tĩnh của cùng các hình SVG. Cây mặc định vẫn có 58.202 lá kim, 156 LED và ba lượt vẽ WebGL mỗi khung. Bộ `ui` cũng ghi nhận 60,1 FPS trong phòng ở mẫu ngắn 1,5 giây. Đây là số đo trên một máy. Tải `/proc/stat` gồm cả ứng dụng khác. Tốc độ khi bật đủ hiệu ứng nền hoặc dùng thiết bị khác có thể khác. Có thể dùng `NOEL_GPU=1 node tests/winter-baseline.mjs repeat` trên Linux để đo lại riêng sau khi các bộ Chrome khác đã đóng.

## Tán cây và phòng quà

- Ở mật độ lá 45%, kiểm tra các điểm ảnh sáng của LED và dây cách tán hơn 6 px, bỏ vùng đỉnh và quầng mờ. Cây mảnh có 1/5.090, 0/5.360, 5/5.409 và 0/5.245 điểm vượt ngưỡng tại 0°, 90°, 180° và 270°. Cây xoắn có 0 điểm vượt ngưỡng ở cả bốn góc. Phép đo này chỉ áp dụng cho dây và ánh sáng.
- Mười món thủ công cho mười ảnh khác nhau khi lần lượt bật từng món mà không dựng lại lá. Khi bật đủ bộ ở hai dáng và bốn góc, WebGL vẫn dùng ba lượt vẽ với 156 LED. Canvas2D cũng đã vẽ được cả hai dáng ở góc nghiêng. Xem `artifacts/solid-tree/winter-*.png` và `artifacts/solid-tree/fallback-winter-*.png`.
- Ở cùng góc trên cây mảnh 440 × 600, vùng từ hàng 120 đến 479 có 635 điểm sáng màu tuyết khi bật tuyết đọng, 0 khi tắt. Ngưỡng dùng kênh đỏ trên 150, xanh lá trên 165, xanh dương trên 155, alpha trên 180. [Ảnh bật](artifacts/solid-tree/frost.png) và [ảnh tắt](artifacts/solid-tree/dry.png) đều đã tắt tuyết bay.
- Các kiểm tra bố cục chạy trên 21 cấu hình, gồm màn ngang thấp và chữ 200%. Bộ mùa đông thử riêng thao tác bấm Tiny, mở Kỷ niệm và chạm cầu tuyết ở 1440 × 900, 768 × 1024, 390 × 844, 320 × 568 và 844 × 390. [Ảnh xưởng](artifacts/winter-studio.png), [phòng trên điện thoại](artifacts/winter-room-390.png) và [phòng trên máy tính](artifacts/winter-room-1440.png) được lưu tại máy.
- Hai ảnh chân dung có cùng kích thước 290 × 283. Kênh alpha của `character.png` trải từ 0 đến 255. Tại tất cả điểm ảnh hoàn toàn đục, ba kênh màu vẫn trùng ảnh gốc.

## Phạm vi kiểm chứng

Chrome giải mã `dang-xinh.mp3` được 202,014 giây. Cả 92 mốc sau khi áp dụng độ lệch −1 giây đều tăng dần và nằm trong bài, từ 13,60 đến 188,43 giây. Giữ mốc gốc vì chưa thể nghe để căn từng câu theo giọng hát. Chưa duyệt ảnh bằng mắt, nghe chất lượng hiệu ứng, kiểm tra cảm biến vật lý, trình đọc màn hình hoặc thử trên Safari và Firefox. Quyền và chuyển động điện thoại được mô phỏng. Kiểm tra chế độ toàn màn hình chấp nhận cả đường dự phòng trong cửa sổ khi trình duyệt từ chối.

---

# Lịch sử kiểm chứng ngày 06/12/2026

Bản local Noël dùng Rust + Yew + Trunk, không thêm dependency Rust/npm. Lượt mới sửa cây còn mờ: thân/cành nâu có thể tích, tán nhiều tầng liền dưới lá kim, chậu có thành/vành/đất, đồ treo và đỉnh đều là bề mặt đặc; chỉ ánh LED dùng hạt sáng, tuyết là hiệu ứng riêng có thể tắt. Renderer dùng chung trong phòng và Decor. Sáu hộp quà SVG vẫn bám neo cành theo dáng/xoay; HUD/lò/cửa sổ và responsive được giữ. Bản release ở `dist/`, xem tại http://127.0.0.1:8080/. Chỉ sửa local; không commit, push, tạo repository hoặc triển khai.

## Môi trường và cách chạy lại

- Linux, Intel Pentium Gold G6405; Chrome 158 headless, profile riêng, Intel UHD 610 qua ANGLE/OpenGL khi `NOEL_GPU=1`. WebGL debug renderer và `SystemInfo.getInfo` xác nhận GPU thật; dữ liệu ở [foliage-environment.json](artifacts/foliage-environment.json).
- Viewport đo hiệu năng UI: 1.440×900, DPR 1; lấy mẫu requestAnimationFrame trong 1,5 giây. `Performance.getMetrics` đo thời gian main thread bận trong cùng cửa sổ, không phải CPU toàn máy.
- Rust stable, target `wasm32-unknown-unknown`, Trunk 0.22.2; công cụ Rust ở `/home/phong/.cargo/bin` trên máy hiện tại.

```sh
cargo fmt --check
cargo test --locked
cargo clippy --locked --target wasm32-unknown-unknown -- -D warnings
node --check src/tree_scene.js
trunk build --release --public-url ./
python3 tools/serve.py --directory dist --port 8080
```

Mở terminal khác, chạy tuần tự vì các script dùng cùng cổng CDP 9444:

```sh
NOEL_GPU=1 node tests/foliage.mjs
NOEL_GPU=1 node tests/solid-tree.mjs
NOEL_GPU=1 node tests/tree-render.mjs
NOEL_GPU=1 node tests/decor.mjs
NOEL_GPU=1 node tests/tree-gifts.mjs
NOEL_GPU=1 node tests/ui.mjs
NOEL_GPU=1 node tests/resilience.mjs
NOEL_GPU=1 node tests/responsive.mjs
```

Không cần thư viện npm. Helper tạo profile Chrome trong `artifacts/`, đóng trình duyệt, chờ tiến trình kết thúc rồi xóa đúng profile đó. Không bật cờ ẩn thanh cuộn. Các thao tác chuột/phím/chạm chính dùng CDP Input. Các ca lỗi dùng chặn request hoặc stub API có chủ đích; sự kiện visibility/context loss là phép thử có kiểm soát, chưa thay cho vòng đời trên thiết bị thật.

## Kết quả và phạm vi các bộ kiểm tra

Format, **10/10 unit test Rust**, Clippy WASM với `-D warnings`, kiểm cú pháp JavaScript và build release đều qua. Tám bộ browser có tổng **664/664 kiểm tra đạt**, mọi báo cáo có `complete: true`. Không ghi nhận lỗi ứng dụng chưa xử lý trong các bộ có thu thập lỗi; UI/decor không có HTTP lỗi ngoài các ca chặn tài nguyên có chủ đích ở bộ phục hồi.

| Bộ | Đạt | Nội dung | Báo cáo |
| --- | --- | --- | --- |
| `foliage.mjs` | 36/36 | Sáu tán khi tắt đèn, alpha trung bình >90%, độ phủ giữa tán >85%, depth buffer, xoay/mobile/DPR 2, độ đầy và cache | [foliage-report.json](artifacts/foliage-report.json) |
| `solid-tree.mjs` | 23/23 | Bốn dáng/bốn đế đặc, thân nâu, 0 hạt khi tắt LED/tuyết, chỉ LED nhấp nháy, khung 176×240 và 88×120, Canvas2D đặc | [solid-tree-report.json](artifacts/solid-tree-report.json) |
| `tree-render.mjs` | 72/72 | 44 lựa chọn hình ảnh, sáu bước ở tám cấu hình màn hình/chữ, phục hồi WebGL, Canvas2D dự phòng, chuyển động dựng cây | [tree-render-report.json](artifacts/tree-render-report.json) |
| `decor.mjs` | 42/42 | Tiny mở xưởng, sáu loài/sáu sắc lá, cache, kéo chạm, tên Unicode, PNG thật, lưu/khôi phục/sửa/hủy, chuyển dữ liệu v1 và storage bị chặn/hỏng | [decor-report.json](artifacts/decor-report.json) |
| `tree-gifts.mjs` | 15/15 | Bốn dáng cây, neo cành/dây nối vùng chạm, hộp quà SVG 3D, tương tác thiệp, không đưa quà vào Decor, reduced-motion | [tree-gifts-report.json](artifacts/tree-gifts-report.json) |
| `ui.mjs` | 57/57 | Hold/hủy, quà/finale/focus, player/lời/LRC, tệp/link/cá nhân hóa, font, giảm chuyển động và chi phí renderer; DOM cây gồm hình quà SVG | [ui-report.json](artifacts/ui-report.json) |
| `resilience.mjs` | 31/31 | Lỗi audio/bìa/bootstrap, media local, xuất thiệp dài, Web Share dự phòng, accessibility tree, link lỗi và thao tác chạm | [resilience-report.json](artifacts/resilience-report.json) |
| `responsive.mjs` | 388/388 | Phòng không cuộn, 20 viewport/chữ 200%, ảnh/đĩa/nền gạch, neo quà khi resize/xoay, 56 góc xoay/nghiêng, vùng bấm và lời dài; kiểm neo đáy HUD, kích thước/vị trí lò và cửa sổ | [responsive-report.json](artifacts/responsive-report.json) |

Lần sửa cuối tách cây vật lý khỏi ánh LED: thêm lớp tán liền, thân rõ và mesh chậu/đồ treo/đỉnh; không dùng sprite để ghép các phần này. Đã build release, chạy cả tám bộ browser trên cùng bản `dist/` và đối chiếu **25 tài nguyên HTTP** byte-với-byte. Các profile Chrome kiểm thử đã được dọn sau mỗi bộ.

Các bộ cũ dùng `tests/story.mjs` để đóng rõ ràng xưởng và kiểm tiếp mười lời dẫn/hold. Luồng trang trí hoàn chỉnh có bộ riêng, tránh coi việc đóng xưởng trong regression là bằng chứng đã kiểm toàn bộ xưởng.

## Cây và xưởng trang trí

- Dữ liệu `TreeDesign` mã hóa `tree-v2`, thêm loại tán ở trường cuối; vẫn đọc `tree-v1` với tán Nordmann và giữ dáng, sắc lá, đồ treo, tên Việt. Có validation trước khi render và mặc định an toàn. Khóa `noel-tree-v1` độc lập với nội dung thiệp/quà. Tên từ 1–40 ký tự, giữ Unicode; không chèn HTML. Thiết kế cây chưa đi kèm link fragment hoặc tệp `.noel`.
- Có bốn dáng, sáu loại cành/lá độc lập với sáu sắc lá: Nordmann, Fraser, vân sam Na Uy, vân sam xanh, Scots và thông trắng. Khác nhau ở cách mọc kim hai hàng/tỏa quanh cành/chùm đôi/chùm năm, chiều dài, hướng cành và độ rủ. Giao diện có mẫu cành cùng ghi chú loài; màu tự nhiên đi theo từng loài. Tra cứu sáu hồ sơ NC State, NC State Extension, Illinois Extension và NCTA; chi tiết ở [TREE_REFERENCES.md](TREE_REFERENCES.md).
- Giữ bảy lựa chọn LED, bốn nhịp sáng, bảy bộ đồ treo, bốn dây, sáu đỉnh và bốn đế. Ba bộ phối sẵn chỉ chuẩn bị lựa chọn; cây vẫn hiện dần theo tiến độ. Quay lại bước trước giữ những phần đã dựng.
- Mỗi nhóm lựa chọn được chụp riêng khi giảm chuyển động, cùng góc nhìn. So sánh hash ảnh crop Canvas xác nhận mỗi lựa chọn làm thay đổi ảnh thực; không chỉ kiểm thuộc tính dữ liệu. Ảnh ở `artifacts/tree-variants/`. So sánh này không đánh giá vẻ đẹp bằng mắt.
- Thân được làm dày và tán kết thúc cao hơn để lộ đoạn gỗ trên chậu. Các tầng tán liền có mặt sáng/tối, lá kim bên ngoài giữ chi tiết; không phụ thuộc vào độ phủ của kim dưới một pixel để tạo dáng. Chậu gốm/đế đồng/giỏ mây/tuyết mềm, dây điện, lụa/ngọc/sao, đồ treo và sáu đỉnh đều được dựng bằng tam giác, không còn sprite vật thể.
- WebGL dùng depth buffer, khử răng cưa và ba lượt: mesh thân/cành/tán/lá → mesh chậu/dây/đồ treo/đỉnh → LED/tuyết. Hai lượt bề mặt tắt blending, bật ghi độ sâu và xuất alpha 1. Vertex vẫn đóng gói 20 byte; byte vật liệu chứa stage/shade và rank riêng để giữ animation sáu bước/độ đầy. LED có quầng nhỏ hơn; Canvas trong Decor bỏ drop-shadow phủ toàn cây.
- Mesh cành lá chỉ dựng lại khi đổi dáng, loài hoặc sắc lá; mesh đồ vật có cache riêng. Độ đầy chọn nhóm kim trên GPU, không làm mất lớp tán liền. Đổi LED/đồ treo không dựng lại cành/lá. Số lá là số đang hiện; số tam giác là tổng mesh đã upload, gồm phần bị ẩn theo độ đầy/stage.
- `foliage.mjs` đo vùng tán sau các lượt bề mặt, khi tắt LED/đồ treo/tuyết; chậu nằm ngoài vùng đo, đỉnh chưa hiện ở bước tán. Sáu loài có alpha trung bình **94,9–96,6%** ở 440×600 và **93,3–94,8%** ở 176×240; độ phủ giữa tán lần lượt **87,7–97,6%** và **87,2–97,1%**. Khi tắt MSAA, pixel mặt lá chỉ có alpha 255 hoặc nền 0. Alpha trung gian khi bật MSAA là khử răng cưa ở mép, không phải vật liệu trong suốt. Có kiểm xoay 90°/nghiêng, DPR 2 và cache.
- `solid-tree.mjs` kiểm cả bốn dáng không có hạt khi LED/tuyết tắt; cả bốn đế có vùng giữa phủ >95% và alpha >98%. Thân mặc định có màu nâu, chậu gốm có vật liệu ấm riêng. Khung **176×240** và **88×120** giữ vùng trong tán/chậu đặc. Bật LED chỉ có **156 hạt LED**, bật tuyết thêm **130 hạt tuyết**; không có loại hạt vật thể khác. Hash hai lượt mesh giữ nguyên khi LED nhấp nháy nhưng hash khung cuối thay đổi. Ảnh ở `artifacts/solid-tree/`.
- Canvas2D dự phòng dùng cùng mặt tán/chậu/đồ treo, cành và lá thuôn hai sắc độ, sắp theo độ sâu; chỉ LED dùng radial gradient. Kiểm vùng trong tán/chậu có alpha >95% ở 440×600 và 176×240. Không quay về đám hạt khi WebGL không có.
- Ở dáng mặc định, màu tự nhiên và độ đầy 78%, sáu tán vẫn có **16.334–33.699 lá đang hiện**, **711–1.428 cành/nhánh con**. Tổng mesh được upload ở bộ foliage mới là **109.494–203.280 tam giác** (cành/tán/lá và chậu/đỉnh), tương đương **6,57–12,20 MB** vertex đóng gói; không phải toàn bộ bộ nhớ ứng dụng. Xem `foliage-report.json`; `foliage-geometry.json` là số liệu của bản lá kim cũ, không phải lượt này.
- Các lựa chọn là native radio với legend; phím mũi tên đổi lựa chọn. Kéo hoặc phím xoay/nghiêng, Home/nút đặt lại góc. Dialog đặt focus vào tiêu đề bước, Esc/đóng giữ cây cũ và trả focus. Khi hoàn tất, khóa lựa chọn trong hiệu ứng trước khi áp dụng.
- Preview căn giữa, tỷ lệ 440:600. Bộ lựa chọn dài cuộn riêng; trang và các nút tiếp/quay lại/đóng luôn nằm trong khung. Có bố cục riêng cho màn nhỏ, màn ngang thấp và khung thấp khi bàn phím ảo mở; thẻ viewport dùng `interactive-widget=resizes-content` trên trình duyệt hỗ trợ.
- Khi xưởng hoặc dialog khác phủ phòng, cây phía sau ngừng xoay/vẽ. Ẩn document dừng vòng vẽ; giảm chuyển động dừng xoay/tuyết/nhấp nháy và chỉ vẽ lại khi có thay đổi. Unmount thu hồi buffer, program, observer, listener và timer.

## Bố cục phòng và các chức năng cũ

Phòng vẫn cao bằng viewport động, không có `.room-scroll`. Tiêu đề ở hàng riêng; bảng nhạc dài neo thấp bên trái, lò ở vị trí cửa sổ cũ và cửa sổ nằm giữa ảnh/cây. Nền gạch phủ từ dưới thanh đầu trang đến đáy, opacity 0,78. Ảnh nhân vật rộng bằng đường kính đĩa, giữ tỷ lệ 290:283, chỉ chồng 3,5% đường kính lên viền; đĩa tròn, chỉ hiện nửa trên, ở giữa sát đáy và vẫn xoay khi audio pause.

Responsive kiểm 20 viewport từ 320×568 đến 2.560×1.440, gồm năm cỡ rộng nhưng thấp, cùng 390×844/chữ 200%. Kiểm khung thực bên cạnh scroll metrics để phát hiện nội dung bị cắt; tạm cho các lớp trang trí nhận pointer rồi hit test ảnh và điều khiển ở chín điểm. Sáu nút quà 44×44 px không chồng nhau; hình hộp lấy tọa độ từ neo cành chiếu theo góc xoay/nghiêng, nút chạm được đặt riêng ở màn cây hẹp và dây SVG nối tới hộp. Có 56 mẫu xoay/nghiêng ở bảy cỡ màn và kiểm năm câu lời mặc định dài nhất ở bảy cỡ màn. Bộ quà kiểm cả bốn dáng cây, hình SVG nhiều mặt, thao tác mở thiệp và xác nhận Decor không nhận quà phòng.

Tại 1.440×900, HUD đo **229,7×378 px**, mép dưới **y=683 px** trùng đáy vùng cảnh; lò sưởi **197,7×203,8 px** ở **y=440,4**, còn cửa sổ **140×148,2 px** ở **y=410,2**. Tại 390×844, HUD **360×190 px**, mép dưới **y=517,3 px** như bố cục trước khi tăng chiều cao. Ba assertion mới xác nhận các quan hệ/kích thước này trong suite responsive.

Bản sửa trước đã giữ hai nút trên thanh đầu cùng hàng khi chữ 200%, tránh ép lò sưởi về chiều cao 0; lượt này vẫn qua hit test. Bộ responsive chuyển từ chờ cố định 180 ms sang chờ kích thước buffer Canvas khớp khung mới và hai frame bố cục: lần đo đầu từng bắt đúng tọa độ quà còn ở viewport trước do CDP giao resize trễ. Không nới assertion neo cành/vùng chạm.

Player giữ tua chuột/chạm/phím, âm lượng, nhạc local, nhập LRC/enhanced LRC, khôi phục, lỗi media riêng với autoplay và thu hồi object URL khi đổi/rời nguồn. Mở sáu quà chỉ gọi finale ở lần vừa hoàn tất, đọc lại không gọi lại. Dialog lỗi không tính quà; bấm nhanh chỉ mở một thiệp; đóng trả focus về đúng quà.

## Xuất ảnh, font và tài nguyên

- Ảnh cây PNG 1.200×1.600 có nền, tên cây và chữ ký Tiny. Cây được render lại ở 900×1.227 px với đầy đủ phần đã hoàn tất, độc lập độ nhỏ của preview điện thoại; sau đó khôi phục Canvas đang xem. Kiểm download qua sự kiện hoàn tất, chữ ký PNG, kích thước và tệp thật. Lỗi tạo URL giữ xưởng dùng được và cho thử lại.
- Thiệp lời chúc rộng 1.080 px, tự tăng chiều cao. Suite ghi `fillText`/`measureText`, đối chiếu đủ chữ Việt dài và lề cho cả thiệp riêng lẫn tổng sáu lời chúc. Tệp thực được giải mã bằng Pillow; font Be Vietnam Pro/Pattaya có dấu Việt và giấy phép local. CDP kiểm font trình duyệt thực dùng.
- Web Share hủy không tải thêm ảnh; lỗi native/`canShare` chuyển sang tải PNG. Các ca dùng stub API, chưa kiểm bảng chia sẻ hệ thống thật.
- Preview và JS/CSS/WASM/snippet/font trả HTTP 200, bytes khớp release; WASM có MIME `application/wasm`. Renderer snippet khớp nguồn, ảnh nhân vật/dự phòng giữ nguyên byte. Chi tiết ở [release-check.json](artifacts/release-check.json). `tools/serve.py` hỗ trợ HTTP Range cho tua nhạc và chỉ phục vụ bản đã build.
- Release chính: WASM **971.435 B**; JS **51.653 B**; CSS phòng **38.957 B**; CSS xưởng **30.396 B**; renderer **49.806 B**; hai snippet còn lại **5.188 B**. Gzip ngoại tuyến tổng WASM/JS/CSS/snippet **295.447 B**, chưa gồm HTML/font/ảnh/nhạc; đây không phải lượng truyền HTTP thực vì preview chưa bật nén. Cả **25 tài nguyên** đều khớp release, audio Range trả 206/206/416.

## Hiệu năng và giới hạn phép đo

Số FPS và thời gian main thread trong `ui-report.json` lấy từ lượt UI hoàn tất cuối, cùng máy/chế độ GPU/viewport:

| Cảnh | FPS | p95 khung | Main thread bận |
| --- | --- | --- | --- |
| Tiny kể chuyện | 60,2 | 16,8 ms | 19,1% |
| Giữ mở quà | 60,6 | 16,7 ms | 10,3% |
| Phòng | 45,0 | 50,0 ms | 43,5% |
| Thiệp mở | 34,4 | 50,0 ms | 39,5% |

Lượt UI này đo DOM phòng/cây **472/100 phần tử** (cây gồm sáu hình quà SVG), cây **20.822 lá**, mesh **175.284 tam giác**, ba lượt WebGL/khung. Renderer cây chủ động giới hạn khoảng 30 lần vẽ/giây; khi mở thiệp/xưởng, cây phía sau ngừng vẽ. Suite performance là mẫu headless 1,5 giây trên máy hiện tại; không suy thành bảo đảm FPS trên thiết bị khác. Các số ở phần lịch sử handoff thuộc lượt trước và không thay số đo hiện tại.

Lần đầu dựng từng tán trong trình duyệt mất **119,8–250,4 ms** ở bộ foliage; việc thu thập pixel đồng bộ GPU nên không dùng FPS của bộ này để đánh giá chuyển động. Kéo độ đầy hoặc đổi đèn/đồ treo dùng lại mesh. Bộ decor đo **21 khung cây trong 700 ms**, ba lượt vẽ, với thiết kế riêng có 15.292 kim và 100.074 tam giác. Số đo UI hiện tại chưa chứng minh giữ 60 FPS trong phòng; không khẳng định hiệu năng tăng so với bản trước.

Báo cáo `foliage-performance.json` và `foliage-geometry.json` là các mẫu bổ sung của bản lá kim trước, được giữ làm lịch sử, chưa chạy lại cho renderer tán liền. Không tính chúng thành kết quả của lượt hiện tại.

Máy còn chạy các ứng dụng desktop; mẫu headless ngắn dao động theo tải CPU/GPU. Không có CPU toàn hệ thống trước/sau, trace bộ nhớ dài hạn hoặc số hiệu năng điện thoại thật. Chưa khẳng định nguyên nhân của những biến động giữa các lượt chạy.

Một ca phục hồi cũ từng timeout khi yêu cầu mở quà rồi rời phòng trước timer 520 ms; các lượt hoàn tất sau đã qua mà không sửa ứng dụng. Một số lần khởi động CDP cũ cũng timeout khi profile nằm trên tmpfs; helper hiện dùng profile riêng trên ổ đĩa và cleanup sau mỗi bộ. Các báo cáo hiện tại phải có `complete: true` để được coi là lượt hoàn tất.

## Phần chưa xác minh trực tiếp

Đã chụp screenshot/PNG, nhưng công cụ ảnh trong session báo không hỗ trợ ảnh đầu vào; vì vậy **chưa duyệt bằng mắt**, gồm cảm nhận thiết kế/chuyển động. Không dùng phép đo DOM/font/pixel thay cho việc xem trực tiếp.

Mốc câu và offset −1 giây của Dáng Xinh giữ từ bản trước, **chưa căn nghe lại**. Chỉ enhanced LRC có timestamp từ mới sáng từng từ. Chưa thử điện thoại thật, screen reader, Windows, Safari/Firefox hoặc bảng chia sẻ hệ thống. Xem lịch sử từng yêu cầu ở [handoff.md](handoff.md).
