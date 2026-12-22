# Noël · Hoàn thiện xưởng trang trí và phòng quà

Đặc tả phiên bản mùa đông ngày 13/12/2026. **Decor my tree** và **Phòng quà** dùng chung một thiết kế và một bộ dựng cây. Mỗi chương ghi thao tác, cách dựng và cách kiểm tra lại. [VALIDATION.md](VALIDATION.md) ghi kết quả đo cùng giới hạn kiểm chứng.

## 01 · Giữ trọn câu chuyện và dữ liệu cũ

1. Chạy lại hành trình từ lời giới thiệu của Tiny tới thao tác giữ quà. Phát nhạc từ đầu trong lần tương tác mở, giữ cùng một trình phát khi chuyển cảnh. Thử tạm dừng, tua, lặp, đổi nhạc và trở lại bản gốc. Câu chuyện và thiệp dùng cùng cách hiện từng chữ. Ghép dấu tổ hợp với chữ đứng trước, giữ ngắt từ và cung cấp bản đầy đủ cho trình đọc màn hình. Bấm khi Tiny đang kể sẽ hiện đủ câu rồi mới chuyển sang câu tiếp theo.
2. Kiểm tra thời lượng giải mã thực của `dang-xinh.mp3` và thứ tự từng mốc lời kể cả độ lệch. Tách kiểm tra này khỏi việc nghe và căn từng câu bằng tai. Giữ quyền chỉnh lệch trong trình phát.
3. Kiểm tra tỷ lệ chân dung 290 × 283, nền trong suốt, phần đĩa nằm nửa màn hình. Lấy mẫu thời gian dựng hình, số phần tử và tải CPU toàn máy ở cùng cửa sổ 1440 × 900 trước và sau nâng cấp.
4. Giữ sáu nút quà độc lập với đồ treo. Xoay bằng chuột, chạm hoặc phím mũi tên, Home đặt lại, Space dừng. Khi đổi từ cây xòe tầng sang tùng mảnh, kiểm tra cả bóng LED, đường dây và ruy băng ở bốn hướng, mức lá 45%.
5. Đọc thiết kế đời đầu và đời hai, giữ tên, dáng, màu, đèn, mật độ, chân cây. Kiểm tra trường mới trước khi dùng làm chỉ mục. Chỉ ghi thiết kế khi chọn **Mang cây vào phòng**. Thoát xưởng bằng Escape phải trả lại cây trước khi sửa.

## 02 · Ánh sáng, tuyết và vật liệu

1. Dùng tọa độ bóng trên đường dây đã bám tán. Tính vùng hắt sáng theo khoảng cách tới cành, suy giảm dần, lẫn màu xanh của lá. Giữ lõi trắng, quầng màu và tia sao riêng. Tắt LED phải mất cả ánh hắt. Giảm độ sáng phải giữ đường viền lá.
2. Giả lập vùng phản chiếu cửa sổ, đường chân trời và ánh lửa trên châu bóng. Giữ vùng tối giữa các cành. Đèn chớp độc lập, tránh làm nhấp nháy cả cây. Kiểm tra góc nghiêng, dây khuất phía sau và độ tương phản với tán bạc.
3. Tuyết đọng tập trung trên mặt hướng lên của chùm lá. Có thể bật độc lập với tuyết bay. Giữ khoảng trống để thấy vân lá, tránh phủ chậu và dây. So sánh ảnh trước và sau ở cùng góc.
4. Đặt bóng tiếp xúc dưới chậu và bóng đổ sau quà, thảm lông trắng hoặc váy nhung đỏ có nếp gấp. Chân cây giữ đúng tâm khi xoay và khi xuất ảnh dọc. Thử cả bốn loại đế và chế độ bỏ thảm.

### Thông số dựng và cách kiểm lại

