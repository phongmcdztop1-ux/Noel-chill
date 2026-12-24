use super::playlist::PlaylistState;
use crate::util;
use web_sys::{Event, HtmlInputElement, InputEvent};
use yew::prelude::*;

pub(super) struct FilterHandlers {
    pub on_search: Callback<InputEvent>,
    pub clear: Callback<MouseEvent>,
    pub closed: Callback<Event>,
    pub show_suggestions: Callback<MouseEvent>,
    pub show_library: Callback<MouseEvent>,
}

pub(super) fn handlers(state: &PlaylistState) -> FilterHandlers {
    FilterHandlers {
        on_search: on_search(state),
        clear: clear(state),
        closed: closed(state),
        show_suggestions: show_suggestions(state),
        show_library: show_library(state),
    }
}

fn on_search(state: &PlaylistState) -> Callback<InputEvent> {
    let state = state.clone();
    Callback::from(move |e: InputEvent| {
        if let Some(input) = e.target_dyn_into::<HtmlInputElement>() {
            state.query.set(input.value());
        }
    })
}

fn clear(state: &PlaylistState) -> Callback<MouseEvent> {
    let state = state.clone();
    Callback::from(move |_: MouseEvent| {
        state.query.set(String::new());
        state.active_tag.set(None);
        // The clear button disappears with the empty state; keep focus in the drawer.
        util::focus_id("playlist-search");
    })
}

fn closed(state: &PlaylistState) -> Callback<Event> {
    let state = state.clone();
    Callback::from(move |_: Event| {
        // Reopening always starts from the full, unfiltered notebook.
        state.query.set(String::new());
        state.active_tag.set(None);
        state.library.set(false);
        // Native <dialog> fires close for the × button, ESC and backdrop paths.
        util::focus_id("open-playlist");
    })
}

fn show_suggestions(state: &PlaylistState) -> Callback<MouseEvent> {
    let state = state.clone();
    Callback::from(move |_: MouseEvent| {
        state.library.set(false);
        state.active_tag.set(None);
    })
}

fn show_library(state: &PlaylistState) -> Callback<MouseEvent> {
    let state = state.clone();
    Callback::from(move |_: MouseEvent| {
        state.library.set(true);
        state.active_tag.set(None);
    })
}

pub(super) fn tag_click(state: &PlaylistState, tag: Option<&'static str>) -> Callback<MouseEvent> {
    let state = state.clone();
    Callback::from(move |_: MouseEvent| state.active_tag.set(tag))
}
