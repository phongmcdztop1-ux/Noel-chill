use super::{state::PlayerState, PlayerProps};
use crate::config::Content;
use std::{cell::RefCell, rc::Rc};
use yew::prelude::*;

#[derive(Clone)]
pub(super) struct PlayerContext {
    pub state: PlayerState,
    pub audio_ref: NodeRef,
    pub playing: UseStateHandle<bool>,
    pub blocked: UseStateHandle<bool>,
    pub content: Rc<Content>,
    pub toast: Callback<String>,
    pub keep_audio: Rc<RefCell<bool>>,
}

pub(super) fn make_context(props: &PlayerProps, state: PlayerState) -> PlayerContext {
    PlayerContext {
        state,
        audio_ref: props.audio_ref.clone(),
        playing: props.playing.clone(),
        blocked: props.blocked.clone(),
        content: props.content.clone(),
        toast: props.toast.clone(),
        keep_audio: props.keep_audio.clone(),
    }
}