- Đặt 155 bóng dọc dây và một bóng ở đỉnh cây. Dây xoắn theo hai nhánh mỗi tầng trên dáng xoắn ốc. Với các dáng còn lại, đường đèn đi 5,65 vòng và dải trang trí đi 3,4 vòng. Dùng đầu lá gần điểm dự kiến để điều chỉnh cả khoảng cách tới trục và độ cao. Kiểm tra bốn góc cách nhau 90° trên cây mảnh và xoắn trong `tests/solid-tree.mjs`.
- Thử lần lượt bốn nhịp Lấp lánh, Thở nhẹ, Chạy đuổi và Luôn sáng ở mức 25% rồi 100%. Khi đổi độ sáng, giữ nguyên cành lá. Khi đổi màu bóng, cập nhật vùng sáng 32 × 32 × 32 ô. Khi tắt cả LED và tuyết rơi, số hạt phải bằng 0. Khi chỉ bật tuyết rơi, số hạt là 130.
- Ảnh cây có kích thước 1.200 × 1.600 px. Dựng cây ở độ phân giải 900 × 1.227 px trước khi ghép tên. Kể cả khi xuất lỗi, trả lại kích thước, góc nhìn và bước hiện tại. Kiểm tra ảnh dọc từ màn hình nhỏ trong `tests/decor.mjs`.

## 03 · Đồ treo theo từng nhánh

Trong bước **Đồ treo**, cho phép phối nhiều loại cùng bộ châu, đổi lại và tháo riêng từng loại. Dùng điểm treo ba chiều trên cành, giảm kích thước theo độ rộng cây và thu nhỏ ở ngọn. Nhánh khuất che món treo phía sau. Đồ treo buông xuống theo trọng lực, lắc nhẹ rồi trở về cân bằng khi thả tay. Chạm cây tạo một nhịp rung ngắn. Khi giảm chuyển động mọi vật đứng yên.

| Món | Chi tiết nhận diện và tương tác |
| --- | --- |
| Nơ nhung | Hai tai nơ, nút giữa, đuôi cắt chữ V, nếp tối và mép sáng. Đổi đỏ, kem hoặc hồng theo bộ phối. |
| Chuông | Thân loe, viền và quả lắc vàng đậm. Tiếng ngân chỉ phát khi đã bật hiệu ứng. |
| Pha lê | Sáu nhánh băng và cạnh sáng mảnh. Tia phản chiếu đổi theo góc nhìn. |
| Bánh gừng | Luân phiên người, nhà và tim. Màu bánh nướng, nét đường trắng, nút áo đỏ. |
| Gấu nhỏ | Tai tròn, mặt sáng, mắt và mũ Noel có chóp trắng. |
| Nến điện | Sáp kem, ngọn lửa giọt nước với quầng nhỏ, nhịp sáng chậm. |
| Quả thông | Lớp vảy nâu so le, tuyết trên đầu vảy. |
| Berry | Cụm ba quả đỏ có đốm phản chiếu và hai lá xanh. |
| Cánh thiên thần | Hai dải lông trắng đối xứng, viền vàng mảnh. |
| Nhà tí hon | Mái dốc phủ tuyết, cửa sáng vàng, khung và ống khói. |
| Phong thư | Nắp gấp chéo, dấu sáp, mở để đọc lời nhắn riêng. |
| Polaroid | Ảnh có viền giấy và kẹp, mở bản lớn kèm chú thích. Thử ảnh ngang, dọc và thao tác xóa. |

Kiểm tra khi bật cả bộ, khi chỉ chọn một món và khi tháo hết. Quà vẫn nhận click, ảnh cùng thư có đường mở bằng bàn phím. Chụp lại ở 320 × 568 và 1440 × 900.

### Quy tắc phối đồ

