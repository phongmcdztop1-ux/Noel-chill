use std::collections::HashSet;
use wasm_bindgen::{JsCast, JsValue};
use web_sys::Window;
use yew::prelude::*;

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum ToastVisibility {
    Show,
    Hide,
}

pub fn present_toast(visibility: ToastVisibility) {
    let Some(el) = window()
        .and_then(|w| w.document())
        .and_then(|d| d.get_element_by_id("toast"))
        .and_then(|e| e.dyn_into::<web_sys::HtmlElement>().ok())
    else {
        return;
    };
    let Ok(show) = js_sys::Reflect::get(&el, &JsValue::from_str("showPopover")) else {
        return;
    };
    if !show.is_function() {
        return;
    }
    if el.matches(":popover-open").unwrap_or(false) {
        let _ = el.hide_popover();
    }
    if matches!(visibility, ToastVisibility::Show) {
        let _ = el.show_popover();
    }
}

pub fn window() -> Option<Window> {
    web_sys::window()
}

pub fn now() -> f64 {
    window()
        .and_then(|w| w.performance())
        .map(|p| p.now())
        .unwrap_or(0.0)
}

/// Scene changes (room, snowy garden, intro) always start at the top so the
/// mobile flow never lands mid-page with its header and back button off screen.
pub fn scroll_top() {
    if let Some(w) = window() {
        w.scroll_to_with_x_and_y(0.0, 0.0);
    }
}

/// Full motion is the default so the story always feels alive. Only the explicit
/// in-app toggle (`noel-motion-v1=reduce`, mirrored on `<html data-motion="reduce">`)
/// slows animations down.
pub fn reduced_motion() -> bool {
    window()
        .and_then(|w| w.document())
        .and_then(|d| d.document_element())
        .is_some_and(|root| root.get_attribute("data-motion").as_deref() == Some("reduce"))
}

pub fn set_theme_color(color: &str) {
    if let Some(doc) = window().and_then(|w| w.document()) {
        if let Ok(Some(el)) = doc.query_selector("meta[name=\"theme-color\"]") {
            let _ = el.set_attribute("content", color);
        }
    }
}

pub fn load_opened() -> Result<HashSet<usize>, String> {
    let storage = window()
        .and_then(|w| w.local_storage().ok().flatten())
        .ok_or("Trình duyệt đang chặn lưu trữ. Tiến trình quà chỉ giữ trong lần xem này.")?;
    let raw = match storage
        .get_item("noel-opened-gifts-v1")
        .map_err(|_| "Không đọc được tiến trình đã lưu.")?
    {
        Some(current) => current,
        None => storage
            .get_item("noel-opened-gifts")
            .map_err(|_| "Không đọc được tiến trình cũ.")?
            .unwrap_or_default(),
    };
    crate::model::parse_opened(&raw)
}

pub fn save_opened(set: &HashSet<usize>) -> bool {
    let mut ids: Vec<usize> = set.iter().copied().collect();
    ids.sort_unstable();
    let raw = ids
        .iter()
        .map(|n| n.to_string())
        .collect::<Vec<_>>()
        .join(",");
    store("noel-opened-gifts-v1", &raw)
}

pub fn store(key: &str, value: &str) -> bool {
    window()
        .and_then(|w| w.local_storage().ok().flatten())
        .is_some_and(|s| s.set_item(key, value).is_ok())
}
pub fn stored(key: &str) -> Option<String> {
    window()
        .and_then(|w| w.local_storage().ok().flatten())
        .and_then(|s| s.get_item(key).ok().flatten())
}
pub fn document_hidden() -> bool {
    window()
        .and_then(|w| w.document())
        .is_some_and(|d| d.hidden())
}
pub fn focus_id(id: &str) {
    let Some(document) = window().and_then(|w| w.document()) else {
        return;
    };
    // The kinetic film focuses its skip control when the stage mounts. The
    // intro region effect runs after it on some loads, so never steal that
    // focus back to the section.
    if id == "intro"
        && document
            .active_element()
            .is_some_and(|el| el.id() == "khe-uoc-skip")
    {
        return;
    }
    if let Some(el) = document
        .get_element_by_id(id)
        .and_then(|e| e.dyn_into::<web_sys::HtmlElement>().ok())
    {
        let _ = el.focus();
    }
}

fn glyph_count(text: &str) -> usize {
    text.chars()
        .filter(|c| !c.is_whitespace() && !is_combining_mark(*c))
        .count()
}

pub fn animated_text_parts(parts: &[(&str, &str)]) -> Html {
    let total: usize = parts.iter().map(|(text, _)| glyph_count(text)).sum();
    let stagger = 17.0_f64.min(720.0 / total.saturating_sub(1).max(1) as f64);
    let mut char_index = 0_usize;

    let text: String = parts.iter().map(|(text, _)| *text).collect();
    html! {
        <>
        <span class="sr-only">{ text }</span>
        <span class="dancing-text" aria-hidden="true">
            { for parts.iter().map(|(text, class)| html! {
                <span class={class.to_string()}>
                    { for text.split_inclusive(char::is_whitespace).map(|segment| {
                        let word = segment.trim_end_matches(char::is_whitespace);
                        let whitespace = &segment[word.len()..];
                        let mut glyphs: Vec<String> = Vec::new();
                        for character in word.chars() {
                            if is_combining_mark(character) {
                                if let Some(base) = glyphs.last_mut() {
                                    base.push(character);
                                    continue;
                                }
                            }
                            glyphs.push(character.to_string());
                        }
                        let word_start = char_index;
                        char_index += glyphs.len();
                        html! {
                            <>
                                if !glyphs.is_empty() {
                                    <span class="dancing-word">
                                        { for glyphs.into_iter().enumerate().map(|(index, glyph)| html! {
                                            <span class="dancing-char" style={format!("--char-delay:{:.2}ms", (word_start + index) as f64 * stagger)}>
                                                { glyph }
                                            </span>
                                        }) }
                                    </span>
                                }
                                { whitespace.to_string() }
                            </>
                        }
                    }) }
                </span>
            }) }
        </span>
        </>
    }
}

fn is_combining_mark(character: char) -> bool {
    matches!(
        character as u32,
        0x0300..=0x036F
            | 0x1AB0..=0x1AFF
            | 0x1DC0..=0x1DFF
            | 0x20D0..=0x20FF
            | 0xFE00..=0xFE0F
            | 0xFE20..=0xFE2F
            | 0xE0100..=0xE01EF
    ) || character == '\u{200D}'
}
