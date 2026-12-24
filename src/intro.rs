mod backdrop;
mod gift;
mod hold;
mod input;
mod lifecycle;
mod motion;
mod nav;
mod story;

use std::rc::Rc;

use yew::prelude::*;

use backdrop::{act_backdrop, snowflake_row, story_atmosphere};
use gift::gift_content;
use hold::use_hold_controller;
use lifecycle::use_intro_lifecycle;
use motion::use_motion_toggle;
use nav::{use_story_nav, DecorState};
use story::{story_chapter, story_layer, use_story_reveal, StoryMoment};

use crate::art::{sparkle_field, svg_defs, winter_village};
use crate::config::Content;
use crate::model::INTRO_STORY;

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
    let decor_state = if props.decorating {
        DecorState::Decorating
    } else {
        DecorState::Idle
    };
    let nav = use_story_nav(decor_state, &props.ondecorate);
    let text = use_story_reveal(&nav, &props.content);
    let moment = StoryMoment::for_step(nav.step());
    let hold = use_hold_controller(moment, &props.onopen, &props.onmusicstart);
    use_intro_lifecycle(&nav, &hold);

    let step = nav.step();
    let story_total = INTRO_STORY.len();
    let story_done = nav.is_story_done();
    let chapter = story_chapter(step);
    let holding = hold.holding();
    let opening = hold.opening();
    let scene_classes = classes!(
        "scene",
        "scene-intro",
        if !story_done { "has-story" } else { "has-gift" },
        format!("chapter-{}", chapter),
        format!("story-index-{}", step.min(story_total)),
        if holding { "is-holding" } else { "" },
        if opening { "is-opening" } else { "" },
        if props.leaving { "is-leaving" } else { "" }
    );
    let content_html = if story_done {
        gift_content(hold.into_bindings())
    } else {
        story_layer(&nav, &props.content, &text)
    };
    let on_story_key = nav.on_story_key().clone();
    let on_story_click = nav.on_story_click().clone();

    html! {
        <section class={scene_classes} id="intro" tabindex="0" data-chapter={chapter} data-act={step.min(story_total).to_string()} aria-label="Tiny kể chuyện. Chạm lời kể, nhấn Enter hoặc phím mũi tên để tiếp tục." onkeydown={on_story_key}>
            { svg_defs() }
            { act_backdrop() }
            <div class="intro-grain" aria-hidden="true"></div>
            <div class="winter-moon" aria-hidden="true"></div>
            { winter_village() }
            { story_atmosphere() }
            <div class="snow-border snow-border-top" aria-hidden="true">{ snowflake_row(0) }</div>
            <div class="snow-border snow-border-bottom" aria-hidden="true">{ snowflake_row(1) }</div>
            { sparkle_field(40, 3) }
            <header class="site-header intro-header">
                <a class="wordmark" href="./" aria-label="Noël — về màn đầu"><svg><use href="#snowflake"/></svg><span>{"noël"}<span class="wordmark-dot">{"."}</span></span></a>
                <button id="intro-motion-toggle" class="intro-motion-toggle" type="button" onclick={toggle_motion} aria-pressed={(!*motion_reduced).to_string()}>{if *motion_reduced { "Bật hoạt ảnh" } else { "Giảm chuyển động" }}</button>
            </header>
            <div class={classes!("intro-content", if story_done { "intro-gift-content" } else { "intro-story-content" })} onclick={on_story_click}>
                { content_html }
            </div>
            <footer class="scene-footer intro-footer"><span>{format!("Gửi {}, với tất cả dịu dàng", props.content.recipient)}</span><span class="scene-count">{"01 / 02"}</span><span>{format!("Made with love · {}", props.content.sender)}</span></footer>
        </section>
    }
}
