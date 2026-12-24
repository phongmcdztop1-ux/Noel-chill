use crate::{config::Content, snow, tree_design::TreeDesign};
use gloo_timers::callback::Timeout;
use std::{cell::RefCell, collections::HashSet, rc::Rc};
use yew::prelude::*;

#[derive(Clone, Copy, PartialEq, Eq)]
pub enum Scene {
    Intro,
    Room,
    Outdoor,
}

#[derive(Clone)]
pub struct ToastState {
    pub message: UseStateHandle<Option<String>>,
    pub timer: Rc<RefCell<Option<Timeout>>>,
}

#[derive(Clone)]
pub struct StudioState {
    pub open: UseStateHandle<bool>,
    pub editing: UseStateHandle<bool>,
    pub was_open: Rc<RefCell<bool>>,
    pub design: UseStateHandle<Rc<TreeDesign>>,
}

#[derive(Clone)]
pub struct SceneState {
    pub scene: UseStateHandle<Scene>,
    pub entering: UseStateHandle<bool>,
    pub leaving: UseStateHandle<bool>,
    pub busy: Rc<RefCell<bool>>,
    pub timers: Rc<RefCell<Vec<Timeout>>>,
    pub burst: UseStateHandle<u32>,
    pub burst_event: UseStateHandle<Option<snow::Burst>>,
}

#[derive(Clone)]
pub struct AudioState {
    pub audio_ref: NodeRef,
    pub playing: UseStateHandle<bool>,
    pub blocked: UseStateHandle<bool>,
    pub started: Rc<RefCell<bool>>,
}

#[derive(Clone)]
pub struct AppState {
    pub content: UseStateHandle<Rc<Content>>,
    pub opened: UseStateHandle<Rc<HashSet<usize>>>,
    pub toast: ToastState,
    pub studio: StudioState,
    pub scene: SceneState,
    pub audio: AudioState,
}

pub struct AppCallbacks {
    pub show_toast: Callback<String>,
    pub decorate_intro: Callback<()>,
    pub decorate_room: Callback<()>,
    pub close_studio: Callback<()>,
    pub apply_tree: Callback<TreeDesign>,
    pub start_music: Callback<()>,
    pub open: Callback<()>,
    pub go_outdoor: Callback<()>,
    pub room_from_outdoor: Callback<()>,
    pub back: Callback<()>,
    pub onburst: Callback<(f64, f64, u8)>,
    pub change_content: Callback<Rc<Content>>,
}
