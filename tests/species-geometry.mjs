import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

// Exercise the actual geometry functions without a GPU or a browser DOM.
const source = readFileSync(new URL('../src/tree_scene.js', import.meta.url), 'utf8');
const { botanicalGeometry, TREE_SPECIES_COUNT, installSkeleton, species: models } = await import(`data:text/javascript;base64,${Buffer.from(source+'\nexport { botanicalGeometry, species };').toString('base64')}`);
assert.equal(TREE_SPECIES_COUNT, 24);
const rust = readFileSync(new URL('../src/tree_design.rs', import.meta.url), 'utf8');
assert.equal((rust.split('pub const SPECIES: &[Choice] = &[')[1].split('];')[0].match(/^    \(/gm)||[]).length, TREE_SPECIES_COUNT);
const results = [];
mkdirSync('artifacts',{recursive:true});
const fixture = `artifacts/crowns-${process.pid}${process.platform==='win32'?'.exe':''}`;
const trees = new Map();
try {
  execFileSync('rustc',['--edition=2021','tests/fixtures/crowns.rs','-o',fixture]);
  for (const s of models) {
    const params = [s.tiers,s.arms,s.spread,s.rise,s.droop];
    const shapes = JSON.parse(execFileSync(fixture,params.map(String),{encoding:'utf8'}));
    assert.equal(shapes.length,12);
    trees.set(params.join(),shapes.map(data=>Float64Array.from(data)));
  }
} finally { rmSync(fixture,{force:true}); }
installSkeleton((shape,params)=>trees.get(params.join())[shape]);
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
writeFileSync('artifacts/species-geometry-report.json',JSON.stringify({complete:true,models:TREE_SPECIES_COUNT,combinations:results.length,results},null,2));
console.log(`PASS ${results.length} shape/species combinations plus 24 full-detail trees`);
