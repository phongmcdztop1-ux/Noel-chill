use crate::app::state::AppState;
use crate::outdoor::Outdoor;
use yew::prelude::*;

pub fn render(state: &AppState, onback: Callback<()>) -> Html {
    html! {
        <Outdoor
            onback={onback}
            entering={*state.scene.entering}
            leaving={*state.scene.leaving}
            content={(*state.content).clone()}
        />
    }
}
