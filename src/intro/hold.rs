use std::cell::RefCell;
use std::rc::Rc;

use gloo_timers::callback::{Interval, Timeout};
use web_sys::{Element, HtmlElement};
use yew::events::{FocusEvent, KeyboardEvent, PointerEvent};
use yew::prelude::*;

use super::gift::GiftBindings;
use super::input;
use crate::util::now;

/// Hai chặng của trang mở đầu: phim chữ động và màn hình giữ hộp quà.
#[derive(Clone, Copy, PartialEq, Eq)]
pub(super) enum StoryMoment {
    Film,
    Gift,
}

impl StoryMoment {
    pub(super) fn is_gift(self) -> bool {
        matches!(self, Self::Gift)
    }
}

const HOLD_DURATION: f64 = 1650.0;
const RING_LENGTH: f64 = 697.44;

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

fn stop_holding(core: &HoldCore) {
    {
        let mut s = core.state.borrow_mut();
        if s.finished {
            return;
        }
        s.interval.take();
        s.timeout.take();
    }
    if !*core.holding {
        return;
    }
    core.holding.set(false);
    ring_style(
        &core.ring_ref,
        "stroke-dashoffset .4s ease-out",
        RING_LENGTH,
    );
    label_text(&core.label_ref, "GIỮ MỘT CHÚT, ĐIỀU KỲ DIỆU ĐANG ĐẾN");
}

fn finish_holding(core: &HoldCore) {
    {
        let mut s = core.state.borrow_mut();
        if s.finished {
            return;
        }
        s.finished = true;
        s.interval.take();
        s.timeout.take();
    }
    core.holding.set(false);
    core.opening.set(true);
    ring_style(&core.ring_ref, "none", 0.0);
    core.onopen.emit(());
}

#[derive(Clone)]
pub(super) struct HoldCore {
    moment: StoryMoment,
    holding: UseStateHandle<bool>,
    opening: UseStateHandle<bool>,
    state: Rc<RefCell<HoldState>>,
    ring_ref: NodeRef,
    label_ref: NodeRef,
    button_ref: NodeRef,
    onopen: Callback<()>,
    onmusicstart: Callback<()>,
}

impl HoldCore {
    pub(super) fn button_ref(&self) -> &NodeRef {
        &self.button_ref
    }

    pub(super) fn begin_hold(&self) {
        if !self.moment.is_gift() {
            return;
        }
        {
            let s = self.state.borrow();
            if s.finished || *self.holding {
                return;
            }
        }
        if let Some(btn) = self.button_ref.cast::<HtmlElement>() {
            let _ = btn.focus();
        }
        self.onmusicstart.emit(());
        self.state.borrow_mut().started = now();
        self.holding.set(true);
        ring_style(&self.ring_ref, "none", RING_LENGTH);
        // Commit the starting stroke before the browser interpolates the hold.
        if let Some(ring) = self.ring_ref.cast::<Element>() {
            let _ = ring.get_bounding_client_rect();
        }
        ring_style(&self.ring_ref, "stroke-dashoffset 1.65s linear", 0.0);
        label_text(&self.label_ref, "ĐANG GÓI GHÉM MỘT CHÚT YÊU THƯƠNG…");

        let interval_core = self.clone();
        let interval = Interval::new(100, move || {
            let started = interval_core.state.borrow().started;
            let progress = ((now() - started) / HOLD_DURATION).min(1.0);
            if progress > 0.4 {
                label_text(
                    &interval_core.label_ref,
                    "SẮP ĐẾN RỒI, GIỮ THÊM MỘT CHÚT NHÉ…",
                );
            }
        });
        self.state.borrow_mut().interval = Some(interval);

        let timeout_core = self.clone();
        let timeout = Timeout::new(HOLD_DURATION as u32, move || {
            finish_holding(&timeout_core);
        });
        self.state.borrow_mut().timeout = Some(timeout);
    }

    pub(super) fn end_hold(&self) {
        stop_holding(self);
    }

    fn release_callback(&self) -> Callback<()> {
        let core = self.clone();
        Callback::from(move |_: ()| stop_holding(&core))
    }
}

#[derive(Clone)]
pub(super) struct HoldController {
    core: HoldCore,
    on_pointer_down: Callback<PointerEvent>,
    stop_pointer: Callback<PointerEvent>,
    stop_focus: Callback<FocusEvent>,
    on_key_down: Callback<KeyboardEvent>,
    on_key_up: Callback<KeyboardEvent>,
}

impl HoldController {
    pub(super) fn holding(&self) -> bool {
        *self.core.holding
    }

    pub(super) fn opening(&self) -> bool {
        *self.core.opening
    }

    pub(super) fn reset_ring(&self) {
        ring_style(&self.core.ring_ref, "none", RING_LENGTH);
    }

    pub(super) fn clear_timers(&self) {
        let mut s = self.core.state.borrow_mut();
        s.interval.take();
        s.timeout.take();
    }

    pub(super) fn into_bindings(self) -> GiftBindings {
        let HoldController {
            core,
            on_pointer_down,
            stop_pointer,
            stop_focus,
            on_key_down,
            on_key_up,
        } = self;
        let HoldCore {
            button_ref,
            ring_ref,
            label_ref,
            ..
        } = core;
        GiftBindings {
            button_ref,
            ring_ref,
            label_ref,
            on_pointer_down,
            stop_pointer,
            stop_focus,
            on_key_down,
            on_key_up,
        }
    }
}

#[hook]
pub(super) fn use_hold_controller(
    moment: StoryMoment,
    onopen: &Callback<()>,
    onmusicstart: &Callback<()>,
) -> HoldController {
    let holding = use_state(|| false);
    let opening = use_state(|| false);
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
    let core = HoldCore {
        moment,
        holding,
        opening,
        state,
        ring_ref,
        label_ref,
        button_ref,
        onopen: onopen.clone(),
        onmusicstart: onmusicstart.clone(),
    };
    let stop = core.release_callback();
    HoldController {
        on_pointer_down: input::pointer_down(&core),
        stop_pointer: input::stop_pointer(&stop),
        stop_focus: input::stop_focus(&stop),
        on_key_down: input::key_down(&core),
        on_key_up: input::key_up(&core),
        core,
    }
}
