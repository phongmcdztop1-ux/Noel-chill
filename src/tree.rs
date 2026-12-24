mod effects;
mod gifts;
mod handles;
mod keyboard;
mod pointer;
mod save;
mod scene;
mod state;
mod view_events;

use crate::{config::Content, tree_design::TreeDesign, tree_render::TreeRenderer, util};
use handles::TreeHandles;
use state::View;
use std::{collections::HashSet, rc::Rc};
use yew::prelude::*;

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
    let handles = TreeHandles {
        view,
        viewport,
        canvas,
        renderer,
        paused,
        error,
        saving,
        save_status,
    };
    effects::use_tree_effects(effects::TreeEffects {
        handles: handles.clone(),
        opened: props.opened.clone(),
        opening: props.opening,
        content: props.content.clone(),
        design: props.design.clone(),
        studio: props.studio,
        stage: props.stage,
    });
    let scope = if props.studio {
        pointer::PointerScope::Studio
    } else {
        pointer::PointerScope::Room
    };
    let pointer::PointerHandlers {
        down,
        movement,
        up: [pointer_up, pointer_cancel, pointer_lost],
    } = pointer::handlers(&handles, scope);
    let key = keyboard::key(&handles);
    let hover = view_events::hover(&handles);
    let leave = view_events::leave(&handles);
    let toggle = view_events::toggle(&handles);
    let reset_view = view_events::reset_view(&handles);
    let save = save::save(&handles);
    let TreeHandles {
        viewport,
        canvas,
        error,
        paused,
        saving,
        save_status,
        ..
    } = handles;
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
            onpointerdown={down} onpointermove={movement} onpointerup={pointer_up} onpointercancel={pointer_cancel} onlostpointercapture={pointer_lost}
            onpointerenter={hover} onpointerleave={leave} onkeydown={key}>
            <div class="tree-drawing"><canvas ref={canvas} class="tree-canvas" width="440" height="600" role="img" aria-label={props.design.description()}></canvas><winter-keepsakes></winter-keepsakes></div>
            if !error.is_empty() { <p class="tree-render-error" role="alert">{&*error}</p> }
            {gifts::gifts_section(props)}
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
