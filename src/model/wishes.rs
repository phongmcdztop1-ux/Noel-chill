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
