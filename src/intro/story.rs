use std::cell::RefCell;
use std::rc::Rc;

use gloo_timers::callback::Timeout;
use yew::events::MouseEvent;
use yew::prelude::*;

use super::nav::StoryNav;
use crate::art::tiny_actor;
use crate::config::Content;
use crate::model::INTRO_STORY;
use crate::tree_design::TREE_STORY_STEP;
use crate::util::{animated_text_parts, reduced_motion, text_reveal_duration};

#[derive(Clone, Copy, PartialEq, Eq)]
pub(super) enum StoryMoment {
    Story,
    Gift,
}

impl StoryMoment {
    pub(super) fn for_step(step: usize) -> Self {
        if step >= INTRO_STORY.len() {
            Self::Gift
        } else {
            Self::Story
        }
    }

    pub(super) fn is_gift(self) -> bool {
        matches!(self, Self::Gift)
    }
}

#[derive(Clone, Copy, PartialEq, Eq)]
enum RevealState {
    Hidden,
    Revealed,
}

impl RevealState {
    fn class(self) -> &'static str {
        match self {
            Self::Revealed => "is-revealed",
            Self::Hidden => "",
        }
    }
}

#[derive(Clone, Copy, PartialEq, Eq)]
enum LeaveState {
    Present,
    Leaving,
}

impl LeaveState {
    fn class(self) -> &'static str {
        match self {
            Self::Leaving => "is-leaving",
            Self::Present => "",
        }
    }
}

fn story_line(index: usize, text: &str, reveal: RevealState, leave: LeaveState) -> Html {
    let class = classes!("story-line", reveal.class(), leave.class());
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
pub(super) fn story_chapter(index: usize) -> &'static str {
    match index {
        0 => "night",
        1 | 2 => "cozy",
        3..=5 => "letter",
        6 | 7 => "forest",
        8 | 9 => "workshop",
        _ => "gift",
    }
}

#[hook]
pub(super) fn use_story_reveal(nav: &StoryNav, content: &Rc<Content>) -> Rc<str> {
    let reveal_timeout: Rc<RefCell<Option<Timeout>>> = use_ref(|| RefCell::new(None));
    let text: Rc<str> = content
        .story
        .get(nav.step())
        .map(|line| Rc::from(line.as_str()))
        .unwrap_or_else(|| Rc::from(""));
    let step = nav.step();
    let revealed = nav.revealed_handle().clone();
    use_effect_with((step, text.clone()), move |(step, text)| {
        reveal_timeout.borrow_mut().take();
        if *step < INTRO_STORY.len() && !reduced_motion() {
            revealed.set(false);
            let duration = text_reveal_duration(text);
            *reveal_timeout.borrow_mut() = Some(Timeout::new(duration, move || revealed.set(true)));
        } else {
            revealed.set(true);
            crate::util::focus_id("open-gift");
        }
        move || {
            reveal_timeout.borrow_mut().take();
        }
    });
    text
}

pub(super) fn story_layer(nav: &StoryNav, content: &Content, text: &str) -> Html {
    let step = nav.step();
    let story_total = INTRO_STORY.len();
    let reveal = if nav.revealed() {
        RevealState::Revealed
    } else {
        RevealState::Hidden
    };
    let leave = if nav.story_leaving() {
        LeaveState::Leaving
    } else {
        LeaveState::Present
    };
    let speaking = reveal == RevealState::Hidden && leave == LeaveState::Present;
    let mood = story_mood(step);
    html! {
        <div class="story-layer" data-step={step.to_string()} data-mood={mood}>
            <div class={classes!("story-character", if speaking { "is-speaking" } else { "" })}>
                <span class="tiny-stage-orbit" aria-hidden="true"></span>
                { tiny_actor(mood) }
                <span class="tiny-stage-name" aria-hidden="true">{"TINY"}<small>{"người giữ những điều ấm áp"}</small></span>
                if (2..=4).contains(&step) {<div class="tiny-letter" aria-hidden="true"><span>{"♡"}</span><small>{format!("Gửi {}", content.recipient)}</small></div>}
                if step == TREE_STORY_STEP {<div class="forest-gate" aria-hidden="true"><span>{"✦"}</span><i></i><i></i><i></i><i></i></div>}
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
                    <span class="sr-only">{format!("Tiny, câu {} trên {}. ", step + 1, story_total)}</span>
                    <span class="story-speaker" aria-hidden="true"><i class="story-speaker-mark"></i>{"TINY NÓI NHỎ"}<span>{format!("{:02} / {:02}", step + 1, story_total)}</span></span>
                </div>
                <div class="story-line-slot">
                    { story_line(step, text, reveal, leave) }
                </div>
                <span class="story-progress" aria-hidden="true">
                    { for (0..story_total).map(|i| html! {
                        <i class={classes!(
                            if i < step { "is-done" } else { "" },
                            if i == step { "is-current" } else { "" },
                        )}></i>
                    }) }
                </span>
                <div class="story-actions">
                    <span class="story-key-hint" aria-hidden="true"><kbd>{"←"}</kbd><kbd>{"→"}</kbd>{" hoặc "}<kbd>{"Enter"}</kbd></span>
                    if step == TREE_STORY_STEP {
                        <button id="decor-story-open" class="decor-story-open" type="button" aria-haspopup="dialog" onclick={nav.open_decor().reform(|e: MouseEvent| { e.stop_propagation(); })}>{"✧ Cùng Tiny chọn cây"}<span>{"Ghé vườn ươm, mang về một mùa xanh"}</span></button>
                    }
                </div>
            </div>
        </div>
    }
}
