use super::handles::TreeHandles;
use yew::prelude::*;

pub(super) fn hover(handles: &TreeHandles) -> Callback<PointerEvent> {
    let ctx = handles.clone();
    Callback::from(move |_: PointerEvent| ctx.view.borrow_mut().hovering = true)
}

pub(super) fn leave(handles: &TreeHandles) -> Callback<PointerEvent> {
    let ctx = handles.clone();
    Callback::from(move |_: PointerEvent| ctx.view.borrow_mut().hovering = false)
}

pub(super) fn toggle(handles: &TreeHandles) -> Callback<MouseEvent> {
    let ctx = handles.clone();
    Callback::from(move |_| ctx.paused.set(!*ctx.paused))
}

pub(super) fn reset_view(handles: &TreeHandles) -> Callback<MouseEvent> {
    let ctx = handles.clone();
    Callback::from(move |_: MouseEvent| {
        let mut v = ctx.view.borrow_mut();
        v.yaw = 0.0;
        v.pitch = 0.0;
        v.dirty = true;
    })
}
