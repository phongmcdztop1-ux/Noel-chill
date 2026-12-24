use super::context::{RoomCells, RoomUi};
use crate::util;
use gloo_timers::callback::Timeout;
use std::{collections::HashSet, rc::Rc};
use yew::prelude::*;

pub(super) fn open_gift(
    ui: &RoomUi,
    cells: &RoomCells,
    onburst: &Callback<(f64, f64, u8)>,
) -> Callback<(usize, bool)> {
    let ui = ui.clone();
    let cells = cells.clone();
    let burst = onburst.clone();
    Callback::from(move |(index, from_star): (usize, bool)| {
        if index >= 6 || *cells.busy.borrow() {
            return;
        }
        *cells.busy.borrow_mut() = true;
        let id = if from_star {
            format!("wish-star-{index}")
        } else {
            format!("tree-gift-{index}")
        };
        ui.opening.set(Some(index));
        if let Some(el) = util::window()
            .and_then(|w| w.document())
            .and_then(|d| d.get_element_by_id(&id))
        {
            let r = el.get_bounding_client_rect();
            if let Some(dialog) = util::window()
                .and_then(|w| w.document())
                .and_then(|d| d.get_element_by_id("wish-dialog"))
            {
                let _ = dialog.set_attribute(
                    "style",
                    &format!(
                        "--gift-x:{}px;--gift-y:{}px",
                        r.x() + r.width() / 2.0,
                        r.y() + r.height() / 2.0
                    ),
                );
            }
            burst.emit((r.x() + r.width() / 2.0, r.y() + r.height() / 2.0, 0));
        }
        *cells.last_gift.borrow_mut() = Some(id);
        let timer_ui = ui.clone();
        *cells.timer.borrow_mut() = Some(Timeout::new(
            if util::reduced_motion() { 0 } else { 520 },
            move || {
                timer_ui.opening.set(None);
                timer_ui.selected.set(Some(index));
            },
        ));
    })
}

pub(super) fn reset(
    ui: &RoomUi,
    cells: &RoomCells,
    toast: &Callback<String>,
) -> Callback<MouseEvent> {
    let ui = ui.clone();
    let cells = cells.clone();
    let toast = toast.clone();
    Callback::from(move |_: MouseEvent| {
        cells.timer.borrow_mut().take();
        *cells.pending_finale.borrow_mut() = false;
        *cells.busy.borrow_mut() = false;
        *cells.last_gift.borrow_mut() = None;
        let empty = HashSet::new();
        let saved = util::save_opened(&empty);
        ui.opened.set(Rc::new(empty));
        ui.selected.set(None);
        ui.opening.set(None);
        ui.finale.set(false);
        toast.emit(
            if saved {
                "Cây thông đã được gói lại, mình cùng bắt đầu nhé."
            } else {
                "Đã gói lại trong lần xem này. Trình duyệt chưa lưu được tiến trình mới."
            }
            .into(),
        );
        util::focus_id("tree-focus");
    })
}
