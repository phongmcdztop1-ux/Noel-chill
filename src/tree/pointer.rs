use super::handles::TreeHandles;
use web_sys::{Element, HtmlElement};
use yew::prelude::*;

pub(super) struct PointerHandlers {
    pub down: Callback<PointerEvent>,
    pub movement: Callback<PointerEvent>,
    pub up: [Callback<PointerEvent>; 3],
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub(super) enum PointerScope {
    Studio,
    Room,
}

pub(super) fn handlers(handles: &TreeHandles, scope: PointerScope) -> PointerHandlers {
    let movement = movement_callback(handles, scope);
    let up = up_callback(handles, &movement);
    PointerHandlers {
        down: down_callback(handles),
        movement,
        up: [up.clone(), up.clone(), up],
    }
}

fn down_callback(handles: &TreeHandles) -> Callback<PointerEvent> {
    let ctx = handles.clone();
    Callback::from(move |e: PointerEvent| {
        if !e.is_primary()
            || e.button() != 0
            || e.target_dyn_into::<Element>()
                .and_then(|el| el.closest("button").ok().flatten())
                .is_some()
        {
            return;
        }
        if let Some(el) = ctx.viewport.cast::<HtmlElement>() {
            let _ = el.focus();
            let _ = el.set_pointer_capture(e.pointer_id());
        }
        let mut v = ctx.view.borrow_mut();
        v.pointer = Some(e.pointer_id());
        v.x = e.client_x() as f64;
        v.y = e.client_y() as f64;
    })
}

fn movement_callback(handles: &TreeHandles, scope: PointerScope) -> Callback<PointerEvent> {
    let ctx = handles.clone();
    Callback::from(move |e: PointerEvent| {
        let mut v = ctx.view.borrow_mut();
        if v.pointer != Some(e.pointer_id()) {
            return;
        }
        if e.pointer_type() == "mouse" && e.buttons() & 1 == 0 && e.type_() == "pointermove" {
            v.pointer = None;
            return;
        }
        let width = ctx
            .viewport
            .cast::<HtmlElement>()
            .map(|el| el.client_width() as f64)
            .unwrap_or(440.0)
            .max(1.0);
        let x = e.client_x() as f64;
        let y = e.client_y() as f64;
        v.yaw += (x - v.x) / width * 4.2;
        if e.pointer_type() != "touch" || scope == PointerScope::Studio {
            v.pitch = (v.pitch - (y - v.y) / width * 45.0).clamp(-14.0, 14.0);
        }
        v.x = x;
        v.y = y;
        v.dirty = true;
    })
}

fn up_callback(handles: &TreeHandles, movement: &Callback<PointerEvent>) -> Callback<PointerEvent> {
    let ctx = handles.clone();
    let movement = movement.clone();
    Callback::from(move |e: PointerEvent| {
        // A slow Canvas2D frame can coalesce the last move into pointerup.
        if e.type_() == "pointerup" {
            movement.emit(e.clone());
        }
        let mut v = ctx.view.borrow_mut();
        if v.pointer == Some(e.pointer_id()) {
            if e.type_() == "lostpointercapture" && e.buttons() & 1 != 0 {
                if let Some(el) = ctx.viewport.cast::<HtmlElement>() {
                    if el.set_pointer_capture(e.pointer_id()).is_ok() {
                        return;
                    }
                }
            }
            v.pointer = None;
            // Touch pointers may not emit pointerleave reliably after a drag.
            if e.pointer_type() == "touch" {
                v.hovering = false;
            }
            if let Some(el) = ctx.viewport.cast::<HtmlElement>() {
                let _ = el.release_pointer_capture(e.pointer_id());
            }
        }
    })
}
