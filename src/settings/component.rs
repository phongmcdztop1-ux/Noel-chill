use super::{
    actions, apply,
    context::{SettingsCtx, SettingsHandles},
    fields, import, lifecycle, preview, share, story, wishes,
};
use crate::config::Content;
use std::rc::Rc;
use web_sys::HtmlTextAreaElement;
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
    let share_ref = use_node_ref();
    let error = use_state_eq(String::new);
    let link = use_state_eq(String::new);
    let preview_index = use_state_eq(|| 0_usize);
    let offset_text = use_state_eq(|| props.content.lyric_offset.to_string());
    let generation = use_mut_ref(|| 0_u32);

    let ctx = SettingsCtx::new(
        props,
        SettingsHandles {
            draft,
            dialog: dialog.clone(),
            file_ref: file_ref.clone(),
            share_ref: share_ref.clone(),
            error,
            link,
            preview_index,
            offset_text,
            generation,
        },
    );

    lifecycle::use_generation_cleanup(&ctx);
    share::use_share_focus(&ctx);

    let on_show = actions::show(&ctx);
    let on_close = actions::close(&ctx);
    let onclose = actions::onclose(&ctx);
    let on_apply = apply::apply(&ctx);
    let on_reset = actions::reset(&ctx);
    let on_share = share::share(&ctx);
    let on_export = actions::export_config(&ctx);
    let on_import_click = import::import_click(&ctx);
    let on_import = import::import_file(&ctx);

    html! {
        <>
        <button id="personalize-button" class="pill-button" type="button" onclick={on_show}>{"Viết thiệp của bạn"}</button>
        <dialog ref={dialog} id="settings-dialog" class="settings-dialog" aria-labelledby="settings-title" aria-describedby="settings-lead" onclose={onclose}>
            <button class="dialog-close" type="button" aria-label="Đóng cá nhân hóa" onclick={on_close}>{"×"}</button>
            <p class="eyebrow">{"MỘT MÓN QUÀ MANG TÊN BẠN"}</p>
            <h2 id="settings-title">{"Viết một "}<em>{"Noël"}</em>{" riêng"}</h2>
            <p id="settings-lead" class="settings-lead">{"Viết lời chúc và xem trước ngay trên máy. Ai có liên kết cũng đọc được nội dung và địa chỉ nhạc bạn nhập. Ảnh kỷ niệm, thư riêng và tệp nhạc trên máy không đi kèm."}</p>
            <p class="settings-privacy"><span aria-hidden="true">{"✦"}</span>{" Riêng tư trước tiên: nội dung không rời khỏi thiết bị này."}</p>

            {preview::live_section(&ctx)}

            <div class="settings-fields">
                {fields::input_field(&ctx, "sender", "Người gửi", &ctx.draft.sender, 80, 0, "Tên bạn muốn ký ở cuối thiệp.")}
                {fields::input_field(&ctx, "recipient", "Người nhận", &ctx.draft.recipient, 80, 1, "Tên người bạn thương, sẽ hiện thật lớn trên thiệp.")}
                {fields::input_field(&ctx, "signature", "Chữ ký", &ctx.draft.signature, 120, 2, "Một lời ký thật gần gũi, viết bằng nét bút nghiêng.")}
            </div>

            {story::story_section(&ctx)}
            {wishes::wishes_section(&ctx)}

            <details class="settings-section">
                <summary><span class="settings-summary-title">{"Giai điệu mặc định"}</span><span class="settings-summary-hint">{"Nhạc & lời"}</span></summary>
                <p class="settings-section-note">{"Bài nhạc mở đầu căn phòng. Bạn có thể đổi tên, nghệ sĩ hoặc dùng một liên kết HTTPS công khai."}</p>
                <div class="settings-music-grid">
                    {fields::input_field(&ctx, "music-title", "Tên bài", &ctx.draft.music_title, 120, 3, "")}
                    {fields::input_field(&ctx, "music-artist", "Nghệ sĩ", &ctx.draft.music_artist, 120, 4, "")}
                </div>
                {fields::input_field(&ctx, "music-source", "Liên kết nhạc HTTPS (hoặc ./assets/dang-xinh.mp3)", &ctx.draft.music_src, 1500, 5, "")}
                {fields::input_field(&ctx, "music-offset", "Lệch lời mặc định, từ −30 đến 30 giây", &ctx.draft.lyric_offset.to_string(), 8, 6, "")}
            </details>

            {preview::cards_section(&ctx)}

            if !ctx.error.is_empty() {
                <p class="form-error" role="alert"><span class="form-error-mark" aria-hidden="true">{"!"}</span><span>{(*ctx.error).clone()}</span></p>
            }
            <div class="settings-actions">
                <button id="apply-settings" class="primary-button" type="button" onclick={on_apply}>{"Áp dụng và lưu"}</button>
                <button id="create-link" class="pill-button" type="button" onclick={on_share}>{"Tạo & sao chép liên kết"}</button>
                <button class="text-button" type="button" onclick={on_reset}>{"Khôi phục bản mặc định để xem trước"}</button>
                <button class="text-button" type="button" onclick={on_export}>{"Lưu nội dung ra tệp"}</button>
                <button class="text-button" type="button" onclick={on_import_click}>{"Mở tệp nội dung"}</button>
            </div>
            if !ctx.link.is_empty() {
                <div class="settings-link">
                    <label for="share-link">{"Liên kết của bản xem trước"}</label>
                    <textarea ref={share_ref} id="share-link" readonly={true} rows="4" spellcheck="false" aria-describedby="share-link-hint" value={(*ctx.link).clone()} onfocus={Callback::from(|e: FocusEvent| { if let Some(i) = e.target_dyn_into::<HtmlTextAreaElement>() { i.select(); } })}/>
                    <p id="share-link-hint" class="settings-link-hint">{"Liên kết đã được tạo từ nội dung hiện tại. Nếu chưa được sao chép tự động, hãy chọn toàn bộ ô trên và sao chép thủ công."}</p>
                </div>
            }
            <p class="sharing-note">{"Liên kết chỉ chứa nội dung chữ và địa chỉ nhạc công khai; nhạc hoặc lời bạn chọn từ máy sẽ không đi kèm. Hình xem trước khi gửi là hình Noël chung, không phải thiệp riêng của bạn. Người có liên kết có thể đọc nội dung, nên hãy chỉ gửi cho người bạn tin yêu. Nếu trang còn chạy ở địa chỉ nội bộ, người nhận cần truy cập được máy chủ đó."}</p>
            <input ref={file_ref} type="file" id="config-file" accept=".noel,.txt,text/plain" hidden={true} onchange={on_import}/>
        </dialog>
        </>
    }
}
