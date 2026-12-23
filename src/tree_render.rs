use wasm_bindgen::prelude::*;
use web_sys::HtmlCanvasElement;

#[wasm_bindgen(module = "/src/tree_scene.js")]
extern "C" {
    #[wasm_bindgen(catch, js_name = createTreeScene)]
    fn create(canvas: &HtmlCanvasElement, room_gifts: bool) -> Result<JsValue, JsValue>;
    #[wasm_bindgen(js_name = updateTreeScene)]
    fn update(scene: &JsValue, design: &str, stage: u8);
    #[wasm_bindgen(js_name = installBotanical)]
    fn install_botanical(callback: JsValue, project: JsValue);
    #[wasm_bindgen(js_name = viewTreeScene)]
    fn view(scene: &JsValue, yaw: f64, pitch: f64);
    #[wasm_bindgen(js_name = destroyTreeScene)]
    fn destroy(scene: &JsValue);
    #[wasm_bindgen(js_name = saveTreeScene)]
    fn save(scene: &JsValue) -> js_sys::Promise;
}

pub fn install_geometry() {
    let callback = Closure::<dyn Fn(u8, Vec<f64>) -> JsValue>::new(|shape, params: Vec<f64>| {
        let Some(mesh) = crate::foliage::build(shape, &params) else {
            return JsValue::NULL;
        };
        let buffers = js_sys::Array::new();
        buffers.push(&js_sys::Uint8Array::from(mesh.vertices.as_slice()));
        drop(mesh.vertices);
        for values in [&mesh.faces, &mesh.needles, &mesh.wood] {
            buffers.push(&js_sys::Float32Array::from(values.as_slice()));
        }
        buffers.push(&js_sys::Float32Array::from(mesh.hangers.as_flattened()));
        buffers.push(&JsValue::from(mesh.branches as u32));
        buffers.into()
    });
    let project = Closure::<dyn Fn(u8, Vec<f64>, Vec<f32>) -> Vec<f64>>::new(
        |shape, camera: Vec<f64>, anchors: Vec<f32>| {
            crate::gift_layout::project(shape, &camera, &anchors)
        },
    );
    install_botanical(callback.into_js_value(), project.into_js_value());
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
