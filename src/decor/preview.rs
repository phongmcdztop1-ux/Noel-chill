use super::{data::STEPS, state::StudioState, studio::TreeStudioProps};
use crate::{art, tree::MagicTree, tree_design::SPECIES};
use std::{collections::HashSet, rc::Rc};
use yew::prelude::*;

pub(super) fn preview_pane(
    props: &TreeStudioProps,
    state: &StudioState,
    opened: Rc<HashSet<usize>>,
) -> Html {
    html! {
        <div class="decor-preview">
            <div class="decor-aurora" aria-hidden="true"></div>
            <div class="decor-orbit decor-orbit-one" aria-hidden="true"></div><div class="decor-orbit decor-orbit-two" aria-hidden="true"></div>
            <div class="decor-preview-label"><span></span>{"CÂY CỦA BẠN"}</div>
            <div class="decor-stage-floor" aria-hidden="true"></div>
            <MagicTree content={props.content.clone()} design={Rc::new(state.draft_copy())} opened={opened} opening={None} onopen={Callback::noop()} studio={true} stage={*state.furthest as u8}/>
            <div class="decor-tree-caption"><span>{if *state.furthest==0 {"MỘT KHỞI ĐẦU NHO NHỎ"} else {"TỪNG CÀNH NHỎ · TỪNG LÁ KIM"}}</span><strong>{if *state.furthest==0 {"Chọn dáng cây, rồi mình chọn màu lá nhé.".to_string()} else {format!("{} · một mùa xanh của riêng cậu",SPECIES[state.draft.species as usize].0)}}</strong></div>
            <div class="decor-tiny"><div class="decor-tiny-actor" aria-hidden="true">{art::tiny_actor(if *state.finishing {"wow"}else{["curious","happy","sparkle","cheerful","proud","excited"][*state.step]})}</div><p aria-live="polite">{if *state.finishing {if props.editing {"Tớ giữ thay đổi rồi. Cùng ngắm cây trong phòng nhé!"} else {"Tớ giữ cây cho cậu rồi. Mình đi mở quà nhé!"}}else if *state.step==1 {SPECIES[state.draft.species as usize].1}else{STEPS[*state.step].3}}</p></div>
            if *state.finishing {<div class="decor-celebration" aria-hidden="true">{for (0..32).map(|i|html!{<i style={format!("--i:{i};--angle:{}deg;--distance:{}px;--delay:{}ms",i*137,90+(i*31)%180,i*17)}>{if i%3==0{"✦"}else{"·"}}</i>})}<span>{"Cây của cậu, đẹp theo cách của cậu."}</span></div>}
        </div>
    }
}
