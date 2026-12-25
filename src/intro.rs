mod backdrop;
mod gift;
mod hold;
mod input;
mod lifecycle;
mod motion;

use std::rc::Rc;

use wasm_bindgen::{closure::Closure, JsCast};
use web_sys::{Event, Window};
use yew::prelude::*;

use backdrop::snowflake_row;
use gift::gift_content;
use hold::{use_hold_controller, StoryMoment};
use lifecycle::use_intro_lifecycle;
use motion::use_motion_toggle;

use crate::art::{sparkle_field, svg_defs, winter_village};
use crate::config::Content;
use crate::util;

type FilmDoneListener = (Window, Closure<dyn FnMut(Event)>);

#[derive(Properties, PartialEq)]
pub struct IntroProps {
    pub onopen: Callback<()>,
    pub onmusicstart: Callback<()>,
    pub leaving: bool,
    pub content: Rc<Content>,
    pub ondecorate: Callback<()>,
    pub decorating: bool,
}

#[function_component]
pub fn Intro(props: &IntroProps) -> Html {
    let (motion_reduced, toggle_motion) = use_motion_toggle();
    let film_done = use_state_eq(|| false);

    // Phim chữ động (assets/khe-uoc.js) phát sự kiện này khi hết phim hoặc khi
    // người dùng bỏ qua. Closure được gỡ đúng khi trang mở đầu unmount.
    {
        let film_done = film_done.clone();
        use_effect_with((), move |_| {
            let mut listener: Option<FilmDoneListener> = None;
            if let Some(window) = util::window() {
                let done = film_done.clone();
                let callback = Closure::<dyn FnMut(Event)>::new(move |_: Event| {
                    done.set(true);
                });
                if window
                    .add_event_listener_with_callback(
                        "noel:film-done",
                        callback.as_ref().unchecked_ref(),
                    )
                    .is_ok()
                {
                    listener = Some((window, callback));
                }
            }
            move || {
                if let Some((window, callback)) = listener {
                    let _ = window.remove_event_listener_with_callback(
                        "noel:film-done",
                        callback.as_ref().unchecked_ref(),
                    );
                }
            }
        });
    }

    {
        let done = *film_done;
        use_effect_with(done, move |done| {
            if *done {
                util::focus_id("open-gift");
            }
        });
    }

    let finished = *film_done;
    let moment = if finished {
        StoryMoment::Gift
    } else {
        StoryMoment::Film
    };
    let hold = use_hold_controller(moment, &props.onopen, &props.onmusicstart);
    use_intro_lifecycle(&hold);

    let holding = hold.holding();
    let opening = hold.opening();
    let scene_classes = classes!(
        "scene",
        "scene-intro",
        if finished { "has-gift" } else { "has-film" },
        if holding { "is-holding" } else { "" },
        if opening { "is-opening" } else { "" },
        if props.leaving { "is-leaving" } else { "" }
    );
    let chapter = if finished { "gift" } else { "film" };
    let act = if finished { "gift" } else { "film" };
    let intro_label = if finished {
        "Tiny đang giữ món quà. Nhấn giữ hộp quà để mở."
    } else {
        "Phim chữ động Khế ước. Nhấn Escape, Enter hoặc Space để bỏ qua phần mở đầu."
    };

    html! {
        <section class={scene_classes} id="intro" tabindex="0" data-chapter={chapter} data-act={act} aria-label={intro_label}>
            { svg_defs() }
            <div class="intro-grain" aria-hidden="true"></div>
            <div class="winter-moon" aria-hidden="true"></div>
            { winter_village() }
            <div class="snow-border snow-border-top" aria-hidden="true">{ snowflake_row(0) }</div>
            <div class="snow-border snow-border-bottom" aria-hidden="true">{ snowflake_row(1) }</div>
            { sparkle_field(40, 3) }
            <header class="site-header intro-header">
                <a class="wordmark" href="./" aria-label="Noël — về món quà"><svg><use href="#snowflake"/></svg><span>{"noël"}<span class="wordmark-dot">{"."}</span></span></a>
                <button id="intro-motion-toggle" class="intro-motion-toggle" type="button" onclick={toggle_motion} aria-pressed={(!*motion_reduced).to_string()}>{if *motion_reduced { "Bật hoạt ảnh" } else { "Giảm chuyển động" }}</button>
            </header>
            if finished {
                <div class="intro-content intro-gift-content">
                    { gift_content(hold.into_bindings()) }
                </div>
            } else {
                <div id="khe-uoc-film" class="khe-uoc-film" data-khe-uoc-film="true"></div>
            }
            <footer class="scene-footer intro-footer"><span>{format!("Gửi {}, với tất cả dịu dàng", props.content.recipient)}</span><span class="scene-count">{"01 / 02"}</span><span>{format!("Made with love · {}", props.content.sender)}</span></footer>
        </section>
    }
}
