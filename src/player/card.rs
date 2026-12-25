use super::{context::PlayerContext, icons, lyrics_view};
use crate::model::{format_time, BUNDLED_TRACKS};
use web_sys::{Event, InputEvent};
use yew::prelude::*;

pub(super) struct CardHandlers {
    pub toggle: Callback<MouseEvent>,
    pub retry: Callback<MouseEvent>,
    pub seek: Callback<InputEvent>,
    pub open_playlist: Callback<MouseEvent>,
    pub open_settings: Callback<MouseEvent>,
    pub cover_error: Callback<Event>,
    pub cover_loaded: Callback<Event>,
    pub retry_cover: Callback<MouseEvent>,
    pub track_change: Callback<Event>,
}

pub(super) fn render_card(ctx: &PlayerContext, handlers: CardHandlers) -> Html {
    let CardHandlers {
        toggle,
        retry,
        seek,
        open_playlist,
        open_settings,
        cover_error,
        cover_loaded,
        retry_cover,
        track_change,
    } = handlers;
    let current = *ctx.state.current;
    let total = *ctx.state.total;
    let failed = *ctx.state.failed;
    let playing = *ctx.playing;
    let blocked = *ctx.blocked;
    let cover_failed = *ctx.state.cover_failed;
    let cover_attempt = *ctx.state.cover_attempt;
    let max = if total.is_finite() && total > 0.0 {
        total
    } else {
        0.0
    };
    let progress = if max > 0.0 {
        (current.clamp(0.0, max) / max * 100.0).clamp(0.0, 100.0)
    } else {
        0.0
    };
    let heading_label = if ctx.state.artist.trim().is_empty() {
        (*ctx.state.name).clone()
    } else {
        format!("{} — {}", *ctx.state.name, *ctx.state.artist)
    };
    html! {
        <aside class={classes!("music-card", if playing {"is-playing"} else {"is-paused"})} aria-label="Trình phát nhạc và lời bài hát">
            {crate::art::sparkle_field(12, 5)}
            <div class={classes!("music-identity", if cover_failed {"has-cover-error"} else {""})}>
                if !cover_failed { <img class="album-cover" src={format!("./assets/album.jpg?try={}", cover_attempt)} width="442" height="442" alt="Bìa đĩa nhạc Giáng sinh" onload={cover_loaded} onerror={cover_error}/> } else { <div class="cover-fallback" role="img" aria-label="Đĩa nhạc Noël">{"♫"}</div> }
                <div>
                    <p class="eyebrow mp-now-label"><span class="mp-now-dot" aria-hidden="true"></span>{"Đang phát"}</p>
                    <h3 id="track-name" title={(*ctx.state.name).clone()} aria-label={heading_label}>{(*ctx.state.name).clone()}</h3>
                    <p class="artist" title={(*ctx.state.artist).clone()}>{(*ctx.state.artist).clone()}</p>
                    <p id="audio-status" class={classes!("audio-status", if failed { "is-error" } else { "" })} role="status" aria-live="polite" aria-atomic="true">{ if blocked { "Chạm phát để cho phép nhạc vang lên.".into() } else { (*ctx.state.status).clone() } }</p>
                </div>
                <button id="open-playlist" class="mp-playlist-button" type="button" aria-label={format!("Mở sổ giai điệu, {} gợi ý nhạc Noel", crate::model::NOEL_TRACKS.len())} aria-haspopup="dialog" aria-controls="playlist-dialog" title="Sổ giai điệu" onclick={open_playlist}>{icons::icon_playlist()}</button>
                if cover_failed {<button id="retry-cover" class="cover-retry" type="button" aria-label="Thử tải lại bìa" onclick={retry_cover}>{"↻"}</button>}
            </div>
            <div class="room-track-picker">
                <label for="room-track-select">{"Bài hát"}</label>
                <select id="room-track-select" aria-label="Chọn bài hát trong phòng" onchange={track_change}>
                    { if *ctx.state.custom {
                        html! { <option value="custom" disabled={true} selected=true>{"Bài hát từ máy bạn"}</option> }
                    } else { html! {} } }
                    { for BUNDLED_TRACKS.iter().enumerate().map(|(i, track)| html! {
                        <option value={i.to_string()} selected={!*ctx.state.custom && *ctx.state.track == i}>{track.title}</option>
                    }) }
                </select>
            </div>
            {lyrics_view::render_lyrics(ctx)}
            <div class="music-transport">
                <button id={if failed {"retry-audio"}else{"play-button"}} class="play-button" type="button" onclick={if failed {retry}else{toggle}} aria-label={if failed {"Thử tải lại nhạc"}else if playing { "Tạm dừng bài hát" } else { "Phát lại bài hát từ đầu" }}>{if failed {icons::icon_retry()}else if playing { icons::icon_pause() } else { icons::icon_play() }}</button>
                <div class="music-timeline">
                    <label class="sr-only" for="music-seek">{"Tua bài hát"}</label>
                    <input id="music-seek" class="music-seek" type="range" min="0" max={max.to_string()} step="0.1" value={current.min(max).to_string()} disabled={max == 0.0} oninput={seek} style={format!("--mp-progress:{progress:.2}%")} aria-valuetext={format!("{} trên {}", format_time(current), format_time(max))}/>
                    <div class="player-bottom"><time id="current-time">{format_time(current)}</time><time id="total-time">{format_time(max)}</time></div>
                </div>
                <button id="open-music-settings" class="music-options-button" type="button" aria-label="Tùy chỉnh nhạc" aria-haspopup="dialog" aria-controls="music-settings-dialog" onclick={open_settings}>{icons::icon_sliders()}</button>
            </div>
        </aside>
    }
}
