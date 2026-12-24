use super::{audio, context::PlayerContext};
use web_sys::{Event, HtmlAudioElement, HtmlInputElement, InputEvent};
use yew::prelude::*;

pub(super) fn toggle(ctx: &PlayerContext) -> Callback<MouseEvent> {
    let ctx = ctx.clone();
    Callback::from(move |_| {
        if let Some(a) = ctx.audio_ref.cast::<HtmlAudioElement>() {
            if a.paused() {
                // Every press starts the configured track from the beginning,
                // matching the "play this song again" behaviour of the card.
                a.set_current_time(0.0);
                ctx.state.current.set(0.0);
                audio::play(&ctx, a);
            } else {
                let _ = a.pause();
            }
        }
    })
}

pub(super) fn seek(ctx: &PlayerContext) -> Callback<InputEvent> {
    let ctx = ctx.clone();
    Callback::from(move |e: InputEvent| {
        if let (Some(input), Some(a)) = (
            e.target_dyn_into::<HtmlInputElement>(),
            ctx.audio_ref.cast::<HtmlAudioElement>(),
        ) {
            if let Ok(t) = input.value().parse::<f64>() {
                if t.is_finite() && a.duration().is_finite() {
                    let t = t.clamp(0.0, a.duration().max(0.0));
                    a.set_current_time(t);
                    ctx.state.current.set(t);
                }
            }
        }
    })
}

pub(super) fn retry(ctx: &PlayerContext) -> Callback<MouseEvent> {
    let ctx = ctx.clone();
    Callback::from(move |_| {
        if let Some(a) = ctx.audio_ref.cast::<HtmlAudioElement>() {
            a.load();
            audio::play(&ctx, a);
        }
    })
}

pub(super) fn cover_error(ctx: &PlayerContext) -> Callback<Event> {
    let ctx = ctx.clone();
    Callback::from(move |_: Event| ctx.state.cover_failed.set(true))
}

pub(super) fn cover_loaded(ctx: &PlayerContext) -> Callback<Event> {
    let ctx = ctx.clone();
    Callback::from(move |_: Event| ctx.state.cover_failed.set(false))
}

pub(super) fn retry_cover(ctx: &PlayerContext) -> Callback<MouseEvent> {
    let ctx = ctx.clone();
    Callback::from(move |_: MouseEvent| {
        ctx.state.cover_failed.set(false);
        ctx.state
            .cover_attempt
            .set((*ctx.state.cover_attempt).wrapping_add(1));
    })
}
