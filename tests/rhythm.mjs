import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { launch, delay } from './cdp.mjs';
import { finishStory } from './story.mjs';
const api=await launch(),checks=[];
const check=async(name,expression)=>{assert.ok(await api.eval(expression),name);checks.push(name);console.log('PASS',name);};
try{
  await api.viewport(1440,900);
  await api.goto(process.env.NOEL_URL||'http://127.0.0.1:8081/');
  await api.until('document.documentElement.dataset.appReady==="true"');
  // The rhythm control only exists in the room, so reach it through the real story and gift hold.
  await api.eval(`document.documentElement.dataset.motion='reduce';try{localStorage.setItem('noel-motion-v1','reduce')}catch{}`);
  await finishStory(api);
  const gift=await api.center('#open-gift');
  await api.mouse('mousePressed',gift.x,gift.y,{button:'left',clickCount:1});await delay(1750);
  await api.mouse('mouseReleased',gift.x,gift.y,{button:'left',clickCount:1});
  await api.until('!!document.querySelector("#room") && !!document.querySelector("tiny-rhythm button")');
  // Bass analysis is suspended while motion is reduced; switch to full motion for the live checks.
  await api.eval(`document.documentElement.dataset.motion='full';try{localStorage.setItem('noel-motion-v1','full')}catch{}`);await delay(80);
  await api.run(async()=>{
    // Known 90 Hz PCM signal verifies the complete browser audio path.
    const sampleRate=44100,count=sampleRate*8,buffer=new ArrayBuffer(44+count*2),view=new DataView(buffer);
    const text=(offset,value)=>{for(let i=0;i<value.length;i++)view.setUint8(offset+i,value.charCodeAt(i));};
    text(0,'RIFF');view.setUint32(4,36+count*2,true);text(8,'WAVE');text(12,'fmt ');
    view.setUint32(16,16,true);view.setUint16(20,1,true);view.setUint16(22,1,true);
    view.setUint32(24,sampleRate,true);view.setUint32(28,sampleRate*2,true);view.setUint16(32,2,true);view.setUint16(34,16,true);
    text(36,'data');view.setUint32(40,count*2,true);
    for(let i=0;i<count;i++)view.setInt16(44+i*2,Math.sin(i/sampleRate*90*Math.PI*2)*22000,true);
    window.toneUrl=URL.createObjectURL(new Blob([buffer],{type:'audio/wav'}));
    window.sharedAudio=document.querySelector('#audio');sharedAudio.src=toneUrl;sharedAudio.loop=true;
    await sharedAudio.play();
  });
  await api.click('tiny-rhythm button');
  await api.until('document.documentElement.dataset.tinyRhythm==="live"');await delay(400);
  await check('Captured bass drives Tiny with a real 90 Hz audio signal',`parseFloat(document.documentElement.style.getPropertyValue('--tiny-lift')) < -1`);
  const before=await api.eval('sharedAudio.currentTime');await delay(200);
  await check('Audio continues playing through its original output',`sharedAudio===document.querySelector('#audio') && !sharedAudio.paused && sharedAudio.currentTime>${before}`);
  await api.eval(`document.documentElement.dataset.motion='reduce'`);await delay(100);
  await check('Reducing motion removes transforms and suspends analysis',`!document.documentElement.dataset.tinyRhythm && !document.querySelector('tiny-rhythm').frame && document.querySelector('tiny-rhythm').context.state==='suspended' && !sharedAudio.paused`);
  await api.eval(`document.documentElement.dataset.motion='full'`);
  await api.until('document.documentElement.dataset.tinyRhythm==="live"');
  await api.eval('sharedAudio.pause()');await delay(100);
  await check('Pausing audio cancels the analysis frame',`!document.querySelector('tiny-rhythm').frame && !document.documentElement.dataset.tinyRhythm`);
  await api.eval('sharedAudio.play()');await api.until('document.documentElement.dataset.tinyRhythm==="live"');
  await api.run(()=>{sharedAudio.src=toneUrl;sharedAudio.load();});
  await api.eval('sharedAudio.play()');await api.until('document.documentElement.dataset.tinyRhythm==="live"');
  await check('Changing audio recreates the capture safely',`document.querySelector('tiny-rhythm').context.state==='running' && sharedAudio.currentTime>=0`);
  await api.click('tiny-rhythm button');
  await check('Disabling bass leaves music playing',`!sharedAudio.paused && !document.documentElement.dataset.tinyRhythm`);
  await api.eval(`sharedAudio.captureStream=undefined`);await api.click('tiny-rhythm button');await delay(100);
  await check('Unsupported capture uses the existing dance with a visible explanation',`document.querySelector('.rhythm-status').textContent.includes('nhịp có sẵn') && !sharedAudio.paused && !document.documentElement.dataset.tinyRhythm`);
  await api.run(()=>{sharedAudio.pause();URL.revokeObjectURL(toneUrl);});
  assert.deepEqual(api.errors,[]);
  writeFileSync('artifacts/rhythm-report.json',JSON.stringify({complete:true,checks},null,2));
}finally{await api.close();}
