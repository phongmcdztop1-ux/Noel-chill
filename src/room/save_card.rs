use super::context::{RoomCells, RoomUi};
use crate::{config::Content, export};
use std::{cell::RefCell, rc::Rc};
use yew::prelude::*;

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub(super) enum CardSelection {
    Selected,
    All,
}

#[derive(Clone)]
struct SaveCardCtx {
    selected: UseStateHandle<Option<usize>>,
    content: Rc<Content>,
    saving: UseStateHandle<bool>,
    toast: Callback<String>,
    alive: Rc<RefCell<bool>>,
}

pub(super) struct SaveCard {
    ctx: SaveCardCtx,
}

impl SaveCard {
    pub(super) fn new(
        ui: &RoomUi,
        content: &Rc<Content>,
        toast: &Callback<String>,
        cells: &RoomCells,
    ) -> Self {
        Self {
            ctx: SaveCardCtx {
                selected: ui.selected.clone(),
                content: content.clone(),
                saving: ui.saving.clone(),
                toast: toast.clone(),
                alive: cells.alive.clone(),
            },
        }
    }

    pub(super) fn callback(
        &self,
        mode: export::ExportMode,
        selection: CardSelection,
    ) -> Callback<MouseEvent> {
        let ctx = self.ctx.clone();
        Callback::from(move |_: MouseEvent| {
            if *ctx.saving {
                return;
            }
            let indices = match selection {
                CardSelection::All => (0..6).collect::<Vec<_>>(),
                CardSelection::Selected => ctx.selected.iter().copied().collect(),
            };
            if indices.is_empty() {
                return;
            }
            ctx.saving.set(true);
            let encoded = export::card_data(&ctx.content, &indices);
            let inner = ctx.clone();
            wasm_bindgen_futures::spawn_local(async move {
                let message = match export::export_cards(&encoded, mode).await {
                    Ok(s) => s.as_string().unwrap_or_else(|| "Đã tạo thiệp.".into()),
                    Err(e) => js_sys::Reflect::get(&e, &"message".into())
                        .ok()
                        .and_then(|v| v.as_string())
                        .unwrap_or_else(|| "Chưa lưu được thiệp. Hãy thử lại.".into()),
                };
                if *inner.alive.borrow() {
                    inner.saving.set(false);
                    inner.toast.emit(message);
                }
            });
        })
    }
}
