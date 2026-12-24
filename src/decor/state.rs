use super::data::{save_favorites, HISTORY_LIMIT};
use crate::tree_design::TreeDesign;
use gloo_timers::callback::Timeout;
use std::{cell::RefCell, rc::Rc};
use yew::prelude::*;

/// Shared studio handles bundled so callbacks capture one context instead of many handles.
#[derive(Clone)]
pub(super) struct StudioState {
    pub(super) draft: UseStateHandle<TreeDesign>,
    pub(super) history: UseStateHandle<Vec<TreeDesign>>,
    pub(super) favorites: UseStateHandle<Vec<usize>>,
    pub(super) search: UseStateHandle<String>,
    pub(super) species_filter: UseStateHandle<&'static str>,
    pub(super) step: UseStateHandle<usize>,
    pub(super) furthest: UseStateHandle<usize>,
    pub(super) finishing: UseStateHandle<bool>,
    pub(super) modal_error: UseStateHandle<bool>,
    pub(super) timer: Rc<RefCell<Option<Timeout>>>,
}

impl StudioState {
    pub(super) fn draft_copy(&self) -> TreeDesign {
        (*self.draft).clone()
    }

    /// Replace the draft and remember the previous one so it can be undone later.
    pub(super) fn remember(&self, next: TreeDesign) {
        let mut past = (*self.history).clone();
        past.push(self.draft_copy());
        if past.len() > HISTORY_LIMIT {
            past.remove(0);
        }
        self.history.set(past);
        self.draft.set(next);
    }

    /// Apply an edit through the undo history.
    pub(super) fn edit(&self, update: impl FnOnce(&mut TreeDesign)) {
        let mut next = self.draft_copy();
        update(&mut next);
        self.remember(next);
    }

    /// Apply an edit only when it changes the draft, matching slider semantics.
    pub(super) fn edit_if_changed(&self, update: impl FnOnce(&mut TreeDesign)) {
        let mut next = self.draft_copy();
        update(&mut next);
        if next != *self.draft {
            self.remember(next);
        }
    }

    /// Typing the name does not create undo history entries.
    pub(super) fn set_name(&self, raw: &str) {
        let mut next = self.draft_copy();
        next.name = raw.chars().filter(|c| !c.is_control()).take(40).collect();
        self.draft.set(next);
    }

    pub(super) fn undo(&self) {
        let mut past = (*self.history).clone();
        if let Some(mut previous) = past.pop() {
            // The typed name follows the visitor, not the undo stack.
            let name = self.draft.name.clone();
            previous.name = name;
            if TreeDesign::decode(&previous.encode()).is_ok() || previous.name.trim().is_empty() {
                self.history.set(past);
                self.draft.set(previous);
            }
        }
    }

    pub(super) fn toggle_favorite(&self, index: usize) {
        let mut ids = (*self.favorites).clone();
        if let Some(pos) = ids.iter().position(|id| *id == index) {
            ids.remove(pos);
        } else {
            ids.push(index);
            ids.sort_unstable();
        }
        save_favorites(&ids);
        self.favorites.set(ids);
    }
}
