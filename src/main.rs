mod app;
mod art;
mod config;
mod crown;
mod decor;
mod export;
mod foliage;
mod gift_layout;
mod intro;
mod lyrics;
mod model;
mod outdoor;
mod player;
mod radio;
mod room;
mod settings;
mod snow;
mod tree;
mod tree_design;
mod tree_render;
mod util;

use app::{AppCallbacks, Scene};
use yew::prelude::*;

#[function_component]
fn App() -> Html {
    let state = app::use_app_state();
    let callbacks = AppCallbacks {
        show_toast: state.toast.show_callback(),
        decorate_intro: state.studio.decorate_intro(),
        decorate_room: state.studio.decorate_room(),
        close_studio: state.studio.close_callback(),
        apply_tree: state.studio.apply_callback(&state.toast),
        start_music: state.audio.start_callback(),
        open: state.scene.burst_transition(Scene::Intro, Scene::Room),
        go_outdoor: state.scene.burst_transition(Scene::Room, Scene::Outdoor),
        room_from_outdoor: state.scene.room_from_outdoor_callback(),
        back: state.back_callback(),
        onburst: state.scene.burst_callback(),
        change_content: state.content_change_callback(),
    };
    app::effects::use_app_effects(state.clone());
    app::view::render(&state, callbacks)
}

fn main() {
    tree_render::install_geometry();
    if let Some(root) = util::window()
        .and_then(|w| w.document())
        .and_then(|d| d.get_element_by_id("root"))
    {
        yew::Renderer::<App>::with_root(root).render();
    }
}
