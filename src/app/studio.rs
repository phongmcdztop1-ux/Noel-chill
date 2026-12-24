use super::state::{StudioState, ToastState};
use crate::{tree_design, util};
use std::rc::Rc;
use yew::prelude::*;

impl StudioState {
    pub fn decorate_intro(&self) -> Callback<()> {
        let state = self.clone();
        Callback::from(move |_: ()| {
            state.editing.set(false);
            state.open.set(true);
        })
    }

    pub fn decorate_room(&self) -> Callback<()> {
        let state = self.clone();
        Callback::from(move |_: ()| {
            state.editing.set(true);
            state.open.set(true);
        })
    }

    pub fn close_callback(&self) -> Callback<()> {
        let state = self.clone();
        Callback::from(move |_: ()| state.open.set(false))
    }

    pub fn apply_callback(&self, toast: &ToastState) -> Callback<tree_design::TreeDesign> {
        let state = self.clone();
        let toast = toast.clone();
        Callback::from(move |design: tree_design::TreeDesign| {
            let saved = util::store(tree_design::STORAGE_KEY, &design.encode());
            state.design.set(Rc::new(design));
            state.open.set(false);
            if !saved {
                toast.show(
                    "Cây đã sẵn sàng cho lần xem này; trình duyệt đang chặn lưu thiết kế.".into(),
                );
            }
        })
    }
}
