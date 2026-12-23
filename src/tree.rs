use crate::{
    config::Content, model::WISHES, tree_design::TreeDesign, tree_render::TreeRenderer, util,
};
use gloo_timers::callback::Interval;
use std::{collections::HashSet, rc::Rc};
use web_sys::{Element, HtmlCanvasElement, HtmlElement};
use yew::prelude::*;

const RENDER_ERROR: &str = "Phần xem cây chưa mở được. Bạn tải lại trang để thử lại nhé.";
const SAVE_SUCCESS: &str = "Ảnh cây đã được tải về máy bạn.";
const SAVE_ERROR: &str = "Chưa tải được ảnh. Bạn thử lại nhé.";

struct View {
    pointer: Option<i32>,
    x: f64,
    y: f64,
    yaw: f64,
    pitch: f64,
    paused: bool,
    hovering: bool,
    dirty: bool,
}
impl Default for View {
    fn default() -> Self {
        Self {
            pointer: None,
            x: 0.0,
            y: 0.0,
            yaw: 0.0,
            pitch: 0.0,
            paused: false,
            hovering: false,
            dirty: true,
        }
    }
}

#[derive(Properties, PartialEq)]
pub struct MagicTreeProps {
    pub content: Rc<Content>,
    pub design: Rc<TreeDesign>,
    pub opened: Rc<HashSet<usize>>,
    pub opening: Option<usize>,
    pub onopen: Callback<usize>,
    #[prop_or(false)]
    pub studio: bool,
    #[prop_or(5)]
    pub stage: u8,
}

