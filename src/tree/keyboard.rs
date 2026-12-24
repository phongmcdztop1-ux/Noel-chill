use super::handles::TreeHandles;
use web_sys::Element;
use yew::prelude::*;

pub(super) fn key(handles: &TreeHandles) -> Callback<KeyboardEvent> {
    let ctx = handles.clone();
    Callback::from(move |e: KeyboardEvent| {
        if e.target_dyn_into::<Element>()
            .and_then(|el| el.closest("button").ok().flatten())
            .is_some()
        {
            return;
        }
        let mut v = ctx.view.borrow_mut();
        match e.key().as_str() {
            "ArrowLeft" => v.yaw -= 0.26,
            "ArrowRight" => v.yaw += 0.26,
            "ArrowUp" => v.pitch = (v.pitch - 4.0).max(-14.0),
            "ArrowDown" => v.pitch = (v.pitch + 4.0).min(14.0),
            "Home" => {
                v.yaw = 0.0;
                v.pitch = 0.0;
            }
            " " if e.repeat() => {
                e.prevent_default();
                return;
            }
            " " => ctx.paused.set(!*ctx.paused),
            _ => return,
        }
        v.dirty = true;
        e.prevent_default();
    })
}
