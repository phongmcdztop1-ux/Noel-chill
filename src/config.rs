use crate::model::{MusicConfig, INTRO_STORY, LYRIC_OFFSET, MUSIC_CONFIG, WISHES};

pub const STORAGE_KEY: &str = "noel-content-v1";
pub const MAX_CONFIG: usize = 24_000;

#[derive(Clone, PartialEq, Debug)]
pub struct CardWish {
    pub title: String,
    pub message: String,
}

#[derive(Clone, PartialEq, Debug)]
pub struct Content {
    pub sender: String,
    pub recipient: String,
    pub signature: String,
    pub story: Vec<String>,
    pub wishes: Vec<CardWish>,
    pub music_title: String,
    pub music_artist: String,
    pub music_src: String,
    pub lyric_offset: f64,
}

impl Default for Content {
    fn default() -> Self {
        let music: &MusicConfig = &MUSIC_CONFIG;
        Self {
            sender: "DEV Phong".into(),
            recipient: "bạn".into(),
            signature: "DEV Phong".into(),
            story: INTRO_STORY.iter().map(|s| (*s).into()).collect(),
            wishes: WISHES
                .iter()
                .map(|w| CardWish {
                    title: w.title.into(),
                    message: w.message.into(),
                })
                .collect(),
            music_title: music.title.into(),
            music_artist: music.artist.into(),
            music_src: music.src.into(),
            lyric_offset: LYRIC_OFFSET,
        }
    }
}

impl Content {
    pub fn validate(&self) -> Result<(), String> {
        let valid = |s: &str, n: usize| {
            !s.trim().is_empty()
                && s.chars().count() <= n
                && !s.chars().any(|c| c.is_control() && c != '\n')
        };
        if !valid(&self.sender, 80) || !valid(&self.recipient, 80) || !valid(&self.signature, 120) {
            return Err(
                "Tên không được để trống (tối đa 80 ký tự); chữ ký tối đa 120 ký tự.".into(),
            );
        }
        if self.story.len() != 10 || self.story.iter().any(|s| !valid(s, 300)) {
            return Err("Cần đủ 10 lời dẫn, mỗi lời từ 1 đến 300 ký tự.".into());
        }
        if self.wishes.len() != 6
            || self
                .wishes
                .iter()
                .any(|w| !valid(&w.title, 100) || !valid(&w.message, 1200))
        {
            return Err(
                "Cần đủ sáu lời chúc: tiêu đề tối đa 100, nội dung tối đa 1.200 ký tự.".into(),
            );
        }
        if !valid(&self.music_title, 120)
            || !valid(&self.music_artist, 120)
            || !self.lyric_offset.is_finite()
            || self.lyric_offset.abs() > 30.0
        {
            return Err(
                "Thông tin nhạc cần có tên bài, nghệ sĩ; lệch lời từ −30 đến 30 giây.".into(),
            );
        }
        let authority = self
            .music_src
            .strip_prefix("https://")
            .unwrap_or_default()
            .split(['/', '?', '#'])
            .next()
            .unwrap_or_default();
        if self.music_src != MUSIC_CONFIG.src
            && (!self.music_src.starts_with("https://")
                || authority.is_empty()
                || authority.contains(['@', '<', '>', '"', '\\'])
                || self.music_src.len() > 1500
                || self
                    .music_src
                    .chars()
                    .any(|c| c.is_whitespace() || c.is_control()))
        {
            return Err("Địa chỉ nhạc phải là liên kết HTTPS công khai hoặc nhạc mặc định.".into());
        }
        if self.encode().len() > MAX_CONFIG {
            return Err("Nội dung quá dài để lưu và tạo liên kết (tối đa 24 KB).".into());
        }
        Ok(())
    }

    /// Versioned UTF-8 text, percent-encoded fields separated by ~, never HTML.
    pub fn encode(&self) -> String {
        let lyric_offset = self.lyric_offset.to_string();
        let mut fields = vec![
            "noel-v1",
            self.sender.as_str(),
            self.recipient.as_str(),
            self.signature.as_str(),
            self.music_title.as_str(),
            self.music_artist.as_str(),
            self.music_src.as_str(),
            lyric_offset.as_str(),
        ];
        fields.extend(self.story.iter().map(String::as_str));
        for w in &self.wishes {
            fields.extend([w.title.as_str(), w.message.as_str()]);
        }
        fields.into_iter().map(escape).collect::<Vec<_>>().join("~")
    }

