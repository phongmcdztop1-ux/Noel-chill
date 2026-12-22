pub struct Wish {
    pub color: &'static str,
    pub lid: &'static str,
    pub title: &'static str,
    pub message: &'static str,
}

pub static WISHES: &[Wish] = &[
    Wish {
        color: "#bb3b46", lid: "#ffd180", title: "Một mùa an yên",
        message: "Chúc bạn một Giáng sinh thật bình yên. Mong những ngày lạnh nhất cũng có một bàn tay ấm, một lời hỏi han và một nơi để bạn luôn muốn trở về.",
    },
    Wish {
        color: "#649cbd", lid: "#e5f8ff", title: "Niềm vui nho nhỏ",
        message: "Mong bạn luôn tìm thấy niềm vui trong những điều thật nhỏ: một tách cacao ấm, một bài hát quen, hay một tin nhắn đến đúng lúc. Giáng sinh vui vẻ nhé!",
    },
    Wish {
        color: "#da7998", lid: "#ffe6cb", title: "Bạn xứng đáng được yêu",
        message: "Dù năm vừa qua có thế nào, bạn cũng đã cố gắng rất nhiều rồi. Chúc bạn được yêu thương thật dịu dàng, được lắng nghe và được là chính mình mỗi ngày.",
    },
    Wish {
        color: "#517b51", lid: "#dcb076", title: "Điều ước thành thật",
        message: "Gửi một chút may mắn đến những điều bạn đang ấp ủ. Mong ước mơ của bạn có thêm can đảm để bắt đầu, thêm kiên nhẫn để lớn lên và một ngày thật đẹp để thành hiện thực.",
    },
    Wish {
        color: "#8357b2", lid: "#e9dbff", title: "Một cái ôm thật ấm",
        message: "Nếu hôm nay hơi mệt, cứ nghỉ một chút nhé. Món quà này là một cái ôm nhỏ, nhắc bạn rằng bạn không cần phải mạnh mẽ mọi lúc. Mong lòng bạn nhẹ hơn một chút.",
    },
    Wish {
        color: "#f3ecdc", lid: "#d49d54", title: "Hẹn những ngày rực rỡ",
        message: "Chúc những ngày phía trước của bạn có thật nhiều tiếng cười, những cuộc gặp đáng nhớ và những người luôn ở lại. Cảm ơn bạn vì đã có mặt trong mùa Giáng sinh này.",
    },
];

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

/// Lời thoại mở đầu, đi từng câu khi người dùng chạm (kiểu mẫu.html).
pub static INTRO_STORY: &[&str] = &[
    "đợi chút xíu nha...",
    "này cậu gì ơi",
    "tớ là ông già Noel đây",
    "hôm nay tớ nhận lệnh từ DEV Phong đi gửi quà cho cậu",
    "giáng sinh rồi",
    "nên tớ muốn chúc cậu...",
    "một mùa an yên, thật nhiều tiếng cười",
    "và một cái cây thông nè",
    "trên đó có sáu món quà tớ giấu cậu nè",
    "chạm giữ món quà, cùng tớ mở điều kỳ diệu nhé",
];

/// Độ lệch −1 giây kế thừa từ bản cũ; chưa xác minh bằng nghe lại.
pub const LYRIC_OFFSET: f64 = -1.0;

/// Mốc câu được giữ từ bản cũ, chưa xác minh lại bằng nghe thực tế.
pub struct Lyric {
    pub time: f64,
    pub text: &'static str,
}

