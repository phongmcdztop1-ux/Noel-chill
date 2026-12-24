use crate::app::state::AppState;
use crate::decor::{TreeStudio, TreeStudioProps};
use crate::tree_design::TreeDesign;
use yew::prelude::*;

pub fn render(state: &AppState, onapply: Callback<TreeDesign>, onclose: Callback<()>) -> Html {
    let props = TreeStudioProps {
        design: (*state.studio.design).clone(),
        content: (*state.content).clone(),
        onapply,
        onclose,
        editing: *state.studio.editing,
    };
    html! {
        <TreeStudio
            design={props.design}
            content={props.content}
            onapply={props.onapply}
            onclose={props.onclose}
            editing={props.editing}
        />
    }
}
