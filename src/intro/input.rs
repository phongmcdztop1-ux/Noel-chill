use yew::events::{FocusEvent, KeyboardEvent, PointerEvent};
use yew::prelude::*;

use super::hold::{HoldCore, HoldSource};

pub(super) fn pointer_down(core: &HoldCore) -> Callback<PointerEvent> {
    let core = core.clone();
    Callback::from(move |e: PointerEvent| {
        if e.button() != 0 {
            return;
        }
        e.prevent_default();
        core.begin_hold(HoldSource::Pointer(e.pointer_id()));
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
            core.begin_hold(key_source(&e));
        }
    })
}

fn key_source(e: &KeyboardEvent) -> HoldSource {
    if e.code() == "Space" {
        HoldSource::Space
    } else {
        HoldSource::Enter
    }
}

pub(super) fn key_up(core: &HoldCore) -> Callback<KeyboardEvent> {
    let core = core.clone();
    Callback::from(move |e: KeyboardEvent| {
        if e.code() == "Space" || e.code() == "Enter" {
            e.prevent_default();
            core.end_hold(key_source(&e));
        }
    })
}

pub(super) fn stop_pointer(core: &HoldCore) -> Callback<PointerEvent> {
    let core = core.clone();
    Callback::from(move |e: PointerEvent| core.end_hold(HoldSource::Pointer(e.pointer_id())))
}

pub(super) fn stop_focus(stop: &Callback<()>) -> Callback<FocusEvent> {
    stop.reform(|_: FocusEvent| ())
}
