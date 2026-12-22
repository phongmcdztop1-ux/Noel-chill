use crate::{
    config::{Content, MAX_CONFIG, STORAGE_KEY},
    export, util,
};
use std::rc::Rc;
use wasm_bindgen_futures::JsFuture;
use web_sys::{HtmlDialogElement, HtmlInputElement, HtmlTextAreaElement};
use yew::prelude::*;

#[derive(Properties, PartialEq)]
pub struct SettingsProps {
    pub content: Rc<Content>,
    pub onchange: Callback<Rc<Content>>,
    pub toast: Callback<String>,
}

#[function_component]
pub fn Settings(props: &SettingsProps) -> Html {
    let draft = use_state(|| (*props.content).clone());
    let dialog = use_node_ref();
    let file_ref = use_node_ref();
    let error = use_state_eq(String::new);
    let link = use_state_eq(String::new);
    let offset_text = use_state_eq(|| props.content.lyric_offset.to_string());
    let generation = use_mut_ref(|| 0_u32);
    {
        let generation = generation.clone();
        use_effect_with((), move |_| {
            move || {
                *generation.borrow_mut() += 1;
            }
        });
    }
    let show = {
        let dialog = dialog.clone();
        let draft = draft.clone();
        let content = props.content.clone();
        let error = error.clone();
        let link = link.clone();
        let generation = generation.clone();
        let toast = props.toast.clone();
        let offset_text = offset_text.clone();
        Callback::from(move |_: MouseEvent| {
            *generation.borrow_mut() += 1;
            draft.set((*content).clone());
            offset_text.set(content.lyric_offset.to_string());
            error.set(String::new());
            link.set(String::new());
            if let Some(d) = dialog.cast::<HtmlDialogElement>() {
                if d.show_modal().is_err() {
                    toast.emit("Chưa mở được phần viết thiệp. Hãy thử lại nhé.".into());
                }
            }
        })
    };
    let close = {
        let dialog = dialog.clone();
        Callback::from(move |_: MouseEvent| {
            if let Some(d) = dialog.cast::<HtmlDialogElement>() {
                d.close();
            }
        })
    };
    let onclose = {
        let generation = generation.clone();
        Callback::from(move |_: Event| {
            *generation.borrow_mut() += 1;
            util::focus_id("personalize-button");
        })
    };
    let apply = {
        let draft = draft.clone();
        let error = error.clone();
        let onchange = props.onchange.clone();
        let toast = props.toast.clone();
        let dialog = dialog.clone();
        Callback::from(move |_: MouseEvent| match draft.validate() {
            Err(e) => error.set(e),
            Ok(()) => {
                let saved = util::store(STORAGE_KEY, &draft.encode());
                onchange.emit(Rc::new((*draft).clone()));
                if let Some(w) = util::window() {
                    let _ = w.location().set_hash("");
                }
                toast.emit(
                    if saved {
                        "Đã áp dụng và lưu nội dung trên máy này."
                    } else {
                        "Đã áp dụng cho lần xem này; trình duyệt đang chặn lưu trữ."
                    }
                    .into(),
                );
                if let Some(d) = dialog.cast::<HtmlDialogElement>() {
                    d.close();
                }
            }
        })
    };
    let reset = {
        let draft = draft.clone();
        let link = link.clone();
        let error = error.clone();
        let generation = generation.clone();
        let offset_text = offset_text.clone();
        Callback::from(move |_: MouseEvent| {
            *generation.borrow_mut() += 1;
            draft.set(Content::default());
            offset_text.set(Content::default().lyric_offset.to_string());
            error.set(String::new());
            link.set(String::new());
        })
    };
    let share = {
        let draft = draft.clone();
        let link = link.clone();
        let error = error.clone();
        let toast = props.toast.clone();
        Callback::from(move |_: MouseEvent| {
            if let Err(e) = draft.validate() {
                error.set(e);
                return;
            }
            error.set(String::new());
            let Some(w) = util::window() else { return };
            let Ok(href) = w.location().href() else {
                return;
            };
            let url = format!(
                "{}#card={}",
                href.split('#').next().unwrap_or(&href),
                draft.encode()
            );
            link.set(url.clone());
            let toast = toast.clone();
            wasm_bindgen_futures::spawn_local(async move {
                let copied = export::copy_link(&url)
                    .await
                    .ok()
                    .and_then(|v| v.as_bool())
                    .unwrap_or(false);
                toast.emit(if copied { "Đã sao chép liên kết. Nội dung chữ nằm trong liên kết; nhạc chọn từ máy không đi kèm." } else { "Liên kết đã sẵn sàng trong ô bên dưới. Chọn và sao chép để gửi." }.into());
            });
        })
    };
    let export_config = {
        let draft = draft.clone();
        let error = error.clone();
        Callback::from(move |_: MouseEvent| {
            if let Err(e) = draft.validate() {
                error.set(e);
            } else if export::download_text(&draft.encode(), "noel-cua-ban.noel").is_err() {
                error.set("Không tạo được tệp nội dung. Hãy thử lại.".into());
            }
        })
    };
    let import_click = {
        let r = file_ref.clone();
        Callback::from(move |_: MouseEvent| {
            if let Some(i) = r.cast::<HtmlInputElement>() {
                i.click();
            }
        })
    };
    let import = {
        let draft = draft.clone();
        let error = error.clone();
        let link = link.clone();
        let generation = generation.clone();
        let offset_text = offset_text.clone();
        Callback::from(move |e: Event| {
            let Some(i) = e.target_dyn_into::<HtmlInputElement>() else {
                return;
            };
            let f = i.files().and_then(|f| f.get(0));
            i.set_value("");
            let Some(f) = f else { return };
            if f.size() > MAX_CONFIG as f64 {
                error.set("Tệp nội dung quá dài (tối đa 24 KB).".into());
                return;
            }
            let draft = draft.clone();
            let error = error.clone();
            let link = link.clone();
            *generation.borrow_mut() += 1;
            let token = *generation.borrow();
            let generation = generation.clone();
            let offset_text = offset_text.clone();
            wasm_bindgen_futures::spawn_local(async move {
                let result = JsFuture::from(f.text()).await;
                if token != *generation.borrow() {
                    return;
                }
                match result
                    .ok()
                    .and_then(|v| v.as_string())
                    .ok_or_else(|| "Không đọc được tệp.".into())
                    .and_then(|s| Content::decode(&s))
                {
                    Ok(c) => {
                        offset_text.set(c.lyric_offset.to_string());
                        draft.set(c);
                        error.set(String::new());
                        link.set(String::new());
                    }
                    Err(e) => error.set(e),
                }
            });
        })
    };
    let input_field = |id: &str, label: &str, value: &str, max: usize, kind: usize| {
        let draft = draft.clone();
        let link = link.clone();
        let generation = generation.clone();
        let offset_text = offset_text.clone();
        let displayed_value = if kind == 6 {
            (*offset_text).clone()
        } else {
            value.to_string()
        };
        let handler = Callback::from(move |e: InputEvent| {
            if let Some(i) = e.target_dyn_into::<HtmlInputElement>() {
                *generation.borrow_mut() += 1;
                let mut d = (*draft).clone();
                let value = i.value();
                match kind {
                    0 => {
                        let old = d.sender.clone();
                        d.sender = value.clone();
                        if d.story[3] == format!("hôm nay tớ nhận lệnh từ {old} đi gửi quà cho cậu")
                        {
                            d.story[3] =
                                format!("hôm nay tớ nhận lệnh từ {value} đi gửi quà cho cậu");
                        }
                    }
                    1 => d.recipient = value,
                    2 => d.signature = value,
                    3 => d.music_title = value,
                    4 => d.music_artist = value,
                    5 => d.music_src = value,
                    _ => {
                        offset_text.set(value.clone());
                        d.lyric_offset = value.parse().unwrap_or(f64::NAN);
                    }
                }
                draft.set(d);
                link.set(String::new());
            }
        });
        html! { <label for={id.to_string()}>{label.to_string()}<input id={id.to_string()} type={if kind == 6 {"number"} else {"text"}} step={if kind == 6 {Some("0.1")} else {None}} value={displayed_value} maxlength={max.to_string()} oninput={handler}/></label> }
    };
    html! {
        <>
        <button id="personalize-button" class="pill-button" type="button" onclick={show}>{"Viết thiệp của bạn"}</button>
        <dialog ref={dialog} id="settings-dialog" class="settings-dialog" aria-labelledby="settings-title" onclose={onclose}>
            <button class="dialog-close" aria-label="Đóng cá nhân hóa" onclick={close}>{"×"}</button>
            <p class="eyebrow">{"MỘT MÓN QUÀ MANG TÊN BẠN"}</p><h2 id="settings-title">{"Viết một Noël riêng"}</h2>
            <p>{"Chỉnh nội dung, xem trước rồi áp dụng. Nội dung được giữ trên máy bạn; chỉ sao chép liên kết khi bạn chọn chia sẻ."}</p>
            <div class="settings-fields">
                {input_field("sender", "Người gửi", &draft.sender, 80, 0)}
                {input_field("recipient", "Người nhận", &draft.recipient, 80, 1)}
                {input_field("signature", "Chữ ký", &draft.signature, 120, 2)}
            </div>
            <details><summary>{"Mười lời Tiny kể"}</summary>
                {for draft.story.iter().enumerate().map(|(index, line)| {
                    let draft = draft.clone(); let link = link.clone();let generation = generation.clone();
                    let oninput = Callback::from(move |e: InputEvent| { if let Some(i) = e.target_dyn_into::<HtmlTextAreaElement>() { *generation.borrow_mut() += 1;let mut d = (*draft).clone(); d.story[index] = i.value(); draft.set(d); link.set(String::new()); } });
                    html!{<label>{format!("Lời dẫn {}", index+1)}<textarea maxlength="300" value={line.clone()} {oninput}/></label>}
                })}
            </details>
            <details><summary>{"Sáu lời chúc"}</summary>
                {for draft.wishes.iter().enumerate().map(|(index, wish)| {
                    let d = draft.clone(); let link1 = link.clone();let generation1 = generation.clone();
                    let title_input = Callback::from(move |e: InputEvent| { if let Some(i) = e.target_dyn_into::<HtmlInputElement>() { *generation1.borrow_mut() += 1;let mut next = (*d).clone(); next.wishes[index].title = i.value(); d.set(next); link1.set(String::new()); } });
                    let d = draft.clone(); let link2 = link.clone();let generation2 = generation.clone();
                    let body_input = Callback::from(move |e: InputEvent| { if let Some(i) = e.target_dyn_into::<HtmlTextAreaElement>() { *generation2.borrow_mut() += 1;let mut next = (*d).clone(); next.wishes[index].message = i.value(); d.set(next); link2.set(String::new()); } });
                    html!{<fieldset><legend>{format!("Món quà {}", index+1)}</legend><label>{"Tiêu đề"}<input value={wish.title.clone()} maxlength="100" oninput={title_input}/></label><label>{"Lời chúc"}<textarea value={wish.message.clone()} maxlength="1200" oninput={body_input}/></label></fieldset>}
                })}
            </details>
            <details><summary>{"Giai điệu mặc định"}</summary>
                {input_field("music-title", "Tên bài", &draft.music_title, 120, 3)}
                {input_field("music-artist", "Nghệ sĩ", &draft.music_artist, 120, 4)}
                {input_field("music-source", "Liên kết nhạc HTTPS (hoặc ./assets/dang-xinh.mp3)", &draft.music_src, 1500, 5)}
                {input_field("music-offset", "Lệch lời mặc định, từ −30 đến 30 giây", &draft.lyric_offset.to_string(), 8, 6)}
            </details>
            <details id="settings-preview"><summary>{"Xem trước sáu thiệp"}</summary><div class="preview-cards">
                {for draft.wishes.iter().enumerate().map(|(i,w)| html!{<article class="preview-card"><small>{format!("{:02} · Gửi {}", i+1, draft.recipient)}</small><h3>{w.title.clone()}</h3><p>{w.message.clone()}</p><p class="wish-signature">{draft.signature.clone()}</p></article>})}
            </div></details>
            if !error.is_empty() { <p class="form-error" role="alert">{(*error).clone()}</p> }
            <div class="settings-actions"><button id="apply-settings" class="primary-button" onclick={apply}>{"Áp dụng và lưu"}</button><button id="create-link" class="pill-button" onclick={share}>{"Tạo & sao chép liên kết"}</button><button class="text-button" onclick={reset}>{"Khôi phục bản mặc định để xem trước"}</button><button class="text-button" onclick={export_config}>{"Lưu nội dung ra tệp"}</button><button class="text-button" onclick={import_click}>{"Mở tệp nội dung"}</button></div>
            if !link.is_empty() { <label for="share-link">{"Liên kết của bản xem trước"}<textarea id="share-link" readonly={true} value={(*link).clone()} onfocus={Callback::from(|e: FocusEvent| { if let Some(i) = e.target_dyn_into::<HtmlTextAreaElement>() { i.select(); } })}/></label> }
            <p class="sharing-note">{"Liên kết mang nội dung chữ và địa chỉ nhạc công khai. Nhạc hoặc lời chọn từ máy không tự đi kèm. Hình xem trước khi gửi là hình Noël chung. Người có liên kết có thể đọc nội dung; hãy gửi cho người bạn muốn. Nếu trang còn ở địa chỉ local, người khác cần truy cập được máy chủ đó."}</p>
            <input ref={file_ref} type="file" id="config-file" accept=".noel,.txt,text/plain" hidden={true} onchange={import}/>
        </dialog>
        </>
    }
}
