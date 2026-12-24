use super::context::{RoomCallbacks, RoomCompletion, RoomUi};
use super::props::RoomProps;
use yew::prelude::*;

pub(super) fn header(props: &RoomProps, callbacks: &RoomCallbacks) -> Html {
    html! {
        <header class="site-header"><button class="wordmark" onclick={callbacks.back.clone()} aria-label="Noël — về mở đầu">{"noël"}<span>{"."}</span></button><div class="header-actions"><winter-tools mode="room"></winter-tools><button id="decor-room-open" class="pill-button decor-room-open" type="button" aria-haspopup="dialog" aria-controls="room-decor-dialog"><span aria-hidden="true">{"❖"}</span>{"Decor phòng"}</button><button id="decor-open" class="pill-button decor-open" type="button" aria-haspopup="dialog" onclick={props.ondecorate.reform(|_:MouseEvent|())}><span aria-hidden="true">{"✧"}</span>{"Decor my tree"}</button>{for props.children.iter()}</div></header>
    }
}

pub(super) fn heading(props: &RoomProps) -> Html {
    html! {
        <div class="room-heading"><p class="eyebrow">{"MỘT CĂN PHÒNG, SÁU ĐIỀU DỊU DÀNG"}</p><h1 id="room-title" tabindex="-1">{format!("Giáng sinh, có {} là đủ",props.content.recipient)}</h1><p>{"Bật một giai điệu quen, mở một điều ấm áp — hoặc bước qua cánh cửa ra ngắm cực quang."}</p></div>
    }
}

pub(super) fn tiny_message(props: &RoomProps, ui: &RoomUi, completed: RoomCompletion) -> Html {
    let completed = completed == RoomCompletion::Complete;
    html! {
        <p id="tiny-room-message" class="sr-only" role="status">{if completed {"Sáu ngôi sao đã sáng. Cậu có thể đọc lại từng lời chúc trong album cuối đêm.".to_string()}else{match *ui.companion_tip {1=>format!("Cây ‘{}’ là của cậu. Nút trang trí luôn ở phía trên nhé.", props.design.name),2=>"Muốn giữ lời chúc? Mở một món quà rồi chọn Lưu ảnh thiệp nhé.".into(),3=>"Cứ ở lại nghe hết một bài nhạc. Những món quà vẫn ở đây chờ cậu.".into(),_=>format!("Chào {}! Tớ đã giấu sáu điều dịu dàng trên cây. Chạm một số để mở nhé.",props.content.recipient)}}}</p>
    }
}
