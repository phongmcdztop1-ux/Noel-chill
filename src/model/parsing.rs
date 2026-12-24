use super::wishes::WISHES;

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
