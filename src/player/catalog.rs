pub(super) fn youtube_search(query: &str) -> String {
    format!(
        "https://www.youtube.com/results?search_query={}",
        crate::config::escape(query)
    )
}

/// Lowercase + strip Vietnamese diacritics so "noel" finds "Noël"-style titles
/// and "giang sinh" finds "Giáng Sinh" without any extra crate.
pub(super) fn fold(input: &str) -> String {
    let mut out = String::with_capacity(input.len());
    for ch in input.chars() {
        let lower = ch.to_lowercase().next().unwrap_or(ch);
        let base = match lower {
            'à' | 'á' | 'ả' | 'ã' | 'ạ' | 'ă' | 'ằ' | 'ắ' | 'ẳ' | 'ẵ' | 'ặ' | 'â' | 'ầ' | 'ấ'
            | 'ẩ' | 'ẫ' | 'ậ' => 'a',
            'è' | 'é' | 'ẻ' | 'ẽ' | 'ẹ' | 'ê' | 'ề' | 'ế' | 'ể' | 'ễ' | 'ệ' => {
                'e'
            }
            'ì' | 'í' | 'ỉ' | 'ĩ' | 'ị' => 'i',
            'ò' | 'ó' | 'ỏ' | 'õ' | 'ọ' | 'ô' | 'ồ' | 'ố' | 'ổ' | 'ỗ' | 'ộ' | 'ơ' | 'ờ' | 'ớ'
            | 'ở' | 'ỡ' | 'ợ' => 'o',
            'ù' | 'ú' | 'ủ' | 'ũ' | 'ụ' | 'ư' | 'ừ' | 'ứ' | 'ử' | 'ữ' | 'ự' => {
                'u'
            }
            'ỳ' | 'ý' | 'ỷ' | 'ỹ' | 'ỵ' => 'y',
            'đ' => 'd',
            other => other,
        };
        out.push(base);
    }
    out
}

pub(super) fn track_matches(
    track: &crate::model::NoelTrack,
    tokens: &[String],
    tag: Option<&'static str>,
) -> bool {
    if let Some(active) = tag {
        if track.tag != active {
            return false;
        }
    }
    if tokens.is_empty() {
        return true;
    }
    let hay = format!(
        "{} {} {} {} {}",
        fold(track.title),
        fold(track.artist),
        fold(track.tag),
        fold(track.year),
        fold(track.note)
    );
    tokens.iter().all(|token| hay.contains(token.as_str()))
}

pub(super) fn radio_matches(track: &crate::radio::RadioTrack, tokens: &[String]) -> bool {
    if tokens.is_empty() {
        return true;
    }
    let hay = format!(
        "{} {} {}",
        fold(track.title),
        fold(track.artist),
        fold(track.license)
    );
    tokens.iter().all(|token| hay.contains(token.as_str()))
}
