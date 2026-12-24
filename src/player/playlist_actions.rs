use super::{audio, context::PlayerContext};
use crate::util;
use std::rc::Rc;
use web_sys::{HtmlAudioElement, HtmlDialogElement, HtmlInputElement, Url};
use yew::prelude::*;

pub(super) fn open_playlist(ctx: &PlayerContext) -> Callback<MouseEvent> {
    let ctx = ctx.clone();
    Callback::from(move |_| {
        if let Some(dialog) = ctx.state.playlist_ref.cast::<HtmlDialogElement>() {
            if dialog.open() {
                return;
            }
            if dialog.show_modal().is_ok() {
                if let Some(input) = ctx.state.search_ref.cast::<HtmlInputElement>() {
                    let _ = input.focus();
                } else {
                    util::focus_id("close-playlist");
                }
            } else {
                ctx.toast
                    .emit("Chưa mở được sổ giai điệu. Bạn thử lại nhé.".into());
            }
        }
    })
}

pub(super) fn play_radio(ctx: &PlayerContext) -> Callback<usize> {
    let ctx = ctx.clone();
    Callback::from(move |index: usize| {
        let Some(track) = crate::radio::TRACKS.get(index) else {
            return;
        };
        let Some(a) = ctx.audio_ref.cast::<HtmlAudioElement>() else {
            return;
        };
        let _ = a.pause();
        a.set_src(track.audio_url);
        a.load();
        if let Some(url) = ctx.state.object_url.borrow_mut().take() {
            let _ = Url::revoke_object_url(&url);
        }
        *ctx.state.generation.borrow_mut() += 1;
        ctx.state.name.set(track.title.to_string());
        ctx.state
            .artist
            .set(format!("{} · {}", track.artist, track.license));
        ctx.state.custom.set(true);
        ctx.state.lines.set(Rc::new(vec![]));
        ctx.state.offset.set(0.0);
        ctx.state.current.set(0.0);
        ctx.state.total.set(0.0);
        ctx.blocked.set(false);
        audio::play(&ctx, a);
        ctx.toast.emit(format!(
            "Đang phát bản thu giấy phép mở: {} — {} ({}).",
            track.title, track.artist, track.license
        ));
    })
}
