// Regress the user's distinction: a solid tree and pot, particle light only for LEDs.
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { launch, delay } from './cdp.mjs';

const api=await launch(),out=resolve('artifacts/solid-tree');mkdirSync(out,{recursive:true});
const report={checks:[],trees:[],bases:[],fallback:[]};
const ok=(name,value)=>{assert.ok(value,name);report.checks.push(name);console.log('PASS',name);};
const raw=({shape=0,type=0,base=0,lights=6,snow=false,ornaments=6,garland=3,topper=0,density=78,accents=0,frost=false,skirt=0}={})=>
  `tree-v2~${shape}~0~${density}~${lights}~0~80~${ornaments}~32~${garland}~${topper}~${base}~${+snow}~Solid~${type}`+
  (accents||frost||skirt?`~winter~0~${accents}~${+frost}~${skirt}`:'');

async function render(options={},width=440,height=600,yaw=0) {
  const before=await api.eval('solidScene.stats().frames');
  await api.run((value,size,y)=>{
    solidCanvas.style.width=size[0]+'px';solidCanvas.style.height=size[1]+'px';
    solidCapture=null;solidScene.view(y,0);solidScene.update(value,5);
  },raw(options),[width,height],yaw);
  await api.until(`solidScene.stats().frames>${before} && !!solidCapture`);
  return api.eval('({...solidCapture,stats:solidScene.stats()})');
}
function save(name,{png,...data}) {
  writeFileSync(resolve(out,name+'.png'),Buffer.from(png,'base64'));return data;
}

