use yew::prelude::*;

use super::hold::HoldController;
use super::nav::StoryNav;
use crate::util::set_theme_color;

#[hook]
pub(super) fn use_intro_lifecycle(nav: &StoryNav, hold: &HoldController) {
    // Keep the theme colour in sync with the scene, like the original script.
    use_effect_with((), |_| {
        set_theme_color("#102b2c");
    });
    let nav = nav.clone();
    let hold = hold.clone();
    use_effect_with((), move |_| {
        hold.reset_ring();
        crate::util::focus_id("intro");
        move || {
            nav.clear_advance_timeout();
            hold.clear_timers();
        }
    });
}
