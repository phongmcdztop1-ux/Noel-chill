use super::{catalog, playlist_filters, playlist_navigation, playlist_view};
use crate::model::NOEL_TRACKS;
use yew::prelude::*;

#[derive(Properties, PartialEq)]
pub(super) struct PlaylistDialogProps {
    pub(super) dialog_ref: NodeRef,
    pub(super) search_ref: NodeRef,
    pub(super) on_play: Callback<usize>,
}

#[derive(Clone)]
pub(super) struct PlaylistState {
    pub dialog_ref: NodeRef,
    pub search_ref: NodeRef,
    pub on_play: Callback<usize>,
    pub query: UseStateHandle<String>,
    pub active_tag: UseStateHandle<Option<&'static str>>,
    pub library: UseStateHandle<bool>,
}

/// Playlist drawer. It renders once and keeps its own filter state, so the
/// player's 100 ms timeline ticks never rebuild or re-diff the 40+ track list.
#[function_component]
pub(super) fn PlaylistDialog(props: &PlaylistDialogProps) -> Html {
    let query = use_state(String::new);
    let active_tag = use_state(|| None::<&'static str>);
    let library = use_state_eq(|| false);
    let state = PlaylistState {
        dialog_ref: props.dialog_ref.clone(),
        search_ref: props.search_ref.clone(),
        on_play: props.on_play.clone(),
        query,
        active_tag,
        library,
    };
    let needle = catalog::fold(&state.query);
    let selected = *state.active_tag;
    let open_library = *state.library;

    let filtered = use_memo(
        (needle, selected, open_library),
        |(needle, tag, open_library)| {
            let tokens: Vec<String> = needle.split_whitespace().map(str::to_string).collect();
            if *open_library {
                (0..crate::radio::TRACKS.len())
                    .filter(|&i| catalog::radio_matches(&crate::radio::TRACKS[i], &tokens))
                    .collect::<Vec<usize>>()
            } else {
                NOEL_TRACKS
                    .iter()
                    .enumerate()
                    .filter_map(|(i, track)| {
                        catalog::track_matches(track, &tokens, *tag).then_some(i)
                    })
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

    let filters = playlist_filters::handlers(&state);
    let navigation = playlist_navigation::handlers(&state);
    playlist_view::render(
        &state,
        filtered.as_slice(),
        tags.as_slice(),
        filters,
        navigation,
    )
}
