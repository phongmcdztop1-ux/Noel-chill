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
    artist: "LOW G · TRUNGG · RAP NHÀ LÀM",
    loop_track: true,
};
