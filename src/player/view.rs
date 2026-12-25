use super::{
    actions::PlayerActions, card, context::PlayerContext, playlist::PlaylistDialog, settings_view,
};
use yew::prelude::*;

pub(super) fn player_view(ctx: &PlayerContext, actions: PlayerActions) -> Html {
    let PlayerActions {
        toggle,
        upload,
        on_file,
        restore,
        seek,
        on_volume,
        import_lrc,
        on_lrc,
        on_offset,
        retry,
        cover_error,
        cover_loaded,
        retry_cover,
        open_settings,
        close_settings,
        settings_closed,
        open_playlist,
        play_radio,
        track_change,
    } = actions;
    let card = card::render_card(
        ctx,
        card::CardHandlers {
            toggle,
            retry,
            seek,
            open_playlist,
            open_settings,
            cover_error,
            cover_loaded,
            retry_cover,
            track_change,
        },
    );
    let settings = settings_view::render_settings(
        ctx,
        settings_view::SettingsHandlers {
            close_settings,
            settings_closed,
            on_volume,
            upload,
            import_lrc,
            restore,
            on_offset,
            on_file,
            on_lrc,
        },
    );
    let playlist_ref = ctx.state.playlist_ref.clone();
    let search_ref = ctx.state.search_ref.clone();
    html! {
        <>
            {card}
            {settings}
            <PlaylistDialog dialog_ref={playlist_ref} search_ref={search_ref} on_play={play_radio} />
        </>
    }
}
