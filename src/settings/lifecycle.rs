use super::context::SettingsCtx;
use yew::prelude::*;

/// Invalidates pending async imports when the component unmounts.
#[hook]
pub fn use_generation_cleanup(ctx: &SettingsCtx) {
    let generation = ctx.generation.clone();
    use_effect_with((), move |_| {
        move || {
            *generation.borrow_mut() += 1;
        }
    });
}
