use yew::prelude::*;

pub(super) fn act_backdrop() -> Html {
    html! {
        <div class="act-backdrop" aria-hidden="true">
            <div class="act-layer act-night">
                <span class="act-window"></span>
                <span class="act-snowdrift"></span>
                <span class="act-night-star act-night-star-a"></span>
                <span class="act-night-star act-night-star-b"></span>
                <span class="act-night-star act-night-star-c"></span>
            </div>
            <div class="act-layer act-cozy">
                <span class="act-warmwash"></span>
                <span class="act-lamp"></span>
                <span class="act-hearth"></span>
            </div>
            <div class="act-layer act-letter">
                <span class="act-envelope"><i class="act-wax"></i></span>
                <span class="act-letter-rule"></span>
            </div>
            <div class="act-layer act-forest">
                <span class="act-grove"></span>
                <span class="act-gate-arch"></span>
                <span class="act-fireflies">
                    <i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i>
                </span>
            </div>
            <div class="act-layer act-workshop">
                <span class="act-honey"></span>
                <span class="act-shelf act-shelf-one"></span>
                <span class="act-shelf act-shelf-two"></span>
                <span class="act-sparkdust"></span>
            </div>
            <div class="act-layer act-gift">
                <span class="act-rays"></span>
                <span class="act-spotlight"></span>
                <span class="act-floor"></span>
            </div>
        </div>
    }
}

pub(super) fn story_atmosphere() -> Html {
    html! {
        <div class="story-atmosphere" aria-hidden="true">
            <span class="story-orbit story-orbit-one"></span>
            <span class="story-orbit story-orbit-two"></span>
            <span class="story-star story-star-one">{"✦"}</span>
            <span class="story-star story-star-two">{"✧"}</span>
            <span class="story-star story-star-three">{"✧"}</span>
            <span class="story-petal story-petal-one">{"✿"}</span>
            <span class="story-petal story-petal-two">{"✿"}</span>
        </div>
    }
}

pub(super) fn snowflake_row(border_index: usize) -> Html {
    html! {
        {
            for (0..14).map(|i| {
                let bottom = match i % 3 { 0 => -17, 1 => -36, _ => -5 };
                let size = 70 + ((i * 17 + border_index * 11) % 56);
                let opacity = 0.24 + (i % 5) as f64 * 0.13;
                let rotation = i * 23;
                let left = (i as f64) * 8.0 - 3.0;
                html! {
                    <svg viewBox="0 0 100 100" style={format!("left:{}%;bottom:{}px;--flake-size:{}px;--flake-opacity:{};--flake-rotation:{}deg", left, bottom, size, opacity, rotation)}>
                        <use href="#snowflake"/>
                    </svg>
                }
            })
        }
    }
}
