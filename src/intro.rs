use std::cell::RefCell;
use std::rc::Rc;

use gloo_timers::callback::{Interval, Timeout};
use web_sys::{Element, HtmlElement};
use yew::events::{FocusEvent, KeyboardEvent, MouseEvent, PointerEvent};
use yew::prelude::*;

use crate::art::{present_art, sparkle_field, svg_defs};
use crate::config::Content;
use crate::model::INTRO_STORY;
use crate::tree_design::TREE_STORY_STEP;
use crate::util::{
    animated_text_parts, now, reduced_motion, set_theme_color, text_reveal_duration,
};

const HOLD_DURATION: f64 = 1650.0;
const RING_LENGTH: f64 = 2.0 * std::f64::consts::PI * 111.0;

fn story_line(index: usize, text: &str, revealed: bool, leaving: bool) -> Html {
    let class = classes!(
        "story-line",
        if revealed { "is-revealed" } else { "" },
        if leaving { "is-leaving" } else { "" },
    );
    html! { <p key={index} class={class}>{ animated_text_parts(&[(text, if index == 3 { "dev-glow" } else { "" })]) }</p> }
}

fn story_mood(index: usize) -> &'static str {
    match index {
        0 => "sleepy",
        1 => "curious",
        2 => "cheerful",
        3 => "proud",
        4 => "surprised",
        5 => "sparkle",
        6 => "happy",
        7 => "excited",
        8 => "wow",
        _ => "wink",
    }
}

/// Each chapter gets its own cinematic backdrop in `story.css`.
fn story_chapter(index: usize) -> &'static str {
    match index {
        0 => "night",
        1 | 2 => "cozy",
        3..=5 => "letter",
        6 | 7 => "forest",
        8 | 9 => "workshop",
        _ => "gift",
    }
}

fn act_backdrop() -> Html {
    html! {
        <div class="act-backdrop" aria-hidden="true">
            <div class="act-layer act-night">
                <span class="act-window"></span>
                <span class="act-snowdrift"></span>
                <span class="act-night-star act-night-star-a"></span>
                <span class="act-night-star act-night-star-b"></span>
                <span class="act-night-star act-night-star-c"></span>
            </div>
            <div class="act-layer act-cozy">
                <span class="act-warmwash"></span>
                <span class="act-lamp"></span>
                <span class="act-hearth"></span>
            </div>
            <div class="act-layer act-letter">
                <span class="act-envelope"><i class="act-wax"></i></span>
                <span class="act-letter-rule"></span>
            </div>
            <div class="act-layer act-forest">
                <span class="act-grove"></span>
                <span class="act-gate-arch"></span>
                <span class="act-fireflies">
                    <i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i>
                </span>
            </div>
            <div class="act-layer act-workshop">
                <span class="act-honey"></span>
                <span class="act-shelf act-shelf-one"></span>
                <span class="act-shelf act-shelf-two"></span>
                <span class="act-sparkdust"></span>
            </div>
            <div class="act-layer act-gift">
                <span class="act-rays"></span>
                <span class="act-spotlight"></span>
                <span class="act-floor"></span>
            </div>
        </div>
    }
}

#[derive(Properties, PartialEq)]
pub struct IntroProps {
    pub onopen: Callback<()>,
    pub onmusicstart: Callback<()>,
    pub leaving: bool,
    pub content: Rc<Content>,
    pub ondecorate: Callback<()>,
    pub decorating: bool,
}

struct HoldState {
    started: f64,
    interval: Option<Interval>,
    timeout: Option<Timeout>,
    finished: bool,
}

fn ring_style(ring: &NodeRef, transition: &str, offset: f64) {
    if let Some(el) = ring.cast::<Element>() {
        let _ = el.set_attribute(
            "style",
            &format!("transition:{};stroke-dashoffset:{}", transition, offset),
        );
    }
}

fn label_text(label: &NodeRef, text: &str) {
    if let Some(el) = label.cast::<HtmlElement>() {
        el.set_text_content(Some(text));
    }
}

fn stop_holding(
    holding: UseStateHandle<bool>,
    state: Rc<RefCell<HoldState>>,
    ring: NodeRef,
    label: NodeRef,
) {
    {
        let mut s = state.borrow_mut();
        if s.finished {
            return;
        }
        s.interval.take();
        s.timeout.take();
    }
    if !*holding {
        return;
    }
    holding.set(false);
    ring_style(&ring, "stroke-dashoffset .4s ease-out", RING_LENGTH);
    label_text(&label, "GIỮ MỘT CHÚT, ĐIỀU KỲ DIỆU ĐANG ĐẾN");
}

