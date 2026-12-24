use crate::{config::Content, tree_design::TreeDesign};
use std::{collections::HashSet, rc::Rc};
use yew::prelude::*;

#[derive(Properties, PartialEq)]
pub struct RoomProps {
    pub audio_ref: NodeRef,
    pub playing: UseStateHandle<bool>,
    pub audio_blocked: UseStateHandle<bool>,
    pub onback: Callback<()>,
    pub onoutside: Callback<()>,
    pub toast: Callback<String>,
    pub entering: bool,
    pub leaving: bool,
    pub onburst: Callback<(f64, f64, u8)>,
    pub content: Rc<Content>,
    pub opened: UseStateHandle<Rc<HashSet<usize>>>,
    pub design: Rc<TreeDesign>,
    pub ondecorate: Callback<()>,
    #[prop_or_default]
    pub children: Children,
}