- Số món nhỏ trên cành điều chỉnh bộ châu từ 12 đến 60. Chọn **Tinh giản** để bỏ bộ châu, **Không dây** để bỏ vòng trang trí. Cả hai lựa chọn đều giữ các món làm bằng tay đã đánh dấu.
- Từng món làm bằng tay chiếm một bit, từ nơ ở bit 0 đến nhà ở bit 9. Chọn đủ bộ cho giá trị 1023. Chia đều các loại qua ít nhất 12 vị trí. Khi có bánh gừng, bố trí ít nhất ba lượt để có đủ người, nhà và tim. Khi chọn hết, có 30 món thủ công.
- Ảnh, thư và sao dùng năm vị trí riêng. Tọa độ trước và sau phụ thuộc vào góc cây. Món ở mặt sau được ẩn cả khỏi thứ tự Tab. Bấm **Home** để về góc ban đầu hoặc vào **Kỷ niệm** để xem và sửa khi vật đang khuất.

## 04 · Tám bộ phối xuyên suốt hai màn

Chọn bộ ở bước dáng cây. Giữ tên, dáng và ảnh cá nhân. Cho chỉnh riêng các bước sau. Nền xưởng xem trước các màu nhấn, phòng dùng cùng sắc tường, ánh sáng, vật liệu và bộ đồ treo. Thiết kế đầu tiên kết hợp sắc gỗ ấm và đỏ vàng truyền thống.

| Mã và chủ đề | Tán và đèn | Bộ châu, dây và món thủ công | Đỉnh, đế và thảm |
| --- | --- | --- | --- |
| 0 · Classic Christmas | Nordmann tự nhiên, Nến ấm | Châu đỏ vàng, lụa vàng, nơ và chuông | Sao Bethlehem, chậu gốm, thảm lông |
| 1 · Sugar Plum | Fraser hồng, Rose gold | Ngọc trai, chuỗi ngọc, nơ, bánh gừng và gấu | Nơ nhung, đế đồng, thảm lông |
| 2 · White Christmas | Vân sam xanh phủ tuyết, Sao băng | Châu pha lê, bụi sao, tuyết pha lê | Bông tuyết, đế tuyết mềm, thảm lông |
| 3 · Midnight Magic | Fraser hồng trên nền tím đêm, Cổ tích | Sao trời, bụi sao, tuyết pha lê và cánh thiên thần | Trăng non, đế đồng, sàn trống |
| 4 · Cozy Cabin | Scots champagne, Nến ấm | Quả rừng, chuỗi ngọc, nến điện, quả thông và nhà tí hon | Sao Bethlehem, giỏ mây, váy nhung |
| 5 · Enchanted Forest | Vân sam Na Uy rừng đêm, Aurora | Quả rừng, lụa vàng, berry và cánh thiên thần | Thiên thần, giỏ mây, thảm lông |
| 6 · Royal Christmas | Nordmann rừng đêm, Nến ấm | Ngọc trai, lụa vàng, nơ và chuông | Chóp pha lê, đế đồng, váy nhung |
| 7 · Aurora Winter | Vân sam xanh phủ tuyết, Aurora | Châu pha lê, bụi sao, tuyết pha lê và cánh thiên thần | Bông tuyết, đế tuyết mềm, thảm lông |

Kiểm tra chuyển liên tục, đóng không lưu, lưu và tải lại. Nhãn chọn phải đọc được cả khi không phân biệt màu. Thiết kế cũ có thể sửa từng trường như trước. Đổi bộ phối giữ độ đầy, độ sáng, nhịp đèn, số châu và công tắc tuyết bay. Sửa riêng một món giữ màu của phòng theo bộ đang chọn. Chọn lại cùng bộ để áp dụng lại các trường trong bảng.

## 05 · Không gian phòng và chiều sâu

