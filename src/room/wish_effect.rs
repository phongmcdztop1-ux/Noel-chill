use super::context::{RoomCells, RoomRefs, RoomUi};
use crate::{model, util};
use std::{collections::HashSet, rc::Rc};
use web_sys::HtmlDialogElement;
use yew::prelude::*;

#[hook]
pub(super) fn use_wish_effect(
    ui: &RoomUi,
    refs: &RoomRefs,
    cells: &RoomCells,
    toast: &Callback<String>,
) {
    let selected = *ui.selected;
    let ui = ui.clone();
    let refs = refs.clone();
    let cells = cells.clone();
    let toast = toast.clone();
    use_effect_with(selected, move |id| {
        if let Some(dialog) = refs.wish.cast::<HtmlDialogElement>() {
            if let Some(index) = *id {
                if dialog.show_modal().is_ok() {
                    *cells.pending_finale.borrow_mut() = model::newly_complete(&ui.opened, index);
                    let mut next: HashSet<usize> = ui.opened.iter().copied().collect();
                    let is_new = next.insert(index);
                    if is_new {
                        if !util::save_opened(&next) {
                            toast.emit("Quà đã mở trong lần xem này; trình duyệt đang chặn lưu tiến trình.".into());
                        }
                        ui.opened.set(Rc::new(next));
                    }
                    util::focus_id("close-wish");
                } else {
                    ui.selected.set(None);
                    *cells.busy.borrow_mut() = false;
                    if let Some(id) = cells.last_gift.borrow().as_deref() {
                        util::focus_id(id);
                    }
                    toast.emit("Thiệp chưa mở được. Bạn thử chạm lại món quà nhé.".into());
                }
            } else if dialog.open() {
                dialog.close();
            }
        }
    });
}
