import {preferences,enableSound,setVolume,sound} from './winter-audio.js';

const motionRoot=document.documentElement;
const reduced={get matches(){return motionRoot.dataset.motion==='reduce';}};
const lite=navigator.connection?.saveData || navigator.hardwareConcurrency<=2 || navigator.deviceMemory<=2;
document.documentElement.toggleAttribute('data-lite',!!lite);
const memoryKey='noel-keepsakes-v1';
const empty=()=>({photos:[],letter:'',wish:''});
function load(){
  try {
    const data=JSON.parse(localStorage.getItem(memoryKey));
    if(Array.isArray(data?.photos)&&data.photos.length<=3&&data.photos.every(p=>
      typeof p?.url==='string'&&p.url.length<850000&&/^data:image\/jpeg;base64,[a-zA-Z0-9+/=]+$/.test(p.url)&&typeof p.caption==='string'&&p.caption.length<=100)
      &&typeof data.wish==='string'&&data.wish.length<=180&&typeof data.letter==='string'&&data.letter.length<=600)
      return {photos:data.photos.map(p=>({url:p.url,caption:p.caption})),letter:data.letter,wish:data.wish};
  }catch{ /* Storage can be disabled. */ }
  return empty();
}
let memories=load();
const refresh=()=>document.querySelectorAll('winter-keepsakes').forEach(el=>el.render());
function persist(){
  refresh();
  try {
    if(!memories.photos.length&&!memories.letter&&!memories.wish)localStorage.removeItem(memoryKey);
    else localStorage.setItem(memoryKey,JSON.stringify(memories));
    return 'Đã lưu kỷ niệm trên trình duyệt này.';
  } catch { return 'Trình duyệt chặn lưu hoặc đã hết chỗ. Thay đổi chỉ có trong lần xem này.'; }
}
async function thumbnail(file){
  if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>8*1024*1024)throw Error('Chọn ảnh JPG, PNG hoặc WebP tối đa 8 MB.');
  let bitmap, objectURL;
  try {
    if(typeof createImageBitmap==='function') bitmap=await createImageBitmap(file);
    else {
      bitmap=new Image();
      objectURL=URL.createObjectURL(file);
      bitmap.src=objectURL;
      await bitmap.decode();
    }
    const ratio=Math.min(1,800/Math.max(bitmap.width,bitmap.height));
    const c=document.createElement('canvas');
    c.width=Math.max(1,Math.round(bitmap.width*ratio));c.height=Math.max(1,Math.round(bitmap.height*ratio));
    const ctx=c.getContext('2d');ctx.fillStyle='#fff4da';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(bitmap,0,0,c.width,c.height);
    let url=c.toDataURL('image/jpeg',.78);
    if(url.length>=850000)url=c.toDataURL('image/jpeg',.6);
    if(url.length>=850000||!url.startsWith('data:image/jpeg;base64,'))throw Error('Ảnh chưa thu nhỏ được. Cậu thử ảnh khác nhé.');
    return {url,caption:''};
  } catch {
    throw Error('Ảnh không đọc được hoặc quá lớn. Cậu thử ảnh khác nhé.');
  } finally {
    bitmap?.close?.();
    if(objectURL)URL.revokeObjectURL(objectURL);
  }
}

class Keepsakes extends HTMLElement {
  connectedCallback(){this.render();}
  render(){
    this.replaceChildren();
    const hang=(peg,title,symbol,photo)=>{
      const el=document.createElement('button');el.type='button';el.dataset.peg=peg;el.hidden=true;
      el.className='memory-pin';el.setAttribute('aria-label',title);el.textContent=symbol;
      if(photo){const img=new Image();img.alt='';img.src=photo.url;el.append(img);}
      el.onclick=()=>this.closest('#room,#decor-dialog').querySelector('winter-tools').open('memories',peg);
      this.append(el);
    };
    memories.photos.forEach((p,i)=>hang(i,`Xem ảnh ${i+1} ${p.caption}`,'',p));
    if(memories.letter)hang(3,'Đọc thư','✉');
    if(memories.wish)hang(4,'Đọc điều ước','★');
  }
}
customElements.define('winter-keepsakes',Keepsakes);

