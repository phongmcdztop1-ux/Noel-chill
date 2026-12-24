use crate::app::state::AppState;
use crate::room::Room;
use yew::prelude::*;

pub fn render(
    state: &AppState,
    back: Callback<()>,
    go_outdoor: Callback<()>,
    onburst: Callback<(f64, f64, u8)>,
    decorate_room: Callback<()>,
    toast: &Callback<String>,
    tools: Html,
) -> Html {
    html! {
        <Room
            audio_ref={state.audio.audio_ref.clone()}
            playing={state.audio.playing.clone()}
            audio_blocked={state.audio.blocked.clone()}
            onback={back}
            onoutside={go_outdoor}
            toast={toast.clone()}
            entering={*state.scene.entering}
            leaving={*state.scene.leaving}
            onburst={onburst}
            content={(*state.content).clone()}
            opened={state.opened.clone()}
            design={(*state.studio.design).clone()}
            ondecorate={decorate_room}
        >
            { tools }
        </Room>
    }
}
