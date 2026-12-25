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
                <span id={format!("tree-gift-art-{index}")} class={classes!("gift-pivot",(props.opening==Some(index)).then_some("untying"),opened.then_some("unwrapped"))} style={format!("--gift-color:{};--gift-lid-color:{};--swing-delay:{}ms",WISHES[index].color,WISHES[index].lid,index*170)} aria-hidden="true">
                    <span class="gift-shadow"></span>
                    <span class="gift-body">
                        <svg class="gift-hang" viewBox="0 0 48 60" focusable="false"><path class="gift-string" d="M24 0v13"/><path class="gift-loop" d="M21 15c0-4.5 6-4.5 6 0s-6 4.5-6 0Z"/></svg>
                        <span class="gift-rig"><span class="gift-cube">
                            <i class="gift-face gift-face-front"></i><i class="gift-face gift-face-back"></i>
                            <i class="gift-face gift-face-right"></i><i class="gift-face gift-face-left"></i>
                            <i class="gift-face gift-face-bottom"></i><i class="gift-inside"></i>
                            <span class="gift-lid">
                                <i class="gift-lid-face gift-lid-top"><svg class="gift-bow" viewBox="0 0 36 20" focusable="false"><path d="M18 10c-5-9-15-8-14 1 1 6 9 4 14-1Zm0 0c5-9 15-8 14 1-1 6-9 4-14-1Z"/><path d="M18 10c-3 3-6 6-5 9m5-9c3 3 6 6 5 9"/><circle cx="18" cy="10" r="2.6"/></svg></i>
                                <i class="gift-lid-face gift-lid-front"></i><i class="gift-lid-face gift-lid-back"></i>
                                <i class="gift-lid-face gift-lid-right"></i><i class="gift-lid-face gift-lid-left"></i>
                            </span>
                        </span></span>
                    </span>
                if props.opening==Some(index) {<span class="gift-shower">{for (0..12).map(|n|html!{<i style={format!("--angle:{}deg;--distance:{}px;--n:{n}",n*30,28+n%4*9)}>{["❀","❄","♥","❧","✦","✧"][index]}</i>})}</span>}
                </span>
                <button id={format!("tree-gift-{index}")} type="button" class={classes!("tree-gift",if opened{"is-opened"}else{""},if props.opening==Some(index){"is-opening"}else{""})} style="--swing-delay:0ms" aria-label={format!("{} quà {}: {}",if opened{"Đọc lại"}else{"Mở"},index+1,w.title)} aria-haspopup="dialog" onclick={click}>
                    if opened {<span class="gift-badge" aria-hidden="true">{"★"}</span>}
                </button>
            </>}
        })}
        </div>
    }
}
