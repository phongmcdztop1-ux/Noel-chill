use super::context::PlayerContext;
use wasm_bindgen::{closure::Closure, JsCast, JsValue};
use wasm_bindgen_futures::JsFuture;
use web_sys::{Event, HtmlAudioElement};
use yew::prelude::*;

pub fn play_audio(
    audio: HtmlAudioElement,
    playing: UseStateHandle<bool>,
    blocked: UseStateHandle<bool>,
) {
    let source = audio.src();
    let promise = match audio.play() {
        Ok(p) => p,
        Err(e) => {
            blocked.set(error_name(&e) == "NotAllowedError");
            playing.set(false);
            return;
        }
    };
    wasm_bindgen_futures::spawn_local(async move {
        let result = JsFuture::from(promise).await;
        if audio.src() != source {
            return;
        }
        match result {
            Ok(_) => {
                playing.set(!audio.paused());
                blocked.set(false);
            }
            Err(e) => {
                playing.set(!audio.paused());
                blocked.set(error_name(&e) == "NotAllowedError");
            }
        }
    });
}

fn error_name(e: &JsValue) -> String {
    js_sys::Reflect::get(e, &"name".into())
        .ok()
        .and_then(|v| v.as_string())
        .unwrap_or_default()
}

pub(super) fn play(ctx: &PlayerContext, audio: HtmlAudioElement) {
    play_audio(audio, ctx.playing.clone(), ctx.blocked.clone());
}

pub(super) fn a_add(
    audio: &Option<HtmlAudioElement>,
    event: &str,
    listener: &Closure<dyn FnMut(Event)>,
) -> bool {
    audio.as_ref().is_some_and(|a| {
        a.add_event_listener_with_callback(event, listener.as_ref().unchecked_ref())
            .is_ok()
    })
}
