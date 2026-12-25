use crate::{config::Content, util};
use std::{cell::RefCell, rc::Rc};
use yew::prelude::*;

mod actions;
mod audio;
mod card;
mod catalog;
mod content_sync;
mod context;
mod effects;
mod icons;
mod library;
mod lifecycle;
mod lyrics_actions;
mod lyrics_view;
mod playlist;
mod playlist_actions;
mod playlist_filters;
mod playlist_navigation;
mod playlist_view;
mod settings_actions;
mod settings_view;
mod state;
mod track;
mod transport;
mod view;

pub use audio::play_audio;

/// `player.css` ships inside the WASM bundle and is injected once, before the
/// player first paints. Keeping it idempotent lets index.html also link the file.
fn ensure_player_css() {
    let Some(doc) = util::window().and_then(|w| w.document()) else {
        return;
    };
    if doc.get_element_by_id("noel-player-css").is_some() {
        return;
    }
    let Ok(style) = doc.create_element("style") else {
        return;
    };
    let _ = style.set_attribute("id", "noel-player-css");
    style.set_text_content(Some(include_str!("../player.css")));
    if let Some(head) = doc.head() {
        let _ = head.append_child(&style);
    }
}

#[derive(Properties, PartialEq)]
pub struct PlayerProps {
    pub audio_ref: NodeRef,
    pub playing: UseStateHandle<bool>,
    pub blocked: UseStateHandle<bool>,
    pub content: Rc<Content>,
    pub toast: Callback<String>,
    /// Shared with Room: set while stepping outside so the garden keeps the
    /// music playing instead of the player cleanup pausing it on unmount.
    #[prop_or_default]
    pub keep_audio: Rc<RefCell<bool>>,
}

#[function_component]
pub fn Player(props: &PlayerProps) -> Html {
    let _css = use_state_eq(|| {
        ensure_player_css();
        true
    });
    let model = state::use_player_state(props.content.clone(), props.audio_ref.clone());
    let ctx = context::make_context(props, model);
    effects::use_player_effects(ctx.clone());
    let actions = actions::player_actions(&ctx);
    view::player_view(&ctx, actions)
}
