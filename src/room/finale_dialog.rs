use super::context::{RoomCallbacks, RoomRefs, RoomUi};
use super::props::RoomProps;
use super::save_card::{CardSelection, SaveCard};
use crate::{art, export::ExportMode};
use web_sys::HtmlDialogElement;
use yew::prelude::*;

pub(super) fn finale_dialog(
    props: &RoomProps,
    ui: &RoomUi,
    refs: &RoomRefs,
    callbacks: &RoomCallbacks,
    save_card: &SaveCard,
) -> Html {
    let saving = *ui.saving;
    html! {
        <dialog ref={refs.finale.clone()} id="finale-dialog" class="wish-dialog finale-dialog" aria-labelledby="finale-title" onclose={callbacks.on_finale_close.clone()}>
            <button id="close-finale" class="dialog-close" aria-label="Đóng đoạn kết" onclick={callbacks.close_finale.clone()}>{"×"}</button><div class="finale-mascot" aria-hidden="true">{art::tiny_actor("excited")}</div>
            <p class="eyebrow">{"CHIẾC CÂY ĐÃ SÁNG ĐẦY YÊU THƯƠNG"}</p><h2 id="finale-title">{"Sáu món quà, gửi riêng cậu."}</h2>
            <p class="finale-message">{"Mong cậu giữ lại một điều thật nhỏ trong mỗi chiếc hộp: rằng cậu xứng đáng được yêu thương, được nghỉ ngơi và được chờ những ngày rực rỡ phía trước. Cảm ơn cậu đã mở hết điều kỳ diệu cùng Tiny."}</p>
            <p class="album-label">{"ALBUM CUỐI ĐÊM · CHẠM MỘT NGÔI SAO ĐỂ ĐỌC LẠI"}</p>
            <ol class="finale-keepsakes">{for props.content.wishes.iter().enumerate().map(|(i,w)|{
                let dialog=refs.finale.clone();
                let open_gift=callbacks.open_gift.clone();
                html!{<li><button type="button" class="album-wish" onclick={Callback::from(move |_:MouseEvent|{if let Some(d)=dialog.cast::<HtmlDialogElement>(){d.close();}open_gift.emit((i,false));})}><span aria-hidden="true">{"✦"}</span><small>{format!("{:02}",i+1)}</small>{w.title.as_str()}</button></li>}
            })}</ol>
            <div class="card-actions"><button id="save-summary" class="primary-button" disabled={saving} onclick={save_card.callback(ExportMode::Save,CardSelection::All)}>{"Lưu sáu lời chúc"}</button><button class="pill-button" onclick={callbacks.close_finale.clone()}>{"Ở lại căn phòng"}</button><button id="finale-reset" class="text-button" onclick={callbacks.reset.clone()}>{"↺ Cùng Tiny gói lại"}</button></div>
            <p class="finale-note">{format!("một chút dịu dàng, mang theo đến mai sau · {}",props.content.signature)}</p>
        </dialog>
    }
}
