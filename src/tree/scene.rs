use super::handles::TreeHandles;
use crate::{
    tree_design::TreeDesign,
    tree_render::{GiftLayer, TreeRenderer},
    util,
};
use gloo_timers::callback::Interval;
use std::rc::Rc;
use web_sys::{HtmlCanvasElement, HtmlElement};

const RENDER_ERROR: &str = "Phần xem cây chưa mở được. Bạn tải lại trang để thử lại nhé.";

pub(super) fn mount(
    ctx: TreeHandles,
    design: Rc<TreeDesign>,
    layer: GiftLayer,
    stage: u8,
) -> impl FnOnce() {
    match ctx.canvas.cast::<HtmlCanvasElement>() {
        Some(el) => match TreeRenderer::new(&el, layer) {
            Some(scene) => {
                scene.update(&design, stage);
                *ctx.renderer.borrow_mut() = Some(Rc::new(scene));
            }
            None => ctx.error.set(RENDER_ERROR.into()),
        },
        None => ctx.error.set(RENDER_ERROR.into()),
    }
    let mut previous = util::now();
    let mut dimensions = (0, 0, 0, 0);
    let mut was_reduced = false;
    let frame_ctx = ctx.clone();
    let interval = Interval::new(33, move || {
        if frame_ctx.renderer.borrow().is_none() {
            return;
        }
        let time = util::now();
        let dt = ((time - previous) / 1000.0).clamp(0.0, 0.07);
        previous = time;
        if util::document_hidden() {
            return;
        }
        let Some(canvas) = frame_ctx.canvas.cast::<HtmlCanvasElement>() else {
            return;
        };
        let Some(root) = frame_ctx.viewport.cast::<HtmlElement>() else {
            return;
        };
        // Modal controls keep the background tree still and avoid rendering two scenes.
        if util::window()
            .and_then(|w| w.document())
            .and_then(|d| {
                d.query_selector(".winter-panel[open]")
                    .ok()
                    .flatten()
                    .or_else(|| d.query_selector("dialog[open]").ok().flatten())
            })
            .is_some_and(|dialog| !dialog.contains(Some(&root)))
        {
            return;
        }
        let reduced = util::reduced_motion();
        let mut v = frame_ctx.view.borrow_mut();
        if reduced != was_reduced {
            v.dirty = true;
            was_reduced = reduced;
        }
        let focused = util::window()
            .and_then(|w| w.document())
            .and_then(|d| d.active_element())
            .is_some_and(|e| root.contains(Some(&e)));
        if !v.paused && !reduced && v.pointer.is_none() && !v.hovering && !focused {
            let period = if layer == GiftLayer::Standard {
                55.0
            } else {
                42.0
            };
            v.yaw += dt * std::f64::consts::TAU / period;
            v.dirty = true;
        }
        let next = (
            canvas.client_width(),
            canvas.client_height(),
            root.client_width(),
            root.client_height(),
        );
        if next != dimensions {
            dimensions = next;
            v.dirty = true;
        }
        if !v.dirty {
            return;
        }
        v.dirty = false;
        if let Some(scene) = frame_ctx.renderer.borrow().as_ref() {
            scene.view(v.yaw, v.pitch.to_radians());
        }
        let _ = root.set_attribute("data-yaw", &v.yaw.to_string());
        let _ = root.set_attribute("data-pitch", &v.pitch.to_string());
    });
    move || {
        drop(interval);
        ctx.renderer.borrow_mut().take();
    }
}
