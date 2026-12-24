use super::playlist::PlaylistState;
use crate::util;
use wasm_bindgen::JsCast;
use web_sys::{HtmlDialogElement, HtmlElement, KeyboardEvent};
use yew::prelude::*;

pub(super) struct NavigationHandlers {
    pub on_keydown: Callback<KeyboardEvent>,
    pub on_backdrop: Callback<MouseEvent>,
    pub close: Callback<MouseEvent>,
}

pub(super) fn handlers(state: &PlaylistState) -> NavigationHandlers {
    NavigationHandlers {
        on_keydown: on_keydown(state),
        on_backdrop: on_backdrop(state),
        close: close(state),
    }
}

fn drawer_track_links(dialog: &HtmlDialogElement) -> Vec<HtmlElement> {
    let Ok(nodes) = dialog.query_selector_all(".noel-tracklist .track-link") else {
        return Vec::new();
    };
    (0..nodes.length())
        .filter_map(|i| nodes.item(i))
        .filter_map(|node| node.dyn_into::<HtmlElement>().ok())
        .collect()
}

// Arrow keys walk the result links; ArrowDown from search enters the list and
// ArrowUp from the first result returns to search. Tab and Enter stay native.
fn on_keydown(state: &PlaylistState) -> Callback<KeyboardEvent> {
    let state = state.clone();
    Callback::from(move |e: KeyboardEvent| {
        if e.alt_key() || e.ctrl_key() || e.meta_key() || e.is_composing() {
            return;
        }
        let Some(dialog) = state.dialog_ref.cast::<HtmlDialogElement>() else {
            return;
        };
        let links = drawer_track_links(&dialog);
        if links.is_empty() {
            return;
        }
        let active = util::window()
            .and_then(|w| w.document())
            .and_then(|d| d.active_element());
        let in_search = active.as_ref().is_some_and(|a| a.id() == "playlist-search");
        let current = active.as_ref().and_then(|a| {
            links
                .iter()
                .position(|link| link.is_same_node(Some(a.as_ref())))
        });
        let focus_search = || {
            util::focus_id("playlist-search");
        };
        match e.key().as_str() {
            "ArrowDown" => match current {
                Some(i) if i + 1 < links.len() => {
                    e.prevent_default();
                    let _ = links[i + 1].focus();
                }
                None if in_search => {
                    e.prevent_default();
                    let _ = links[0].focus();
                }
                _ => {}
            },
            "ArrowUp" => match current {
                Some(0) => {
                    e.prevent_default();
                    focus_search();
                }
                Some(i) => {
                    e.prevent_default();
                    let _ = links[i - 1].focus();
                }
                None => {}
            },
            "Home" if current.is_some() => {
                e.prevent_default();
                let _ = links[0].focus();
            }
            "End" if current.is_some() => {
                e.prevent_default();
                let _ = links[links.len() - 1].focus();
            }
            _ => {}
        }
    })
}

// A click that lands on the <dialog> itself (the ::backdrop area) closes the drawer.
fn on_backdrop(state: &PlaylistState) -> Callback<MouseEvent> {
    let state = state.clone();
    Callback::from(move |e: MouseEvent| {
        let Some(dialog) = state.dialog_ref.cast::<HtmlDialogElement>() else {
            return;
        };
        if let Some(target) = e.target() {
            if js_sys::Object::is(target.as_ref(), dialog.as_ref()) {
                dialog.close();
            }
        }
    })
}

fn close(state: &PlaylistState) -> Callback<MouseEvent> {
    let state = state.clone();
    Callback::from(move |_: MouseEvent| {
        if let Some(dialog) = state.dialog_ref.cast::<HtmlDialogElement>() {
            dialog.close();
        }
    })
}

pub(super) fn play_click(state: &PlaylistState, index: usize) -> Callback<MouseEvent> {
    let state = state.clone();
    Callback::from(move |_: MouseEvent| {
        state.on_play.emit(index);
        if let Some(dialog) = state.dialog_ref.cast::<HtmlDialogElement>() {
            dialog.close();
        }
    })
}
