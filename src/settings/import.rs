use super::context::SettingsCtx;
use crate::config::{Content, MAX_CONFIG};
use wasm_bindgen_futures::JsFuture;
use web_sys::HtmlInputElement;
use yew::prelude::*;

pub fn import_click(ctx: &SettingsCtx) -> Callback<MouseEvent> {
    let ctx = ctx.clone();
    Callback::from(move |_: MouseEvent| {
        if let Some(i) = ctx.file_ref.cast::<HtmlInputElement>() {
            i.click();
        }
    })
}

pub fn import_file(ctx: &SettingsCtx) -> Callback<Event> {
    let ctx = ctx.clone();
    Callback::from(move |e: Event| {
        let Some(i) = e.target_dyn_into::<HtmlInputElement>() else {
            return;
        };
        let f = i.files().and_then(|f| f.get(0));
        i.set_value("");
        let Some(f) = f else { return };
        if f.size() > MAX_CONFIG as f64 {
            ctx.error.set("Tệp nội dung quá dài (tối đa 24 KB).".into());
            return;
        }
        *ctx.generation.borrow_mut() += 1;
        let token = *ctx.generation.borrow();
        let ctx = ctx.clone();
        wasm_bindgen_futures::spawn_local(async move {
            let result = JsFuture::from(f.text()).await;
            if token != *ctx.generation.borrow() {
                return;
            }
            match result
                .ok()
                .and_then(|v| v.as_string())
                .ok_or_else(|| "Không đọc được tệp.".into())
                .and_then(|s| Content::decode(&s))
            {
                Ok(c) => {
                    ctx.offset_text.set(c.lyric_offset.to_string());
                    ctx.draft.set(c);
                    ctx.preview_index.set(0);
                    ctx.error.set(String::new());
                    ctx.link.set(String::new());
                }
                Err(e) => ctx.error.set(e),
            }
        });
    })
}
