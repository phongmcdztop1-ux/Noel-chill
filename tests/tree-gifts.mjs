import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { launch, delay } from './cdp.mjs';
import { finishStory } from './story.mjs';

const api=await launch();
const report={checks:[],layouts:[],errors:[]};
const ok=(name,value)=>{assert.ok(value,name);report.checks.push(name);console.log('PASS',name);};
const base=process.env.NOEL_URL||'http://127.0.0.1:8080/';
const reduced=async reduce=>{
  await api.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:reduce?'reduce':'no-preference'}]});
  try{await api.eval(`document.documentElement.dataset.motion='${reduce?'reduce':'full'}';try{localStorage.setItem('noel-motion-v1','${reduce?'reduce':'full'}')}catch{}`)}catch{}
};
const design=shape=>`tree-v2~${shape}~0~78~0~0~80~0~32~0~0~0~0~Room~0`;

async function room(shape){
  await api.eval(`localStorage.setItem('noel-tree-v1',${JSON.stringify(design(shape))})`);
  await api.reload();await api.until('document.documentElement?.dataset.appReady === "true"');
  await api.eval('document.getElementById("intro").focus()');await finishStory(api);
  await api.until('!!document.getElementById("open-gift")');
  await api.eval('document.getElementById("open-gift").focus()');
  await api.keydown(' ','Space',32);await delay(1750);await api.keyup(' ','Space',32);
  // Completing the hold starts the transition; the room mounts on a later frame.
  await api.until('!!document.querySelector("#room .tree-canvas")?.dataset.needles');
  await api.until('document.querySelector(".tree-gifts")?.dataset.treeShape === '+JSON.stringify(String(shape)));
  await delay(120);
}

async function sample(){return api.eval(`(()=>{
  const canvas=document.querySelector('#room .tree-canvas'),layer=document.querySelector('.tree-gifts');
  const c=canvas.getBoundingClientRect(),l=layer.getBoundingClientRect();
  const gifts=[...layer.querySelectorAll('.tree-gift')].map(button=>{
    const r=button.getBoundingClientRect(),pivot=document.getElementById(button.id.replace('tree-gift-','tree-gift-art-')).getBoundingClientRect();
    const line=layer.querySelectorAll('line')[+button.id.slice(-1)];
    return {center:[r.x+r.width/2,r.y+r.height/2],bounds:[r.x,r.y,r.right,r.bottom],
      target:[+button.style.left.replace('px',''),+button.style.top.replace('px','')],
      hanger:document.getElementById(button.id.replace('tree-gift-','tree-gift-art-')).dataset.hanger.split(',').map(Number),
      branch:document.getElementById(button.id.replace('tree-gift-','tree-gift-art-')).dataset.branch,side:button.dataset.side,
      art:[pivot.x,pivot.y,pivot.width,pivot.height],line:[+line.getAttribute('x1'),+line.getAttribute('y1'),+line.getAttribute('x2'),+line.getAttribute('y2')]};
  });
  return {shape:layer.dataset.treeShape,canvas:[c.x,c.y,c.width,c.height],layer:[l.x,l.y,l.width,l.height],gifts};
})()`);}

