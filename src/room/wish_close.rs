use super::context::{RoomCells, RoomRefs, RoomUi};
use crate::util;
use web_sys::HtmlDialogElement;
use yew::prelude::*;

pub(super) fn on_wish_close(
    ui: &RoomUi,
    cells: &RoomCells,
    onburst: &Callback<(f64, f64, u8)>,
) -> Callback<Event> {
    let ui = ui.clone();
    let cells = cells.clone();
    let burst = onburst.clone();
    Callback::from(move |_: Event| {
        ui.selected.set(None);
        ui.opening.set(None);
        *cells.busy.borrow_mut() = false;
        if std::mem::take(&mut *cells.pending_finale.borrow_mut()) {
            ui.finale.set(true);
            if let Some(w) = util::window() {
                let x = w
                    .inner_width()
                    .ok()
                    .and_then(|v| v.as_f64())
                    .unwrap_or(1024.0)
                    / 2.0;
                let y = w
                    .inner_height()
                    .ok()
                    .and_then(|v| v.as_f64())
                    .unwrap_or(768.0)
                    * 0.4;
                burst.emit((x, y, 2));
            }
        } else if let Some(id) = cells.last_gift.borrow().as_deref() {
            util::focus_id(id);
        } else {
            util::focus_id("tree-focus");
        }
    })
}

pub(super) fn close_wish(refs: &RoomRefs) -> Callback<MouseEvent> {
    let refs = refs.clone();
    Callback::from(move |_: MouseEvent| {
        if let Some(d) = refs.wish.cast::<HtmlDialogElement>() {
            d.close();
        }
    })
}

pub(super) fn backdrop(refs: &RoomRefs) -> Callback<MouseEvent> {
    let refs = refs.clone();
    Callback::from(move |e: MouseEvent| {
        if e.target_dyn_into::<HtmlDialogElement>().is_none() {
            return;
        }
        if let Some(d) = refs.wish.cast::<HtmlDialogElement>() {
            let r = d.get_bounding_client_rect();
            if (e.client_x() as f64) < r.left()
                || (e.client_x() as f64) > r.right()
                || (e.client_y() as f64) < r.top()
                || (e.client_y() as f64) > r.bottom()
            {
                d.close();
            }
        }
    })
}
