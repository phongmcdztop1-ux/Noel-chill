// Inspect the actual opaque mesh pass, independently of LEDs and ornament glow.
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { launch } from './cdp.mjs';

const out=resolve('artifacts/foliage');mkdirSync(out,{recursive:true});
const api=await launch(),report={checks:[],failures:[],trees:[],mobile:[],unfiltered:[]};
const ok=(name,value)=>{if(value){report.checks.push(name);console.log('PASS',name);}else{report.failures.push(name);console.error('FAIL',name);}};
const raw=(type,density=78,shape=0)=>`tree-v2~${shape}~0~${density}~6~3~80~6~32~3~0~0~0~Botanical~${type}`;
async function render(type,{density=78,shape=0,yaw=0,pitch=0,width=440,height=600}={}) {
  await api.run((value,view,size)=>{
    leafFrame=null;leafCanvas.style.width=size[0]+'px';leafCanvas.style.height=size[1]+'px';
    leafScene.view(...view);leafScene.update(value,1);
  },raw(type,density,shape),[yaw,pitch],[width,height]);
  await api.until('!!window.leafFrame');
  const frame=await api.eval('({...leafFrame,stats:leafScene.stats()})');
  return frame;
}
try {
  await api.viewport(1440,900);
  await api.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  await api.goto(process.env.NOEL_URL||'http://127.0.0.1:8080/');
  await api.until('document.documentElement?.dataset.appReady === "true"');
  await api.run(async url=>{
    // Freeze sway and quality adaptation during synchronous pixel readback.
    document.documentElement.dataset.motion='reduce';
    const {createTreeScene}=await import(url);
    window.createLeafScene=createTreeScene;
    window.leafCanvas=document.createElement('canvas');leafCanvas.className='tree-canvas';
    leafCanvas.style.cssText='position:fixed;top:0;left:0;z-index:99999;width:440px;height:600px;max-width:none;max-height:none;filter:none;background:#102922';
    document.body.append(leafCanvas);
    const draw=WebGLRenderingContext.prototype.drawArrays;
    WebGLRenderingContext.prototype.drawArrays=function(mode,...args){
      const result=draw.call(this,mode,...args);
      if(this.canvas===leafCanvas&&mode===this.TRIANGLES){
        const w=leafCanvas.width,h=leafCanvas.height,pixels=new Uint8Array(w*h*4);
        this.readPixels(0,0,w,h,this.RGBA,this.UNSIGNED_BYTE,pixels);
        let painted=0,opaque=0,alphaSum=0,hash=2166136261;const colors=new Set(),alphaLevels=new Set();
        for(let y=Math.round(h*.19);y<h*.79;y++)for(let x=0;x<w;x++){
          const i=((h-1-y)*w+x)*4,a=pixels[i+3];
          if(a>10){painted++;alphaSum+=a;alphaLevels.add(a);if(a>=250)opaque++;colors.add((pixels[i]<<16)|(pixels[i+1]<<8)|pixels[i+2]);}
          if(x%3===0&&y%3===0){hash^=a;hash=Math.imul(hash,16777619);}
        }
        const spans=[.28,.46,.68].map(f=>{
          let min=w,max=-1,filled=0;
          for(let y=Math.floor(h*f)-2;y<=Math.floor(h*f)+2;y++)for(let x=0;x<w;x++){
            if(pixels[((h-1-y)*w+x)*4+3]>80){min=Math.min(min,x);max=Math.max(max,x);filled++;}
          }
          return {width:max-min+1,coverage:filled/Math.max(1,(max-min+1)*5)};
        });
        window.leafFrame={w,h,painted,opaque,opaqueRatio:opaque/Math.max(1,painted),meanAlpha:alphaSum/Math.max(1,painted)/255,alphaLevels:[...alphaLevels].sort((a,b)=>a-b),colors:colors.size,signature:hash>>>0,spans,
          depth:this.getContextAttributes().depth,antialias:this.getContextAttributes().antialias,depthTest:this.isEnabled(this.DEPTH_TEST),error:this.getError(),
          png:leafCanvas.toDataURL('image/png').split(',')[1]};
      }
      return result;
    };
    window.leafFrame=null;window.leafScene=createTreeScene(leafCanvas);
  },'/src/tree_scene.js');
  const silhouettes=[];
  for(let type=0;type<6;type++) {
    const result=await render(type),{png,...data}=result;
    writeFileSync(resolve(out,`needles-${type}.png`),Buffer.from(png,'base64'));
    report.trees.push({type,...data});silhouettes.push(data.signature);
    // A subpixel needle may cover one, two or three of the four MSAA samples.
    // Verify material opacity separately below with antialiasing disabled.
    ok(`Species ${type} draws solid foliage and detailed needles with a working depth buffer`,data.depth&&data.depthTest&&data.error===0&&data.meanAlpha>.90&&data.stats.needles>8000&&data.stats.triangles>40000);
    ok(`Species ${type} keeps a continuous Christmas tree silhouette without any lights`,data.painted>10000&&data.colors>150&&data.spans[2].width>data.spans[0].width*1.25&&data.spans[1].coverage>.85);
    const side=await render(type,{yaw:Math.PI/2});
    ok(`Species ${type} keeps its foliage volume after a horizontal quarter turn`,side.signature!==data.signature&&side.painted>data.painted*.6&&side.meanAlpha>.65&&side.error===0);
    const locked=await render(type,{yaw:Math.PI/2,pitch:.15});
    ok(`Species ${type} ignores a legacy vertical tilt request`,locked.signature===side.signature&&locked.painted===side.painted);
    const mobile=await render(type,{width:176,height:240});
    const {png:mobilePNG,...mobileData}=mobile;report.mobile.push({type,...mobileData});
    writeFileSync(resolve(out,`needles-${type}-phone.png`),Buffer.from(mobilePNG,'base64'));
    ok(`Species ${type} keeps solid foliage in a 176×240 phone preview`,mobile.painted>1800&&mobile.meanAlpha>.85&&mobile.spans[1].coverage>.80&&mobile.spans[2].width>mobile.spans[0].width*1.2&&mobile.error===0);
  }
  ok('All six reference species change the foliage silhouette, not only the color',new Set(silhouettes).size===6);
  const low=await render(0,{density:45}),high=await render(0,{density:100});
  ok('Density adds real blades while the sparse setting still forms a recognizable tree',high.stats.needles>low.stats.needles*1.35&&low.spans[1].coverage>.35&&high.painted>low.painted);
  ok('Dragging foliage density reuses its mesh and changes only the GPU selection',high.stats.foliageBuilds===low.stats.foliageBuilds);
  const oldBuilds=high.stats.foliageBuilds;
  await api.run(value=>{leafFrame=null;leafScene.update(value.replace('~6~3~80','~0~1~65'),5);},raw(0,100));
  await api.until('!!leafFrame');
  ok('Adding lights reuses the packed botanical mesh',await api.eval('leafScene.stats().foliageBuilds')===oldBuilds);
  // Inspect the unaltered body at 2× density, the same way a high-DPR screen resolves it.
  await api.send('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:2,mobile:false});
  const retina=await render(0,{width:176,height:240});
  report.retina={width:retina.w,height:retina.h,antialias:retina.antialias,meanAlpha:retina.meanAlpha};
  ok('A high-DPR phone uses a full-resolution antialiased foliage buffer',retina.w===352&&retina.h===480&&retina.antialias&&retina.meanAlpha>.65&&retina.error===0);
  await api.send('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false});
  await api.eval(`leafScene.destroy();leafCanvas.remove();
    leafCanvas=document.createElement('canvas');leafCanvas.className='tree-canvas';
    leafCanvas.style.cssText='position:fixed;top:0;left:0;width:440px;height:600px;max-width:none;max-height:none';
    const get=leafCanvas.getContext.bind(leafCanvas);
    leafCanvas.getContext=(kind,options)=>get(kind,kind==='webgl'?{...options,antialias:false}:options);
    document.body.append(leafCanvas);leafScene=createLeafScene(leafCanvas);`);
  for(let type=0;type<6;type++) {
    const {png,...exact}=await render(type);report.unfiltered.push({type,...exact});
    ok(`Species ${type} has fully opaque leaf interiors without any blur or alpha fade`,!exact.antialias&&exact.painted>10000&&exact.opaqueRatio===1&&exact.alphaLevels.length===1&&exact.alphaLevels[0]===255&&exact.error===0);
  }
  await api.eval('leafScene.destroy();leafCanvas.remove()');
  ok('Botanical rendering has no uncaught browser exceptions',api.errors.length===0);
  assert.equal(report.failures.length,0,'All botanical rendering checks pass');
  report.errors=api.errors;report.complete=true;
} catch(error) {
  report.failure=error.stack;report.errors=api.errors;console.error(error);process.exitCode=1;
} finally {
  writeFileSync(resolve('artifacts/foliage-report.json'),JSON.stringify(report,null,2));await api.close();
}