1. Giữ cửa sổ vòm, khung gỗ, thêm rèm đỏ sẫm, sương ở rìa kính, tinh thể băng, nhiều tốc độ tuyết, nhà xa có cửa sáng. Trăng và sao đứng sau đoàn tuần lộc bay qua. Cắt mọi chuyển động ngoài trời trong khung cửa.
2. Dùng lại lò có tất, dây thông và vòng nguyệt quế nơ đỏ. Bổ sung nến, quả thông, than hồng và tàn lửa bay từ củi. Ánh lửa loang trên tường và sàn gỗ. Chừa vùng đủ tối để đọc chữ và thấy quà.
3. Bố trí ghế bành có chăn len, gấu ngồi, cốc cacao bốc hơi, bánh và kẹo gậy, sách cũ, hộp nhạc, dây ảnh và quả cầu tuyết. Gộp các vật nhỏ thành cụm minh họa có cùng phối cảnh. Màn hẹp ưu tiên chỗ cho trình phát, cây và các nút quà.
4. Tạo ba lớp khoảng cách bằng bokeh, bụi vàng và tia sáng xiên từ cửa sổ. Di chuyển nền theo trỏ chuột ở biên độ nhỏ, giữ tọa độ giao diện và các nút cố định. Tắt chuyển động phụ trên thiết bị yếu và khi người dùng giảm chuyển động.

### Bố cục và tải vẽ

- Giữ tâm cửa sổ giữa mép phải của chân dung và tâm cây. Kiểm tra tâm cả cửa sổ và lò sưởi bằng `elementFromPoint` để phát hiện Tiny che hình. Kiểm tra riêng hai chiều cao 500 và 501 px ở màn ngang. Khi đổi chiều, giữ nguyên bài hát và số quà đã đọc.
- Nếu trình duyệt báo tối đa 4 luồng xử lý, tối đa 4 GB bộ nhớ hoặc bật tiết kiệm dữ liệu, dùng `#still` cho cửa sổ, lò và góc đọc sách. Giữ trăng, đoàn tuần lộc, lửa, chăn và cốc cacao trong ảnh tĩnh. Dừng nhấp nháy sao nền, vệt trỏ và thị sai. Giữ xoay cây, các lựa chọn LED, tuyết và sáu quà.
- Khi hệ điều hành yêu cầu giảm chuyển động, dừng cả tự xoay, lắc đồ và nhấp nháy LED. Kiểm tra thao tác xoay tay, đổi bước và đọc lại lời chúc trong chế độ này.

## 06 · Sáu hộp quà, thiệp và đoạn kết

| Quà | Hộp, nơ và hiệu ứng khi mở |
| --- | --- |
| 01 | Nhung đỏ, vàng, cánh hoa sáng. |
| 02 | Xanh băng, bạc, tuyết pha lê. |
| 03 | Hồng phấn, kem, trái tim bay lên. |
| 04 | Rêu, dây gai, lá thông và bụi vàng. |
| 05 | Tím thiên hà, bạc, sao tỏa ra. |
| 06 | Trắng ngọc, vàng nhạt, ánh cầu vồng. |

1. Hộp phản hồi khi chạm, nơ bung, nắp nhấc lên, ánh sáng hé qua khe rồi thiệp hiện ra. Giữ khóa chống mở hai hộp đồng thời. Khi giảm chuyển động mở ngay. Chỉ đánh dấu sao và tăng bộ đếm sau khi thiệp mở thành công.
2. Giấy màu kem, cành thông và berry ở góc, dấu sáp trái tim, nét chữ ký. Hiện chữ có nhịp, giữ nguyên dấu tiếng Việt và ngắt từ. Khi đọc bằng trình đọc màn hình, chỉ đọc một bản. Thử tên dài, lưu PNG, chia sẻ và đóng bằng Escape.
3. Sau lần mở mới thứ sáu, làm dịu sáng phòng, sáng dần từng tầng cây, tuyết ngoài cửa sổ và thông điệp cuối. Giữ đủ sáu tiêu đề và chữ ký cá nhân. Đọc lại một quà không tự phát đoạn kết. Xem lại chủ động và gói lại phải hoạt động ở lượt sau.

### Trình tự mở và đóng

