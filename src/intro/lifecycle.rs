use yew::prelude::*;

use super::hold::HoldController;
use crate::util;

#[hook]
pub(super) fn use_intro_lifecycle(hold: &HoldController) {
    // Keep the theme colour in sync with the scene.
    use_effect_with((), |_| {
        util::set_theme_color("#102b2c");
    });
    let hold = hold.clone();
    use_effect_with((), move |_| {
        hold.reset_ring();
        util::focus_id("intro");
        move || {
            hold.clear_timers();
        }
    });
}
