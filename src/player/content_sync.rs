use super::{context::PlayerContext, track};
use crate::{lyrics, model::MUSIC_CONFIG};
use std::rc::Rc;
use web_sys::{HtmlAudioElement, Url};
use yew::prelude::*;

#[hook]
pub(super) fn use_content_sync(ctx: PlayerContext) {
    let deps = (
        ctx.content.music_src.clone(),
        ctx.content.music_title.clone(),
        ctx.content.music_artist.clone(),
        ctx.content.lyric_offset,
    );
    use_effect_with(deps, move |_| {
        let audio = ctx.audio_ref.cast::<HtmlAudioElement>();
        let first = *ctx.state.first_content_effect.borrow();
        *ctx.state.first_content_effect.borrow_mut() = false;

        if let Some(audio) = &audio {
            // Returning from the garden remounts the player: a local file may
            // still be playing from its blob URL. Keep it going on that first
            // run only; later content edits (settings, another file) replace it.
            let current_src = audio.get_attribute("src").unwrap_or_default();
            if first
                && current_src.starts_with("blob:")
                && !audio.paused()
                && audio.error().is_none()
            {
                ctx.state.custom.set(true);
                ctx.state.track.set(0);
                ctx.state.name.set(
                    audio
                        .get_attribute("data-local-name")
                        .unwrap_or_else(|| "Bài hát từ máy bạn".into()),
                );
                ctx.state.artist.set("Bài hát từ máy bạn".into());
                ctx.state.lines.set(Rc::new(vec![]));
                ctx.state.offset.set(0.0);
                return;
            }

            // The room can be remounted when coming back from the garden while
            // the bundled second track is still playing. Restore that choice
            // instead of snapping back to the default song.
            if first {
                let saved = track::saved_track();
                if let Some(track_info) = crate::model::BUNDLED_TRACKS.get(saved) {
                    if saved > 0 {
                        if current_src == track_info.src {
                            track::show_track(&ctx, saved);
                            return;
                        }
                        track::apply_track(&ctx, saved, track::Autoplay::StayPaused);
                        return;
                    }
                }
            }
        }

        // Default configured track (or the user edited content settings).
        track::remember_track(0);
        ctx.state.track.set(0);
        ctx.state.custom.set(false);
        if let Some(audio) = &audio {
            if audio.get_attribute("src").as_deref() != Some(ctx.content.music_src.as_str()) {
                let _ = audio.pause();
                audio.set_src(&ctx.content.music_src);
                audio.load();
                ctx.state.current.set(0.0);
                ctx.state.total.set(0.0);
            }
        }
        ctx.state.name.set(ctx.content.music_title.clone());
        ctx.state.artist.set(ctx.content.music_artist.clone());
        ctx.state
            .lines
            .set(Rc::new(if ctx.content.music_src == MUSIC_CONFIG.src {
                lyrics::defaults()
            } else {
                vec![]
            }));
        ctx.state.offset.set(ctx.content.lyric_offset);
        *ctx.state.generation.borrow_mut() += 1;
        if let Some(url) = ctx.state.object_url.borrow_mut().take() {
            let _ = Url::revoke_object_url(&url);
        }
    });
}
