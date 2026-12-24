use super::context::PlayerContext;
use crate::lyrics;
use std::rc::Rc;
use wasm_bindgen_futures::JsFuture;
use web_sys::{Event, HtmlInputElement, InputEvent};
use yew::prelude::*;

pub(super) fn import_lrc(ctx: &PlayerContext) -> Callback<MouseEvent> {
    let r = ctx.state.lrc_ref.clone();
    Callback::from(move |_| {
        if let Some(i) = r.cast::<HtmlInputElement>() {
            i.click();
        }
    })
}

pub(super) fn on_lrc(ctx: &PlayerContext) -> Callback<Event> {
    let ctx = ctx.clone();
    Callback::from(move |e: Event| {
        let Some(input) = e.target_dyn_into::<HtmlInputElement>() else {
            return;
        };
        let file = input.files().and_then(|f| f.get(0));
        input.set_value("");
        let Some(file) = file else { return };
        if file.size() > 512_000.0 {
            ctx.toast.emit("Tệp lời tối đa 500 KB.".into());
            return;
        }
        *ctx.state.generation.borrow_mut() += 1;
        let token = *ctx.state.generation.borrow();
        let async_ctx = ctx.clone();
        wasm_bindgen_futures::spawn_local(async move {
            let result = JsFuture::from(file.text()).await;
            if !*async_ctx.state.alive.borrow() || token != *async_ctx.state.generation.borrow() {
                return;
            }
            match result
                .ok()
                .and_then(|s| s.as_string())
                .ok_or_else(|| "Không đọc được tệp lời.".into())
                .and_then(|s| lyrics::parse(&s))
            {
                Ok(parsed) => {
                    async_ctx.state.lines.set(Rc::new(parsed));
                    async_ctx.state.offset.set(0.0);
                    async_ctx.toast.emit(
                        "Đã thêm lời bài hát. Bạn có thể chỉnh lệch thời gian bên dưới.".into(),
                    );
                }
                Err(e) => async_ctx.toast.emit(e),
            }
        });
    })
}

pub(super) fn on_offset(ctx: &PlayerContext) -> Callback<InputEvent> {
    let ctx = ctx.clone();
    Callback::from(move |e: InputEvent| {
        if let Some(i) = e.target_dyn_into::<HtmlInputElement>() {
            if let Ok(v) = i.value().parse::<f64>() {
                if v.is_finite() {
                    ctx.state.offset.set(v.clamp(-30.0, 30.0));
                }
            }
        }
    })
}
