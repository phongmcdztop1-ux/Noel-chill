use gloo_timers::callback::Timeout;
use std::{cell::RefCell, collections::HashSet, rc::Rc};
use yew::prelude::*;

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub(super) enum RoomCompletion {
    InProgress,
    Complete,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub(super) enum RoomArtMotion {
    Animated,
    Still,
}

#[derive(Clone)]
pub(super) struct RoomUi {
    pub opened: UseStateHandle<Rc<HashSet<usize>>>,
    pub selected: UseStateHandle<Option<usize>>,
    pub opening: UseStateHandle<Option<usize>>,
    pub finale: UseStateHandle<bool>,
    pub saving: UseStateHandle<bool>,
    pub portrait_fallback: UseStateHandle<bool>,
    pub companion_tip: UseStateHandle<usize>,
}

#[derive(Clone)]
pub(super) struct RoomCells {
    pub busy: Rc<RefCell<bool>>,
    pub keep_audio: Rc<RefCell<bool>>,
    pub pending_finale: Rc<RefCell<bool>>,
    pub last_gift: Rc<RefCell<Option<String>>>,
    pub timer: Rc<RefCell<Option<Timeout>>>,
    pub alive: Rc<RefCell<bool>>,
}

#[derive(Clone)]
pub(super) struct RoomRefs {
    pub wish: NodeRef,
    pub finale: NodeRef,
}

#[derive(Clone)]
pub(super) struct RoomCallbacks {
    pub open_gift: Callback<(usize, bool)>,
    pub close_wish: Callback<MouseEvent>,
    pub on_wish_close: Callback<Event>,
    pub backdrop: Callback<MouseEvent>,
    pub replay: Callback<MouseEvent>,
    pub close_finale: Callback<MouseEvent>,
    pub on_finale_close: Callback<Event>,
    pub reset: Callback<MouseEvent>,
    pub back: Callback<MouseEvent>,
    pub outside: Callback<MouseEvent>,
    pub talk: Callback<MouseEvent>,
    pub portrait_error: Callback<Event>,
}
