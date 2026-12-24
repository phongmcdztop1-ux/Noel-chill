use wasm_bindgen::closure::Closure;
use wasm_bindgen::{JsCast, JsValue};
use web_sys::HtmlCanvasElement;

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum GiftLayer {
    Standard,
    Room,
}

impl GiftLayer {
    fn includes_room_gifts(self) -> bool {
        matches!(self, Self::Room)
    }
}

fn bridge_fn(name: &str) -> Result<js_sys::Function, JsValue> {
    let bridge = js_sys::Reflect::get(&js_sys::global(), &JsValue::from_str("__noelBridge"))?;
    if bridge.is_null_or_undefined() {
        return Err(js_sys::Error::new("Cầu nối Noël chưa được tải.").into());
    }
    let function = js_sys::Reflect::get(&bridge, &JsValue::from_str(name))?;
    function
        .dyn_into::<js_sys::Function>()
        .map_err(|_| js_sys::Error::new(&format!("Cầu nối Noël thiếu hàm {name}.")).into())
}

fn create_scene(canvas: &HtmlCanvasElement, gifts: GiftLayer) -> Result<JsValue, JsValue> {
    let create = bridge_fn("createTreeScene")?;
    let room_gifts = JsValue::from_bool(gifts.includes_room_gifts());
    let canvas = AsRef::<JsValue>::as_ref(canvas);
    create.call2(&JsValue::UNDEFINED, canvas, &room_gifts)
}

fn update_scene(scene: &JsValue, design: &str, stage: u8) -> Result<(), JsValue> {
    let update = bridge_fn("updateTreeScene")?;
    let design = JsValue::from_str(design);
    let stage = JsValue::from_f64(f64::from(stage));
    let _: JsValue = update.call3(&JsValue::UNDEFINED, scene, &design, &stage)?;
    Ok(())
}

fn install_botanical(callback: JsValue, project: JsValue) -> Result<(), JsValue> {
    let install = bridge_fn("installBotanical")?;
    let _: JsValue = install.call2(&JsValue::UNDEFINED, &callback, &project)?;
    Ok(())
}

fn view_scene(scene: &JsValue, yaw: f64, pitch: f64) -> Result<(), JsValue> {
    let view = bridge_fn("viewTreeScene")?;
    let yaw = JsValue::from_f64(yaw);
    let pitch = JsValue::from_f64(pitch);
    let _: JsValue = view.call3(&JsValue::UNDEFINED, scene, &yaw, &pitch)?;
    Ok(())
}

fn destroy_scene(scene: &JsValue) {
    let Ok(destroy) = bridge_fn("destroyTreeScene") else {
        return;
    };
    let _: Result<JsValue, JsValue> = destroy.call1(&JsValue::UNDEFINED, scene);
}

fn save_scene(scene: &JsValue) -> Result<js_sys::Promise, JsValue> {
    let save = bridge_fn("saveTreeScene")?;
    let value: JsValue = save.call1(&JsValue::UNDEFINED, scene)?;
    value.dyn_into::<js_sys::Promise>()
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
    let _ = install_botanical(callback.into_js_value(), project.into_js_value());
}

pub struct TreeRenderer(JsValue);
impl TreeRenderer {
    pub fn new(canvas: &HtmlCanvasElement, gifts: GiftLayer) -> Option<Self> {
        create_scene(canvas, gifts).ok().map(Self)
    }
    pub fn update(&self, design: &crate::tree_design::TreeDesign, stage: u8) {
        let _ = update_scene(&self.0, &design.encode(), stage);
    }
    pub fn view(&self, yaw: f64, pitch: f64) {
        let _ = view_scene(&self.0, yaw, pitch);
    }
    pub async fn save(&self) -> Result<JsValue, JsValue> {
        let promise = save_scene(&self.0)?;
        wasm_bindgen_futures::JsFuture::from(promise).await
    }
}
impl Drop for TreeRenderer {
    fn drop(&mut self) {
        destroy_scene(&self.0);
    }
}
