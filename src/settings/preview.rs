use super::context::SettingsCtx;
use crate::model::WISHES;
use yew::prelude::*;

pub fn live_section(ctx: &SettingsCtx) -> Html {
    let draft = &*ctx.draft;
    let live_idx = (*ctx.preview_index).min(draft.wishes.len().saturating_sub(1));
    let live_wish = draft.wishes.get(live_idx);
    let live_style = WISHES
        .get(live_idx)
        .map(|w| format!("--wish-accent:{};--wish-lid:{}", w.color, w.lid))
        .unwrap_or_default();
    let live_title = live_wish
        .map(|w| w.title.trim())
        .filter(|s| !s.is_empty())
        .unwrap_or("Lời chúc chưa có tiêu đề")
        .to_string();
    let live_message = live_wish
        .map(|w| w.message.trim())
        .filter(|s| !s.is_empty())
        .unwrap_or("Lời chúc đang được viết…")
        .to_string();
    let live_to = {
        let r = draft.recipient.trim();
        if r.is_empty() {
            "bạn".to_string()
        } else {
            r.to_string()
        }
    };
    let live_sender = {
        let s = draft.sender.trim();
        if s.is_empty() {
            "người gửi".to_string()
        } else {
            s.to_string()
        }
    };
    let live_sign = {
        let s = draft.signature.trim();
        if s.is_empty() {
            "Chữ ký của bạn".to_string()
        } else {
            s.to_string()
        }
    };
    html! {
        <section class="settings-live" aria-label="Xem trước trực tiếp thiệp đang viết">
            <header class="settings-live-head">
                <span class="settings-live-kicker">{"XEM TRƯỚC"}</span>
                <span class="settings-live-count">{format!("Món quà {:02} / 06", live_idx + 1)}</span>
            </header>
            <article class="settings-live-card" style={live_style}>
                <span class="settings-live-seal" aria-hidden="true">{format!("{:02}", live_idx + 1)}</span>
                <p class="settings-live-to">{format!("Gửi {},", live_to)}</p>
                <h3 class="settings-live-title">{live_title}</h3>
                <div class="settings-live-rule" aria-hidden="true">{"✦"}</div>
                <p class="settings-live-msg">{live_message}</p>
                <footer class="settings-live-sign">
                    <span>{format!("Với thật nhiều yêu thương · {}", live_sender)}</span>
                    <strong>{live_sign}</strong>
                </footer>
            </article>
            <div class="settings-live-tabs" role="group" aria-label="Chọn món quà để xem trước">
                {for draft.wishes.iter().enumerate().map(|(i, w)| {
                    let pick_ctx = ctx.clone();
                    let onpick = Callback::from(move |_: MouseEvent| pick_ctx.preview_index.set(i));
                    let active = live_idx == i;
                    let label = if w.title.trim().is_empty() { format!("Món quà {}", i + 1) } else { w.title.clone() };
                    html! {
                        <button type="button" class={classes!("settings-live-tab", active.then_some("is-active"))} aria-pressed={active.to_string()} aria-label={format!("Xem trước món quà {}: {}", i + 1, label)} title={label} onclick={onpick}>
                            {format!("{:02}", i + 1)}
                        </button>
                    }
                })}
            </div>
            <p class="settings-live-cap">{"Thiệp cập nhật ngay khi bạn gõ. Ảnh lưu ra mang nền đêm, khung vàng và sắc màu riêng của từng món quà."}</p>
        </section>
    }
}

pub fn cards_section(ctx: &SettingsCtx) -> Html {
    let draft = &*ctx.draft;
    html! {
        <details id="settings-preview" class="settings-preview">
            <summary><span class="settings-summary-title">{"Xem trước sáu thiệp"}</span><span class="settings-summary-hint">{"6 thiệp"}</span></summary>
            <div class="preview-cards">
                {for draft.wishes.iter().enumerate().map(|(i, w)| {
                    let accent = WISHES.get(i).map(|m| format!("--wish-accent:{};--wish-lid:{}", m.color, m.lid)).unwrap_or_default();
                    let to = draft.recipient.trim();
                    let to = if to.is_empty() { "bạn" } else { to };
                    let title = w.title.trim();
                    let title = if title.is_empty() { "Lời chúc chưa có tiêu đề" } else { title };
                    let message = w.message.trim();
                    let message = if message.is_empty() { "Lời chúc đang được viết…" } else { message };
                    let sign = draft.signature.trim();
                    let sign = if sign.is_empty() { "Chữ ký của bạn" } else { sign };
                    html!{<article class="preview-card" style={accent}><small>{format!("{:02} · Gửi {}", i+1, to)}</small><h3>{title.to_string()}</h3><p>{message.to_string()}</p><p class="wish-signature">{sign.to_string()}</p></article>}
                })}
            </div>
        </details>
    }
}
