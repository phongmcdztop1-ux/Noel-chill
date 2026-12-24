use crate::{
    art, config::Content, export, model, player::Player, tree::MagicTree, tree_design::TreeDesign,
    util,
};
use gloo_timers::callback::Timeout;
use std::{collections::HashSet, rc::Rc};
use web_sys::{HtmlAudioElement, HtmlDialogElement};
use yew::prelude::*;

#[derive(Properties, PartialEq)]
pub struct RoomProps {
    pub audio_ref: NodeRef,
    pub playing: UseStateHandle<bool>,
    pub audio_blocked: UseStateHandle<bool>,
    pub onback: Callback<()>,
    pub onoutside: Callback<()>,
    pub toast: Callback<String>,
    pub entering: bool,
    pub leaving: bool,
    pub onburst: Callback<(f64, f64, u8)>,
    pub content: Rc<Content>,
    pub opened: UseStateHandle<Rc<HashSet<usize>>>,
    pub design: Rc<TreeDesign>,
    pub ondecorate: Callback<()>,
    #[prop_or_default]
    pub children: Children,
}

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
    let talk = {
        let tip = companion_tip.clone();
        Callback::from(move |_: MouseEvent| tip.set((*tip + 1) % 4))
    };
    let alive = use_mut_ref(|| true);
    // The #still SVG target disables only the background illustration loops.
    let lite = use_memo((), |_| {
        util::window()
            .and_then(|w| w.document())
            .and_then(|d| d.document_element())
            .is_some_and(|root| root.has_attribute("data-lite"))
    });
    {
        let timer = timer.clone();
        let alive = alive.clone();
        let toast = props.toast.clone();
        use_effect_with((), move |_| {
            if let Err(e) = util::load_opened() {
                toast.emit(e);
            }
            util::set_theme_color("#142e2b");
            util::focus_id("room-title");
            move || {
                *alive.borrow_mut() = false;
                timer.borrow_mut().take();
            }
        });
    }
    {
        let selected = selected.clone();
        let wish_ref = wish_ref.clone();
        let opened = opened.clone();
        let busy = busy.clone();
        let pending = pending_finale.clone();
        let trigger = last_gift.clone();
        let toast = props.toast.clone();
        use_effect_with(*selected, move |id| {
            if let Some(dialog) = wish_ref.cast::<HtmlDialogElement>() {
                if let Some(index) = *id {
                    if dialog.show_modal().is_ok() {
                        *pending.borrow_mut() = model::newly_complete(&opened, index);
                        let mut next = opened.as_ref().clone();
                        let is_new = next.insert(index);
                        if is_new {
                            if !util::save_opened(&next) {
                                toast.emit("Quà đã mở trong lần xem này; trình duyệt đang chặn lưu tiến trình.".into());
                            }
                            opened.set(Rc::new(next));
                        }
                        util::focus_id("close-wish");
                    } else {
                        selected.set(None);
                        *busy.borrow_mut() = false;
                        if let Some(id) = trigger.borrow().as_deref() {
                            util::focus_id(id);
                        }
                        toast.emit("Thiệp chưa mở được. Bạn thử chạm lại món quà nhé.".into());
                    }
                } else if dialog.open() {
                    dialog.close();
                }
            }
        });
    }
    {
        let finale_ref = finale_ref.clone();
        let finale = finale.clone();
        let toast = props.toast.clone();
        use_effect_with(*finale, move |show| {
            if let Some(d) = finale_ref.cast::<HtmlDialogElement>() {
                if *show {
                    if !d.open() {
                        if d.show_modal().is_err() {
                            finale.set(false);
                            toast.emit("Đoạn kết chưa mở được; hãy dùng nút xem lại.".into());
                        } else {
                            util::focus_id("close-finale");
                        }
                    }
                } else if d.open() {
                    d.close();
                }
            }
        });
    }
    let open_gift = {
        let busy = busy.clone();
        let opening = opening.clone();
        let selected = selected.clone();
        let timer = timer.clone();
        let last_gift = last_gift.clone();
        let burst = props.onburst.clone();
        Callback::from(move |(index, from_star): (usize, bool)| {
            if index >= 6 || *busy.borrow() {
                return;
            }
            *busy.borrow_mut() = true;
            let id = if from_star {
                format!("wish-star-{index}")
            } else {
                format!("tree-gift-{index}")
            };
            *last_gift.borrow_mut() = Some(id.clone());
            opening.set(Some(index));
            if let Some(el) = util::window()
                .and_then(|w| w.document())
                .and_then(|d| d.get_element_by_id(&id))
            {
                let r = el.get_bounding_client_rect();
                if let Some(dialog) = util::window()
                    .and_then(|w| w.document())
                    .and_then(|d| d.get_element_by_id("wish-dialog"))
                {
                    let _ = dialog.set_attribute(
                        "style",
                        &format!(
                            "--gift-x:{}px;--gift-y:{}px",
                            r.x() + r.width() / 2.0,
                            r.y() + r.height() / 2.0
                        ),
                    );
                }
                burst.emit((r.x() + r.width() / 2.0, r.y() + r.height() / 2.0, 0));
            }
            let selected = selected.clone();
            let opening = opening.clone();
            *timer.borrow_mut() = Some(Timeout::new(
                if util::reduced_motion() { 0 } else { 520 },
                move || {
                    opening.set(None);
                    selected.set(Some(index));
                },
            ));
        })
    };
    let close_wish = {
        let r = wish_ref.clone();
        Callback::from(move |_: MouseEvent| {
            if let Some(d) = r.cast::<HtmlDialogElement>() {
                d.close();
            }
        })
    };
    let on_wish_close = {
        let selected = selected.clone();
        let opening = opening.clone();
        let busy = busy.clone();
        let pending = pending_finale.clone();
        let finale = finale.clone();
        let last_gift = last_gift.clone();
        let burst = props.onburst.clone();
        Callback::from(move |_: Event| {
            selected.set(None);
            opening.set(None);
            *busy.borrow_mut() = false;
            if std::mem::take(&mut *pending.borrow_mut()) {
                finale.set(true);
                if let Some(w) = util::window() {
                    let x = w
                        .inner_width()
                        .ok()
                        .and_then(|v| v.as_f64())
                        .unwrap_or(1024.0)
                        / 2.0;
                    let y = w
                        .inner_height()
                        .ok()
                        .and_then(|v| v.as_f64())
                        .unwrap_or(768.0)
                        * 0.4;
                    burst.emit((x, y, 2));
                }
            } else if let Some(id) = last_gift.borrow().as_deref() {
                util::focus_id(id);
            } else {
                util::focus_id("tree-focus");
            }
        })
    };
    let backdrop = {
        let r = wish_ref.clone();
        Callback::from(move |e: MouseEvent| {
            if e.target_dyn_into::<HtmlDialogElement>().is_none() {
                return;
            }
            if let Some(d) = r.cast::<HtmlDialogElement>() {
                let r = d.get_bounding_client_rect();
                if (e.client_x() as f64) < r.left()
                    || (e.client_x() as f64) > r.right()
                    || (e.client_y() as f64) < r.top()
                    || (e.client_y() as f64) > r.bottom()
                {
                    d.close();
                }
            }
        })
    };
    let replay = {
        let finale = finale.clone();
        let last = last_gift.clone();
        Callback::from(move |_: MouseEvent| {
            *last.borrow_mut() = None;
            finale.set(true);
        })
    };
    let close_finale = {
        let r = finale_ref.clone();
        Callback::from(move |_: MouseEvent| {
            if let Some(d) = r.cast::<HtmlDialogElement>() {
                d.close();
            }
        })
    };
    let on_finale_close = {
        let finale = finale.clone();
        let last = last_gift.clone();
        let opened = opened.clone();
        Callback::from(move |_: Event| {
            finale.set(false);
            if let Some(id) = last.borrow().as_deref() {
                util::focus_id(id);
            } else if opened.len() == 6 {
                util::focus_id("replay-finale");
            } else {
                util::focus_id("tree-focus");
            }
        })
    };
    let reset = {
        let opened = opened.clone();
        let selected = selected.clone();
        let opening = opening.clone();
        let finale = finale.clone();
        let pending = pending_finale.clone();
        let busy = busy.clone();
        let timer = timer.clone();
        let last = last_gift.clone();
        let toast = props.toast.clone();
        Callback::from(move |_: MouseEvent| {
            timer.borrow_mut().take();
            *pending.borrow_mut() = false;
            *busy.borrow_mut() = false;
            *last.borrow_mut() = None;
            let empty = HashSet::new();
            let saved = util::save_opened(&empty);
            opened.set(Rc::new(empty));
            selected.set(None);
            opening.set(None);
            finale.set(false);
            toast.emit(
                if saved {
                    "Cây thông đã được gói lại, mình cùng bắt đầu nhé."
                } else {
                    "Đã gói lại trong lần xem này. Trình duyệt chưa lưu được tiến trình mới."
                }
                .into(),
            );
            util::focus_id("tree-focus");
        })
    };
    let back = {
        let onback = props.onback.clone();
        let timer = timer.clone();
        let pending = pending_finale.clone();
        let audio = props.audio_ref.clone();
        let busy = busy.clone();
        Callback::from(move |_: MouseEvent| {
            timer.borrow_mut().take();
            *pending.borrow_mut() = false;
            *busy.borrow_mut() = true;
            if let Some(a) = audio.cast::<HtmlAudioElement>() {
                let _ = a.pause();
            }
            onback.emit(());
        })
    };
    let outside = {
        let timer = timer.clone();
        let pending = pending_finale.clone();
        let onoutside = props.onoutside.clone();
        let keep_audio = keep_audio.clone();
        Callback::from(move |_: MouseEvent| {
            timer.borrow_mut().take();
            *pending.borrow_mut() = false;
            *keep_audio.borrow_mut() = true;
            onoutside.emit(());
        })
    };
    let save_card = {
        let selected = selected.clone();
        let content = props.content.clone();
        let saving = saving.clone();
        let toast = props.toast.clone();
        let alive = alive.clone();
        move |share: bool, all: bool| {
            let selected = selected.clone();
            let content = content.clone();
            let saving = saving.clone();
            let toast = toast.clone();
            let alive = alive.clone();
            Callback::from(move |_: MouseEvent| {
                if *saving {
                    return;
                }
                let indices = if all {
                    (0..6).collect::<Vec<_>>()
                } else {
                    selected.iter().copied().collect()
                };
                if indices.is_empty() {
                    return;
                }
                saving.set(true);
                let encoded = export::card_data(&content, &indices);
                let saving = saving.clone();
                let toast = toast.clone();
                let alive = alive.clone();
                wasm_bindgen_futures::spawn_local(async move {
                    let message = match export::export_cards(&encoded, share).await {
                        Ok(s) => s.as_string().unwrap_or_else(|| "Đã tạo thiệp.".into()),
                        Err(e) => js_sys::Reflect::get(&e, &"message".into())
                            .ok()
                            .and_then(|v| v.as_string())
                            .unwrap_or_else(|| "Chưa lưu được thiệp. Hãy thử lại.".into()),
                    };
                    if *alive.borrow() {
                        saving.set(false);
                        toast.emit(message);
                    }
                });
            })
        }
    };
    let wish = selected.and_then(|i| props.content.wishes.get(i));
    let completed = opened.len() == 6;
    let portrait_error = {
        let portrait_fallback = portrait_fallback.clone();
        Callback::from(move |_: Event| portrait_fallback.set(true))
    };
    html! {
        <section id="room" data-theme={props.design.theme.to_string()} class={classes!("scene","scene-room",if props.entering{"is-entering"}else{""},if props.leaving{"is-leaving"}else{""})} aria-labelledby="room-title">
            {art::svg_defs()}
            {art::sparkle_field(40, 7)}
            <div class="room-wall" aria-hidden="true"></div>
            <div id="room-decor-live" class="room-decor-live" aria-hidden="true"></div>
            <header class="site-header"><button class="wordmark" onclick={back.clone()} aria-label="Noël — về mở đầu">{"noël"}<span>{"."}</span></button><div class="header-actions"><winter-tools mode="room"></winter-tools><button id="decor-room-open" class="pill-button decor-room-open" type="button" aria-haspopup="dialog" aria-controls="room-decor-dialog"><span aria-hidden="true">{"❖"}</span>{"Decor phòng"}</button><button id="decor-open" class="pill-button decor-open" type="button" aria-haspopup="dialog" onclick={props.ondecorate.reform(|_:MouseEvent|())}><span aria-hidden="true">{"✧"}</span>{"Decor my tree"}</button>{for props.children.iter()}</div></header>
            <div class="room-heading"><p class="eyebrow">{"MỘT CĂN PHÒNG, SÁU ĐIỀU DỊU DÀNG"}</p><h1 id="room-title" tabindex="-1">{format!("Giáng sinh, có {} là đủ",props.content.recipient)}</h1><p>{"Bật một giai điệu quen, mở một điều ấm áp — hoặc bước qua cánh cửa ra ngắm cực quang."}</p></div>
            <div class="room-content">
            <div class="room-composition">
                <Player audio_ref={props.audio_ref.clone()} playing={props.playing.clone()} blocked={props.audio_blocked.clone()} content={props.content.clone()} toast={props.toast.clone()} keep_audio={keep_audio.clone()}/>
                <div class="room-art">
                    <div class="room-scenery">
                        <div class="room-nook">
                            <div class="room-garland" aria-hidden="true"></div>
                            <button id="open-outdoor" class="room-door" type="button" onclick={outside} aria-label="Mở cửa ra ngoài ngắm bầu trời tuyết và chơi trong sân">
                                <img src="./assets/room-door.svg" alt="" width="180" height="340" draggable="false" />
                                <span class="room-door-label"><span aria-hidden="true">{"❄"}</span>{"Ra ngoài tuyết"}</span>
                            </button>
                            <div class="window-scene" aria-hidden="true"><img src={if *lite {"./assets/santa-window.svg#still"} else {"./assets/santa-window.svg"}} alt=""/></div>
                            <div class="reading-corner" aria-hidden="true"></div>
                            <div class="room-shelf" aria-hidden="true"></div>
                            <div class="fireplace-scene" aria-hidden="true"><img src={if *lite {"./assets/fireplace.svg#still"} else {"./assets/fireplace.svg"}} alt=""/></div>
                            <button type="button" class="room-companion" aria-label="Trò chuyện với Tiny" onclick={talk} aria-describedby="tiny-room-message">{art::tiny_actor(if completed{"excited"}else{["happy","wink","curious","cheerful"][*companion_tip]})}<span aria-hidden="true">{"Chạm Tiny ♡"}</span></button>
                            <div class="record-dock" aria-hidden="true">
                                <div class="record-stage">
                                    <div class={classes!("vinyl-record",if *props.playing{"is-playing"}else{"is-paused"})}><span>{"NOËL"}<i></i></span></div>
                                </div>
                                <div class="record-portrait-frame"><img class="record-portrait" src={if *portrait_fallback {"./assets/character-original.png"} else {"./assets/character.png"}} alt="" width="290" height="283" onerror={portrait_error}/></div>
                            </div>
                        </div>
                        <div class="tree-scene">
                            <div class="tree-rug" aria-hidden="true"></div>
                            <MagicTree content={props.content.clone()} design={props.design.clone()} opened={(*opened).clone()} opening={*opening} onopen={open_gift.reform(|i| (i,false))}/>
                        </div>
                    </div>
                </div>
            </div>
            <p id="tiny-room-message" class="sr-only" role="status">{if completed {"Sáu ngôi sao đã sáng. Cậu có thể đọc lại từng lời chúc trong album cuối đêm.".to_string()}else{match *companion_tip {1=>format!("Cây ‘{}’ là của cậu. Nút trang trí luôn ở phía trên nhé.", props.design.name),2=>"Muốn giữ lời chúc? Mở một món quà rồi chọn Lưu ảnh thiệp nhé.".into(),3=>"Cứ ở lại nghe hết một bài nhạc. Những món quà vẫn ở đây chờ cậu.".into(),_=>format!("Chào {}! Tớ đã giấu sáu điều dịu dàng trên cây. Chạm một số để mở nhé.",props.content.recipient)}}}</p>
            <footer class="scene-footer room-footer">
                <div class="room-footer-main">
                    <button id="back-button" class="text-button" onclick={back}>{"← Mở lại món quà"}</button>
                    <div class="room-quest">
                        <ol class="journey-stars" aria-label="Tiến trình mở sáu món quà">
                            {for props.content.wishes.iter().enumerate().map(|(i,w)|html!{
                                <li><button type="button" id={format!("wish-star-{i}")} class={classes!(opened.contains(&i).then_some("is-lit"))} onclick={open_gift.reform(move |_:MouseEvent|(i,true))} aria-label={format!("{}: {}{}",i+1,w.title,if opened.contains(&i){", đã mở"}else{""})}><span aria-hidden="true">{if opened.contains(&i){"★"}else{"☆"}}</span><small>{i+1}</small></button></li>
                            })}
                        </ol>
                        <p id="gift-counter" class="gift-counter" role="status">{format!("{} / 6 món quà đã mở",opened.len())}</p>
                    </div>
                </div>
                <span class="room-footer-dedication">{format!("Gửi {}, với tất cả dịu dàng · {}",props.content.recipient,props.content.sender)}</span>
                if completed{<div class="room-replay-controls"><button id="replay-finale" class="pill-button" onclick={replay}>{"✧ Xem lại đoạn kết"}</button><button id="reset-gifts" class="pill-button" onclick={reset.clone()}>{"↺ Gói lại quà"}</button></div>}
            </footer>
            <room-decorator id="room-decorator"></room-decorator>
            </div>
            <dialog ref={wish_ref} id="wish-dialog" class={classes!("wish-dialog",format!("is-wish-{}",selected.unwrap_or(0)))} aria-labelledby="wish-title" aria-describedby="wish-message" onclose={on_wish_close} onclick={backdrop}>
                <button id="close-wish" class="dialog-close" aria-label="Đóng lời chúc" onclick={close_wish.clone()}>{"×"}</button>
                <p class="eyebrow">{format!("MỘT MÓN QUÀ NHỎ DÀNH CHO {}",props.content.recipient)}</p><div class="wax-seal" aria-hidden="true">{["✧","☀","♡","✦","❦","✿"][selected.unwrap_or(0)]}</div>
                <h2 id="wish-title">{wish.map(|w|util::animated_text_parts(&[(&w.title,"")])).unwrap_or_default()}</h2><p id="wish-message" class="wish-message">{wish.map(|w|util::animated_text_parts(&[(&w.message,"")])).unwrap_or_default()}</p>
                <div class="wish-divider" aria-hidden="true">{"— ✦ —"}</div><p class="wish-from">{format!("Gửi {}, với thật nhiều yêu thương",props.content.recipient)}</p><p class="wish-signature">{props.content.signature.clone()}</p>
                <p class="wish-number">{selected.map(|i|format!("MÓN QUÀ {:02} / 06 · MERRY CHRISTMAS",i+1)).unwrap_or_default()}</p>
                <div class="card-actions"><button id="save-wish" class="primary-button" disabled={*saving} onclick={save_card(false,false)}>{if *saving{"Đang tạo ảnh…"}else{"Lưu ảnh thiệp"}}</button><button id="share-wish" class="pill-button" disabled={*saving} onclick={save_card(true,false)}>{"Chia sẻ thiệp"}</button><button class="text-button" onclick={close_wish}>{"Đóng nhẹ món quà này"}</button></div>
            </dialog>
            <dialog ref={finale_ref.clone()} id="finale-dialog" class="wish-dialog finale-dialog" aria-labelledby="finale-title" onclose={on_finale_close}>
                <button id="close-finale" class="dialog-close" aria-label="Đóng đoạn kết" onclick={close_finale.clone()}>{"×"}</button><div class="finale-mascot" aria-hidden="true">{art::tiny_actor("excited")}</div>
                <p class="eyebrow">{"CHIẾC CÂY ĐÃ SÁNG ĐẦY YÊU THƯƠNG"}</p><h2 id="finale-title">{"Sáu món quà, gửi riêng cậu."}</h2>
                <p class="finale-message">{"Mong cậu giữ lại một điều thật nhỏ trong mỗi chiếc hộp: rằng cậu xứng đáng được yêu thương, được nghỉ ngơi và được chờ những ngày rực rỡ phía trước. Cảm ơn cậu đã mở hết điều kỳ diệu cùng Tiny."}</p>
                <p class="album-label">{"ALBUM CUỐI ĐÊM · CHẠM MỘT NGÔI SAO ĐỂ ĐỌC LẠI"}</p>
                <ol class="finale-keepsakes">{for props.content.wishes.iter().enumerate().map(|(i,w)|{
                    let dialog=finale_ref.clone();let open_gift=open_gift.clone();
                    html!{<li><button type="button" class="album-wish" onclick={Callback::from(move |_:MouseEvent|{if let Some(d)=dialog.cast::<HtmlDialogElement>(){d.close();}open_gift.emit((i,false));})}><span aria-hidden="true">{"✦"}</span><small>{format!("{:02}",i+1)}</small>{w.title.clone()}</button></li>}
                })}</ol>
                <div class="card-actions"><button id="save-summary" class="primary-button" disabled={*saving} onclick={save_card(false,true)}>{"Lưu sáu lời chúc"}</button><button class="pill-button" onclick={close_finale}>{"Ở lại căn phòng"}</button><button id="finale-reset" class="text-button" onclick={reset}>{"↺ Cùng Tiny gói lại"}</button></div>
                <p class="finale-note">{format!("một chút dịu dàng, mang theo đến mai sau · {}",props.content.signature)}</p>
            </dialog>
        </section>
    }
}
