use super::context::SettingsCtx;
use web_sys::HtmlInputElement;
use yew::prelude::*;

/// Vietnamese-style thousands grouping for the live character counters.
fn grouped_number(value: usize) -> String {
    let raw = value.to_string();
    let mut out = String::with_capacity(raw.len() + raw.len() / 3);
    for (index, digit) in raw.chars().enumerate() {
        if index > 0 && (raw.len() - index).is_multiple_of(3) {
            out.push('.');
        }
        out.push(digit);
    }
    out
}

pub fn counter(len: usize, max: usize) -> Html {
    let near = len * 10 >= max * 9;
    html! { <span class={classes!("char-count", near.then_some("is-near"))} aria-hidden="true">{format!("{} / {}", grouped_number(len), grouped_number(max))}</span> }
}

pub fn input_field(
    ctx: &SettingsCtx,
    id: &str,
    label: &str,
    value: &str,
    max: usize,
    kind: usize,
    hint: &str,
) -> Html {
    let handler_ctx = ctx.clone();
    let displayed_value = if kind == 6 {
        (*ctx.offset_text).clone()
    } else {
        value.to_string()
    };
    let handler = Callback::from(move |e: InputEvent| {
        if let Some(i) = e.target_dyn_into::<HtmlInputElement>() {
            *handler_ctx.generation.borrow_mut() += 1;
            let mut d = (*handler_ctx.draft).clone();
            let value = i.value();
            match kind {
                0 => {
                    let previous_story =
                        format!("hôm nay tớ nhận lệnh từ {} đi gửi quà cho cậu", d.sender);
                    let next_story = format!("hôm nay tớ nhận lệnh từ {value} đi gửi quà cho cậu");
                    if d.story[3] == previous_story {
                        d.story[3] = next_story;
                    }
                    d.sender = value;
                }
                1 => d.recipient = value,
                2 => d.signature = value,
                3 => d.music_title = value,
                4 => d.music_artist = value,
                5 => d.music_src = value,
                _ => {
                    let offset = value.parse().unwrap_or(f64::NAN);
                    handler_ctx.offset_text.set(value);
                    d.lyric_offset = offset;
                }
            }
            handler_ctx.draft.set(d);
            handler_ctx.link.set(String::new());
        }
    });
    let count_html = if kind == 6 {
        html! { <span class="char-count" aria-hidden="true">{"−30…30 giây"}</span> }
    } else {
        counter(value.chars().count(), max)
    };
    html! {
        <label class="field" for={id.to_string()}>
            <span class="field-head">
                <span class="field-label">{label.to_string()}</span>
                {count_html}
            </span>
            <input id={id.to_string()} type={if kind == 6 {"number"} else {"text"}} step={if kind == 6 {Some("0.1")} else {None}} inputmode={if kind == 6 {Some("decimal")} else {None}} autocomplete="off" value={displayed_value} maxlength={max.to_string()} oninput={handler}/>
            { if hint.is_empty() { Html::default() } else { html! { <span class="field-hint" aria-hidden="true">{hint.to_string()}</span> } } }
        </label>
    }
}
