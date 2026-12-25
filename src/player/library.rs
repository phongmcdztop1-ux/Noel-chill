use super::{audio, context::PlayerContext, track};
use crate::{lyrics, model::MUSIC_CONFIG};
use std::rc::Rc;
use web_sys::{Event, HtmlAudioElement, HtmlInputElement, Url};
use yew::prelude::*;

pub(super) fn upload(ctx: &PlayerContext) -> Callback<MouseEvent> {
    let file_ref = ctx.state.file_ref.clone();
    Callback::from(move |_| {
        if let Some(input) = file_ref.cast::<HtmlInputElement>() {
            input.click();
        }
    })
}

pub(super) fn on_file(ctx: &PlayerContext) -> Callback<Event> {
    let ctx = ctx.clone();
    Callback::from(move |e: Event| {
        let Some(input) = e.target_dyn_into::<HtmlInputElement>() else {
            return;
        };
        let file = input.files().and_then(|f| f.get(0));
        input.set_value("");
        let Some(file) = file else { return };
        if !crate::model::audio_filename(&file.name()) {
            ctx.toast.emit(
                "Hãy chọn tệp có đuôi .mp3, .m4a, .wav, .ogg, .aac, .flac hoặc .opus.".into(),
            );
            return;
        }
        let Some(a) = ctx.audio_ref.cast::<HtmlAudioElement>() else {
            return;
        };
        let Ok(url) = Url::create_object_url_with_blob(&file) else {
            ctx.toast
                .emit("Không mở được tệp này. Bài đang chọn vẫn được giữ lại.".into());
            return;
        };
        let _ = a.pause();
        a.set_src(&url);
        a.load();
        if let Some(old) = ctx.state.object_url.borrow_mut().replace(url) {
            let _ = Url::revoke_object_url(&old);
        }
        *ctx.state.generation.borrow_mut() += 1;
        let local_name = file
            .name()
            .rsplit_once('.')
            .map(|p| p.0)
            .unwrap_or(&file.name())
            .replace(['_', '-'], " ");
        let _ = a.set_attribute("data-local-name", &local_name);
        ctx.state.name.set(local_name);
        ctx.state.artist.set("Bài hát từ máy bạn".into());
        ctx.state.custom.set(true);
        ctx.state.current.set(0.0);
        ctx.state.total.set(0.0);
        ctx.state.lines.set(Rc::new(vec![]));
        ctx.state.offset.set(0.0);
        ctx.blocked.set(false);
        audio::play(&ctx, a);
        ctx.toast
            .emit("Đang đọc tệp nhạc trên máy bạn. Tệp không được tải lên mạng.".into());
    })
}

pub(super) fn restore(ctx: &PlayerContext) -> Callback<MouseEvent> {
    let ctx = ctx.clone();
    Callback::from(move |_| {
        if let Some(a) = ctx.audio_ref.cast::<HtmlAudioElement>() {
            let _ = a.pause();
            a.set_src(&ctx.content.music_src);
            a.load();
            if let Some(url) = ctx.state.object_url.borrow_mut().take() {
                let _ = Url::revoke_object_url(&url);
            }
            *ctx.state.generation.borrow_mut() += 1;
            track::remember_track(0);
            ctx.state.track.set(0);
            ctx.state.custom.set(false);
            ctx.state.name.set(ctx.content.music_title.clone());
            ctx.state.artist.set(ctx.content.music_artist.clone());
            ctx.state
                .lines
                .set(Rc::new(if ctx.content.music_src == MUSIC_CONFIG.src {
                    lyrics::defaults()
                } else {
                    vec![]
                }));
            ctx.state.offset.set(ctx.content.lyric_offset);
            ctx.state.current.set(0.0);
            ctx.state.total.set(0.0);
            audio::play(&ctx, a);
        }
    })
}
