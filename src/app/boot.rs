use super::state::{AppState, AudioState, Scene, SceneState, StudioState, ToastState};
use crate::{
    config::{self, Content},
    snow, tree_design, util,
};
use gloo_timers::callback::Timeout;
use std::rc::Rc;
use yew::prelude::*;

fn initial_content() -> (Content, Option<String>) {
    let hash = util::window()
        .and_then(|w| w.location().hash().ok())
        .unwrap_or_default();
    if let Some(raw) = hash.strip_prefix("#card=") {
        return match Content::decode(raw) {
            Ok(c) => (c, Some("Đang xem thiệp được gửi riêng cho bạn.".into())),
            Err(e) => (
                Content::default(),
                Some(format!(
                    "Không đọc được liên kết: {e} Đang dùng thiệp mặc định."
                )),
            ),
        };
    }
    if let Some(raw) = util::stored(config::STORAGE_KEY) {
        return match Content::decode(&raw) {
            Ok(c) => (c, None),
            Err(e) => (
                Content::default(),
                Some(format!(
                    "Nội dung đã lưu bị lỗi: {e} Đang dùng bản mặc định."
                )),
            ),
        };
    }
    (Content::default(), None)
}

#[hook]
pub fn use_app_state() -> AppState {
    let initial = use_memo((), |_| initial_content());
    let content = use_state_eq(|| Rc::new(initial.0.clone()));
    let opened = use_state_eq(|| Rc::new(util::load_opened().unwrap_or_default()));
    let design = use_state_eq(|| Rc::new(tree_design::TreeDesign::load()));
    let studio_open = use_state_eq(|| false);
    let studio_editing = use_state_eq(|| false);
    let studio_was_open = use_mut_ref(|| false);
    let scene = use_state_eq(|| Scene::Intro);
    let entering = use_state_eq(|| false);
    let leaving = use_state_eq(|| false);
    let busy = use_mut_ref(|| false);
    let timers = use_mut_ref(Vec::<Timeout>::new);
    let audio_ref = use_node_ref();
    let playing = use_state_eq(|| false);
    let blocked = use_state_eq(|| false);
    let started = use_mut_ref(|| false);
    let toast = use_state_eq(|| initial.1.clone());
    let toast_timer = use_mut_ref(|| None::<Timeout>);
    let burst = use_state_eq(|| 0_u32);
    let burst_event = use_state_eq(|| None::<snow::Burst>);

    AppState {
        content,
        opened,
        toast: ToastState {
            message: toast,
            timer: toast_timer,
        },
        studio: StudioState {
            open: studio_open,
            editing: studio_editing,
            was_open: studio_was_open,
            design,
        },
        scene: SceneState {
            scene,
            entering,
            leaving,
            busy,
            timers,
            burst,
            burst_event,
        },
        audio: AudioState {
            audio_ref,
            playing,
            blocked,
            started,
        },
    }
}
