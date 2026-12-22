use crate::{
    config::Content,
    lyrics,
    model::{format_time, MUSIC_CONFIG, NOEL_TRACKS},
    util,
};
use gloo_timers::callback::Interval;
use std::rc::Rc;
use wasm_bindgen::{prelude::*, JsCast};
use wasm_bindgen_futures::JsFuture;
use web_sys::{Event, HtmlAudioElement, HtmlDialogElement, HtmlInputElement, InputEvent, Url};
use yew::prelude::*;

pub fn play_audio(
    audio: HtmlAudioElement,
    playing: UseStateHandle<bool>,
    blocked: UseStateHandle<bool>,
) {
    let source = audio.src();
    let promise = match audio.play() {
        Ok(p) => p,
        Err(e) => {
            blocked.set(error_name(&e) == "NotAllowedError");
            playing.set(false);
            return;
        }
    };
    wasm_bindgen_futures::spawn_local(async move {
        let result = JsFuture::from(promise).await;
        if audio.src() != source {
            return;
        }
        match result {
            Ok(_) => {
                playing.set(!audio.paused());
                blocked.set(false);
            }
            Err(e) => {
                playing.set(!audio.paused());
                blocked.set(error_name(&e) == "NotAllowedError");
            }
        }
    });
}

fn error_name(e: &JsValue) -> String {
    js_sys::Reflect::get(e, &"name".into())
        .ok()
        .and_then(|v| v.as_string())
        .unwrap_or_default()
}

fn lyric_tokens(line: &lyrics::Line, time: f64) -> Html {
    let style = |i: usize| {
        format!(
            "--word-delay:{}ms;--word-tilt:{}deg",
            (i * 45).min(360),
            [-4, 3, -2, 4][i % 4]
        )
    };
    if line.words.is_empty() {
        // This stagger is decorative; only enhanced LRC supplies word timing.
        html! {{for line.text.split_inclusive(char::is_whitespace).enumerate().map(|(i, word)| html! {
            <span class="lyric-token" style={style(i)}>{word}</span>
        })}}
    } else {
        html! {{for line.words.iter().enumerate().map(|(i, (timestamp, word))| html! {
            <span class={classes!("lyric-token", "lyric-word", if time >= *timestamp {"is-lit"} else {""})} style={style(i)}>{word.clone()}</span>
        })}}
    }
}

#[derive(Properties, PartialEq)]
pub struct PlayerProps {
    pub audio_ref: NodeRef,
    pub playing: UseStateHandle<bool>,
    pub blocked: UseStateHandle<bool>,
    pub content: Rc<Content>,
    pub toast: Callback<String>,
}

