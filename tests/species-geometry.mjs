import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

// Exercise the actual geometry functions without a GPU or a browser DOM.
const source = readFileSync(new URL('../src/tree_scene.js', import.meta.url), 'utf8');
const { botanicalGeometry, TREE_SPECIES_COUNT, installBotanical } = await import(`data:text/javascript;base64,${Buffer.from(source+'\nexport { botanicalGeometry };').toString('base64')}`);
assert.equal(TREE_SPECIES_COUNT, 24);
const rust = readFileSync(new URL('../src/tree_design.rs', import.meta.url), 'utf8');
assert.equal((rust.split('pub const SPECIES: &[Choice] = &[')[1].split('];')[0].match(/^    \(/gm)||[]).length, TREE_SPECIES_COUNT);
const results = [];
mkdirSync('artifacts',{recursive:true});
const fixture = `artifacts/crowns-${process.pid}${process.platform==='win32'?'.exe':''}`;
installBotanical((shape,params)=>{
  const bytes=execFileSync(fixture,[shape,...params].map(String),{maxBuffer:64*1024*1024});
  const [size,branches,faces,needles,wood]=[0,4,8,12,16].map(i=>bytes.readUInt32LE(i));
  assert.equal(bytes.length,20+4*(faces+needles+wood+36));
  let offset=bytes.byteOffset+20;
  const floats=n=>{const view=new Float32Array(bytes.buffer,offset,n);offset+=4*n;return view;};
  // Vertex positions are checked by the Rust fixture before it returns the buffer size.
  return [{byteLength:size},floats(faces),floats(needles),floats(wood),floats(36),branches];
});
try {
  execFileSync('rustc',['--edition=2021','-O','tests/fixtures/crowns.rs','-o',fixture]);
for (let species = 0; species < TREE_SPECIES_COUNT; species++) {
  let desktop;
  for (let shape=0;shape<12;shape++) {
    const d = {species,shape,foliage:0,frost:false};
    const start = performance.now();
    const g = botanicalGeometry(d,.55);
    assert.ok(g.mesh.byteLength>0 && g.needles.length>0 && g.branches>0);
    assert.ok(g.mesh.byteLength < 64*1024*1024, 'Per-tree geometry budget');
    for (const array of [g.needles,g.wood,g.faces]) assert.ok(array.every(Number.isFinite),`Nonfinite geometry: ${species}/${shape}`);
    assert.equal(g.hangers.length,6);
    assert.ok(g.hangers.every(h=>h.anchor?.every(Number.isFinite)));
    assert.equal(new Set(g.hangers.map(h=>`${h.level}/${h.arm}`)).size,6);
    const support=g.surface.support(0,0);
    assert.ok(support.every(Number.isFinite));
    results.push({species,shape,detail:.55,ms:Math.round(performance.now()-start),triangles:g.mesh.byteLength/60,needles:g.needles.length/12,bytes:g.mesh.byteLength});
    if(shape===0)desktop=g.mesh.byteLength;
  }
  const full=botanicalGeometry({species,shape:0,foliage:0,frost:true},1);
  assert.ok(full.mesh.byteLength>desktop,'Reduced detail must generate less geometry');
  assert.ok(full.needles.every(Number.isFinite));
  console.log(`PASS species ${species}: all 12 shapes, valid gift anchors, reduced/full detail`);
}
} finally { rmSync(fixture,{force:true}); }
writeFileSync('artifacts/species-geometry-report.json',JSON.stringify({complete:true,models:TREE_SPECIES_COUNT,combinations:results.length,results},null,2));
console.log(`PASS ${results.length} shape/species combinations plus 24 full-detail trees`);
