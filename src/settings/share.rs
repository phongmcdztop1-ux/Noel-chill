use super::context::SettingsCtx;
use crate::{export, util};
use web_sys::HtmlTextAreaElement;
use yew::prelude::*;

pub fn share(ctx: &SettingsCtx) -> Callback<MouseEvent> {
    let ctx = ctx.clone();
    Callback::from(move |_: MouseEvent| {
        if let Err(e) = ctx.draft.validate() {
            ctx.error.set(e);
            ctx.link.set(String::new());
            return;
        }
        ctx.error.set(String::new());
        let Some(w) = util::window() else { return };
        let Ok(href) = w.location().href() else {
            return;
        };
        let url = format!(
            "{}#card={}",
            href.split('#').next().unwrap_or(&href),
            ctx.draft.encode()
        );
        ctx.link.set(url.clone());
        let ctx = ctx.clone();
        wasm_bindgen_futures::spawn_local(async move {
            let copied = export::copy_link(&url)
                .await
                .ok()
                .and_then(|v| v.as_bool())
                .unwrap_or(false);
            ctx.toast.emit(if copied { "Đã sao chép liên kết. Nội dung chữ nằm trong liên kết; nhạc chọn từ máy không đi kèm." } else { "Liên kết đã sẵn sàng trong ô bên dưới. Chọn và sao chép để gửi." }.into());
        });
    })
}

/// Brings a newly generated share box into view and focuses it.
#[hook]
pub fn use_share_focus(ctx: &SettingsCtx) {
    let share_ref = ctx.share_ref.clone();
    let current_link = (*ctx.link).clone();
    use_effect_with(current_link, move |value| {
        if !value.is_empty() {
            if let Some(area) = share_ref.cast::<HtmlTextAreaElement>() {
                let _ = area.focus();
            }
        }
    });
}
