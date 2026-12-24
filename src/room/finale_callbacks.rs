use super::context::{RoomCells, RoomRefs, RoomUi};
use crate::util;
use web_sys::HtmlDialogElement;
use yew::prelude::*;

pub(super) fn replay(ui: &RoomUi, cells: &RoomCells) -> Callback<MouseEvent> {
    let ui = ui.clone();
    let cells = cells.clone();
    Callback::from(move |_: MouseEvent| {
        *cells.last_gift.borrow_mut() = None;
        ui.finale.set(true);
    })
}

pub(super) fn close_finale(refs: &RoomRefs) -> Callback<MouseEvent> {
    let refs = refs.clone();
    Callback::from(move |_: MouseEvent| {
        if let Some(d) = refs.finale.cast::<HtmlDialogElement>() {
            d.close();
        }
    })
}

pub(super) fn on_finale_close(ui: &RoomUi, cells: &RoomCells) -> Callback<Event> {
    let ui = ui.clone();
    let cells = cells.clone();
    Callback::from(move |_: Event| {
        ui.finale.set(false);
        if let Some(id) = cells.last_gift.borrow().as_deref() {
            util::focus_id(id);
        } else if ui.opened.len() == 6 {
            util::focus_id("replay-finale");
        } else {
            util::focus_id("tree-focus");
        }
    })
}
