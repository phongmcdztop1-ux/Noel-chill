use crate::model::{Wish, WISHES};
use wasm_bindgen::{JsCast, JsValue};

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum ExportMode {
    Save,
    Share,
}

impl ExportMode {
    fn shares(self) -> bool {
        matches!(self, Self::Share)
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

pub fn download_text(text: &str, name: &str) -> Result<(), JsValue> {
    let download = bridge_fn("downloadText")?;
    let _: JsValue = download.call2(
        &JsValue::UNDEFINED,
        &JsValue::from_str(text),
        &JsValue::from_str(name),
    )?;
    Ok(())
}

pub async fn copy_link(text: &str) -> Result<JsValue, JsValue> {
    let copy = bridge_fn("copyLink")?;
    let value: JsValue = copy.call1(&JsValue::UNDEFINED, &JsValue::from_str(text))?;
    let promise: js_sys::Promise = value.dyn_into()?;
    wasm_bindgen_futures::JsFuture::from(promise).await
}

pub async fn export_cards(encoded: &str, mode: ExportMode) -> Result<JsValue, JsValue> {
    let export = bridge_fn("exportCards")?;
    let share = JsValue::from_bool(mode.shares());
    let value: JsValue = export.call2(&JsValue::UNDEFINED, &JsValue::from_str(encoded), &share)?;
    let promise: js_sys::Promise = value.dyn_into()?;
    wasm_bindgen_futures::JsFuture::from(promise).await
}

pub fn card_data(content: &crate::config::Content, indices: &[usize]) -> String {
    let data = js_sys::Object::new();
    for (key, value) in [
        ("sender", &content.sender),
        ("recipient", &content.recipient),
        ("signature", &content.signature),
    ] {
        let _ = js_sys::Reflect::set(&data, &key.into(), &value.clone().into());
    }
    let wishes = js_sys::Array::new();
    let ids = js_sys::Array::new();
    for &i in indices {
        if let Some(w) = content.wishes.get(i) {
            let obj = js_sys::Object::new();
            for (key, value) in [("title", &w.title), ("message", &w.message)] {
                let _ = js_sys::Reflect::set(&obj, &key.into(), &value.clone().into());
            }
            // Accent colours travel with each wish so the exported card echoes
            // the gift's box and lid from the room.
            let (color, lid) = WISHES
                .get(i)
                .map(|m: &Wish| (m.color, m.lid))
                .unwrap_or(("#a84550", "#e3bd7c"));
            for (key, value) in [("color", color), ("lid", lid)] {
                let _ = js_sys::Reflect::set(&obj, &key.into(), &value.into());
            }
            wishes.push(&obj);
            ids.push(&JsValue::from_f64(i as f64));
        }
    }
    let _ = js_sys::Reflect::set(&data, &"wishes".into(), &wishes);
    let _ = js_sys::Reflect::set(&data, &"indices".into(), &ids);
    js_sys::JSON::stringify(&data)
        .ok()
        .and_then(|s| s.as_string())
        .unwrap_or_default()
}