pub static LYRICS: &[Lyric] = &[
    Lyric {
        time: 14.60,
        text: "Smoking that purp",
    },
    Lyric {
        time: 15.90,
        text: "Hai chân lowkey đi Nike Blazer",
    },
    Lyric {
        time: 18.76,
        text: "She got served",
    },
    Lyric {
        time: 19.73,
        text: "Ain't told a bad bitch that she's my girl",
    },
    Lyric {
        time: 22.46,
        text: "Em ấy y tá",
    },
    Lyric {
        time: 23.42,
        text: "Tay xin Insta, tay tiêm tao Pfizer",
    },
    Lyric {
        time: 26.05,
        text: "Em ấy thấy nhớ",
    },
    Lyric {
        time: 27.15,
        text: "Nhắn \"Nhớ em không?\" nhưng tao hỏi \"Ai ker?\"",
    },
    Lyric {
        time: 29.28,
        text: "Tao mua cây thông",
    },
    Lyric {
        time: 30.87,
        text: "Tao treo con grillz tao lên trên cây thông",
    },
    Lyric {
        time: 33.46,
        text: "Tao mua chăn bông",
    },
    Lyric {
        time: 34.47,
        text: "Xong đắp lên đôi Puma trong đêm đông",
    },
    Lyric {
        time: 36.76,
        text: "Tao mua thần lùn",
    },
    Lyric {
        time: 38.02,
        text: "Xong flex cùng các em ở trên Hàng Bún",
    },
    Lyric {
        time: 40.51,
        text: "Bốn em hộ tống",
    },
    Lyric {
        time: 41.75,
        text: "Thêm ba em nữa thành bảy con tuần lộc",
    },
    Lyric {
        time: 43.74,
        text: "Ngắm nhìn trời",
    },
    Lyric {
        time: 45.08,
        text: "Quá tuyệt vời",
    },
    Lyric {
        time: 46.45,
        text: "Oắn đờ phùn",
    },
    Lyric {
        time: 47.59,
        text: "Đứng đầu đường",
    },
    Lyric {
        time: 48.92,
        text: "Sáng cả phường",
    },
    Lyric {
        time: 50.28,
        text: "Tất đầu giường",
    },
    Lyric {
        time: 51.03,
        text: "Ấm cả nhà",
    },
    Lyric {
        time: 52.48,
        text: "Dán hộp quà",
    },
    Lyric {
        time: 53.75,
        text: "Với bàn là",
    },
    Lyric {
        time: 54.73,
        text: "Thiếu đàn bà",
    },
    Lyric {
        time: 56.27,
        text: "Đúng bọn gà",
    },
    Lyric {
        time: 57.47,
        text: "Bố về nhà",
    },
    Lyric {
        time: 58.95,
        text: "Đêm noel",
    },
    Lyric {
        time: 60.06,
        text: "Dòng người vội vã đang có em ngang qua",
    },
    Lyric {
        time: 62.66,
        text: "Mua em hoa",
    },
    Lyric {
        time: 63.75,
        text: "Voulez-vous coucher avec moi ce soir?",
    },
    Lyric {
        time: 66.26,
        text: "Ra Láng Hạ",
    },
    Lyric {
        time: 67.42,
        text: "Mua túi LV đang sale tầng dưới",
    },
    Lyric {
        time: 70.00,
        text: "Em đang quạu",
    },
    Lyric {
        time: 71.03,
        text: "Nhận quà một phát, Louis vui tươi",
    },
    Lyric {
        time: 73.05,
        text: "Nướng gà và giấu hộp quà",
    },
    Lyric {
        time: 74.64,
        text: "Muốn làm một miếng nhưng tao đang đợi bọn nó về nhà",
    },
    Lyric {
        time: 76.98,
        text: "Rán thịt ở dưới sàn nhà",
    },
    Lyric {
        time: 78.23,
        text: "Phóng ra Vincom bếch một đống áo hoodie giảm giá",
    },
    Lyric {
        time: 80.52,
        text: "Em tao đi xem bể cá",
    },
    Lyric {
        time: 81.94,
        text: "Tao milly rock khi thấy cửa hàng bật nhạc jazz",
    },
    Lyric {
        time: 84.20,
        text: "Ra siêu thị mua hàng hóa",
    },
    Lyric {
        time: 85.58,
        text: "Nó mãi ngắm gái nên dưới quần lồi như bướu lạc đà",
    },
    Lyric {
        time: 88.07,
        text: "Nhờ thằng em mua đèn lấp lánh để trang trí ở quầy hoa (ơ xong sao?)",
    },
    Lyric {
        time: 92.52,
        text: "Nó mua đèn LED để quẩy bar (ơ)",
    },
    Lyric {
        time: 94.93,
        text: "Tao bảo cháu tao muốn quà thì phải viết thư cho Santa (chả thế)",
    },
    Lyric {
        time: 98.42,
        text: "Về nhà thấy tiếng tạch tạch tạch",
    },
    Lyric {
        time: 99.81,
        text: "Nó viết thư trên Google Drive",
    },
    Lyric {
        time: 102.69,
        text: "U là trời",
    },
    Lyric {
        time: 103.91,
        text: "Quá tuyệt vời",
    },
    Lyric {
        time: 105.23,
        text: "Oắn đờ phùn",
    },
    Lyric {
        time: 106.27,
        text: "Đứng đầu đường",
    },
    Lyric {
        time: 107.55,
        text: "Sáng cả phường",
    },
    Lyric {
        time: 108.82,
        text: "Tất đầu giường",
    },
    Lyric {
        time: 109.62,
        text: "Ấm cả nhà",
    },
    Lyric {
        time: 111.18,
        text: "Dán hộp quà",
    },
    Lyric {
        time: 112.69,
        text: "Với bàn là",
    },
    Lyric {
        time: 113.40,
        text: "Thiếu đàn bà",
    },
    Lyric {
        time: 114.93,
        text: "Đúng bọn gà",
    },
    Lyric {
        time: 116.06,
        text: "Bố về nhà",
    },
    Lyric {
        time: 117.56,
        text: "Tiếng thánh ca reo từ nhà thờ lớn",
    },
    Lyric {
        time: 120.19,
        text: "Tiếng nhạc Michael Bublé từ Cộng cà phê",
    },
    Lyric {
        time: 123.02,
        text: "Tiếng vít ga của ông già noel bốc đầu trên phố Huế",
    },
    Lyric {
        time: 126.78,
        text: "Và tiếng ad-lib yêu thích của rapper bạn đang nghe khi anh ấy đổi flow (chuyển)",
    },
    Lyric {
        time: 130.78,
        text: "Tao check trên người toàn second-hand nhưng không sao",
    },
    Lyric {
        time: 134.16,
        text: "Nike backdoor rẻ vl tao như ngôi sao",
    },
    Lyric {
        time: 138.03,
        text: "Fan tao tặng quà bảo em gửi thiệp từ bên Ý",
    },
    Lyric {
        time: 141.63,
        text: "Merry Christmas nhưng lại love from Gẻmany",
    },
    Lyric {
        time: 145.34,
        text: "Đêm về chuẩn bị đi ngủ",
    },
    Lyric {
        time: 146.77,
        text: "Thì bỗng dưng tao bị xoáy một phát vào vực sâu (ơ xong sao?)",
    },
    Lyric {
        time: 151.16,
        text: "Mở mắt không rõ mình ở đâu? (ơ)",
    },
    Lyric {
        time: 153.49,
        text: "Tao rơi một phát xuống giường, nhưng giường này hơi khang khác",
    },
    Lyric {
        time: 157.28,
        text: "Và có một cô gái ngủ bên cạnh khi tao vừa quay sang",
    },
    Lyric {
        time: 160.63,
        text: "Quay lên trên đầu giường",
    },
    Lyric {
        time: 162.56,
        text: "Đầu giường treo chiếc tất",
    },
    Lyric {
        time: 164.20,
        text: "Có lá thư bên cạnh",
    },
    Lyric {
        time: 165.98,
        text: "Tao bóc lá thư đọc thầm (có gì?)",
    },
    Lyric {
        time: 167.98,
        text: "\"Tuy năm nay con đã lớn, nhưng con ước lần cuối thôi",
    },
    Lyric {
        time: 171.51,
        text: "Hãy tặng con chàng rapper đẹp trai nhất đất Hà Nội\"",
    },
    Lyric {
        time: 175.87,
        text: "U la trời",
    },
    Lyric {
        time: 176.90,
        text: "Quá tuyệt vời",
    },
    Lyric {
        time: 178.35,
        text: "Oắn đờ phùn",
    },
    Lyric {
        time: 179.44,
        text: "Đứng đầu đường",
    },
    Lyric {
        time: 180.75,
        text: "Sáng cả phường",
    },
    Lyric {
        time: 182.27,
        text: "Tất đầu giường",
    },
    Lyric {
        time: 182.97,
        text: "Ấm cả nhà",
    },
    Lyric {
        time: 184.44,
        text: "Dán hộp quà",
    },
    Lyric {
        time: 185.87,
        text: "Với bàn là",
    },
    Lyric {
        time: 186.77,
        text: "Thiếu đàn bà",
    },
    Lyric {
        time: 187.88,
        text: "Đúng bọn gà",
    },
    Lyric {
        time: 189.43,
        text: "Bố về nhà",
    },
];