const menu=`<button class="winter-launch" type="button" aria-haspopup="dialog" aria-label="Góc kỷ niệm, âm thanh và chế độ xem" title="Góc kỷ niệm và chế độ xem"><span aria-hidden="true">❄</span><span>Kỷ niệm</span></button>
<dialog class="winter-panel" aria-label="Góc kỷ niệm của Tiny">
  <header><div><small>NOËL · CÙNG TINY</small><h2>Góc kỷ niệm</h2></div><button type="button" data-action="close" aria-label="Đóng góc kỷ niệm">×</button></header>
  <nav aria-label="Chọn góc"><button type="button" data-tab="memories">Ảnh và thư</button><button type="button" data-tab="globe">Cầu tuyết</button><button type="button" data-tab="settings">Âm và hình</button></nav>
  <section data-page="memories">
    <p>Ảnh và lời nhắn lưu riêng trên trình duyệt này. Ai dùng cùng hồ sơ đều xem được. Lưu ở đây có hiệu lực ngay cả khi đóng xưởng.</p>
    <div class="winter-album"></div>
    <label class="photo-picker">Thêm ảnh (tối đa 3 ảnh)<input type="file" accept="image/jpeg,image/png,image/webp"></label>
    <label>Thư giấu trong tán lá<textarea rows="3" maxlength="600" placeholder="Có một điều tớ muốn nói…" name="letter"></textarea></label>
    <label>Điều ước trên ngôi sao<textarea rows="2" maxlength="180" placeholder="Mùa đông này, tớ ước…" name="wish"></textarea></label>
    <p>Để trống thư hoặc điều ước và lưu để gỡ khỏi cây. Ảnh hiện từ bước đồ treo.</p>
    <button class="winter-primary" type="button" data-action="save">Lưu và treo lên cây</button>
  </section>
  <section data-page="globe" hidden>
    <button class="snow-globe" data-action="shake" type="button" aria-label="Lắc quả cầu tuyết"><span aria-hidden="true">✦</span></button>
    <p class="globe-message" aria-live="polite">Chạm quả cầu để đánh thức những bông tuyết.</p>
    <button data-action="sensor" type="button">Bật lắc bằng điện thoại</button>
  </section>
  <section data-page="settings" hidden>
    <label class="winter-check"><input type="checkbox" name="sounds"> Lửa, gió và tiếng chuông</label>
    <label>Âm lượng hiệu ứng<input type="range" name="volume" min="0" max="1" step=".05"></label>
    <label class="winter-check"><input type="checkbox" name="motion"> Hoạt ảnh đầy đủ</label>
    <p>Hoạt ảnh giúp Tiny nhảy theo nhịp và cảnh thở nhẹ. Tắt nếu bạn muốn nhẹ máy hoặc thấy chóng mặt.</p>
    <p>Hiệu ứng có âm lượng riêng. Cậu vẫn có thể chỉnh bài hát ở máy phát nhạc.</p>
    <button data-action="music" type="button">♫ Nghe hộp nhạc</button>
    <button data-action="view" type="button">Ngắm cây · ẩn giao diện</button>
    <button data-action="fullscreen" type="button">Ngắm toàn màn hình</button>
  </section>
  <section data-page="read" hidden><figure><figcaption></figcaption></figure><button data-action="edit" type="button">Sửa kỷ niệm</button></section>
  <p class="winter-status" role="status"></p>
</dialog>`;

