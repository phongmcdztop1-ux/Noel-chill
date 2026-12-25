use crate::{config::Content, lyrics, model::MUSIC_CONFIG};
use std::{cell::RefCell, rc::Rc};
use web_sys::HtmlAudioElement;
use yew::prelude::*;

use super::track;

#[derive(Clone)]
pub(super) struct PlayerState {
    pub current: UseStateHandle<f64>,
    pub total: UseStateHandle<f64>,
    pub status: UseStateHandle<String>,
    pub failed: UseStateHandle<bool>,
    pub custom: UseStateHandle<bool>,
    pub track: UseStateHandle<usize>,
    pub name: UseStateHandle<String>,
    pub artist: UseStateHandle<String>,
    pub lines: UseStateHandle<Rc<Vec<lyrics::Line>>>,
    pub offset: UseStateHandle<f64>,
    pub volume: UseStateHandle<f64>,
    pub object_url: Rc<RefCell<Option<String>>>,
    pub generation: Rc<RefCell<u32>>,
    pub alive: Rc<RefCell<bool>>,
    pub file_ref: NodeRef,
    pub lrc_ref: NodeRef,
    pub settings_ref: NodeRef,
    pub playlist_ref: NodeRef,
    pub search_ref: NodeRef,
    pub cover_failed: UseStateHandle<bool>,
    pub cover_attempt: UseStateHandle<u32>,
    pub configured_source: Rc<RefCell<String>>,
    pub first_content_effect: Rc<RefCell<bool>>,
}

#[hook]
pub(super) fn use_player_state(content: Rc<Content>, audio_ref: NodeRef) -> PlayerState {
    let current = use_state_eq(|| 0.0_f64);
    let total = use_state_eq(|| 0.0_f64);
    let status = use_state_eq(|| "Sẵn sàng phát".to_string());
    let failed = use_state_eq(|| false);
    let custom = use_state_eq(|| false);
    let track = use_state_eq(track::saved_track);
    let name = use_state_eq(|| content.music_title.clone());
    let artist = use_state_eq(|| content.music_artist.clone());
    let lines = use_state_eq(|| {
        Rc::new(if content.music_src == MUSIC_CONFIG.src {
            lyrics::defaults()
        } else {
            vec![]
        })
    });
    let offset = use_state_eq(|| content.lyric_offset);
    let volume = use_state_eq(|| {
        audio_ref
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
    let configured_source = use_mut_ref(String::new);
    let first_content_effect = use_mut_ref(|| true);
    *configured_source.borrow_mut() = content.music_src.clone();

    PlayerState {
        current,
        total,
        status,
        failed,
        custom,
        track,
        name,
        artist,
        lines,
        offset,
        volume,
        object_url,
        generation,
        alive,
        file_ref,
        lrc_ref,
        settings_ref,
        playlist_ref,
        search_ref,
        cover_failed,
        cover_attempt,
        configured_source,
        first_content_effect,
    }
}