pub fn format_time(value: f64) -> String {
    if !value.is_finite() || value < 0.0 {
        return "0:00".to_string();
    }
    format!("{}:{:02}", (value / 60.0) as u32, (value % 60.0) as u32)
}

pub fn audio_filename(name: &str) -> bool {
    name.rsplit_once('.').is_some_and(|(base, ext)| {
        !base.is_empty()
            && ["mp3", "wav", "m4a", "ogg", "aac", "flac", "opus"]
                .contains(&ext.to_ascii_lowercase().as_str())
    })
}

pub fn newly_complete(before: &std::collections::HashSet<usize>, id: usize) -> bool {
    id < WISHES.len() && !before.contains(&id) && before.len() + 1 == WISHES.len()
}

pub fn parse_opened(raw: &str) -> Result<std::collections::HashSet<usize>, String> {
    if raw.len() > 32 {
        return Err("Tiến trình quà đã lưu không hợp lệ. Đang bắt đầu lượt mới.".into());
    }
    if raw.is_empty() {
        return Ok(std::collections::HashSet::new());
    }
    raw.split(',')
        .map(|p| {
            p.parse::<usize>()
                .ok()
                .filter(|&n| n < WISHES.len())
                .ok_or_else(|| "Tiến trình quà đã lưu bị lỗi. Đang bắt đầu lượt mới.".into())
        })
        .collect()
}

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