- Trong 520 ms mở quà, giữ một hộp đang mở. Nếu rời phòng khi nắp đang bật, hủy hẹn giờ. Nếu trình duyệt từ chối mở thiệp, trả tiêu điểm về nút quà và cho thử lại. Khi giảm chuyển động, bỏ thời gian chờ.
- Sáu nút quà có vùng chạm tối thiểu 44 × 44 px. Với khung vẽ thấp hơn 440 px, bố trí nút theo ba cặp và dùng nét nối tới vị trí hộp. Kéo bắt đầu trên quà dành cho quà. Kéo trên cây thay đổi góc nhìn.
- Khi đóng thiệp thường, trả tiêu điểm về đúng quà. Khi đóng thiệp mới thứ sáu, chuyển tới nút đóng đoạn kết. **Gói lại quà** đưa bộ đếm về 0 và trả tiêu điểm về cây. Kiểm tra sau khi tải lại bằng `tests/ui.mjs` và kiểm tra khả năng phục hồi trong `tests/resilience.mjs`.

## 07 · Tiny và góc kỷ niệm

1. Tiny đội mũ và quàng khăn len. Trong xưởng, Tiny ló ra cạnh bảng, đưa món vừa chọn rồi nhảy khi hoàn thành. Ở phòng, Tiny nghỉ cạnh cụm đồ chơi, ngủ gật khi lâu không tương tác. Chạm hoặc nhấn Enter để đổi câu thoại, gợi ý quà còn lại và phản hồi lúc đủ sáu.
2. Chọn tối đa ba ảnh JPEG, PNG hoặc WebP cục bộ, mỗi ảnh tối đa 8 MB. Kiểm tra khả năng giải mã và thu cạnh dài về tối đa 800 px trước khi lưu JPEG. Hiển thị chú thích tối đa 100 ký tự dưới dạng văn bản thuần. Cho phóng to, gỡ và chọn ảnh thay thế. Chỉ ghi `noel-keepsakes-v1` sau khi bấm lưu. Đóng bảng bỏ bản nháp, đóng xưởng vẫn giữ những kỷ niệm đã lưu. Gỡ hết ảnh và xóa cả hai trường chữ rồi lưu sẽ xóa riêng khóa này. Khi trình duyệt chặn lưu, giữ bản trong phiên và báo rõ.
3. Viết tối đa 600 ký tự trong phong thư và 180 ký tự cho điều ước. Bỏ khoảng trắng đầu cuối, cho sửa và xóa. Khi gửi, sao bay về cây và ở lại trên cành. Mở **Kỷ niệm** khi ngôi sao đang khuất. Những người cùng hồ sơ trình duyệt đều có thể đọc thư. Không đưa nội dung kỷ niệm vào link, tệp cấu hình hoặc ảnh cây xuất ra.
4. Chạm quả cầu hoặc bật cảm biến rồi lắc để tuyết cuộn, hiện thông điệp. Chỉ xin quyền sau thao tác rõ ràng. Khi từ chối hoặc máy thiếu cảm biến, vẫn chạm được. Ngắt lắng nghe khi đóng.

### Kỷ niệm và quyền truy cập

- Tiny nghỉ sau 35 giây không có thao tác. Di chuyển trỏ, chạm hoặc nhấn phím để đánh thức. Khi bấm liên tiếp, tránh lặp ngay câu vừa nói. Lời thoại tự ẩn sau 4,7 giây.
- Khi đang giải mã ảnh, khóa thao tác thêm và lưu. Ảnh nhỏ giữ kích thước ban đầu. Ảnh có nền trong suốt dùng lớp nền kem trước khi chuyển sang JPEG. Ẩn nút thêm khi đã đủ ba ảnh. Đóng bảng trong lúc xử lý ảnh phải bỏ kết quả cũ.
- Khi xem ảnh, đưa chú thích vào phần chữ của khung ảnh. Giữ nguyên ký tự như `<` và `>`. Khi đóng, xóa ảnh lớn, chú thích và nội dung ô nhập khỏi bảng. Escape trong bảng chỉ đóng bảng trong cùng. Bấm lần nữa mới đóng xưởng.
- Khi lắc, chỉ nhận sự kiện có độ lớn gia tốc tính cả trọng lực trên 19 m/s². Hai lần nhận cách nhau ít nhất 1,5 giây. Đổi mục khi hộp xin quyền còn mở phải bỏ kết quả trả về muộn. Khi chưa viết điều ước, quả cầu dùng câu chúc mặc định.

