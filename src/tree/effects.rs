use super::{handles::TreeHandles, scene};
use crate::{config::Content, tree_design::TreeDesign, tree_render::GiftLayer};
use std::{collections::HashSet, rc::Rc};
use yew::prelude::*;

pub(super) struct TreeEffects {
    pub handles: TreeHandles,
    pub opened: Rc<HashSet<usize>>,
    pub opening: Option<usize>,
    pub content: Rc<Content>,
    pub design: Rc<TreeDesign>,
    pub studio: bool,
    pub stage: u8,
}

#[hook]
pub(super) fn use_tree_effects(effects: TreeEffects) {
    let TreeEffects {
        handles,
        opened,
        opening,
        content,
        design,
        studio,
        stage,
    } = effects;
    {
        let view = handles.view.clone();
        use_effect_with(*handles.paused, move |paused| {
            let mut v = view.borrow_mut();
            v.paused = *paused;
            v.dirty = true;
        });
    }
    {
        let view = handles.view.clone();
        use_effect_with((opened, opening, content), move |_| {
            view.borrow_mut().dirty = true
        });
    }
    {
        let ctx = handles.clone();
        let scene_design = design.clone();
        let layer = if studio {
            GiftLayer::Standard
        } else {
            GiftLayer::Room
        };
        use_effect_with((), move |_| scene::mount(ctx, scene_design, layer, stage));
    }
    {
        let renderer = handles.renderer.clone();
        use_effect_with((design, stage), move |(design, stage)| {
            if let Some(scene) = renderer.borrow().as_ref() {
                scene.update(design, *stage);
            }
        });
    }
}
