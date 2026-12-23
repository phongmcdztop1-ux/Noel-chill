# Đề xuất hoạt ảnh cho Noël

## Đã xử lý trong lượt sửa 22/12/2026

- Tiny nhún thân, lắc người, gật đầu, vẫy tay, đung đưa mũ và khăn.
- Điểm xoay theo tọa độ SVG để tay gắn đúng vai và đầu gắn đúng cổ.
- Giữ timeline nhảy khi đổi câu chuyện; chỉ đổi biểu cảm và chữ.
- Miệng cử động khi chữ xuất hiện. Đây là hiệu ứng kể chuyện, chưa có giọng đọc.
- Nút bật/giảm chuyển động ngay màn đầu và lưu lựa chọn trên trình duyệt.
- Vòng giữ quà dùng CSS nội suy liên tục thay cho cập nhật nét vẽ mỗi 32 ms.
- Giảm số chi tiết nền trên máy yếu/màn nhỏ; Tiny vẫn chuyển động.
- Ánh trăng dùng opacity/transform để tránh animate box-shadow mỗi khung hình.

Nhịp CSS có sẵn vẫn là mặc định. Bản ngày 23/12 bổ sung nút bật nhún theo năng lượng
bass thực (45–180 Hz) với ba cường độ; dùng captureStream khi trình duyệt và nguồn
audio hỗ trợ. Đây là phản ứng theo năng lượng, chưa có bộ phát hiện BPM/phách.
Mặc định đầy đủ hoạt ảnh là quyết định giao diện hiện tại; người dùng có thể giảm
chuyển động ngay từ màn đầu. Không tự ép bật nếu trước đó đã chọn giảm.

## Danh sách đề xuất và tình trạng

Đã bổ sung một phần các mục 1, 2, 25, 35, 36: nhún theo bass tùy chọn, cường độ,
điểm mở thiệp theo quà, giảm chi phí vẽ khi chậm và dừng CSS khi ẩn tab.
Các mục còn lại là hướng phát triển; không phải danh sách tính năng đã hoàn thành.

### Ưu tiên 1: Tiny và nhịp nhạc

1. Đọc năng lượng âm thanh để Tiny nhún theo bass thực, có fallback khi CORS chặn.
2. Điều chỉnh cường độ nhảy nhẹ/vừa/mạnh bằng một nút riêng.
3. Chân trái/phải nhún luân phiên theo phách.
4. Chuỗi động tác vẫy tay → nghiêng đầu → xoay vai → giơ quà.
5. Thêm động tác chuyển giữa các biểu cảm, tránh đổi tư thế tay đột ngột.
6. Mắt nhìn theo vị trí chạm trong vùng giới hạn.
7. Tiny phản ứng khi chạm: gật đầu, thả một trái tim, có thời gian chờ giữa lần chạm.
8. Tiny ngáp và nghỉ sau thời gian không tương tác, thức dậy mềm khi chạm.
9. Miệng khớp với giọng đọc nếu bổ sung audio thoại có quyền sử dụng.
10. Bóng Tiny thay đổi theo độ cao từng bước nhảy.

### Ưu tiên 2: Kể chuyện và nhận quà

11. Nền chuyển sắc chậm theo cảm xúc của câu chuyện.
12. Các lớp cảnh dịch chuyển nhẹ khi rê chuột; cảm biến chỉ bật khi đồng ý.
13. Sao đi theo một đường cong khi chuyển câu quan trọng.
14. Bong bóng thoại mở/khép mềm, giữ ổn định chiều cao nội dung.
15. Tiny chỉ tay đúng về nút “Decor my tree”.
16. Cây xuất hiện theo lớp: thân → cành → đèn → đỉnh.
17. Dải ruy-băng cuộn quanh vòng giữ quà.
18. Giữ càng lâu, hộp quà rung càng rõ trong giới hạn nhỏ.
19. Thả giữ giữa chừng: hộp trở về tư thế nghỉ bằng easing mềm.
20. Mở nắp quà, ánh sáng lan ra rồi chuyển vào phòng liên tục.

### Ưu tiên 3: Phòng và cây

21. Dây LED chạy sóng chậm theo nhịp nhạc.
22. Đồ treo đung đưa có quán tính khi xoay cây.
23. Hộp quà nghiêng nhẹ khi hover/focus, giữ vùng bấm đứng yên.
24. Quà mở rồi có hiệu ứng ánh sáng riêng và giảm dần.
25. Thiệp bung ra từ vị trí món quà đã chọn.
26. Lật trang lời chúc bằng transform, có bản giảm chuyển động.
27. Ảnh kỷ niệm hiện dần sau khi tải xong, tránh nháy khung rỗng.
28. Lò sưởi đổi ánh sáng nhẹ lên nền gần nó.
29. Tuyết ngoài cửa sổ có chiều sâu bằng 2–3 lớp thưa.
30. Mở đủ sáu quà: ánh sao gom lên đỉnh cây và một đợt confetti ngắn.

### Ưu tiên 4: Điều khiển và chất lượng

31. Equalizer hiển thị theo âm thanh thực khi nhạc đang phát.
32. Đĩa than tăng/giảm tốc mềm khi phát/dừng.
33. Nút phát có phản hồi bấm ngắn và chỉ báo đang tải rõ ràng.
34. Tua nhạc kéo theo cập nhật lyric mượt, bỏ qua hiệu ứng giữa các mốc xa.
35. Tự giảm mật độ hiệu ứng khi thời gian khung hình liên tục vượt ngưỡng.
36. Tạm dừng toàn bộ animation trang trí khi tab bị ẩn.

## Tiêu chí nghiệm thu đề xuất

- Hướng tới 60 FPS, đo trên thiết bị thật trước khi cam kết.
- Không đổi layout ở mỗi frame; ưu tiên transform và opacity.
- Không flash nhanh, không rung toàn màn hình.
- Chế độ giảm chuyển động vẫn dùng được toàn bộ thao tác và đọc đủ nội dung.
- Kiểm tra desktop và điện thoại, cả cảnh ẩn/hiện dialog và đổi tab.
- Âm nhạc thương mại chỉ tích hợp khi có nguồn phát và quyền phù hợp.
