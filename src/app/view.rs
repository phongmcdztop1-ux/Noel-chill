use super::state::{AppCallbacks, AppState, Scene};
use crate::{model, snow};
use yew::prelude::*;

mod intro;
mod outdoor;
mod room;
mod settings;
mod studio;

pub fn render(state: &AppState, callbacks: AppCallbacks) -> Html {
    let AppCallbacks {
        show_toast,
        decorate_intro,
        decorate_room,
        close_studio,
        apply_tree,
        start_music,
        open,
        go_outdoor,
        room_from_outdoor,
        back,
        onburst,
        change_content,
    } = callbacks;
    let tools = settings::render(state, change_content, &show_toast);
    let toast_message = state
        .toast
        .message
        .as_deref()
        .map(str::to_owned)
        .unwrap_or_default();
    html! {
        <>
        <audio id="audio" ref={state.audio.audio_ref.clone()} src={state.content.music_src.clone()} preload="metadata" loop={model::MUSIC_CONFIG.loop_track} hidden={true}></audio>
        <snow::Atmosphere is_room={*state.scene.scene == Scene::Room} burst={*state.scene.burst} burst_event={*state.scene.burst_event}/>
        if *state.scene.scene == Scene::Room {
            { room::render(state, back, go_outdoor, onburst, decorate_room, &show_toast, tools) }
        } else if *state.scene.scene == Scene::Outdoor {
            { outdoor::render(state, room_from_outdoor) }
        } else {
            { intro::render(state, open, start_music, decorate_intro) }
        }
        if *state.studio.open {
            { studio::render(state, apply_tree, close_studio) }
        }
        <div id="toast" popover="manual" class={classes!("toast", if state.toast.message.is_some() { "is-visible" } else { "" })} role="status" aria-live="polite">{toast_message}</div>
        </>
    }
}
