use super::context::{RoomCells, RoomRefs, RoomUi};
use crate::util;
use web_sys::HtmlDialogElement;
use yew::prelude::*;

#[hook]
pub(super) fn use_mount_effect(toast: &Callback<String>, cells: &RoomCells) {
    let cells = cells.clone();
    let toast = toast.clone();
    use_effect_with((), move |_| {
        if let Err(e) = util::load_opened() {
            toast.emit(e);
        }
        util::set_theme_color("#142e2b");
        util::focus_id("room-title");
        move || {
            *cells.alive.borrow_mut() = false;
            cells.timer.borrow_mut().take();
        }
    });
}

#[hook]
pub(super) fn use_finale_effect(ui: &RoomUi, refs: &RoomRefs, toast: &Callback<String>) {
    let show = *ui.finale;
    let ui = ui.clone();
    let refs = refs.clone();
    let toast = toast.clone();
    use_effect_with(show, move |show| {
        if let Some(d) = refs.finale.cast::<HtmlDialogElement>() {
            if *show {
                if !d.open() {
                    if d.show_modal().is_err() {
                        ui.finale.set(false);
                        toast.emit("Đoạn kết chưa mở được; hãy dùng nút xem lại.".into());
                    } else {
                        util::focus_id("close-finale");
                    }
                }
            } else if d.open() {
                d.close();
            }
        }
    });
}
