use crate::model::{Lyric, LYRICS};

#[derive(Clone, PartialEq, Debug)]
pub struct Line {
    pub time: f64,
    pub text: String,
    pub words: Vec<(f64, String)>,
}

pub fn defaults() -> Vec<Line> {
    LYRICS
        .iter()
        .map(|l: &Lyric| Line {
            time: l.time,
            text: l.text.into(),
            words: vec![],
        })
        .collect()
}

pub fn at(lines: &[Line], time: f64, offset: f64) -> Option<usize> {
    if !time.is_finite() || !offset.is_finite() {
        return None;
    }
    let t = time - offset;
    let i = lines
        .partition_point(|line| line.time <= t)
        .checked_sub(1)?;
    let last_mark = lines[i].words.last().map_or(lines[i].time, |word| word.0);
    if i + 1 == lines.len() && t >= last_mark + 6.0 {
        None
    } else {
        Some(i)
    }
}

fn timestamp(s: &str) -> Option<f64> {
    let (m, s) = s.split_once(':')?;
    let digits = |v: &str| !v.is_empty() && v.bytes().all(|b| b.is_ascii_digit());
    let mut seconds = s.split('.');
    if !digits(m) || !digits(seconds.next()?) || seconds.next().is_some_and(|v| !digits(v)) {
        return None;
    }
    let m: u32 = m.parse().ok()?;
    let s: f64 = s.parse().ok()?;
    (s.is_finite() && (0.0..60.0).contains(&s)).then_some(m as f64 * 60.0 + s)
}

pub fn parse(raw: &str) -> Result<Vec<Line>, String> {
    if raw.len() > 512_000 {
        return Err("Tệp lời quá lớn (tối đa 500 KB).".into());
    }
    let mut lines = vec![];
    let mut remaining = 2_048_000;
    let mut offset = 0.0;
    for (n, source) in raw.lines().enumerate() {
        let mut text = source.trim().trim_start_matches('\u{feff}');
        if let Some(value) = text
            .strip_prefix("[offset:")
            .and_then(|v| v.strip_suffix(']'))
        {
            offset = value
                .parse::<f64>()
                .map_err(|_| format!("Độ lệch sai tại dòng {}.", n + 1))?
                / 1000.0;
            if !offset.is_finite() || offset.abs() > 30.0 {
                return Err("Độ lệch trong tệp phải từ −30 đến 30 giây.".into());
            }
            continue;
        }
        let mut times = vec![];
        while text.starts_with('[') {
            let end = text
                .find(']')
                .ok_or_else(|| format!("Thiếu dấu ] ở dòng {}.", n + 1))?;
            let tag = &text[1..end];
            if let Some(time) = timestamp(tag) {
                times.push(time);
            } else if tag.chars().next().is_some_and(|c| c.is_ascii_digit()) {
                return Err(format!("Mốc thời gian sai tại dòng {}.", n + 1));
            }
            text = text[end + 1..].trim();
        }
        if times.is_empty() {
            continue;
        }
        let mut words = vec![];
        let mut plain = String::new();
        if text.starts_with('<') {
            while !text.is_empty() {
                let end = text
                    .find('>')
                    .ok_or_else(|| format!("Mốc từ sai tại dòng {}.", n + 1))?;
                let t = timestamp(text.get(1..end).ok_or("Mốc từ không hợp lệ.")?)
                    .ok_or("Mốc từ không hợp lệ.")?;
                text = &text[end + 1..];
                let next = text.find('<').unwrap_or(text.len());
                let word = text[..next].to_string();
                plain.push_str(&word);
                words.push((t, word));
                text = &text[next..];
            }
            if words.windows(2).any(|w| w[0].0 >= w[1].0)
                || times.len() != 1
                || words.first().is_some_and(|w| w.0 < times[0])
            {
                return Err(
                    "Mốc từ phải tăng dần và nằm sau mốc câu; không ghép nhiều mốc câu với mốc từ."
                        .into(),
                );
            }
        } else {
            plain = text.into();
        }
        // Repeated LRC timestamps expand a single verse into multiple lines.
        if lines.len() + times.len() > 5000 {
            return Err("Tệp lời có quá 5.000 câu.".into());
        }
        let expanded = plain.len().saturating_mul(times.len());
        if expanded > remaining {
            return Err("Lời bài hát quá dài sau khi lặp các câu.".into());
        }
        remaining -= expanded;
        for time in times {
            lines.push(Line {
                time,
                text: plain.clone(),
                words: words.clone(),
            });
        }
    }
    if lines.is_empty() || lines.len() > 5000 {
        return Err("Tệp cần có từ 1 đến 5.000 câu dạng [00:12.34]lời bài hát.".into());
    }
    for line in &mut lines {
        line.time = (line.time - offset).max(0.0);
        for word in &mut line.words {
            word.0 = (word.0 - offset).max(0.0);
        }
    }
    lines.sort_by(|a, b| a.time.total_cmp(&b.time));
    if lines.windows(2).any(|w| w[0].time == w[1].time) {
        return Err("Có hai câu trùng mốc thời gian.".into());
    }
    if lines
        .windows(2)
        .any(|w| w[0].words.last().is_some_and(|word| word.0 >= w[1].time))
    {
        return Err("Mốc từ vượt sang câu kế tiếp.".into());
    }
    Ok(lines)
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn seek_loop_and_end() {
        let l = parse("[00:10]Một\n[00:12]Hai").unwrap();
        assert_eq!(at(&l, 0.0, 0.0), None);
        assert_eq!(at(&l, 10.0, 0.0), Some(0));
        assert_eq!(at(&l, 12.0, 0.0), Some(1));
        assert_eq!(at(&l, 18.0, 0.0), None);
        assert_eq!(at(&l, 0.0, 0.0), None);
        assert_eq!(at(&l, f64::NAN, 0.0), None);
        let slow = parse("[00:10]<00:10>Xin <00:20>chào").unwrap();
        assert_eq!(at(&slow, 20.0, 0.0), Some(0));
        assert_eq!(at(&slow, 26.0, 0.0), None);
    }
    #[test]
    fn limits_repeated_verses_and_checks_word_order() {
        assert!(parse("[00:1e1]sai").is_err());
        assert!(parse("[00:01]<00:01>hai <00:01>từ").is_err());
        let tags: String = (0..100).map(|n| format!("[{n}:00]")).collect();
        assert!(parse(&(tags + &"a".repeat(25_000))).is_err());
        let lines = parse("\u{feff}[01:20][00:12.50]Giáng sinh 🎄").unwrap();
        assert_eq!(lines[0].time, 12.5);
        assert_eq!(lines[1].text, "Giáng sinh 🎄");
    }
    #[test]
    fn parses_words_and_offsets() {
        let l = parse("[offset:500]\n[00:10]<00:10>Xin <00:11>chào").unwrap();
        assert_eq!(l[0].time, 9.5);
        assert_eq!(l[0].text, "Xin chào");
        assert_eq!(l[0].words[1].0, 10.5);
        assert!(parse("[00:62]sai").is_err());
        assert!(parse("[00:10]<00:11>a<00:10>b").is_err());
        assert!(parse("[00:10]a\n[00:10]b").is_err());
        assert!(parse("không có mốc").is_err());
    }
}