try {
  await api.viewport(1440,900);
  await api.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  await api.goto(process.env.NOEL_URL||'http://127.0.0.1:8080/');
  await api.until('document.documentElement?.dataset.appReady === "true"');
  await api.eval(`document.documentElement.dataset.motion = 'reduce'`);
  await api.run(async url=>{
    window.solidCreate=(await import(url)).createTreeScene;
    window.solidCanvas=document.createElement('canvas');solidCanvas.className='tree-canvas';
    solidCanvas.style.cssText='position:fixed;top:0;left:0;z-index:99999;width:440px;height:600px;max-width:none;max-height:none;filter:none;background:#102922';
    document.body.append(solidCanvas);
    window.solidMeasure=(pixels,w,h)=>{
      const region=(left,top,right,bottom)=>{
        let total=0,painted=0,opaque=0,alpha=0;const colors=[0,0,0];
        for(let y=Math.floor(top*h);y<Math.ceil(bottom*h);y++)for(let x=Math.floor(left*w);x<Math.ceil(right*w);x++) {
          const i=(y*w+x)*4,a=pixels[i+3];total++;
          if(a>10){painted++;alpha+=a;if(a>=250)opaque++;for(let c=0;c<3;c++)colors[c]+=pixels[i+c];}
        }
        return {total,painted,coverage:painted/total,opaque:opaque/Math.max(1,painted),alpha:alpha/Math.max(1,painted)/255,color:colors.map(v=>v/Math.max(1,painted))};
      };
      let hash=2166136261;
      for(let i=0;i<pixels.length;i+=7){hash^=pixels[i];hash=Math.imul(hash,16777619);}
      return {w,h,signature:hash>>>0,foliage:region(.40,.38,.60,.72),trunk:region(.492,.807,.508,.823),pot:region(.46,.89,.54,.925)};
    };
    const uploads=new WeakMap(),data=WebGLRenderingContext.prototype.bufferData,draw=WebGLRenderingContext.prototype.drawArrays;
    WebGLRenderingContext.prototype.bufferData=function(target,value,...rest){
      if(this.canvas===solidCanvas&&value instanceof Float32Array)uploads.set(this.getParameter(this.ARRAY_BUFFER_BINDING),new Float32Array(value));
      return data.call(this,target,value,...rest);
    };
    let meshPasses=[],bodySignature=0,canopy;
    WebGLRenderingContext.prototype.drawArrays=function(mode,...args){
      const result=draw.call(this,mode,...args);
      if(this.canvas!==solidCanvas)return result;
      if(mode===this.TRIANGLES){
        meshPasses.push({blend:this.isEnabled(this.BLEND),depth:this.isEnabled(this.DEPTH_TEST),write:this.getParameter(this.DEPTH_WRITEMASK)});
        if(window.checkWrap && meshPasses.length===1){
          canopy=new Uint8Array(solidCanvas.width*solidCanvas.height*4);
          this.readPixels(0,0,solidCanvas.width,solidCanvas.height,this.RGBA,this.UNSIGNED_BYTE,canopy);
        }
        if(meshPasses.length===2){
          const pixels=new Uint8Array(solidCanvas.width*solidCanvas.height*4);this.readPixels(0,0,solidCanvas.width,solidCanvas.height,this.RGBA,this.UNSIGNED_BYTE,pixels);
          let hash=2166136261;for(let i=0;i<pixels.length;i+=7){hash^=pixels[i];hash=Math.imul(hash,16777619);}bodySignature=hash>>>0;
        }
      }
      if(mode===this.POINTS){
        const w=solidCanvas.width,h=solidCanvas.height,flipped=new Uint8Array(w*h*4),pixels=new Uint8Array(w*h*4);
        this.readPixels(0,0,w,h,this.RGBA,this.UNSIGNED_BYTE,flipped);
        for(let y=0;y<h;y++)pixels.set(flipped.subarray((h-1-y)*w*4,(h-y)*w*4),y*w*4);
        const location=this.getAttribLocation(this.getParameter(this.CURRENT_PROGRAM),'aInfo');
        const buffer=this.getVertexAttrib(location,this.VERTEX_ATTRIB_ARRAY_BUFFER_BINDING),vertices=uploads.get(buffer)||[];
        const kinds=new Set();for(let i=10;i<vertices.length;i+=13)kinds.add(vertices[i]);
        window.solidCapture={...solidMeasure(pixels,w,h),bodySignature,kinds:[...kinds],meshPasses,error:this.getError(),png:solidCanvas.toDataURL('image/png').split(',')[1]};
        if(window.checkWrap){
          // Exclude the topper and translucent glow. Check bright LED cores and
          // the opaque ribbon against the foliage drawn before any decorations.
          let bright=0,detached=0;
          for(let y=Math.floor(h*.20);y<h*.85;y++) for(let x=0;x<w;x++){
            const i=(y*w+x)*4;
            if(flipped[i]<180 || flipped[i+3]<240) continue;
            bright++;
            let supported=false;
            for(let v=-6;v<=6&&!supported;v++) for(let u=-6;u<=6;u++){
              if(u*u+v*v<=36 && canopy[i+4*(v*w+u)+3]>32){supported=true;break;}
            }
            if(!supported) detached++;
          }
          solidCapture.wrap={bright,detached};
        }
        meshPasses=[];
      }
      return result;
    };
    window.solidCapture=null;window.solidScene=solidCreate(solidCanvas);
  },'/src/tree_scene.js');

  for(let shape=0;shape<12;shape++) {
    const frame=await render({shape}),data=save('shape-'+shape,frame);report.trees.push({shape,...data});
    ok(`Shape ${shape} keeps its entire physical tree when LEDs and snow are disabled`,data.stats.particles===0&&data.kinds.length===0&&data.stats.triangles>40000&&data.error===0);
    ok(`Shape ${shape} draws solid surfaces with depth writes, not additive particles`,data.meshPasses.length===2&&data.meshPasses.every(p=>!p.blend&&p.depth&&p.write)&&data.foliage.alpha>.90);
  }
  for(let base=0;base<4;base++) {
    const frame=await render({base}),data=save('base-'+base,frame);report.bases.push({base,...data});
    ok(`Base ${base} has an opaque continuous surface with no particle vessel`,data.pot.coverage>.95&&data.pot.alpha>.98&&data.stats.particles===0);
  }
  ok('The four solid vessel choices still produce different images',new Set(report.bases.map(b=>b.signature)).size===4);
  const natural=report.bases[0];
  ok('The trunk is solid brown and the ceramic pot has its own warm material',natural.trunk.coverage>.95&&natural.trunk.opaque>.95&&natural.trunk.color[0]>natural.trunk.color[1]*1.15&&natural.pot.color[0]>natural.pot.color[1]*1.15);
  for(const [w,h] of [[176,240],[88,120]]) {
    const frame=await render({},w,h),data=save(`phone-${w}`,frame);
    ok(`Small ${w}×${h} tree keeps solid foliage and a filled pot without light`,data.foliage.coverage>.98&&data.foliage.alpha>.98&&data.pot.coverage>.95&&data.pot.alpha>.95&&data.stats.particles===0);
  }
  const decorated=await render({ornaments:0,garland:0});save('decorated-no-led',decorated);
  ok('Topper, baubles, ribbon and pot also remain solid with particle light switched off',decorated.stats.particles===0&&decorated.kinds.length===0&&decorated.signature!==natural.signature);
  const led=await render({lights:0,ornaments:0,garland:0});save('led-on',led);
  ok('Switching on LEDs adds only the 156 LED particles',led.stats.particles===156&&led.stats.ledParticles===156&&led.stats.snowParticles===0&&led.kinds.length===1&&led.kinds[0]===2);
  await api.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});
  // The page reads the system preference on load and the scene observes data-motion.
  await api.eval(`document.documentElement.dataset.motion = 'full'`);
  await delay(1000);
  const first=await api.eval('({body:solidCapture.bodySignature,all:solidCapture.signature})');await delay(280);
  const second=await api.eval('({body:solidCapture.bodySignature,all:solidCapture.signature})');
  report.animation={first,second};
  ok('Only LED light twinkles while trunk, foliage, vessel and ornaments remain unchanged',first.body===second.body&&first.all!==second.all);
  await api.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  await api.eval(`document.documentElement.dataset.motion = 'reduce'`);
  const snowy=await render({lights:0,snow:true});
  ok('Optional snow remains separate from the solid tree and LED light',snowy.stats.particles===286&&snowy.stats.snowParticles===130&&snowy.kinds.length===2&&snowy.kinds.includes(2)&&snowy.kinds.includes(5));
  await api.eval('window.checkWrap=true');
  for(const shape of [1,3]) for(const yaw of [0,Math.PI/2,Math.PI,Math.PI*1.5]) {
    const frame=await render({shape,lights:0,garland:0,density:45},440,600,yaw);
    const {bright,detached}=frame.wrap;
    ok(`Shape ${shape} keeps visible lights and ribbon on foliage at yaw ${yaw.toFixed(2)} (${detached}/${bright} distant pixels)`,bright>100 && detached/bright<.01);
  }
  await api.eval('window.checkWrap=false');
  const bare=await render({shape:1,density:45}),variants=new Set([bare.signature]);
  for(let index=0;index<10;index++) {
    const frame=await render({shape:1,density:45,accents:1<<index});
    ok(`Handmade decoration ${index} changes opaque surfaces without rebuilding needles`,
      frame.stats.foliageBuilds===bare.stats.foliageBuilds&&frame.stats.triangles>bare.stats.triangles&&!variants.has(frame.signature)&&frame.stats.particles===0&&!frame.error);
    variants.add(frame.signature);save(`accent-${index}`,frame);
  }
  const frost=await render({shape:1,density:45,frost:true});
  ok('Frost brightens needles independently from falling snow',frost.foliage.color[2]>bare.foliage.color[2]&&frost.stats.particles===0&&frost.stats.needles===bare.stats.needles);
  save('dry',bare);save('frost',frost);
  for(const shape of [1,3])for(let quarter=0;quarter<4;quarter++) {
    const frame=await render({shape,accents:1023,frost:true,skirt:shape===1?1:2,lights:0,garland:0,density:45},440,600,quarter*Math.PI/2);
    ok(`All decorations and LEDs render on shape ${shape} at ${quarter*90} degrees`,frame.stats.ledParticles===156&&frame.stats.drawCalls===3&&frame.meshPasses.every(p=>p.depth&&p.write)&&!frame.error);
    save(`winter-${shape}-${quarter}`,frame);
  }
  await api.eval('solidScene.destroy();solidCanvas.remove()');

  // The fallback must draw the same opaque body and vessel, not return to point clouds.
  await api.eval(`solidCanvas=document.createElement('canvas');solidCanvas.className='tree-canvas';
    solidCanvas.style.cssText='position:fixed;top:0;left:0;width:440px;height:600px;max-width:none;max-height:none';
    const get=solidCanvas.getContext.bind(solidCanvas);solidCanvas.getContext=(kind,...args)=>kind==='webgl'?null:get(kind,...args);
    document.body.append(solidCanvas);solidScene=solidCreate(solidCanvas);`);
  for(const [w,h] of [[440,600],[176,240]]) {
    await api.run((value,w,h)=>{solidCanvas.style.width=w+'px';solidCanvas.style.height=h+'px';solidScene.update(value,5);},raw(),w,h);
    await delay(120);
    const frame=await api.eval('({...solidMeasure(solidCanvas.getContext("2d").getImageData(0,0,solidCanvas.width,solidCanvas.height).data,solidCanvas.width,solidCanvas.height),stats:solidScene.stats(),png:solidCanvas.toDataURL("image/png").split(",")[1]})');
    const data=save(`fallback-${w}`,frame);report.fallback.push(data);
    ok(`Canvas2D fallback keeps opaque foliage and pot at ${w}×${h}`,data.stats.backend==='canvas'&&data.stats.particles===0&&data.foliage.coverage>.98&&data.foliage.alpha>.95&&data.pot.coverage>.95&&data.pot.alpha>.95);
  }
  for(const shape of [1,3]){
    const value=raw({shape,density:45,accents:1023,frost:true,skirt:2,lights:0});
    const before=await api.eval('solidScene.stats().frames');
    await api.run(v=>{solidScene.view(Math.PI/2,.15);solidScene.update(v,5);},value);
    await api.until(`solidScene.stats().frames>${before}`);
    const data=await api.eval(`({...solidMeasure(solidCanvas.getContext('2d').getImageData(0,0,solidCanvas.width,solidCanvas.height).data,solidCanvas.width,solidCanvas.height),stats:solidScene.stats(),png:solidCanvas.toDataURL('image/png').split(',')[1]})`);
    ok(`Canvas2D displays the winter combination on shape ${shape}`,data.stats.backend==='canvas'&&data.stats.ledParticles===156&&data.foliage.painted>100&&data.pot.painted>20);
    save(`fallback-winter-${shape}`,data);
  }
  await api.eval('solidScene.destroy();solidCanvas.remove()');
  ok('Solid tree and LED checks have no uncaught browser errors',api.errors.length===0);
  report.complete=true;
} catch(error) {
  report.failure=error.stack;console.error(error);process.exitCode=1;
} finally {
  report.errors=api.errors;writeFileSync(resolve('artifacts/solid-tree-report.json'),JSON.stringify(report,null,2));await api.close();
}
