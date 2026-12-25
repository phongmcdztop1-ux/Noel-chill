use super::{
    context::PlayerContext, library, lyrics_actions, playlist_actions, settings_actions, track,
    transport,
};
use web_sys::{Event, InputEvent};
use yew::prelude::*;

pub(super) struct PlayerActions {
    pub toggle: Callback<MouseEvent>,
    pub upload: Callback<MouseEvent>,
    pub on_file: Callback<Event>,
    pub restore: Callback<MouseEvent>,
    pub seek: Callback<InputEvent>,
    pub on_volume: Callback<InputEvent>,
    pub import_lrc: Callback<MouseEvent>,
    pub on_lrc: Callback<Event>,
    pub on_offset: Callback<InputEvent>,
    pub retry: Callback<MouseEvent>,
    pub cover_error: Callback<Event>,
    pub cover_loaded: Callback<Event>,
    pub retry_cover: Callback<MouseEvent>,
    pub open_settings: Callback<MouseEvent>,
    pub close_settings: Callback<MouseEvent>,
    pub settings_closed: Callback<Event>,
    pub open_playlist: Callback<MouseEvent>,
    pub play_radio: Callback<usize>,
    pub track_change: Callback<Event>,
}

pub(super) fn player_actions(ctx: &PlayerContext) -> PlayerActions {
    PlayerActions {
        toggle: transport::toggle(ctx),
        upload: library::upload(ctx),
        on_file: library::on_file(ctx),
        restore: library::restore(ctx),
        seek: transport::seek(ctx),
        on_volume: settings_actions::on_volume(ctx),
        import_lrc: lyrics_actions::import_lrc(ctx),
        on_lrc: lyrics_actions::on_lrc(ctx),
        on_offset: lyrics_actions::on_offset(ctx),
        retry: transport::retry(ctx),
        cover_error: transport::cover_error(ctx),
        cover_loaded: transport::cover_loaded(ctx),
        retry_cover: transport::retry_cover(ctx),
        open_settings: settings_actions::open_settings(ctx),
        close_settings: settings_actions::close_settings(ctx),
        settings_closed: settings_actions::settings_closed(),
        open_playlist: playlist_actions::open_playlist(ctx),
        play_radio: playlist_actions::play_radio(ctx),
        track_change: track::on_change(ctx),
    }
}
