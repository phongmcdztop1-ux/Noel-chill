use crate::{
    config::{Content, MAX_CONFIG, STORAGE_KEY},
    export,
    model::WISHES,
    util,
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

/// Vietnamese-style thousands grouping for the live character counters.
fn grouped_number(value: usize) -> String {
    let raw = value.to_string();
    let mut out = String::with_capacity(raw.len() + raw.len() / 3);
    for (index, digit) in raw.chars().enumerate() {
        if index > 0 && (raw.len() - index).is_multiple_of(3) {
            out.push('.');
        }
        out.push(digit);
    }
    out
}

#[function_component]
pub fn Settings(props: &SettingsProps) -> Html {
    let draft = use_state(|| (*props.content).clone());
    let dialog = use_node_ref();
    let file_ref = use_node_ref();
    let share_ref = use_node_ref();
    let error = use_state_eq(String::new);
    let link = use_state_eq(String::new);
    let preview_index = use_state_eq(|| 0_usize);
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
        let preview_index = preview_index.clone();
        let generation = generation.clone();
        let toast = props.toast.clone();
        let offset_text = offset_text.clone();
        Callback::from(move |_: MouseEvent| {
            *generation.borrow_mut() += 1;
            draft.set((*content).clone());
            offset_text.set(content.lyric_offset.to_string());
            error.set(String::new());
            link.set(String::new());
            preview_index.set(0);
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
        let preview_index = preview_index.clone();
        let generation = generation.clone();
        let offset_text = offset_text.clone();
        Callback::from(move |_: MouseEvent| {
            *generation.borrow_mut() += 1;
            draft.set(Content::default());
            offset_text.set(Content::default().lyric_offset.to_string());
            error.set(String::new());
            link.set(String::new());
            preview_index.set(0);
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
                link.set(String::new());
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
        let preview_index = preview_index.clone();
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
            let preview_index = preview_index.clone();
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
                        preview_index.set(0);
                        error.set(String::new());
                        link.set(String::new());
                    }
                    Err(e) => error.set(e),
                }
            });
        })
    };
    let counter = |len: usize, max: usize| -> Html {
        let near = len * 10 >= max * 9;
        html! { <span class={classes!("char-count", near.then_some("is-near"))} aria-hidden="true">{format!("{} / {}", grouped_number(len), grouped_number(max))}</span> }
    };
    let input_field = |id: &str, label: &str, value: &str, max: usize, kind: usize, hint: &str| {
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
        let count_html = if kind == 6 {
            html! { <span class="char-count" aria-hidden="true">{"−30…30 giây"}</span> }
        } else {
            counter(value.chars().count(), max)
        };
        html! {
            <label class="field" for={id.to_string()}>
                <span class="field-head">
                    <span class="field-label">{label.to_string()}</span>
                    {count_html}
                </span>
                <input id={id.to_string()} type={if kind == 6 {"number"} else {"text"}} step={if kind == 6 {Some("0.1")} else {None}} inputmode={if kind == 6 {Some("decimal")} else {None}} autocomplete="off" value={displayed_value} maxlength={max.to_string()} oninput={handler}/>
                { if hint.is_empty() { Html::default() } else { html! { <span class="field-hint" aria-hidden="true">{hint.to_string()}</span> } } }
            </label>
        }
    };
    let live_idx = (*preview_index).min(draft.wishes.len().saturating_sub(1));
    let live_wish = draft.wishes.get(live_idx);
    let live_style = WISHES
        .get(live_idx)
        .map(|w| format!("--wish-accent:{};--wish-lid:{}", w.color, w.lid))
        .unwrap_or_default();
    let live_title = live_wish
        .map(|w| w.title.trim())
        .filter(|s| !s.is_empty())
        .unwrap_or("Lời chúc chưa có tiêu đề")
        .to_string();
    let live_message = live_wish
        .map(|w| w.message.trim())
        .filter(|s| !s.is_empty())
        .unwrap_or("Lời chúc đang được viết…")
        .to_string();
    let live_to = {
        let r = draft.recipient.trim();
        if r.is_empty() {
            "bạn".to_string()
        } else {
            r.to_string()
        }
    };
    let live_sender = {
        let s = draft.sender.trim();
        if s.is_empty() {
            "người gửi".to_string()
        } else {
            s.to_string()
        }
    };
    let live_sign = {
        let s = draft.signature.trim();
        if s.is_empty() {
            "Chữ ký của bạn".to_string()
        } else {
            s.to_string()
        }
    };
    // When a link is generated (especially if clipboard access is blocked), bring
    // the ready-to-copy box into view and select its text for an easy manual copy.
    {
        let share_ref = share_ref.clone();
        let current_link = (*link).clone();
        use_effect_with(current_link, move |value| {
            if !value.is_empty() {
                if let Some(area) = share_ref.cast::<HtmlTextAreaElement>() {
                    let _ = area.focus();
                }
            }
        });
    }
    html! {
        <>
        <button id="personalize-button" class="pill-button" type="button" onclick={show}>{"Viết thiệp của bạn"}</button>
        <dialog ref={dialog} id="settings-dialog" class="settings-dialog" aria-labelledby="settings-title" aria-describedby="settings-lead" onclose={onclose}>
            <button class="dialog-close" type="button" aria-label="Đóng cá nhân hóa" onclick={close}>{"×"}</button>
            <p class="eyebrow">{"MỘT MÓN QUÀ MANG TÊN BẠN"}</p>
            <h2 id="settings-title">{"Viết một "}<em>{"Noël"}</em>{" riêng"}</h2>
            <p id="settings-lead" class="settings-lead">{"Viết lời chúc và xem trước ngay trên máy. Ai có liên kết cũng đọc được nội dung và địa chỉ nhạc bạn nhập. Ảnh kỷ niệm, thư riêng và tệp nhạc trên máy không đi kèm."}</p>
            <p class="settings-privacy"><span aria-hidden="true">{"✦"}</span>{" Riêng tư trước tiên: nội dung không rời khỏi thiết bị này."}</p>

            <section class="settings-live" aria-label="Xem trước trực tiếp thiệp đang viết">
                <header class="settings-live-head">
                    <span class="settings-live-kicker">{"XEM TRƯỚC"}</span>
                    <span class="settings-live-count">{format!("Món quà {:02} / 06", live_idx + 1)}</span>
                </header>
                <article class="settings-live-card" style={live_style}>
                    <span class="settings-live-seal" aria-hidden="true">{format!("{:02}", live_idx + 1)}</span>
                    <p class="settings-live-to">{format!("Gửi {},", live_to)}</p>
                    <h3 class="settings-live-title">{live_title}</h3>
                    <div class="settings-live-rule" aria-hidden="true">{"✦"}</div>
                    <p class="settings-live-msg">{live_message}</p>
                    <footer class="settings-live-sign">
                        <span>{format!("Với thật nhiều yêu thương · {}", live_sender)}</span>
                        <strong>{live_sign}</strong>
                    </footer>
                </article>
                <div class="settings-live-tabs" role="group" aria-label="Chọn món quà để xem trước">
                    {for draft.wishes.iter().enumerate().map(|(i, w)| {
                        let preview_index = preview_index.clone();
                        let onpick = Callback::from(move |_: MouseEvent| preview_index.set(i));
                        let active = live_idx == i;
                        let label = if w.title.trim().is_empty() { format!("Món quà {}", i + 1) } else { w.title.clone() };
                        html! {
                            <button type="button" class={classes!("settings-live-tab", active.then_some("is-active"))} aria-pressed={active.to_string()} aria-label={format!("Xem trước món quà {}: {}", i + 1, label)} title={label} onclick={onpick}>
                                {format!("{:02}", i + 1)}
                            </button>
                        }
                    })}
                </div>
                <p class="settings-live-cap">{"Thiệp cập nhật ngay khi bạn gõ. Ảnh lưu ra mang nền đêm, khung vàng và sắc màu riêng của từng món quà."}</p>
            </section>

            <div class="settings-fields">
                {input_field("sender", "Người gửi", &draft.sender, 80, 0, "Tên bạn muốn ký ở cuối thiệp.")}
                {input_field("recipient", "Người nhận", &draft.recipient, 80, 1, "Tên người bạn thương, sẽ hiện thật lớn trên thiệp.")}
                {input_field("signature", "Chữ ký", &draft.signature, 120, 2, "Một lời ký thật gần gũi, viết bằng nét bút nghiêng.")}
            </div>

            <details class="settings-section">
                <summary><span class="settings-summary-title">{"Mười lời Tiny kể"}</span><span class="settings-summary-hint">{"10 lời dẫn"}</span></summary>
                <p class="settings-section-note">{"Lời dẫn của Tiny ở màn mở đầu. Mỗi lời một câu, thật nhẹ nhàng như đang kể chuyện đêm."}</p>
                <div class="settings-story-grid">
                    {for draft.story.iter().enumerate().map(|(index, line)| {
                        let draft = draft.clone(); let link = link.clone(); let generation = generation.clone();
                        let oninput = Callback::from(move |e: InputEvent| { if let Some(i) = e.target_dyn_into::<HtmlTextAreaElement>() { *generation.borrow_mut() += 1; let mut d = (*draft).clone(); d.story[index] = i.value(); draft.set(d); link.set(String::new()); } });
                        html!{
                            <label class="field">
                                <span class="field-head">
                                    <span class="field-label">{format!("Lời dẫn {}", index + 1)}</span>
                                    {counter(line.chars().count(), 300)}
                                </span>
                                <textarea rows="2" maxlength="300" value={line.clone()} {oninput}/>
                            </label>
                        }
                    })}
                </div>
            </details>

            <details class="settings-section">
                <summary><span class="settings-summary-title">{"Sáu lời chúc"}</span><span class="settings-summary-hint">{"6 món quà"}</span></summary>
                <p class="settings-section-note">{"Mỗi món quà là một lời gửi riêng. Chọn một món trong khung xem trước để ngắm đúng lời bạn đang viết."}</p>
                {for draft.wishes.iter().enumerate().map(|(index, wish)| {
                    let d = draft.clone(); let link1 = link.clone(); let generation1 = generation.clone();
                    let title_input = Callback::from(move |e: InputEvent| { if let Some(i) = e.target_dyn_into::<HtmlInputElement>() { *generation1.borrow_mut() += 1; let mut next = (*d).clone(); next.wishes[index].title = i.value(); d.set(next); link1.set(String::new()); } });
                    let d = draft.clone(); let link2 = link.clone(); let generation2 = generation.clone();
                    let body_input = Callback::from(move |e: InputEvent| { if let Some(i) = e.target_dyn_into::<HtmlTextAreaElement>() { *generation2.borrow_mut() += 1; let mut next = (*d).clone(); next.wishes[index].message = i.value(); d.set(next); link2.set(String::new()); } });
                    let accent = WISHES.get(index).map(|w| format!("--wish-accent:{};--wish-lid:{}", w.color, w.lid)).unwrap_or_default();
                    let message_len = wish.message.chars().count();
                    let message_near = message_len * 10 >= 1200 * 9;
                    html!{
                        <fieldset class="settings-wish" style={accent}>
                            <legend><span class="settings-wish-dot" aria-hidden="true"></span>{format!("Món quà {}", index + 1)}</legend>
                            <label class="field">
                                <span class="field-head">
                                    <span class="field-label">{"Tiêu đề"}</span>
                                    {counter(wish.title.chars().count(), 100)}
                                </span>
                                <input value={wish.title.clone()} maxlength="100" placeholder="Một tiêu đề thật dịu" oninput={title_input}/>
                            </label>
                            <label class="field">
                                <span class="field-head">
                                    <span class="field-label">{"Lời chúc"}</span>
                                    <span class={classes!("char-count", message_near.then_some("is-near"))} aria-hidden="true">{format!("{} / 1.200", grouped_number(message_len))}</span>
                                </span>
                                <textarea rows="4" value={wish.message.clone()} maxlength="1200" placeholder="Những điều bạn muốn gửi riêng người ấy…" oninput={body_input}/>
                            </label>
                        </fieldset>
                    }
                })}
            </details>

            <details class="settings-section">
                <summary><span class="settings-summary-title">{"Giai điệu mặc định"}</span><span class="settings-summary-hint">{"Nhạc & lời"}</span></summary>
                <p class="settings-section-note">{"Bài nhạc mở đầu căn phòng. Bạn có thể đổi tên, nghệ sĩ hoặc dùng một liên kết HTTPS công khai."}</p>
                <div class="settings-music-grid">
                    {input_field("music-title", "Tên bài", &draft.music_title, 120, 3, "")}
                    {input_field("music-artist", "Nghệ sĩ", &draft.music_artist, 120, 4, "")}
                </div>
                {input_field("music-source", "Liên kết nhạc HTTPS (hoặc ./assets/dang-xinh.mp3)", &draft.music_src, 1500, 5, "")}
                {input_field("music-offset", "Lệch lời mặc định, từ −30 đến 30 giây", &draft.lyric_offset.to_string(), 8, 6, "")}
            </details>

            <details id="settings-preview" class="settings-preview">
                <summary><span class="settings-summary-title">{"Xem trước sáu thiệp"}</span><span class="settings-summary-hint">{"6 thiệp"}</span></summary>
                <div class="preview-cards">
                    {for draft.wishes.iter().enumerate().map(|(i, w)| {
                        let accent = WISHES.get(i).map(|m| format!("--wish-accent:{};--wish-lid:{}", m.color, m.lid)).unwrap_or_default();
                        let to = draft.recipient.trim();
                        let to = if to.is_empty() { "bạn" } else { to };
                        let title = w.title.trim();
                        let title = if title.is_empty() { "Lời chúc chưa có tiêu đề" } else { title };
                        let message = w.message.trim();
                        let message = if message.is_empty() { "Lời chúc đang được viết…" } else { message };
                        let sign = draft.signature.trim();
                        let sign = if sign.is_empty() { "Chữ ký của bạn" } else { sign };
                        html!{<article class="preview-card" style={accent}><small>{format!("{:02} · Gửi {}", i+1, to)}</small><h3>{title.to_string()}</h3><p>{message.to_string()}</p><p class="wish-signature">{sign.to_string()}</p></article>}
                    })}
                </div>
            </details>

            if !error.is_empty() {
                <p class="form-error" role="alert"><span class="form-error-mark" aria-hidden="true">{"!"}</span><span>{(*error).clone()}</span></p>
            }
            <div class="settings-actions">
                <button id="apply-settings" class="primary-button" type="button" onclick={apply}>{"Áp dụng và lưu"}</button>
                <button id="create-link" class="pill-button" type="button" onclick={share}>{"Tạo & sao chép liên kết"}</button>
                <button class="text-button" type="button" onclick={reset}>{"Khôi phục bản mặc định để xem trước"}</button>
                <button class="text-button" type="button" onclick={export_config}>{"Lưu nội dung ra tệp"}</button>
                <button class="text-button" type="button" onclick={import_click}>{"Mở tệp nội dung"}</button>
            </div>
            if !link.is_empty() {
                <div class="settings-link">
                    <label for="share-link">{"Liên kết của bản xem trước"}</label>
                    <textarea ref={share_ref} id="share-link" readonly={true} rows="4" spellcheck="false" aria-describedby="share-link-hint" value={(*link).clone()} onfocus={Callback::from(|e: FocusEvent| { if let Some(i) = e.target_dyn_into::<HtmlTextAreaElement>() { i.select(); } })}/>
                    <p id="share-link-hint" class="settings-link-hint">{"Liên kết đã được tạo từ nội dung hiện tại. Nếu chưa được sao chép tự động, hãy chọn toàn bộ ô trên và sao chép thủ công."}</p>
                </div>
            }
            <p class="sharing-note">{"Liên kết chỉ chứa nội dung chữ và địa chỉ nhạc công khai; nhạc hoặc lời bạn chọn từ máy sẽ không đi kèm. Hình xem trước khi gửi là hình Noël chung, không phải thiệp riêng của bạn. Người có liên kết có thể đọc nội dung, nên hãy chỉ gửi cho người bạn tin yêu. Nếu trang còn chạy ở địa chỉ nội bộ, người nhận cần truy cập được máy chủ đó."}</p>
            <input ref={file_ref} type="file" id="config-file" accept=".noel,.txt,text/plain" hidden={true} onchange={import}/>
        </dialog>
        </>
    }
}
