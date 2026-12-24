use super::context::SettingsCtx;
use crate::{config::STORAGE_KEY, util};
use std::rc::Rc;
use web_sys::HtmlDialogElement;
use yew::prelude::*;

pub fn apply(ctx: &SettingsCtx) -> Callback<MouseEvent> {
    let ctx = ctx.clone();
    Callback::from(move |_: MouseEvent| match ctx.draft.validate() {
        Err(e) => ctx.error.set(e),
        Ok(()) => {
            let saved = util::store(STORAGE_KEY, &ctx.draft.encode());
            ctx.onchange.emit(Rc::new((*ctx.draft).clone()));
            if let Some(w) = util::window() {
                let _ = w.location().set_hash("");
            }
            ctx.toast.emit(
                if saved {
                    "Đã áp dụng và lưu nội dung trên máy này."
                } else {
                    "Đã áp dụng cho lần xem này; trình duyệt đang chặn lưu trữ."
                }
                .into(),
            );
            if let Some(d) = ctx.dialog.cast::<HtmlDialogElement>() {
                d.close();
            }
        }
    })
}
