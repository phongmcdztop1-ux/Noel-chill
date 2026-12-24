use yew::events::MouseEvent;
use yew::prelude::*;

use crate::util::reduced_motion;

#[hook]
pub(super) fn use_motion_toggle() -> (UseStateHandle<bool>, Callback<MouseEvent>) {
    let motion_reduced = use_state(reduced_motion);
    let toggle_motion = {
        let motion_reduced = motion_reduced.clone();
        Callback::from(move |_: MouseEvent| {
            let reduce = !*motion_reduced;
            let value = if reduce { "reduce" } else { "full" };
            if let Some(root) = crate::util::window()
                .and_then(|w| w.document())
                .and_then(|d| d.document_element())
            {
                let _ = root.set_attribute("data-motion", value);
            }
            crate::util::store("noel-motion-v1", value);
            motion_reduced.set(reduce);
        })
    };
    (motion_reduced, toggle_motion)
}