try{
  await api.viewport(320,568,true);await reduced(true);await api.goto(base);
  await api.until('document.documentElement?.dataset.appReady === "true"');await reduced(true); await api.eval('document.getElementById("intro").focus()');
  const layouts=[];
  for(let shape=0;shape<12;shape++){
    await room(shape);const result=await sample();report.layouts.push(result);layouts.push(result);
    const centers=result.gifts.map(g=>g.center),branches=result.gifts.map(g=>g.branch);
    const separate=centers.every((a,i)=>centers.slice(i+1).every(b=>Math.abs(a[0]-b[0])>=43.9||Math.abs(a[1]-b[1])>=43.9));
    const attached=result.gifts.every(g=>{
      const [x,y]=g.hanger,[x1,y1,x2,y2]=g.line;
      return x>=result.canvas[0]-result.layer[0]&&x<=result.canvas[0]-result.layer[0]+result.canvas[2]
        &&y>=result.canvas[1]-result.layer[1]&&y<=result.canvas[1]-result.layer[1]+result.canvas[3]
        &&Math.abs(g.art[0]+g.art[2]/2-(result.layer[0]+x))<.1&&Math.abs(g.art[1]-(result.layer[1]+y))<.1
        &&Math.abs(x-x1)<.02&&Math.abs(y+g.art[3]-6-y1)<.02
        &&Math.abs(x2-g.target[0])<.02&&Math.abs(y2-g.target[1])<.02;
    });
    ok(`Tree form ${shape} keeps six branch-anchored boxes separate from reachable touch locators`,result.shape===String(shape)&&separate&&attached&&new Set(branches).size>=4);
    ok(`Tree form ${shape} shows a shaded 3D gift cube, bow and hanging loop`,await api.eval(`(()=>{const p=document.getElementById('tree-gift-art-0'),pick=s=>p.querySelector(s);
      const parts=['.gift-shadow','.gift-body','.gift-rig','.gift-cube','.gift-face-front','.gift-face-back','.gift-face-right','.gift-face-left','.gift-face-bottom','.gift-inside','.gift-lid','.gift-lid-front','.gift-lid-back','.gift-lid-right','.gift-lid-left','.gift-lid-top','.gift-bow','.gift-hang .gift-string','.gift-hang .gift-loop'];
      return parts.every(pick)&&getComputedStyle(pick('.gift-cube')).transformStyle==='preserve-3d'
        &&getComputedStyle(pick('.gift-face-front')).backgroundImage!==getComputedStyle(pick('.gift-face-right')).backgroundImage
        &&getComputedStyle(pick('.gift-face-front')).backgroundImage!==getComputedStyle(pick('.gift-face-back')).backgroundImage
        &&p.style.getPropertyValue('--gift-color').trim()!==''&&p.style.getPropertyValue('--gift-lid-color').trim()!=='';
    })()`));
  }
  const signatures=layouts.map(s=>s.gifts.map(g=>g.hanger.map(v=>v.toFixed(1)).join(',')).join('|'));
  ok('All twelve tree forms have their own stable gift placements',new Set(signatures).size===12);
  ok('Closed gift boxes no longer show numbers and keep six accessible names',await api.eval('document.querySelectorAll("#room .gift-badge").length===0 && [...document.querySelectorAll("#room .tree-gift")].every(b=>/^Mở quà [1-6]: /.test(b.getAttribute("aria-label")))'));

  await api.viewport(1440,900);
  // The projected gift overlay follows the canvas's ResizeObserver; under load
  // that can land a frame after the viewport change, so wait for alignment.
  let large=null, aligned=false;
  for(let attempt=0;attempt<30&&!aligned;attempt++){
    await delay(100);
    large=await sample();
    aligned=large.gifts.length===6&&large.gifts.every(g=>Math.abs(g.art[0]+g.art[2]/2-(large.layer[0]+g.hanger[0]))<.1
      &&Math.abs(g.art[1]-(large.layer[1]+g.hanger[1]))<.1
      &&Math.abs(g.line[0]-g.hanger[0])<.02&&Math.abs(g.line[1]-(g.hanger[1]+g.art[3]-6))<.02
      &&Math.abs(g.line[2]-g.target[0])<.02&&Math.abs(g.line[3]-g.target[1])<.02);
  }
  ok('Large tree keeps each dangling gift on its projected branch and links its touch locator',aligned);
  await api.click('#tree-gift-0');await api.until('document.getElementById("wish-dialog").open');
  ok('Hanging room gift remains a working wish button',true);await api.key('Escape','Escape',27);
  await api.click('#decor-open');await api.until('document.getElementById("decor-dialog")?.open');
  await api.click('#decor-step-3');await api.until('document.querySelector(".decor-shell")?.dataset.step === "3"');
  ok('Room gifts do not become Decor ornaments or choices',await api.eval('!document.querySelector("#decor-dialog .tree-gift,#decor-dialog .gift-pivot")&&document.querySelectorAll("#decor-dialog input[name=decor-ornaments]").length===12&&[...document.querySelectorAll("#decor-dialog input[name=decor-ornaments]")].at(-1).closest("label").textContent.includes("Kho 200 mẫu")'));
  await api.key('Escape','Escape',27);await api.until('!document.getElementById("decor-dialog")?.open');
  // The scene pauses its render/physics loop while the canvas is off-screen.
  await api.eval(`document.querySelector('#room .tree-canvas').scrollIntoView({ block: 'center', behavior: 'instant' })`);
  await delay(120);
  await reduced(false);await api.mouse('mouseMoved',2,2);await delay(220);
  ok('Room gift physics layer replaces the CSS-only sway',await api.eval('document.querySelector(".tree-gifts").dataset.fx==="on" && getComputedStyle(document.getElementById("tree-gift-art-0")).animationName==="none"'));
  const swing=()=>api.eval('parseFloat(document.getElementById("tree-gift-art-0").style.getPropertyValue("--gift-swing"))');
  const sway=[];for(let i=0;i<24;i++){sway.push(await swing());await delay(90);}
  const finite=sway.every(Number.isFinite),min=Math.min(...sway),max=Math.max(...sway),amp=Math.max(Math.abs(min),Math.abs(max));
  ok(`Gifts sway gently in normal motion through 3D spring physics ${JSON.stringify({min,max,amp})}`,finite&&max-min>.05&&amp<8);
  const g0=await api.center('#tree-gift-0');
  await api.mouse('mouseMoved', g0.x-8, g0.y-8); await delay(50);
  await api.mouse('mouseMoved', g0.x, g0.y);
  let hoverOk = false, hoverInfo = null;
  for (let attempt = 0; attempt < 40 && !hoverOk; attempt++) {
    await delay(80);
    hoverInfo = await api.eval(`(()=>{const a=document.getElementById('tree-gift-art-0'),b=document.getElementById('tree-gift-0').getBoundingClientRect(),p=a.getBoundingClientRect();return {lift:parseFloat(a.style.getPropertyValue('--gift-lift')),bw:b.width,bh:b.height,dx:Math.abs(p.left+p.width/2-(b.left+b.width/2))}})()`);
    hoverOk = hoverInfo.lift < -0.5 && hoverInfo.bw >= 44 && hoverInfo.bh >= 44 && hoverInfo.dx < .6;
  }
  ok(`Hovering a gift lifts its 3D body while the 44px touch target stays put ${JSON.stringify(hoverInfo)}`, hoverOk);
  await api.mouse('mouseMoved',2,2);await reduced(true);await delay(220);
  ok('Reduced motion freezes the gift physics at rest',await api.eval('document.getElementById("tree-gift-art-0").style.getPropertyValue("--gift-swing")==="0.00" && getComputedStyle(document.getElementById("tree-gift-art-0")).animationName==="none"'));
  ok('No uncaught browser errors',api.errors.length===0);
  report.errors=api.errors;report.complete=true;
}catch(error){report.failure=error.stack;report.errors=api.errors;console.error(error);try{await api.shot('artifacts/tree-gifts-failure.png');}catch{}process.exitCode=1;}
finally{writeFileSync('artifacts/tree-gifts-report.json',JSON.stringify(report,null,2));await api.close();}
