use super::{audio::a_add, context::PlayerContext, track};
use crate::util;
use gloo_timers::callback::Interval;
use wasm_bindgen::{closure::Closure, JsCast};
use web_sys::{Event, HtmlAudioElement, HtmlDialogElement, Url};
use yew::prelude::*;

#[hook]
pub(super) fn use_audio_lifecycle(ctx: PlayerContext) {
    use_effect_with((), move |_| {
        *ctx.state.alive.borrow_mut() = true;
        let audio = ctx.audio_ref.cast::<HtmlAudioElement>();
        let mut listeners = Vec::new();
        if let Some(a) = &audio {
            ctx.state.current.set(a.current_time());
            ctx.state.total.set(if a.duration().is_finite() {
                a.duration()
            } else {
                0.0
            });
            ctx.playing.set(!a.paused());
            ctx.state.status.set(
                if a.paused() {
                    "Đang dừng"
                } else {
                    "Đang phát"
                }
                .into(),
            );
            for event in [
                "loadstart",
                "waiting",
                "stalled",
                "canplay",
                "playing",
                "play",
                "pause",
                "ended",
                "error",
                "loadedmetadata",
                "timeupdate",
                "seeked",
                "emptied",
            ] {
                let a = a.clone();
                let listener_ctx = ctx.clone();
                let listener = Closure::<dyn FnMut(Event)>::new(move |_| {
                    listener_ctx.state.current.set(a.current_time());
                    listener_ctx.state.total.set(
                        if a.duration().is_finite() && a.duration() > 0.0 {
                            a.duration()
                        } else {
                            0.0
                        },
                    );
                    listener_ctx.playing.set(!a.paused() && a.error().is_none());
                    match event {
                        "error" => {
                            listener_ctx.state.failed.set(true);
                            listener_ctx.blocked.set(false);
                            listener_ctx.state.status.set(
                                match a.error().map(|e| e.code()) {
                                    Some(2) => {
                                        "Không tải được nhạc. Kiểm tra kết nối rồi thử lại."
                                    }
                                    Some(3) => {
                                        "Tệp nhạc bị lỗi hoặc không giải mã được. Hãy chọn tệp khác."
                                    }
                                    Some(4) => {
                                        "Trình duyệt không hỗ trợ nguồn nhạc này. Hãy chọn MP3 hoặc WAV."
                                    }
                                    _ => {
                                        "Nhạc chưa tải được. Bạn có thể thử lại hoặc chọn tệp khác."
                                    }
                                }
                                .into(),
                            );
                        }
                        "loadstart" | "waiting" | "stalled" => {
                            if a.error().is_none() {
                                listener_ctx.state.status.set("Đang tải giai điệu…".into());
                            }
                        }
                        "playing" | "canplay" | "loadedmetadata" => {
                            listener_ctx.state.failed.set(false);
                            if event == "playing" {
                                listener_ctx.blocked.set(false);
                            }
                            listener_ctx.state.status.set(
                                if a.paused() {
                                    "Đang dừng"
                                } else {
                                    "Đang phát"
                                }
                                .into(),
                            );
                        }
                        "pause" | "ended" => {
                            if a.error().is_none() {
                                listener_ctx.state.status.set("Đang dừng".into());
                            }
                        }
                        "emptied" => {
                            listener_ctx.state.current.set(0.0);
                            listener_ctx.state.total.set(0.0);
                            listener_ctx.state.failed.set(false);
                        }
                        _ => {}
                    }
                });
                if a_add(&audio, event, &listener) {
                    listeners.push((event, listener));
                }
            }
        }
        let tick_audio = audio.clone();
        let tick_ctx = ctx.clone();
        let interval = Interval::new(100, move || {
            if util::document_hidden() {
                return;
            }
            if let Some(a) = &tick_audio {
                if !a.paused() {
                    tick_ctx.state.current.set(a.current_time());
                }
            }
        });
        move || {
            *ctx.state.alive.borrow_mut() = false;
            drop(interval);
            // Any open player dialog is dismissed with the card on navigation.
            for dialog_ref in [&ctx.state.settings_ref, &ctx.state.playlist_ref] {
                if let Some(dialog) = dialog_ref.cast::<HtmlDialogElement>() {
                    if dialog.open() {
                        dialog.close();
                    }
                }
            }
            let keep = *ctx.keep_audio.borrow();
            if let Some(a) = audio {
                for (event, listener) in listeners {
                    let _ = a.remove_event_listener_with_callback(
                        event,
                        listener.as_ref().unchecked_ref(),
                    );
                }
                if !keep {
                    let _ = a.pause();
                    // Release local media before revoking its URL; the next visit starts from configured music.
                    a.set_src(&ctx.state.configured_source.borrow());
                    a.load();
                }
            }
            if !keep {
                track::forget();
                if let Some(url) = ctx.state.object_url.borrow_mut().take() {
                    let _ = Url::revoke_object_url(&url);
                }
            }
        }
    });
}
