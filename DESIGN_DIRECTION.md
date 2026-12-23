# Noël · Theo chân Tiny

## Hướng hình ảnh

Tiny là nhân vật chính xuyên suốt. Nền xanh đêm, ánh vàng ấm, điểm nhấn đỏ rượu.
Ưu tiên nét mặt, cử chỉ và khoảng trống quanh nhân vật. Chữ đủ lớn, ít khối thông tin
cùng lúc. Mỗi màn có một thao tác rõ ràng. Giữ mười lời dẫn và dữ liệu cá nhân hóa cũ.

## Đã triển khai ở lượt này

- Màn đầu: Tiny đứng giữa sân khấu, lớn hơn; vòng sáng dưới chân và tên nhân vật.
- Lời thoại nằm trong thẻ bên dưới, có nhãn người kể, số câu và hướng dẫn tiếp tục.
- Màn ngang thấp: Tiny bên trái, lời thoại bên phải để không bị mất nội dung.
- Xưởng: 24 mẫu cây × 4 dáng = 96 tổ hợp dáng/loài trước khi đổi màu và trang trí;
  có bộ lọc bốn nhóm ngay trong bước Tán lá.
- Giữ nguyên ID 0–5 và định dạng lưu cây cũ. Cây mới vẫn dùng `tree-v2`.
- Loại lá phẳng/tỏa tròn/theo chùm được xử lý theo nhóm, không dựa vào thứ tự ID.
- Mẫu nhiều lá mỗi chùm giảm mật độ lấy mẫu; mobile và máy yếu giảm nhánh phụ,
  số điểm gắn lá. Không dựng sẵn 24 cây cùng lúc, không tạo một DOM node cho mỗi lá.
- Mức chi tiết chọn khi khởi tạo renderer, giữ ổn định khi xoay/resize. Chưa phải
  hệ thống tự đo FPS. Ảnh xuất dùng hình học theo mức chi tiết của renderer hiện tại.

Các mẫu mới là diễn họa cách điệu từ đặc điểm nhóm cây. Chưa phải bộ mô hình thực vật
đã được chuyên gia xác thực. Không cam kết tốc độ 60 FPS trên mọi điện thoại.

## Kịch bản và mức hoàn thiện

Bản ngày 23/12 nối các phần dưới đây vào hành trình hiện có. Phong bì, cửa rừng,
tìm cây, lời dẫn theo bước, trò chuyện trong phòng và album tương tác đã có mã chạy.
Các động tác dàn dựng chi tiết trong mô tả vẫn được ghi rõ theo từng cảnh.

### 1. Tiny chào bạn

Một đốm sáng nhỏ, Tiny bước vào giữa và nhìn về phía người xem. Câu đầu xuất hiện
sau cử chỉ chào. Nút giảm chuyển động luôn hiện trên đầu trang.

### 2. Tiny nhận nhiệm vụ

Tiny giơ phong bì mang tên người nhận; con dấu vàng sáng lên khi nhắc người gửi.
Lời thoại vẫn dùng cùng một thẻ, chuyển bằng opacity/transform để tránh nhảy bố cục.

Đã có phong bì mang tên người nhận ở câu 3–5. Chưa có động tác giơ tay giữ phong bì
hoặc con dấu bắt sáng theo từng từ.

### 3. Cửa vào khu rừng

Tiny chỉ vào cửa vòm làm bằng cành thông. Bốn bóng cây xuất hiện phía sau,
người xem chọn “Cùng Tiny chọn cây”. Không tự phát thêm âm thanh trước tương tác.

Đã có cổng vòm, bốn bóng cây và nút vào xưởng tại câu cây thông. Giữ hành vi tự mở
xưởng sau lời dẫn của phiên bản cũ; người xem có thể đóng để tiếp tục câu chuyện.

### 4. Vườn ươm Noel

Chọn nhóm linh sam / vân sam / thông chùm / tán mềm. Danh sách là thẻ nhỏ,
chỉ cây đang chọn được dựng 3D lớn. Có bộ lọc, tìm tên và mục yêu thích.
Tiny đứng nhỏ ở cạnh preview, giải thích một đặc điểm của cây đang chọn.

Đã có bộ lọc, tìm theo tên/mô tả, thông báo không tìm thấy và lời giới thiệu cây
đang chọn. Mục yêu thích chưa triển khai.

### 5. Bàn trang trí

Preview chiếm khoảng 60% màn desktop; các lựa chọn nằm trong khay bên cạnh.
Mobile giữ preview ở trên, khay chọn cuộn dưới. Đổi đèn hiện tức thì, thay cây
có chuyển mờ ngắn. Các thao tác nặng được gộp khi kéo slider.

### 6. Gói điều ước

