use std::cell::RefCell;
use std::rc::Rc;

use gloo_timers::callback::Timeout;
use web_sys::Element;
use yew::events::{KeyboardEvent, MouseEvent};
use yew::prelude::*;

use crate::model::INTRO_STORY;
use crate::tree_design::TREE_STORY_STEP;
use crate::util::reduced_motion;

#[derive(Clone, Copy, PartialEq, Eq)]
pub(super) enum DecorState {
    Idle,
    Decorating,
}

impl DecorState {
    fn is_decorating(self) -> bool {
        matches!(self, Self::Decorating)
    }
}

#[derive(Clone, Copy, PartialEq, Eq)]
enum StepDirection {
    Forward,
    Back,
}

#[derive(Clone)]
struct FlowContext {
    step: UseStateHandle<usize>,
    revealed: UseStateHandle<bool>,
    story_leaving: UseStateHandle<bool>,
    advance_timeout: Rc<RefCell<Option<Timeout>>>,
    open_decor: Callback<()>,
    decor_requested: bool,
    decor_was_open: Rc<RefCell<bool>>,
    decor_timeout: Rc<RefCell<Option<Timeout>>>,
}

impl FlowContext {
    fn advance(&self) {
        if *self.step >= INTRO_STORY.len() || *self.story_leaving {
            return;
        }
        if !*self.revealed && !reduced_motion() {
            self.revealed.set(true);
            return;
        }
        if *self.step == TREE_STORY_STEP {
            self.open_decor.emit(());
            return;
        }
        if reduced_motion() {
            self.step.set(*self.step + 1);
            return;
        }
        self.story_leaving.set(true);
        self.schedule_step(StepDirection::Forward);
    }

    fn previous(&self) {
        if *self.step == 0 || *self.story_leaving {
            return;
        }
        if reduced_motion() {
            self.revealed.set(true);
            self.step.set(*self.step - 1);
            return;
        }
        self.story_leaving.set(true);
        self.schedule_step(StepDirection::Back);
    }

    fn schedule_step(&self, direction: StepDirection) {
        let flow = self.clone();
        *self.advance_timeout.borrow_mut() = Some(Timeout::new(160, move || {
            flow.advance_timeout.borrow_mut().take();
            flow.revealed.set(false);
            let next = match direction {
                StepDirection::Forward => *flow.step + 1,
                StepDirection::Back => (*flow.step).saturating_sub(1),
            };
            flow.step.set(next);
            flow.story_leaving.set(false);
        }));
    }

    fn clear_advance_timeout(&self) {
        self.advance_timeout.borrow_mut().take();
    }
}

#[derive(Clone)]
pub(super) struct StoryNav {
    flow: FlowContext,
    on_story_click: Callback<MouseEvent>,
    on_story_key: Callback<KeyboardEvent>,
}

impl StoryNav {
    pub(super) fn step(&self) -> usize {
        *self.flow.step
    }

    pub(super) fn is_story_done(&self) -> bool {
        self.step() >= INTRO_STORY.len()
    }

    pub(super) fn revealed(&self) -> bool {
        *self.flow.revealed
    }

    pub(super) fn story_leaving(&self) -> bool {
        *self.flow.story_leaving
    }

    pub(super) fn open_decor(&self) -> &Callback<()> {
        &self.flow.open_decor
    }

    pub(super) fn on_story_click(&self) -> &Callback<MouseEvent> {
        &self.on_story_click
    }

    pub(super) fn on_story_key(&self) -> &Callback<KeyboardEvent> {
        &self.on_story_key
    }

    pub(super) fn revealed_handle(&self) -> &UseStateHandle<bool> {
        &self.flow.revealed
    }

    pub(super) fn clear_advance_timeout(&self) {
        self.flow.clear_advance_timeout();
    }
}

#[hook]
pub(super) fn use_story_nav(decor_state: DecorState, ondecorate: &Callback<()>) -> StoryNav {
    let step = use_state(|| 0_usize);
    let revealed = use_state(reduced_motion);
    let story_leaving = use_state_eq(|| false);
    let advance_timeout: Rc<RefCell<Option<Timeout>>> = use_ref(|| RefCell::new(None));
    let decor_requested = use_state_eq(|| false);
    let decor_requested_now = *decor_requested;
    let decor_was_open = use_mut_ref(|| false);
    let decor_timeout = use_mut_ref(|| None::<Timeout>);
    let open_decor = {
        let ondecorate = ondecorate.clone();
        Callback::from(move |_: ()| {
            decor_requested.set(true);
            ondecorate.emit(());
        })
    };
    let flow = FlowContext {
        step,
        revealed,
        story_leaving,
        advance_timeout,
        open_decor,
        decor_requested: decor_requested_now,
        decor_was_open,
        decor_timeout,
    };
    {
        let flow = flow.clone();
        let decorating = decor_state.is_decorating();
        use_effect_with(decorating, move |open| {
            if !*open && *flow.decor_was_open.borrow() {
                flow.step.set(TREE_STORY_STEP + 1);
                crate::util::focus_id("intro");
            }
            *flow.decor_was_open.borrow_mut() = *open;
        });
    }
    {
        let flow = flow.clone();
        use_effect_with(
            (*flow.step, *flow.revealed, flow.decor_requested),
            move |(step, revealed, requested)| {
                let FlowContext {
                    open_decor,
                    decor_timeout,
                    ..
                } = flow;
                decor_timeout.borrow_mut().take();
                if *step == TREE_STORY_STEP && *revealed && !*requested {
                    *decor_timeout.borrow_mut() =
                        Some(Timeout::new(650, move || open_decor.emit(())));
                }
                move || {
                    decor_timeout.borrow_mut().take();
                }
            },
        );
    }
    let on_story_click = {
        let flow = flow.clone();
        Callback::from(move |_: MouseEvent| flow.advance())
    };
    let on_story_key = {
        let can_advance = *flow.step < INTRO_STORY.len();
        let flow = flow.clone();
        Callback::from(move |e: KeyboardEvent| {
            if e.is_composing() || e.alt_key() || e.ctrl_key() || e.meta_key() {
                return;
            }
            let target_id = e
                .target_dyn_into::<Element>()
                .map(|el| el.id())
                .unwrap_or_default();
            let is_story_target = matches!(target_id.as_str(), "intro" | "decor-story-open");
            let code = e.code();
            if (code == "ArrowLeft" || code == "ArrowRight") && is_story_target {
                if e.repeat() {
                    return;
                }
                e.prevent_default();
                if code == "ArrowLeft" {
                    flow.previous();
                } else if can_advance {
                    flow.advance();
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
            flow.advance();
        })
    };
    StoryNav {
        flow,
        on_story_click,
        on_story_key,
    }
}
