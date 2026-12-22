// All sound is synthesized locally. Create the context only from the effect switch.
let audio, master, noise, fire, enabled=false, volume=.35;
export function preferences(){return {enabled,volume};}
export function setVolume(level){
  volume=level;
  if(master) master.gain.setTargetAtTime(volume*.32,audio.currentTime,.04);
}
function rustle(start,duration,cutoff,level,loop=false){
  const source=audio.createBufferSource(), filter=audio.createBiquadFilter(), gain=audio.createGain();
  source.buffer=noise;source.loop=loop;
  filter.type='bandpass';filter.frequency.value=cutoff;filter.Q.value=loop?1.5:.7;
  source.connect(filter).connect(gain).connect(master);
  gain.gain.setValueAtTime(level,start);
  source.start(start,Math.random()*1.5);
  if(!loop){gain.gain.exponentialRampToValueAtTime(.0001,start+duration);source.stop(start+duration);}
}
export async function enableSound(on){
  if(!on){
    enabled=false;clearInterval(fire);
    if(audio){const old=audio;audio=master=noise=null;await old.close();}
    return;
  }
  if(!audio){
    audio=new AudioContext();master=audio.createGain();master.connect(audio.destination);setVolume(volume);
    noise=audio.createBuffer(1,audio.sampleRate*4,audio.sampleRate);
    const samples=noise.getChannelData(0);
    for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
    rustle(audio.currentTime,0,230,.09,true);
    rustle(audio.currentTime,0,560,.035,true);
  }
  const context=audio;
  try {await context.resume();}
  catch(error){if(audio===context)await enableSound(false);throw error;}
  if(audio!==context)return;
  enabled=true;clearInterval(fire);
  if(document.hidden)await context.suspend();
  if(audio!==context)return;
  fire=setInterval(()=>{if(!document.hidden&&audio?.state==='running')rustle(audio.currentTime,.08+Math.random()*.15,1300+Math.random()*1700,.046);},420);
  sound('bell');
}
export function sound(kind){
  if(!enabled||!audio||document.hidden)return;
  const now=audio.currentTime;
  if(kind==='paper'||kind==='pen'){
    for(let i=0;i<5;i++)rustle(now+i*.08,.11,kind==='paper'?1700:3400,kind==='paper'?.16:.056);
    return;
  }
  const notes=kind==='box'?[523,659,784,988,1047,784,659,784]:kind==='glass'?[1568,2093,2637]:[988,1480];
  notes.forEach((frequency,i)=>{
    const tone=audio.createOscillator(), gain=audio.createGain(), start=now+i*(kind==='box'?.18:.065);
    tone.frequency.value=frequency;tone.connect(gain).connect(master);
    gain.gain.setValueAtTime(.001,start);gain.gain.exponentialRampToValueAtTime(.18,start+.012);
    gain.gain.exponentialRampToValueAtTime(.0001,start+.92);tone.start(start);tone.stop(start+1);
  });
}
document.addEventListener('visibilitychange',()=>{
  if(enabled)(document.hidden?audio.suspend():audio.resume()).catch(()=>{});
});
window.addEventListener('pagehide',()=>enableSound(false));
