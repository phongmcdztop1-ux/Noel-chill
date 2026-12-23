// Chrome's DevTools Protocol using Node 22's built-in WebSocket; no npm packages.
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { rm } from 'node:fs/promises';
import { resolve } from 'node:path';
export const delay = ms => new Promise(r=>setTimeout(r,ms));
export async function launch() {
  const port=Number(process.env.NOEL_CDP_PORT||9444);const profileRoot=resolve('artifacts');mkdirSync(profileRoot,{recursive:true});
  const profile=mkdtempSync(resolve(profileRoot,'noel-chrome-'));
  const proc=spawn(process.env.CHROME_BIN||'google-chrome',[
    '--headless=new','--no-sandbox','--mute-audio',
    '--disable-component-update','--disable-background-networking','--disable-default-apps',
    ...(process.env.NOEL_GPU?['--use-gl=angle','--use-angle=gl','--enable-gpu-rasterization','--ignore-gpu-blocklist']:['--disable-gpu']),
    '--autoplay-policy=no-user-gesture-required',`--user-data-dir=${profile}`,`--remote-debugging-port=${port}`,'about:blank'
  ],{stdio:'ignore'});
  const exited=new Promise(r=>proc.once('exit',r));
  const stop=async(graceful=false)=>{const timer=setTimeout(()=>proc.kill('SIGKILL'),5000);if(!graceful)proc.kill();await exited;clearTimeout(timer);await rm(profile,{recursive:true,force:true,maxRetries:10,retryDelay:100});};
  let list;
  for(let i=0;i<200;i++){try{list=await(await fetch(`http://127.0.0.1:${port}/json/list`,{signal:AbortSignal.timeout(1000)})).json();if(list.some(t=>t.type==='page'))break;}catch{}if(proc.exitCode!==null)break;await delay(150);}
  if(!list?.some(t=>t.type==='page')){await stop();throw Error('Chrome did not start');}
  const ws=new WebSocket(list.find(t=>t.type==='page').webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j;});
  let id=0;let navigation=0;const pending=new Map();const errors=[];const responses=[];const downloads=[];
  ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&pending.has(m.id)){const p=pending.get(m.id);clearTimeout(p.timer);pending.delete(m.id);m.error?p.reject(Error(m.error.message)):p.resolve(m.result);}else if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text);else if(m.method==='Network.responseReceived'&&m.params.response.status>=400)responses.push({url:m.params.response.url,status:m.params.response.status});else if(m.method==='Browser.downloadWillBegin')downloads.push({...m.params,state:'inProgress'});else if(m.method==='Browser.downloadProgress'){const item=downloads.find(d=>d.guid===m.params.guid);if(item)Object.assign(item,m.params);}else if(m.method==='Page.frameNavigated'&&!m.params.frame.parentId)navigation++;};
  const send=(method,params={})=>new Promise((resolve,reject)=>{const n=++id;const timer=setTimeout(()=>{pending.delete(n);reject(Error(`CDP timeout: ${method}`));},20000);pending.set(n,{resolve,reject,timer});ws.send(JSON.stringify({id:n,method,params}));});
  const api={send,errors,responses,downloads,
    async eval(expression){const {result,exceptionDetails}=await send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(exceptionDetails)throw Error(exceptionDetails.exception?.description||exceptionDetails.text);return result.value;},
    async run(fn,...args){return api.eval(`(${fn.toString()})(${args.map(a=>JSON.stringify(a)).join(',')})`);},
    async until(expression,timeout=6000){const start=Date.now();while(Date.now()-start<timeout){if(await api.eval(expression))return;await delay(60);}throw Error(`Timed out: ${expression}`);},
    async goto(url){await send('Page.navigate',{url});await delay(150);},
    async reload(){const previous=navigation;await send('Page.reload');const start=Date.now();while(navigation===previous){if(Date.now()-start>6000)throw Error('Reload did not navigate');await delay(25);}await api.until('document.readyState !== "loading" && !!document.documentElement');},
    async viewport(width,height,mobile=false){await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile});await send('Emulation.setTouchEmulationEnabled',{enabled:mobile});},
    async mouse(type,x,y,extra={}){await send('Input.dispatchMouseEvent',{type,x,y,...extra});},
    async center(selector){return api.run(s=>{const el=document.querySelector(s);if(!el)throw Error('Missing '+s);el.scrollIntoView({block:'center',behavior:'instant'});const r=el.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2,width:r.width,height:r.height};},selector);},
    async click(selector){const r=await api.center(selector);await api.mouse('mouseMoved',r.x,r.y);await api.mouse('mousePressed',r.x,r.y,{button:'left',clickCount:1});await api.mouse('mouseReleased',r.x,r.y,{button:'left',clickCount:1});await delay(60);},
    async key(key,code=key,keyCode=0){await api.keydown(key,code,keyCode);await api.keyup(key,code,keyCode);},
    async keydown(key,code=key,keyCode=0){await send('Input.dispatchKeyEvent',{type:'keyDown',key,code,windowsVirtualKeyCode:keyCode,nativeVirtualKeyCode:keyCode,...(key==='Enter'?{text:'\r'}:{})});},
    async keyup(key,code=key,keyCode=0){await send('Input.dispatchKeyEvent',{type:'keyUp',key,code,windowsVirtualKeyCode:keyCode,nativeVirtualKeyCode:keyCode});},
    async fill(selector,text){await api.run(s=>{const el=document.querySelector(s);el.focus();el.select();},selector);await send('Input.insertText',{text});await delay(60);},
    async file(selector,path){const {root}=await send('DOM.getDocument');const {nodeId}=await send('DOM.querySelector',{nodeId:root.nodeId,selector});await send('DOM.setFileInputFiles',{nodeId,files:[path]});await delay(180);},
    async shot(path){await api.eval('document.fonts.ready');const {data}=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});writeFileSync(path,Buffer.from(data,'base64'));},
    async close(){for(const p of pending.values())clearTimeout(p.timer);const graceful=ws.readyState===WebSocket.OPEN;if(graceful)ws.send(JSON.stringify({id:++id,method:'Browser.close'}));ws.close();await stop(graceful);}
  };
  try{await Promise.all(['Page.enable','Runtime.enable','Network.enable','Performance.enable'].map(s=>send(s)));}catch(error){await api.close();throw error;}
  return api;
}
