use super::{content_sync, context::PlayerContext, lifecycle};
use yew::prelude::*;

#[hook]
pub(super) fn use_player_effects(ctx: PlayerContext) {
    lifecycle::use_audio_lifecycle(ctx.clone());
    content_sync::use_content_sync(ctx);
}
