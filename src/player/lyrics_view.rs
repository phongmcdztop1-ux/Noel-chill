use super::context::PlayerContext;
use crate::lyrics;
use yew::prelude::*;

fn lyric_tokens(line: &lyrics::Line, time: f64) -> Html {
    let style = |i: usize| {
        format!(
            "--word-delay:{}ms;--word-tilt:{}deg",
            (i * 45).min(360),
            [-4, 3, -2, 4][i % 4]
        )
    };
    if line.words.is_empty() {
        // This stagger is decorative; only enhanced LRC supplies word timing.
        html! {{for line.text.split_inclusive(char::is_whitespace).enumerate().map(|(i, word)| html! {
            <span class="lyric-token" style={style(i)}>{word}</span>
        })}}
    } else {
        html! {{for line.words.iter().enumerate().map(|(i, (timestamp, word))| html! {
            <span class={classes!("lyric-token", "lyric-word", if time >= *timestamp {"is-lit"} else {""})} style={style(i)}>{word.clone()}</span>
        })}}
    }
}

pub(super) fn render_lyrics(ctx: &PlayerContext) -> Html {
    let lines: &[lyrics::Line] = &ctx.state.lines;
    let index = lyrics::at(lines, *ctx.state.current, *ctx.state.offset);
    let line_key = index
        .map(|i| format!("{}:{}", lines[i].time, lines[i].text))
        .unwrap_or_else(|| "lyric-placeholder".into());
    html! {
        <div class="lyrics-viewport" aria-live="off">
            <span class="lyric-star lyric-star-one" aria-hidden="true">{"✦"}</span><span class="lyric-star lyric-star-two" aria-hidden="true">{"✧"}</span><span class="lyric-star lyric-star-three" aria-hidden="true">{"✦"}</span>
            <p class="lyric-neighbor lyric-before">{index.and_then(|i| i.checked_sub(1)).and_then(|i| lines.get(i)).map(|l| l.text.clone()).unwrap_or_default()}</p>
            <p key={line_key} class={classes!("lyric-current",if index.is_some(){"has-lyrics"}else{"is-idle"})} id="current-lyric">
                if let Some(i) = index {
                    {lyric_tokens(&lines[i], *ctx.state.current - *ctx.state.offset)}
                } else { {if lines.is_empty() { "Chưa có lời cho bài này. Thêm tệp lời để hát cùng nhé." } else { "Cứ để giai điệu ôm lấy bạn." }} }
            </p>
            <p class="lyric-neighbor lyric-after">{lines.get(index.map(|i| i+1).unwrap_or(0)).map(|l| l.text.clone()).unwrap_or_default()}</p>
        </div>
    }
}
