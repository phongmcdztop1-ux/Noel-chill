use wasm_bindgen::prelude::*;
use web_sys::HtmlCanvasElement;

#[wasm_bindgen(module = "/src/tree_scene.js")]
extern "C" {
    #[wasm_bindgen(catch, js_name = createTreeScene)]
    fn create(canvas: &HtmlCanvasElement, room_gifts: bool) -> Result<JsValue, JsValue>;
    #[wasm_bindgen(js_name = updateTreeScene)]
    fn update(scene: &JsValue, design: &str, stage: u8);
    #[wasm_bindgen(js_name = installSkeleton)]
    fn install_skeleton(callback: JsValue);
    #[wasm_bindgen(js_name = viewTreeScene)]
    fn view(scene: &JsValue, yaw: f64, pitch: f64);
    #[wasm_bindgen(js_name = destroyTreeScene)]
    fn destroy(scene: &JsValue);
    #[wasm_bindgen(js_name = saveTreeScene)]
    fn save(scene: &JsValue) -> js_sys::Promise;
}

pub fn install_geometry() {
    let callback = Closure::<dyn Fn(u8, Vec<f64>) -> Vec<f64>>::new(|shape, params: Vec<f64>| {
        crate::crown::skeleton(shape, &params)
    });
    install_skeleton(callback.into_js_value());
}

pub struct TreeRenderer(JsValue);
impl TreeRenderer {
    pub fn new(canvas: &HtmlCanvasElement, room_gifts: bool) -> Option<Self> {
        create(canvas, room_gifts).ok().map(Self)
    }
    pub fn update(&self, design: &crate::tree_design::TreeDesign, stage: u8) {
        update(&self.0, &design.encode(), stage);
    }
    pub fn view(&self, yaw: f64, pitch: f64) {
        view(&self.0, yaw, pitch);
    }
    pub async fn save(&self) -> Result<JsValue, JsValue> {
        wasm_bindgen_futures::JsFuture::from(save(&self.0)).await
    }
}
impl Drop for TreeRenderer {
    fn drop(&mut self) {
        destroy(&self.0);
    }
}
