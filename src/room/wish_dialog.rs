use super::context::{RoomCallbacks, RoomRefs, RoomUi};
use super::props::RoomProps;
use super::save_card::{CardSelection, SaveCard};
use crate::{export::ExportMode, util};
use yew::prelude::*;

pub(super) fn wish_dialog(
    props: &RoomProps,
    ui: &RoomUi,
    refs: &RoomRefs,
    callbacks: &RoomCallbacks,
    save_card: &SaveCard,
) -> Html {
    let selected = *ui.selected;
    let saving = *ui.saving;
    let wish = selected.and_then(|i| props.content.wishes.get(i));
    html! {
        <dialog ref={refs.wish.clone()} id="wish-dialog" class={classes!("wish-dialog",format!("is-wish-{}",selected.unwrap_or(0)))} aria-labelledby="wish-title" aria-describedby="wish-message" onclose={callbacks.on_wish_close.clone()} onclick={callbacks.backdrop.clone()}>
            <button id="close-wish" class="dialog-close" aria-label="Đóng lời chúc" onclick={callbacks.close_wish.clone()}>{"×"}</button>
            <p class="eyebrow">{format!("MỘT MÓN QUÀ NHỎ DÀNH CHO {}",props.content.recipient)}</p><div class="wax-seal" aria-hidden="true">{["✧","☀","♡","✦","❦","✿"][selected.unwrap_or(0)]}</div>
            <h2 id="wish-title">{wish.map(|w|util::animated_text_parts(&[(&w.title,"")])).unwrap_or_default()}</h2><p id="wish-message" class="wish-message">{wish.map(|w|util::animated_text_parts(&[(&w.message,"")])).unwrap_or_default()}</p>
            <div class="wish-divider" aria-hidden="true">{"— ✦ —"}</div><p class="wish-from">{format!("Gửi {}, với thật nhiều yêu thương",props.content.recipient)}</p><p class="wish-signature">{props.content.signature.as_str()}</p>
            <p class="wish-number">{selected.map(|i|format!("MÓN QUÀ {:02} / 06 · MERRY CHRISTMAS",i+1)).unwrap_or_default()}</p>
            <div class="card-actions"><button id="save-wish" class="primary-button" disabled={saving} onclick={save_card.callback(ExportMode::Save,CardSelection::Selected)}>{if saving{"Đang tạo ảnh…"}else{"Lưu ảnh thiệp"}}</button><button id="share-wish" class="pill-button" disabled={saving} onclick={save_card.callback(ExportMode::Share,CardSelection::Selected)}>{"Chia sẻ thiệp"}</button><button class="text-button" onclick={callbacks.close_wish.clone()}>{"Đóng nhẹ món quà này"}</button></div>
        </dialog>
    }
}
