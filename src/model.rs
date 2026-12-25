//! Shared static content, configuration and helpers for the Noël page.

mod lyrics;
mod music;
mod parsing;
mod story;
mod tracks;
mod wishes;

pub use lyrics::{format_time, Lyric, LYRICS, LYRIC_OFFSET};
pub use music::{MusicConfig, BUNDLED_TRACKS, MUSIC_CONFIG};
pub use parsing::{audio_filename, newly_complete, parse_opened};
pub use story::INTRO_STORY;
pub use tracks::{NoelTrack, NOEL_TRACKS};
pub use wishes::{Wish, WISHES};

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn time_and_extensions() {
        assert_eq!(format_time(f64::NAN), "0:00");
        assert_eq!(format_time(-1.0), "0:00");
        assert_eq!(format_time(125.9), "2:05");
        assert!(audio_filename("Nhạc.MP3"));
        assert!(!audio_filename("tracknotmp3"));
        assert!(!audio_filename(".mp3"));
        assert!(!audio_filename("a.mp3.exe"));
    }
    #[test]
    fn complete_only_once_per_round() {
        let mut set = std::collections::HashSet::from([0, 1, 2, 3, 4]);
        assert!(newly_complete(&set, 5));
        set.insert(5);
        assert!(!newly_complete(&set, 5));
        set.clear();
        assert!(!newly_complete(&set, 0));
    }
    #[test]
    fn saved_gifts_validate() {
        assert_eq!(parse_opened("0,2,2,5").unwrap().len(), 3);
        for raw in ["1,6", "0,bad", "-1", "1,", "99"] {
            assert!(parse_opened(raw).is_err());
        }
        assert!(parse_opened("").unwrap().is_empty());
    }
}
