use super::context::RoomCells;
use web_sys::HtmlAudioElement;
use yew::prelude::*;

pub(super) fn back(
    cells: &RoomCells,
    audio_ref: &NodeRef,
    onback: &Callback<()>,
) -> Callback<MouseEvent> {
    let cells = cells.clone();
    let audio = audio_ref.clone();
    let onback = onback.clone();
    Callback::from(move |_: MouseEvent| {
        cells.timer.borrow_mut().take();
        *cells.pending_finale.borrow_mut() = false;
        *cells.busy.borrow_mut() = true;
        if let Some(a) = audio.cast::<HtmlAudioElement>() {
            let _ = a.pause();
        }
        onback.emit(());
    })
}

pub(super) fn outside(cells: &RoomCells, onoutside: &Callback<()>) -> Callback<MouseEvent> {
    let cells = cells.clone();
    let onoutside = onoutside.clone();
    Callback::from(move |_: MouseEvent| {
        cells.timer.borrow_mut().take();
        *cells.pending_finale.borrow_mut() = false;
        *cells.keep_audio.borrow_mut() = true;
        onoutside.emit(());
    })
}
