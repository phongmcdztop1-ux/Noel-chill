use web_sys::HtmlElement;
use yew::events::{FocusEvent, KeyboardEvent, PointerEvent};
use yew::prelude::*;

use super::hold::HoldCore;

pub(super) fn pointer_down(core: &HoldCore) -> Callback<PointerEvent> {
    let core = core.clone();
    Callback::from(move |e: PointerEvent| {
        if e.button() != 0 {
            return;
        }
        e.prevent_default();
        if let Some(btn) = core.button_ref().cast::<HtmlElement>() {
            let _ = btn.set_pointer_capture(e.pointer_id());
        }
        core.begin_hold();
    })
}

pub(super) fn key_down(core: &HoldCore) -> Callback<KeyboardEvent> {
    let core = core.clone();
    Callback::from(move |e: KeyboardEvent| {
        if e.is_composing()
            || e.alt_key()
            || e.ctrl_key()
            || e.meta_key()
            || (e.code() != "Space" && e.code() != "Enter")
        {
            return;
        }
        e.prevent_default();
        if !e.repeat() {
            core.begin_hold();
        }
    })
}

pub(super) fn key_up(core: &HoldCore) -> Callback<KeyboardEvent> {
    let core = core.clone();
    Callback::from(move |e: KeyboardEvent| {
        if e.code() == "Space" || e.code() == "Enter" {
            e.prevent_default();
            core.end_hold();
        }
    })
}

pub(super) fn stop_pointer(stop: &Callback<()>) -> Callback<PointerEvent> {
    stop.reform(|_: PointerEvent| ())
}

pub(super) fn stop_focus(stop: &Callback<()>) -> Callback<FocusEvent> {
    stop.reform(|_: FocusEvent| ())
}
