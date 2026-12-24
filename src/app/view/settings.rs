use crate::app::state::AppState;
use crate::config::Content;
use crate::settings::{Settings, SettingsProps};
use std::rc::Rc;
use yew::prelude::*;

pub fn render(state: &AppState, onchange: Callback<Rc<Content>>, toast: &Callback<String>) -> Html {
    let props = SettingsProps {
        content: (*state.content).clone(),
        onchange,
        toast: toast.clone(),
    };
    html! {
        <Settings
            content={props.content}
            onchange={props.onchange}
            toast={props.toast}
        />
    }
}
