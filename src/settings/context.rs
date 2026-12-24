use super::component::SettingsProps;
use crate::config::Content;
use std::{cell::RefCell, rc::Rc};
use yew::prelude::*;

/// State hooks owned by the settings component.
pub struct SettingsHandles {
    pub draft: UseStateHandle<Content>,
    pub dialog: NodeRef,
    pub file_ref: NodeRef,
    pub share_ref: NodeRef,
    pub error: UseStateHandle<String>,
    pub link: UseStateHandle<String>,
    pub preview_index: UseStateHandle<usize>,
    pub offset_text: UseStateHandle<String>,
    pub generation: Rc<RefCell<u32>>,
}

/// Shared handles and callbacks threaded into the settings event handlers.
#[derive(Clone)]
pub struct SettingsCtx {
    pub content: Rc<Content>,
    pub onchange: Callback<Rc<Content>>,
    pub toast: Callback<String>,
    pub draft: UseStateHandle<Content>,
    pub dialog: NodeRef,
    pub file_ref: NodeRef,
    pub share_ref: NodeRef,
    pub error: UseStateHandle<String>,
    pub link: UseStateHandle<String>,
    pub preview_index: UseStateHandle<usize>,
    pub offset_text: UseStateHandle<String>,
    pub generation: Rc<RefCell<u32>>,
}

impl SettingsCtx {
    pub fn new(props: &SettingsProps, handles: SettingsHandles) -> Self {
        Self {
            content: props.content.clone(),
            onchange: props.onchange.clone(),
            toast: props.toast.clone(),
            draft: handles.draft,
            dialog: handles.dialog,
            file_ref: handles.file_ref,
            share_ref: handles.share_ref,
            error: handles.error,
            link: handles.link,
            preview_index: handles.preview_index,
            offset_text: handles.offset_text,
            generation: handles.generation,
        }
    }
}
