# Nguồn âm thanh

## Khế ước — Một ô cửa sáng đèn

- `khe-uoc.mp3` (649.449 byte, 32,4 giây, stereo 44,1 kHz, 160 kbps) và `khe-uoc.lrc` là nhạc và lời nguyên bản tạo cho thiệp Noël. Bè ngân tổng hợp không phát âm lời Việt. Không dùng mẫu thu âm, giọng người thật hay giai điệu có sẵn.
- Tổng phổ `tools/khe-uoc.abc`: 16 ô nhịp 3/4, 90 BPM. [mcp-music-studio 0.16.0](https://github.com/linxule/mcp-music-studio) đọc, phối và tính 227 sự kiện nốt cho piano, cello, celesta, dàn dây và bè ngân. `tools/render-khe-uoc.mjs` tổng hợp âm sắc, dùng bộ xuất WAV của Studio và mã hoá MP3 bằng FFmpeg/libmp3lame. Lời và mốc LRC lấy từ `assets/khe-uoc-data.js`.
- Giấy phép phần mềm Studio: **AGPL-3.0-or-later**. Thiệp không phân phối mã Studio. Nhạc, tổng phổ và lời dùng cho dự án Noël; chưa công bố giấy phép riêng cho việc tái sử dụng ngoài dự án.

## Silent Night

### Bản thu đi kèm

- **Tệp:** `assets/audio/silent-night.mp3` (6.729.692 byte, MP3 320 kbps, 44,1 kHz, stereo, thời lượng 115,91 giây).
- **Tên trên Wikimedia Commons:** `File:Silent Night (1990) - Singing Sergeants - United States Air Force Band.mp3`.
- **Trang nguồn:** <https://commons.wikimedia.org/wiki/File:Silent_Night_(1990)_-_Singing_Sergeants_-_United_States_Air_Force_Band.mp3>
- **URL tệp gốc:** <https://upload.wikimedia.org/wikipedia/commons/b/b8/Silent_Night_%281990%29_-_Singing_Sergeants_-_United_States_Air_Force_Band.mp3>
- **Nguồn gốc được ghi trên Commons:** Bộ Quốc phòng Hoa Kỳ — <https://www.music.af.mil/Multimedia/Music/Public-Domain-Music/> (bản thu của United States Air Force Band, trích từ *Christmas in Washington* (1990), track 13).
- **Tác giả:** Nhạc: Franz Xaver Gruber; lời tiếng Anh: John F. Young (1859); trình bày: The Singing Sergeants / United States Air Force Band; thu âm: United States Air Force.
- **Giấy phép / tình trạng bản quyền:** Public Domain tại Hoa Kỳ theo Commons:
  - tác phẩm và lời đã hết thời hạn bảo hộ (tác giả mất năm 1863 và 1885);
  - bản trình diễn và bản thu là tác phẩm của nhân viên Liên bang Hoa Kỳ được tạo trong phạm vi công vụ (17 U.S.C. § 105) — Commons ghi nhận Public Domain.
- **SHA-1 (Commons):** `3aa95778b2ac67a0caa4a6f0678bf035b0e2f129`.
- **Chỉnh sửa khi đưa vào dự án:** không cắt ghép, không xử lý lại âm thanh; chỉ đổi tên tệp thành `silent-night.mp3`. Dự án không tải lên lại máy chủ Wikimedia; tệp được sao chép tĩnh cùng trang.

## Phụ đề `assets/audio/silent-night.lrc`

- Lời bài hát **Silent Night** (tiếng Anh, John F. Young, 1859) thuộc phạm vi công cộng.
- Mốc thời gian được đặt theo các cụm hát/ngân và khung năng lượng âm thanh của bản thu, **không phải bản chép lời chính thức của nhà sản xuất**; mốc tăng dần và nằm trong thời lượng 115,91 giây. Khi nghe trên thiết bị, có thể tinh chỉnh các mốc trong tệp nếu lệch nhịp; không cần sửa mã nguồn.
- Bản thu có 8 giây đuôi yên lặng; câu cuối kết thúc trước đoạn đuôi.

## Ghi chú bản quyền khác

- Không tải, không chép lời và không nhúng bản thu/bài hát có bản quyền “Khế ước” (The Flob / CHIN). Phim mở đầu dùng lời nguyên bản của dự án; xem `docs/KHE-UOC.md`.
- `assets/dang-xinh.mp3` và lời trong phòng có từ phiên bản cũ. Kho chưa có tài liệu xác nhận quyền phân phối các nội dung đó.
