// Dependency-free solid tree geometry, shared by the atelier and the room.
// Wood, layered foliage, vessels and decorations have opaque, depth-tested surfaces.
// Point sprites are reserved for LED light and the optional falling snow.
const TAU = Math.PI * 2;
const CROWN_TOP = 1.43, CROWN_HEIGHT = 2.38;
const SPIRAL_TURNS = 5.2;
const palettes = [
  ['#17412b', '#467c49', '#adc77a'], ['#123b35', '#377164', '#9fbca4'],
  ['#284f64', '#69aeb5', '#c0badb'], ['#67354d', '#b77694', '#edbacb'],
  ['#70542b', '#b99558', '#eed69e'], ['#607e80', '#acc7c6', '#e5eddf'],
];
const species = [
  { tiers: 18, arms: 7, pairs: 4, spread: 1, rise: .065, droop: .02, length: .074, width: .0049, rows: 2, curl: .003, blunt: .16, colors: ['#092f29', '#347554', '#b5cd7b'] },
  { tiers: 18, arms: 7, pairs: 4, spread: .9, rise: .16, droop: 0, length: .058, width: .0042, rows: 2, curl: .007, blunt: .12, colors: ['#1c4437', '#568a6a', '#b4c9a4'] },
  { tiers: 15, arms: 7, pairs: 4, spread: 1.04, rise: .015, droop: .12, length: .063, width: .0035, rows: 3, curl: -.004, blunt: 0, colors: ['#19432a', '#488449', '#9fba69'] },
  { tiers: 17, arms: 8, pairs: 4, spread: .96, rise: .055, droop: .015, length: .068, width: .0037, rows: 3, curl: .002, blunt: 0, colors: ['#2d525a', '#729da2', '#bdd1c8'] },
  { tiers: 14, arms: 7, pairs: 4, spread: 1.01, rise: .10, droop: .035, length: .135, width: .0027, rows: 2, curl: -.014, blunt: 0, colors: ['#294b35', '#6c965e', '#bcc58a'] },
  { tiers: 14, arms: 6, pairs: 3, spread: 1.02, rise: .12, droop: .07, length: .175, width: .0025, rows: 5, curl: -.037, blunt: 0, colors: ['#244c43', '#669a81', '#afc7ad'] },
];
// Stable indices 0–5 preserve saved trees. New profiles share the mesh pipeline
// with explicit needle families; these are stylized interpretations of the species.
species.forEach((s,i)=>Object.assign(s,{kind:i<2?'flat':i<4?'radial':'bundle',core:[.56,.62,.56,.56,.75,.94][i]}));
const profile=(base,options)=>({...species[base],...options});
species.push(
  profile(1,{tiers:16,arms:7,spread:.95,rise:.22,length:.078,core:.60,colors:['#183d35','#69988a','#bcd6ca']}),
  profile(0,{tiers:19,arms:6,spread:.82,rise:.11,length:.055,colors:['#102f25','#3d7655','#9fbb8a']}),
  profile(0,{tiers:16,arms:8,spread:1.08,rise:.035,length:.092,width:.0045,colors:['#153b24','#518d48','#bad38b']}),
  profile(0,{tiers:18,arms:7,spread:.96,length:.065,rise:.09,colors:['#204338','#709b80','#d0dfcc']}),
  profile(1,{tiers:20,arms:6,spread:.78,length:.048,rise:.19,colors:['#183e34','#608f77','#b7cfba']}),
  profile(3,{tiers:17,arms:7,spread:.90,length:.042,width:.0041,rows:4,rise:.08,colors:['#234b43','#669d92','#adcac0']}),
  profile(2,{tiers:20,arms:6,spread:.74,droop:.17,length:.050,colors:['#173c37','#608e91','#bed2cb']}),
  profile(3,{tiers:18,arms:7,spread:.88,length:.046,rows:3,colors:['#345047','#85a591','#c5d7c7']}),
  profile(3,{tiers:16,arms:6,spread:.92,droop:.065,length:.057,width:.0031,colors:['#34595a','#86afb2','#d4e5df']}),
  profile(2,{tiers:16,arms:8,spread:1.09,rise:.09,droop:.08,length:.076,colors:['#16483b','#569583','#b6d5ae']}),
  profile(2,{tiers:20,arms:6,spread:.86,length:.034,width:.0031,droop:.055,colors:['#0f3027','#356b48','#8eae78']}),
  profile(4,{tiers:13,arms:6,spread:1.08,length:.158,curl:-.022,rise:.14,colors:['#354f2c','#87a566','#d2cf95']}),
  profile(4,{tiers:14,arms:7,spread:1.02,length:.19,width:.0033,curl:-.009,rise:.08,colors:['#193626','#527348','#a4af76']}),
  profile(5,{tiers:16,arms:6,spread:.87,length:.103,curl:-.012,rows:5,droop:.025,colors:['#2e4d38','#769578','#b8c6a2']}),
  profile(4,{tiers:19,arms:5,spread:.71,length:.109,curl:-.017,rise:.18,colors:['#264529','#769452','#becb83']}),
  profile(0,{tiers:16,arms:7,spread:1.04,length:.070,width:.0031,droop:.07,curl:-.012,colors:['#274333','#69916d','#b1c58f']}),
  profile(0,{tiers:17,arms:6,spread:.94,length:.041,width:.0029,droop:.20,rise:.01,colors:['#183d30','#578668','#a3bd8e']}),
  profile(5,{tiers:13,arms:7,spread:1.12,length:.115,rows:5,droop:.23,rise:.015,curl:-.046,colors:['#304c45','#7f9e90','#c5d5c1']})
);
export const TREE_SPECIES_COUNT = species.length;
const lightColors = [
  ['#ff9d36', '#ffca68', '#ffe2a3'], ['#84baff', '#c2eeff', '#f0fcff'],
  ['#ff676b', '#7ce6a1', '#ffde88'], ['#69f2b1', '#73d8ff', '#c495ff'],
  ['#ff8cc6', '#9d9bff', '#7ee5de', '#ffda80'], ['#f195a4', '#ffd0ba', '#f4e2bb'],
];
const ornamentColors = [
  ['#c32636', '#efb64e', '#8c1531'], ['#f0dfcb', '#d2c1a4', '#faf1de'],
  ['#dd5e6b', '#f7e5da', '#fca6b2'], ['#a8d9e5', '#d7e9ff', '#b2aff0'],
  ['#f2d184', '#dfac5f', '#fff1b9'], ['#a36345', '#d6ad77', '#c05e55'],
];
const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255);
const mix = (a, b, t) => a.map((n, i) => n + (b[i] - n) * t);
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = x => x * x * (3 - 2 * x);
const random = i => { const n = Math.sin(i * 127.1 + 311.7) * 43758.5453123; return n - Math.floor(n); };
const unpack = raw => {
  const f = raw.split('~');
  return { shape: +f[1], foliage: +f[2], density: +f[3], lights: +f[4], motion: +f[5],
    brightness: +f[6], ornaments: +f[7], count: +f[8], garland: +f[9], topper: +f[10],
    base: +f[11], snow: f[12] === '1', name: decodeURIComponent(f[13]), species: +(f[14] || 0),
    theme: +f[16]||0, accents: +f[17]||0, frost: f[18]==='1', skirt: +f[19]||0 };
};

function radius(t, shape, type = 0) {
  const wave = (t * (shape === 2 ? 6 : 8)) % 1;
  const tiers = .76 + .24 * Math.sin(wave * Math.PI * .5);
  const spread = species[type].spread;
  if (shape === 1) return (.035 + .75 * t ** .87) * (.86 + .14 * tiers) * spread;
  if (shape === 2) return (.045 + 1.08 * t ** .8) * tiers * spread;
  if (shape === 3) return (.04 + 1.02 * t ** .84) * spread;
  return (.04 + 1.04 * t ** .86) * (.85 + .15 * tiers) * spread;
}

