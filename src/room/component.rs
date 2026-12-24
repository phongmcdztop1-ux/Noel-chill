use super::{
    context::{RoomArtMotion, RoomCallbacks, RoomCells, RoomCompletion, RoomRefs, RoomUi},
    effects, finale_callbacks, finale_dialog, footer, gift, navigation, player, room_art,
    save_card::SaveCard,
    scene, wish_close, wish_dialog, wish_effect,
};
use crate::room::RoomProps;
use crate::{art, util};
use gloo_timers::callback::Timeout;
use yew::prelude::*;

#[function_component]
pub fn Room(props: &RoomProps) -> Html {
    let opened = props.opened.clone();
    let selected = use_state_eq(|| None::<usize>);
    let opening = use_state_eq(|| None::<usize>);
    let finale = use_state_eq(|| false);
    let busy = use_mut_ref(|| false);
    let keep_audio = use_mut_ref(|| false);
    let pending_finale = use_mut_ref(|| false);
    let last_gift = use_mut_ref(|| None::<String>);
    let timer = use_mut_ref(|| None::<Timeout>);
    let wish_ref = use_node_ref();
    let finale_ref = use_node_ref();
    let saving = use_state_eq(|| false);
    let portrait_fallback = use_state_eq(|| false);
    let companion_tip = use_state_eq(|| 0_usize);
    let alive = use_mut_ref(|| true);
    // The #still SVG target disables only the background illustration loops.
    let lite = use_memo((), |_| {
        util::window()
            .and_then(|w| w.document())
            .and_then(|d| d.document_element())
            .is_some_and(|root| root.has_attribute("data-lite"))
    });
    let ui = RoomUi {
        opened,
        selected,
        opening,
        finale,
        saving,
        portrait_fallback,
        companion_tip,
    };
    let cells = RoomCells {
        busy,
        keep_audio,
        pending_finale,
        last_gift,
        timer,
        alive,
    };
    let refs = RoomRefs {
        wish: wish_ref,
        finale: finale_ref,
    };
    let talk = {
        let ui = ui.clone();
        Callback::from(move |_: MouseEvent| ui.companion_tip.set((*ui.companion_tip + 1) % 4))
    };
    let portrait_error = {
        let ui = ui.clone();
        Callback::from(move |_: Event| ui.portrait_fallback.set(true))
    };
    effects::use_mount_effect(&props.toast, &cells);
    wish_effect::use_wish_effect(&ui, &refs, &cells, &props.toast);
    effects::use_finale_effect(&ui, &refs, &props.toast);
    let open_gift = gift::open_gift(&ui, &cells, &props.onburst);
    let reset = gift::reset(&ui, &cells, &props.toast);
    let on_wish_close = wish_close::on_wish_close(&ui, &cells, &props.onburst);
    let close_wish = wish_close::close_wish(&refs);
    let backdrop = wish_close::backdrop(&refs);
    let replay = finale_callbacks::replay(&ui, &cells);
    let close_finale = finale_callbacks::close_finale(&refs);
    let on_finale_close = finale_callbacks::on_finale_close(&ui, &cells);
    let back = navigation::back(&cells, &props.audio_ref, &props.onback);
    let outside = navigation::outside(&cells, &props.onoutside);
    let save_card = SaveCard::new(&ui, &props.content, &props.toast, &cells);
    let callbacks = RoomCallbacks {
        open_gift,
        close_wish,
        on_wish_close,
        backdrop,
        replay,
        close_finale,
        on_finale_close,
        reset,
        back,
        outside,
        talk,
        portrait_error,
    };
    let completed = if ui.opened.len() == 6 {
        RoomCompletion::Complete
    } else {
        RoomCompletion::InProgress
    };
    let motion = if *lite {
        RoomArtMotion::Still
    } else {
        RoomArtMotion::Animated
    };
    html! {
        <section id="room" data-theme={props.design.theme.to_string()} class={classes!("scene","scene-room",if props.entering{"is-entering"}else{""},if props.leaving{"is-leaving"}else{""})} aria-labelledby="room-title">
            {art::svg_defs()}
            {art::sparkle_field(40, 7)}
            <div class="room-wall" aria-hidden="true"></div>
            <div id="room-decor-live" class="room-decor-live" aria-hidden="true"></div>
            {scene::header(props, &callbacks)}
            {scene::heading(props)}
            <div class="room-content">
            <div class="room-composition">
                {player::player_view(props, &cells)}
                {room_art::room_art(props, &ui, &callbacks, motion, completed)}
            </div>
            {scene::tiny_message(props, &ui, completed)}
            {footer::footer(props, &ui, &callbacks, completed)}
            <room-decorator id="room-decorator"></room-decorator>
            </div>
            {wish_dialog::wish_dialog(props, &ui, &refs, &callbacks, &save_card)}
            {finale_dialog::finale_dialog(props, &ui, &refs, &callbacks, &save_card)}
        </section>
    }
}
