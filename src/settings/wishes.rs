use super::{context::SettingsCtx, fields::counter};
use crate::model::WISHES;
use web_sys::{HtmlInputElement, HtmlTextAreaElement};
use yew::prelude::*;

pub fn wishes_section(ctx: &SettingsCtx) -> Html {
    html! {
        <details class="settings-section">
            <summary><span class="settings-summary-title">{"Sáu lời chúc"}</span><span class="settings-summary-hint">{"6 món quà"}</span></summary>
            <p class="settings-section-note">{"Mỗi món quà là một lời gửi riêng. Chọn một món trong khung xem trước để ngắm đúng lời bạn đang viết."}</p>
            {for ctx.draft.wishes.iter().enumerate().map(|(index, wish)| {
                let title_ctx = ctx.clone();
                let title_input = Callback::from(move |e: InputEvent| {
                    if let Some(i) = e.target_dyn_into::<HtmlInputElement>() {
                        *title_ctx.generation.borrow_mut() += 1;
                        let mut next = (*title_ctx.draft).clone();
                        next.wishes[index].title = i.value();
                        title_ctx.draft.set(next);
                        title_ctx.link.set(String::new());
                    }
                });
                let body_ctx = ctx.clone();
                let body_input = Callback::from(move |e: InputEvent| {
                    if let Some(i) = e.target_dyn_into::<HtmlTextAreaElement>() {
                        *body_ctx.generation.borrow_mut() += 1;
                        let mut next = (*body_ctx.draft).clone();
                        next.wishes[index].message = i.value();
                        body_ctx.draft.set(next);
                        body_ctx.link.set(String::new());
                    }
                });
                let accent = WISHES.get(index).map(|w| format!("--wish-accent:{};--wish-lid:{}", w.color, w.lid)).unwrap_or_default();
                let message_len = wish.message.chars().count();
                html!{
                    <fieldset class="settings-wish" style={accent}>
                        <legend><span class="settings-wish-dot" aria-hidden="true"></span>{format!("Món quà {}", index + 1)}</legend>
                        <label class="field">
                            <span class="field-head">
                                <span class="field-label">{"Tiêu đề"}</span>
                                {counter(wish.title.chars().count(), 100)}
                            </span>
                            <input value={wish.title.clone()} maxlength="100" placeholder="Một tiêu đề thật dịu" oninput={title_input}/>
                        </label>
                        <label class="field">
                            <span class="field-head">
                                <span class="field-label">{"Lời chúc"}</span>
                                {counter(message_len, 1200)}
                            </span>
                            <textarea rows="4" value={wish.message.clone()} maxlength="1200" placeholder="Những điều bạn muốn gửi riêng người ấy…" oninput={body_input}/>
                        </label>
                    </fieldset>
                }
            })}
        </details>
    }
}
