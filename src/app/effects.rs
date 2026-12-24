use super::state::{AppState, Scene, ToastState};
use crate::util;
use gloo_timers::callback::Timeout;
use web_sys::HtmlAudioElement;
use yew::prelude::*;

#[hook]
pub fn use_app_effects(state: AppState) {
    let AppState {
        toast,
        studio,
        scene,
        audio,
        ..
    } = state;
    let open = *studio.open;
    let current_scene = *scene.scene;
    let was_open = studio.was_open;
    use_effect_with((open, current_scene), move |(open, scene)| {
        if !*open && *was_open.borrow() {
            util::focus_id(match scene {
                Scene::Room => "decor-open",
                Scene::Outdoor => "outdoor-title",
                Scene::Intro => "intro",
            });
        }
        *was_open.borrow_mut() = *open;
    });

    let ToastState {
        message: toast_message,
        timer: toast_timer,
    } = toast;
    let startup_toast_timer = toast_timer.clone();
    let timers = scene.timers;
    let audio_ref = audio.audio_ref;
    use_effect_with((*toast_message).clone(), move |message| {
        toast_timer.borrow_mut().take();
        let visibility = if message.is_some() {
            util::ToastVisibility::Show
        } else {
            util::ToastVisibility::Hide
        };
        util::present_toast(visibility);
        if message.is_some() {
            let hide = toast_message.clone();
            *toast_timer.borrow_mut() = Some(Timeout::new(6500, move || hide.set(None)));
        }
    });

    use_effect_with((), move |_| {
        if let Some(a) = audio_ref.cast::<HtmlAudioElement>() {
            let v = util::stored("noel-volume-v1")
                .and_then(|s| s.parse::<f64>().ok())
                .filter(|v| v.is_finite() && (0.0..=1.0).contains(v))
                .unwrap_or(0.42);
            a.set_volume(v);
        }
        if let Some(root) = util::window()
            .and_then(|w| w.document())
            .and_then(|d| d.document_element())
        {
            let _ = root.set_attribute("data-effects", "full");
            let _ = root.set_attribute("data-app-ready", "true");
        }
        util::focus_id("intro");
        move || {
            timers.borrow_mut().clear();
            startup_toast_timer.borrow_mut().take();
        }
    });
}