Tiny đặt cây vào một quả cầu ký ức, giơ hộp quà. Giữ để mở làm ánh sáng chạy
dọc ruy-băng. Thả tay giữa chừng thì trở lại nhẹ. Không rung toàn bộ màn hình.

### 7. Căn phòng sáu lời chúc

Cây là tiêu điểm, Tiny ở góc dưới bên cạnh ghế đọc sách. Nhạc nằm trong HUD gọn.
Sáu quà có nhãn khi focus/chạm; đồ trang trí không chặn vùng bấm. Mở quà đưa
thiệp ra từ vị trí hộp, Tiny thay biểu cảm theo thông điệp.

### 8. Album cuối đêm

Khi mở đủ quà, Tiny ngồi cạnh cây. Sáu ngôi sao tóm tắt hành trình, cho lưu ảnh,
đọc lại lời chúc hoặc gói lại quà. Ảnh cá nhân vẫn chỉ lưu trên thiết bị trừ khi
người dùng chủ động xuất/chia sẻ.

Đã có sáu mục album bấm để đọc lại đúng lời chúc, lưu cả sáu thiệp và gói lại quà.
Trong phòng có sáu ngôi sao mở quà bằng bàn phím/chạm, đánh dấu tiến độ đã lưu.
Tiny phản hồi khi chạm và đổi lời dẫn khi hoàn tất. Bố cục phòng cho cuộn xuống
khung hướng dẫn/album để giữ không gian của cây trên màn nhỏ. Chưa có tư thế ngồi
mới hoặc hoạt ảnh từng ngôi sao bay lên đỉnh cây.

## Chuyển động và chất lượng ngày 23/12

- Nút “Nhảy theo nhạc” bật riêng, ba cường độ. Đo năng lượng 45–180 Hz từ bản sao
  `captureStream()` của audio cùng nguồn/blob local; không đấu lại đường phát gốc.
- Khi thiếu API hoặc URL khác origin, dùng nhịp CSS hiện có và hiện giải thích.
  Tạm dừng phân tích khi dừng nhạc, ẩn tab hoặc giảm chuyển động; đổi bài tạo lại
  capture. Dữ liệu âm thanh không được gửi lên máy chủ.
- Thiệp mở với điểm biến đổi tính từ vị trí quà đã bấm; giảm chuyển động bỏ hiệu ứng.
- Neo quà không còn đọc/ghi bố cục mỗi khung hình khi cây đứng yên. Ở chế độ giảm
  chuyển động, renderer bỏ sớm công việc khi không có thay đổi.
- Sau ít nhất 60 mẫu vẽ, trung bình CPU vẽ trên 24 ms sẽ hạ trần pixel ratio xuống 1;
  sau 90 mẫu, trên 35 ms sẽ tăng khoảng vẽ lên 66 ms. Không dựng lại mesh vì phép đo.
  Chỉ giảm trong vòng đời renderer để tránh chất lượng dao động. `data-draw-ms`
  đo thời gian gọi vẽ CPU, không đo GPU hoặc FPS thiết bị thật.
- Các animation CSS trang trí tạm dừng khi tab ẩn.

## Hướng mở rộng bộ sưu tập

24 mẫu hiện tại là một mốc có thể kiểm tra toàn bộ. Đợt sau có thể thêm cây tối giản,
cây gỗ, cây dây đèn, cây giấy, cây pha lê dưới nhóm “sáng tạo”; mỗi nhóm cần renderer
và kiểm thử riêng. Tránh tăng số lượng chỉ bằng đổi tên hoặc đổi màu của cùng hình.

## Kiểm chứng bản local

- 12 unit test Rust đạt; format và Clippy WASM không có cảnh báo.
- Release build thành công.
- Kiểm tra hình học 96 tổ hợp dáng/loài ở mức chi tiết .55 và 24 mẫu ở mức 1 đạt:
  không có tọa độ không hữu hạn trong dữ liệu được kiểm tra; đủ sáu neo quà;
  mesh mức giảm chi tiết nhỏ hơn mesh đầy đủ của cùng mẫu.
- 24 preview WebGL và 24 preview Canvas2D fallback chạy được trong Chrome kiểm thử,
  không ghi nhận runtime exception. Bộ lọc có đúng 8/7/6/3 mẫu.
- Bố cục câu đầu vừa màn ở 1440×900, 390×844, 360×640, 320×568, 844×390.
  Chưa kiểm tra mọi lời thoại tùy chỉnh ở mọi kích thước.
- Bộ 11 kiểm tra hoạt ảnh/phát nhạc trước đó chạy lại đạt trên bản local.
- Các phép kiểm tra này không thay thế đo FPS, cảm nhận thị giác và nhiệt độ máy
  trên điện thoại thật; chưa xác nhận Safari/Firefox hoặc mọi góc xoay/quà ở 96 tổ hợp.