const plus = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const minus = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const times = (a, n) => [a[0] * n, a[1] * n, a[2] * n];
const cross = (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
const unit = a => times(a, 1 / (Math.hypot(...a) || 1));

// Six story gifts are room furniture, not a configurable decoration. Each form has
// its own permanent branch slots; changing needle color/density never moves them.
const giftSlots = [
  [[.23,-1.02],[.28,.98],[.53,-1.16],[.58,1.08],[.84,-1.08],[.90,1.04]],
  [[.21,-.95],[.28,.94],[.51,-1.03],[.59,1.10],[.83,-1.12],[.92,1.02]],
  [[.24,-1.10],[.30,.98],[.55,-1.15],[.61,1.03],[.85,-1.08],[.93,1.06]],
  [[.22,-1.04],[.30,1.02],[.52,-1.12],[.61,1.08],[.84,-1.05],[.93,1.10]],
];
const compactGiftLocators = [
  [[-1,0],[1,0],[-1,1],[1,1],[-1,2],[1,2]],
  [[1,0],[-1,0],[1,1],[-1,1],[1,2],[-1,2]],
  [[-1,1],[1,0],[1,1],[-1,0],[-1,2],[1,2]],
  [[1,1],[-1,0],[-1,1],[1,0],[1,2],[-1,2]],
];

function meshBuilder(recordFaces = false) {
  // 20-byte vertices: float position, byte normal/color, density rank and stage/shade.
  // Canvas2D records only the large surfaces, not every triangle of every needle.
  let storage = new ArrayBuffer((recordFaces?512:8192)*1024), floats = new Float32Array(storage), bytes = new Uint8Array(storage), signed = new Int8Array(storage), used = 0;
  const faces = [];
  let pivotY = null;
  // Layer 3 has no density slider. Its spare byte stores the vertical distance
  // to the hanging point so that the string stays pinned as the weight swings.
  const arm = p => Math.round(clamp((pivotY-p[1])*750,0,150));
  function vertex(p, n, c, rank, shade, stage) {
    if (used+20>storage.byteLength) {
      const next=new ArrayBuffer(storage.byteLength*2);new Uint8Array(next).set(bytes);storage=next;
      floats=new Float32Array(storage);bytes=new Uint8Array(storage);signed=new Int8Array(storage);
    }
    const f=used/4;
    floats[f]=p[0];floats[f+1]=p[1];floats[f+2]=p[2];
    signed[used+12]=Math.round(n[0]*127);signed[used+13]=Math.round(n[1]*127);signed[used+14]=Math.round(n[2]*127);
    bytes[used+15]=Math.round(clamp(c[0])*255);bytes[used+16]=Math.round(clamp(c[1])*255);bytes[used+17]=Math.round(clamp(c[2])*255);
    bytes[used+18]=stage===3 && pivotY!==null ? arm(p) : rank;
    bytes[used+19]=stage*32+Math.round(clamp(shade)*31);used+=20;
  }
  function triangle(a, b, c, ca, cb, cc, rank = 0, shade = 1, normal = null, stage = rank ? 1 : 0, capture = recordFaces, center = null) {
    if(pivotY!==null && stage===3) rank=pivotY;
    normal ||= unit(cross(minus(b, a), minus(c, a)));
    if (center) {
      vertex(a, unit(minus(a,center)), ca, rank, shade, stage);
      vertex(b, unit(minus(b,center)), cb, rank, shade, stage);
      vertex(c, unit(minus(c,center)), cc, rank, shade, stage);
    } else {
      vertex(a, normal, ca, rank, shade, stage); vertex(b, normal, cb, rank, shade, stage); vertex(c, normal, cc, rank, shade, stage);
    }
    if (capture) faces.push(...a, ...b, ...c, ...ca.map((v,i)=>(v+cb[i]+cc[i])/3), ...normal, rank, shade, stage);
  }
  function tube(a, b, ra, rb, color, sides = 8, stage = 0) {
    const dir = unit(minus(b, a)), side = unit(cross(dir, Math.abs(dir[1]) > .95 ? [1,0,0] : [0,1,0]));
    const up = unit(cross(side, dir));
    for (let i = 0; i < sides; i++) {
      const r0 = plus(times(side, Math.cos(i / sides * TAU)), times(up, Math.sin(i / sides * TAU)));
      const r1 = plus(times(side, Math.cos((i+1) / sides * TAU)), times(up, Math.sin((i+1) / sides * TAU)));
      const p = plus(a, times(r0, ra)), q = plus(a, times(r1, ra)), r = plus(b, times(r0, rb)), t = plus(b, times(r1, rb));
      const tint = times(color, .92 + .12 * random(i + a[1]*100));
      triangle(p, q, r, tint, tint, tint, 0, 1, unit(plus(r0,r1)), stage);
      triangle(q, t, r, tint, tint, tint, 0, 1, unit(plus(r0,r1)), stage);
    }
  }
  function sphere(center, radii, color, stage, sides = 12, rings = 8) {
    const point = (a,b) => plus(center,[Math.sin(b)*Math.sin(a)*radii[0],Math.cos(b)*radii[1],Math.sin(b)*Math.cos(a)*radii[2]]);
    for (let j=0;j<rings;j++) for (let i=0;i<sides;i++) {
      const a=i/sides*TAU,b=(i+1)/sides*TAU,c=j/rings*Math.PI,e=(j+1)/rings*Math.PI;
      const p=point(a,c),q=point(b,c),r=point(a,e),t=point(b,e),normal=unit(minus(mix(p,t,.5),center));
      // Interpolate the normals of round baubles and soft snow caps, preserving cut crystal facets.
      const round = (stage===3 || stage===5) && rings>2 ? center : null;
      if (j) triangle(p,r,q,color,color,color,0,1,normal,stage,recordFaces,round);
      if (j<rings-1) triangle(q,r,t,color,color,color,0,1,normal,stage,recordFaces,round);
    }
  }
  return { triangle, tube, sphere, faces, hang:y=>{pivotY=y;}, finish: () => bytes.slice(0,used) };
}

function botanicalGeometry(d, detail = 1) {
  const mesh=meshBuilder(),{triangle}=mesh,needles=[],wood=[];
  const s = species[d.species], colors = (d.foliage === 0 ? s.colors : palettes[d.foliage]).map(rgb);
  const bark = rgb(d.species === 4 ? '#a67443' : '#83532f');
  const twigColor = mix(bark,colors[0],.65);
  let branchCount = 0;
  const hangers = giftSlots[d.shape].map(() => ({ score: Infinity }));
  function tube(a,b,ra,rb,color,sides=5) {
    wood.push(...a,...b,...color,(ra+rb)/2,0);
    mesh.tube(a,b,ra,rb,color,sides);
  }
  function needle(root, direction, normal, length, width, seed, age, rank, exposure) {
    const dir = unit(direction), n = unit(normal), edge = times(unit(cross(n, dir)), width);
    const tip = plus(plus(root, times(dir, length)), times(n, s.curl));
    const center = plus(mix(root, tip, .44+s.blunt*.5), times(n, width * .6 + Math.abs(s.curl) * .24));
    const left = minus(center, edge), right = plus(center, edge);
    const tone = .14 + random(seed + 733) * .4 + age * .38;
    const color = mix(colors[0], colors[1], tone);
    const base = mix(colors[0], color, .27), rim = mix(color, colors[2], .2 + age*.18 + random(seed+19)*.22);
    const ridge = mix(color, colors[2], .10 + age*.14), shade = clamp(exposure * (.82 + age*.24));
    // Reserve the most geometry for the outer shoots, where individual needles show.
    triangle(root, left, right, base, color, ridge, rank, shade, n);
    triangle(left, tip, right, color, rim, ridge, rank, shade, n);
    // The fallback uses the same roots and tips, with a tapered, opaque needle stroke.
    needles.push(...root, ...tip, ...mix(color, rim, .4), width, shade, rank);
  }
  function spray(path, length, seed, primary = false, bud = false) {
    const steps = Math.max(3, Math.round((primary ? 6 + length*9 : bud ? 6 : 8 + length*15) * detail));
    const tip = path(1), depth = Math.hypot(tip[0],tip[2]) / radius(clamp((CROWN_TOP-tip[1])/CROWN_HEIGHT),d.shape,d.species);
    const exposure = .52 + .37*smooth(clamp((depth-.3)/.63)) + random(seed+51)*.19;
    for (let j = 0; j < steps; j++) {
      const f = (primary ? .48 : .06) + (j+.22+random(seed+j)*.52) / steps * (primary ? .52 : .94);
      const root = path(f), dir = unit(minus(path(Math.min(1, f+.025)), path(Math.max(0, f-.025))));
      const side = unit(cross(dir, Math.abs(dir[1]) > .95 ? [1,0,0] : [0,1,0])), up = unit(cross(side, dir));
      for (let k = 0; k < s.rows; k++) {
        const id = seed + j*37 + k*311;
        let direction, normal;
        if (s.kind === 'flat') {
          const sign = k ? 1 : -1;
          const pitch = (d.species === 1 ? .58 : .20) + (random(id+31)-.5)*.56;
          direction = plus(times(dir, .2 + random(id)*.32 + f*f*.86), plus(times(side, sign), times(up, pitch)));
          normal = plus(up, times(side, sign * (.3 + random(id+50)*.55)));
        } else {
          const angle = k / s.rows * TAU + (s.kind === 'bundle' ? random(seed+j)*TAU : j * 2.399963);
          const outward = plus(times(side, Math.cos(angle)), times(up, Math.sin(angle)));
          direction = plus(times(dir, s.kind === 'bundle' ? 1.0 : .28), times(outward, s.kind === 'bundle' ? .72 : .95));
          normal = plus(times(up, .25), outward);
          // Each pine fascicle has a common root, two or five individually curved needles.
        }
        const crown=clamp((1.52-root[1])/.25,.35,1);
        const l = s.length * (.74 + random(id+23)*.51) * (bud ? .76 : 1) * crown;
        const rank=1+Math.floor(random(seed+j*37+877)*254);
        needle(root, direction, normal, l, s.width * (.98 + random(id+11)*.4), id, f, rank, exposure);
      }
    }
  }
  // Recess the continuous shadow well behind the tips and avoid horizontal rims.
  const coreScale = d.shape === 3 ? .44 : s.core;
  const shadow = times(colors[0],.66), moss = mix(colors[0],colors[1],.22);
  let previousRing;
  for (let row=0;row<=36;row++) {
    const ring=Array.from({length:48},(_,i)=>{
      const a=i*TAU/48, seed=row*97+i;
      const t=.012+row*.027+(random(seed)-.5)*.022;
      const r=radius(t,d.shape,d.species)*coreScale*(.93+random(seed+23)*.15);
      return [Math.sin(a)*r,CROWN_TOP-CROWN_HEIGHT*t,Math.cos(a)*r];
    });
    if (previousRing) for(let i=0;i<ring.length;i++) {
      const j=(i+1)%ring.length;
      triangle(previousRing[i],ring[i],ring[j],shadow,moss,shadow,0,.86,null,1,true);
      triangle(previousRing[i],ring[j],previousRing[j],shadow,shadow,moss,0,.86,null,1,true);
    }
    previousRing=ring;
  }
  // Each bough carries overlapping fans. Tilt the growing plane down so the
  // branching pattern reads from the front as well as the side of the tree.
  function fan(root, dir, side, t, span, seed, outer) {
    const lean = (random(seed+64)-.5)*.48;
    // The lowest whorl spreads out above the pot and curls up at the ends.
    const skirt = smooth(clamp((t-.77)/.18));
    const fall = .45 + .33*t + s.droop*1.7 - s.rise + .29*random(seed+38) - .83*skirt;
    const axis = unit(plus(plus(dir,times(side,lean)),[0,-fall,0]));
    const normal = unit(cross(axis,side)), across = cross(normal,axis);
    const shade = (outer ? .83 : .54) + .17*random(seed+18);
    const stem = mix(colors[0],colors[1],.38), fresh = mix(colors[1],colors[2],.35);
    const tipLength = clamp(s.length*1.15,.065,.115)*clamp(span/.22,.55,1.15);
    for (let k=0;k<(outer?7:5);k++) {
      const pair = Math.ceil(k/2), sign = k%2 ? 1 : -1, id = seed+197*k;
      const start = k ? .09+.18*(pair-1)+.07*random(id+21) : 0;
      const spread = k ? sign*(1.11-.19*pair+.11*random(id+4)) : 0;
      const along = plus(times(axis,Math.cos(spread)),times(across,Math.sin(spread)));
      const lateral = cross(normal,along);
      const origin = plus(root,times(axis,start*span));
      const reach = span*(k ? .52-.073*pair+.12*random(id+16) : 1);
      const arch = .18+.18*random(id+9);
      const path = f => plus(origin,plus(times(along,f*reach),times(normal,reach*f*(arch*(1-f)+.15*skirt*f))));
      const end = path(1), edge = times(lateral,.013);
      const middle=path(.5);
      for (const sign of [-1,1]) {
        const flank=plus(middle,times(edge,sign));
        triangle(origin,flank,middle,colors[0],stem,stem,0,shade,normal,1,true);
        triangle(middle,flank,end,stem,stem,fresh,0,shade,normal,1,true);
      }
      const steps = Math.max(4, Math.round((k ? 8 : 15) * detail));
      for (let j=0;j<steps;j++) {
        const f = (j+.45)/steps, base = path(f);
        const length = tipLength*(k ? .86 : 1)*(.94-.34*f*f);
        const ridge = mix(stem,fresh,.19+.69*f);
        for (const direction of [-1,1]) {
          const n = id+31*j+direction, sweep = .35+.66*f+.18*random(n+12);
          const blade = unit(plus(plus(times(along,sweep),times(lateral,direction)),times(normal,.06+.34*random(n+3))));
          const tip = plus(base,times(blade,length*(.82+.34*random(n+5))));
          const width = (.005+s.width*.55)*clamp(span/.23,.63,1);
          const edge = times(unit(cross(normal,blade)),width);
          const rank = 1+Math.floor(254*random(n+36));
          const frosted=d.frost && outer && normal[1]>.42 && random(id+125)>.33 && f>.23;
          const tint = frosted ? [.97,1,1] : mix(colors[1],colors[2],.22+.36*f+.24*random(n+1));
          const middleColor=frosted ? mix(ridge,[.69,.84,.90],.82) : ridge;
          triangle(minus(base,edge),plus(base,edge),tip,stem,middleColor,tint,rank,shade,normal);
          needles.push(...base,...tip,...mix(middleColor,tint,.35),width,shade,rank);
        }
      }
    }
  }
  // A substantial tapered trunk remains brown and readable, even without any LEDs.
  for (let i = 0; i < 18; i++) {
    const f = i/18, g = (i+1)/18;
    tube([0,-1.45+f*2.93,0],[0,-1.45+g*2.93,0],.061*(1-f)+.004,.061*(1-g)+.004,bark,12);
  }
  const tiers = d.shape === 3 ? 36 : d.shape === 2 ? Math.max(9, s.tiers-3) : s.tiers;
  for (let level = 0; level < tiers; level++) {
    const t = .035 + level/(tiers-1)*.93;
    const arms = d.shape === 3 ? 2 : s.arms + (level%3 === 0 ? 1 : 0);
    for (let arm = 0; arm < arms; arm++) {
      const seed = level*1709 + arm*101 + 47;
      const angle = d.shape === 3 ? t*TAU*SPIRAL_TURNS + arm*.33 : arm/arms*TAU + level*2.399963 + (random(seed)-.5)*.18;
      const r = radius(t, d.shape, d.species) * (.84 + random(seed+3)*.15);
      const y = CROWN_TOP - t*CROWN_HEIGHT + (random(seed+71)-.5)*.075;
      const rise=s.rise + (random(seed+307)-.5)*.09;
      const dir = [Math.sin(angle),0,Math.cos(angle)], side = [Math.cos(angle),0,-Math.sin(angle)];
      const bend = (random(seed+201)-.5)*r*.22, weight = t*(s.droop + .06 + random(seed+53)*.08);
      const path = f => {
        const bow = Math.sin(f*Math.PI*.8);
        const h = y - weight*bow + rise*f*f*(.4+t*.6);
        return plus(plus(times(dir,r*f),times(side,bend*bow)),[0,h,0]);
      };
      giftSlots[d.shape].forEach(([height, heading], index) => {
        const score = Math.abs(t-height)*16 + (1-Math.cos(angle-heading))*.65;
        if (score < hangers[index].score) hangers[index] = { score, anchor:path(.96), angle, level, arm };
      });
      const segments = 5;
      for (let j = 0; j < segments; j++) tube(path(j/segments),path((j+1)/segments),(.012*t+.002)*(1-j/segments)+.001,(.012*t+.002)*(1-(j+1)/segments)+.001,bark);
      branchCount++;
      spray(path, r, seed, true);
      const span = Math.min(.35,r*.41)*(1-.28*smooth(clamp((t-.77)/.18)));
      fan(path(.78),dir,side,t,span,seed+10003,true);
      if (t>.22 && (detail >= .9 || level % 2 === 0)) {
        for (const sign of [-1,1]) {
          const heading=unit(plus(dir,times(side,sign*.81)));
          fan(path(.61),heading,cross([0,1,0],heading),t,span*1.11,seed+20003+sign*371,false);
        }
      }
      const pairs = Math.max(2, Math.round((s.pairs + Math.floor(t*2)) * detail));
      for (let j = 0; j < pairs; j++) {
        for (const sign of [-1,1]) {
          const twigSeed = seed + j*71 + (sign+1)*177;
          const f = .22 + j/(pairs-1)*.69 + (random(twigSeed+7)-.5)*.075, root = path(f);
          const reach = (r * (.52 * (1-f)**.62) + .021) * (.85 + random(twigSeed)*.3);
          const lift=(s.rise*.44+.018+(random(twigSeed+45)-.4)*.12)*clamp(reach*9,.32,1);
          const twig = q => {
            const forward = reach*q*(.52+.25*q), lateral = sign*reach*q*(1-.28*q);
            const h = lift*q*q - (s.droop*.65+.027)*t*q*(2-q);
            return plus(root,plus(plus(times(dir,forward),times(side,lateral)),[0,h,0]));
          };
          for (let k = 0; k < 3; k++) tube(twig(k/3),twig((k+1)/3),.0035*(1-k/3)+.0007,.0035*(1-(k+1)/3)+.0007,twigColor,4);
          branchCount++;
          spray(twig, reach, twigSeed);
          // Short, upward forks break the comb-like outline of the longer sprays.
          if (reach > .105 && f > .3 && f < .7 && s.kind !== 'bundle' && detail >= .9) {
            const origin=twig(.56), size=reach*.52, height=.035+random(twigSeed+63)*.054;
            const fork=q=>plus(origin,plus(times(dir,size*q),[0,height*q*q,0]));
            tube(origin,fork(.5),.002,.0015,twigColor,3);
            tube(fork(.5),fork(1),.0015,.0006,twigColor,3);
            spray(fork,size,twigSeed+41011,false,true);
            branchCount++;
          }
        }
      }
    }
  }
  const leader = f => [Math.sin(f*4)*.008,1.10+f*.28,0];
  spray(leader,.28,90071); spray(f=>[.018,1.12+f*.20,.006],.20,91091);
  const blades = new Float32Array(needles);
  return { mesh:mesh.finish(), faces:new Float32Array(mesh.faces), needles:blades, wood:new Float32Array(wood), branches:branchCount, hangers, surface:canopySurface(blades) };
}

// Map the actual canopy by height and azimuth once per tree. Use only needles
// present at minimum density so adjusting the slider never dislodges a strand.
function canopySurface(needles) {
  const cols=48, rows=54, step=CROWN_HEIGHT/rows;
  const index=(i,j)=>clamp(j,0,rows)*cols+((i%cols)+cols)%cols;
  const tips=new Float32Array(cols*(rows+1));
  const clusters=Array.from({length:tips.length},()=>[]);
  for (let k=0;k<needles.length;k+=12) {
    if (needles[k+11]>153) continue;
    const x=needles[k+3], y=needles[k+4], z=needles[k+5];
    const cell=index(Math.round(Math.atan2(x,z)*cols/TAU),Math.round((CROWN_TOP-y)/step));
    clusters[cell].push(k+3);
    tips[cell]=Math.max(tips[cell],Math.hypot(x,z));
  }
  // Span narrow gaps between shoots, then soften corners so the ribbon drapes.
  const wrap=new Float32Array(tips.length);
  for (let j=0;j<=rows;j++) for (let i=0;i<cols;i++) {
    let reach=0;
    for (let v=-3;v<=3;v++) for (let u=-2;u<=2;u++) {
      const r=tips[index(i+u,j+v)];
      reach=Math.max(reach,r-.83*Math.hypot(v*step,u*r*TAU/cols));
    }
    wrap[index(i,j)]=reach;
  }
  function radiusAt(angle,y) {
    const x=angle*cols/TAU, h=clamp((CROWN_TOP-y)/step,0,rows);
    const i=Math.floor(x), j=Math.floor(h), f=x-i, g=h-j;
    const row=k=>wrap[index(i,k)]*(1-f)+wrap[index(i+1,k)]*f;
    return row(j)*(1-g)+row(j+1)*g;
  }
  // A radial envelope alone can bridge empty space below a branch. Pull the
  // strand toward nearby tips in all three dimensions, keeping some slack.
  function support(angle,y) {
    const r=(radiusAt(angle-.10,y)+2*radiusAt(angle,y)+radiusAt(angle+.10,y))*.25;
    const x=Math.sin(angle)*r, z=Math.cos(angle)*r;
    const i=Math.round(angle*cols/TAU), j=Math.round((CROWN_TOP-y)/step);
    let best=Infinity, nearest=-1;
    for(let v=-3;v<=3;v++) for(let u=-2;u<=2;u++) {
      for(const k of clusters[index(i+u,j+v)]) {
        const dist=(needles[k]-x)**2+(needles[k+1]-y)**2+(needles[k+2]-z)**2;
        if(dist<best) { best=dist; nearest=k; }
      }
    }
    if (nearest<0) return [x,y,z];
    // Limit tangential drift so adjacent anchors cannot swap along the ribbon.
    const tip=needles.subarray(nearest,nearest+3);
    const delta=Math.atan2(tip[0]*z-tip[2]*x,tip[0]*x+tip[2]*z);
    const a=angle+clamp(delta*.65,-.03,.03);
    const reach=r*.35+Math.hypot(tip[0],tip[2])*.65;
    return [Math.sin(a)*reach,y*.35+tip[1]*.65,Math.cos(a)*reach];
  }
  return {radiusAt,support};
}

// The spiral tree has only two arms per tier. Follow their pitch and sag.
function strand(d,surface,t,lights) {
  const spiral=d.shape===3;
  const turns=spiral ? SPIRAL_TURNS : lights ? 5.65 : 3.4;
  const a=t*TAU*turns+(spiral ? (lights ? .09 : .31) : lights ? .7 : -.9);
  const sag=spiral ? (.09+species[d.species].droop)*t-.45*species[d.species].rise+(lights ? 0 : .045)
    : lights ? .034*Math.cos(3*a+.5)+.016*Math.sin(7*a) : .03+(.035+.055*t)*Math.cos(2*a-.7);
  const y=CROWN_TOP-t*CROWN_HEIGHT-sag;
  return surface.support(a,y);
}

const LED_COUNT = 156;
function socketOffset(x,z) {
  const scale=.006/Math.max(.1,Math.hypot(x,z));
  return [x*scale,0,z*scale];
}
function lightStrand(d,surface) {
  if (d.lights===6) return [];
  return Array.from({length:LED_COUNT-1},(_,i)=>strand(d,surface,.045+.88*(i/(LED_COUNT-2))**.76,true));
}

// Bake a small light volume once when the cable moves. Adjacent depth slices
// sit side-by-side in a WebGL 1 texture. Every bulb contributes a tight core
// and a soft halo so nearby surfaces pick up a warm/cool pool of light.
function lightVolume(d,wire) {
  const pixels=new Uint8Array(32*32*32*4);
  if (!wire.length) return pixels;
  const colors=lightColors[d.lights].map(rgb);
  wire.forEach(([x,y,z],i)=>{
    const cx=16+12*x, cy=16+10*y, cz=16+12*z, color=colors[i%colors.length];
    const x1=Math.min(31,Math.floor(cx)+3), y1=Math.min(31,Math.floor(cy)+3), z1=Math.min(31,Math.floor(cz)+3);
    for(let k=Math.max(0,Math.floor(cz)-3);k<=z1;k++)
      for(let j=Math.max(0,Math.floor(cy)-3);j<=y1;j++)
        for(let h=Math.max(0,Math.floor(cx)-3);h<=x1;h++) {
          const d2=(h-cx)**2+(j-cy)**2+(k-cz)**2;
          const core=Math.max(0,1-d2/5), halo=Math.max(0,1-d2/18);
          const power=150*core*core+15*halo*halo;
          if(power<=0) continue;
          const p=4*(h+k*32+j*1024);
          for(let c=0;c<3;c++) pixels[p+c]=Math.min(255,pixels[p+c]+power*color[c]);
        }
  });
  return pixels;
}

function addAccents(mesh,d,surface) {
  const kinds=Array.from({length:10},(_,i)=>i).filter(i=>d.accents & (1<<i));
  if(!kinds.length) return;
  const gold=rgb('#ffca62'), cream=rgb('#fff3d6'), red=rgb('#d12b45'), brown=rgb('#ab582b'), ink=rgb('#452327');
  const count=Math.max(kinds.length*(kinds.includes(3)?3:2),12);
  for(let i=0;i<count;i++) {
    const kind=kinds[i%kinds.length], t=.19+.69*(i+.5)/count;
    const angle=d.shape===3 ? t*TAU*SPIRAL_TURNS+.12 : i*2.399963+1.46;
    const root=surface.support(angle,CROWN_TOP-CROWN_HEIGHT*t);
    mesh.hang(root[1]);
    const size=(d.shape===1?.052:.063)*(.75+t*.5);
    const side=Math.cos(angle), front=Math.sin(angle);
    const pos=([x,y,z=0])=>plus(root,times([x*side+z*front,y-1.52,z*side-x*front],size));
    const ball=(p,r,c,segments=8)=>mesh.sphere(pos(p),times(Array.isArray(r)?r:[r,r,r],size),c,3,segments,5);
    const line=(a,b,r,c,end=r)=>mesh.tube(pos(a),pos(b),r*size,end*size,c,7,3);
    const tri=(a,b,c,color)=>mesh.triangle(pos(a),pos(b),pos(c),color,color,color,0,1,null,3);
    const rect=(x,y,w,h,c,z=.65)=>{
      tri([x,y,z],[x+w,y,z],[x,y+h,z],c);tri([x+w,y,z],[x+w,y+h,z],[x,y+h,z],c);
    };
    line([0,1.52],[0,.36,.43],.038,gold);
    const signs=[-1,1];
    switch(kind) {
      case 0: {
        const velvet=d.theme===1?rgb('#ff98b1'):d.theme===2?cream:red;
        for(const s of signs) {
          line([0,.06,.5],[s*.76,.21,.5],.12,velvet,.43);
          line([0,.06,.64],[s*.68,.31,.78],.038,mix(velvet,cream,.35));
          for(const tail of [.2,.67]) tri([0,.1,.48],[s*tail,-.94,.56],[s*.41,-.7,.58],velvet);
        }
        ball([0,.06,.77],.24,velvet);break;
      }
      case 1:
        ball([0,.22,.5],.47,gold);line([0,.22,.5],[0,-.44,.5],.46,gold,.63);
        line([0,-.44,.5],[0,-.53,.5],.7,cream);ball([0,-.59,.5],.2,brown);break;
      case 2:
        for(let j=0;j<6;j++) {
          const point=(r,off=0)=>[Math.cos(j*TAU/6+off)*r,Math.sin(j*TAU/6+off)*r,.5];
          line(point(0),point(.9),.055,cream);
          for(const s of signs) line(point(.44),point(.72,s*.34),.047,rgb('#8ce5ff'));
        }
        ball([0,0,.52],.2,cream,5);break;
      case 3: {
        const variant=Math.floor(i/kinds.length)%3;
        if(variant===0) {
          ball([0,.5,.52],.36,brown);ball([0,-.16,.5],.43,brown);
          for(const s of signs){
            line([0,0,.5],[s*.73,.12,.5],.16,brown);line([0,-.31,.5],[s*.42,-.84,.5],.19,brown);
            ball([s*.13,.54,.87],.05,cream);
          }
          for(const y of [0,-.25]) ball([0,y,.95],.08,red);
        } else if(variant===1) {
          rect(-.58,-.65,1.16,1,brown);tri([-.76,.33,.65],[0,.9,.65],[.76,.33,.65],brown);
          for(const s of signs) line([0,.9,.7],[s*.77,.3,.7],.08,cream);
          rect(-.21,-.65,.42,.66,cream,.7);
        } else {
          for(const s of signs)ball([s*.32,.26,.57],.43,brown);
          tri([-.73,.21,.65],[0,-.77,.65],[.73,.21,.65],brown);
          for(const s of signs)line([s*.56,.04,.93],[0,-.59,.85],.045,cream);
        }break;
      }
      case 4:
        ball([0,-.42,.48],.5,brown);ball([0,.26,.52],.55,rgb('#e3a15e'));
        for(const s of signs){ball([s*.45,.61,.49],.24,brown);ball([s*.2,.34,1.05],.064,ink);ball([s*.42,-.63,.79],.21,brown);}
        ball([0,.1,1.04],.19,cream);ball([0,.13,1.2],.075,ink);
        line([0,.68,.54],[.44,1.11,.54],.46,red,.07);ball([.45,1.1,.6],.15,cream);break;
      case 5:
        line([0,-.7,.48],[0,.28,.48],.29,cream);line([0,.32,.5],[.06,1,.5],.18,gold,.012);
        ball([0,.46,.56],.17,gold);break;
      case 6:
        for(let j=0;j<5;j++) for(let k=0;k<5;k++) {
          const a=(k+j*.5)*TAU/5, r=.15+.18*Math.sin(j*.87);
          ball([r*Math.sin(a),.51-j*.29,.48+r*Math.cos(a)],[.24,.29,.23],j===0?cream:times(brown,1.25-.12*j),5);
        }break;
      case 7:
        for(const s of signs){line([0,.1,.42],[s*.84,.68,.4],.27,rgb('#439954'),.01);ball([s*.33,0,.51],.36,red);ball([s*.33-.09,.13,.83],.065,cream);}
        ball([0,-.42,.72],.34,red);break;
      case 8:
        for(const s of signs) for(let j=0;j<4;j++) {
          const end=[s*(1-j*.15),.88-j*.41,.51];
          line([0,-.25,.46],end,.24,cream,.035);line([0,-.19,.69],end,.031,gold);
        }break;
      case 9:
        rect(-.65,-.73,1.3,1.08,brown);rect(.36,.41,.19,.49,red);tri([-.88,.31,.68],[0,.94,.68],[.88,.31,.68],red);
        for(const s of signs) {line([0,.94,.74],[s*.88,.31,.74],.095,cream);rect(s*.27-.15,-.49,.3,.51,gold,.71);}
        rect(-.51,-.3,1.02,.055,ink,.74);break;
    }
  }
}

function solidGeometry(d,surface,wire,needles=null) {
  const mesh=meshBuilder(true),{triangle,tube,sphere}=mesh,gold=rgb('#c5a35e');
  const face=(a,b,c,color,stage)=>triangle(a,b,c,color,color,color,0,1,null,stage);
  function lathe(profile,color,stage=0,sides=40) {
    for(let j=0;j<profile.length-1;j++) for(let i=0;i<sides;i++) {
      const a=i/sides*TAU,b=(i+1)/sides*TAU,[y,r]=profile[j],[yy,rr]=profile[j+1];
      const p=[Math.sin(a)*r,y,Math.cos(a)*r],q=[Math.sin(b)*r,y,Math.cos(b)*r];
      const u=[Math.sin(a)*rr,yy,Math.cos(a)*rr],v=[Math.sin(b)*rr,yy,Math.cos(b)*rr];
      const tint=times(color,.92+.08*Math.cos(a));
      if(r) face(p,q,u,tint,stage);
      if(rr) face(q,v,u,tint,stage);
    }
  }
  function star(center,size,color,stage) {
    const ring=Array.from({length:10},(_,i)=>{
      const a=i/10*TAU+Math.PI/2,r=size*(i%2?.43:1);
      return plus(center,[Math.cos(a)*r,Math.sin(a)*r,.014]);
    });
    for(let i=0;i<10;i++) {
      const p=ring[i],q=ring[(i+1)%10],backP=plus(p,[0,0,-.028]),backQ=plus(q,[0,0,-.028]);
      const facet=i%2?mix(color,[1,1,.85],.37):times(color,.76);
      face(plus(center,[0,0,size*.39]),p,q,facet,stage);
      face(plus(center,[0,0,-size*.34]),backQ,backP,facet,stage);
      face(p,backP,q,times(color,.72),stage);face(q,backP,backQ,times(color,.72),stage);
    }
  }
  // Closed ceramic/metal/basket surfaces, a defined rim, and dark soil at the trunk.
  if(d.skirt) {
    const fabric=rgb(d.skirt===1?'#efe6d5':'#9b243b');
    const point=(a,r)=>[Math.sin(a)*r,-1.69+.045*Math.cos(14*a)*r,Math.cos(a)*r];
    for(let i=0;i<112;i++) {
      const a=i/112*TAU,b=(i+1)/112*TAU;
      const edge=t=>point(t,.62+.025*Math.cos(t*14));
      face([0,-1.66,0],edge(a),edge(b),times(fabric,.91+.09*Math.sin(a*14)),0);
      tube(edge(a),edge(b),.012,.012,d.skirt===1?rgb('#fff9f0'):gold,4,0);
      if(d.skirt===1) sphere(edge(a),[.036,.024+random(i)*.023,.036],fabric,0,5,3);
    }
  }
  if(d.base===3) {
    sphere([0,-1.62,0],[.40,.13,.34],rgb('#dce5df'),0,32,8);
    sphere([.16,-1.58,.08],[.17,.09,.16],rgb('#eaf1ea'),0,16,6);
  } else {
    const color=rgb(['#bc7555','#b89550','#a88a54'][d.base]);
    const profile=d.base===1
      ? [[-1.68,0],[-1.68,.27],[-1.63,.27],[-1.60,.19],[-1.39,.26],[-1.35,.29],[-1.31,.29],[-1.31,.25],[-1.36,.25],[-1.36,0]]
      : [[-1.68,0],[-1.68,.23],[-1.64,.24],[-1.39,.30],[-1.38,.33],[-1.31,.33],[-1.30,.30],[-1.34,.275],[-1.36,.275],[-1.36,0]];
    lathe(profile,color);
    lathe([[-1.345,0],[-1.345,.265]],rgb('#443023'));
    if(d.base===2) {
      for(let j=0;j<7;j++) {
        const y=-1.63+j*.041,r=.245+j*.0095;
        lathe([[y-.006,r],[y+.006,r+.002]],rgb(j%2?'#ccb27b':'#b89c65'));
      }
      for(let i=0;i<32;i++) {
        const a=i/32*TAU;
        tube([Math.sin(a)*.247,-1.64,Math.cos(a)*.247],[Math.sin(a)*.312,-1.37,Math.cos(a)*.312],.005,.005,rgb('#d5b985'),5);
      }
    }
  }
  // The electrical cable is a solid cord; only its bulbs are luminous particles.
  const cable=rgb('#36482a');
  for(let i=1;i<wire.length;i++) tube(wire[i-1],wire[i],.0025,.0025,cable,5,2);
  if(d.garland<3) {
    const color=rgb(['#dbb45b','#eadac0','#bfa9de'][d.garland]);
    const anchors=Array.from({length:221},(_,i)=>strand(d,surface,.12+i*.80/220,false));
    const path=anchors.map((p,i)=>i===0||i===220 ? p : mix(p,mix(anchors[i-1],anchors[i+1],.5),.5));
    const garland=f=>{
      const t=f*220, i=Math.min(219,Math.floor(t));
      return mix(path[i],path[i+1],t-i);
    };
    if(d.garland===1) {
      for(let i=0;i<110;i++) sphere(garland(i/109),[.012,.012,.012],color,3,8,5);
    } else if(d.garland===2) {
      for(let i=0;i<180;i++) tube(garland(i/180),garland((i+1)/180),.0025,.0025,color,5,3);
      for(let i=0;i<40;i++) star(garland(i/39),.019,color,3);
    } else {
      const ribbon=i=>{
        const p=path[i], a=Math.atan2(p[0],p[2]), twist=.87*Math.sin(i*.34), tilt=Math.sin(twist);
        const across=[Math.sin(a)*tilt,Math.cos(twist),Math.cos(a)*tilt];
        return [0,.005,.026,.031].map(w=>plus(p,times(across,w-.0155)));
      };
      const trim=rgb('#ffe198');
      for(let i=0;i<220;i++) {
        const p=ribbon(i),q=ribbon(i+1);
        for(let k=0;k<3;k++) {
          const silk=k===1?times(color,.72+.2*Math.sin(i*.45)):trim;
          face(p[k],q[k],p[k+1],silk,3);face(p[k+1],q[k],q[k+1],silk,3);
        }
      }
    }
  }
  addAccents(mesh,d,surface);
  if(d.ornaments<6) {
    const colors=ornamentColors[d.ornaments].map(rgb);
    for(let i=0;i<d.count;i++) {
      const t=.22+random(i*3+900)*.70,a=d.shape===3?t*TAU*SPIRAL_TURNS+(random(i+240)-.5)*.5:i*2.399963+.4;
      const root=surface.support(a,CROWN_TOP+.025-t*CROWN_HEIGHT);
      const x=root[0],y=root[1]-.055,z=root[2],color=colors[i%3];
      mesh.hang(root[1]);
      tube(root,[x,y-.012,z],.002,.002,gold,5,3);
      tube([x,y-.004,z],[x,y-.025,z],.012,.012,gold,8,3);
      if(d.ornaments===2&&i%2===0) {
        const candy=q=>{const hook=q>.65?(q-.65)/.35*Math.PI:0;return [x+(q>.65?.027-Math.cos(hook)*.027:0),y-.13+Math.min(q,.65)*.18+Math.sin(hook)*.027,z];};
        for(let j=0;j<32;j++) tube(candy(j/32),candy((j+1)/32),.011,.011,rgb(Math.floor(j/4)%2?'#fff1df':'#cc3c4e'),6,3);
      } else if(d.ornaments===4) star([x,y-.05,z],.053,color,3);
      else {
        const size=(.036+random(i+204)*.023)*(d.shape===1?.84:1)*(.8+.28*t);
        sphere([x,y-.019-size,z],d.ornaments===3?[size,size*1.6,size]:[size,size,size],color,3,d.ornaments===3?6:16,d.ornaments===3?2:10);
      }
    }
  }
  const topColor=rgb(['#f3c869','#c1e0e8','#e7d6a8','#e5be68','#c87291','#b3d5de'][d.topper]),top=[0,1.61,0];
  tube([0,1.39,0],[0,1.61,0],.011,.008,gold,8,4);
  if(d.topper===0) star(top,.195,topColor,4);
  else if(d.topper===1) {
    for(let i=0;i<6;i++) {
      const a=i/6*TAU,at=(r,side=0)=>plus(top,[Math.cos(a)*r-Math.sin(a)*side,Math.sin(a)*r+Math.cos(a)*side,0]);
      tube(top,at(.195),.011,.008,topColor,6,4);
      for(const r of [.085,.14]) for(const sign of [-1,1]) tube(at(r),at(r+.035,sign*.035),.007,.005,topColor,5,4);
    }
  } else if(d.topper===2) {
    sphere([0,1.72,0],[.043,.043,.043],topColor,4);
    lathe([[1.48,.085],[1.61,.045],[1.67,.019]],topColor,4,20);
    for(const sign of [-1,1]) sphere([sign*.092,1.61,-.015],[.095,.055,.022],rgb('#e4e6d5'),4);
  } else if(d.topper===3) {
    for(let i=0;i<36;i++) {
      const at=(t,inner)=>plus(top,[-Math.sin(t*Math.PI)*(inner?.025:.18),Math.cos(t*Math.PI)*.18,.025]);
      const a=at(i/36,false),b=at((i+1)/36,false),c=at(i/36,true),e=at((i+1)/36,true);
      face(a,b,c,topColor,4);face(c,b,e,topColor,4);
      for(const [p,q] of [[a,b],[e,c]]) {
        const u=plus(p,[0,0,-.05]),v=plus(q,[0,0,-.05]);
        face(p,u,q,topColor,4);face(q,u,v,topColor,4);
      }
      face(plus(c,[0,0,-.05]),plus(b,[0,0,-.05]),plus(a,[0,0,-.05]),topColor,4);
      face(plus(e,[0,0,-.05]),plus(b,[0,0,-.05]),plus(c,[0,0,-.05]),topColor,4);
    }
  } else if(d.topper===4) {
    for(const sign of [-1,1]) {
      sphere([sign*.09,1.64,0],[.10,.067,.035],topColor,4);
      const a=[sign*.025,1.61,0],b=[sign*.045,1.43,.015],c=[sign*.11,1.46,0];
      face(a,b,c,times(topColor,.85),4);
    }
    sphere(top,[.035,.04,.045],mix(topColor,[1,1,1],.12),4);
  } else sphere(top,[.10,.23,.10],topColor,4,4,2);
  // Soft snow settles on outer boughs when falling snow is enabled. Caps live
  // in the solid pass as layer 5 so depth sorting stays exact and the LED and
  // snowfall particle budgets remain untouched.
  if(d.snow && needles) {
    const snowLight=rgb('#e8f3f7'), snowShade=rgb('#b9d2e0'), snowSpread=species[d.species]?.spread||1;
    const cells=new Map(), target=40;
    let placed=0;
    for(let k=0;k<needles.length && placed<target;k+=12) {
      if(needles[k+11]>150) continue;
      const tipX=needles[k+3], tipY=needles[k+4], tipZ=needles[k+5];
      if(tipY>1.20 || tipY<-1.16) continue;
      const seed=k/12;
      if(random(seed+8123)<.90) continue;
      const t=clamp((CROWN_TOP-tipY)/CROWN_HEIGHT,.05,.95);
      const outer=(.075+1.03*Math.pow(t,.86))*snowSpread;
      if(Math.hypot(tipX,tipZ)<outer*.62) continue;
      const sector=Math.floor((Math.atan2(tipX,tipZ)+Math.PI)/TAU*6)%6;
      const band=Math.floor(clamp((tipY+1.2)/2.45,0,.999)*5);
      const cell=sector+':'+band, used=cells.get(cell)||0;
      if(used>=2) continue;
      cells.set(cell,used+1);
      const rootX=needles[k], rootY=needles[k+1], rootZ=needles[k+2];
      const r1=random(seed+91), r2=random(seed+147);
      const size=(.027+.029*r1)*clamp(t+.5,.66,1.06);
      sphere(
        [tipX+(rootX-tipX)*.24, tipY+(rootY-tipY)*.24+.009, tipZ+(rootZ-tipZ)*.24],
        [size, size*(.40+.24*r2), size*(.74+.36*r1)],
        mix(snowShade,snowLight,.25+.55*r2), 5, 7, 3
      );
      placed++;
    }
  }
  return {mesh:mesh.finish(),faces:new Float32Array(mesh.faces)};
}

function geometry(d,wire) {
  const out=[];
  if(d.lights<6) {
    const colors=lightColors[d.lights].map(rgb);
    for(let i=0;i<LED_COUNT-1;i++) {
      out.push(...wire[i],...colors[i%colors.length],21+random(i+57)*15,2,2,i/LED_COUNT*TAU*3);
    }
    // Last light sits in the finial, visible only once the topper is fitted.
    out.push(0,1.61,0,...colors[1],96,2,4,0);
  }
  if(d.snow) for(let i=0;i<130;i++) out.push((random(i+601)-.5)*3.4,(random(i+302)-.5)*3.7,(random(i+477)-.5)*2.6,...rgb('#deedf0'),1+random(i)*2.4,5,5,random(i+77)*TAU);
  return new Float32Array(out);
}

const meshVertexSource = `
precision highp float;
attribute vec3 aPosition;
attribute vec3 aNormal;
attribute vec3 aColor;
attribute vec2 aMaterial;
uniform vec2 uViewport;
uniform vec2 uView;
uniform float uMorph;
uniform float uDensity;
uniform float uSway;
varying vec3 vPosition;
uniform float uReveal[6];
varying vec3 vColor;
varying vec3 vNormal;
varying float vVisible;
varying float vShade;
varying float vLayer;
void main() {
  float layer = floor(aMaterial.y / 32.);
  float reveal = uReveal[0];
  // Keep evergreen foliage visible during shape selection.
  if (layer > .5 && aMaterial.x > 125.) reveal = uReveal[1];
  if (layer > 1.5) reveal = uReveal[2];
  if (layer > 2.5) reveal = uReveal[3];
  if (layer > 3.5) reveal = uReveal[4];
  if (layer > 4.5) reveal = uReveal[5];
  float delay = layer > .5 && layer < 1.5 ? (aPosition.y + 1.15) / 2.58 * .4 : 0.;
  float grow = smoothstep(delay, delay + .6, reveal);
  vec3 p = aPosition;
  vPosition=p;
  if(layer==3.) {
    float arm=aMaterial.x/750.;
    p.xz+=uSway*arm*vec2(p.z,-p.x);
    p.y+=.5*arm*uSway*uSway*dot(p.xz,p.xz);
  }
  if(layer==1.) p.x+=uSway*.025*length(p.xz);
  p.xz *= (.35 + .65 * grow) * (.97 + .03 * uMorph);
  p.y -= (1. - grow) * .12;
  float cy = cos(uView.x), sy = sin(uView.x), cp = cos(uView.y), sp = sin(uView.y);
  vec3 r = vec3(p.x * cy + p.z * sy, p.y, p.z * cy - p.x * sy);
  r = vec3(r.x, r.y * cp - r.z * sp, r.z * cp + r.y * sp);
  vec3 n = vec3(aNormal.x * cy + aNormal.z * sy, aNormal.y, aNormal.z * cy - aNormal.x * sy);
  vNormal = vec3(n.x, n.y * cp - n.z * sp, n.z * cp + n.y * sp);
  float perspective = 5.5 / (5.5 - r.z);
  gl_Position = vec4(r.x * .505 * perspective / (uViewport.x / uViewport.y), r.y * .505 * perspective - .01, -r.z * .15, 1.);
  vColor = aColor; vVisible = grow * step(aMaterial.x, uDensity); vShade = mod(aMaterial.y, 32.) / 31.;
  vLayer = layer;
}`;

const meshFragmentSource = `
precision highp float;
varying vec3 vPosition;
uniform sampler2D uLightField;
uniform float uSpill;
uniform float uCandle;
uniform float uFrost;
uniform float uSpread;
uniform float uTheme;
varying vec3 vColor;
varying vec3 vNormal;
varying float vVisible;
varying float vShade;
varying float vLayer;
void main() {
  if (vVisible < .025) discard;
  vec3 n = normalize(vNormal.z < 0. ? -vNormal : vNormal);
  // Warm key from the room, low bounce from the hearth, cool skylight and a
  // view-dependent rim give every opaque surface a readable light direction.
  float key = max(0., dot(n, vec3(-.44, .69, .57)));
  float bounce = max(0., dot(n, vec3(-.46, -.24, .86)));
  float sky = .5 + .5 * n.y;
  float rim = pow(1. - clamp(n.z, 0., 1.), 2.6);
  vec3 base = vColor * vShade;
  vec3 color;
  if (vLayer > 4.5) {
    // Snow caps on the boughs: high albedo, soft cool fill and gentle glints.
    float lit = .62 + .38 * max(0., dot(n, vec3(-.32, .78, .54)));
    float glint = pow(max(0., dot(n, vec3(-.22, .46, .86))), 14.);
    color = base * lit + vec3(.60, .78, .92) * (glint * .32 + rim * .14) * (1. + .3 * uFrost);
  } else if (vLayer > 2.5) {
    // Glass, metal, velvet and ribbon: warm key, cool counter-light and fresnel rim.
    float gleam = max(0., dot(n, vec3(-.43, .58, .69)));
    float reflection = pow(gleam, 65.) + .19 * pow(gleam, 9.);
    float cool = pow(max(0., dot(n, vec3(.55, .35, .76))), 22.);
    float lit = max(0., dot(n, vec3(-.45, .75, .49)));
    vec2 pane = abs(n.xy - vec2(-.29, .29));
    float window = (1. - smoothstep(.16, .24, pane.x)) * (1. - smoothstep(.24, .32, pane.y)) * step(.018, min(pane.x, pane.y));
    color = base * (.46 + .68 * lit) + vec3(1., .93, .76) * (reflection + .24 * rim);
    color += vec3(.58, .76, .94) * cool * .24 + vec3(.66, .84, 1.) * .27 * window;
    color += vec3(.19, .07, .012) * smoothstep(.1, .96, -n.y);
    if (vLayer == 3. && vColor.r > .94 && vColor.g > .73 && vColor.b < .47) color += uCandle * vec3(.25, .13, .03);
    if (vLayer > 3.5) color += vColor * .18 + rim * vec3(.14, .17, .20);
  } else if (vLayer > .5 && vLayer < 1.5) {
    // Evergreen needles: recesses darken softly, lit shoulders warm up and outer
    // tips catch a cool rim. Pale/frosted needles add a fine sheen.
    float t = clamp((1.43 - vPosition.y) / 2.38, .04, 1.);
    float outer = (.075 + 1.03 * pow(t, .86)) * max(uSpread, .5);
    float shell = length(vPosition.xz) / max(outer, .06);
    float ao = mix(.70, 1.04, smoothstep(.12, .95, clamp(shell, 0., 1.15)));
    float diffuse = .5 + .5 * dot(n, vec3(-.52, .64, .56));
    vec3 tint = mix(vec3(.52, .64, .76), vec3(1.18, 1.13, .98), diffuse);
    float lum = dot(vColor, vec3(.30, .59, .11));
    float sheen = pow(max(0., dot(n, vec3(-.2, .5, .84))), 18.) * smoothstep(.58, .92, lum);
    color = base * tint * ao;
    color += vec3(.15, .26, .32) * rim * (.35 + .5 * sky) * (.78 + .22 * ao);
    color += vec3(.72, .86, .95) * sheen * (.32 + .38 * uFrost);
    if (uTheme > 6.5) color += vec3(.07, .17, .16) * rim * (.4 + .6 * sky);
    color += base * uFrost * .05;
  } else {
    // Pottery, trunk, skirt and cable: warm matte key light, grounded at the floor.
    float ground = .74 + .26 * smoothstep(-1.70, -1.36, vPosition.y);
    color = base * (.60 + .46 * key + .10 * sky + .08 * bounce) * ground;
    color += vec3(.10, .075, .05) * bounce * .25 * ground + vec3(.05, .07, .09) * rim * .5 * ground;
  }
  if (uSpill > 0. && vLayer > .5) {
    vec3 q = clamp(vPosition * vec3(12., 10., 12.) + 16., 0., 31.);
    vec2 uv = (q.xy + vec2(.5 + 32. * floor(q.z), .5)) / vec2(1024., 32.);
    vec3 field = mix(texture2D(uLightField, uv).rgb, texture2D(uLightField, uv + vec2(1. / 32., 0.)).rgb, fract(q.z));
    color += field * (.52 + vColor * .72) * uSpill;
  }
  gl_FragColor = vec4(color, 1.);
}`;

const vertexSource = `
precision highp float;
attribute vec3 aPosition;
attribute vec3 aSocket;
attribute vec3 aColor;
attribute vec4 aInfo;
uniform vec2 uViewport;
uniform vec2 uView;
uniform float uRatio;
uniform float uTime;
uniform float uMorph;
uniform float uMotion;
uniform float uBrightness;
uniform float uReduced;
uniform float uTheme;
uniform float uReveal[6];
varying vec3 vColor;
varying float vAlpha;
varying float vKind;
varying float vFlare;
void main() {
  float layer = aInfo.z;
  float reveal = uReveal[0];
  if (layer > .5) reveal = uReveal[1];
  if (layer > 1.5) reveal = uReveal[2];
  if (layer > 2.5) reveal = uReveal[3];
  if (layer > 3.5) reveal = uReveal[4];
  if (layer > 4.5) reveal = uReveal[5];
  float delay = layer > .5 && layer < 1.5 ? (aPosition.y + 1.15) / 2.58 * .40 : 0.;
  float grow = smoothstep(delay, delay + .60, reveal);
  vec3 p = aPosition + aSocket;
  if (aInfo.y > 4.5 && aInfo.y < 5.5) {
    p.y = mod(p.y + 1.85 - uTime * .075 * (1. - uReduced), 3.7) - 1.85;
    p.x += sin(uTime * .3 + aInfo.w) * .035 * (1. - uReduced);
  }
  p.xz *= (.35 + .65 * grow) * (layer == 5. ? 1. : .97 + .03 * uMorph);
  p.y -= (1. - grow) * .12;
  float cy = cos(uView.x), sy = sin(uView.x), cp = cos(uView.y), sp = sin(uView.y);
  vec3 r = vec3(p.x * cy + p.z * sy, p.y, p.z * cy - p.x * sy);
  r = vec3(r.x, r.y * cp - r.z * sp, r.z * cp + r.y * sp);
  float perspective = 5.5 / (5.5 - r.z);
  gl_Position = vec4(r.x * .505 * perspective / (uViewport.x / uViewport.y), r.y * .505 * perspective - .01, -r.z * .15, 1.);
  // The finial light shines through the ornament even when viewed from behind.
  if (layer == 4.) gl_Position.z -= .04;
  float scale = uViewport.y / 600. * uRatio;
  gl_PointSize = max(1., aInfo.x * scale * perspective * (.75 + .25 * grow));
  float led = 1., phase = aInfo.w * 71.3 + aInfo.x;
  vFlare = .12 + .68 * smoothstep(31.,36.,aInfo.x);
  if (uMotion < .5) {
    // Twinkle: each bulb breathes at its own tempo, with a sparse bright glint.
    float pulse = .5 + .5 * sin(uTime * (1.7 + .53*sin(phase)) + phase);
    float glint = pow(.5 + .5 * sin(uTime * (2.3 + .7*sin(phase*1.37)) - phase*1.9), 14.);
    vFlare = .08 + .78 * pow(pulse, 12.) + .34 * glint;
    led = .46 + .40 * pulse + .30 * vFlare + .12 * glint;
  }
  else if (uMotion < 1.5) {
    // Slow breathing wave travelling along the garland.
    float breath = sin(uTime * 1.15 - aInfo.w * .22);
    float glint = .5 + .5 * sin(uTime * 2.1 + phase * .7);
    led = .68 + .27 * breath + .07 * glint;
    vFlare = .08 + .32 * smoothstep(.55, 1., .5 + .5 * breath) + .25 * pow(glint, 8.);
  }
  else if (uMotion < 2.5) {
    // Chase: a bright runner followed by a softer echo.
    float run = .5 + .5 * sin(aInfo.w * 2. - uTime * 2.5);
    float echo = .5 + .5 * sin(aInfo.w * 2. - uTime * 2.5 + 2.3);
    led = .28 + .72 * pow(run, 5.) + .24 * pow(echo, 9.);
    vFlare = .08 + .72 * pow(run, 10.);
  }
  else led = .94 + .06 * sin(phase * 7.3);
  if (uReduced > .5) { led = 1.; vFlare = .12 + .68*smoothstep(31.,36.,aInfo.x); }
  if (layer == 4.) { led = .85 + .22*led; vFlare = .62 + .48*vFlare; }
  float depth = .45 + .55 * clamp((r.z + 1.2) / 2.4, 0., 1.);
  vec3 tint = aColor;
  if (uTheme > 6.5 && layer < 2.5) {
    // Aurora Winter: bulbs drift through green, ice blue and violet.
    float drift = .5 + .5 * sin(uTime * .55 + phase * .18 + aInfo.w);
    tint = mix(aColor, aColor.gbr * vec3(.84, 1.02, 1.06) + vec3(.02, .07, .09), .36 * drift);
  }
  vColor = tint;
  vAlpha = grow * depth * (aInfo.y < 2.5 ? led * uBrightness : 1.);
  if (aInfo.y > 4.5 && aInfo.y < 5.5) vAlpha *= uReduced > .5 ? .4 : .32 + .18 * (.5 + .5 * sin(uTime * 1.35 + phase * .9));
  vKind = aInfo.y;
}`;

const fragmentSource = `
precision mediump float;
varying vec3 vColor;
varying float vAlpha;
varying float vKind;
varying float vFlare;
void main() {
  vec2 p = gl_PointCoord * 2. - 1.;
  float d = length(p);
  if (d > 1. || vAlpha < .008) discard;
  vec3 color = vColor;
  float alpha;
  if (vKind < 2.5) {
    float glow = .21*exp(-d*d*4.6) + .56*exp(-d*d*32.);
    float core = 1.-smoothstep(.04,.14,d);
    float axis = min(abs(p.x),abs(p.y));
    float rays = exp(-axis*46.) * (1.-d)*(1.-d) * vFlare;
    color = mix(color, vec3(1., .98, .9), core*.91);
    alpha = (glow + core*1.25 + rays*1.32) * vAlpha;
  } else {
    alpha = (1. - smoothstep(.62, 1., d)) * vAlpha;
    color = mix(color, vec3(1., 1., 1.), (1. - smoothstep(0., .38, d)) * .38);
  }
  gl_FragColor = vec4(color, alpha);
}`;

function compile(gl, kind, source) {
  const shader = gl.createShader(kind);
  gl.shaderSource(shader, source); gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const error = gl.getShaderInfoLog(shader); gl.deleteShader(shader); throw new Error(error);
  }
  return shader;
}

