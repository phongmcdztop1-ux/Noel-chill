use super::state::ToastState;
use yew::prelude::*;

impl ToastState {
    pub fn show(&self, message: String) {
        self.message.set(Some(message));
    }

    pub fn show_callback(&self) -> Callback<String> {
        let state = self.clone();
        Callback::from(move |message: String| state.show(message))
    }
}
