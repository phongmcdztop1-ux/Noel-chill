use super::state::{AppState, Scene, SceneState};
use crate::util;
use gloo_timers::callback::Timeout;
use web_sys::HtmlAudioElement;
use yew::prelude::*;

impl SceneState {
    pub fn room_from_outdoor_callback(&self) -> Callback<()> {
        let state = self.clone();
        Callback::from(move |_: ()| {
            if *state.busy.borrow() || *state.scene != Scene::Outdoor {
                return;
            }
            *state.busy.borrow_mut() = true;
            state.timers.borrow_mut().clear();
            state.leaving.set(true);
            let first = state.clone();
            let second = state.clone();
            let duration = if util::reduced_motion() { 0 } else { 280 };
            state
                .timers
                .borrow_mut()
                .push(Timeout::new(duration, move || {
                    first.scene.set(Scene::Room);
                    util::scroll_top();
                    first.leaving.set(false);
                    first.entering.set(true);
                    *first.busy.borrow_mut() = false;
                    util::focus_id("room-title");
                }));
            state
                .timers
                .borrow_mut()
                .push(Timeout::new(duration + 350, move || {
                    second.entering.set(false);
                }));
        })
    }
}

impl AppState {
    pub fn back_callback(&self) -> Callback<()> {
        let state = self.clone();
        Callback::from(move |_: ()| {
            if *state.scene.busy.borrow() || *state.scene.scene != Scene::Room {
                return;
            }
            *state.scene.busy.borrow_mut() = true;
            state.scene.timers.borrow_mut().clear();
            *state.audio.started.borrow_mut() = false;
            if let Some(a) = state.audio.audio_ref.cast::<HtmlAudioElement>() {
                let _ = a.pause();
                a.set_src(&state.content.music_src);
                a.load();
            }
            state.audio.playing.set(false);
            state.scene.leaving.set(true);
            let scene = state.scene.clone();
            state.scene.timers.borrow_mut().push(Timeout::new(
                if util::reduced_motion() { 0 } else { 300 },
                move || {
                    scene.scene.set(Scene::Intro);
                    util::scroll_top();
                    scene.leaving.set(false);
                    *scene.busy.borrow_mut() = false;
                    util::focus_id("intro");
                },
            ));
        })
    }
}
