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

/// Curated Christmas listening suggestions for the 2026 season: 42 entries made up
/// of the original 30 kept intact plus 12 additions from 2026 (8 Vietnamese /
/// Vietnamese-artist picks, then 4 international releases).
///
/// Recordings are not bundled with this list. Each "Nghe" action opens YouTube
/// search results in a new tab; the search provider decides which uploads appear,
/// including covers or unofficial re-uploads. Sources and limitations are recorded
/// in README.md; these suggestions are not a popularity chart or ranking.
/// The last four additions are international 2026 releases tagged "QUỐC TẾ 2026";
/// the Vietnamese additions carry honest labels such as "MỚI 2026" and
/// "SÁNG TÁC MỚI" (see README.md for the full tag list).
pub struct NoelTrack {
    pub title: &'static str,
    pub artist: &'static str,
    pub year: &'static str,
    pub tag: &'static str,
    pub note: &'static str,
    pub query: &'static str,
}

pub static NOEL_TRACKS: &[NoelTrack] = &[
    NoelTrack {
        title: "Món Quà Giáng Sinh Của Bạn Là Tôi (Goat Remix)",
        artist: "Duy Khôi & TAN Ent",
        year: "2025",
        tag: "REMIX",
        note: "Gợi ý bản phối dance cho không khí tặng quà; chưa có số liệu xác nhận xu hướng cuối 2026.",
        query: "Duy Khôi TAN Ent Món Quà Giáng Sinh Của Bạn Là Tôi Goat Remix",
    },
    NoelTrack {
        title: "Chẳng Giống Giáng Sinh",
        artist: "Lu ft. Willistic & datfitzx",
        year: "Nhạc trẻ",
        tag: "INDIE GEN Z",
        note: "Noel với màu R&B và rap; hợp nghe cùng ánh đèn và lời chúc nhẹ nhàng.",
        query: "Lu Willistic datfitzx Chẳng Giống Giáng Sinh",
    },
    NoelTrack {
        title: "Xmas Day, Em Dau",
        artist: "PiaLinh & Dangrangto",
        year: "2025",
        tag: "EP MÙA ÔM ÔM",
        note: "Kai Đinh viết, PiaLinh và Dangrangto kể chuyện giận hờn rồi làm lành đúng Noel.",
        query: "PiaLinh Dangrangto Xmas Day Em Dau",
    },
    NoelTrack {
        title: "Noella U",
        artist: "VINAHUY",
        year: "2025",
        tag: "EP MÙA ÔM ÔM",
        note: "R&B nhẹ, hook “noella u” dễ nhớ, hợp đêm 24/12.",
        query: "VINAHUY Noella U",
    },
    NoelTrack {
        title: "Thích Em Tâm Huyết",
        artist: "Juky San",
        year: "2025",
        tag: "EP MÙA ÔM ÔM",
        note: "Pop ngọt, lời tỏ tình kiểu Giáng sinh, nghe là thấy ấm.",
        query: "Juky San Thích Em Tâm Huyết",
    },
    NoelTrack {
        title: "Điều Vô Tri Nhất (Xmas Ver.)",
        artist: "MIN & Hoàng Dũng",
        year: "2025",
        tag: "ACOUSTIC",
        note: "Bản Xmas của hit “điều vô tri nhất”, nhẹ và chữa lành.",
        query: "MIN Hoàng Dũng Điều Vô Tri Nhất Xmas Version",
    },
    NoelTrack {
        title: "Hòa Nhịp Giáng Sinh",
        artist: "MIN",
        year: "2020s",
        tag: "KINH ĐIỂN MỚI",
        note: "Vui tươi, dễ hát theo, hợp mở màn tiệc Giáng sinh.",
        query: "MIN Hòa Nhịp Giáng Sinh",
    },
    NoelTrack {
        title: "NOEL Biết Yêu",
        artist: "Tiên Tiên",
        year: "2010s",
        tag: "KINH ĐIỂN MỚI",
        note: "Giai điệu trong trẻo, lời Việt dễ thương, nghe là nhớ Noel.",
        query: "Tiên Tiên NOEL Biết Yêu",
    },
    NoelTrack {
        title: "Ringker",
        artist: "O.lew",
        year: "2025",
        tag: "POP · REMIX",
        note: "Thêm màu pop trẻ vào danh sách; thử bản gốc trước khi chọn bản remix yêu thích.",
        query: "O.lew Ringker",
    },
    NoelTrack {
        title: "Điều Ước Đêm Giáng Sinh",
        artist: "O.lew",
        year: "2025",
        tag: "MỚI",
        note: "Không khí kể chuyện, hợp đêm Giáng sinh ngồi một mình.",
        query: "O.lew Điều Ước Đêm Giáng Sinh",
    },
    NoelTrack {
        title: "Giáng Sinh Bên Em",
        artist: "B.O.M",
        year: "2020s",
        tag: "MỚI",
        note: "Pop trẻ, giai điệu bắt tai, dễ nghe lần đầu.",
        query: "B.O.M Giáng Sinh Bên Em",
    },
    NoelTrack {
        title: "Giáng Sinh Trong Mơ",
        artist: "VSTRA ft. Tyronee",
        year: "2020s",
        tag: "R&B",
        note: "Mộng mơ, hơi lười, hợp playlist đêm khuya.",
        query: "VSTRA Tyronee Giáng Sinh Trong Mơ",
    },
    NoelTrack {
        title: "Đêm Giáng Sinh Mùa Hạ",
        artist: "buitruonglinh, Big Daddy, Phúc Du, Vương Bình, Đỗ Nam Sơn",
        year: "2024",
        tag: "RAP · INDIE",
        note: "Rất Việt, rất đời, dành cho ai thích rap và một Noel không hoàn hảo.",
        query: "Đêm Giáng Sinh Mùa Hạ buitruonglinh Big Daddy Phúc Du",
    },
    NoelTrack {
        title: "Giáng Sinh Long Phụng Sum Vầy",
        artist: "Mew Amazing",
        year: "Nhạc lễ hội",
        tag: "GIÁNG XUÂN",
        note: "Không khí Noel pha Tết, vui nhộn cho nhóm bạn thích một mùa lễ khác lạ.",
        query: "Mew Amazing Giáng Sinh Long Phụng Sum Vầy",
    },
    NoelTrack {
        title: "Bài Thánh Ca Buồn",
        artist: "Đàm Vĩnh Hưng",
        year: "2000s",
        tag: "BẤT HỦ",
        note: "Bản Noel Việt buồn nhất, hợp đêm khuya và một chút hoài niệm.",
        query: "Đàm Vĩnh Hưng Bài Thánh Ca Buồn",
    },
    NoelTrack {
        title: "Hai Mùa Noel",
        artist: "Cẩm Ly · Phương Anh",
        year: "2000s",
        tag: "BẤT HỦ",
        note: "Chuyện tình đi qua hai mùa Noel, giai điệu quen đến mức thuộc lòng.",
        query: "Hai Mùa Noel Cẩm Ly Phương Anh",
    },
    NoelTrack {
        title: "Mùa Đông Năm Ấy",
        artist: "Nguyễn Hồng Ân",
        year: "2021",
        tag: "THÁNH CA",
        note: "Thánh ca Việt ấm, nhiều ca sĩ hát lại, hợp không khí giáo đường.",
        query: "Nguyễn Hồng Ân Mùa Đông Năm Ấy",
    },
    NoelTrack {
        title: "Giáng Sinh Yêu Thương",
        artist: "Thiên Khôi",
        year: "2021",
        tag: "VUI TƯƠI",
        note: "Vui nhộn, trong trẻo, hợp cả nhà cùng nghe.",
        query: "Thiên Khôi Giáng Sinh Yêu Thương",
    },
    NoelTrack {
        title: "Tuyết Rơi Đêm Giáng Sinh",
        artist: "Thùy Chi",
        year: "2010s",
        tag: "BẤT HỦ",
        note: "Giọng trong, giai điệu nhẹ, đúng kiểu tuyết rơi ngoài cửa sổ.",
        query: "Thùy Chi Tuyết Rơi Đêm Giáng Sinh",
    },
    NoelTrack {
        title: "Màu Xanh Noel",
        artist: "Nhiều nghệ sĩ",
        year: "Bất hủ",
        tag: "BẤT HỦ",
        note: "Giai điệu quen, không khí giáo đường, nghe cùng gia đình.",
        query: "Màu Xanh Noel",
    },
    NoelTrack {
        title: "Xmas Suy",
        artist: "Kai Đinh, SIVAN & Hngle",
        year: "2025",
        tag: "EP MÙA ÔM ÔM",
        note: "Một khoảng lặng giữa mùa lễ, bổ sung sắc thái trầm cho nhóm nhạc trẻ.",
        query: "Kai Đinh SIVAN Hngle xmas suy official",
    },
    NoelTrack {
        title: "Giáng Sinh Có Ai Chưa",
        artist: "Thế Anh Shinichi",
        year: "2024",
        tag: "NHẠC TRẺ",
        note: "Gợi ý tỏ tình mùa Noel, hợp thiệp gửi crush và bạn thân.",
        query: "Thế Anh Shinichi Giáng Sinh Có Ai Chưa official",
    },
    NoelTrack {
        title: "Mùa Đông Yêu Thương",
        artist: "Khởi My, Kelvin Khánh, Bảo Thạch & Phục Phạm",
        year: "Mùa lễ",
        tag: "VUI TƯƠI",
        note: "MV Noel vui nhộn, phù hợp không khí gặp gỡ và gửi quà cho bạn bè.",
        query: "Khởi My Kelvin Khánh Bảo Thạch Phục Phạm Mùa Đông Yêu Thương official",
    },
    NoelTrack {
        title: "Lời Chúc Giáng Sinh",
        artist: "Huỳnh Gia Tuấn",
        year: "Mùa lễ",
        tag: "LỜI CHÚC",
        note: "Thông điệp sẻ chia và sum vầy, hợp chủ đề sáu món quà của thiệp.",
        query: "Huỳnh Gia Tuấn Lời Chúc Giáng Sinh official",
    },
    NoelTrack {
        title: "Giáng Sinh Ấm Áp",
        artist: "Ron Vinh, Tịnh Uyên & Khánh Linh",
        year: "VOV · 2021",
        tag: "SUM VẦY",
        note: "Gợi ý tiếng Việt cho buổi tối quây quần và những lời chúc bình an.",
        query: "Ron Vinh Tịnh Uyên Khánh Linh Giáng Sinh Ấm Áp",
    },
    NoelTrack {
        title: "Ô Noel Lại Về",
        artist: "Sáng tác: Hồng Phước · nhiều bản thể hiện",
        year: "Quen thuộc",
        tag: "RỘN RÀNG",
        note: "Một lựa chọn vui cho gia đình, có thể tìm bản phối mới theo sở thích.",
        query: "Ô Noel Lại Về Hồng Phước",
    },
    NoelTrack {
        title: "Đêm Nay Noel Về",
        artist: "Sáng tác: Thanh Thảo · nhiều bản thể hiện",
        year: "Quen thuộc",
        tag: "MỪNG NOEL",
        note: "Không khí chào mừng Giáng sinh cho danh sách nghe cùng gia đình.",
        query: "Đêm Nay Noel Về Thanh Thảo",
    },
    NoelTrack {
        title: "Dư Âm Mùa Giáng Sinh",
        artist: "Sáng tác: Ngân Giang · nhiều bản thể hiện",
        year: "Quen thuộc",
        tag: "HOÀI NIỆM",
        note: "Thêm lựa chọn trữ tình cho người thích Noel yên tĩnh và sâu lắng.",
        query: "Dư Âm Mùa Giáng Sinh Ngân Giang",
    },
    NoelTrack {
        title: "Ông Già Noel Ơi",
        artist: "Sáng tác: Ngọc Lễ · nhiều bản thể hiện",
        year: "Quen thuộc",
        tag: "GIA ĐÌNH",
        note: "Giai điệu thiếu nhi dễ hát theo, hợp gửi thiệp cho gia đình có em nhỏ.",
        query: "Ông Già Noel Ơi Ngọc Lễ",
    },
    NoelTrack {
        title: "Ông Già Noel Vui Tính",
        artist: "Sáng tác: Nguyễn Quốc Việt · nhiều bản thể hiện",
        year: "Quen thuộc",
        tag: "GIA ĐÌNH",
        note: "Một lựa chọn vui cho các bé, bổ sung bên cạnh nhóm pop và remix.",
        query: "Ông Già Noel Vui Tính Nguyễn Quốc Việt",
    },
    // 12 mục bổ sung (đối chiếu 23/12/2026, nguồn chi tiết trong README.md).
    // Không gắn nhãn xếp hạng hay "viral"; mục quốc tế được đánh dấu rõ ở tag.
    NoelTrack {
        title: "Thế giới này sẽ dịu dàng với em",
        artist: "Kai Đinh, MIN & Hoàng Tôn",
        year: "2026",
        tag: "MỚI 2026",
        note: "Phát hành tối 8/12/2026 theo Saobiz; nối tiếp loạt sản phẩm Giáng sinh của Kai Đinh (EP mùa ôm ôm 2025).",
        query: "Kai Đinh MIN Hoàng Tôn Thế giới này sẽ dịu dàng với em",
    },
    NoelTrack {
        title: "ĐÊM NOEL",
        artist: "Vương Thảo Như",
        year: "2026",
        tag: "MỚI 2026",
        note: "Đĩa đơn Giáng sinh 2026 trên Spotify; gợi ý cho không khí đêm 24/12.",
        query: "Vương Thảo Như ĐÊM NOEL 2026",
    },
    NoelTrack {
        title: "MERRY CHRISTMAS!",
        artist: "Em Như · Vương Thảo Như",
        year: "2026",
        tag: "NOEL REMIX 2026",
        note: "Nằm trong tuyển tập Noel Remix 2026 gồm 6 sáng tác mới, giới thiệu trên trang chính thức của Em Như (kèm hashtag Vương Thảo Như).",
        query: "Em Như Vương Thảo Như MERRY CHRISTMAS 2026",
    },
    NoelTrack {
        title: "This Christmas",
        artist: "JYT",
        year: "2026",
        tag: "R&B · POP",
        note: "Đĩa đơn Giáng sinh 2026 trên Apple Music và Spotify; chưa có số liệu xếp hạng tại Việt Nam.",
        query: "JYT This Christmas 2026",
    },
    NoelTrack {
        title: "Phố Vui Giáng Sinh",
        artist: "Phan Hằng · Soong Music",
        year: "2026",
        tag: "GIÁNG XUÂN",
        note: "Sản phẩm của Phan Hằng và nhóm sáng tác/hoà âm độc lập Soong Music, phát hành ngày 6/12/2026; chưa có số liệu thị trường.",
        query: "Phan Hằng Soong Music Phố Vui Giáng Sinh",
    },
    NoelTrack {
        title: "Giáng Sinh Mình Có Nhau",
        artist: "Võ Thanh Phụng",
        year: "2026",
        tag: "SÁNG TÁC MỚI",
        note: "Sáng tác độc lập đăng trên kênh YouTube cá nhân; lượt xem còn khiêm tốn tại thời điểm đối chiếu, gợi ý để nghe thử.",
        query: "Võ Thanh Phụng Giáng Sinh Mình Có Nhau 2026",
    },
    NoelTrack {
        title: "Hẹn Em Đêm Giáng Sinh",
        artist: "Võ Thanh Phụng",
        year: "2026",
        tag: "SÁNG TÁC MỚI",
        note: "Sáng tác độc lập năm 2026 của Võ Thanh Phụng trên kênh YouTube cá nhân; nghe thử trước khi chọn bản thu yêu thích.",
        query: "Võ Thanh Phụng Hẹn Em Đêm Giáng Sinh 2026",
    },
    NoelTrack {
        title: "Giáng Sinh Trao Yêu Thương",
        artist: "Võ Thanh Phụng",
        year: "2026",
        tag: "SÁNG TÁC MỚI",
        note: "Sáng tác độc lập năm 2026 trên kênh YouTube cá nhân của tác giả; lượt xem còn khiêm tốn, không phải bản phát hành của nhãn lớn.",
        query: "Võ Thanh Phụng Giáng Sinh Trao Yêu Thương 2026",
    },
    NoelTrack {
        title: "Calico Christmas",
        artist: "Lana Del Rey",
        year: "2026",
        tag: "QUỐC TẾ 2026",
        note: "Ca khúc Giáng sinh đầu tiên của Lana Del Rey, phát hành ngày 3/12/2026 theo Tuổi Trẻ; chưa có nguồn về thứ hạng.",
        query: "Lana Del Rey Calico Christmas",
    },
    NoelTrack {
        title: "take me home (4 christmas)",
        artist: "Olivia Rodrigo",
        year: "2026",
        tag: "QUỐC TẾ 2026",
        note: "Một trong hai sáng tác Giáng sinh đầu tay của Olivia Rodrigo trong tháng 12/2026, có MV riêng (Tuổi Trẻ); chưa có nguồn về thứ hạng.",
        query: "Olivia Rodrigo take me home 4 christmas",
    },
    NoelTrack {
        title: "Christmas Came Early",
        artist: "LISA (BLACKPINK)",
        year: "2026",
        tag: "QUỐC TẾ 2026",
        note: "Ca khúc pop được LISA giới thiệu lần đầu ở phần encore đêm diễn Viva La Lisa tại Las Vegas (Tuổi Trẻ).",
        query: "LISA Christmas Came Early",
    },
    NoelTrack {
        title: "Christmas Wonderland",
        artist: "Ava Max",
        year: "2026",
        tag: "QUỐC TẾ 2026",
        note: "Bản dance-pop Giáng sinh 2026 của Ava Max, nối tiếp Christmas Without You (2020) và 1 Wish (2024), theo Tuổi Trẻ.",
        query: "Ava Max Christmas Wonderland",
    },
];

/// Lời thoại mở đầu, đi từng câu khi người dùng chạm.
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
        text: "U là trời",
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
