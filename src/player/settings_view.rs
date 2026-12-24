use super::context::PlayerContext;
use web_sys::{Event, InputEvent};
use yew::prelude::*;

pub(super) struct SettingsHandlers {
    pub close_settings: Callback<MouseEvent>,
    pub settings_closed: Callback<Event>,
    pub on_volume: Callback<InputEvent>,
    pub upload: Callback<MouseEvent>,
    pub import_lrc: Callback<MouseEvent>,
    pub restore: Callback<MouseEvent>,
    pub on_offset: Callback<InputEvent>,
    pub on_file: Callback<Event>,
    pub on_lrc: Callback<Event>,
}

pub(super) fn render_settings(ctx: &PlayerContext, handlers: SettingsHandlers) -> Html {
    let SettingsHandlers {
        close_settings,
        settings_closed,
        on_volume,
        upload,
        import_lrc,
        restore,
        on_offset,
        on_file,
        on_lrc,
    } = handlers;
    html! {
        <dialog ref={ctx.state.settings_ref.clone()} id="music-settings-dialog" class="settings-dialog music-settings-dialog" aria-labelledby="music-settings-title" onclose={settings_closed}>
            <div class="mp-dialog-head">
                <p class="eyebrow">{"GIAI ĐIỆU CỦA BẠN"}</p>
                <h2 id="music-settings-title">{"Tùy chỉnh nhạc"}</h2>
            </div>
            <button id="close-music-settings" class="dialog-close" type="button" aria-label="Đóng tùy chỉnh nhạc" onclick={close_settings}>{"×"}</button>
            <p class="mp-dialog-lead">{"Chọn âm lượng vừa tai, hoặc mang theo một giai điệu của riêng bạn. Tệp trên máy chỉ được đọc ngay tại trình duyệt, không gửi đi đâu cả."}</p>
            <div class="volume-control">
                <div class="mp-volume-head"><label for="audio-volume">{"Âm lượng"}</label><span class="mp-volume-value" aria-hidden="true">{format!("{}%", (*ctx.state.volume * 100.0).round() as i32)}</span></div>
                <input id="audio-volume" type="range" min="0" max="1" step="0.02" value={ctx.state.volume.to_string()} oninput={on_volume} aria-valuetext={format!("{} phần trăm", (*ctx.state.volume * 100.0).round() as i32)}/>
            </div>
            <details class="mp-customize" open={true}>
                <summary>{"Tùy chỉnh"}</summary>
                <div class="player-actions">
                    <button id="upload-music" class="text-button mp-action" type="button" onclick={upload}><span>{"Chọn bài hát từ máy"}</span><span aria-hidden="true">{"↗"}</span></button>
                    <button id="import-lyrics" class="text-button mp-action" type="button" onclick={import_lrc}><span>{"Thêm lời bài hát (.lrc)"}</span><span aria-hidden="true">{"↗"}</span></button>
                </div>
                if *ctx.state.custom { <button id="restore-music" class="text-button mp-action mp-restore" type="button" onclick={restore}>{"↶ Trở lại giai điệu Noel"}</button> }
                if !ctx.state.lines.is_empty() { <details class="lyric-settings"><summary>{"Căn lời bài hát"}</summary><label for="lyric-offset">{"Lệch thời gian (giây; số âm hiện sớm hơn)"}</label><input id="lyric-offset" type="number" min="-30" max="30" step="0.1" value={ctx.state.offset.to_string()} oninput={on_offset}/><p>{"Lời mặc định theo mốc câu, chưa căn nghe lại. Từng từ chỉ sáng khi tệp lời có mốc thời gian riêng."}</p></details> }
            </details>
            <input ref={ctx.state.file_ref.clone()} id="audio-file" type="file" accept="audio/*,.mp3,.m4a,.wav,.ogg,.aac,.flac,.opus" hidden={true} onchange={on_file}/>
            <input ref={ctx.state.lrc_ref.clone()} id="lyrics-file" type="file" accept=".lrc,.txt,text/plain" hidden={true} onchange={on_lrc}/>
        </dialog>
    }
}
