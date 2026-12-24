use crate::app::state::AppState;
use crate::intro::Intro;
use yew::prelude::*;

pub fn render(
    state: &AppState,
    onopen: Callback<()>,
    onmusicstart: Callback<()>,
    ondecorate: Callback<()>,
) -> Html {
    html! {
        <Intro
            onopen={onopen}
            onmusicstart={onmusicstart}
            leaving={*state.scene.leaving}
            content={(*state.content).clone()}
            ondecorate={ondecorate}
            decorating={*state.studio.open}
        />
    }
}