fn finish_holding(
    holding: UseStateHandle<bool>,
    opening: UseStateHandle<bool>,
    state: Rc<RefCell<HoldState>>,
    ring: NodeRef,
    props_onopen: Callback<()>,
) {
    {
        let mut s = state.borrow_mut();
        if s.finished {
            return;
        }
        s.finished = true;
        s.interval.take();
        s.timeout.take();
    }
    holding.set(false);
    opening.set(true);
    ring_style(&ring, "none", 0.0);
    props_onopen.emit(());
}

fn snowflake_row(border_index: usize) -> Html {
    html! {
        {
            for (0..14).map(|i| {
                let bottom = match i % 3 { 0 => -17, 1 => -36, _ => -5 };
                let size = 70 + ((i * 17 + border_index * 11) % 56);
                let opacity = 0.24 + (i % 5) as f64 * 0.13;
                let rotation = i * 23;
                let left = (i as f64) * 8.0 - 3.0;
                html! {
                    <svg viewBox="0 0 100 100" style={format!("left:{}%;bottom:{}px;--flake-size:{}px;--flake-opacity:{};--flake-rotation:{}deg", left, bottom, size, opacity, rotation)}>
                        <use href="#snowflake"/>
                    </svg>
                }
            })
        }
    }
}

#[function_component]
pub fn Intro(props: &IntroProps) -> Html {
    let motion_reduced = use_state(reduced_motion);
    let toggle_motion = {
        let motion_reduced = motion_reduced.clone();
        Callback::from(move |_: MouseEvent| {
            let reduce = !reduced_motion();
            let value = if reduce { "reduce" } else { "full" };
            if let Some(root) = crate::util::window()
                .and_then(|w| w.document())
                .and_then(|d| d.document_element())
            {
                let _ = root.set_attribute("data-motion", value);
            }
            crate::util::store("noel-motion-v1", value);
            motion_reduced.set(reduce);
        })
    };
    let step = use_state(|| 0_usize);
    let revealed = use_state(reduced_motion);
    let story_leaving = use_state_eq(|| false);
    let reveal_timeout: Rc<RefCell<Option<Timeout>>> = use_ref(|| RefCell::new(None));
    let advance_timeout: Rc<RefCell<Option<Timeout>>> = use_ref(|| RefCell::new(None));
    let holding = use_state(|| false);
    let opening = use_state(|| false);
    let decor_requested = use_state_eq(|| false);
    let decor_was_open = use_mut_ref(|| false);
    let decor_timeout = use_mut_ref(|| None::<Timeout>);
    let open_decor = {
        let requested = decor_requested.clone();
        let ondecorate = props.ondecorate.clone();
        Callback::from(move |_: ()| {
            requested.set(true);
            ondecorate.emit(());
        })
    };
    {
        let was_open = decor_was_open.clone();
        let step = step.clone();
        use_effect_with(props.decorating, move |open| {
            if !*open && *was_open.borrow() {
                step.set(TREE_STORY_STEP + 1);
                crate::util::focus_id("intro");
            }
            *was_open.borrow_mut() = *open;
        });
    }
    {
        let timer = decor_timeout.clone();
        let open = open_decor.clone();
        use_effect_with(
            (*step, *revealed, *decor_requested),
            move |(step, revealed, requested)| {
                timer.borrow_mut().take();
                if *step == TREE_STORY_STEP && *revealed && !*requested {
                    *timer.borrow_mut() = Some(Timeout::new(650, move || open.emit(())));
                }
                move || {
                    timer.borrow_mut().take();
                }
            },
        );
    }
    let story_done = *step >= INTRO_STORY.len();
    let text = props.content.story.get(*step).cloned().unwrap_or_default();
    {
        let revealed = revealed.clone();
        let reveal_timeout = reveal_timeout.clone();
        let text = text.clone();
        use_effect_with((*step, text), move |(step, text)| {
            reveal_timeout.borrow_mut().take();
            if *step < INTRO_STORY.len() && !reduced_motion() {
                revealed.set(false);
                let revealed = revealed.clone();
                let duration = text_reveal_duration(text);
                *reveal_timeout.borrow_mut() =
                    Some(Timeout::new(duration, move || revealed.set(true)));
            } else {
                revealed.set(true);
                crate::util::focus_id("open-gift");
            }
            move || {
                reveal_timeout.borrow_mut().take();
            }
        });
    }
    let label_ref = use_node_ref();
    let ring_ref = use_node_ref();
    let button_ref = use_node_ref();
    let state: Rc<RefCell<HoldState>> = use_ref(|| {
        RefCell::new(HoldState {
            started: 0.0,
            interval: None,
            timeout: None,
            finished: false,
        })
    });

    let start = {
        let holding = holding.clone();
        let state = state.clone();
        let ring_ref = ring_ref.clone();
        let label_ref = label_ref.clone();
        let button_ref = button_ref.clone();
        let onopen = props.onopen.clone();
        let onmusicstart = props.onmusicstart.clone();
        let opening = opening.clone();
        Callback::from(move |_: ()| {
            if !story_done {
                return;
            }
            {
                let s = state.borrow();
                if s.finished || *holding {
                    return;
                }
            }
            if let Some(btn) = button_ref.cast::<HtmlElement>() {
                let _ = btn.focus();
            }
            onmusicstart.emit(());
            state.borrow_mut().started = now();
            holding.set(true);
            ring_style(&ring_ref, "none", RING_LENGTH);
            // Commit the starting stroke before the browser interpolates the hold.
            if let Some(ring) = ring_ref.cast::<Element>() {
                let _ = ring.get_bounding_client_rect();
            }
            ring_style(&ring_ref, "stroke-dashoffset 1.65s linear", 0.0);
            label_text(&label_ref, "ĐANG GÓI GHÉM MỘT CHÚT YÊU THƯƠNG…");

            let state_i = state.clone();
            let label_i = label_ref.clone();
            let interval = Interval::new(100, move || {
                let started = state_i.borrow().started;
                let progress = ((now() - started) / HOLD_DURATION).min(1.0);
                if progress > 0.4 {
                    label_text(&label_i, "SẮP ĐẾN RỒI, GIỮ THÊM MỘT CHÚT NHÉ…");
                }
            });
            state.borrow_mut().interval = Some(interval);

            let holding_t = holding.clone();
            let opening_t = opening.clone();
            let state_t = state.clone();
            let ring_t = ring_ref.clone();
            let onopen_t = onopen.clone();
            let timeout = Timeout::new(HOLD_DURATION as u32, move || {
                finish_holding(holding_t, opening_t, state_t, ring_t, onopen_t);
            });
            state.borrow_mut().timeout = Some(timeout);
        })
    };

    let stop = {
        let holding = holding.clone();
        let state = state.clone();
        let ring_ref = ring_ref.clone();
        let label_ref = label_ref.clone();
        Callback::from(move |_: ()| {
            stop_holding(
                holding.clone(),
                state.clone(),
                ring_ref.clone(),
                label_ref.clone(),
            );
        })
    };

    let stop_pointer = {
        let stop = stop.clone();
        Callback::from(move |_: PointerEvent| stop.emit(()))
    };

    let stop_focus = {
        let stop = stop.clone();
        Callback::from(move |_: FocusEvent| stop.emit(()))
    };

    let on_pointer_down = {
        let start = start.clone();
        let button_ref = button_ref.clone();
        Callback::from(move |e: PointerEvent| {
            if e.button() != 0 {
                return;
            }
            e.prevent_default();
            if let Some(btn) = button_ref.cast::<HtmlElement>() {
                let _ = btn.set_pointer_capture(e.pointer_id());
            }
            start.emit(());
        })
    };

    let on_key_down = {
        let start = start.clone();
        Callback::from(move |e: KeyboardEvent| {
            if e.is_composing()
                || e.alt_key()
                || e.ctrl_key()
                || e.meta_key()
                || (e.code() != "Space" && e.code() != "Enter")
            {
                return;
            }
            e.prevent_default();
            if !e.repeat() {
                start.emit(());
            }
        })
    };

    let on_key_up = {
        let stop = stop.clone();
        Callback::from(move |e: KeyboardEvent| {
            if e.code() == "Space" || e.code() == "Enter" {
                e.prevent_default();
                stop.emit(());
            }
        })
    };

    let advance = {
        let step = step.clone();
        let revealed = revealed.clone();
        let story_leaving = story_leaving.clone();
        let advance_timeout = advance_timeout.clone();
        let open_decor = open_decor.clone();
        Callback::from(move |_: ()| {
            if *step >= INTRO_STORY.len() || *story_leaving {
                return;
            }
            if !*revealed && !reduced_motion() {
                revealed.set(true);
                return;
            }
            if *step == TREE_STORY_STEP {
                open_decor.emit(());
                return;
            }
            if reduced_motion() {
                step.set(*step + 1);
                return;
            }
            story_leaving.set(true);
            let step = step.clone();
            let revealed = revealed.clone();
            let story_leaving = story_leaving.clone();
            let timeout_slot = advance_timeout.clone();
            let timeout_slot_fired = advance_timeout.clone();
            *timeout_slot.borrow_mut() = Some(Timeout::new(160, move || {
                timeout_slot_fired.borrow_mut().take();
                revealed.set(false);
                step.set(*step + 1);
                story_leaving.set(false);
            }));
        })
    };
    let previous = {
        let step = step.clone();
        let revealed = revealed.clone();
        let story_leaving = story_leaving.clone();
        let advance_timeout = advance_timeout.clone();
        Callback::from(move |_: ()| {
            if *step == 0 || *story_leaving {
                return;
            }
            if reduced_motion() {
                revealed.set(true);
                step.set(*step - 1);
                return;
            }
            story_leaving.set(true);
            let step = step.clone();
            let revealed = revealed.clone();
            let story_leaving = story_leaving.clone();
            let timeout_slot = advance_timeout.clone();
            let timeout_slot_fired = advance_timeout.clone();
            *timeout_slot.borrow_mut() = Some(Timeout::new(160, move || {
                timeout_slot_fired.borrow_mut().take();
                revealed.set(false);
                step.set((*step).saturating_sub(1));
                story_leaving.set(false);
            }));
        })
    };
    let on_story_click = {
        let advance = advance.clone();
        Callback::from(move |_: MouseEvent| advance.emit(()))
    };
    let on_story_key = {
        let advance = advance.clone();
        let previous = previous.clone();
        let can_advance = *step < INTRO_STORY.len();
        Callback::from(move |e: KeyboardEvent| {
            if e.is_composing() || e.alt_key() || e.ctrl_key() || e.meta_key() {
                return;
            }
            let target_id = e
                .target_dyn_into::<Element>()
                .map(|el| el.id())
                .unwrap_or_default();
            let is_story_target = matches!(
                target_id.as_str(),
                "intro" | "story-prev" | "decor-story-open"
            );
            let code = e.code();
            if (code == "ArrowLeft" || code == "ArrowRight") && is_story_target {
                if e.repeat() {
                    return;
                }
                e.prevent_default();
                if code == "ArrowLeft" {
                    previous.emit(());
                } else if can_advance {
                    advance.emit(());
                }
                return;
            }
            if target_id != "intro" {
                return;
            }
            if !can_advance || e.repeat() || (code != "Enter" && code != "Space") {
                return;
            }
            e.prevent_default();
            advance.emit(());
        })
    };

    // Keep the theme colour in sync with the scene, like the original script.
    use_effect_with((), |_| {
        set_theme_color("#102b2c");
    });

    {
        let ring_ref = ring_ref.clone();
        let state = state.clone();
        let advance_timeout = advance_timeout.clone();
        use_effect_with((), move |_| {
            ring_style(&ring_ref, "none", RING_LENGTH);
            crate::util::focus_id("intro");
            move || {
                advance_timeout.borrow_mut().take();
                let mut s = state.borrow_mut();
                s.interval.take();
                s.timeout.take();
            }
        });
    }

    let story_total = INTRO_STORY.len();
    let chapter = story_chapter(*step);
    let continue_text = if !*revealed && !reduced_motion() {
        "Tiny đang kể…"
    } else if *step + 1 >= story_total {
        "Chạm để nhận món quà  →"
    } else {
        "Chạm để nghe Tiny kể tiếp  →"
    };
    let scene_classes = classes!(
        "scene",
        "scene-intro",
        if !story_done { "has-story" } else { "has-gift" },
        format!("chapter-{}", chapter),
        format!("story-index-{}", (*step).min(story_total)),
        if *holding { "is-holding" } else { "" },
        if *opening { "is-opening" } else { "" },
        if props.leaving { "is-leaving" } else { "" }
    );

    html! {
        <section class={scene_classes} id="intro" tabindex="0" data-chapter={chapter} data-act={(*step).min(story_total).to_string()} aria-label="Tiny kể chuyện. Chạm lời kể, nhấn Enter hoặc phím mũi tên để tiếp tục." onkeydown={on_story_key}>
            { svg_defs() }
            { act_backdrop() }
            <div class="intro-grain" aria-hidden="true"></div>
            <div class="winter-moon" aria-hidden="true"></div>
            { crate::art::winter_village() }
            <div class="story-atmosphere" aria-hidden="true">
                <span class="story-orbit story-orbit-one"></span>
                <span class="story-orbit story-orbit-two"></span>
                <span class="story-star story-star-one">{"✦"}</span>
                <span class="story-star story-star-two">{"✧"}</span>
                <span class="story-star story-star-three">{"✧"}</span>
                <span class="story-petal story-petal-one">{"✿"}</span>
                <span class="story-petal story-petal-two">{"✿"}</span>
            </div>
            <div class="snow-border snow-border-top" aria-hidden="true">{ snowflake_row(0) }</div>
            <div class="snow-border snow-border-bottom" aria-hidden="true">{ snowflake_row(1) }</div>
            { sparkle_field(40, 3) }
            <header class="site-header intro-header">
                <a class="wordmark" href="./" aria-label="Noël — về màn đầu"><svg><use href="#snowflake"/></svg><span>{"noël"}<span class="wordmark-dot">{"."}</span></span></a>
                <button id="intro-motion-toggle" class="intro-motion-toggle" type="button" onclick={toggle_motion} aria-pressed={(!*motion_reduced).to_string()}>{if *motion_reduced { "Bật hoạt ảnh" } else { "Giảm chuyển động" }}</button>
            </header>
            <div class={classes!("intro-content", if story_done { "intro-gift-content" } else { "intro-story-content" })} onclick={on_story_click}>
                if !story_done {
                    <div class="story-layer" data-step={step.to_string()} data-mood={story_mood(*step)}>
                        <div class={classes!("story-character", if !*revealed && !*story_leaving { "is-speaking" } else { "" })}>
                            <span class="tiny-stage-orbit" aria-hidden="true"></span>
                            { crate::art::tiny_actor(story_mood(*step)) }
                            <span class="tiny-stage-name" aria-hidden="true">{"TINY"}<small>{"người giữ những điều ấm áp"}</small></span>
                            if (2..=4).contains(&*step) {<div class="tiny-letter" aria-hidden="true"><span>{"♡"}</span><small>{format!("Gửi {}", props.content.recipient)}</small></div>}
                            if *step == TREE_STORY_STEP {<div class="forest-gate" aria-hidden="true"><span>{"✦"}</span><i></i><i></i><i></i><i></i></div>}
                            <div class="tiny-story-props" aria-hidden="true">
                                <span class="tiny-prop tiny-prop-sleep">{"z z"}</span>
                                <span class="tiny-prop tiny-prop-hello">{"✧"}</span>
                                <span class="tiny-prop tiny-prop-magic">{"✦"}</span>
                                <span class="tiny-prop tiny-prop-heart">{"♡"}</span>
                                <span class="tiny-prop tiny-prop-tree">{"🎄"}</span>
                                <span class="tiny-prop tiny-prop-gifts">{"🎁"}</span>
                            </div>
                            <span class="story-character-glow" aria-hidden="true"></span>
                        </div>
                        <div class="story-copy" aria-live="polite" aria-atomic="true">
                            <span class="story-quote" aria-hidden="true">{"“"}</span>
                            <div class="story-meta">
                                <span class="sr-only">{format!("Tiny, câu {} trên {}. ", *step + 1, story_total)}</span>
                                <span class="story-speaker" aria-hidden="true"><i class="story-speaker-mark"></i>{"TINY NÓI NHỎ"}<span>{format!("{:02} / {:02}", *step + 1, story_total)}</span></span>
                            </div>
                            <div class="story-line-slot">
                                { story_line(*step, &text, *revealed, *story_leaving) }
                            </div>
                            <span class="story-progress" aria-hidden="true">
                                { for (0..story_total).map(|i| html! {
                                    <i class={classes!(
                                        if i < *step { "is-done" } else { "" },
                                        if i == *step { "is-current" } else { "" },
                                    )}></i>
                                }) }
                            </span>
                            <div class="story-controls">
                                <button id="story-prev" class="story-prev" type="button" aria-label="Về câu trước" disabled={*step == 0}
                                    onclick={previous.reform(|e: MouseEvent| e.stop_propagation())}>{"← Câu trước"}</button>
                                <span class="story-continue" aria-hidden="true">{continue_text}</span>
                            </div>
                            <div class="story-actions">
                                <span class="story-key-hint" aria-hidden="true"><kbd>{"←"}</kbd><kbd>{"→"}</kbd>{" hoặc "}<kbd>{"Enter"}</kbd></span>
                                if *step == TREE_STORY_STEP {
                                    <button id="decor-story-open" class="decor-story-open" type="button" aria-haspopup="dialog" onclick={open_decor.reform(|e:MouseEvent|{e.stop_propagation();})}>{"✧ Cùng Tiny chọn cây"}<span>{"Ghé vườn ươm, mang về một mùa xanh"}</span></button>
                                }
                            </div>
                        </div>
                    </div>
                } else {
                    <div class="eyebrow intro-eyebrow"><span></span>{" MÙA CỦA NHỮNG ĐIỀU ẤM ÁP "}<span></span></div>
                    <h1 id="intro-title" class="intro-title" aria-label="có một món quà dành cho bạn">
                        {"Có một món quà"}<br/><span>{"dành cho bạn"}</span>
                    </h1>
                    <p class="intro-subtitle">{"nhấn giữ một chút để mở món quà nhé"}</p>
                    <div class="gift-stage">
                        <span class="gift-aura" aria-hidden="true"></span>
                        <span class="gift-floorlight" aria-hidden="true"></span>
                        <div class="tiny-morph" aria-hidden="true">{ crate::art::tiny_actor("excited") }</div>
                        <div class="gift-halo" aria-hidden="true"></div>
                        <svg class="gift-spark gift-spark-one" aria-hidden="true"><use href="#sparkle"/></svg>
                        <svg class="gift-spark gift-spark-two" aria-hidden="true"><use href="#sparkle"/></svg>
                        <svg class="gift-spark gift-spark-three" aria-hidden="true"><use href="#sparkle"/></svg>
                        <svg class="gift-spark gift-spark-four" aria-hidden="true"><use href="#sparkle"/></svg>
                        <svg class="gift-spark gift-spark-five" aria-hidden="true"><use href="#sparkle"/></svg>
                        <button ref={button_ref.clone()} id="open-gift" class="hero-gift" type="button" aria-label="Nhấn giữ để mở món quà" aria-describedby="hold-hint"
                            onpointerdown={on_pointer_down}
                            onpointerup={stop_pointer.clone()}
                            onpointercancel={stop_pointer.clone()}
                            onlostpointercapture={stop_pointer.clone()}
                            oncontextmenu={Callback::from(|e: MouseEvent| e.prevent_default())}
                            onkeydown={on_key_down}
                            onkeyup={on_key_up}
                            onblur={stop_focus.clone()}>
                            <svg class="hold-ring" viewBox="0 0 240 240" aria-hidden="true">
                                <circle class="ring-track" cx="120" cy="120" r="111"/>
                                <circle ref={ring_ref.clone()} class="ring-progress" cx="120" cy="120" r="111"/>
                            </svg>
                            { present_art() }
                        </button>
                        <p class="hold-hint" id="hold-hint"><span class="hold-dot"></span><span ref={label_ref.clone()} id="hold-label">{"GIỮ MỘT CHÚT, ĐIỀU KỲ DIỆU ĐANG ĐẾN"}</span></p>
                    </div>
                    <p class="intro-note">{"Có những món quà không cần gói bằng giấy."}<br/>{"Chỉ cần một chút yêu thương."}</p>
                }
            </div>
            <footer class="scene-footer intro-footer"><span>{format!("Gửi {}, với tất cả dịu dàng", props.content.recipient)}</span><span class="scene-count">{"01 / 02"}</span><span>{format!("Made with love · {}", props.content.sender)}</span></footer>
        </section>
    }
}