#[function_component]
pub fn MagicTree(props: &MagicTreeProps) -> Html {
    let canvas = use_node_ref();
    let viewport = use_node_ref();
    let view = use_mut_ref(View::default);
    let renderer = use_mut_ref(|| None::<Rc<TreeRenderer>>);
    let paused = use_state_eq(util::reduced_motion);
    let error = use_state_eq(String::new);
    let saving = use_state_eq(|| false);
    let save_status = use_state_eq(String::new);
    let design_key = props.design.encode();
    {
        let view = view.clone();
        use_effect_with(*paused, move |paused| {
            let mut v = view.borrow_mut();
            v.paused = *paused;
            v.dirty = true;
        });
    }
    {
        let view = view.clone();
        use_effect_with(
            (props.opened.clone(), props.opening, props.content.clone()),
            move |_| view.borrow_mut().dirty = true,
        );
    }
    {
        let canvas = canvas.clone();
        let viewport = viewport.clone();
        let view = view.clone();
        let renderer = renderer.clone();
        let error = error.clone();
        let design = design_key.clone();
        let stage = props.stage;
        let studio = props.studio;
        use_effect_with((), move |_| {
            match canvas.cast::<HtmlCanvasElement>() {
                Some(el) => match TreeRenderer::new(&el, !studio) {
                    Some(scene) => {
                        scene.update(&design, stage);
                        *renderer.borrow_mut() = Some(Rc::new(scene));
                    }
                    None => error.set(RENDER_ERROR.into()),
                },
                None => error.set(RENDER_ERROR.into()),
            }
            let mut previous = util::now();
            let mut dimensions = (0, 0, 0, 0);
            let mut was_reduced = false;
            let frame_renderer = renderer.clone();
            let interval = Interval::new(33, move || {
                if frame_renderer.borrow().is_none() {
                    return;
                }
                let time = util::now();
                let dt = ((time - previous) / 1000.0).clamp(0.0, 0.07);
                previous = time;
                if util::document_hidden() {
                    return;
                }
                let Some(canvas) = canvas.cast::<HtmlCanvasElement>() else {
                    return;
                };
                let Some(root) = viewport.cast::<HtmlElement>() else {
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
                let mut v = view.borrow_mut();
                if reduced != was_reduced {
                    v.dirty = true;
                    was_reduced = reduced;
                }
                let focused = util::window()
                    .and_then(|w| w.document())
                    .and_then(|d| d.active_element())
                    .is_some_and(|e| root.contains(Some(&e)));
                if !v.paused && !reduced && v.pointer.is_none() && !v.hovering && !focused {
                    v.yaw += dt * std::f64::consts::TAU / if studio { 55.0 } else { 42.0 };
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
                if let Some(scene) = frame_renderer.borrow().as_ref() {
                    scene.view(v.yaw, v.pitch.to_radians());
                }
                let _ = root.set_attribute("data-yaw", &v.yaw.to_string());
                let _ = root.set_attribute("data-pitch", &v.pitch.to_string());
            });
            move || {
                drop(interval);
                renderer.borrow_mut().take();
            }
        });
    }
    {
        let renderer = renderer.clone();
        use_effect_with(
            (props.design.clone(), props.stage),
            move |(design, stage)| {
                if let Some(scene) = renderer.borrow().as_ref() {
                    scene.update(&design.encode(), *stage);
                }
            },
        );
    }
    let down = {
        let view = view.clone();
        let viewport = viewport.clone();
        Callback::from(move |e: PointerEvent| {
            if !e.is_primary()
                || e.button() != 0
                || e.target_dyn_into::<Element>()
                    .and_then(|el| el.closest("button").ok().flatten())
                    .is_some()
            {
                return;
            }
            if let Some(el) = viewport.cast::<HtmlElement>() {
                let _ = el.focus();
                let _ = el.set_pointer_capture(e.pointer_id());
            }
            let mut v = view.borrow_mut();
            v.pointer = Some(e.pointer_id());
            v.x = e.client_x() as f64;
            v.y = e.client_y() as f64;
        })
    };
    let movement = {
        let view = view.clone();
        let viewport = viewport.clone();
        let studio = props.studio;
        Callback::from(move |e: PointerEvent| {
            let mut v = view.borrow_mut();
            if v.pointer != Some(e.pointer_id()) {
                return;
            }
            if e.pointer_type() == "mouse" && e.buttons() & 1 == 0 && e.type_() == "pointermove" {
                v.pointer = None;
                return;
            }
            let width = viewport
                .cast::<HtmlElement>()
                .map(|el| el.client_width() as f64)
                .unwrap_or(440.0)
                .max(1.0);
            let x = e.client_x() as f64;
            let y = e.client_y() as f64;
            v.yaw += (x - v.x) / width * 4.2;
            if e.pointer_type() != "touch" || studio {
                v.pitch = (v.pitch - (y - v.y) / width * 45.0).clamp(-14.0, 14.0);
            }
            v.x = x;
            v.y = y;
            v.dirty = true;
        })
    };
    let up = {
        let view = view.clone();
        let viewport = viewport.clone();
        let movement = movement.clone();
        Callback::from(move |e: PointerEvent| {
            // A slow Canvas2D frame can coalesce the last move into pointerup.
            if e.type_() == "pointerup" {
                movement.emit(e.clone());
            }
            let mut v = view.borrow_mut();
            if v.pointer == Some(e.pointer_id()) {
                if e.type_() == "lostpointercapture" && e.buttons() & 1 != 0 {
                    if let Some(el) = viewport.cast::<HtmlElement>() {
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
                if let Some(el) = viewport.cast::<HtmlElement>() {
                    let _ = el.release_pointer_capture(e.pointer_id());
                }
            }
        })
    };
    let key = {
        let view = view.clone();
        let paused = paused.clone();
        Callback::from(move |e: KeyboardEvent| {
            if e.target_dyn_into::<Element>()
                .and_then(|el| el.closest("button").ok().flatten())
                .is_some()
            {
                return;
            }
            let mut v = view.borrow_mut();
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
                " " => paused.set(!*paused),
                _ => return,
            }
            v.dirty = true;
            e.prevent_default();
        })
    };
    let hover = {
        let view = view.clone();
        Callback::from(move |_: PointerEvent| view.borrow_mut().hovering = true)
    };
    let leave = {
        let view = view.clone();
        Callback::from(move |_: PointerEvent| view.borrow_mut().hovering = false)
    };
    let toggle = {
        let paused = paused.clone();
        Callback::from(move |_| paused.set(!*paused))
    };
    let reset_view = {
        let view = view.clone();
        Callback::from(move |_: MouseEvent| {
            let mut v = view.borrow_mut();
            v.yaw = 0.0;
            v.pitch = 0.0;
            v.dirty = true;
        })
    };
    let save = {
        let renderer = renderer.clone();
        let saving = saving.clone();
        let status = save_status.clone();
        Callback::from(move |_: MouseEvent| {
            let Some(scene) = renderer.borrow().clone() else {
                return;
            };
            if *saving {
                return;
            }
            saving.set(true);
            status.set(String::new());
            let saving = saving.clone();
            let status = status.clone();
            wasm_bindgen_futures::spawn_local(async move {
                let result = scene.save().await;
                status.set(
                    if result.is_ok() {
                        SAVE_SUCCESS
                    } else {
                        SAVE_ERROR
                    }
                    .into(),
                );
                saving.set(false);
            });
        })
    };
    let help_id = if props.studio {
        "decor-rotate-help"
    } else {
        "tree-rotate-help"
    };
    html! {
        <>
        <div id={if props.studio {"decor-tree-focus"} else {"tree-focus"}} ref={viewport}
            class={classes!("tree-viewport", props.studio.then_some("decor-tree-viewport"))}
            tabindex="0" role="group" aria-label={if props.studio {"Xem cây thông 3D của bạn"} else {"Cây thông tương tác với sáu món quà"}}
            aria-describedby={help_id} data-design={design_key}
            onpointerdown={down} onpointermove={movement} onpointerup={up.clone()} onpointercancel={up.clone()} onlostpointercapture={up}
            onpointerenter={hover} onpointerleave={leave} onkeydown={key}>
            <div class="tree-drawing"><canvas ref={canvas} class="tree-canvas" width="440" height="600" role="img" aria-label={props.design.description()}></canvas><winter-keepsakes></winter-keepsakes></div>
            if !error.is_empty() { <p class="tree-render-error" role="alert">{&*error}</p> }
            if !props.studio {
                <div class="tree-gifts" role="group" aria-label="Sáu món quà Giáng sinh">
                <svg class="tree-gift-leaders" aria-hidden="true" preserveAspectRatio="none">{for (0..6).map(|_| html!{<line/>})}</svg>
                {for props.content.wishes.iter().enumerate().map(|(index,w)| {
                    let onopen=props.onopen.clone(); let click=Callback::from(move|_:MouseEvent|onopen.emit(index)); let opened=props.opened.contains(&index);
                    html!{<>
                        <span id={format!("tree-gift-art-{index}")} class={classes!("gift-pivot",(props.opening==Some(index)).then_some("untying"),opened.then_some("unwrapped"))} style={format!("--gift-color:{};--gift-lid:{};--swing-delay:{}ms",WISHES[index].color,WISHES[index].lid,index*170)} aria-hidden="true"><svg class="tree-gift-art" viewBox="0 0 48 60" focusable="false">
                            <path class="gift-string" d="M24 0v12"/><path class="gift-loop" d="M21 13c0-4 6-4 6 0s-6 4-6 0Z"/>
                            <path class="gift-side" d="m31 20 10 4v25l-10-3Z"/><path class="gift-front" d="m7 23 24-3v26L7 50Z"/>
                            <path class="gift-top" d="m7 23 8-7 19 1 7 7-10-4Z"/><path class="gift-side-top" d="m31 20 10 4-7 5-10-4Z"/>
                            <path class="gift-ribbon-front" d="m17 22 4-1v27l-4 1Z"/><path class="gift-ribbon-side" d="m31 20 4 1v26l-4-1Z"/>
                            <path class="gift-ribbon-top" d="m18 17 4-2 12 2-4 3Z"/>
                            <path class="gift-bow" d="M23 17c-9-9-14 0-2 3m4-3c9-9 14 0 2 3m-3-2 1 4"/>
                            <path class="gift-glint" d="m10 28 4-1v3m22 5 3 1v3"/>
                        </svg>
                        if props.opening==Some(index) {<span class="gift-shower">{for (0..12).map(|n|html!{<i style={format!("--angle:{}deg;--distance:{}px;--n:{n}",n*30,28+n%4*9)}>{["❀","❄","♥","❧","✦","✧"][index]}</i>})}</span>}
                        </span>
                        <button id={format!("tree-gift-{index}")} type="button" class={classes!("tree-gift",if opened{"is-opened"}else{""},if props.opening==Some(index){"is-opening"}else{""})} style="--swing-delay:0ms" aria-label={format!("{} quà {}: {}",if opened{"Đọc lại"}else{"Mở"},index+1,w.title)} aria-haspopup="dialog" onclick={click}>
                            <span class="gift-badge" aria-hidden="true">{if opened{"★".into()}else{(index+1).to_string()}}</span>
                        </button>
                    </>}
                })}
                </div>
            }
        </div>
        <div class={classes!("tree-controls", props.studio.then_some("decor-view-controls"))}>
            <p id={help_id}>{if props.studio {"Kéo để xoay & nghiêng cây"} else {"Kéo ngang để xoay · chạm quà để mở"}}
                <span class="sr-only">{". Phím mũi tên xoay và nghiêng, Home đặt lại, Space dừng hoặc tiếp tục. Giảm chuyển động dừng tự xoay và nhấp nháy."}</span></p>
            <button class="pill-button tree-rotation-toggle" type="button" aria-label={if *paused {"Tiếp tục xoay cây"} else {"Dừng xoay cây"}} aria-pressed={paused.to_string()} onclick={toggle}>{if *paused{"▷ Xoay tiếp"}else{"Ⅱ Dừng xoay"}}</button>
            if props.studio { <button class="decor-reset-view" type="button" onclick={reset_view} aria-label="Đưa cây về góc nhìn ban đầu" title="Góc nhìn ban đầu">{"↺"}</button> }
        </div>
        if props.studio && props.stage == 5 {
            <button id="decor-save-image" class="decor-save-image" type="button" title="Lưu ảnh cây" aria-label={if *saving {"Đang lưu ảnh cây"} else {"Lưu ảnh cây"}} onclick={save} disabled={*saving || !error.is_empty() || props.design.name.trim().is_empty()}>{if *saving {"Đang lưu…"} else {"↓ Lưu ảnh cây"}}</button>
            <span class="decor-save-status" role="status">{&*save_status}</span>
        }
        if props.studio {<span class="decor-rotation-hint" aria-hidden="true">{"Kéo nhẹ để xoay cây · 360°"}</span>}
        </>
    }
}
