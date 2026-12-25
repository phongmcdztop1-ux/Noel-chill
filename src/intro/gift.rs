use yew::events::{FocusEvent, KeyboardEvent, MouseEvent, PointerEvent};
use yew::prelude::*;

use crate::art::{present_art, tiny_actor};

pub(super) struct GiftBindings {
    pub(super) button_ref: NodeRef,
    pub(super) ring_ref: NodeRef,
    pub(super) label_ref: NodeRef,
    pub(super) on_pointer_down: Callback<PointerEvent>,
    pub(super) stop_pointer: Callback<PointerEvent>,
    pub(super) stop_focus: Callback<FocusEvent>,
    pub(super) on_key_down: Callback<KeyboardEvent>,
    pub(super) on_key_up: Callback<KeyboardEvent>,
}

pub(super) fn gift_content(bindings: GiftBindings) -> Html {
    let GiftBindings {
        button_ref,
        ring_ref,
        label_ref,
        on_pointer_down,
        stop_pointer,
        stop_focus,
        on_key_down,
        on_key_up,
    } = bindings;
    let stop_pointer_cancel = stop_pointer.clone();
    let stop_pointer_lost = stop_pointer.clone();
    html! {
        <>
            <div class="eyebrow intro-eyebrow"><span></span>{" MÙA CỦA NHỮNG ĐIỀU ẤM ÁP "}<span></span></div>
            <h1 id="intro-title" class="intro-title" aria-label="có một món quà dành cho bạn">
                {"Có một món quà"}<br/><span>{"dành cho bạn"}</span>
            </h1>
            <p class="intro-subtitle">{"nhấn giữ một chút để mở món quà nhé"}</p>
            <div class="gift-stage">
                <span class="gift-aura" aria-hidden="true"></span>
                <span class="gift-floorlight" aria-hidden="true"></span>
                <div class="tiny-morph" aria-hidden="true">{ tiny_actor("excited") }</div>
                <div class="gift-halo" aria-hidden="true"></div>
                <svg class="gift-spark gift-spark-one" aria-hidden="true"><use href="#sparkle"/></svg>
                <svg class="gift-spark gift-spark-two" aria-hidden="true"><use href="#sparkle"/></svg>
                <svg class="gift-spark gift-spark-three" aria-hidden="true"><use href="#sparkle"/></svg>
                <svg class="gift-spark gift-spark-four" aria-hidden="true"><use href="#sparkle"/></svg>
                <svg class="gift-spark gift-spark-five" aria-hidden="true"><use href="#sparkle"/></svg>
                <button ref={button_ref} id="open-gift" class="hero-gift" type="button" aria-label="Nhấn giữ để mở món quà" aria-describedby="hold-hint"
                    onpointerdown={on_pointer_down}
                    onpointerup={stop_pointer}
                    onpointercancel={stop_pointer_cancel}
                    onlostpointercapture={stop_pointer_lost}
                    oncontextmenu={Callback::from(|e: MouseEvent| e.prevent_default())}
                    onkeydown={on_key_down}
                    onkeyup={on_key_up}
                    onblur={stop_focus}>
                    <svg class="hold-ring" viewBox="0 0 240 240" aria-hidden="true">
                        <circle class="ring-track" cx="120" cy="120" r="111"/>
                        <circle ref={ring_ref} class="ring-progress" cx="120" cy="120" r="111"/>
                    </svg>
                    { present_art() }
                </button>
                <p class="hold-hint" id="hold-hint" role="status"><span class="hold-dot"></span><span ref={label_ref} id="hold-label">{"GIỮ MỘT CHÚT, ĐIỀU KỲ DIỆU ĐANG ĐẾN"}</span></p>
            </div>
            <p class="intro-note">{"Có những món quà không cần gói bằng giấy."}<br/>{"Chỉ cần một chút yêu thương."}</p>
        </>
    }
}
