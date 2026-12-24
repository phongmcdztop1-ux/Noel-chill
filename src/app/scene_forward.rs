use super::state::{Scene, SceneState};
use crate::{snow, util};
use gloo_timers::callback::Timeout;
use yew::prelude::*;

impl SceneState {
    pub fn burst_transition(&self, from: Scene, to: Scene) -> Callback<()> {
        let state = self.clone();
        Callback::from(move |_: ()| {
            if *state.busy.borrow() || *state.scene != from {
                return;
            }
            *state.busy.borrow_mut() = true;
            state.timers.borrow_mut().clear();
            state.leaving.set(true);
            let first = state.clone();
            let second = state.clone();
            let duration = if util::reduced_motion() { 0 } else { 450 };
            state
                .timers
                .borrow_mut()
                .push(Timeout::new(duration, move || {
                    first.scene.set(to);
                    util::scroll_top();
                    first.leaving.set(false);
                    first.entering.set(true);
                    *first.busy.borrow_mut() = false;
                    first.burst_event.set(Some(snow::Burst {
                        x: 600.0,
                        y: 320.0,
                        strength: 1,
                    }));
                    first.burst.set(*first.burst + 1);
                }));
            state
                .timers
                .borrow_mut()
                .push(Timeout::new(duration + 650, move || {
                    second.entering.set(false);
                }));
        })
    }

    pub fn burst_callback(&self) -> Callback<(f64, f64, u8)> {
        let state = self.clone();
        Callback::from(move |(x, y, strength): (f64, f64, u8)| {
            state.burst_event.set(Some(snow::Burst { x, y, strength }));
            state.burst.set(*state.burst + 1);
        })
    }
}
