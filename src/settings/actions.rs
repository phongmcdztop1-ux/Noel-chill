use super::context::SettingsCtx;
use crate::{config::Content, export, util};
use web_sys::HtmlDialogElement;
use yew::prelude::*;

pub fn show(ctx: &SettingsCtx) -> Callback<MouseEvent> {
    let ctx = ctx.clone();
    Callback::from(move |_: MouseEvent| {
        *ctx.generation.borrow_mut() += 1;
        ctx.draft.set((*ctx.content).clone());
        ctx.offset_text.set(ctx.content.lyric_offset.to_string());
        ctx.error.set(String::new());
        ctx.link.set(String::new());
        ctx.preview_index.set(0);
        if let Some(d) = ctx.dialog.cast::<HtmlDialogElement>() {
            if d.show_modal().is_err() {
                ctx.toast
                    .emit("Chưa mở được phần viết thiệp. Hãy thử lại nhé.".into());
            }
        }
    })
}

pub fn close(ctx: &SettingsCtx) -> Callback<MouseEvent> {
    let ctx = ctx.clone();
    Callback::from(move |_: MouseEvent| {
        if let Some(d) = ctx.dialog.cast::<HtmlDialogElement>() {
            d.close();
        }
    })
}

pub fn onclose(ctx: &SettingsCtx) -> Callback<Event> {
    let ctx = ctx.clone();
    Callback::from(move |_: Event| {
        *ctx.generation.borrow_mut() += 1;
        util::focus_id("personalize-button");
    })
}

pub fn reset(ctx: &SettingsCtx) -> Callback<MouseEvent> {
    let ctx = ctx.clone();
    Callback::from(move |_: MouseEvent| {
        *ctx.generation.borrow_mut() += 1;
        ctx.draft.set(Content::default());
        ctx.offset_text
            .set(Content::default().lyric_offset.to_string());
        ctx.error.set(String::new());
        ctx.link.set(String::new());
        ctx.preview_index.set(0);
    })
}

pub fn export_config(ctx: &SettingsCtx) -> Callback<MouseEvent> {
    let ctx = ctx.clone();
    Callback::from(move |_: MouseEvent| {
        if let Err(e) = ctx.draft.validate() {
            ctx.error.set(e);
        } else if export::download_text(&ctx.draft.encode(), "noel-cua-ban.noel").is_err() {
            ctx.error
                .set("Không tạo được tệp nội dung. Hãy thử lại.".into());
        }
    })
}
