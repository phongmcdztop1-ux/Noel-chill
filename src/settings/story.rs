use super::{context::SettingsCtx, fields::counter};
use web_sys::HtmlTextAreaElement;
use yew::prelude::*;

pub fn story_section(ctx: &SettingsCtx) -> Html {
    html! {
        <details class="settings-section">
            <summary><span class="settings-summary-title">{"Mười lời Tiny kể"}</span><span class="settings-summary-hint">{"10 lời dẫn"}</span></summary>
            <p class="settings-section-note">{"Lời dẫn của Tiny ở màn mở đầu. Mỗi lời một câu, thật nhẹ nhàng như đang kể chuyện đêm."}</p>
            <div class="settings-story-grid">
                {for ctx.draft.story.iter().enumerate().map(|(index, line)| {
                    let oninput_ctx = ctx.clone();
                    let oninput = Callback::from(move |e: InputEvent| {
                        if let Some(i) = e.target_dyn_into::<HtmlTextAreaElement>() {
                            *oninput_ctx.generation.borrow_mut() += 1;
                            let mut d = (*oninput_ctx.draft).clone();
                            d.story[index] = i.value();
                            oninput_ctx.draft.set(d);
                            oninput_ctx.link.set(String::new());
                        }
                    });
                    html!{
                        <label class="field">
                            <span class="field-head">
                                <span class="field-label">{format!("Lời dẫn {}", index + 1)}</span>
                                {counter(line.chars().count(), 300)}
                            </span>
                            <textarea rows="2" maxlength="300" value={line.clone()} {oninput}/>
                        </label>
                    }
                })}
            </div>
        </details>
    }
}
