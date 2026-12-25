/// Một bài hát đóng gói sẵn trong ứng dụng.
pub struct Track {
    pub src: &'static str,
    pub title: &'static str,
    pub artist: &'static str,
    pub lrc: &'static str,
}

/// Bài hát mặc định của trang.
pub struct MusicConfig {
    pub src: &'static str,
    pub title: &'static str,
    pub artist: &'static str,
    pub loop_track: bool,
}

pub static MUSIC_CONFIG: MusicConfig = MusicConfig {
    src: "./assets/dang-xinh.mp3",
    title: "Dáng Xinh",
    artist: "LOW G · TRUNG G · RAP NHẬT LÀM",
    loop_track: true,
};

/// Phụ đề Silent Night (lời tiếng Anh thuộc phạm vi công cộng, John F. Young 1859).
/// Mốc thời gian khớp theo cụm hát của bản thu 115,91 giây; xem `assets/audio/ATTRIBUTION.md`.
pub const SILENT_NIGHT_LRC: &str = include_str!("../../assets/audio/silent-night.lrc");

/// Danh sách bài hát đóng gói sẵn. Phần tử 0 luôn là bài mặc định `MUSIC_CONFIG`.
pub static BUNDLED_TRACKS: &[Track] = &[
    Track {
        src: "./assets/dang-xinh.mp3",
        title: "Dáng Xinh",
        artist: "LOW G · TRUNG G · RAP NHẬT LÀM",
        lrc: "",
    },
    Track {
        src: "./assets/audio/silent-night.mp3",
        title: "Silent Night",
        artist: "The Singing Sergeants · United States Air Force Band",
        lrc: SILENT_NIGHT_LRC,
    },
];
