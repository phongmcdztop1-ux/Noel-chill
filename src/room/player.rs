use super::context::RoomCells;
use super::props::RoomProps;
use crate::player::Player;
use yew::prelude::*;

pub(super) fn player_view(props: &RoomProps, cells: &RoomCells) -> Html {
    html! {
        <Player audio_ref={props.audio_ref.clone()} playing={props.playing.clone()} blocked={props.audio_blocked.clone()} content={props.content.clone()} toast={props.toast.clone()} keep_audio={cells.keep_audio.clone()}/>
    }
}
