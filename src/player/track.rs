use std::rc::Rc;

use web_sys::{Event, HtmlAudioElement, HtmlSelectElement, Url};
use yew::prelude::*;

use super::{audio, context::PlayerContext};
use crate::{lyrics, model::BUNDLED_TRACKS, util};

const TRACK_KEY: &str = "noel-room-track-v1";

#[derive(Clone, Copy)]
pub(super) enum Autoplay {
    Start,
    StayPaused,
}

fn valid(index: usize) -> usize {
    if index < BUNDLED_TRACKS.len() {
        index
    } else {
        0
    }
}

/// Bài đang chọn được nhớ trong phiên trình duyệt để quay lại phòng từ sân
/// tuyết không bị đổi về bài mặc định.
pub(super) fn saved_track() -> usize {
    util::window()
        .and_then(|w| w.session_storage().ok().flatten())
        .and_then(|s| s.get_item(TRACK_KEY).ok().flatten())
        .and_then(|raw| raw.trim().parse::<usize>().ok())
        .map(valid)
        .unwrap_or(0)
}

pub(super) fn remember_track(index: usize) {
    let Some(storage) = util::window().and_then(|w| w.session_storage().ok().flatten()) else {
        return;
    };
    let index = valid(index);
    if index == 0 {
        let _ = storage.remove_item(TRACK_KEY);
    } else {
        let _ = storage.set_item(TRACK_KEY, &index.to_string());
    }
}

pub(super) fn bundled_lines(index: usize) -> Vec<lyrics::Line> {
    match BUNDLED_TRACKS.get(valid(index)) {
        Some(track) if !track.lrc.is_empty() => lyrics::parse(track.lrc).unwrap_or_default(),
        _ => lyrics::defaults(),
    }
}

/// Cập nhật tên, nghệ sĩ và lời xe kéo theo bài đang chọn mà không đụng tới audio.
pub(super) fn show_track(ctx: &PlayerContext, index: usize) {
    let index = valid(index);
    let Some(track) = BUNDLED_TRACKS.get(index) else {
        return;
    };
    ctx.state.track.set(index);
    ctx.state.custom.set(false);
    ctx.state.name.set(track.title.into());
    ctx.state.artist.set(track.artist.into());
    ctx.state.lines.set(Rc::new(bundled_lines(index)));
    ctx.state.offset.set(0.0);
}

/// Đổi nguồn phát sang một bài đóng gói sẵn; dùng chung cho bộ chọn bài và
/// lần đầu mở phòng khi phiên trước đang nghe bài thứ hai.
pub(super) fn apply_track(ctx: &PlayerContext, index: usize, autoplay: Autoplay) {
    let index = valid(index);
    let Some(track) = BUNDLED_TRACKS.get(index) else {
        return;
    };
    let Some(element) = ctx.audio_ref.cast::<HtmlAudioElement>() else {
        return;
    };
    let _ = element.pause();
    element.set_src(track.src);
    element.load();
    if let Some(url) = ctx.state.object_url.borrow_mut().take() {
        let _ = Url::revoke_object_url(&url);
    }
    *ctx.state.generation.borrow_mut() += 1;
    show_track(ctx, index);
    ctx.state.current.set(0.0);
    ctx.state.total.set(0.0);
    ctx.state.failed.set(false);
    ctx.state.status.set("Sẵn sàng phát".into());
    remember_track(index);
    if matches!(autoplay, Autoplay::Start) {
        audio::play(ctx, element);
    }
}

/// Người dùng rời phòng hẳn (về trang mở đầu): lần sau vào phòng bắt đầu lại
/// với bài mặc định, đúng với nguồn `content.music_src` đã được trả về.
pub(super) fn forget() {
    remember_track(0);
}

pub(super) fn on_change(ctx: &PlayerContext) -> Callback<Event> {
    let ctx = ctx.clone();
    Callback::from(move |e: Event| {
        let Some(select) = e.target_dyn_into::<HtmlSelectElement>() else {
            return;
        };
        let Ok(index) = select.value().parse::<usize>() else {
            return;
        };
        if index >= BUNDLED_TRACKS.len() {
            return;
        }
        apply_track(&ctx, index, Autoplay::Start);
    })
}
