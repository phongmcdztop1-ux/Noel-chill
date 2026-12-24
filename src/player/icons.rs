use yew::prelude::*;

pub(super) fn icon_play() -> Html {
    html! { <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M8 5.4v13.2L19 12Z" fill="currentColor"/></svg> }
}

pub(super) fn icon_pause() -> Html {
    html! { <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="7" y="5.5" width="3.4" height="13" rx="1.2" fill="currentColor"/><rect x="13.6" y="5.5" width="3.4" height="13" rx="1.2" fill="currentColor"/></svg> }
}

pub(super) fn icon_retry() -> Html {
    html! { <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M19 12a7 7 0 1 1-2.05-4.95" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M19.2 4.6v4.2h-4.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg> }
}

pub(super) fn icon_sliders() -> Html {
    html! { <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 7h8M18 7h2M4 12h3M11 12h9M4 17h10M19 17h1"/><circle cx="15" cy="7" r="2.2"/><circle cx="8.6" cy="12" r="2.2"/><circle cx="16.4" cy="17" r="2.2"/></g></svg> }
}

pub(super) fn icon_playlist() -> Html {
    html! { <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 7h9M4 12h7M4 17h5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M15.6 16.5V7.1l4.1-1.1v8.7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="13.9" cy="16.7" r="1.9" fill="currentColor"/><circle cx="18" cy="14.7" r="1.9" fill="currentColor"/></svg> }
}

pub(super) fn icon_search() -> Html {
    html! { <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="11" cy="11" r="6.2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="m16 16 4 4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg> }
}
