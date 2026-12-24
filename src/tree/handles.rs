use super::state::View;
use crate::tree_render::TreeRenderer;
use std::{cell::RefCell, rc::Rc};
use yew::prelude::*;

#[derive(Clone)]
pub(super) struct TreeHandles {
    pub view: Rc<RefCell<View>>,
    pub viewport: NodeRef,
    pub canvas: NodeRef,
    pub renderer: Rc<RefCell<Option<Rc<TreeRenderer>>>>,
    pub paused: UseStateHandle<bool>,
    pub error: UseStateHandle<String>,
    pub saving: UseStateHandle<bool>,
    pub save_status: UseStateHandle<String>,
}
