use super::handles::TreeHandles;
use yew::prelude::*;

const SAVE_SUCCESS: &str = "Ảnh cây đã được tải về máy bạn.";
const SAVE_ERROR: &str = "Chưa tải được ảnh. Bạn thử lại nhé.";

pub(super) fn save(handles: &TreeHandles) -> Callback<MouseEvent> {
    let ctx = handles.clone();
    Callback::from(move |_: MouseEvent| {
        let Some(scene) = ctx.renderer.borrow().clone() else {
            return;
        };
        if *ctx.saving {
            return;
        }
        ctx.saving.set(true);
        ctx.save_status.set(String::new());
        let saving = ctx.saving.clone();
        let status = ctx.save_status.clone();
        wasm_bindgen_futures::spawn_local(async move {
            let result = scene.save().await;
            status.set(
                if result.is_ok() {
                    SAVE_SUCCESS
                } else {
                    SAVE_ERROR
                }
                .into(),
            );
            saving.set(false);
        });
    })
}
