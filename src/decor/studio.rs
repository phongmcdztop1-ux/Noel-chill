use super::{
    data::load_favorites, footer::footer_pane, preview::preview_pane, state::StudioState,
    workspace::workspace_pane,
};
use crate::{config::Content, tree_design::TreeDesign, util};
use gloo_timers::callback::Timeout;
use std::{collections::HashSet, rc::Rc};
use web_sys::HtmlDialogElement;
use yew::prelude::*;

#[derive(Properties, PartialEq)]
pub struct TreeStudioProps {
    pub design: Rc<TreeDesign>,
    pub content: Rc<Content>,
    pub onapply: Callback<TreeDesign>,
    pub onclose: Callback<()>,
    #[prop_or(false)]
    pub editing: bool,
}

#[function_component]
pub fn TreeStudio(props: &TreeStudioProps) -> Html {
    let draft = use_state_eq(|| (*props.design).clone());
    let history = use_state_eq(Vec::<TreeDesign>::new);
    let species_filter = use_state_eq(|| "all");
    let favorites = use_state_eq(load_favorites);
    let search = use_state_eq(String::new);
    let step = use_state_eq(|| 0_usize);
    let furthest = use_state_eq(|| if props.editing { 5_usize } else { 0 });
    let finishing = use_state_eq(|| false);
    let dialog = use_node_ref();
    let timer = use_mut_ref(|| None::<Timeout>);
    let modal_error = use_state_eq(|| false);
    let studio = StudioState {
        draft,
        history,
        favorites,
        search,
        species_filter,
        step,
        furthest,
        finishing,
        modal_error,
        timer,
    };
    {
        let dialog = dialog.clone();
        let studio = studio.clone();
        use_effect_with((), move |_| {
            if let Some(d) = dialog.cast::<HtmlDialogElement>() {
                if d.show_modal().is_err() {
                    studio.modal_error.set(true);
                }
            }
            util::focus_id("decor-step-title");
            move || {
                studio.timer.borrow_mut().take();
            }
        });
    }
    {
        use_effect_with(*studio.step, move |_| {
            util::focus_id("decor-step-title");
            if let Some(el) = util::window()
                .and_then(|w| w.document())
                .and_then(|d| d.get_element_by_id("decor-options"))
            {
                el.set_scroll_top(0);
            }
        });
    }
    let close = {
        let onclose = props.onclose.clone();
        Callback::from(move |_: MouseEvent| onclose.emit(()))
    };
    let cancel = {
        let onclose = props.onclose.clone();
        Callback::from(move |e: Event| {
            e.prevent_default();
            onclose.emit(());
        })
    };
    let empty = use_memo((), |_| Rc::new(HashSet::new()));
    html! {
        <dialog ref={dialog} id="decor-dialog" data-theme={studio.draft.theme.to_string()} class={classes!("decor-dialog",(*studio.finishing).then_some("is-celebrating"))} aria-labelledby="decor-title" aria-describedby="decor-introduction" oncancel={cancel} open={*studio.modal_error}>
            <div class="decor-shell" data-step={studio.step.to_string()}>
                <header class="decor-header">
                    <span class="decor-wordmark" aria-hidden="true">{"noël"}<span>{" ✦"}</span></span>
                    <div class="decor-header-copy"><p>{"XƯỞNG GIÁNG SINH CỦA TINY"}</p><h1 id="decor-title">{"Decor my tree"}<span>{" / một chút phép màu của riêng bạn"}</span></h1></div>
                    <winter-tools mode="studio"></winter-tools>
                    <button id="decor-close" class="decor-close" type="button" onclick={close} aria-label="Đóng xưởng trang trí, giữ cây đã lưu" title="Đóng xưởng">{"×"}</button>
                </header>
                <div class="decor-main">
                    {preview_pane(props, &studio, (*empty).clone())}
                    {workspace_pane(&studio)}
                </div>
                {footer_pane(&studio, &props.onapply)}
            </div>
        </dialog>
    }
}
