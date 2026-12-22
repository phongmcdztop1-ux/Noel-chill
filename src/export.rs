use wasm_bindgen::prelude::*;

#[wasm_bindgen(inline_js = r#"
export function downloadText(text, name) {
  const url = URL.createObjectURL(new Blob([text], {type:'text/plain;charset=utf-8'}));
  const a = document.createElement('a'); a.href = url; a.download = name;
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export async function copyLink(text) {
  if (!navigator.clipboard) return false;
  try { await navigator.clipboard.writeText(text); return true; } catch { return false; }
}
export async function exportCards(encoded, share) {
  const data = JSON.parse(encoded);
  await Promise.all([document.fonts.load('600 44px "Be Vietnam Pro"'), document.fonts.load('30px "Be Vietnam Pro"'), document.fonts.load('36px "Pattaya"')]);
  await document.fonts.ready;
  const canvas = document.createElement('canvas'); canvas.width = 1080;
  const ctx = canvas.getContext('2d'); if (!ctx) throw Error('Máy này chưa tạo được ảnh thiệp.');
  const graphemes = text => typeof Intl.Segmenter === 'function' ? [...new Intl.Segmenter('vi',{granularity:'grapheme'}).segment(text)].map(x=>x.segment) : Array.from(text);
  const wrap = (text, width, font) => {
    ctx.font = font;
    const result = [];
    for (const paragraph of text.split('\n')) {
      let line = '';
      for (const word of paragraph.split(/\s+/)) {
        if (!word) continue;
        if (ctx.measureText(line ? line+' '+word : word).width <= width) { line += (line ? ' ' : '')+word; continue; }
        if (line) { result.push(line); line = ''; }
        if (ctx.measureText(word).width <= width) { line = word; continue; }
        for (const char of graphemes(word)) {
          if (ctx.measureText(line+char).width > width && line) { result.push(line); line = ''; }
          line += char;
        }
      }
      result.push(line);
    }
    return result;
  };
  const titleFont = '600 44px "Be Vietnam Pro", sans-serif';
  const bodyFont = '30px "Be Vietnam Pro", sans-serif';
  const labelFont = '24px "Be Vietnam Pro", sans-serif';
  const recipient = wrap('Gửi '+data.recipient+',', 840, labelFont);
  const signature = wrap(data.signature, 840, '36px "Pattaya", serif');
  const sender = wrap('Với thật nhiều yêu thương · '+data.sender, 840, labelFont);
  const cards = data.wishes.map((w,i) => ({ title:wrap(w.title,840,titleFont), body:wrap(w.message,840,bodyFont), number:data.indices[i]+1 }));
  const height = Math.max(1350, 450 + recipient.length*38 + signature.length*50 + sender.length*36 + cards.reduce((h,c)=>h+176+c.title.length*60+c.body.length*49,0));
  if (height > 16000) throw Error('Nội dung dài quá khổ ảnh. Hãy lưu riêng từng lời chúc.');
  canvas.height = height;
  ctx.fillStyle='#f8f0df'; ctx.fillRect(0,0,1080,height);
  ctx.strokeStyle='#bf9b61'; ctx.lineWidth=2; ctx.strokeRect(38,38,1004,height-76); ctx.strokeRect(49,49,982,height-98);
  ctx.textAlign='left'; ctx.fillStyle='#765838'; ctx.font=labelFont; ctx.fillText('NOËL · MỘT CHÚT DIỆU KỲ',120,140);
  ctx.fillStyle='#963d48'; ctx.beginPath(); ctx.arc(930,145,40,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='#f8f0df'; ctx.textAlign='center'; ctx.font='38px serif'; ctx.fillText('✦',930,159); ctx.textAlign='left';
  let y=230;
  const draw = (lines,font,color,step) => { ctx.font=font; ctx.fillStyle=color; for(const line of lines){ctx.fillText(line,120,y);y+=step;} };
  draw(recipient,labelFont,'#765838',38); y+=32;
  for(const c of cards){
    ctx.font=labelFont;ctx.fillStyle='#963d48';ctx.fillText('MÓN QUÀ '+String(c.number).padStart(2,'0')+' / 06',120,y);y+=55;
    draw(c.title,titleFont,'#213b34',60); y+=25; draw(c.body,bodyFont,'#3e4037',49);y+=60;
    ctx.strokeStyle='#d6c7aa';ctx.beginPath();ctx.moveTo(120,y);ctx.lineTo(960,y);ctx.stroke();y+=36;
  }
  y+=20; draw(sender,labelFont,'#765838',36);y+=14;draw(signature,'36px "Pattaya", serif','#963d48',50);
  ctx.font='22px "Be Vietnam Pro", sans-serif';ctx.fillStyle='#765838';ctx.fillText('MERRY CHRISTMAS · GIỮ LẠI MỘT ĐIỀU DỊU DÀNG',120,height-95);
  const blob = await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('Không tạo được ảnh. Hãy thử lại.')),'image/png'));
  const name='noel-'+(cards.length===1?'loi-chuc-'+cards[0].number:'sau-loi-chuc')+'.png';
  const file=new File([blob],name,{type:'image/png'});
   try {
     if(share && navigator.canShare?.({files:[file]}) && navigator.share){
       await navigator.share({files:[file],title:'Một lời chúc Noël'});
       return 'Đã mở chia sẻ thiệp qua hệ thống.';
     }
   } catch(e) { if(e?.name==='AbortError')return 'Đã hủy chia sẻ.'; }
  const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
  return share?'Đã tải ảnh để bạn chia sẻ từ máy.':'Đã tạo ảnh thiệp và yêu cầu trình duyệt tải xuống.';
}
"#)]
extern "C" {
    #[wasm_bindgen(js_name = downloadText, catch)]
    pub fn download_text(text: &str, name: &str) -> Result<(), JsValue>;
    #[wasm_bindgen(js_name = copyLink, catch)]
    pub async fn copy_link(text: &str) -> Result<JsValue, JsValue>;
    #[wasm_bindgen(js_name = exportCards, catch)]
    pub async fn export_cards(encoded: &str, share: bool) -> Result<JsValue, JsValue>;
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
            let _ = js_sys::Reflect::set(&obj, &"title".into(), &w.title.clone().into());
            let _ = js_sys::Reflect::set(&obj, &"message".into(), &w.message.clone().into());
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
