import assert from 'node:assert/strict';
import { createRailway } from '../src/tree_scene.js';

// Capture the projected wheel polygons and the actual rail strokes. Check
// contact against those strokes independently of the renderer's camera math.
const rails=[], contacts=[];
function context(canvas) {
  let points;
  return {
    canvas, setTransform(){}, clearRect(){}, fillRect(){}, closePath(){}, arc(){},
    createRadialGradient:()=>({addColorStop(){}}),
    beginPath(){points=[];}, moveTo(x,y){points.push([x,y]);}, lineTo(x,y){points.push([x,y]);},
    stroke(){if(this.strokeStyle==='#95684a') rails.push(points);},
    fill(){if(this.fillStyle==='#161b28') contacts.push(points[8]);},
  };
}
globalThis.document={createElement:()=>({getContext(){return context(this);}})};
const layer={append(){}};
const train=createRailway(layer,layer);
assert.equal(rails.length,2);
function distance([x,y],rail) {
  let error=Infinity;
  for(let i=1;i<rail.length;i++) {
    const [x0,y0]=rail[i-1], dx=rail[i][0]-x0, dy=rail[i][1]-y0;
    const t=Math.max(0,Math.min(1,((x-x0)*dx+(y-y0)*dy)/(dx*dx+dy*dy)));
    error=Math.min(error,Math.hypot(x-x0-t*dx,y-y0-t*dy));
  }
  return error;
}
let worst=0;
for(let step=0;step<=200;step++) {
  contacts.length=0;
  train.draw(100+100*step,false);
  assert.equal(contacts.length,14);
  const counts=[0,0];
  for(const point of contacts) {
    const errors=rails.map(line=>distance(point,line));
    worst=Math.max(worst,Math.min(...errors));
    counts[Number(errors[1]<errors[0])]++;
    assert.ok(point[0]>0 && point[0]<440 && point[1]>450 && point[1]<600);
  }
  assert.deepEqual(counts,[7,7]);
}
assert.ok(worst<.05,`Wheel gap: ${worst}`);
console.log('PASS 14 wheels throughout a full circuit; maximum projected gap',worst.toFixed(4));