#[function_component]
pub fn Player(props: &PlayerProps) -> Html {
    let current = use_state_eq(|| 0.0_f64);
    let total = use_state_eq(|| 0.0_f64);
    let status = use_state_eq(|| "Sẵn sàng phát".to_string());
    let failed = use_state_eq(|| false);
    let custom = use_state_eq(|| false);
    let name = use_state_eq(|| props.content.music_title.clone());
    let artist = use_state_eq(|| props.content.music_artist.clone());
    let lines = use_state_eq(|| {
        Rc::new(if props.content.music_src == MUSIC_CONFIG.src {
            lyrics::defaults()
        } else {
            vec![]
        })
    });
    let offset = use_state_eq(|| props.content.lyric_offset);
    let volume = use_state_eq(|| {
        props
            .audio_ref
            .cast::<HtmlAudioElement>()
            .map(|a| a.volume())
            .unwrap_or(0.42)
    });
    let object_url = use_mut_ref(|| None::<String>);
    let generation = use_mut_ref(|| 0_u32);
    let alive = use_mut_ref(|| true);
    let file_ref = use_node_ref();
    let lrc_ref = use_node_ref();
    let settings_ref = use_node_ref();
    let cover_failed = use_state_eq(|| false);
    let cover_attempt = use_state_eq(|| 0_u32);
    let configured_source = use_mut_ref(|| props.content.music_src.clone());
    *configured_source.borrow_mut() = props.content.music_src.clone();

    {
        let audio_ref = props.audio_ref.clone();
        let current = current.clone();
        let total = total.clone();
        let status = status.clone();
        let failed = failed.clone();
        let playing = props.playing.clone();
        let blocked = props.blocked.clone();
        let object_url = object_url.clone();
        let alive = alive.clone();
        let configured_source = configured_source.clone();
        use_effect_with((), move |_| {
            *alive.borrow_mut() = true;
            let audio = audio_ref.cast::<HtmlAudioElement>();
            let mut listeners = Vec::new();
            if let Some(a) = &audio {
                current.set(a.current_time());
                total.set(if a.duration().is_finite() {
                    a.duration()
                } else {
                    0.0
                });
                playing.set(!a.paused());
                status.set(
                    if a.paused() {
                        "Đang dừng"
                    } else {
                        "Đang phát"
                    }
                    .into(),
                );
                for event in [
                    "loadstart",
                    "waiting",
                    "stalled",
                    "canplay",
                    "playing",
                    "play",
                    "pause",
                    "ended",
                    "error",
                    "loadedmetadata",
                    "timeupdate",
                    "seeked",
                    "emptied",
                ] {
                    let a = a.clone();
                    let current = current.clone();
                    let total = total.clone();
                    let playing = playing.clone();
                    let status = status.clone();
                    let failed = failed.clone();
                    let blocked = blocked.clone();
                    let listener = Closure::<dyn FnMut(Event)>::new(move |_| {
                        current.set(a.current_time());
                        total.set(if a.duration().is_finite() && a.duration() > 0.0 {
                            a.duration()
                        } else {
                            0.0
                        });
                        playing.set(!a.paused() && a.error().is_none());
                        match event {
                            "error" => {
                                failed.set(true);
                                blocked.set(false);
                                status.set(match a.error().map(|e| e.code()) {
                                    Some(2) => "Không tải được nhạc. Kiểm tra kết nối rồi thử lại.",
                                    Some(3) => "Tệp nhạc bị lỗi hoặc không giải mã được. Hãy chọn tệp khác.",
                                    Some(4) => "Trình duyệt không hỗ trợ nguồn nhạc này. Hãy chọn MP3 hoặc WAV.",
                                    _ => "Nhạc chưa tải được. Bạn có thể thử lại hoặc chọn tệp khác.",
                                }.into());
                            }
                            "loadstart" | "waiting" | "stalled" => {
                                if a.error().is_none() {
                                    status.set("Đang tải giai điệu…".into());
                                }
                            }
                            "playing" | "canplay" | "loadedmetadata" => {
                                failed.set(false);
                                if event == "playing" {
                                    blocked.set(false);
                                }
                                status.set(
                                    if a.paused() {
                                        "Đang dừng"
                                    } else {
                                        "Đang phát"
                                    }
                                    .into(),
                                );
                            }
                            "pause" | "ended" => {
                                if a.error().is_none() {
                                    status.set("Đang dừng".into());
                                }
                            }
                            "emptied" => {
                                current.set(0.0);
                                total.set(0.0);
                                failed.set(false);
                            }
                            _ => {}
                        }
                    });
                    if a_add(&audio, event, &listener) {
                        listeners.push((event, listener));
                    }
                }
            }
            let tick_audio = audio.clone();
            let tick_current = current.clone();
            let interval = Interval::new(100, move || {
                if util::document_hidden() {
                    return;
                }
                if let Some(a) = &tick_audio {
                    if !a.paused() {
                        tick_current.set(a.current_time());
                    }
                }
            });
            move || {
                *alive.borrow_mut() = false;
                drop(interval);
                if let Some(a) = audio {
                    for (event, listener) in listeners {
                        let _ = a.remove_event_listener_with_callback(
                            event,
                            listener.as_ref().unchecked_ref(),
                        );
                    }
                    let _ = a.pause();
                    // Release local media before revoking its URL; the next visit starts from configured music.
                    a.set_src(&configured_source.borrow());
                    a.load();
                }
                if let Some(url) = object_url.borrow_mut().take() {
                    let _ = Url::revoke_object_url(&url);
                }
            }
        });
    }

    {
        let audio_ref = props.audio_ref.clone();
        let name = name.clone();
        let artist = artist.clone();
        let custom = custom.clone();
        let lines = lines.clone();
        let offset = offset.clone();
        let current = current.clone();
        let total = total.clone();
        let object_url = object_url.clone();
        let generation = generation.clone();
        let content = props.content.clone();
        use_effect_with(
            (
                content.music_src.clone(),
                content.music_title.clone(),
                content.music_artist.clone(),
                content.lyric_offset,
            ),
            move |_| {
                custom.set(false);
                if let Some(audio) = audio_ref.cast::<HtmlAudioElement>() {
                    if audio.get_attribute("src").as_deref() != Some(content.music_src.as_str()) {
                        let _ = audio.pause();
                        audio.set_src(&content.music_src);
                        audio.load();
                        current.set(0.0);
                        total.set(0.0);
                    }
                }
                name.set(content.music_title.clone());
                artist.set(content.music_artist.clone());
                lines.set(Rc::new(if content.music_src == MUSIC_CONFIG.src {
                    lyrics::defaults()
                } else {
                    vec![]
                }));
                offset.set(content.lyric_offset);
                *generation.borrow_mut() += 1;
                if let Some(url) = object_url.borrow_mut().take() {
                    let _ = Url::revoke_object_url(&url);
                }
            },
        );
    }

    let toggle = {
        let audio_ref = props.audio_ref.clone();
        let playing = props.playing.clone();
        let blocked = props.blocked.clone();
        let current = current.clone();
        Callback::from(move |_| {
            if let Some(a) = audio_ref.cast::<HtmlAudioElement>() {
                if a.paused() {
                    // Every press starts the configured track from the beginning,
                    // matching the "play this song again" behaviour of the card.
                    a.set_current_time(0.0);
                    current.set(0.0);
                    play_audio(a, playing.clone(), blocked.clone());
                } else {
                    let _ = a.pause();
                }
            }
        })
    };
    let upload = {
        let file_ref = file_ref.clone();
        Callback::from(move |_| {
            if let Some(input) = file_ref.cast::<HtmlInputElement>() {
                input.click();
            }
        })
    };
    let on_file = {
        let audio_ref = props.audio_ref.clone();
        let playing = props.playing.clone();
        let blocked = props.blocked.clone();
        let toast = props.toast.clone();
        let object_url = object_url.clone();
        let name = name.clone();
        let artist = artist.clone();
        let custom = custom.clone();
        let current = current.clone();
        let total = total.clone();
        let lines = lines.clone();
        let offset = offset.clone();
        let generation = generation.clone();
        Callback::from(move |e: Event| {
            let Some(input) = e.target_dyn_into::<HtmlInputElement>() else {
                return;
            };
            let file = input.files().and_then(|f| f.get(0));
            input.set_value("");
            let Some(file) = file else { return };
            if !crate::model::audio_filename(&file.name()) {
                toast.emit(
                    "Hãy chọn tệp có đuôi .mp3, .m4a, .wav, .ogg, .aac, .flac hoặc .opus.".into(),
                );
                return;
            }
            let Some(audio) = audio_ref.cast::<HtmlAudioElement>() else {
                return;
            };
            let Ok(url) = Url::create_object_url_with_blob(&file) else {
                toast.emit("Không mở được tệp này. Bài đang chọn vẫn được giữ lại.".into());
                return;
            };
            let _ = audio.pause();
            audio.set_src(&url);
            audio.load();
            if let Some(old) = object_url.borrow_mut().replace(url) {
                let _ = Url::revoke_object_url(&old);
            }
            *generation.borrow_mut() += 1;
            name.set(
                file.name()
                    .rsplit_once('.')
                    .map(|p| p.0)
                    .unwrap_or(&file.name())
                    .replace(['_', '-'], " "),
            );
            artist.set("Bài hát từ máy bạn".into());
            custom.set(true);
            current.set(0.0);
            total.set(0.0);
            lines.set(Rc::new(vec![]));
            offset.set(0.0);
            blocked.set(false);
            play_audio(audio, playing.clone(), blocked.clone());
            toast.emit("Đang đọc tệp nhạc trên máy bạn. Tệp không được tải lên mạng.".into());
        })
    };
    let restore = {
        let audio_ref = props.audio_ref.clone();
        let content = props.content.clone();
        let object_url = object_url.clone();
        let custom = custom.clone();
        let name = name.clone();
        let artist = artist.clone();
        let lines = lines.clone();
        let offset = offset.clone();
        let current = current.clone();
        let total = total.clone();
        let playing = props.playing.clone();
        let blocked = props.blocked.clone();
        let generation = generation.clone();
        Callback::from(move |_| {
            if let Some(audio) = audio_ref.cast::<HtmlAudioElement>() {
                let _ = audio.pause();
                audio.set_src(&content.music_src);
                audio.load();
                if let Some(url) = object_url.borrow_mut().take() {
                    let _ = Url::revoke_object_url(&url);
                }
                *generation.borrow_mut() += 1;
                custom.set(false);
                name.set(content.music_title.clone());
                artist.set(content.music_artist.clone());
                lines.set(Rc::new(if content.music_src == MUSIC_CONFIG.src {
                    lyrics::defaults()
                } else {
                    vec![]
                }));
                offset.set(content.lyric_offset);
                current.set(0.0);
                total.set(0.0);
                play_audio(audio, playing.clone(), blocked.clone());
            }
        })
    };
    let seek = {
        let audio_ref = props.audio_ref.clone();
        let current = current.clone();
        Callback::from(move |e: InputEvent| {
            if let (Some(input), Some(a)) = (
                e.target_dyn_into::<HtmlInputElement>(),
                audio_ref.cast::<HtmlAudioElement>(),
            ) {
                if let Ok(t) = input.value().parse::<f64>() {
                    if t.is_finite() && a.duration().is_finite() {
                        let t = t.clamp(0.0, a.duration().max(0.0));
                        a.set_current_time(t);
                        current.set(t);
                    }
                }
            }
        })
    };
    let on_volume = {
        let audio_ref = props.audio_ref.clone();
        let volume = volume.clone();
        let toast = props.toast.clone();
        Callback::from(move |e: InputEvent| {
            if let Some(input) = e.target_dyn_into::<HtmlInputElement>() {
                if let Ok(v) = input.value().parse::<f64>() {
                    let v = v.clamp(0.0, 1.0);
                    volume.set(v);
                    if let Some(a) = audio_ref.cast::<HtmlAudioElement>() {
                        a.set_volume(v);
                    }
                    if !util::store("noel-volume-v1", &v.to_string()) {
                        toast.emit("Âm lượng chỉ được giữ trong lần xem này vì trình duyệt đang chặn lưu trữ.".into());
                    }
                }
            }
        })
    };
    let import_lrc = {
        let r = lrc_ref.clone();
        Callback::from(move |_| {
            if let Some(i) = r.cast::<HtmlInputElement>() {
                i.click();
            }
        })
    };
    let on_lrc = {
        let lines = lines.clone();
        let offset = offset.clone();
        let generation = generation.clone();
        let alive = alive.clone();
        let toast = props.toast.clone();
        Callback::from(move |e: Event| {
            let Some(input) = e.target_dyn_into::<HtmlInputElement>() else {
                return;
            };
            let file = input.files().and_then(|f| f.get(0));
            input.set_value("");
            let Some(file) = file else { return };
            if file.size() > 512_000.0 {
                toast.emit("Tệp lời tối đa 500 KB.".into());
                return;
            }
            *generation.borrow_mut() += 1;
            let token = *generation.borrow();
            let generation = generation.clone();
            let alive = alive.clone();
            let lines = lines.clone();
            let offset = offset.clone();
            let toast = toast.clone();
            wasm_bindgen_futures::spawn_local(async move {
                let result = JsFuture::from(file.text()).await;
                if !*alive.borrow() || token != *generation.borrow() {
                    return;
                }
                match result
                    .ok()
                    .and_then(|s| s.as_string())
                    .ok_or_else(|| "Không đọc được tệp lời.".into())
                    .and_then(|s| lyrics::parse(&s))
                {
                    Ok(parsed) => {
                        lines.set(Rc::new(parsed));
                        offset.set(0.0);
                        toast.emit(
                            "Đã thêm lời bài hát. Bạn có thể chỉnh lệch thời gian bên dưới.".into(),
                        );
                    }
                    Err(e) => toast.emit(e),
                }
            });
        })
    };
    let on_offset = {
        let offset = offset.clone();
        Callback::from(move |e: InputEvent| {
            if let Some(i) = e.target_dyn_into::<HtmlInputElement>() {
                if let Ok(v) = i.value().parse::<f64>() {
                    if v.is_finite() {
                        offset.set(v.clamp(-30.0, 30.0));
                    }
                }
            }
        })
    };
    let retry = {
        let audio_ref = props.audio_ref.clone();
        let playing = props.playing.clone();
        let blocked = props.blocked.clone();
        Callback::from(move |_| {
            if let Some(a) = audio_ref.cast::<HtmlAudioElement>() {
                a.load();
                play_audio(a, playing.clone(), blocked.clone());
            }
        })
    };
    let index = lyrics::at(&lines, *current, *offset);
    let line_key = index
        .map(|i| format!("{}:{}", lines[i].time, lines[i].text))
        .unwrap_or_else(|| "lyric-placeholder".into());
    let max = if total.is_finite() && *total > 0.0 {
        *total
    } else {
        0.0
    };
    let cover_error = {
        let s = cover_failed.clone();
        Callback::from(move |_: Event| s.set(true))
    };
    let retry_cover = {
        let failed = cover_failed.clone();
        let attempt = cover_attempt.clone();
        Callback::from(move |_: MouseEvent| {
            failed.set(false);
            attempt.set(*attempt + 1);
        })
    };
    let open_settings = {
        let settings_ref = settings_ref.clone();
        let toast = props.toast.clone();
        Callback::from(move |_: MouseEvent| {
            if let Some(dialog) = settings_ref.cast::<HtmlDialogElement>() {
                if dialog.show_modal().is_ok() {
                    util::focus_id("close-music-settings");
                } else {
                    toast.emit("Chưa mở được tùy chọn nhạc. Bạn thử lại nhé.".into());
                }
            }
        })
    };
    let close_settings = {
        let settings_ref = settings_ref.clone();
        Callback::from(move |_: MouseEvent| {
            if let Some(dialog) = settings_ref.cast::<HtmlDialogElement>() {
                dialog.close();
            }
        })
    };
    let settings_closed = Callback::from(|_: Event| util::focus_id("open-music-settings"));
    html! {
        <>
        <aside class={classes!("music-card", if *props.playing {"is-playing"} else {"is-paused"})} aria-label="Trình phát nhạc và lời bài hát">
            {crate::art::sparkle_field(12, 5)}
            <div class={classes!("music-identity",if *cover_failed {"has-cover-error"}else{""})}>
                if !*cover_failed { <img class="album-cover" src={format!("./assets/album.jpg?try={}",*cover_attempt)} width="442" height="442" alt="Bìa đĩa nhạc Giáng sinh" onerror={cover_error}/> } else { <div class="cover-fallback" role="img" aria-label="Đĩa nhạc Noël">{"♫"}</div> }
                <div><p class="eyebrow">{"GIAI ĐIỆU BÊN CỬA SỔ"}</p><h3 id="track-name" title={(*name).clone()}>{(*name).clone()}</h3><p class="artist">{(*artist).clone()}</p>
                    <p id="audio-status" class={classes!("audio-status", if *failed { "is-error" } else { "" })} role="status">{ if *props.blocked { "Chạm phát để cho phép nhạc vang lên.".into() } else { (*status).clone() } }</p>
                </div>
                if *cover_failed {<button id="retry-cover" class="cover-retry" aria-label="Thử tải lại bìa" onclick={retry_cover}>{"↻"}</button>}
            </div>
            <div class="lyrics-viewport" aria-live="off">
                <span class="lyric-star lyric-star-one" aria-hidden="true">{"✦"}</span><span class="lyric-star lyric-star-two" aria-hidden="true">{"✧"}</span><span class="lyric-star lyric-star-three" aria-hidden="true">{"✦"}</span>
                <p class="lyric-neighbor lyric-before">{index.and_then(|i| i.checked_sub(1)).and_then(|i| lines.get(i)).map(|l| l.text.clone()).unwrap_or_default()}</p>
                <p key={line_key} class={classes!("lyric-current",if index.is_some(){"has-lyrics"}else{"is-idle"})} id="current-lyric">
                    if let Some(i) = index {
                        {lyric_tokens(&lines[i], *current - *offset)}
                    } else { {if lines.is_empty() { "Chưa có lời cho bài này. Thêm tệp lời để hát cùng nhé." } else { "Cứ để giai điệu ôm lấy bạn." }} }
                </p>
                <p class="lyric-neighbor lyric-after">{lines.get(index.map(|i| i+1).unwrap_or(0)).map(|l| l.text.clone()).unwrap_or_default()}</p>
            </div>
            <div class="music-transport">
                <button id={if *failed {"retry-audio"}else{"play-button"}} class="play-button" onclick={if *failed {retry}else{toggle}} aria-label={if *failed {"Thử tải lại nhạc"}else if *props.playing { "Tạm dừng bài hát" } else { "Phát lại bài hát từ đầu" }}>{if *failed {"↻"}else if *props.playing { "Ⅱ" } else { "▶" }}</button>
                <div class="music-timeline">
                    <label class="sr-only" for="music-seek">{"Tua bài hát"}</label>
                    <input id="music-seek" class="music-seek" type="range" min="0" max={max.to_string()} step="0.1" value={current.min(max).to_string()} disabled={max == 0.0} oninput={seek} aria-valuetext={format!("{} trên {}", format_time(*current), format_time(max))}/>
                    <div class="player-bottom"><time id="current-time">{format_time(*current)}</time><time id="total-time">{format_time(max)}</time></div>
                </div>
                <button id="open-music-settings" class="music-options-button" aria-label="Tùy chọn nhạc" aria-haspopup="dialog" onclick={open_settings}>{"⚙"}</button>
            </div>
        </aside>
        <dialog ref={settings_ref} id="music-settings-dialog" class="settings-dialog music-settings-dialog" aria-labelledby="music-settings-title" onclose={settings_closed}>
            <button id="close-music-settings" class="dialog-close" aria-label="Đóng tùy chọn nhạc" onclick={close_settings}>{"×"}</button>
            <p class="eyebrow">{"GIAI ĐIỆU CỦA BẠN"}</p><h2 id="music-settings-title">{"Tùy chọn nhạc"}</h2>
            <div class="volume-control"><label for="audio-volume">{"Âm lượng"}</label><input id="audio-volume" type="range" min="0" max="1" step="0.02" value={volume.to_string()} oninput={on_volume}/></div>
            <div class="player-actions"><button id="upload-music" class="text-button" onclick={upload}>{"Chọn bài hát ↗"}</button><button id="import-lyrics" class="text-button" onclick={import_lrc}>{"Thêm lời bài hát"}</button></div>
            if *custom { <button id="restore-music" class="text-button" onclick={restore}>{"↶ Trở lại giai điệu Noël"}</button> }
            if !lines.is_empty() { <details class="lyric-settings"><summary>{"Căn lời bài hát"}</summary><label for="lyric-offset">{"Lệch thời gian (giây; số âm hiện sớm hơn)"}</label><input id="lyric-offset" type="number" min="-30" max="30" step="0.1" value={offset.to_string()} oninput={on_offset}/><p>{"Lời mặc định theo mốc câu, chưa căn nghe lại. Từng từ chỉ sáng khi tệp lời có mốc thời gian riêng."}</p></details> }
            <details class="noel-playlist">
                <summary>{format!("Noel Việt · {} gợi ý cho mùa lễ 2026", NOEL_TRACKS.len())}</summary>
                <p class="noel-playlist-note">{"Gợi ý nhạc trẻ và ca khúc quen thuộc cho mùa lễ 2026; chưa có dữ liệu xác nhận xếp hạng cuối năm. Nút Nghe mở kết quả tìm kiếm YouTube ở tab mới, không đổi bài trong thiệp. Muốn nghe trong thiệp, chọn tệp nhạc bạn có quyền sử dụng bằng nút Chọn bài hát. Mỗi lần bấm phát sẽ bắt đầu từ giây 0."}</p>
                <ol class="noel-tracklist">
                    {for NOEL_TRACKS.iter().enumerate().map(|(i, track)| html! {
                        <li>
                            <span class="track-number">{format!("{:02}", i + 1)}</span>
                            <div class="track-copy">
                                <strong>{track.title}</strong>
                                <small>{format!("{} · {}", track.artist, track.year)}</small>
                                <em>{track.tag}</em>
                                <p>{track.note}</p>
                            </div>
                            <a class="track-link" href={youtube_search(track.query)} target="_blank" rel="noopener noreferrer" aria-label={format!("Nghe {} trên YouTube", track.title)}>{"Nghe ↗"}</a>
                        </li>
                    })}
                </ol>
                <a class="noel-playlist-all" href={youtube_search("nhạc Giáng sinh Việt Nam 2026 official")} target="_blank" rel="noopener noreferrer">{"Tìm thêm nhạc Noel Việt ↗"}</a>
            </details>
            <input ref={file_ref} id="audio-file" type="file" accept="audio/*,.mp3,.m4a,.wav,.ogg,.aac,.flac,.opus" hidden={true} onchange={on_file}/>
            <input ref={lrc_ref} id="lyrics-file" type="file" accept=".lrc,.txt,text/plain" hidden={true} onchange={on_lrc}/>
        </dialog>
        </>
    }
}

fn youtube_search(query: &str) -> String {
    format!(
        "https://www.youtube.com/results?search_query={}",
        crate::config::escape(query)
    )
}

fn a_add(
    audio: &Option<HtmlAudioElement>,
    event: &str,
    listener: &Closure<dyn FnMut(Event)>,
) -> bool {
    audio.as_ref().is_some_and(|a| {
        a.add_event_listener_with_callback(event, listener.as_ref().unchecked_ref())
            .is_ok()
    })
}