export function createTreeScene(canvas, roomGifts = false) {
  // Choose once per renderer, avoiding geometry rebuilds during resize/rotation.
  // Dense fascicles get fewer samples but retain their defining needle count.
  const detail = document.documentElement.hasAttribute('data-lite') ? .55 : matchMedia('(max-width: 760px)').matches ? .72 : 1;
  let gl = null, ctx = null, program = null, buffer = null, uniforms = {}, attributes = {};
  let meshProgram = null, meshBuffer = null, meshUniforms = {}, meshAttributes = {}, botanical = null, botanicalKey = '', lastDensity = -1;
  let solidBuffer = null, solids = null, lightTexture, lightMap, lightKey;
  let impulse=0, sway=0, kick=.22;
  let pixelLimit=2, renderAverage=0, measuredFrames=0, frameInterval=gl ? 30 : 48;
  const viewport=canvas.closest('.tree-viewport');
  const keepsakes=viewport?.querySelector('winter-keepsakes');
  let pegs=[];
  const touch=event=>{if(!event.target.closest('button')) {impulse=performance.now();kick=.22;}};
  viewport?.addEventListener('pointerdown',touch);
  let points = new Float32Array(), design = null;
  let geometryDirty = false;
  let stage = 5, yaw = 0, pitch = 0, frame = 0, last = 0, changedAt = 0, dirty = true, disposed = false, lost = false;
  // View-only frames (auto-rotation) are skipped while the canvas is offscreen;
  // design, resize, motion and context updates still render once immediately.
  let onScreen = true, viewOnly = false, screenObserver = null;
  let meshLayout = null;
  const pointLayout = [['aPosition', 3, 0], ['aSocket', 3, 3], ['aColor', 3, 6], ['aInfo', 4, 9]];
  const reduced = { get matches() { return document.documentElement.dataset.motion === 'reduce'; } };
  const reveal = [1, 0, 0, 0, 0, 0];
  const giftLayer = roomGifts ? canvas.closest('.tree-viewport')?.querySelector('.tree-gifts') : null;
  const giftButtons = giftLayer ? [...giftLayer.querySelectorAll('.tree-gift')] : [];
  const giftArt = giftLayer ? [...giftLayer.querySelectorAll('.gift-pivot')] : [];
  const giftLeaders = giftLayer ? [...giftLayer.querySelectorAll('.tree-gift-leaders line')] : [];
  const stats = { frames: 0, particles: 0, ledParticles: 0, snowParticles: 0, needles: 0, triangles: 0, branches: 0, foliageBuilds: 0, geometryMs: 0, drawCalls: 0, backend: 'canvas' };
  try {
    gl = canvas.getContext('webgl', { alpha: true, antialias: true, depth: true, powerPreference: 'low-power', premultipliedAlpha: false });
  } catch { /* The same individual needles have a Canvas fallback. */ }
  function link(vertexText, fragmentText) {
    const vertex = compile(gl, gl.VERTEX_SHADER, vertexText), fragment = compile(gl, gl.FRAGMENT_SHADER, fragmentText);
    const linked = gl.createProgram(); gl.attachShader(linked, vertex); gl.attachShader(linked, fragment); gl.linkProgram(linked);
    gl.deleteShader(vertex); gl.deleteShader(fragment);
    if (!gl.getProgramParameter(linked, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(linked));
    return linked;
  }
  function setupGL() {
    program = link(vertexSource, fragmentSource); meshProgram = link(meshVertexSource, meshFragmentSource);
    buffer = gl.createBuffer(); meshBuffer = gl.createBuffer(); solidBuffer = gl.createBuffer();
    for (const key of ['uViewport', 'uView', 'uRatio', 'uTime', 'uMorph', 'uMotion', 'uBrightness', 'uReduced', 'uTheme', 'uReveal[0]']) uniforms[key] = gl.getUniformLocation(program, key);
    for (const key of ['aPosition', 'aSocket', 'aColor', 'aInfo']) attributes[key] = gl.getAttribLocation(program, key);
    for (const key of ['uViewport', 'uView', 'uMorph', 'uSway', 'uSpill', 'uCandle', 'uDensity', 'uFrost', 'uSpread', 'uTheme', 'uReveal[0]']) meshUniforms[key] = gl.getUniformLocation(meshProgram, key);
    meshLayout = [['aPosition', 3, gl.FLOAT, false, 0], ['aNormal', 3, gl.BYTE, true, 12], ['aColor', 3, gl.UNSIGNED_BYTE, true, 15], ['aMaterial', 2, gl.UNSIGNED_BYTE, false, 18]];
    lightTexture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,lightTexture);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    lightKey=null;
    for (const key of ['aPosition', 'aNormal', 'aColor', 'aMaterial']) meshAttributes[key] = gl.getAttribLocation(meshProgram, key);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.disable(gl.CULL_FACE);
    stats.backend = 'webgl'; canvas.dataset.renderer = 'webgl';
  }
  if (gl) {
    try { setupGL(); } catch (error) { canvas.dataset.renderError = String(error); gl = null; }
  }
  if (!gl) { ctx = canvas.getContext('2d'); canvas.dataset.renderer = 'canvas'; }
  if (!gl && !ctx) throw new Error('Không mở được phần xem cây. Hãy tải lại trang.');
  frameInterval=gl ? 30 : 48;
  function upload() {
    if (!gl || !buffer || lost) return;
    const vertices = new Float32Array(points.length / 10 * 13);
    for (let i = 0; i < points.length; i += 10) {
      const j = i / 10 * 13;
      vertices.set(points.subarray(i, i + 3), j);
      // Seat each bulb just above its cable, never on the previous tree.
      if (points[i+8]===2) vertices.set(socketOffset(points[i],points[i+2]),j+3);
      vertices.set(points.subarray(i + 3, i + 10), j + 6);
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer); gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
  }
  function uploadBotanical() {
    if (!gl || !botanical || lost) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, meshBuffer); gl.bufferData(gl.ARRAY_BUFFER, botanical.mesh, gl.STATIC_DRAW);
  }
  function uploadSolids() {
    if (!gl || !solids || lost) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, solidBuffer); gl.bufferData(gl.ARRAY_BUFFER, solids.mesh, gl.STATIC_DRAW);
  }
  function bind(target, locations, layout, stride) {
    // Both programs use four attributes; reset all four when changing their layouts.
    gl.bindBuffer(gl.ARRAY_BUFFER, target);
    for (const [name, size, offset] of layout) {
      gl.enableVertexAttribArray(locations[name]); gl.vertexAttribPointer(locations[name], size, gl.FLOAT, false, stride * 4, offset * 4);
    }
  }
  function resize() {
    const r = canvas.getBoundingClientRect();
    // Supersample small in-page trees on standard-density displays, so thin
    // needles and the golden trim do not flicker as the tree rotates.
    const detail = gl && canvas.closest('.decor-preview') && !document.documentElement.hasAttribute('data-lite') ? Math.min(2,800/r.height) : 1;
    const ratio = clamp(Math.max(devicePixelRatio || 1,detail),1,pixelLimit);
    const w = Math.max(1, Math.round(r.width * ratio)), h = Math.max(1, Math.round(r.height * ratio));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; dirty = true; }
  }
  function drawGL(time, morph) {
    gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.depthMask(true);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.disable(gl.BLEND); gl.useProgram(meshProgram);
    gl.bindBuffer(gl.ARRAY_BUFFER,meshBuffer);
    for (const [name,size,type,normalized,offset] of meshLayout) {
      gl.enableVertexAttribArray(meshAttributes[name]);gl.vertexAttribPointer(meshAttributes[name],size,type,normalized,20,offset);
    }
    gl.uniform2f(meshUniforms.uViewport,canvas.width,canvas.height); gl.uniform2f(meshUniforms.uView,yaw,pitch);
    gl.uniform1f(meshUniforms.uMorph,morph); gl.uniform1f(meshUniforms.uDensity,153+(design.density-45)/55*102);
    gl.uniform1f(meshUniforms.uSpill,design.lights===6?0:reveal[2]*design.brightness/85);
    gl.uniform1f(meshUniforms.uSway,sway);
    gl.uniform1f(meshUniforms.uCandle,(design.accents&32)?(reduced.matches?.65:.65+.32*Math.sin(time*.005)):0);
    gl.uniform1f(meshUniforms.uFrost,design.frost?1:0);
    gl.uniform1f(meshUniforms.uSpread,species[design.species]?.spread||1);
    gl.uniform1f(meshUniforms.uTheme,design.theme||0);
    gl.uniform1fv(meshUniforms['uReveal[0]'],reveal);
    gl.drawArrays(gl.TRIANGLES,0,botanical.mesh.byteLength/20);
    gl.bindBuffer(gl.ARRAY_BUFFER,solidBuffer);
    for (const [name,size,type,normalized,offset] of meshLayout) {
      gl.vertexAttribPointer(meshAttributes[name],size,type,normalized,20,offset);
    }
    gl.drawArrays(gl.TRIANGLES,0,solids.mesh.byteLength/20);
    gl.useProgram(program); gl.enable(gl.BLEND);
    bind(buffer, attributes, pointLayout, 13);
    gl.uniform2f(uniforms.uViewport, canvas.width, canvas.height);
    gl.uniform2f(uniforms.uView, yaw, pitch);
    gl.uniform1f(uniforms.uRatio, 1);
    gl.uniform1f(uniforms.uTime, reduced.matches ? 1 : time / 1000);
    gl.uniform1f(uniforms.uMorph, morph);
    gl.uniform1f(uniforms.uMotion, design.motion); gl.uniform1f(uniforms.uBrightness, design.brightness / 80);
    gl.uniform1f(uniforms.uReduced, reduced.matches ? 1 : 0);
    gl.uniform1f(uniforms.uTheme, design.theme || 0);
    gl.uniform1fv(uniforms['uReveal[0]'], reveal);
    gl.depthMask(false); gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE,gl.ONE,gl.ONE);
    gl.drawArrays(gl.POINTS,0,points.length/10);
    gl.depthMask(true);
    stats.drawCalls = 3;
  }
  function drawCanvas(time, morph) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const scale = canvas.height * .2525, cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    const projected = [];
    const project = (x,y,z) => {
      const xx=x*cy+z*sy,zz=z*cy-x*sy,yy=y*cp-zz*sp,depth=zz*cp+y*sp,p=5.5/(5.5-depth);
      return {x:canvas.width/2+xx*scale*p,y:canvas.height*.505-yy*scale*p,z:depth,p};
    };
    // Soft contact shadow and a warm pool of stage light under the tree. Drawn
    // before the opaque pot and skirt so the vessel sits cleanly on top.
    const foot = project(0, -1.685, 0), floorY = foot.y;
    ctx.save();
    ctx.translate(foot.x, floorY); ctx.scale(1, .21);
    const shade = ctx.createRadialGradient(0, 0, 0, 0, 0, scale * .88);
    shade.addColorStop(0, 'rgba(3,10,13,.58)'); shade.addColorStop(.52, 'rgba(3,10,13,.26)'); shade.addColorStop(1, 'rgba(3,10,13,0)');
    ctx.fillStyle = shade; ctx.beginPath(); ctx.arc(0, 0, scale * .88, 0, TAU); ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.translate(foot.x, floorY); ctx.scale(1, .25);
    const pool = ctx.createRadialGradient(0, 0, 0, 0, 0, scale * .8);
    pool.addColorStop(0, 'rgba(255,198,112,.15)'); pool.addColorStop(.42, 'rgba(255,168,92,.06)'); pool.addColorStop(1, 'rgba(255,150,80,0)');
    ctx.fillStyle = pool; ctx.beginPath(); ctx.arc(0, 0, scale * .8, 0, TAU); ctx.fill();
    ctx.restore();
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    const densityLimit=153+(design.density-45)/55*102;
    const spread=species[design.species]?.spread||1;
    const spill=design.lights<6 && lightMap && reveal[2] ? design.brightness*reveal[2]/30000 : 0;
    for(const faces of [botanical.faces,solids.faces]) for(let i=0;i<faces.length;i+=18) {
      const layer=faces[i+17];
      if(faces[i+15]>densityLimit) continue;
      const grow=layer===1 ? 1 : smooth(clamp(reveal[layer]/.6));
      if(grow<.025) continue;
      const radial=(.35+.65*grow)*(.97+.03*morph),drop=(1-grow)*.12;
      const track=layer===3 && faces[i+15]!==0;
      const vertices=[];
      let depthSum=0;
      for(let k=0;k<9;k+=3) {
        const x=faces[i+k], y=faces[i+k+1], z=faces[i+k+2];
        const arm=track ? clamp(faces[i+15]-y,0,.2) : 0;
        const px=(x+z*arm*sway)*radial, py=y-drop+.5*arm*sway*sway*(x*x+z*z), pz=(z-x*arm*sway)*radial;
        const xx=px*cy+pz*sy, zz=pz*cy-px*sy, yy=py*cp-zz*sp, depth=zz*cp+py*sp, p=5.5/(5.5-depth);
        depthSum+=depth;
        vertices.push({x:canvas.width/2+xx*scale*p, y:canvas.height*.505-yy*scale*p, z:depth});
      }
      let nx=faces[i+12]*cy+faces[i+14]*sy, ny=faces[i+13], nz=faces[i+14]*cy-faces[i+12]*sy;
      const tilt=ny*cp-nz*sp; nz=nz*cp+ny*sp; ny=tilt;
      if(nz<0){nx=-nx;ny=-ny;nz=-nz;}
      const sh=faces[i+16], rim=Math.pow(1-clamp(nz),2.5);
      let r=faces[i+9], g=faces[i+10], b=faces[i+11];
      if(layer===1) {
        // Foliage: warm shoulders, cooler recesses and canopy-depth ambient occlusion.
        const cx=(faces[i]+faces[i+3]+faces[i+6])/3, cyy=(faces[i+1]+faces[i+4]+faces[i+7])/3, cz=(faces[i+2]+faces[i+5]+faces[i+8])/3;
        const t=clamp((1.43-cyy)/2.38,.04,1);
        const outer=(.075+1.03*Math.pow(t,.86))*spread;
        const ao=.70+.34*smooth(clamp(Math.hypot(cx,cz)/Math.max(outer,.06)));
        const key=Math.max(0,-nx*.44+ny*.69+nz*.57);
        const diffuse=.5+.5*clamp(-nx*.52+ny*.64+nz*.56,-1,1);
        const k=(.86+.42*key)*sh*ao;
        r=r*(.52+.66*diffuse)*k+rim*.07;
        g=g*(.64+.49*diffuse)*k+rim*.12;
        b=b*(.76+.22*diffuse)*k+rim*.15;
      } else if(layer===5) {
        // Snow caps: cool high-albedo fill with a crisp glint.
        const lit=(.62+.38*Math.max(0,-nx*.32+ny*.78+nz*.54))*sh;
        const glint=Math.pow(Math.max(0,-nx*.22+ny*.46+nz*.86),14);
        r=r*lit+glint*.55+rim*.10;
        g=g*lit+glint*.68+rim*.13;
        b=b*lit+glint*.78+rim*.15;
      } else if(layer>=3) {
        // Baubles, garland, accents and toppers get warm and cool speculars plus a rim.
        const gleam=Math.max(0,-nx*.43+ny*.58+nz*.69);
        const refl=Math.pow(gleam,40)+.2*Math.pow(gleam,8);
        const k=(.48+.62*gleam)*sh;
        r=r*k+refl*1.02+rim*.20;
        g=g*k+refl*.94+rim*.21;
        b=b*k+refl*.78+rim*.26;
        if(layer===4){r+=faces[i+9]*.12;g+=faces[i+10]*.12;b+=faces[i+11]*.12;}
      } else {
        // Pottery, trunk, skirt and cable: grounded matte shading.
        const cyy=faces[i+1];
        const key=Math.max(0,-nx*.44+ny*.69+nz*.57), bounce=Math.max(0,-nx*.46-ny*.24+nz*.86);
        const ground=.74+.26*smooth(clamp((cyy+1.70)/.34));
        const k=(.60+.46*key+.10*bounce)*ground*sh;
        r=r*k+bounce*.035+rim*.025;
        g=g*k+bounce*.027+rim*.035;
        b=b*k+bounce*.018+rim*.045;
      }
      if(spill) {
        const cell=4*(clamp(Math.round(16+12*faces[i]),0,31)+32*clamp(Math.round(16+12*faces[i+2]),0,31)+1024*clamp(Math.round(16+10*faces[i+1]),0,31));
        const boost=spill*(.48+((r+g+b)/3)*.55);
        r+=lightMap[cell]*boost; g+=lightMap[cell+1]*boost; b+=lightMap[cell+2]*boost;
      }
      projected.push({vertices,z:depthSum/3,fill:`rgb(${Math.round(clamp(r)*255)},${Math.round(clamp(g)*255)},${Math.round(clamp(b)*255)})`,kind:10,alpha:1});
    }
    for (let i=0;i<botanical.wood.length;i+=11) {
      const data=botanical.wood,a=project(data[i],data[i+1],data[i+2]),b=project(data[i+3],data[i+4],data[i+5]);
      projected.push({...a,end:b,z:(a.z+b.z)/2,size:Math.max(.45,data[i+9]*scale*a.p*2),color:data.subarray(i+6,i+9),kind:8,alpha:1});
    }
    for (let i=0;i<botanical.needles.length;i+=12) {
      const data=botanical.needles,delay=(data[i+1]+1.15)/2.58*.4;
      const grow=data[i+11]<=125 ? 1 : smooth(clamp((reveal[1]-delay)/.6));
      if (grow<.025||data[i+11]>densityLimit) continue;
      const radial=(.35+.65*grow)*(.97+.03*morph),drop=(1-grow)*.12;
      const bend=sway*.025*Math.hypot(data[i],data[i+2]);
      const a=project((data[i]+bend)*radial,data[i+1]-drop,data[i+2]*radial),b=project((data[i+3]+bend)*radial,data[i+4]-drop,data[i+5]*radial);
      const light=(.86+.24*clamp((a.z+1.1)/2.2))*data[i+10];
      const color=times(data.subarray(i+6,i+9),light);
      if(spill) {
        const cell=4*(clamp(Math.round(16+12*data[i+3]),0,31)+32*clamp(Math.round(16+12*data[i+5]),0,31)+1024*clamp(Math.round(16+10*data[i+4]),0,31));
        for(let k=0;k<3;k++) color[k]+=lightMap[cell+k]*spill;
      }
      projected.push({...a,end:b,z:(a.z+b.z)/2,size:Math.max(.24,data[i+9]*scale*a.p),color,kind:9,alpha:1});
    }
    for (let i = 0; i < points.length; i += 10) {
      const kind = points[i + 7], layer = points[i + 8], phase = points[i + 9];
      if (reveal[layer] < .02) continue;
      let x = points[i], y = points[i + 1], z = points[i + 2];
      if (layer===2) {
        const offset=socketOffset(x,z);
        x+=offset[0]; z+=offset[2];
      }
      if (kind === 5 && !reduced.matches) y = ((y + 1.85 - time * .000075) % 3.7 + 3.7) % 3.7 - 1.85;
      const delay = layer === 1 ? (points[i + 1] + 1.15) / 2.58 * .4 : 0;
      const grow = smooth(clamp((reveal[layer] - delay) / .6));
      const radial=(.35+.65*grow)*(layer===5 ? 1 : .97+.03*morph);
      x *= radial; z *= radial; y -= (1 - grow) * .12;
      const xx = x * cy + z * sy, zz = z * cy - x * sy, yy = y * cp - zz * sp, depth = zz * cp + y * sp;
      const p = 5.5 / (5.5 - depth);
      let light = 1, flare = .12+.68*smooth(clamp((points[i+6]-31)/5));
      if (kind === 2) {
        if (reduced.matches || design.motion === 3) light = 1;
        else if (design.motion === 0) {
          const seed=phase*71.3+points[i+6], pulse=.5+.5*Math.sin(time*.001*(1.7+.53*Math.sin(seed))+seed);
          flare=.08+pulse**12;
          light=.49+.43*pulse+.33*flare;
        }
        else if (design.motion === 1) light = .66 + .34 * Math.sin(time * .0012);
        else light = .35 + .65 * (.5 + .5 * Math.sin(phase * 2 - time * .0025)) ** 5;
        if (layer===4) { light=.85+.22*light; flare=.62+.48*flare; }
        light *= design.brightness / 80;
      }
      projected.push({ x: canvas.width / 2 + xx * scale * p, y: canvas.height * .505 - yy * scale * p,
        z: depth+(layer===4?.27:0), flare, size: Math.max(.6, points[i + 6] * canvas.height / 1200 * p),
        color: points.subarray(i + 3, i + 6), kind, alpha: grow * light * (.45 + .55 * clamp((depth + 1.2) / 2.4)) * (kind===5?.4:1) });
    }
    projected.sort((a, b) => a.z - b.z);
    for (const p of projected) {
      ctx.globalAlpha = clamp(p.alpha);
      if(p.kind===10) {
        const v=p.vertices;
        ctx.fillStyle=p.fill;ctx.beginPath();
        ctx.moveTo(v[0].x,v[0].y);ctx.lineTo(v[1].x,v[1].y);ctx.lineTo(v[2].x,v[2].y);
        ctx.closePath();ctx.fill();continue;
      }
      const r=Math.round(clamp(p.color[0])*255), g=Math.round(clamp(p.color[1])*255), b=Math.round(clamp(p.color[2])*255);
      if (p.kind===8) {
        ctx.strokeStyle=`rgb(${r},${g},${b})`;ctx.lineWidth=p.size;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.end.x,p.end.y);ctx.stroke();continue;
      }
      if (p.kind===9) {
        const dx=p.end.x-p.x,dy=p.end.y-p.y,length=Math.hypot(dx,dy)||1,wx=-dy/length*p.size,wy=dx/length*p.size;
        const mx=p.x+dx*.44,my=p.y+dy*.44;
        ctx.fillStyle=`rgb(${r},${g},${b})`;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(mx-wx,my-wy);ctx.lineTo(p.end.x,p.end.y);ctx.closePath();ctx.fill();
        ctx.fillStyle=`rgb(${Math.min(255,r*1.18)},${Math.min(255,g*1.18)},${Math.min(255,b*1.14)})`;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.end.x,p.end.y);ctx.lineTo(mx+wx,my+wy);ctx.closePath();ctx.fill();continue;
      }
      if (p.kind === 2) {
        const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
        gradient.addColorStop(0, '#fffdf2'); gradient.addColorStop(.08,'#fff4cf');
        gradient.addColorStop(.17, `rgba(${r},${g},${b},.48)`);
        gradient.addColorStop(.43, `rgba(${r},${g},${b},.11)`); gradient.addColorStop(1, `rgba(${r},${g},${b},0)`);
        ctx.globalCompositeOperation='lighter';
        ctx.fillStyle = gradient;
        ctx.beginPath();ctx.arc(p.x,p.y,p.size,0,TAU);ctx.fill();
        ctx.globalAlpha=clamp(p.alpha*p.flare);ctx.fillStyle=`rgb(${r},${g},${b})`;
        ctx.beginPath();
        for(let i=0;i<8;i++) {
          const angle=TAU*i/8, reach=p.size*(i%2?.048:.78);
          ctx.lineTo(p.x+Math.cos(angle)*reach,p.y+Math.sin(angle)*reach);
        }
        ctx.fill();ctx.globalCompositeOperation='source-over';continue;
      } else ctx.fillStyle = `rgb(${r},${g},${b})`;
      ctx.beginPath();ctx.arc(p.x, p.y, p.size, 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1; stats.drawCalls = projected.length;
  }
  function positionGifts() {
    if (!giftLayer || giftButtons.length !== 6 || giftArt.length !== 6 || !botanical) return;
    const drawing = canvas.getBoundingClientRect(), layer = giftLayer.getBoundingClientRect();
    if (!drawing.width || !drawing.height || !layer.width || !layer.height) return;
    const artHeight=parseFloat(getComputedStyle(giftArt[0]).height)||45;
    const small = drawing.height < 440, step = Math.max(46, drawing.height * .23);
    const top = Math.max(22, Math.min(drawing.height * .36, drawing.height - 22 - 2 * step));
    const spread = Math.max(24, drawing.width * .17);
    const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
    const project = ([x,y,z]) => {
      const xx=x*cy+z*sy,zz=z*cy-x*sy,yy=y*cp-zz*sp,depth=zz*cp+y*sp,p=5.5/(5.5-depth);
      return [drawing.width/2+xx*drawing.height*.2525*p,drawing.height/2-yy*drawing.height*.2525*p,depth];
    };
    const layout=compactGiftLocators[design.shape];
    const maxX=Math.max(22,drawing.width-22), maxY=Math.max(22,drawing.height-22);
    const standIn=i=>{
      const [side,row]=layout[i];
      return [clamp(drawing.width*.5+side*spread*(1+row*.22),22,maxX),clamp(top+row*step,22,maxY)];
    };
    const items=[];
    for (let i=0;i<6;i++) {
      const hanger=botanical.hangers[i];
      const [anchorX,anchorY,depth]=project(hanger.anchor);
      const artX=drawing.left-layer.left+anchorX,artY=drawing.top-layer.top+anchorY;
      const artStyle=giftArt[i].style;
      artStyle.left=`${artX}px`;artStyle.top=`${artY}px`;artStyle.zIndex=depth>=0?'2':'1';
      giftArt[i].dataset.hanger=`${artX.toFixed(2)},${artY.toFixed(2)}`;
      giftArt[i].dataset.branch=`${hanger.level}-${hanger.arm}`;
      giftArt[i].dataset.side=depth>=0?'front':'back';
      let [x,y]=small?standIn(i):[clamp(anchorX,22,maxX),clamp(anchorY+57,22,maxY)];
      items.push({i,depth,artX,artY,x,y});
    }
    // Branch projections can line up at some yaw angles. If two 44px touch
    // targets would overlap, fall back to the tidy two-column gift layout so
    // every gift stays reachable and hit-testable while the tree turns.
    const overlapping=items.some((a,ai)=>items.slice(ai+1).some(b=>Math.abs(a.x-b.x)<44&&Math.abs(a.y-b.y)<44));
    for (const item of items) {
      if (overlapping) [item.x,item.y]=standIn(item.i);
      const targetX=clamp(drawing.left-layer.left+item.x,22,Math.max(22,layer.width-22));
      const targetY=clamp(drawing.top-layer.top+item.y,22,Math.max(22,layer.height-22));
      const style=giftButtons[item.i].style;
      style.left=`${targetX}px`;style.top=`${targetY}px`;style.zIndex=item.depth>=0?'4':'3';
      giftButtons[item.i].dataset.side=item.depth>=0?'front':'back';
      const leader=giftLeaders[item.i];
      if (leader) {
        leader.setAttribute('x1',`${item.artX}`);
        leader.setAttribute('y1',`${item.artY+artHeight-6}`);
        leader.setAttribute('x2',`${targetX}`);
        leader.setAttribute('y2',`${targetY}`);
      }
    }
    giftLayer.dataset.treeShape=String(design.shape);
  }
  function positionKeepsakes() {
    if(!keepsakes?.childElementCount) return;
    const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
    const h=canvas.clientHeight, center=canvas.offsetLeft+canvas.clientWidth*.5;
    for(const el of keepsakes.children) {
      const [x,y,z]=pegs[+el.dataset.peg];
      const xx=x*cy+z*sy, zz=z*cy-x*sy, yy=y*cp-zz*sp, depth=zz*cp+y*sp;
      const scale=h*.2525*5.5/(5.5-depth);
      el.hidden=stage<3 || zz<-.05;
      el.style.left=`${center+xx*scale}px`;
      el.style.top=`${canvas.offsetTop+h*.505-yy*scale}px`;
      el.style.fontSize=`${clamp(scale*.21,14,36)}px`;
    }
  }
  function render(time, force = false) {
    if (disposed || lost || !design) return;
    if (!force && reduced.matches && !dirty && !geometryDirty) return;
    if (geometryDirty) {
      const start=performance.now(), key=[design.shape,design.species,design.foliage,design.frost].join(':');
      if (key!==botanicalKey) {
        const sampling = detail * (species[design.species].rows >= 5 ? .88 : 1);
        botanical=botanicalGeometry(design,sampling);botanicalKey=key;uploadBotanical();stats.foliageBuilds++;lastDensity=-1;
        stats.branches=botanical.branches;
        pegs=[.39,.62,.78,.49,.25].map((t,i)=>botanical.surface.support(design.shape===3?t*TAU*SPIRAL_TURNS+.13:[-.7,.9,-.2,1.42,.35][i],CROWN_TOP-t*CROWN_HEIGHT));
      }
      const wire=lightStrand(design,botanical.surface);
      const nextLightKey=[design.shape,design.species,design.lights].join(':');
      if(lightKey!==nextLightKey){
        lightKey=nextLightKey;lightMap=lightVolume(design,wire);
        if(gl) gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1024,32,0,gl.RGBA,gl.UNSIGNED_BYTE,lightMap);
      }
      solids=solidGeometry(design,botanical.surface,wire,botanical.needles);uploadSolids();
      stats.triangles=(botanical.mesh.byteLength+solids.mesh.byteLength)/60;
      points = geometry(design,wire); changedAt = time;
      stats.particles=points.length/10;stats.ledParticles=design.lights<6?LED_COUNT:0;stats.snowParticles=design.snow?130:0;
      upload(); geometryDirty = false;
      stats.geometryMs=Math.round((performance.now()-start)*10)/10;
    }
    if (lastDensity!==design.density) {
      const limit=153+(design.density-45)/55*102;stats.needles=0;
      for (let i=11;i<botanical.needles.length;i+=12) if (botanical.needles[i]<=limit) stats.needles++;
      lastDensity=design.density;
    }
    const age=(time-impulse)/1000;
    sway=!reduced.matches&&impulse&&age>=0&&age<1.6 ? kick*Math.sin(age*13)*Math.exp(-age*2.85):0;
    resize();
    // Anchors follow view/geometry/size changes; lights do not move their sockets.
    if (dirty || force) { positionGifts(); positionKeepsakes(); }
    let building = false;
    for (let i = 0; i < 6; i++) {
      const target = i <= stage ? 1 : 0;
      if (reduced.matches) reveal[i] = target;
      else if (Math.abs(reveal[i] - target) > .001) { reveal[i] += Math.sign(target - reveal[i]) * Math.min(.055, Math.abs(target - reveal[i])); building = true; }
    }
    const morph = reduced.matches ? 1 : smooth(clamp((time - changedAt) / 760));
    if (!force && reduced.matches && !dirty && !building) return;
    const drawStart=performance.now();
    if (gl) drawGL(time, morph); else drawCanvas(time, morph);
    viewOnly = false;
    if (!force && !reduced.matches) {
      const duration=performance.now()-drawStart;
      renderAverage=measuredFrames ? renderAverage*.95+duration*.05 : duration;
      measuredFrames++;
      // Conservative, one-way changes avoid rebuilding geometry or quality oscillation.
      if (measuredFrames>=60 && renderAverage>24) pixelLimit=1;
      if (measuredFrames>=90 && renderAverage>35) frameInterval=66;
      if (measuredFrames===1 || measuredFrames%30===0) {
        canvas.dataset.drawMs=renderAverage.toFixed(2);
        canvas.dataset.pixelLimit=String(pixelLimit);
        canvas.dataset.frameInterval=String(frameInterval);
      }
    } else if (canvas.dataset.drawMs===undefined || (!force && reduced.matches)) {
      // Reduced motion draws rarely; keep the debug fields populated and fresh.
      canvas.dataset.drawMs=(performance.now()-drawStart).toFixed(2);
      canvas.dataset.pixelLimit=String(pixelLimit);
      canvas.dataset.frameInterval=String(frameInterval);
    }
    stats.frames++; dirty = false;
    canvas.dataset.frames = String(stats.frames); canvas.dataset.drawCalls = String(stats.drawCalls);
    canvas.dataset.particles = String(stats.particles); canvas.dataset.stage = String(stage);
    canvas.dataset.ledParticles=String(stats.ledParticles);canvas.dataset.snowParticles=String(stats.snowParticles);
    canvas.dataset.needles=String(stats.needles);canvas.dataset.triangles=String(stats.triangles);canvas.dataset.branches=String(stats.branches);
    canvas.dataset.foliageBuilds=String(stats.foliageBuilds);canvas.dataset.geometryMs=String(stats.geometryMs);canvas.dataset.species=String(design.species);
    canvas.dataset.detail=String(detail);canvas.dataset.speciesCount=String(species.length);
  }
  function loop(time) {
    frame = 0;
    if (disposed || lost || document.hidden || !design) return;
    if (time - last > frameInterval) {
      last = time;
      // Auto-rotation only touches the view; while offscreen those frames are
      // deferred. Design/size/motion changes still draw once so state stays fresh.
      if (onScreen || (dirty && !viewOnly)) {
        const modal = document.querySelector('dialog[open] dialog[open],dialog.winter-panel[open]') || document.querySelector('dialog[open]');
        if (!modal || modal.contains(canvas)) render(time);
      }
    }
    schedule();
  }
  function schedule() {
    if (frame || disposed || lost || document.hidden) return;
    if (!onScreen && (viewOnly || !dirty)) return;
    if (reduced.matches && !dirty && !geometryDirty) return;
    frame = requestAnimationFrame(loop);
  }
  const motion = () => { viewOnly = false; dirty = true; schedule(); };
  const visibility = () => { if (document.hidden) { cancelAnimationFrame(frame); frame = 0; } else motion(); };
  const resizeGifts = () => { motion(); positionGifts(); };
  const observer = new ResizeObserver(resizeGifts);
  const keepsakeObserver = new MutationObserver(motion);
  if (keepsakes) keepsakeObserver.observe(keepsakes,{childList:true,subtree:true,attributes:true,attributeFilter:['data-peg']});
  observer.observe(canvas); if (giftLayer) observer.observe(giftLayer);
  window.addEventListener('resize', resizeGifts);
  const motionObserver = new MutationObserver(motion);
  motionObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-motion'] });
  document.addEventListener('visibilitychange', visibility);
  if (typeof IntersectionObserver === 'function') {
    screenObserver = new IntersectionObserver(entries => {
      const visible = entries.some(entry => entry.isIntersecting);
      if (visible === onScreen) return;
      onScreen = visible;
      if (onScreen) motion();
    }, { rootMargin: '120px' });
    screenObserver.observe(canvas);
  }
  const contextLost = e => { e.preventDefault(); lost = true; canvas.dataset.contextLost = 'true'; };
  const contextRestored = () => { lost = false; setupGL(); uploadBotanical(); geometryDirty = true; motion(); delete canvas.dataset.contextLost; };
  canvas.addEventListener('webglcontextlost', contextLost); canvas.addEventListener('webglcontextrestored', contextRestored);
  frame = requestAnimationFrame(loop);
  return {
    update(raw, nextStage) {
      const next = unpack(raw);
      if (stage !== nextStage) { stage = nextStage; dirty = true; }
      if (!design || ['shape', 'species', 'foliage', 'frost', 'accents', 'skirt', 'theme', 'lights', 'ornaments', 'count', 'garland', 'topper', 'base', 'snow'].some(k => next[k] !== design[k])) {
        // Coalesce range-input events into one geometry rebuild per rendered frame.
        geometryDirty = true;
      }
      design = next; motion();
    },
    view(y, p) {
      if (yaw === y && pitch === p) return;
      if(onScreen && Math.abs(y-yaw)>.035){kick=clamp((yaw-y)*3,-.36,.36);impulse=performance.now();}
      yaw=y;pitch=p;viewOnly=true;dirty=true;schedule();
    },
    stats() { return { ...stats }; },
    async save() {
      if (document.fonts) await Promise.race([document.fonts.ready, new Promise(resolve => setTimeout(resolve, 2500))]);
      if (disposed || lost) throw new Error('Phần xem cây đang khởi động lại. Hãy thử lại.');
      const time = performance.now();
      render(time, true);
      const image = document.createElement('canvas'); image.width = 1200; image.height = 1600;
      const c = image.getContext('2d');
      const background = c.createRadialGradient(600, 680, 10, 600, 700, 1000);
      background.addColorStop(0, '#1c4740'); background.addColorStop(.6, '#102d2c'); background.addColorStop(1, '#081b21');
      c.fillStyle = background; c.fillRect(0, 0, 1200, 1600);
      for (let i = 0; i < 100; i++) { c.globalAlpha = .12 + random(i) * .35; c.fillStyle = '#f6dcab'; c.beginPath(); c.arc(random(i + 7) * 1200, random(i + 12) * 1600, 1 + random(i + 4) * 2, 0, TAU); c.fill(); }
      c.globalAlpha = 1; c.textAlign = 'center'; c.fillStyle = '#dec69d'; c.font = '500 18px "Be Vietnam Pro"'; c.fillText('MỘT CÂY THÔNG, MỘT MÙA CỦA RIÊNG MÌNH', 600, 100);
      const treeWidth = 900, treeHeight = Math.round(treeWidth * 600 / 440);
      const originalSize = [canvas.width, canvas.height], originalReveal = [...reveal];
      try {
        // Render the finished tree at print resolution even when its live preview is tiny.
        canvas.width = treeWidth; canvas.height = treeHeight; reveal.fill(1);
        if (gl) drawGL(time, 1); else drawCanvas(time, 1);
        c.drawImage(canvas, (1200 - treeWidth) / 2, 180 + (1150 - treeHeight) / 2, treeWidth, treeHeight);
      } finally {
        [canvas.width, canvas.height] = originalSize;
        reveal.splice(0, 6, ...originalReveal);
        dirty = true; render(time, true);
      }
      c.fillStyle = '#ffedca'; c.font = '52px "Pattaya"'; c.fillText(design.name, 600, 1430, 1040);
      c.fillStyle = '#9db6a9'; c.font = '400 18px "Be Vietnam Pro"'; c.fillText('Decor my tree · Made with Tiny', 600, 1500);
      const blob = await new Promise(resolve => image.toBlob(resolve, 'image/png'));
      if (!blob) throw new Error('Chưa tạo được ảnh cây. Hãy thử lại.');
      const url = URL.createObjectURL(blob), a = document.createElement('a'); a.href = url; a.download = 'cay-thong-cua-minh.png'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 5000);
    },
    destroy() {
      viewport?.removeEventListener('pointerdown',touch);
      if(gl && !lost) gl.deleteTexture(lightTexture);
      disposed = true; cancelAnimationFrame(frame); observer.disconnect(); screenObserver?.disconnect(); keepsakeObserver.disconnect(); motionObserver.disconnect(); window.removeEventListener('resize', resizeGifts); document.removeEventListener('visibilitychange', visibility);
      canvas.removeEventListener('webglcontextlost', contextLost); canvas.removeEventListener('webglcontextrestored', contextRestored);
      if (gl && !lost) { gl.deleteBuffer(buffer); gl.deleteBuffer(meshBuffer); gl.deleteBuffer(solidBuffer); gl.deleteProgram(program); gl.deleteProgram(meshProgram); gl.getExtension('WEBGL_lose_context')?.loseContext(); }
    },
  };
}

export function updateTreeScene(scene, design, stage) { scene.update(design, stage); }
export function viewTreeScene(scene, yaw, pitch) { scene.view(yaw, pitch); }
export function destroyTreeScene(scene) { scene.destroy(); }
export function saveTreeScene(scene) { return scene.save(); }
