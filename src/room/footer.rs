use super::context::{RoomCallbacks, RoomCompletion, RoomUi};
use super::props::RoomProps;
use yew::prelude::*;

pub(super) fn footer(
    props: &RoomProps,
    ui: &RoomUi,
    callbacks: &RoomCallbacks,
    completed: RoomCompletion,
) -> Html {
    let completed = completed == RoomCompletion::Complete;
    html! {
        <footer class="scene-footer room-footer">
            <div class="room-footer-main">
                <button id="back-button" class="text-button" onclick={callbacks.back.clone()}>{"← Mở lại món quà"}</button>
                <div class="room-quest">
                    <ol class="journey-stars" aria-label="Tiến trình mở sáu món quà">
                        {for props.content.wishes.iter().enumerate().map(|(i,w)|html!{
                            <li><button type="button" id={format!("wish-star-{i}")} class={classes!(ui.opened.contains(&i).then_some("is-lit"))} onclick={callbacks.open_gift.reform(move |_:MouseEvent|(i,true))} aria-label={format!("{}: {}{}",i+1,w.title,if ui.opened.contains(&i){", đã mở"}else{""})}><span aria-hidden="true">{if ui.opened.contains(&i){"★"}else{"☆"}}</span><small>{i+1}</small></button></li>
                        })}
                    </ol>
                    <p id="gift-counter" class="gift-counter" role="status">{format!("{} / 6 món quà đã mở",ui.opened.len())}</p>
                </div>
            </div>
            <span class="room-footer-dedication">{format!("Gửi {}, với tất cả dịu dàng · {}",props.content.recipient,props.content.sender)}</span>
            if completed{<div class="room-replay-controls"><button id="replay-finale" class="pill-button" onclick={callbacks.replay.clone()}>{"✧ Xem lại đoạn kết"}</button><button id="reset-gifts" class="pill-button" onclick={callbacks.reset.clone()}>{"↺ Gói lại quà"}</button></div>}
        </footer>
    }
}