class WinterTools extends HTMLElement {
  connectedCallback(){
    this.innerHTML=menu;
    this.scene=this.closest('#room,#decor-dialog');
    this.panel=this.querySelector('dialog');
    this.status=this.querySelector('.winter-status');
    this.album=this.querySelector('.winter-album');
    this.picker=this.querySelector('input[type=file]');
    this.controller=new AbortController();
    const options={signal:this.controller.signal};
    this.scene.addEventListener('click',event=>this.click(event),options);
    this.scene.addEventListener('change',e=>{
      if(!e.target.closest('.decor-fields'))return;
      sound(e.target.id==='accent-2'?'glass':'bell');
      const label=e.target.closest('label');
      const preview=this.scene.querySelector('.decor-tiny');
      if(!label||!preview)return;
      preview.dataset.offering=label.querySelector('strong')?.textContent||label.textContent.trim().slice(0,25);
      clearTimeout(this.offering);this.offering=setTimeout(()=>delete preview.dataset.offering,1800);
    },options);
    this.panel.onclose=()=>{
      if(this.panel.open)return;
      this.stopSensor();this.epoch++;this.album.replaceChildren();this.draft=null;
      this.picker.disabled=false;this.picker.value='';
      const save=this.querySelector('[data-action=save]');if(save)save.disabled=false;
      this.querySelector('figure img')?.remove();this.querySelector('figcaption').textContent='';
      this.querySelectorAll('textarea').forEach(el=>el.value='');
      this.querySelector('.globe-message').textContent='Chạm quả cầu để đánh thức những bông tuyết.';
      this.querySelector('.snow-globe')?.classList.remove('swirling');
      const active=document.activeElement,trigger=this.returnFocus;this.returnFocus=null;
      if(!this.scene.classList.contains('winter-view')&&(!active||active===document.body||!this.scene.contains(active)||this.panel.contains(active))){
        const target=trigger&&trigger!==document.body&&trigger.isConnected&&!trigger.hidden&&!trigger.disabled?trigger:this.querySelector('.winter-launch');
        target?.focus?.();
      }
    };this.epoch=0;
    this.panel.addEventListener('cancel',e=>e.stopPropagation());
    this.picker.onchange=async()=>{
      const file=this.picker.files[0];this.picker.value='';if(!file)return;
      const epoch=this.epoch;
      this.picker.disabled=true;this.querySelector('[data-action=save]').disabled=true;
      try {
        const photo=await thumbnail(file);
        if(!this.isConnected||!this.panel.open||epoch!==this.epoch||this.draft.photos.length>=3)return;
        this.draft.photos.push(photo);this.renderAlbum();this.status.textContent='Ảnh đã sẵn sàng. Chọn Lưu để treo lên cây.';
      }catch(e){if(epoch===this.epoch)this.status.textContent=e.message;}
      finally{if(epoch===this.epoch){this.picker.disabled=false;this.querySelector('[data-action=save]').disabled=false;}}
    };
    this.querySelector('[name=sounds]').onchange=async e=>{
      try {await enableSound(e.target.checked);this.status.textContent=e.target.checked?'Đã bật âm thanh.':'Đã tắt âm thanh.';}
      catch{e.target.checked=false;this.status.textContent='Máy chưa hỗ trợ âm thanh hiệu ứng.';}
    };
    this.querySelector('[name=volume]').oninput=e=>setVolume(+e.target.value);
    const motionToggle=this.querySelector('[name=motion]');
    motionToggle.checked=motionRoot.dataset.motion!=='reduce';
    motionToggle.onchange=e=>{
      const full=e.target.checked;
      motionRoot.dataset.motion=full?'full':'reduce';
      try{localStorage.setItem('noel-motion-v1',full?'full':'reduce');}catch{}
      this.status.textContent=full?'Đã bật hoạt ảnh đầy đủ.':'Đã giảm chuyển động; cây vẫn xoay tay được.';
    };
    const wake=()=>{
      clearTimeout(this.sleep);this.scene.classList.remove('tiny-asleep');
      this.sleep=setTimeout(()=>this.scene.classList.add('tiny-asleep'),35000);
    };
    wake();for(const type of ['pointerdown','keydown','pointermove'])this.scene.addEventListener(type,wake,options);
    this.scene.addEventListener('pointermove',event=>this.sparkle(event),options);
    this.observeGifts();
    if(this.scene.id==='room'){
      const syncArt=()=>{
        const still=reduced.matches||motionRoot.hasAttribute('data-lite');
        for(const img of this.scene.querySelectorAll('.fireplace-scene img,.window-scene img')){
          const src=img.src.split('#')[0]+(still?'#still':'');
          if(img.src!==src)img.src=src;
        }
      };
      this.artObserver=new MutationObserver(syncArt);
      this.artObserver.observe(motionRoot,{attributes:true,attributeFilter:['data-motion','data-lite']});
      queueMicrotask(syncArt);
    }
  }
  disconnectedCallback(){
    this.epoch++;this.controller.abort();this.stopSensor();this.observer?.disconnect();
    this.artObserver?.disconnect();
    for(const id of [this.sleep,this.offering,this.talk])clearTimeout(id);
    clearTimeout(this.studioTipTimer);cancelAnimationFrame(this.tipFrame);
    this.scene?.querySelectorAll('.studio-tip').forEach(tip=>tip.remove());
    this.returnFocus=null;
    this.exitView?.();
    if(this.scene.id==='room')enableSound(false).catch(()=>{});
  }
  observeGifts(){
    this.observer=new MutationObserver(records=>{
      for(const {target} of records){
        if(!target.open)continue;
        if(target.id==='wish-dialog')sound('pen');
        if(target.id==='finale-dialog')sound('box');
      }
    });
    // Yew mounts the header before the two dialogs at the end of the scene.
    queueMicrotask(()=>{
      if(this.isConnected)for(const el of this.scene.querySelectorAll('#wish-dialog,#finale-dialog'))this.observer.observe(el,{attributes:true,attributeFilter:['open']});
    });
  }
  sparkle(event){
    if(lite||reduced.matches||event.pointerType!=='mouse'||event.buttons||event.timeStamp-(this.lastSpark||0)<110)return;
    this.lastSpark=event.timeStamp;
    const x=event.clientX,y=event.clientY;
    this.scene.style.setProperty('--dx',`${(x/innerWidth-.5)*9}px`);
    this.scene.style.setProperty('--dy',`${(y/innerHeight-.5)*6}px`);
    if(!event.target.closest('.room-art,.decor-preview'))return;
    const star=document.createElement('i');star.className='cursor-glint';star.textContent='✧';
    const box=this.scene.getBoundingClientRect();star.style.left=`${x-box.left}px`;star.style.top=`${y-box.top}px`;
    this.scene.append(star);setTimeout(()=>star.remove(),650);
  }
  open(tab='memories',peg){
    if(this.scene.classList.contains('is-celebrating'))return;
    this.epoch++;
    this.picker.disabled=false;this.querySelector('[data-action=save]').disabled=false;
    this.draft={photos:memories.photos.map(p=>({...p}))};
    this.querySelector('[name=letter]').value=memories.letter;
    this.querySelector('[name=wish]').value=memories.wish;
    this.querySelector('[name=sounds]').checked=preferences().enabled;
    this.querySelector('[name=volume]').value=preferences().volume;
    this.querySelector('[name=motion]').checked=motionRoot.dataset.motion!=='reduce';
    this.renderAlbum();this.page(tab);
    if(peg!==undefined)this.read(peg);
    if(!this.panel.open){
      this.returnFocus=document.activeElement&&document.activeElement!==document.body?document.activeElement:null;
      this.panel.showModal();
    }
  }
  page(tab){
    this.stopSensor();this.status.textContent='';
    this.querySelector('[name=sounds]').checked=preferences().enabled;
    this.querySelector('[name=volume]').value=preferences().volume;
    this.querySelector('[name=motion]').checked=motionRoot.dataset.motion!=='reduce';
    for(const el of this.querySelectorAll('[data-page]'))el.hidden=el.dataset.page!==tab;
    for(const el of this.querySelectorAll('[data-tab]'))el.setAttribute('aria-pressed',el.dataset.tab===tab);
    this.panel.scrollTop=0;
  }
  read(peg){
    const photo=this.draft.photos[peg], figure=this.querySelector('figure');
    figure.querySelector('img')?.remove();
    if(photo){const img=new Image();img.src=photo.url;img.alt=photo.caption?`Ảnh kỷ niệm: ${photo.caption}`:'Ảnh kỷ niệm';figure.prepend(img);}
    this.querySelector('figcaption').textContent=photo?.caption??(peg===3?memories.letter:memories.wish);
    this.page('read');
    if(this.panel.open)this.querySelector('[data-action=edit]')?.focus();
  }
  renderAlbum(){
    this.album.replaceChildren();this.picker.parentElement.hidden=this.draft.photos.length>=3;
    this.draft.photos.forEach((photo,i)=>{
      const row=document.createElement('div');
      row.innerHTML='<button type="button" class="album-open"><img alt=""></button><input maxlength="100" placeholder="Ghi chú ảnh" aria-label="Ghi chú ảnh"><button type="button" class="album-remove">Gỡ</button>';
      const open=row.querySelector('.album-open'),input=row.querySelector('input'),remove=row.querySelector('.album-remove');
      open.setAttribute('aria-label',`Xem ảnh ${i+1}`);
      open.querySelector('img').src=photo.url;
      open.onclick=()=>this.read(i);
      input.value=photo.caption;input.oninput=()=>{photo.caption=input.value.slice(0,100);};
      remove.setAttribute('aria-label',`Gỡ ảnh ${i+1}`);
      remove.onclick=()=>{
        this.draft.photos.splice(i,1);this.renderAlbum();
        const left=this.album.querySelectorAll('.album-remove');
        (left[Math.min(i,left.length-1)]||this.picker).focus();
      };
      this.album.append(row);
    });
  }
  speakStudio(){
    if(this.scene.classList.contains('is-celebrating'))return;
    const tiny=this.scene.querySelector('.decor-tiny');if(!tiny)return;
    const step=this.scene.querySelector('.decor-shell')?.dataset.step||'0';
    const lines={
      '0':['Chọn dáng cây và bộ màu cậu thích nhé. Tớ ngồi đây ngắm cùng cậu.','Cậu thử vài bộ màu xem cây hợp với bộ nào nhất nhé.'],
      '1':['Kéo nhẹ hoặc dùng phím mũi tên để xoay cây, ngắm từng tầng kim nhé.','Cậu thử phủ tuyết lên đầu cành xem cây có dịu hơn không.'],
      '2':['Dây đèn có nhiều nhịp sáng lắm. Cậu thử đổi kiểu rồi xem cây đổi sắc thế nào.','Đèn sáng dịu hay rực rỡ là do cậu chọn đấy.'],
      '3':['Món nhỏ làm bằng tay treo thêm vào cành, cậu thích món nào cứ chọn nhé.','Cậu có thể kẹp ảnh và treo thư ngay từ bước này nữa đấy.'],
      '4':['Ngôi sao trên đỉnh sẽ sáng hơn khi cậu chọn đúng điểm nhấn.','Cậu thử đổi điểm sáng trên đỉnh xem cây trông thế nào nhé.'],
      '5':['Sắp xong rồi! Cậu chọn váy cây rồi mình cùng ngắm thành quả nhé.','Tớ thấy cây của cậu đẹp lắm rồi. Chọn chiếc váy thật hợp nhé.']
    };
    const choices=lines[step]||lines['0'];
    let tip=tiny.querySelector(':scope > .studio-tip');
    if(!tip){
      tip=document.createElement('span');tip.className='tiny-message studio-tip';tip.setAttribute('role','status');tip.setAttribute('aria-live','polite');tiny.append(tip);
    }
    const next=choices.filter(line=>line!==tip.textContent);
    const line=next[Math.floor(Math.random()*next.length)]||choices[0];
    tip.textContent='';cancelAnimationFrame(this.tipFrame);
    this.tipFrame=requestAnimationFrame(()=>{if(tip.isConnected)tip.textContent=line;});
    clearTimeout(this.studioTipTimer);this.studioTipTimer=setTimeout(()=>{if(tip.isConnected)tip.textContent='';},4800);
  }
  async click(event){
    const button=event.target.closest?.('button');
    if(!button&&this.scene.id==='decor-dialog'&&event.target.closest?.('.decor-tiny')){this.speakStudio();return;}
    if(!button||button.closest('#room,#decor-dialog')!==this.scene)return;
    if(button.matches('.winter-launch,[data-winter-open]'))return this.open(button.dataset.winterOpen||'memories');
    if(button.dataset.tab)return this.page(button.dataset.tab);
    if(button.matches('.tree-gift'))sound('paper');
    if(button.matches('.decor-preset'))sound('bell');
    if(button.matches('#decor-next')&&button.closest('[data-step="5"]'))sound('box');
    if(button.matches('.room-companion')){
      const remaining=this.scene.querySelectorAll('.tree-gift:not(.is-opened)').length;
      const prompts=['Chạm vào bông tuyết trên cùng để gửi một điều ước nhé!', 'Cậu thích nơ nhung hay một đôi chuông vàng?', 'Tớ có để dành một cốc cacao ấm cho cậu.'];
      if(this.scene.id==='room')prompts.push(remaining?`Còn ${remaining} món quà đang chờ cậu!`:'Sáu món quà đã mở hết rồi. Cảm ơn cậu!');
      const bubble=this.querySelector('.tiny-message')||document.createElement('span');
      bubble.className='tiny-message';bubble.setAttribute('role','status');
      const next=prompts.filter(s=>s!==bubble.textContent);bubble.textContent=next[Math.floor(Math.random()*next.length)];
      this.append(bubble);clearTimeout(this.talk);this.talk=setTimeout(()=>bubble.remove(),4700);
    }
    switch(button.dataset.action){
      case 'close': this.panel.close();break;
      case 'edit': this.page('memories');this.querySelector('[data-tab=memories]')?.focus();break;
      case 'save': {
        const wish=this.querySelector('[name=wish]').value.trim();
        const fly=wish&&wish!==memories.wish;
        memories={photos:this.draft.photos,letter:this.querySelector('[name=letter]').value.trim(),wish};
        this.draft.photos=memories.photos.map(p=>({...p}));this.renderAlbum();
        const saved=persist();this.status.textContent=saved;sound('glass');
        if(fly && saved.startsWith('Đã')){
          this.panel.close();
          const star=this.scene.querySelector('[data-peg="4"]');
          if(star&&!reduced.matches)star.animate([{transform:'translate(-50%,140px) scale(3)'},{transform:'translateX(-50%) scale(1)'}],{duration:980,easing:'ease-out'});
        }
        break;
      }
      case 'music': if(preferences().enabled)sound('box');else this.status.textContent='Bật âm thanh để nghe hộp nhạc.';break;
      case 'shake': this.shake();break;
      case 'sensor': await this.sensor();break;
      case 'view': case 'fullscreen': this.view(button.dataset.action==='fullscreen');break;
    }
  }
  shake(){
    sound('glass');const globe=this.querySelector('.snow-globe');
    this.querySelector('.globe-message').textContent=memories.wish||'Giữa mùa đông, mong cậu luôn có một nơi thật ấm để trở về.';
    if(!reduced.matches){
      globe.classList.remove('swirling');void globe.offsetWidth;globe.classList.add('swirling');
    }
  }
  async sensor(){
    if(this.motion)return this.stopSensor();
    const api=window.DeviceMotionEvent;
    const epoch=this.epoch,request=this.sensorRequest=Symbol();
    try{
      if(!api||!isSecureContext)throw Error();
      if(api.requestPermission){
        this.status.textContent='Đang xin quyền cảm biến…';
        if(await api.requestPermission()!=='granted')throw Error();
      }
      if(!this.panel.open||request!==this.sensorRequest||epoch!==this.epoch||this.querySelector('[data-page=globe]').hidden)return;
      let last=0;
      this.motion=e=>{const a=e.accelerationIncludingGravity;if(a&&Math.hypot(a.x,a.y,a.z)>19&&Date.now()-last>1500){last=Date.now();this.shake();}};
      window.addEventListener('devicemotion',this.motion);this.querySelector('[data-action=sensor]').textContent='Tắt cảm biến';
      this.status.textContent='Thử lắc nhẹ điện thoại hoặc chạm quả cầu.';
    }catch{if(request===this.sensorRequest)this.status.textContent='Cảm biến chưa sẵn sàng. Cậu vẫn có thể chạm quả cầu.';}
  }
  stopSensor(){
    this.sensorRequest=null;
    if(this.motion)window.removeEventListener('devicemotion',this.motion);
    this.motion=null;this.querySelector('[data-action=sensor]').textContent='Bật lắc bằng điện thoại';
  }
  view(full){
    this.panel.close();
    const scene=this.scene, exit=document.createElement('button');exit.className='exit-winter-view';exit.textContent='× Trở lại';
    scene.append(exit);scene.classList.add('winter-view');exit.focus();
    const escape=e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();this.exitView();}};
    const leave=()=>{if(!document.fullscreenElement)this.exitView?.();};
    this.exitView=()=>{
      document.removeEventListener('keydown',escape,true);document.removeEventListener('fullscreenchange',leave);
      if(full&&document.fullscreenElement===document.documentElement)document.exitFullscreen().catch(()=>{});
      scene.classList.remove('winter-view');exit.remove();this.querySelector('.winter-launch')?.focus();this.exitView=null;
    };
    exit.onclick=()=>this.exitView();document.addEventListener('keydown',escape,true);
    if(full){
      document.addEventListener('fullscreenchange',leave);
      const fallback=()=>{exit.textContent='Toàn màn hình không khả dụng · Trở lại';};
      if(document.fullscreenEnabled)document.documentElement.requestFullscreen().catch(fallback);else fallback();
    }
  }
}
customElements.define('winter-tools',WinterTools);
