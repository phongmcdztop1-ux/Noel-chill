use crate::{
    config::Content,
    lyrics,
    model::{format_time, MUSIC_CONFIG, NOEL_TRACKS},
    util,
};
use gloo_timers::callback::Interval;
use std::cell::RefCell;
use std::rc::Rc;
use wasm_bindgen::{prelude::*, JsCast};
use wasm_bindgen_futures::JsFuture;
use web_sys::{
    Event, HtmlAudioElement, HtmlDialogElement, HtmlElement, HtmlInputElement, InputEvent,
    KeyboardEvent, Url,
};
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

/// `player.css` ships inside the WASM bundle and is injected once, before the
/// player first paints. Keeping it idempotent lets index.html also link the file.
fn ensure_player_css() {
    let Some(doc) = util::window().and_then(|w| w.document()) else {
        return;
    };
    if doc.get_element_by_id("noel-player-css").is_some() {
        return;
    }
    let Ok(style) = doc.create_element("style") else {
        return;
    };
    let _ = style.set_attribute("id", "noel-player-css");
    style.set_text_content(Some(include_str!("../player.css")));
    if let Some(head) = doc.head() {
        let _ = head.append_child(&style);
    }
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

fn icon_play() -> Html {
    html! { <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M8 5.4v13.2L19 12Z" fill="currentColor"/></svg> }
}

fn icon_pause() -> Html {
    html! { <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="7" y="5.5" width="3.4" height="13" rx="1.2" fill="currentColor"/><rect x="13.6" y="5.5" width="3.4" height="13" rx="1.2" fill="currentColor"/></svg> }
}

fn icon_retry() -> Html {
    html! { <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M19 12a7 7 0 1 1-2.05-4.95" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M19.2 4.6v4.2h-4.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg> }
}

fn icon_sliders() -> Html {
    html! { <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 7h8M18 7h2M4 12h3M11 12h9M4 17h10M19 17h1"/><circle cx="15" cy="7" r="2.2"/><circle cx="8.6" cy="12" r="2.2"/><circle cx="16.4" cy="17" r="2.2"/></g></svg> }
}

fn icon_playlist() -> Html {
    html! { <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 7h9M4 12h7M4 17h5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M15.6 16.5V7.1l4.1-1.1v8.7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="13.9" cy="16.7" r="1.9" fill="currentColor"/><circle cx="18" cy="14.7" r="1.9" fill="currentColor"/></svg> }
}

fn icon_search() -> Html {
    html! { <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="11" cy="11" r="6.2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="m16 16 4 4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg> }
}

fn youtube_search(query: &str) -> String {
    format!(
        "https://www.youtube.com/results?search_query={}",
        crate::config::escape(query)
    )
}

/// Lowercase + strip Vietnamese diacritics so "noel" finds "Noël"-style titles
/// and "giang sinh" finds "Giáng Sinh" without any extra crate.
fn fold(input: &str) -> String {
    let mut out = String::with_capacity(input.len());
    for ch in input.chars() {
        let lower = ch.to_lowercase().next().unwrap_or(ch);
        let base = match lower {
            'à' | 'á' | 'ả' | 'ã' | 'ạ' | 'ă' | 'ằ' | 'ắ' | 'ẳ' | 'ẵ' | 'ặ' | 'â' | 'ầ' | 'ấ'
            | 'ẩ' | 'ẫ' | 'ậ' => 'a',
            'è' | 'é' | 'ẻ' | 'ẽ' | 'ẹ' | 'ê' | 'ề' | 'ế' | 'ể' | 'ễ' | 'ệ' => {
                'e'
            }
            'ì' | 'í' | 'ỉ' | 'ĩ' | 'ị' => 'i',
            'ò' | 'ó' | 'ỏ' | 'õ' | 'ọ' | 'ô' | 'ồ' | 'ố' | 'ổ' | 'ỗ' | 'ộ' | 'ơ' | 'ờ' | 'ớ'
            | 'ở' | 'ỡ' | 'ợ' => 'o',
            'ù' | 'ú' | 'ủ' | 'ũ' | 'ụ' | 'ư' | 'ừ' | 'ứ' | 'ử' | 'ữ' | 'ự' => {
                'u'
            }
            'ỳ' | 'ý' | 'ỷ' | 'ỹ' | 'ỵ' => 'y',
            'đ' => 'd',
            other => other,
        };
        out.push(base);
    }
    out
}

fn track_matches(
    track: &crate::model::NoelTrack,
    tokens: &[String],
    tag: Option<&'static str>,
) -> bool {
    if let Some(active) = tag {
        if track.tag != active {
            return false;
        }
    }
    if tokens.is_empty() {
        return true;
    }
    let hay = format!(
        "{} {} {} {} {}",
        fold(track.title),
        fold(track.artist),
        fold(track.tag),
        fold(track.year),
        fold(track.note)
    );
    tokens.iter().all(|token| hay.contains(token.as_str()))
}

fn radio_matches(track: &crate::radio::RadioTrack, tokens: &[String]) -> bool {
    if tokens.is_empty() {
        return true;
    }
    let hay = format!(
        "{} {} {}",
        fold(track.title),
        fold(track.artist),
        fold(track.license)
    );
    tokens.iter().all(|token| hay.contains(token.as_str()))
}

fn drawer_track_links(dialog: &HtmlDialogElement) -> Vec<HtmlElement> {
    let Ok(nodes) = dialog.query_selector_all(".noel-tracklist .track-link") else {
        return Vec::new();
    };
    (0..nodes.length())
        .filter_map(|i| nodes.item(i))
        .filter_map(|node| node.dyn_into::<HtmlElement>().ok())
        .collect()
}

#[derive(Properties, PartialEq)]
struct PlaylistDialogProps {
    dialog_ref: NodeRef,
    search_ref: NodeRef,
    on_play: Callback<usize>,
}

/// Playlist drawer. It renders once and keeps its own filter state, so the
/// player's 100 ms timeline ticks never rebuild or re-diff the 40+ track list.
#[function_component]
fn PlaylistDialog(props: &PlaylistDialogProps) -> Html {
    let query = use_state(String::new);
    let active_tag = use_state(|| None::<&'static str>);
    let library = use_state_eq(|| false);
    let needle = fold(&query);
    let selected = *active_tag;
    let open_library = *library;

    let filtered = use_memo(
        (needle, selected, open_library),
        |(needle, tag, open_library)| {
            let tokens: Vec<String> = needle.split_whitespace().map(str::to_string).collect();
            if *open_library {
                (0..crate::radio::TRACKS.len())
                    .filter(|&i| radio_matches(&crate::radio::TRACKS[i], &tokens))
                    .collect::<Vec<usize>>()
            } else {
                NOEL_TRACKS
                    .iter()
                    .enumerate()
                    .filter_map(|(i, track)| track_matches(track, &tokens, *tag).then_some(i))
                    .collect::<Vec<usize>>()
            }
        },
    );
    let tags = use_memo((), |_| {
        let mut out: Vec<&'static str> = Vec::new();
        for track in NOEL_TRACKS {
            if !out.contains(&track.tag) {
                out.push(track.tag);
            }
        }
        out
    });

    let on_search = {
        let query = query.clone();
        Callback::from(move |e: InputEvent| {
            if let Some(input) = e.target_dyn_into::<HtmlInputElement>() {
                query.set(input.value());
            }
        })
    };
    let clear = {
        let query = query.clone();
        let active_tag = active_tag.clone();
        Callback::from(move |_: MouseEvent| {
            query.set(String::new());
            active_tag.set(None);
            // The clear button disappears with the empty state; keep focus in the drawer.
            util::focus_id("playlist-search");
        })
    };
    // Arrow keys walk the result links; ArrowDown from search enters the list and
    // ArrowUp from the first result returns to search. Tab and Enter stay native.
    let on_keydown = {
        let dialog_ref = props.dialog_ref.clone();
        Callback::from(move |e: KeyboardEvent| {
            if e.alt_key() || e.ctrl_key() || e.meta_key() || e.is_composing() {
                return;
            }
            let Some(dialog) = dialog_ref.cast::<HtmlDialogElement>() else {
                return;
            };
            let links = drawer_track_links(&dialog);
            if links.is_empty() {
                return;
            }
            let active = util::window()
                .and_then(|w| w.document())
                .and_then(|d| d.active_element());
            let in_search = active.as_ref().is_some_and(|a| a.id() == "playlist-search");
            let current = active.as_ref().and_then(|a| {
                links
                    .iter()
                    .position(|link| link.is_same_node(Some(a.as_ref())))
            });
            let focus_search = || {
                util::focus_id("playlist-search");
            };
            match e.key().as_str() {
                "ArrowDown" => match current {
                    Some(i) if i + 1 < links.len() => {
                        e.prevent_default();
                        let _ = links[i + 1].focus();
                    }
                    None if in_search => {
                        e.prevent_default();
                        let _ = links[0].focus();
                    }
                    _ => {}
                },
                "ArrowUp" => match current {
                    Some(0) => {
                        e.prevent_default();
                        focus_search();
                    }
                    Some(i) => {
                        e.prevent_default();
                        let _ = links[i - 1].focus();
                    }
                    None => {}
                },
                "Home" if current.is_some() => {
                    e.prevent_default();
                    let _ = links[0].focus();
                }
                "End" if current.is_some() => {
                    e.prevent_default();
                    let _ = links[links.len() - 1].focus();
                }
                _ => {}
            }
        })
    };
    // A click that lands on the <dialog> itself (the ::backdrop area) closes the drawer.
    let on_backdrop = {
        let dialog_ref = props.dialog_ref.clone();
        Callback::from(move |e: MouseEvent| {
            let Some(dialog) = dialog_ref.cast::<HtmlDialogElement>() else {
                return;
            };
            if let Some(target) = e.target() {
                if js_sys::Object::is(target.as_ref(), dialog.as_ref()) {
                    dialog.close();
                }
            }
        })
    };
    let close = {
        let dialog_ref = props.dialog_ref.clone();
        Callback::from(move |_: MouseEvent| {
            if let Some(dialog) = dialog_ref.cast::<HtmlDialogElement>() {
                dialog.close();
            }
        })
    };
    let closed = {
        let query = query.clone();
        let active_tag = active_tag.clone();
        let library = library.clone();
        Callback::from(move |_: Event| {
            // Reopening always starts from the full, unfiltered notebook.
            query.set(String::new());
            active_tag.set(None);
            library.set(false);
            // Native <dialog> fires close for the × button, ESC and backdrop paths.
            util::focus_id("open-playlist");
        })
    };
    let show_suggestions = {
        let library = library.clone();
        let active_tag = active_tag.clone();
        Callback::from(move |_: MouseEvent| {
            library.set(false);
            active_tag.set(None);
        })
    };
    let show_library = {
        let library = library.clone();
        let active_tag = active_tag.clone();
        Callback::from(move |_: MouseEvent| {
            library.set(true);
            active_tag.set(None);
        })
    };

    let total = if *library {
        crate::radio::TRACKS.len()
    } else {
        NOEL_TRACKS.len()
    };
    let shown = filtered.len();
    let cleared = query.is_empty() && selected.is_none();

    html! {
        <dialog ref={props.dialog_ref.clone()} id="playlist-dialog" class="playlist-dialog" aria-labelledby="playlist-title" onclose={closed} onclick={on_backdrop} onkeydown={on_keydown}>
            <div class="noel-playlist">
                <header class="mp-playlist-head">
                    <p class="eyebrow">{if *library {"KHO NHẠC MỞ"} else {"SỔ GIAI ĐIỆU"}}</p>
                    <h2 id="playlist-title">{if *library {"Bản thu giấy phép mở"} else {"Noel Việt cho mùa lễ 2026"}}</h2>
                    <p class="playlist-sub">
                        {if *library {
                            format!("{} bản thu Creative Commons và Public domain từ Wikimedia Commons · ghi rõ tác giả và giấy phép.", crate::radio::TRACKS.len())
                        } else {
                            format!("{} gợi ý nghe cho mùa lễ 2026 · tuyển chọn thủ công, không phải bảng xếp hạng.", NOEL_TRACKS.len())
                        }}
                    </p>
                    <button id="close-playlist" class="dialog-close" type="button" aria-label="Đóng sổ giai điệu" onclick={close}>{"×"}</button>
                </header>
                <div class="mp-playlist-tools">
                    <div class="playlist-sources" role="group" aria-label="Chọn nguồn nhạc">
                        <button id="playlist-suggestions" type="button" class="mp-source" aria-pressed={(!*library).to_string()} onclick={show_suggestions}>{format!("Gợi ý nghe · {}", NOEL_TRACKS.len())}</button>
                        <button id="playlist-library" type="button" class="mp-source" aria-pressed={(*library).to_string()} onclick={show_library}>{format!("Kho nhạc mở · {}", crate::radio::TRACKS.len())}</button>
                    </div>
                    <label class="mp-search">
                        <span class="sr-only">{"Tìm bài hát, ca sĩ hoặc nhãn"}</span>
                        {icon_search()}
                        <input id="playlist-search" ref={props.search_ref.clone()} type="search" value={(*query).clone()} oninput={on_search} placeholder={if *library {"Tìm bản thu, nghệ sĩ hoặc giấy phép…"} else {"Tìm bài hát, ca sĩ hoặc nhãn…"}} autocomplete="off" spellcheck="false" aria-controls="noel-tracklist"/>
                    </label>
                    if !*library {
                        <div class="playlist-tags" role="group" aria-label="Lọc theo nhãn">
                            <button type="button" class="mp-tag" aria-pressed={selected.is_none().to_string()} onclick={{
                                let active_tag = active_tag.clone();
                                Callback::from(move |_: MouseEvent| active_tag.set(None))
                            }}>{"Tất cả"}</button>
                            {for tags.iter().copied().map(|tag| {
                                let pressed = selected == Some(tag);
                                let active_tag = active_tag.clone();
                                let onclick = Callback::from(move |_: MouseEvent| active_tag.set(Some(tag)));
                                html! {
                                    <button type="button" class="mp-tag" aria-pressed={pressed.to_string()} onclick={onclick}>{tag}</button>
                                }
                            })}
                        </div>
                    }
                    <p id="playlist-count" class="playlist-count" role="status" aria-live="polite" aria-atomic="true">
                        {if cleared {
                            if *library { format!("{} bản thu giấy phép mở", crate::radio::TRACKS.len()) } else { format!("{} gợi ý cho mùa lễ 2026", NOEL_TRACKS.len()) }
                        } else {
                            format!("Hiển thị {shown} / {total} {}", if *library {"bản thu"} else {"gợi ý"})
                        }}
                    </p>
                </div>
                if filtered.is_empty() {
                    <div id="playlist-empty" class="playlist-empty" role="status">
                        <p>{if *library {"Chưa tìm thấy bản thu nào khớp. Thử tên bài, tác giả hoặc giấy phép khác nhé."} else {"Chưa tìm thấy giai điệu nào khớp với lời bạn tìm. Thử một từ khóa khác, hoặc để sổ gợi ý vài bài nhé."}}</p>
                        <button type="button" id="clear-playlist-filter" class="mp-clear" onclick={clear}>{"Xóa bộ lọc"}</button>
                    </div>
                } else if *library {
                    <ol id="noel-tracklist" class="noel-tracklist noel-tracklist-library" aria-label="Kho nhạc mở phát ngay">
                        {for filtered.iter().copied().map(|i| {
                            let track = &crate::radio::TRACKS[i];
                            let dialog_ref = props.dialog_ref.clone();
                            let on_play = props.on_play.clone();
                            let play = Callback::from(move |_: MouseEvent| {
                                on_play.emit(i);
                                if let Some(dialog) = dialog_ref.cast::<HtmlDialogElement>() {
                                    dialog.close();
                                }
                            });
                            html! {
                                <li>
                                    <span class="track-number" aria-hidden="true">{format!("{:03}", i + 1)}</span>
                                    <div class="track-copy">
                                        <strong>{track.title}</strong>
                                        <small>{track.artist}</small>
                                        <em>{track.license}</em>
                                        <p class="track-radio-meta">
                                            <a class="track-source" href={track.license_url} target="_blank" rel="noopener noreferrer">{"Giấy phép ↗"}</a>
                                            {" · "}
                                            <a class="track-source" href={track.source_url} target="_blank" rel="noopener noreferrer">{"Nguồn Wikimedia Commons ↗"}</a>
                                        </p>
                                    </div>
                                    <button type="button" class="track-link radio-play" onclick={play} aria-label={format!("Phát {} — {} ({})", track.title, track.artist, track.license)}>{"Phát ▶"}</button>
                                </li>
                            }
                        })}
                    </ol>
                } else {
                    <ol id="noel-tracklist" class="noel-tracklist" aria-label="Gợi ý nhạc Noel">
                        {for filtered.iter().copied().map(|i| {
                            let track = &NOEL_TRACKS[i];
                            html! {
                                <li>
                                    <span class="track-number" aria-hidden="true">{format!("{:02}", i + 1)}</span>
                                    <div class="track-copy">
                                        <strong>{track.title}</strong>
                                        <small>{format!("{} · {}", track.artist, track.year)}</small>
                                        <em>{track.tag}</em>
                                        <p>{track.note}</p>
                                    </div>
                                    <a class="track-link" href={youtube_search(track.query)} target="_blank" rel="noopener noreferrer" aria-label={format!("Nghe {} — {} trên YouTube (mở tab mới)", track.title, track.artist)}>{"Nghe ↗"}</a>
                                </li>
                            }
                        })}
                    </ol>
                }
                <footer class="mp-playlist-foot">
                    {if *library {
                        html! { <p class="noel-playlist-note">{format!("{} bản thu do cộng đồng Wikimedia Commons chia sẻ theo giấy phép Creative Commons hoặc Public domain. Nút Phát truyền trực tiếp từ Wikimedia Commons nên cần mạng; tác giả và giấy phép được ghi ngay dưới mỗi bài. Khi phát bản thu từ kho, bài sẽ thay cho giai điệu đang nghe trong thiệp và có thể quay lại giai điệu Noel trong Tùy chỉnh.", crate::radio::TRACKS.len())}</p> }
                    } else {
                        html! { <p class="noel-playlist-note">{"Danh sách gợi ý nghe, không phải bảng xếp hạng. Nút Nghe mở tìm kiếm YouTube ở tab mới và không đổi bài đang phát trong thiệp; kết quả có thể là bản cover. Muốn nghe ngay trong thiệp, hãy chọn tệp nhạc bạn có quyền sử dụng trong Tùy chỉnh hoặc mở Kho nhạc mở. Mỗi lần bấm phát, bài trong thiệp bắt đầu lại từ giây 0."}</p> }
                    }}
                    {if *library {
                        html! { <a class="noel-playlist-all" href="https://commons.wikimedia.org/wiki/Category:Audio_files_of_Christmas_carols" target="_blank" rel="noopener noreferrer">{"Khám phá thêm trên Wikimedia Commons ↗"}</a> }
                    } else {
                        html! { <a class="noel-playlist-all" href={youtube_search("nhạc Giáng sinh Việt Nam 2026 official")} target="_blank" rel="noopener noreferrer">{"Tìm thêm nhạc Noel Việt ↗"}</a> }
                    }}
                </footer>
            </div>
        </dialog>
    }
}

#[derive(Properties, PartialEq)]
pub struct PlayerProps {
    pub audio_ref: NodeRef,
    pub playing: UseStateHandle<bool>,
    pub blocked: UseStateHandle<bool>,
    pub content: Rc<Content>,
    pub toast: Callback<String>,
    /// Shared with Room: set while stepping outside so the garden keeps the
    /// music playing instead of the player cleanup pausing it on unmount.
    #[prop_or_default]
    pub keep_audio: Rc<RefCell<bool>>,
}

#[function_component]
pub fn Player(props: &PlayerProps) -> Html {
    let _css = use_state_eq(|| {
        ensure_player_css();
        true
    });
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
    let playlist_ref = use_node_ref();
    let search_ref = use_node_ref();
    let cover_failed = use_state_eq(|| false);
    let cover_attempt = use_state_eq(|| 0_u32);
    let configured_source = use_mut_ref(|| props.content.music_src.clone());
    let first_content_effect = use_mut_ref(|| true);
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
        let settings_ref = settings_ref.clone();
        let playlist_ref = playlist_ref.clone();
        let keep_audio = props.keep_audio.clone();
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
                // Any open player dialog is dismissed with the card on navigation.
                for dialog_ref in [&settings_ref, &playlist_ref] {
                    if let Some(dialog) = dialog_ref.cast::<HtmlDialogElement>() {
                        if dialog.open() {
                            dialog.close();
                        }
                    }
                }
                let keep = *keep_audio.borrow();
                if let Some(a) = audio {
                    for (event, listener) in listeners {
                        let _ = a.remove_event_listener_with_callback(
                            event,
                            listener.as_ref().unchecked_ref(),
                        );
                    }
                    if !keep {
                        let _ = a.pause();
                        // Release local media before revoking its URL; the next visit starts from configured music.
                        a.set_src(&configured_source.borrow());
                        a.load();
                    }
                }
                if !keep {
                    if let Some(url) = object_url.borrow_mut().take() {
                        let _ = Url::revoke_object_url(&url);
                    }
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
        let first_content_effect = first_content_effect.clone();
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
                    // Returning from the garden remounts the player: a local file may
                    // still be playing from its blob URL. Keep it going on that first
                    // run only; later content edits (settings, another file) replace it.
                    let first = *first_content_effect.borrow();
                    *first_content_effect.borrow_mut() = false;
                    let current_src = audio.get_attribute("src").unwrap_or_default();
                    if first
                        && current_src.starts_with("blob:")
                        && !audio.paused()
                        && audio.error().is_none()
                    {
                        custom.set(true);
                        name.set(
                            audio
                                .get_attribute("data-local-name")
                                .unwrap_or_else(|| "Bài hát từ máy bạn".into()),
                        );
                        artist.set("Bài hát từ máy bạn".into());
                        lines.set(Rc::new(vec![]));
                        offset.set(0.0);
                        return;
                    }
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
            let local_name = file
                .name()
                .rsplit_once('.')
                .map(|p| p.0)
                .unwrap_or(&file.name())
                .replace(['_', '-'], " ");
            let _ = audio.set_attribute("data-local-name", &local_name);
            name.set(local_name);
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
    let progress = if max > 0.0 {
        ((*current).clamp(0.0, max) / max * 100.0).clamp(0.0, 100.0)
    } else {
        0.0
    };
    let cover_error = {
        let s = cover_failed.clone();
        Callback::from(move |_: Event| s.set(true))
    };
    let cover_loaded = {
        let s = cover_failed.clone();
        Callback::from(move |_: Event| s.set(false))
    };
    let retry_cover = {
        let failed = cover_failed.clone();
        let attempt = cover_attempt.clone();
        Callback::from(move |_: MouseEvent| {
            failed.set(false);
            attempt.set((*attempt).wrapping_add(1));
        })
    };
    let open_settings = {
        let settings_ref = settings_ref.clone();
        let toast = props.toast.clone();
        Callback::from(move |_: MouseEvent| {
            if let Some(dialog) = settings_ref.cast::<HtmlDialogElement>() {
                if dialog.open() {
                    return;
                }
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
    let open_playlist = {
        let playlist_ref = playlist_ref.clone();
        let search_ref = search_ref.clone();
        let toast = props.toast.clone();
        Callback::from(move |_: MouseEvent| {
            if let Some(dialog) = playlist_ref.cast::<HtmlDialogElement>() {
                if dialog.open() {
                    return;
                }
                if dialog.show_modal().is_ok() {
                    if let Some(input) = search_ref.cast::<HtmlInputElement>() {
                        let _ = input.focus();
                    } else {
                        util::focus_id("close-playlist");
                    }
                } else {
                    toast.emit("Chưa mở được sổ giai điệu. Bạn thử lại nhé.".into());
                }
            }
        })
    };
    let play_radio = {
        let audio_ref = props.audio_ref.clone();
        let playing = props.playing.clone();
        let blocked = props.blocked.clone();
        let name = name.clone();
        let artist = artist.clone();
        let custom = custom.clone();
        let lines = lines.clone();
        let offset = offset.clone();
        let current = current.clone();
        let total = total.clone();
        let object_url = object_url.clone();
        let generation = generation.clone();
        let toast = props.toast.clone();
        Callback::from(move |index: usize| {
            let Some(track) = crate::radio::TRACKS.get(index) else {
                return;
            };
            let Some(audio) = audio_ref.cast::<HtmlAudioElement>() else {
                return;
            };
            let _ = audio.pause();
            audio.set_src(track.audio_url);
            audio.load();
            if let Some(url) = object_url.borrow_mut().take() {
                let _ = Url::revoke_object_url(&url);
            }
            *generation.borrow_mut() += 1;
            name.set(track.title.to_string());
            artist.set(format!("{} · {}", track.artist, track.license));
            custom.set(true);
            lines.set(Rc::new(vec![]));
            offset.set(0.0);
            current.set(0.0);
            total.set(0.0);
            blocked.set(false);
            play_audio(audio, playing.clone(), blocked.clone());
            toast.emit(format!(
                "Đang phát bản thu giấy phép mở: {} — {} ({}).",
                track.title, track.artist, track.license
            ));
        })
    };
    let heading_label = if artist.trim().is_empty() {
        (*name).clone()
    } else {
        format!("{} — {}", *name, *artist)
    };
    html! {
        <>
        <aside class={classes!("music-card", if *props.playing {"is-playing"} else {"is-paused"})} aria-label="Trình phát nhạc và lời bài hát">
            {crate::art::sparkle_field(12, 5)}
            <div class={classes!("music-identity", if *cover_failed {"has-cover-error"} else {""})}>
                if !*cover_failed { <img class="album-cover" src={format!("./assets/album.jpg?try={}",*cover_attempt)} width="442" height="442" alt="Bìa đĩa nhạc Giáng sinh" onload={cover_loaded} onerror={cover_error}/> } else { <div class="cover-fallback" role="img" aria-label="Đĩa nhạc Noël">{"♫"}</div> }
                <div>
                    <p class="eyebrow mp-now-label"><span class="mp-now-dot" aria-hidden="true"></span>{"Đang phát"}</p>
                    <h3 id="track-name" title={(*name).clone()} aria-label={heading_label}>{(*name).clone()}</h3>
                    <p class="artist" title={(*artist).clone()}>{(*artist).clone()}</p>
                    <p id="audio-status" class={classes!("audio-status", if *failed { "is-error" } else { "" })} role="status" aria-live="polite" aria-atomic="true">{ if *props.blocked { "Chạm phát để cho phép nhạc vang lên.".into() } else { (*status).clone() } }</p>
                </div>
                <button id="open-playlist" class="mp-playlist-button" type="button" aria-label={format!("Mở sổ giai điệu, {} gợi ý nhạc Noel", NOEL_TRACKS.len())} aria-haspopup="dialog" aria-controls="playlist-dialog" title="Sổ giai điệu" onclick={open_playlist}>{icon_playlist()}</button>
                if *cover_failed {<button id="retry-cover" class="cover-retry" type="button" aria-label="Thử tải lại bìa" onclick={retry_cover}>{"↻"}</button>}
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
                <button id={if *failed {"retry-audio"}else{"play-button"}} class="play-button" type="button" onclick={if *failed {retry}else{toggle}} aria-label={if *failed {"Thử tải lại nhạc"}else if *props.playing { "Tạm dừng bài hát" } else { "Phát lại bài hát từ đầu" }}>{if *failed {icon_retry()}else if *props.playing { icon_pause() } else { icon_play() }}</button>
                <div class="music-timeline">
                    <label class="sr-only" for="music-seek">{"Tua bài hát"}</label>
                    <input id="music-seek" class="music-seek" type="range" min="0" max={max.to_string()} step="0.1" value={current.min(max).to_string()} disabled={max == 0.0} oninput={seek} style={format!("--mp-progress:{progress:.2}%")} aria-valuetext={format!("{} trên {}", format_time(*current), format_time(max))}/>
                    <div class="player-bottom"><time id="current-time">{format_time(*current)}</time><time id="total-time">{format_time(max)}</time></div>
                </div>
                <button id="open-music-settings" class="music-options-button" type="button" aria-label="Tùy chỉnh nhạc" aria-haspopup="dialog" aria-controls="music-settings-dialog" onclick={open_settings}>{icon_sliders()}</button>
            </div>
        </aside>
        <dialog ref={settings_ref} id="music-settings-dialog" class="settings-dialog music-settings-dialog" aria-labelledby="music-settings-title" onclose={settings_closed}>
            <div class="mp-dialog-head">
                <p class="eyebrow">{"GIAI ĐIỆU CỦA BẠN"}</p>
                <h2 id="music-settings-title">{"Tùy chỉnh nhạc"}</h2>
            </div>
            <button id="close-music-settings" class="dialog-close" type="button" aria-label="Đóng tùy chỉnh nhạc" onclick={close_settings}>{"×"}</button>
            <p class="mp-dialog-lead">{"Chọn âm lượng vừa tai, hoặc mang theo một giai điệu của riêng bạn. Tệp trên máy chỉ được đọc ngay tại trình duyệt, không gửi đi đâu cả."}</p>
            <div class="volume-control">
                <div class="mp-volume-head"><label for="audio-volume">{"Âm lượng"}</label><span class="mp-volume-value" aria-hidden="true">{format!("{}%", (*volume * 100.0).round() as i32)}</span></div>
                <input id="audio-volume" type="range" min="0" max="1" step="0.02" value={volume.to_string()} oninput={on_volume} aria-valuetext={format!("{} phần trăm", (*volume * 100.0).round() as i32)}/>
            </div>
            <details class="mp-customize" open={true}>
                <summary>{"Tùy chỉnh"}</summary>
                <div class="player-actions">
                    <button id="upload-music" class="text-button mp-action" type="button" onclick={upload}><span>{"Chọn bài hát từ máy"}</span><span aria-hidden="true">{"↗"}</span></button>
                    <button id="import-lyrics" class="text-button mp-action" type="button" onclick={import_lrc}><span>{"Thêm lời bài hát (.lrc)"}</span><span aria-hidden="true">{"↗"}</span></button>
                </div>
                if *custom { <button id="restore-music" class="text-button mp-action mp-restore" type="button" onclick={restore}>{"↶ Trở lại giai điệu Noel"}</button> }
                if !lines.is_empty() { <details class="lyric-settings"><summary>{"Căn lời bài hát"}</summary><label for="lyric-offset">{"Lệch thời gian (giây; số âm hiện sớm hơn)"}</label><input id="lyric-offset" type="number" min="-30" max="30" step="0.1" value={offset.to_string()} oninput={on_offset}/><p>{"Lời mặc định theo mốc câu, chưa căn nghe lại. Từng từ chỉ sáng khi tệp lời có mốc thời gian riêng."}</p></details> }
            </details>
            <input ref={file_ref} id="audio-file" type="file" accept="audio/*,.mp3,.m4a,.wav,.ogg,.aac,.flac,.opus" hidden={true} onchange={on_file}/>
            <input ref={lrc_ref} id="lyrics-file" type="file" accept=".lrc,.txt,text/plain" hidden={true} onchange={on_lrc}/>
        </dialog>
        <PlaylistDialog dialog_ref={playlist_ref} search_ref={search_ref} on_play={play_radio} />
        </>
    }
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
