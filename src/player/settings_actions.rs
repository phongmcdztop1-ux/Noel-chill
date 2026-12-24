use super::context::PlayerContext;
use crate::util;
use web_sys::{Event, HtmlAudioElement, HtmlDialogElement, HtmlInputElement, InputEvent};
use yew::prelude::*;

pub(super) fn on_volume(ctx: &PlayerContext) -> Callback<InputEvent> {
    let ctx = ctx.clone();
    Callback::from(move |e: InputEvent| {
        if let Some(input) = e.target_dyn_into::<HtmlInputElement>() {
            if let Ok(v) = input.value().parse::<f64>() {
                let v = v.clamp(0.0, 1.0);
                ctx.state.volume.set(v);
                if let Some(a) = ctx.audio_ref.cast::<HtmlAudioElement>() {
                    a.set_volume(v);
                }
                if !util::store("noel-volume-v1", &v.to_string()) {
                    ctx.toast.emit(
                        "Âm lượng chỉ được giữ trong lần xem này vì trình duyệt đang chặn lưu trữ."
                            .into(),
                    );
                }
            }
        }
    })
}

pub(super) fn open_settings(ctx: &PlayerContext) -> Callback<MouseEvent> {
    let ctx = ctx.clone();
    Callback::from(move |_| {
        if let Some(dialog) = ctx.state.settings_ref.cast::<HtmlDialogElement>() {
            if dialog.open() {
                return;
            }
            if dialog.show_modal().is_ok() {
                util::focus_id("close-music-settings");
            } else {
                ctx.toast
                    .emit("Chưa mở được tùy chọn nhạc. Bạn thử lại nhé.".into());
            }
        }
    })
}

pub(super) fn close_settings(ctx: &PlayerContext) -> Callback<MouseEvent> {
    let settings_ref = ctx.state.settings_ref.clone();
    Callback::from(move |_| {
        if let Some(dialog) = settings_ref.cast::<HtmlDialogElement>() {
            dialog.close();
        }
    })
}

pub(super) fn settings_closed() -> Callback<Event> {
    Callback::from(|_: Event| util::focus_id("open-music-settings"))
}
