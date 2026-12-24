use super::state::{AppState, AudioState};
use crate::{config::Content, player};
use std::rc::Rc;
use web_sys::HtmlAudioElement;
use yew::prelude::*;

impl AudioState {
    pub fn start_callback(&self) -> Callback<()> {
        let state = self.clone();
        Callback::from(move |_: ()| {
            if *state.started.borrow() {
                return;
            }
            if let Some(a) = state.audio_ref.cast::<HtmlAudioElement>() {
                *state.started.borrow_mut() = true;
                a.set_current_time(0.0);
                player::play_audio(a, state.playing.clone(), state.blocked.clone());
            }
        })
    }
}

impl AppState {
    pub fn content_change_callback(&self) -> Callback<Rc<Content>> {
        let state = self.clone();
        Callback::from(move |c: Rc<Content>| {
            if state.content.music_src != c.music_src {
                if let Some(a) = state.audio.audio_ref.cast::<HtmlAudioElement>() {
                    let _ = a.pause();
                    a.set_src(&c.music_src);
                    a.load();
                }
                *state.audio.started.borrow_mut() = false;
            }
            state.content.set(c);
        })
    }
}
