use super::context::PlayerContext;
use crate::lyrics;
use yew::prelude::*;

fn word_delay(index: usize) -> String {
    format!(
        "--word-delay:{}ms;--word-tilt:{}deg;--word-index:{}",
        (index * 45).min(360),
        [-4, 3, -2, 4][index % 4],
        index
    )
}

/// Mỗi câu được tách thành từ (giữ nguyên khoảng trắng) để tô sáng dần.
/// Enhanced LRC dùng mốc từ thật; LRC thường chia đều thời lượng câu cho các từ.
fn lyric_tokens(line: &lyrics::Line, next_time: Option<f64>, time: f64) -> Html {
    if !line.words.is_empty() {
        return html! {{for line.words.iter().enumerate().map(|(i, (timestamp, word))| html! {
            <span class={classes!("lyric-token", "lyric-word", if time >= *timestamp {"is-lit"} else {""})} style={word_delay(i)} aria-hidden="true">{word.clone()}</span>
        })}};
    }
    let tokens: Vec<&str> = line.text.split_inclusive(char::is_whitespace).collect();
    let count = tokens.len().max(1) as f64;
    let span = next_time
        .map(|next| next - line.time)
        .unwrap_or(6.0)
        .clamp(1.6, 7.0);
    html! {{for tokens.into_iter().enumerate().map(|(i, word)| {
        let start = line.time + span * 0.84 * (i as f64 / count);
        let lit = time >= start;
        html! {
            <span class={classes!("lyric-token", "lyric-word", if lit {"is-lit"} else {""})} style={word_delay(i)} aria-hidden="true">{word.to_string()}</span>
        }
    })}}
}

pub(super) fn render_lyrics(ctx: &PlayerContext) -> Html {
    let lines: &[lyrics::Line] = &ctx.state.lines;
    let index = lyrics::at(lines, *ctx.state.current, *ctx.state.offset);
    let line_key = index
        .map(|i| format!("{}:{}", lines[i].time, lines[i].text))
        .unwrap_or_else(|| "lyric-placeholder".into());
    let time = *ctx.state.current - *ctx.state.offset;
    let label = index.map(|i| lines[i].text.clone()).unwrap_or_else(|| {
        if lines.is_empty() {
            "Chưa có lời cho bài này. Thêm tệp lời để hát cùng nhé.".into()
        } else {
            "Cứ để giai điệu ôm lấy bạn.".into()
        }
    });
    let before = index
        .and_then(|i| i.checked_sub(1))
        .and_then(|i| lines.get(i))
        .map(|l| l.text.clone())
        .unwrap_or_default();
    let after = lines
        .get(index.map(|i| i + 1).unwrap_or(0))
        .map(|l| l.text.clone())
        .unwrap_or_default();
    html! {
        <div class="lyrics-viewport" aria-live="off">
            <span class="lyric-star lyric-star-one" aria-hidden="true">{"✦"}</span><span class="lyric-star lyric-star-two" aria-hidden="true">{"✧"}</span><span class="lyric-star lyric-star-three" aria-hidden="true">{"✦"}</span>
            <p class="lyric-neighbor lyric-before" aria-hidden="true">{before}</p>
            <p key={line_key} class={classes!("lyric-current", if index.is_some() {"has-lyrics"} else {"is-idle"})} id="current-lyric" role="group" aria-label={label}>
                if let Some(i) = index {
                    {lyric_tokens(&lines[i], lines.get(i + 1).map(|l| l.time), time)}
                } else if lines.is_empty() {
                    <span class="lyric-token lyric-word is-lit" aria-hidden="true">{"Chưa có lời cho bài này. Thêm tệp lời để hát cùng nhé."}</span>
                } else {
                    <span class="lyric-token lyric-word is-lit" aria-hidden="true">{"Cứ để giai điệu ôm lấy bạn."}</span>
                }
            </p>
            <p class="lyric-neighbor lyric-after" aria-hidden="true">{after}</p>
        </div>
    }
}