    pub fn decode(raw: &str) -> Result<Self, String> {
        if raw.len() > MAX_CONFIG {
            return Err("Liên kết hoặc tệp nội dung quá dài.".into());
        }
        let raw = raw
            .trim_start_matches('\u{feff}')
            .trim_end_matches(['\r', '\n']);
        let fields: Vec<String> = raw
            .split('~')
            .take(31)
            .map(unescape)
            .collect::<Result<_, _>>()?;
        if fields.len() != 30 || fields[0] != "noel-v1" {
            return Err("Nội dung thiếu trường hoặc không đúng phiên bản Noël.".into());
        }
        fn take_field(rest: &mut impl Iterator<Item = String>) -> Result<String, String> {
            rest.next()
                .ok_or_else(|| "Nội dung thiếu trường hoặc không đúng phiên bản Noël.".into())
        }
        let mut rest = fields.into_iter().skip(1);
        let sender = take_field(&mut rest)?;
        let recipient = take_field(&mut rest)?;
        let signature = take_field(&mut rest)?;
        let music_title = take_field(&mut rest)?;
        let music_artist = take_field(&mut rest)?;
        let music_src = take_field(&mut rest)?;
        let lyric_offset = take_field(&mut rest)?
            .parse()
            .map_err(|_| "Độ lệch lời không hợp lệ.")?;
        let story: Vec<String> = rest.by_ref().take(10).collect();
        let mut wishes = Vec::with_capacity(6);
        for _ in 0..6 {
            wishes.push(CardWish {
                title: take_field(&mut rest)?,
                message: take_field(&mut rest)?,
            });
        }
        let content = Self {
            sender,
            recipient,
            signature,
            story,
            wishes,
            music_title,
            music_artist,
            music_src,
            lyric_offset,
        };
        content.validate()?;
        Ok(content)
    }
}

pub(crate) fn escape(s: &str) -> String {
    s.bytes()
        .map(|b| {
            if b.is_ascii_alphanumeric() || b"-_.".contains(&b) {
                (b as char).to_string()
            } else {
                format!("%{b:02X}")
            }
        })
        .collect()
}

pub(crate) fn unescape(s: &str) -> Result<String, String> {
    let mut out = Vec::new();
    let bytes = s.as_bytes();
    let mut i = 0;
    while i < bytes.len() {
        if bytes[i] == b'%' {
            let h = s.get(i + 1..i + 3).ok_or("Mã liên kết bị thiếu.")?;
            if !h.bytes().all(|c| c.is_ascii_hexdigit()) {
                return Err("Mã liên kết không hợp lệ.".into());
            }
            out.push(u8::from_str_radix(h, 16).map_err(|_| "Mã liên kết không hợp lệ.")?);
            i += 3;
        } else {
            out.push(bytes[i]);
            i += 1;
        }
    }
    String::from_utf8(out).map_err(|_| "Nội dung không phải văn bản UTF-8.".into())
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn unicode_roundtrip() {
        let c = Content {
            recipient: "Linh 🎄 ~ % & <script>".into(),
            ..Content::default()
        };
        assert_eq!(Content::decode(&c.encode()).unwrap(), c);
        assert_eq!(
            Content::decode(&format!("\u{feff}{}\r\n", c.encode())).unwrap(),
            c
        );
        assert!(Content::decode(&(c.encode() + "~extra")).is_err());
        assert!(unescape("%+1").is_err());
    }
    #[test]
    fn invalid_is_rejected() {
        for raw in ["", "noel-v2", "%", "%FF", "%GG"] {
            assert!(Content::decode(raw).is_err());
        }
        let mut c = Content {
            music_src: "javascript:alert(1)".into(),
            ..Content::default()
        };
        assert!(c.validate().is_err());
        c = Content::default();
        c.wishes[0].message = " ".into();
        assert!(c.validate().is_err());
    }
}
