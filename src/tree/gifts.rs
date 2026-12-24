use super::MagicTreeProps;
use crate::model::WISHES;
use yew::prelude::*;

pub(super) fn gifts_section(props: &MagicTreeProps) -> Html {
    if props.studio {
        return html! { <></> };
    }
    html! {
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
}
