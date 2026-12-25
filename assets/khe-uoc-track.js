// Cổng cắm bản thu hợp pháp cho phim "Khế ước".
//
// Mặc định TẮT: phim dùng đồng hồ nội bộ và lời nguyên bản trong
// `assets/khe-uoc-data.js`; dự án KHÔNG tải và KHÔNG nhúng bản thu/lời bài hát
// "Khế ước" của The Flob / CHIN hay bất kỳ bên thứ ba nào.
//
// Nếu bạn sở hữu quyền sử dụng hợp pháp một bản thu và lời của bài "Khế ước":
//   1. Đặt tệp MP3 và LRC hợp pháp vào assets/khe-uoc.mp3 và assets/khe-uoc.lrc.
//   2. Đổi `enabled` bên dưới thành true (và ghi rõ nguồn/giấy phép vào docs/KHE-UOC.md).
// Khi bật, phim sẽ thử phát audio và đồng bộ thời gian + lời LRC theo
// `audio.currentTime`; nếu trình duyệt chặn tự phát, phim vẫn chạy bằng đồng hồ
// nội bộ và lời LRC đã nạp (không có tệp thì quay về lời nguyên bản).
export const KHE_UOC_TRACK = {
  enabled: false,
  audio: './assets/khe-uoc.mp3',
  lrc: './assets/khe-uoc.lrc',
  title: 'Khế ước',
  credit: '',
};

export default KHE_UOC_TRACK;
