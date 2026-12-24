use super::{
    catalog::youtube_search,
    icons::icon_search,
    playlist::PlaylistState,
    playlist_filters::{self, FilterHandlers},
    playlist_navigation::{self, NavigationHandlers},
};
use crate::model::NOEL_TRACKS;
use yew::prelude::*;

pub(super) fn render(
    state: &PlaylistState,
    filtered: &[usize],
    tags: &[&'static str],
    filters: FilterHandlers,
    navigation: NavigationHandlers,
) -> Html {
    let FilterHandlers {
        on_search,
        clear,
        closed,
        show_suggestions,
        show_library,
    } = filters;
    let NavigationHandlers {
        on_keydown,
        on_backdrop,
        close,
    } = navigation;
    let selected = *state.active_tag;
    let open_library = *state.library;
    let total = if open_library {
        crate::radio::TRACKS.len()
    } else {
        NOEL_TRACKS.len()
    };
    let shown = filtered.len();
    let cleared = state.query.is_empty() && selected.is_none();

    html! {
        <dialog ref={state.dialog_ref.clone()} id="playlist-dialog" class="playlist-dialog" aria-labelledby="playlist-title" onclose={closed} onclick={on_backdrop} onkeydown={on_keydown}>
            <div class="noel-playlist">
                <header class="mp-playlist-head">
                    <p class="eyebrow">{if open_library {"KHO NHẠC MỞ"} else {"SỔ GIAI ĐIỆU"}}</p>
                    <h2 id="playlist-title">{if open_library {"Bản thu giấy phép mở"} else {"Noel Việt cho mùa lễ 2026"}}</h2>
                    <p class="playlist-sub">
                        {if open_library {
                            format!("{} bản thu Creative Commons và Public domain từ Wikimedia Commons · ghi rõ tác giả và giấy phép.", crate::radio::TRACKS.len())
                        } else {
                            format!("{} gợi ý nghe cho mùa lễ 2026 · tuyển chọn thủ công, không phải bảng xếp hạng.", NOEL_TRACKS.len())
                        }}
                    </p>
                    <button id="close-playlist" class="dialog-close" type="button" aria-label="Đóng sổ giai điệu" onclick={close}>{"×"}</button>
                </header>
                <div class="mp-playlist-tools">
                    <div class="playlist-sources" role="group" aria-label="Chọn nguồn nhạc">
                        <button id="playlist-suggestions" type="button" class="mp-source" aria-pressed={(!open_library).to_string()} onclick={show_suggestions}>{format!("Gợi ý nghe · {}", NOEL_TRACKS.len())}</button>
                        <button id="playlist-library" type="button" class="mp-source" aria-pressed={open_library.to_string()} onclick={show_library}>{format!("Kho nhạc mở · {}", crate::radio::TRACKS.len())}</button>
                    </div>
                    <label class="mp-search">
                        <span class="sr-only">{"Tìm bài hát, ca sĩ hoặc nhãn"}</span>
                        {icon_search()}
                        <input id="playlist-search" ref={state.search_ref.clone()} type="search" value={(*state.query).clone()} oninput={on_search} placeholder={if open_library {"Tìm bản thu, nghệ sĩ hoặc giấy phép…"} else {"Tìm bài hát, ca sĩ hoặc nhãn…"}} autocomplete="off" spellcheck="false" aria-controls="noel-tracklist"/>
                    </label>
                    if !open_library {
                        <div class="playlist-tags" role="group" aria-label="Lọc theo nhãn">
                            <button type="button" class="mp-tag" aria-pressed={selected.is_none().to_string()} onclick={playlist_filters::tag_click(state, None)}>{"Tất cả"}</button>
                            {for tags.iter().copied().map(|tag| {
                                let pressed = selected == Some(tag);
                                let onclick = playlist_filters::tag_click(state, Some(tag));
                                html! {
                                    <button type="button" class="mp-tag" aria-pressed={pressed.to_string()} onclick={onclick}>{tag}</button>
                                }
                            })}
                        </div>
                    }
                    <p id="playlist-count" class="playlist-count" role="status" aria-live="polite" aria-atomic="true">
                        {if cleared {
                            if open_library { format!("{} bản thu giấy phép mở", crate::radio::TRACKS.len()) } else { format!("{} gợi ý cho mùa lễ 2026", NOEL_TRACKS.len()) }
                        } else {
                            format!("Hiển thị {shown} / {total} {}", if open_library {"bản thu"} else {"gợi ý"})
                        }}
                    </p>
                </div>
                if filtered.is_empty() {
                    <div id="playlist-empty" class="playlist-empty" role="status">
                        <p>{if open_library {"Chưa tìm thấy bản thu nào khớp. Thử tên bài, tác giả hoặc giấy phép khác nhé."} else {"Chưa tìm thấy giai điệu nào khớp với lời bạn tìm. Thử một từ khóa khác, hoặc để sổ gợi ý vài bài nhé."}}</p>
                        <button type="button" id="clear-playlist-filter" class="mp-clear" onclick={clear}>{"Xóa bộ lọc"}</button>
                    </div>
                } else if open_library {
                    <ol id="noel-tracklist" class="noel-tracklist noel-tracklist-library" aria-label="Kho nhạc mở phát ngay">
                        {for filtered.iter().copied().map(|i| {
                            let track = &crate::radio::TRACKS[i];
                            let play = playlist_navigation::play_click(state, i);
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
                    {if open_library {
                        html! { <p class="noel-playlist-note">{format!("{} bản thu do cộng đồng Wikimedia Commons chia sẻ theo giấy phép Creative Commons hoặc Public domain. Nút Phát truyền trực tiếp từ Wikimedia Commons nên cần mạng; tác giả và giấy phép được ghi ngay dưới mỗi bài. Khi phát bản thu từ kho, bài sẽ thay cho giai điệu đang nghe trong thiệp và có thể quay lại giai điệu Noel trong Tùy chỉnh.", crate::radio::TRACKS.len())}</p> }
                    } else {
                        html! { <p class="noel-playlist-note">{"Danh sách gợi ý nghe, không phải bảng xếp hạng. Nút Nghe mở tìm kiếm YouTube ở tab mới và không đổi bài đang phát trong thiệp; kết quả có thể là bản cover. Muốn nghe ngay trong thiệp, hãy chọn tệp nhạc bạn có quyền sử dụng trong Tùy chỉnh hoặc mở Kho nhạc mở. Mỗi lần bấm phát, bài trong thiệp bắt đầu lại từ giây 0."}</p> }
                    }}
                    {if open_library {
                        html! { <a class="noel-playlist-all" href="https://commons.wikimedia.org/wiki/Category:Audio_files_of_Christmas_carols" target="_blank" rel="noopener noreferrer">{"Khám phá thêm trên Wikimedia Commons ↗"}</a> }
                    } else {
                        html! { <a class="noel-playlist-all" href={youtube_search("nhạc Giáng sinh Việt Nam 2026 official")} target="_blank" rel="noopener noreferrer">{"Tìm thêm nhạc Noel Việt ↗"}</a> }
                    }}
                </footer>
            </div>
        </dialog>
    }
}