## 08 · Âm thanh và giao diện

1. Có công tắc âm thanh môi trường độc lập với nhạc, điều chỉnh cường độ nhỏ, tránh phát tự động ngoài ý muốn. Tách tiếng lửa và gió nền khỏi chuông treo đồ, xào xạc giấy, tiếng pha lê, nét bút và hộp nhạc khi hoàn tất. Kiểm tra tắt tiếng, chuyển tab và chuyển cảnh nhiều lần.
2. Hiệu ứng con trỏ có số sao giới hạn. Nút viền vàng, ánh sáng lướt khi rê chuột và viền focus. Bảng kính mờ có nền đủ tương phản. Slider âm lượng giữ thao tác phím và chạm, thêm dấu đèn. Sáu bước có biểu tượng, tên và trạng thái hiện tại.
3. Chuyển cảnh bằng tuyết, giữ nguyên mạch 10 câu. Chế độ ngắm cây ẩn bảng điều khiển và cho thoát rõ ràng. Toàn màn hình dùng API của trình duyệt khi có hỗ trợ. Kiểm tra Escape, rời trang và khôi phục kích thước sau khi chụp ảnh.

### Hành vi khi đổi cảnh

- Âm lượng hiệu ứng khởi đầu ở 35%, bước chỉnh 5%. Chỉ tạo `AudioContext` sau khi người xem bật âm thanh. Khi trang bị ẩn, tạm dừng hiệu ứng và giữ mức âm lượng. Khi tắt hiệu ứng, dừng bộ hẹn giờ phát tiếng lửa, đóng ngữ cảnh và giữ nguyên trạng thái bài hát.
- Chạm **Ngắm cây** trong xưởng hoặc phòng để mở rộng vùng cây ngay trong cảnh hiện tại. Giữ thao tác xoay, ẩn các nút mở quà và bảng chỉnh. Nếu trình duyệt từ chối toàn màn hình, vẫn cho ngắm trong cửa sổ và báo trạng thái trên nút trở lại. Khi thoát, trả tiêu điểm về nút bông tuyết.
- Chỉ tạo sao trỏ chuột khi đi qua vùng hình minh họa, cách nhau ít nhất 110 ms, tự gỡ sau 650 ms. Khi đang kéo cây, không tạo sao mới. Không tạo vệt khi dùng màn hình chạm hoặc khi đã giảm chuyển động.

## 09 · Kiểm chứng và bàn giao

- Chạy Rust, định dạng, Clippy, Trunk release. Kiểm tra tệp JS thực sự phục vụ tại `http://127.0.0.1:8080/`. Mỗi bài thử Chrome dùng cùng cổng điều khiển nên chạy tuần tự.
- Đo ở màn dọc, ngang, cỡ chữ 200%, trình duyệt chặn lưu, thiếu WebGL, mất rồi khôi phục ngữ cảnh. Kiểm tra lại tất cả dáng cây và sáu loại lá. Ghi riêng kết quả tự động và các phần cần thiết bị vật lý.
- Xóa công việc tạm đã hoàn tất khỏi danh sách hiện hành. Giữ mã, tài sản, bài kiểm tra tái sử dụng, kết quả và lịch sử dự án. Giữ nguyên dữ liệu người nhận trong trình duyệt thật.
