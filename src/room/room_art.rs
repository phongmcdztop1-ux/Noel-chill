use super::context::{RoomArtMotion, RoomCallbacks, RoomCompletion, RoomUi};
use super::props::RoomProps;
use crate::{art, tree::MagicTree};
use yew::prelude::*;

pub(super) fn room_art(
    props: &RoomProps,
    ui: &RoomUi,
    callbacks: &RoomCallbacks,
    motion: RoomArtMotion,
    completion: RoomCompletion,
) -> Html {
    let lite = motion == RoomArtMotion::Still;
    let completed = completion == RoomCompletion::Complete;
    html! {
        <div class="room-art">
            <div class="room-scenery">
                <div id="room-decor-live" class="room-decor-live" aria-hidden="true"></div>
                <div class="room-nook">
                    <div class="room-garland" aria-hidden="true"></div>
                    <button id="open-outdoor" class="room-door" type="button" onclick={callbacks.outside.clone()} aria-label="Mở cửa ra ngoài ngắm bầu trời tuyết và chơi trong sân">
                        <img src="./assets/room-door.svg" alt="" width="180" height="340" draggable="false" />
                        <span class="room-door-label"><span aria-hidden="true">{"❄"}</span>{"Ra ngoài tuyết"}</span>
                    </button>
                    <div class="window-scene" aria-hidden="true"><img src={if lite {"./assets/santa-window.svg#still"} else {"./assets/santa-window.svg"}} alt=""/></div>
                    <div class="reading-corner" aria-hidden="true"></div>
                    <div class="room-shelf" aria-hidden="true"></div>
                    <div class="fireplace-scene" aria-hidden="true"><img src={if lite {"./assets/fireplace.svg#still"} else {"./assets/fireplace.svg"}} alt=""/></div>
                    <button type="button" class="room-companion" aria-label="Trò chuyện với Tiny" onclick={callbacks.talk.clone()} aria-describedby="tiny-room-message">{art::tiny_actor(if completed{"excited"}else{["happy","wink","curious","cheerful"][*ui.companion_tip]})}<span aria-hidden="true">{"Chạm Tiny ♡"}</span></button>
                    <div class="record-dock" aria-hidden="true">
                        <div class="record-stage">
                            <div class={classes!("vinyl-record",if *props.playing{"is-playing"}else{"is-paused"})}><span>{"NOËL"}<i></i></span></div>
                        </div>
                        <div class="record-portrait-frame"><img class="record-portrait" src={if *ui.portrait_fallback {"./assets/character-original.png"} else {"./assets/character.png"}} alt="" width="290" height="283" onerror={callbacks.portrait_error.clone()}/></div>
                    </div>
                </div>
                <div class="tree-scene">
                    <div class="tree-rug" aria-hidden="true"></div>
                    <MagicTree content={props.content.clone()} design={props.design.clone()} opened={(*ui.opened).clone()} opening={*ui.opening} onopen={callbacks.open_gift.reform(|i| (i,false))}/>
                </div>
            </div>
        </div>
    }
}
