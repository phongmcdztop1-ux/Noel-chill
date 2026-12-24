/* Noël — snowman body parts: ground, three lumpy snowballs, coal face, buttons, arms.
 * Placed with BODY_LAYOUT; helpers come from snowman-geometry.js.
 */
import {
  BODY_LAYOUT, MeshBuilder, addCylinder, addSphere, addTorus, color, makePart,
} from './snowman-geometry.js';

const COAL = '#191c24', COAL_SHADE = '#05070b';
const TWIG = '#74492a', TWIG_DARK = '#3d2413', TWIG_LIGHT = '#8a5e37';
const MITTEN = '#de3042', MITTEN_SHADE = '#92182a';
const ICE = ['#a9f2ff', '#cdf9ff', '#86e5ff', '#e2fcff'];

const fract = x => x - Math.floor(x);
const rnd = n => fract(Math.sin(n * 127.1 + 311.7) * 43758.5453);
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
/* Front (+z) surface of sphere c=[cx,cy,cz], radius r, at world x,y. */
const onSurface = (c, r, x, y) => c[2] + Math.sqrt(Math.max(0, r * r - (x - c[0]) ** 2 - (y - c[1]) ** 2));
/* Height of the flattened ground mound (cy .04, ry .18, r 2.6) at radius rho. */
const groundY = rho => 0.04 + 0.18 * Math.sqrt(Math.max(0, 1 - (rho / 2.6) ** 2));
/* Intersection circle of two vertically stacked spheres. */
function seamY(ly, lr, uy, ur) {
  const d = uy - ly, t = (lr * lr - ur * ur + d * d) / (2 * d);
  return { y: ly + t, rho: Math.sqrt(Math.max(0, lr * lr - t * t)) };
}
/* Faceted emissive ice octahedron: flat normals, per-face flicker, outward CCW winding. */
function addCrystal(mb, x, y, z, rx, ry, rz, hex, glow, twist) {
  const c = color(hex), cs = Math.cos(twist), sn = Math.sin(twist);
  const v = [[0, ry, 0], [rx, 0, 0], [0, 0, rz], [-rx, 0, 0], [0, 0, -rz], [0, -ry, 0]]
    .map(([px, py, pz]) => [x + px * cs + pz * sn, y + py, z + pz * cs - px * sn]);
  const faces = [[0, 1, 2], [0, 2, 3], [0, 3, 4], [0, 4, 1], [5, 2, 1], [5, 3, 2], [5, 4, 3], [5, 1, 4]];
  let k = 0;
  faces.forEach(([ia, ib, ic], fi) => {
    const A = v[ia];
    let B = v[ib], C = v[ic];
    let n = cross(sub(B, A), sub(C, A));
    const out = [(A[0] + B[0] + C[0]) / 3 - x, (A[1] + B[1] + C[1]) / 3 - y, (A[2] + B[2] + C[2]) / 3 - z];
    if (dot(n, out) < 0) { const sw = B; B = C; C = sw; n = cross(sub(B, A), sub(C, A)); }
    const u = unit(n), f = 0.72 + 0.38 * rnd(fi * 5.3 + x * 17.1 + z * 9.7);
    const col = [Math.min(1, c[0] * f + 0.06), Math.min(1, c[1] * f + 0.06), Math.min(1, c[2] * f + 0.06), glow];
    for (const P of [A, B, C]) mb.add(P, u, col);
    mb.tri(k, k + 1, k + 2);
    k += 3;
  });
}
/* Tapered wooden segment chain with rounded joints (twig arms). */
function addBranch(mb, pts, rads, hex, hex2, sides = 7) {
  for (let i = 0; i < pts.length - 1; i++) {
    addCylinder(mb, { a: pts[i], b: pts[i + 1], r1: rads[i], r2: rads[i + 1], sides, caps: true, color: i % 2 ? hex2 : hex, color2: hex2 });
    if (i > 0) addSphere(mb, { cx: pts[i][0], cy: pts[i][1], cz: pts[i][2], r: rads[i] * 1.14, rings: 7, sectors: 9, color: hex, shade: hex2 });
  }
  const t = pts[pts.length - 1], tr = rads[rads.length - 1] * 1.2;
  addSphere(mb, { cx: t[0], cy: t[1], cz: t[2], r: tr, rings: 7, sectors: 9, color: hex, shade: hex2 });
}
export function buildBodyParts(config = {}) {
  const cfg = config || {};
  const layout = BODY_LAYOUT[cfg.body] || BODY_LAYOUT.classic;
  const armMode = cfg.arms === 'curved' || cfg.arms === 'mittens' ? cfg.arms : 'twig';
  const B = layout.body, M = layout.mid, H = layout.head;
  const [bx, by, bz, br] = B, [mx, my, mz, mr] = M, [hx, hy, hz, hr] = H;
  const sc = br / 0.95, parts = [];
  const push = (name, order, mb) => parts.push(makePart(name, order, mb));
  const SNOW_SHADE = '#8fb0d4';

  /* Ground mound: wide flattened noisy ellipsoid. */
  let mb = new MeshBuilder();
  addSphere(mb, { cx: 0, cy: 0.04, cz: 0, r: 2.6, sy: 0.18 / 2.6, rings: 16, sectors: 44, color: '#eef5ff', shade: '#a9c6e6', noise: 0.03, seed: 7 });
  push('ground', 0, mb);

  /* Lumpy drifts / hummocks ringing the base. */
  mb = new MeshBuilder();
  [[0.38, 0.62, 0.17, 0.50], [1.42, 0.52, 0.13, 0.56], [2.52, 0.58, 0.16, 0.52], [3.62, 0.64, 0.15, 0.50], [4.70, 0.55, 0.18, 0.58], [5.66, 0.46, 0.12, 0.44]]
    .forEach(([ang, rx0, ry0, rz0], i) => {
      const rx = rx0 * sc, ry = ry0 * sc, rz = rz0 * sc, rho = br * 0.86 + rx * 0.5;
      addSphere(mb, { cx: Math.sin(ang) * rho, cy: groundY(rho) + ry * 0.08, cz: Math.cos(ang) * rho, r: rx, sy: ry / rx, sz: rz / rx, rings: 10, sectors: 16, noise: 0.12, seed: 210 + i * 7, color: i % 2 ? '#f2f8ff' : '#e9f3ff', shade: '#a9c5e4' });
    });
  push('mound-ring', 0.02, mb);

  /* Clumps become their own parts so the assembly can stagger them. */
  let clumpIndex = 0;
  function clumps(defs) {
    for (const d of defs) {
      const cm = new MeshBuilder(), i = clumpIndex++;
      addSphere(cm, { cx: d.x, cy: d.y, cz: d.z, r: d.r, sy: d.sy, sz: d.sz, rings: 9, sectors: 12, noise: d.noise, seed: 300 + i * 17, color: d.hex, shade: SNOW_SHADE });
      push(`clump-${i}`, d.order, cm);
    }
  }
  /* Three separate lumpy snowballs (high-res UV spheres), clumps tucked at seams. */
  const seamBM = seamY(by, br, my, mr), seamNH = seamY(my, mr, hy, hr);
  mb = new MeshBuilder();
  addSphere(mb, { cx: bx, cy: by, cz: bz, r: br, rings: 30, sectors: 46, color: '#f6faff', shade: '#86a8ce', noise: 0.036, seed: 23 });
  push('snow-base', 0.08, mb);
  clumps([-2.65, -1.78, -0.85, 0.05, 0.62, 1.66, 2.72].map((ang, i) => {
    const r = sc * (0.105 + 0.045 * rnd(i + 13)), rho = br * 0.745 + r * 0.25;
    return { x: Math.sin(ang) * rho, y: by - br * 0.67 + rnd(i + 61) * 0.05 * sc, z: Math.cos(ang) * rho, r, sy: 0.78 + 0.2 * rnd(i + 5), sz: 0.9 + 0.25 * rnd(i + 9), order: 0.094 + i * 0.01, noise: 0.17, hex: i % 2 ? '#eef6ff' : '#f7fbff' };
  }));

  mb = new MeshBuilder();
  addSphere(mb, { cx: mx, cy: my, cz: mz, r: mr, rings: 28, sectors: 42, color: '#fbfdff', shade: '#90afd2', noise: 0.034, seed: 41 });
  push('snow-mid', 0.16, mb);
  clumps([-2.4, -1.35, -0.52, 0.6, 1.42, 2.35].map((ang, i) => {
    const r = sc * (0.095 + 0.04 * rnd(i + 29)), rho = seamBM.rho + r * 0.12;
    return { x: Math.sin(ang) * rho, y: seamBM.y + (rnd(i + 33) - 0.5) * 0.07 * sc, z: Math.cos(ang) * rho, r, sy: 0.82 + 0.18 * rnd(i + 44), sz: 0.95 + 0.2 * rnd(i + 51), order: 0.171 + i * 0.0075, noise: 0.18, hex: i % 2 ? '#f8fcff' : '#edf5ff' };
  }));
  mb = new MeshBuilder();
  addSphere(mb, { cx: hx, cy: hy, cz: hz, r: hr, rings: 26, sectors: 40, color: '#fffdf8', shade: '#98b5d6', noise: 0.034, seed: 59 });
  push('snow-head', 0.24, mb);
  clumps([-1.5, 1.35, 2.78].map((ang, i) => {
    const r = sc * (0.07 + 0.028 * rnd(i + 71)), rho = seamNH.rho + r * 0.1;
    return { x: Math.sin(ang) * rho, y: seamNH.y + (rnd(i + 73) - 0.3) * 0.06 * sc, z: Math.cos(ang) * rho, r, sy: 0.84, sz: 0.95 + 0.15 * rnd(i + 77), order: 0.25 + i * 0.008, noise: 0.16, hex: '#f6fbff' };
  }));

  /* Four glossy coal buttons down the front of the mid ball, on the sphere surface. */
  [0.46, 0.17, -0.12, -0.41].forEach((off, i) => {
    const y = my + mr * off, r = mr * (0.09 - 0.006 * i), z = onSurface(M, mr, mx, y) - r * 0.16;
    const bm = new MeshBuilder();
    addSphere(bm, { cx: mx, cy: y, cz: z, r, sx: 1.04, sy: 0.98, sz: 0.68, rings: 12, sectors: 16, color: COAL, shade: COAL_SHADE, noise: 0.02, seed: 540 + i });
    addSphere(bm, { cx: mx - r * 0.3, cy: y + r * 0.3, cz: z + r * 0.56, r: r * 0.24, rings: 7, sectors: 9, color: '#cfe2f6', shade: '#8fa8c4', emissive: 0.35 });
    push(`button-${i}`, 0.274 + i * 0.007, bm);
  });
  /* Coal eyes with bright glints, hugging the front of the head near +-22deg. */
  const eyeR = hr * 0.152, eyeY = hy + hr * 0.13, eyes = [];
  [-1, 1].forEach((side, i) => {
    const ex = hx + side * hr * 0.375, ez = onSurface(H, hr, ex, eyeY) - eyeR * 0.22;
    eyes.push([ex, eyeY, ez]);
    const em = new MeshBuilder();
    addSphere(em, { cx: ex, cy: eyeY, cz: ez, r: eyeR, rings: 14, sectors: 18, color: '#1b1e26', shade: '#05070b', noise: 0.02, seed: 501 + i });
    push(side < 0 ? 'eye-left' : 'eye-right', 0.3 + i * 0.002, em);
  });
  eyes.forEach(([ex, ey, ez], i) => {
    const gm = new MeshBuilder();
    addSphere(gm, { cx: ex - eyeR * 0.3, cy: ey + eyeR * 0.32, cz: ez + eyeR * 0.72, r: eyeR * 0.27, rings: 8, sectors: 10, color: '#ffffff', shade: '#dff3ff', emissive: 0.95 });
    push(i === 0 ? 'glint-left' : 'glint-right', 0.336 + i * 0.002, gm);
  });

  /* Five coal dots along a smile arc on the lower front of the head. */
  for (let i = 0; i < 5; i++) {
    const u = (i - 2) / 2, x = hx + u * hr * 0.31, y = hy - hr * (0.335 - 0.085 * u * u);
    const r = hr * (0.058 + 0.008 * (1 - Math.abs(u))), z = onSurface(H, hr, x, y) - r * 0.18;
    const sm = new MeshBuilder();
    addSphere(sm, { cx: x, cy: y, cz: z, r, rings: 9, sectors: 12, color: '#1a1d25', shade: COAL_SHADE, noise: 0.03, seed: 520 + i });
    push(`smile-${i}`, 0.308 + i * 0.002, sm);
  }
  /* Curved 6-segment carrot nose drooping from the face, with dark ring joints + green stem. */
  mb = new MeshBuilder();
  const nY = hy - hr * 0.04, nZ = onSurface(H, hr, hx, nY) - hr * 0.03;
  const nLen = hr * 0.95, nR = hr * 0.165, np = [], nr = [];
  for (let i = 0; i <= 6; i++) {
    const t = i / 6;
    np.push([hx + hr * 0.05 * t * t, nY - nLen * (0.015 + 0.16 * t * t), nZ + nLen * t]);
    nr.push(Math.max(0.005 * hr, nR * (1 - t) ** 1.12 * (1 + 0.08 * Math.sin(t * Math.PI))));
  }
  const orange = ['#ff9d2e', '#f68d1f', '#ffa53a', '#ef8117', '#fb9628', '#f2861c'];
  for (let i = 0; i < 6; i++) {
    addCylinder(mb, { a: np[i], b: np[i + 1], r1: nr[i], r2: nr[i + 1], sides: 12, caps: true, color: orange[i], color2: i % 2 ? '#d96c10' : '#e2791a' });
    if (i > 0) addTorus(mb, { cx: np[i][0], cy: np[i][1], cz: np[i][2], R: nr[i] * 0.93, r: nr[i] * 0.12, axis: 'z', tubular: 6, radial: 14, color: '#b3570a' });
  }
  const capR = nR * 0.62;
  addSphere(mb, { cx: hx - nR * 0.15, cy: nY + nR * 0.94, cz: nZ + nR * 0.08, r: capR, sx: 1.05, sy: 0.72, sz: 0.95, rings: 10, sectors: 14, color: '#3c8f3c', shade: '#1c5a2a', noise: 0.06, seed: 611 });
  addSphere(mb, { cx: hx + nR * 0.42, cy: nY + nR * 0.8, cz: nZ + nR * 0.2, r: capR * 0.62, sx: 1.15, sy: 0.7, sz: 0.9, rings: 8, sectors: 12, color: '#4ea344', shade: '#22652f' });
  push('carrot-nose', 0.322, mb);
  /* Arms: twig / curved branching wood, or red mittens with ribbed cream cuffs. */
  const twigSets = {
    twig: {
      offs: [[0.42, 0.16, 0.06], [0.80, 0.30, 0.10], [1.14, 0.35, 0.03], [1.35, 0.50, -0.04]],
      rads: [0.088, 0.070, 0.054, 0.038, 0.024],
      forks: [
        [1, [[0.07, 0.25, -0.11], [0.17, 0.43, -0.19]], 0.036],
        [2, [[0.15, 0.22, 0.09], [0.29, 0.35, 0.15]], 0.032],
        [3, [[0.05, 0.21, 0.09], [0.11, 0.37, 0.17]], 0.030],
      ],
    },
    curved: {
      offs: [[0.30, 0.25, 0.03], [0.58, 0.43, 0.05], [0.84, 0.50, 0.03], [1.06, 0.44, -0.02], [1.18, 0.34, -0.06]],
      rads: [0.088, 0.074, 0.060, 0.047, 0.034, 0.022],
      forks: [
        [1, [[0.02, 0.24, -0.08], [0.06, 0.42, -0.14]], 0.036],
        [2, [[0.10, 0.22, -0.10], [0.22, 0.34, -0.16]], 0.032],
        [4, [[0.16, 0.18, 0.10], [0.30, 0.26, 0.18]], 0.028],
      ],
    },
  };

  for (const side of [-1, 1]) {
    const tag = side < 0 ? 'left' : 'right';
    const S = [mx + side * mr * 0.92, my + 0.1, mz];
    if (armMode === 'mittens') {
      const dir = unit([side * 0.92, 0.16, 0.10]), ra = mr * 0.15;
      const W = [S[0] + dir[0] * mr * 0.82, S[1] + dir[1] * mr * 0.82, S[2] + dir[2] * mr * 0.82];
      const along = (P, d) => [P[0] + dir[0] * d, P[1] + dir[1] * d, P[2] + dir[2] * d];
      const mm = new MeshBuilder();
      addCylinder(mm, { a: S, b: W, r1: ra, r2: ra, sides: 14, caps: true, color: MITTEN, color2: '#c02539' });
      addSphere(mm, { cx: S[0], cy: S[1], cz: S[2], r: ra * 1.02, rings: 10, sectors: 14, color: MITTEN, shade: MITTEN_SHADE });
      addSphere(mm, { cx: W[0], cy: W[1], cz: W[2], r: ra * 1.02, rings: 10, sectors: 14, color: MITTEN, shade: MITTEN_SHADE });
      for (let k = 0; k < 3; k++) {
        const a = along(W, (-0.35 + k * 0.48) * ra), b = along(W, (0.17 + k * 0.48) * ra), rr = ra * (k === 1 ? 1.36 : 1.3);
        addCylinder(mm, { a, b, r1: rr, r2: rr, sides: 14, caps: true, color: k % 2 ? '#f2e0c0' : '#fbf0da', color2: '#d6bc94' });
      }
      const hC = along(W, ra * 2.1), rh = ra * 1.32;
      addSphere(mm, { cx: hC[0], cy: hC[1], cz: hC[2], r: rh, sx: 1.32, sy: 1.02, sz: 0.94, rings: 16, sectors: 20, color: MITTEN, shade: MITTEN_SHADE, noise: 0.025, seed: 700 + side });
      addSphere(mm, { cx: hC[0] - side * rh * 0.28, cy: hC[1] + rh * 0.76, cz: hC[2] + rh * 0.34, r: rh * 0.5, sx: 0.95, sy: 1.15, rings: 10, sectors: 14, color: MITTEN, shade: MITTEN_SHADE });
      push(`arm-${tag}`, side < 0 ? 0.38 : 0.386, mm);
      continue;
    }
    const set = twigSets[armMode];
    const pts = [S, ...set.offs.map(([dx, dy, dz]) => [S[0] + side * dx * mr, S[1] + dy * mr, S[2] + dz * mr])];
    const rads = set.rads.map(r => r * mr);
    mb = new MeshBuilder();
    addBranch(mb, pts, rads, TWIG, TWIG_DARK, 7);
    push(`arm-${tag}`, side < 0 ? 0.38 : 0.386, mb);
    set.forks.forEach(([ai, rels, rb], j) => {
      const A = pts[ai], fm = new MeshBuilder();
      const bp = [A, ...rels.map(([dx, dy, dz]) => [A[0] + side * dx * mr, A[1] + dy * mr, A[2] + dz * mr])];
      addBranch(fm, bp, [rb, rb * 0.56, rb * 0.24].map(r => r * mr), TWIG_LIGHT, TWIG_DARK, 6);
      if (j === 1) {
        const m1 = bp[1], fe = [m1[0] + side * 0.11 * mr, m1[1] + 0.11 * mr, m1[2] - 0.05 * mr];
        addBranch(fm, [m1, fe], [rb * mr * 0.42, rb * mr * 0.14], TWIG, TWIG_DARK, 5);
      }
      push(`arm-${tag}-twig-${j}`, 0.398 + j * 0.008 + (side > 0 ? 0.002 : 0), fm);
    });
  }
  /* Emissive ice crystals: 11 on the outer ground ring + 3 sprouting from the base snowball. */
  const gems = [
    [0.30, 2.02, 0.080, 0.185, 0.080, 0.55, 0.78], [-0.58, 2.20, 0.072, 0.160, 0.070, 0.25, 0.72],
    [0.94, 2.24, 0.066, 0.145, 0.062, 0.95, 0.80], [-1.14, 1.98, 0.062, 0.130, 0.058, 1.45, 0.68],
    [1.88, 2.28, 0.068, 0.155, 0.064, 0.35, 0.76], [-2.02, 2.12, 0.074, 0.140, 0.068, 0.75, 0.74],
    [0.12, 2.26, 0.056, 0.120, 0.052, 0.20, 0.80], [2.74, 2.30, 0.068, 0.150, 0.064, 1.10, 0.70],
    [-3.02, 2.06, 0.066, 0.140, 0.062, 0.50, 0.72], [1.32, 2.02, 0.060, 0.135, 0.056, 1.75, 0.74],
    [-0.24, 1.92, 0.052, 0.110, 0.050, 0.85, 0.82],
  ];
  let iceIndex = 0;
  for (const [ang, rho, rx, ry, rz, tw, glow] of gems) {
    const gm = new MeshBuilder();
    addCrystal(gm, Math.sin(ang) * rho, groundY(rho) + ry * 0.42, Math.cos(ang) * rho, rx, ry, rz, ICE[iceIndex % ICE.length], glow, tw);
    push(`ice-${iceIndex}`, 0.446 + iceIndex * 0.0017, gm);
    iceIndex++;
  }
  for (const [ang, rx0, ry0, rz0, tw] of [[-1.12, 0.062, 0.145, 0.058, 0.4], [1.2, 0.055, 0.125, 0.052, 1.0], [0.28, 0.050, 0.115, 0.048, 0.7]]) {
    const rx = rx0 * sc, ry = ry0 * sc, rz = rz0 * sc, rho = br * 0.98 + ry * 0.3;
    const gm = new MeshBuilder();
    addCrystal(gm, Math.sin(ang) * rho, by - br * 0.2 + ry * 0.2, Math.cos(ang) * rho, rx, ry, rz, ICE[iceIndex % ICE.length], 0.82, tw);
    push(`ice-${iceIndex}`, 0.446 + iceIndex * 0.0017, gm);
    iceIndex++;
  }

  return parts;
}
