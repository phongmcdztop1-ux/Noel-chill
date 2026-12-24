// Snowman outfit parts: scarf, six hats and configurable extras.
// Geometry API comes from ./snowman-geometry.js (see docs/SNOWMAN-ENGINE-CONTRACT.md).
import {
  BODY_LAYOUT, color, MeshBuilder, addSphere, addCylinder, addTorus, addBox, addOctahedron, makePart,
} from './snowman-geometry.js';
const RAINBOW = ['#ff4d4d', '#ff9f1c', '#ffd93d', '#3ddc84', '#2ec4b6', '#3a86ff', '#8338ec'];
const SCARVES = {
  crimson: { main: '#c41f3d', light: '#f0526b', dark: '#7d0f27', stripe: '#ffd7a0', ribbon: '#f0b64a', cuff: '#f7ead6', pom: '#fff3e2' },
  emerald: { main: '#0f8f63', light: '#3fd6a0', dark: '#07563c', stripe: '#ffe08a', ribbon: '#f2c45a', cuff: '#f7ead6', pom: '#fff3e2' },
  gold: { main: '#d99a22', light: '#ffd166', dark: '#8c5c10', stripe: '#b5223c', ribbon: '#b5223c', cuff: '#fbf0de', pom: '#fff6ea' },
  violet: { main: '#6d3bd0', light: '#a883f8', dark: '#42208e', stripe: '#ffd27d', ribbon: '#f2c45a', cuff: '#f7ead6', pom: '#fff3e2' },
  ice: { main: '#3aa6dc', light: '#a5e6ff', dark: '#1f6ea8', stripe: '#ffffff', ribbon: '#e8f6ff', cuff: '#f4fbff', pom: '#ffffff' },
  rainbow: { main: '#ff5a5f', light: '#ffd93d', dark: '#6a3bdc', stripe: '#3ddc84', ribbon: '#ff9f1c', cuff: '#fff6e6', pom: '#ffffff', bands: RAINBOW },
};
const P = {
  snow: '#f6fbff', snowShade: '#b7d6f0', coal: '#191a24',
  gold: '#efb93c', goldHi: '#ffe08a', goldDark: '#9c6a17', brass: '#c9963c',
  iron: '#2b2833', ironHi: '#4f4a60', wood: '#8a5a34', woodLight: '#b9824c', woodDark: '#5b3620',
  straw: '#e3b355', strawDark: '#a9792c', strawLight: '#f6da8e', red: '#c81f3c', redHi: '#f04a62', redDark: '#7d0f27',
  cream: '#f5ead6', creamShade: '#d8c3a3', orange: '#f39a1e', orangeHi: '#ffc04d',
  cocoa: '#5a2f1d', cocoaHi: '#8b4a2a', marsh: '#fff6e8', leaf: '#1f8a4c', leafHi: '#49b774', leafDark: '#0e4d2b',
  berry: '#d61f3c', berryHi: '#ff5d6e', ruby: '#ff2f58', emerald: '#1fe0a0', sapphire: '#3d8bff', amethyst: '#b06bff', topaz: '#ffcb45',
};
function part(name, order, build) {
  const mb = new MeshBuilder();
  build(mb);
  return makePart(name, order, mb);
}
// ---------------------------------------------------------------- scarf
function buildScarf(cfg, L, S) {
  const Rm = L.mid[3], my = L.mid[1];
  const hy = L.head[1], Rh = L.head[3];
  const cy = hy - Rh * 0.78;
  const R = Rm * 0.88, tube = Rm * 0.17;
  const out = [];
  out.push(part('scarf-wrap', 0.58, mb => {
    addTorus(mb, { cx: 0, cy, cz: 0, R, r: tube * 0.92, tubular: 12, radial: 36, color: S.dark });
    if (S.bands) {
      /* Seven snug colour bands (red → violet) stacked around the neck. */
      const offs = [-3, -2, -1, 0, 1, 2, 3], fac = [0.972, 0.988, 1.0, 1.032, 1.0, 0.988, 0.972];
      for (let k = 0; k < offs.length; k++) {
        addTorus(mb, { cx: 0, cy: cy + offs[k] * tube * 0.49, cz: 0, R: R * fac[k], r: tube * 0.52, tubular: 10, radial: 36, color: S.bands[k % S.bands.length] });
      }
    } else {
      const rings = [[-2, 0.975, S.dark], [-1, 0.995, S.main], [0, 1.03, S.stripe], [1, 0.995, S.light], [2, 0.97, S.main]];
      for (const [k, rr, hex] of rings) {
        addTorus(mb, { cx: 0, cy: cy + k * tube * 0.62, cz: 0, R: R * rr, r: tube * 0.58, tubular: 10, radial: 36, color: hex });
      }
    }
  }));
  const surfZ = (x, y) => {
    const q = Rm * Rm - x * x - (y - my) * (y - my);
    return q > 0 ? Math.sqrt(q) : 0;
  };
  const n = 6, x0 = -Rm * 0.40, yTop = cy - tube * 0.5, yBot = my - Rm * 0.64;
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, x = x0 - Rm * 0.10 * t * t, y = yTop + (yBot - yTop) * t;
    pts.push([x, y, surfZ(x, y) + Rm * 0.085]);
  }
  out.push(part('scarf-tail', 0.62, mb => {
    const bands = S.bands;
    addSphere(mb, { cx: pts[0][0], cy: pts[0][1] + Rm * 0.02, cz: pts[0][2] - Rm * 0.01, r: Rm * 0.15, sx: 1.15, sy: 0.9, sz: 0.8, rings: 10, sectors: 18, color: bands ? bands[0] : S.main, shade: S.dark });
    const cols = bands
      ? [bands[0], bands[1], bands[2], bands[3], bands[4], bands[5]]
      : [S.main, S.main, S.stripe, S.main, S.light, S.main];
    for (let i = 0; i < n; i++) {
      const a = pts[i], b = pts[i + 1];
      const px = (a[0] + b[0]) / 2, py = (a[1] + b[1]) / 2, pz = (a[2] + b[2]) / 2;
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const w = Rm * 0.155 * (1 + 0.08 * i / n);
      addSphere(mb, { cx: px, cy: py, cz: pz, r: w, sx: 1, sy: (len * 0.62) / w, sz: (Rm * 0.078) / w, rings: 10, sectors: 18, color: cols[i], shade: bands ? bands[Math.max(0, i - 1)] : S.dark });
      for (let k = -1; k <= 1; k++) {
        addSphere(mb, { cx: px + k * w * 0.52, cy: py, cz: pz + Rm * 0.06, r: w * 0.25, sx: 1, sy: (len * 0.66) / (w * 0.25), sz: 0.8, rings: 6, sectors: 8, color: bands ? bands[(i + 1 + k + 7) % 7] : (i === 2 || i === 4 ? S.light : cols[i]), shade: S.dark, noise: 0.05, seed: i * 5 + k + 3 });
      }
    }
  }));
  const xb = x0 - Rm * 0.10, wb = Rm * 0.165;
  for (let i = 0; i < 4; i++) {
    const fx = xb + (i - 1.5) * wb * 0.62, fz = surfZ(fx, yBot) + Rm * 0.085;
    const fy = yBot + Rm * 0.03, len = Rm * (0.20 + 0.035 * ((i * 7) % 3));
    const hex = S.bands ? S.bands[(i * 2) % S.bands.length] : (i % 2 ? S.light : S.stripe);
    const tipHex = S.bands ? S.bands[(i * 2 + 1) % S.bands.length] : (i % 2 ? S.dark : S.main);
    out.push(part('scarf-fringe-' + i, 0.664 + i * 0.002, mb => {
      addCylinder(mb, { a: [fx - wb * 0.12, fy, fz], b: [fx - wb * 0.22, fy - len, fz + Rm * 0.015], r1: Rm * 0.022, r2: Rm * 0.034, sides: 7, caps: true, color: hex });
      addCylinder(mb, { a: [fx + wb * 0.12, fy, fz], b: [fx + wb * 0.20, fy - len * 0.9, fz + Rm * 0.012], r1: Rm * 0.022, r2: Rm * 0.034, sides: 7, caps: true, color: hex });
      addSphere(mb, { cx: fx, cy: fy - len * 0.55, cz: fz + Rm * 0.02, r: Rm * 0.045, sx: 1.1, sy: 1.4, sz: 0.75, rings: 7, sectors: 10, color: tipHex });
    }));
  }
  return out;
}
// ---------------------------------------------------------------- hats
function buildTopHat(L, S) {
  const Rh = L.head[3], hy = L.head[1], yB = hy + Rh * 0.68;
  const yC0 = yB + Rh * 0.04, yC1 = yB + Rh * 0.78, r0 = Rh * 0.80, r1 = Rh * 0.90;
  const rad = yy => r0 + (r1 - r0) * ((yy - yC0) / (yC1 - yC0));
  const out = [];
  out.push(part('hat-top-brim', 0.72, mb => {
    addCylinder(mb, { a: [0, yB - Rh * 0.06, 0], b: [0, yB + Rh * 0.035, 0], r1: Rh * 1.22, r2: Rh * 1.32, sides: 36, caps: true, color: '#211a33', color2: '#3a2d5c' });
    addTorus(mb, { cx: 0, cy: yB + Rh * 0.01, cz: 0, R: Rh * 1.30, r: Rh * 0.055, tubular: 10, radial: 40, color: '#32264f' });
    addTorus(mb, { cx: 0, cy: yB - Rh * 0.05, cz: 0, R: Rh * 1.24, r: Rh * 0.03, tubular: 8, radial: 40, color: '#191326' });
    addSphere(mb, { cx: -Rh * 0.76, cy: yB + Rh * 0.075, cz: Rh * 0.18, r: Rh * 0.21, sx: 1.25, sy: 0.34, sz: 0.95, rings: 8, sectors: 16, color: P.snow, shade: P.snowShade, noise: 0.07, seed: 31 });
    addSphere(mb, { cx: Rh * 0.42, cy: yB + Rh * 0.075, cz: -Rh * 0.72, r: Rh * 0.19, sx: 1.3, sy: 0.32, sz: 1.05, rings: 8, sectors: 16, color: P.snow, shade: P.snowShade, noise: 0.07, seed: 32 });
  }));
  out.push(part('hat-top-crown', 0.74, mb => {
    addCylinder(mb, { a: [0, yC0, 0], b: [0, yC1, 0], r1: r0, r2: r1, sides: 36, caps: true, color: '#291f40', color2: '#483672' });
    addTorus(mb, { cx: 0, cy: yC1 - Rh * 0.01, cz: 0, R: r1, r: Rh * 0.045, tubular: 8, radial: 36, color: '#5a4688' });
    addSphere(mb, { cx: 0, cy: yC1, cz: 0, r: r1, sx: 1, sy: 0.09, sz: 1, rings: 10, sectors: 36, color: '#3c2d60', shade: '#241b3a' });
    addSphere(mb, { cx: Rh * 0.20, cy: yC1 + Rh * 0.095, cz: Rh * 0.10, r: Rh * 0.34, sx: 1.25, sy: 0.30, sz: 1.10, rings: 8, sectors: 16, color: P.snow, shade: P.snowShade, noise: 0.07, seed: 33 });
    addSphere(mb, { cx: -Rh * 0.34, cy: yC1 + Rh * 0.08, cz: -Rh * 0.22, r: Rh * 0.27, sx: 1.2, sy: 0.30, sz: 1.0, rings: 8, sectors: 16, color: P.snow, shade: P.snowShade, noise: 0.07, seed: 34 });
  }));
  out.push(part('hat-top-trim', 0.80, mb => {
    const y1 = yC0 + Rh * 0.05, y2 = yC0 + Rh * 0.235, yc = (y1 + y2) / 2;
    addCylinder(mb, { a: [0, y1, 0], b: [0, y2, 0], r1: rad(y1) + Rh * 0.025, r2: rad(y2) + Rh * 0.025, sides: 36, caps: true, color: S.ribbon });
    const bz = rad(yc) + Rh * 0.03;
    addTorus(mb, { cx: 0, cy: yc, cz: bz, R: Rh * 0.088, r: Rh * 0.026, axis: 'z', tubular: 12, radial: 24, color: P.gold, emissive: 0.3 });
    addBox(mb, { cx: 0, cy: yc, cz: bz + Rh * 0.004, w: Rh * 0.036, h: Rh * 0.17, d: Rh * 0.036, color: P.goldHi, emissive: 0.28 });
    addBox(mb, { cx: 0, cy: yc, cz: bz + Rh * 0.02, w: Rh * 0.135, h: Rh * 0.026, d: Rh * 0.024, color: P.goldHi, emissive: 0.35 });
  }));
  return out;
}
function buildBeanie(L, S) {
  const Rh = L.head[3], hy = L.head[1], yB = hy + Rh * 0.68;
  const yc = hy + Rh * 0.18, Rd = Rh * 1.02;
  const out = [];
  out.push(part('hat-beanie-dome', 0.72, mb => {
    addSphere(mb, { cx: 0, cy: yc, cz: 0, r: Rd, rings: 22, sectors: 34, color: S.main, shade: S.dark, noise: 0.012, seed: 21 });
    const rs = Rd + Rh * 0.018;
    for (let i = 0; i < 12; i++) {
      const phi = (i / 12) * Math.PI * 2 + 0.13;
      const thetas = [0.22, 0.50, 0.78, 1.04];
      for (let j = 0; j < 3; j++) {
        const t0 = thetas[j], t1 = thetas[j + 1];
        addCylinder(mb, {
          a: [rs * Math.sin(t0) * Math.sin(phi), yc + rs * Math.cos(t0), rs * Math.sin(t0) * Math.cos(phi)],
          b: [rs * Math.sin(t1) * Math.sin(phi), yc + rs * Math.cos(t1), rs * Math.sin(t1) * Math.cos(phi)],
          r1: Rh * 0.030, r2: Rh * 0.030, sides: 6, caps: true, color: j === 1 ? S.light : S.main,
        });
      }
    }
  }));
  out.push(part('hat-beanie-cuff', 0.76, mb => {
    const Rc = Rh * 0.875, rc = Rh * 0.125;
    addTorus(mb, { cx: 0, cy: yB, cz: 0, R: Rc, r: rc, tubular: 14, radial: 40, color: S.cuff });
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2 + 0.08, rr = Rc + rc * 0.86;
      addSphere(mb, { cx: Math.sin(a) * rr, cy: yB, cz: Math.cos(a) * rr, r: Rh * 0.052, sx: 0.55, sy: 2.3, sz: 0.8, rings: 6, sectors: 10, color: i % 2 ? P.cream : S.cuff, noise: 0.04, seed: 50 + i });
    }
  }));
  out.push(part('hat-beanie-pom', 0.80, mb => {
    const yP = yc + Rd + Rh * 0.05;
    addSphere(mb, { cx: 0, cy: yP, cz: 0, r: Rh * 0.185, rings: 12, sectors: 18, color: S.pom, shade: '#d6cabb', noise: 0.07, seed: 61 });
    const offs = [[0.19, 0.0, 0.02], [-0.13, 0.08, 0.14], [-0.12, 0.08, -0.15], [0.05, 0.15, 0.17], [0.03, 0.15, -0.18], [0.06, -0.12, 0.16], [-0.02, -0.13, -0.17], [0.0, 0.22, 0.0]];
    for (let i = 0; i < offs.length; i++) {
      addSphere(mb, { cx: offs[i][0] * Rh, cy: yP + offs[i][1] * Rh, cz: offs[i][2] * Rh, r: Rh * 0.105, rings: 10, sectors: 14, color: i % 3 === 2 ? P.cream : S.pom, shade: '#d6cabb', noise: 0.09, seed: 62 + i });
    }
  }));
  return out;
}
function buildBucket(L, S) {
  const Rh = L.head[3], hy = L.head[1], yB = hy + Rh * 0.68;
  const yBot = yB - Rh * 0.08, yTop = yB + Rh * 0.70, rBot = Rh * 0.95, rTop = Rh * 0.66;
  const radAt = yy => rBot + (rTop - rBot) * ((yy - yBot) / (yTop - yBot));
  const out = [];
  out.push(part('hat-bucket-body', 0.72, mb => {
    addCylinder(mb, { a: [0, yBot, 0], b: [0, yTop, 0], r1: rBot, r2: rTop, sides: 32, caps: true, color: '#7c8fa8', color2: '#b9c9dc' });
    const ym = yBot + (yTop - yBot) * 0.52, rm = radAt(ym);
    addTorus(mb, { cx: 0, cy: ym, cz: 0, R: rm + Rh * 0.004, r: Rh * 0.018, tubular: 8, radial: 32, color: '#5d6f88' });
    const dents = [[0.62, 0.40, 0.15, 0.17], [2.35, 0.56, 0.12, 0.14], [4.25, 0.32, 0.10, 0.15]];
    for (const [ang, fy, rw, rh] of dents) {
      const yy = yBot + (yTop - yBot) * fy, rr = radAt(yy) - Rh * 0.01;
      addSphere(mb, { cx: Math.sin(ang) * rr, cy: yy, cz: Math.cos(ang) * rr, r: Rh * rw, sx: 1, sy: rh / rw, sz: 0.55, rings: 8, sectors: 12, color: '#62758e', shade: '#40516a', noise: 0.06, seed: Math.round(ang * 10) });
    }
  }));
  out.push(part('hat-bucket-rims', 0.76, mb => {
    addTorus(mb, { cx: 0, cy: yBot, cz: 0, R: rBot, r: Rh * 0.058, tubular: 12, radial: 36, color: '#c7d5e4' });
    addTorus(mb, { cx: 0, cy: yBot - Rh * 0.045, cz: 0, R: rBot * 1.01, r: Rh * 0.034, tubular: 8, radial: 36, color: '#93a7bd' });
    addTorus(mb, { cx: 0, cy: yTop, cz: 0, R: rTop, r: Rh * 0.05, tubular: 10, radial: 32, color: '#c7d5e4' });
    addSphere(mb, { cx: 0, cy: yTop + Rh * 0.035, cz: 0, r: rTop * 0.98, sx: 1.0, sy: 0.20, sz: 1.0, rings: 12, sectors: 22, color: P.snow, shade: P.snowShade, noise: 0.08, seed: 41 });
    addSphere(mb, { cx: Rh * 0.42, cy: yTop + Rh * 0.0, cz: rTop * 0.72, r: Rh * 0.13, sx: 1.2, sy: 0.62, sz: 0.7, rings: 8, sectors: 12, color: P.snow, shade: P.snowShade, noise: 0.08, seed: 42 });
    addSphere(mb, { cx: -Rh * 0.52, cy: yTop - Rh * 0.02, cz: -rTop * 0.55, r: Rh * 0.11, sx: 1.25, sy: 0.55, sz: 0.7, rings: 8, sectors: 12, color: P.snow, shade: P.snowShade, noise: 0.08, seed: 43 });
  }));
  out.push(part('hat-bucket-handle', 0.80, mb => {
    const xR = Rh * 0.985, yR = Rh * 0.95, segs = 12;
    let prev = null;
    for (let i = 0; i <= segs; i++) {
      const a = (i / segs) * Math.PI;
      const p = [Math.cos(a) * xR, yB + Math.sin(a) * yR, 0];
      if (prev) {
        addCylinder(mb, { a: prev, b: p, r1: Rh * 0.031, r2: Rh * 0.031, sides: 8, caps: true, color: i % 3 === 0 ? '#8a8fa3' : '#5d6377' });
      }
      if (i === 0 || i === segs) {
        addSphere(mb, { cx: p[0], cy: yBot + Rh * 0.02, cz: p[2], r: Rh * 0.062, rings: 8, sectors: 12, color: P.brass, shade: P.goldDark, emissive: 0.12 });
      }
      prev = p;
    }
    const top = [0, yB + yR, 0];
    addCylinder(mb, { a: [-Rh * 0.13, yB + yR * 0.985, 0], b: [Rh * 0.13, yB + yR * 0.985, 0], r1: Rh * 0.042, r2: Rh * 0.042, sides: 10, caps: true, color: P.woodDark });
    addSphere(mb, { cx: top[0], cy: top[1] + Rh * 0.005, cz: 0, r: Rh * 0.048, sx: 1, sy: 0.7, sz: 1, rings: 8, sectors: 12, color: P.brass, emissive: 0.1 });
  }));
  return out;
}
function buildCrown(L, S) {
  const Rh = L.head[3], hy = L.head[1];
  const y0 = hy + Rh * 0.68 - Rh * 0.02, y1 = y0 + Rh * 0.22;
  const r0 = Rh * 0.80, r1 = Rh * 0.86;
  const yBase = y1 - Rh * 0.03, yTip = y1 + Rh * 0.48;
  const peaks = [0, 1, -1, 2, -2].map(k => k * (Math.PI * 2 / 5));
  const out = [];
  out.push(part('hat-crown-band', 0.72, mb => {
    addCylinder(mb, { a: [0, y0, 0], b: [0, y1, 0], r1: r0, r2: r1, sides: 32, caps: true, color: P.gold, color2: P.goldHi, emissive: 0.12 });
    addTorus(mb, { cx: 0, cy: y0 + Rh * 0.01, cz: 0, R: r0 + Rh * 0.01, r: Rh * 0.032, tubular: 8, radial: 32, color: P.goldDark, emissive: 0.08 });
    addTorus(mb, { cx: 0, cy: y1 - Rh * 0.01, cz: 0, R: r1 + Rh * 0.005, r: Rh * 0.035, tubular: 8, radial: 32, color: P.goldHi, emissive: 0.25 });
  }));
  out.push(part('hat-crown-peaks', 0.76, mb => {
    for (const a of peaks) {
      const bx = Math.sin(a) * Rh * 0.83, bz = Math.cos(a) * Rh * 0.83;
      const tx = Math.sin(a) * Rh * 0.86, tz = Math.cos(a) * Rh * 0.86;
      addCylinder(mb, { a: [bx, yBase, bz], b: [tx, yTip, tz], r1: Rh * 0.155, r2: 0, sides: 4, caps: true, color: P.gold, color2: P.goldHi, emissive: 0.12 });
      addCylinder(mb, { a: [tx, yTip - Rh * 0.02, tz], b: [tx, yTip + Rh * 0.05, tz], r1: Rh * 0.036, r2: Rh * 0.03, sides: 8, caps: true, color: P.goldDark, emissive: 0.08 });
    }
  }));
  out.push(part('hat-crown-jewels', 0.80, mb => {
    const jewels = [P.ruby, P.emerald, P.sapphire, P.amethyst, P.topaz];
    for (let i = 0; i < 5; i++) {
      const a = (i + 0.5) * (Math.PI * 2 / 5), yy = y0 + Rh * 0.115, rr = r0 + (r1 - r0) * 0.52 + Rh * 0.012;
      const jx = Math.sin(a) * rr, jz = Math.cos(a) * rr;
      addSphere(mb, { cx: jx, cy: yy, cz: jz, r: Rh * 0.062, rings: 10, sectors: 14, color: jewels[i], shade: P.goldDark, emissive: 0.8 });
      addSphere(mb, { cx: jx + Math.sin(a) * Rh * 0.045, cy: yy + Rh * 0.022, cz: jz + Math.cos(a) * Rh * 0.045, r: Rh * 0.02, rings: 6, sectors: 8, color: '#ffffff', emissive: 1 });
      const tx = Math.sin(peaks[i]) * Rh * 0.86, tz = Math.cos(peaks[i]) * Rh * 0.86, ty = yTip + Rh * 0.09;
      addSphere(mb, { cx: tx, cy: ty, cz: tz, r: Rh * 0.052, rings: 10, sectors: 14, color: P.goldHi, shade: P.gold, emissive: 0.55 });
      addSphere(mb, { cx: tx, cy: ty + Rh * 0.02, cz: tz + Rh * 0.035, r: Rh * 0.018, rings: 6, sectors: 8, color: '#ffffff', emissive: 1 });
    }
  }));
  return out;
}
function buildEarmuffs(L, S) {
  const Rh = L.head[3], hy = L.head[1];
  const Ra = Rh * 1.08, cyA = hy, a0 = 0.21, a1 = Math.PI - 0.21, segs = 14;
  const endY = cyA + Math.sin(a0) * Ra, endX = Math.cos(a0) * Ra;
  const out = [];
  out.push(part('hat-earmuffs-band', 0.72, mb => {
    let prev = null;
    for (let i = 0; i <= segs; i++) {
      const a = a0 + (a1 - a0) * (i / segs);
      const p = [-Math.cos(a) * Ra, cyA + Math.sin(a) * Ra, 0];
      if (prev) {
        const hex = i % 4 === 0 ? S.stripe : i % 2 ? S.main : S.light;
        addCylinder(mb, { a: prev, b: p, r1: Rh * 0.062, r2: Rh * 0.062, sides: 10, caps: true, color: hex });
      }
      prev = p;
    }
    addSphere(mb, { cx: 0, cy: cyA + Ra + Rh * 0.035, cz: 0, r: Rh * 0.075, sx: 1.4, sy: 0.75, sz: 1.0, rings: 8, sectors: 12, color: S.cuff, shade: '#d6cabb' });
  }));
  for (const side of [-1, 1]) {
    const px = side * endX * 0.975, py = endY + Rh * 0.005, pz = 0;
    out.push(part(side < 0 ? 'hat-earmuffs-pad-left' : 'hat-earmuffs-pad-right', side < 0 ? 0.76 : 0.78, mb => {
      addSphere(mb, { cx: px, cy: py, cz: pz, r: Rh * 0.235, sx: 0.82, sy: 1.12, sz: 1.0, rings: 14, sectors: 20, color: S.cuff, shade: '#cdbfae', noise: 0.03, seed: side < 0 ? 71 : 72 });
      const offs = [[0, 0.20, 0.13], [0, 0.20, -0.13], [0, -0.20, 0.12], [0, -0.20, -0.12], [0.03, 0.02, 0.19], [0.03, 0.02, -0.19], [-0.06, 0.10, 0.0], [-0.06, -0.10, 0.0], [0.07, 0.0, 0.0]];
      for (let i = 0; i < offs.length; i++) {
        addSphere(mb, { cx: px + side * offs[i][0] * Rh, cy: py + offs[i][1] * Rh, cz: pz + offs[i][2] * Rh, r: Rh * 0.088, rings: 8, sectors: 12, color: i % 2 ? S.pom : S.cuff, shade: '#d2c5b4', noise: 0.08, seed: 80 + i + (side > 0 ? 20 : 0) });
      }
    }));
  }
  return out;
}
function buildSanta(L, S) {
  const Rh = L.head[3], hy = L.head[1], yB = hy + Rh * 0.68;
  const red = '#d3263f', redHi = '#ef4b5d', redDark = '#8f1328';
  const fur = '#fbf7f0', furShade = '#d6cfc4';
  /* Curved cone that rises from the brow and flops over to the right. */
  const path = [
    [[0, yB + Rh * 0.02, 0], Rh * 0.86],
    [[0, yB + Rh * 0.30, 0], Rh * 0.72],
    [[-Rh * 0.05, yB + Rh * 0.62, -Rh * 0.02], Rh * 0.50],
    [[Rh * 0.06, yB + Rh * 0.86, Rh * 0.02], Rh * 0.32],
    [[Rh * 0.40, yB + Rh * 0.93, Rh * 0.04], Rh * 0.19],
    [[Rh * 0.78, yB + Rh * 0.76, Rh * 0.02], Rh * 0.11],
    [[Rh * 1.00, yB + Rh * 0.48, 0], Rh * 0.06],
  ];
  const out = [];
  out.push(part('hat-santa-cone', 0.72, mb => {
    for (let i = 0; i < path.length - 1; i++) {
      const [a, r1] = path[i], [b, r2] = path[i + 1];
      addCylinder(mb, { a, b, r1, r2, sides: 20, caps: true, color: i % 2 ? red : redHi, color2: i % 2 ? redDark : red });
      if (i > 0) addSphere(mb, { cx: a[0], cy: a[1], cz: a[2], r: r1 * 1.03, rings: 10, sectors: 18, color: red, shade: redDark });
    }
    /* dark snow-free hole cap under the brow so the cone reads as a hat, not a shell */
    addSphere(mb, { cx: 0, cy: yB + Rh * 0.02, cz: 0, r: Rh * 0.86, sy: 0.12, rings: 10, sectors: 24, color: redDark, shade: '#5e0b19' });
  }));
  out.push(part('hat-santa-brim', 0.755, mb => {
    const R = Rh * 0.90, rr = Rh * 0.155;
    addTorus(mb, { cx: 0, cy: yB, cz: 0, R, r: rr, tubular: 14, radial: 40, color: fur });
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2 + 0.07, jitter = Rh * 0.03 * Math.sin(i * 2.3);
      addSphere(mb, {
        cx: Math.sin(a) * (R + jitter), cy: yB + Rh * 0.022 * Math.sin(i * 1.7), cz: Math.cos(a) * (R + jitter),
        r: Rh * (0.112 + 0.018 * Math.sin(i * 3.1)), sx: 0.92, sy: 1.06, sz: 0.92, rings: 8, sectors: 12,
        color: i % 3 === 0 ? '#ffffff' : fur, shade: furShade, noise: 0.06, seed: 130 + i,
      });
    }
  }));
  out.push(part('hat-santa-pom', 0.80, mb => {
    const tip = path[path.length - 1][0];
    const px = tip[0] + Rh * 0.06, py = tip[1] - Rh * 0.08, pz = tip[2];
    addSphere(mb, { cx: px, cy: py, cz: pz, r: Rh * 0.185, rings: 14, sectors: 20, color: '#ffffff', shade: furShade, noise: 0.08, seed: 151 });
    const offs = [[0.13, 0.05, 0.04], [-0.12, 0.07, 0.05], [0.02, -0.14, 0.05], [0.04, 0.10, -0.12], [-0.06, 0.09, 0.11], [0.07, -0.10, -0.09]];
    for (let i = 0; i < offs.length; i++) {
      addSphere(mb, { cx: px + offs[i][0] * Rh, cy: py + offs[i][1] * Rh, cz: pz + offs[i][2] * Rh, r: Rh * 0.10, rings: 10, sectors: 14, color: i % 2 ? fur : '#ffffff', shade: furShade, noise: 0.07, seed: 152 + i });
    }
  }));
  return out;
}
// ---------------------------------------------------------------- extras
// Hand/tip of the current arm style (aligned with snowman-parts-body.js).
function armHand(cfg, L, side) {
  const mr = L.mid[3], my = L.mid[1], mz = L.mid[2], mode = cfg && cfg.arms;
  if (mode === 'mittens') return [side * mr * 2.03, my + 0.10 + mr * 0.19, mz + mr * 0.12];
  if (mode === 'curved') return [side * mr * 2.10, my + 0.10 + mr * 0.34, mz - mr * 0.06];
  return [side * mr * 2.27, my + 0.10 + mr * 0.50, mz - mr * 0.04];
}
function buildHolly(cfg, L) {
  const Rh = L.head[3], hy = L.head[1], hz = L.head[2];
  const cx = Rh * 0.56, cy = hy + Rh * 0.40, cz = hz + Math.sqrt(Rh * Rh - cx * cx - (cy - hy) ** 2) + Rh * 0.02;
  const leaves = [[-0.17, 0.07, 0.01, 0.145, 2.0, 0.30, 0.80, 11], [0.16, 0.09, -0.02, 0.145, 2.0, 0.30, 0.80, 12], [0.0, -0.11, 0.10, 0.13, 0.66, 1.75, 0.62, 13]];
  return [
    part('extra-holly-leaves', 0.84, mb => {
      for (const [dx, dy, dz, rr, sx, sy, sz, seed] of leaves) {
        addSphere(mb, { cx: cx + Rh * dx, cy: cy + Rh * dy, cz: cz + Rh * dz, r: Rh * rr, sx, sy, sz, rings: 10, sectors: 16, color: P.leaf, shade: P.leafDark, noise: 0.05, seed });
      }
    }),
    part('extra-holly-berries', 0.845, mb => {
      const bs = [[-0.06, 0.02, 0.135, 0.080], [0.08, 0.0, 0.13, 0.075], [0.01, -0.09, 0.145, 0.070]];
      for (let i = 0; i < bs.length; i++) {
        const bx = cx + Rh * bs[i][0], by = cy + Rh * bs[i][1], bz = cz + Rh * bs[i][2], br = Rh * bs[i][3];
        addSphere(mb, { cx: bx, cy: by, cz: bz, r: br, rings: 10, sectors: 14, color: i === 1 ? P.berryHi : P.berry, shade: P.redDark, emissive: 0.35 });
        addSphere(mb, { cx: bx - br * 0.3, cy: by + br * 0.4, cz: bz + br * 0.72, r: br * 0.24, rings: 6, sectors: 8, color: '#ffffff', emissive: 1 });
      }
    }),
  ];
}
function buildBird(cfg, L) {
  const mr = L.mid[3], s = mr * 0.46, h = armHand(cfg, L, 1);
  const bx = h[0] * 0.95, by = h[1] + s * 0.62, bz = h[2] + s * 0.10;
  const hx = bx + s * 0.02, hy = by + s * 0.74, hz = bz + s * 0.26;
  return [
    part('extra-bird-body', 0.86, mb => {
      addSphere(mb, { cx: bx, cy: by, cz: bz, r: s * 0.50, sx: 0.94, sy: 1.30, sz: 1.02, rings: 16, sectors: 22, color: P.red, shade: P.redDark, noise: 0.02, seed: 401 });
      addSphere(mb, { cx: bx, cy: by + s * 0.03, cz: bz + s * 0.30, r: s * 0.33, sx: 0.82, sy: 1.32, sz: 0.55, rings: 12, sectors: 16, color: '#ff6a4d', shade: P.red });
      for (const sd of [-1, 1]) {
        addSphere(mb, { cx: bx + sd * s * 0.36, cy: by + s * 0.04, cz: bz - s * 0.05, r: s * 0.30, sx: 0.30, sy: 0.95, sz: 1.32, rings: 10, sectors: 14, color: P.redDark, shade: '#5e0c1c' });
      }
      addCylinder(mb, { a: [bx - s * 0.04, by - s * 0.18, bz - s * 0.30], b: [bx - s * 0.16, by - s * 0.98, bz - s * 0.96], r1: s * 0.20, r2: s * 0.045, sides: 8, caps: true, color: P.redDark, color2: '#5e0c1c' });
    }),
    part('extra-bird-head', 0.865, mb => {
      addSphere(mb, { cx: hx, cy: hy, cz: hz, r: s * 0.40, sx: 0.96, sy: 1.0, sz: 0.98, rings: 16, sectors: 22, color: P.red, shade: P.redDark, noise: 0.02, seed: 402 });
      addSphere(mb, { cx: hx, cy: hy + s * 0.03, cz: hz + s * 0.30, r: s * 0.15, sx: 1.3, sy: 0.8, sz: 0.5, rings: 8, sectors: 12, color: P.coal, shade: '#000000' });
      addCylinder(mb, { a: [hx - s * 0.02, hy + s * 0.30, hz - s * 0.06], b: [hx - s * 0.12, hy + s * 0.84, hz - s * 0.32], r1: s * 0.115, r2: s * 0.012, sides: 7, caps: true, color: '#ff6a4d', color2: P.redDark });
      addCylinder(mb, { a: [hx + s * 0.03, hy + s * 0.01, hz + s * 0.30], b: [hx + s * 0.06, hy - s * 0.07, hz + s * 0.68], r1: s * 0.15, r2: 0, sides: 8, caps: true, color: P.orangeHi, color2: P.orange });
      for (const sd of [-1, 1]) {
        addSphere(mb, { cx: hx + sd * s * 0.23, cy: hy + s * 0.12, cz: hz + s * 0.28, r: s * 0.07, rings: 8, sectors: 12, color: P.coal, shade: '#000000' });
        addSphere(mb, { cx: hx + sd * s * 0.24 - s * 0.015, cy: hy + s * 0.145, cz: hz + s * 0.335, r: s * 0.026, rings: 6, sectors: 8, color: '#ffffff', emissive: 1 });
      }
    }),
  ];
}
function buildLantern(cfg, L) {
  const mr = L.mid[3], h = armHand(cfg, L, -1), lx = h[0] * 0.96, lz = h[2] + mr * 0.10;
  const ay = h[1] - mr * 0.04, yTop = ay - mr * 0.30, yRoof = yTop - mr * 0.06, yBot = yRoof - mr * 0.34;
  const w = mr * 0.10, gy = (yRoof + yBot) / 2;
  return [
    part('extra-lantern-frame', 0.875, mb => {
      addTorus(mb, { cx: h[0], cy: h[1] - mr * 0.055, cz: h[2] + mr * 0.04, R: mr * 0.05, r: mr * 0.016, axis: 'z', tubular: 8, radial: 18, color: P.brass, emissive: 0.1 });
      addCylinder(mb, { a: [h[0], h[1] - mr * 0.09, h[2] + mr * 0.04], b: [lx, yTop, lz], r1: mr * 0.014, r2: mr * 0.014, sides: 6, caps: true, color: P.brass });
      addCylinder(mb, { a: [lx, yRoof, lz], b: [lx, yTop, lz], r1: mr * 0.175, r2: mr * 0.06, sides: 12, caps: true, color: P.iron, color2: P.ironHi });
      addSphere(mb, { cx: lx, cy: yTop + mr * 0.02, cz: lz, r: mr * 0.038, rings: 8, sectors: 12, color: P.goldHi, shade: P.goldDark, emissive: 0.3 });
      for (const [sx, sz] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) {
        addCylinder(mb, { a: [lx + sx * w, yBot, lz + sz * w], b: [lx + sx * w, yRoof, lz + sz * w], r1: mr * 0.018, r2: mr * 0.018, sides: 6, caps: true, color: P.ironHi });
      }
      for (const yy of [yRoof, yBot]) {
        addTorus(mb, { cx: lx, cy: yy, cz: lz, R: mr * 0.142, r: mr * 0.020, tubular: 8, radial: 20, color: P.brass, emissive: 0.1 });
      }
      addCylinder(mb, { a: [lx, yBot - mr * 0.05, lz], b: [lx, yBot, lz], r1: mr * 0.09, r2: mr * 0.17, sides: 12, caps: true, color: P.iron, color2: P.ironHi });
      addSphere(mb, { cx: lx, cy: yBot - mr * 0.065, cz: lz, r: mr * 0.04, rings: 8, sectors: 12, color: P.brass, shade: P.goldDark, emissive: 0.1 });
    }),
    part('extra-lantern-glow', 0.88, mb => {
      addSphere(mb, { cx: lx, cy: gy, cz: lz, r: mr * 0.125, sx: 0.92, sy: 1.25, sz: 0.92, rings: 16, sectors: 22, color: '#ffd15c', shade: '#ff9a2e', emissive: 1 });
      addSphere(mb, { cx: lx, cy: gy - mr * 0.01, cz: lz + mr * 0.055, r: mr * 0.06, sx: 0.9, sy: 1.35, sz: 0.9, rings: 12, sectors: 16, color: '#fff6d6', emissive: 1 });
      addSphere(mb, { cx: lx + mr * 0.14, cy: gy + mr * 0.16, cz: lz + mr * 0.05, r: mr * 0.028, rings: 8, sectors: 12, color: '#ffe28c', emissive: 1 });
    }),
  ];
}
function buildBroom(cfg, L) {
  const br = L.body[3], tx = br * 0.60, ty = br * 1.92, bx0 = br * 1.48, bz0 = br * 0.36;
  const gY = 0.04 + 0.18 * Math.sqrt(Math.max(0, 1 - (Math.hypot(bx0, bz0) / 2.6) ** 2));
  const B = [bx0, gY + 0.005, bz0], T = [tx, ty, 0];
  const d = [T[0] - B[0], T[1] - B[1], T[2] - B[2]], len = Math.hypot(d[0], d[1], d[2]);
  const dh = [d[0] / len, d[1] / len, d[2] / len], pt = t => [B[0] + d[0] * t, B[1] + d[1] * t, B[2] + d[2] * t];
  const ul = Math.hypot(dh[0], dh[1]), u = [dh[1] / ul, -dh[0] / ul, 0];
  const v = [dh[1] * u[2] - dh[2] * u[1], dh[2] * u[0] - dh[0] * u[2], dh[0] * u[1] - dh[1] * u[0]];
  return [
    part('extra-broom-handle', 0.90, mb => {
      addCylinder(mb, { a: pt(0.20), b: T, r1: br * 0.042, r2: br * 0.032, sides: 10, caps: true, color: P.wood, color2: P.woodLight });
      addCylinder(mb, { a: pt(0.195), b: pt(0.225), r1: br * 0.055, r2: br * 0.052, sides: 10, caps: true, color: P.woodDark });
      addCylinder(mb, { a: pt(0.70), b: pt(0.72), r1: br * 0.047, r2: br * 0.046, sides: 8, caps: true, color: P.woodDark });
      addSphere(mb, { cx: T[0], cy: T[1] + br * 0.02, cz: T[2], r: br * 0.05, sx: 1, sy: 1.25, sz: 1, rings: 10, sectors: 12, color: P.woodLight, shade: P.woodDark });
    }),
    part('extra-broom-bristles', 0.905, mb => {
      addCylinder(mb, { a: pt(0.215), b: pt(0.02), r1: br * 0.08, r2: br * 0.23, sides: 14, caps: true, color: P.straw, color2: P.strawDark });
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2 + 0.25, c = Math.cos(a), sn = Math.sin(a), R = br * (0.235 + 0.022 * (i % 2));
        const start = pt(0.235), ext = pt(0.02), off = br * 0.035 * (i % 3);
        const ra = [u[0] * c + v[0] * sn, u[1] * c + v[1] * sn, u[2] * c + v[2] * sn];
        addCylinder(mb, {
          a: [start[0] + ra[0] * br * 0.035, start[1] + ra[1] * br * 0.035, start[2] + ra[2] * br * 0.035],
          b: [ext[0] - dh[0] * off + ra[0] * R, Math.max(gY, ext[1] - dh[1] * off + ra[1] * R), ext[2] - dh[2] * off + ra[2] * R],
          r1: br * 0.03, r2: br * 0.012, sides: 5, caps: true, color: [P.strawLight, P.straw, P.strawDark][i % 3], color2: P.strawDark,
        });
      }
      addCylinder(mb, { a: pt(0.195), b: pt(0.245), r1: br * 0.10, r2: br * 0.10, sides: 14, caps: true, color: P.red, color2: P.redHi });
      const wv = [0.25, 0, 0.968], bc = pt(0.22);
      for (const sd of [-1, 1]) {
        addSphere(mb, { cx: bc[0] + wv[0] * br * 0.105 + u[0] * sd * br * 0.055, cy: bc[1] + wv[1] * br * 0.105 + u[1] * sd * br * 0.055, cz: bc[2] + wv[2] * br * 0.105 + u[2] * sd * br * 0.055, r: br * 0.046, sx: 1.15, sy: 0.72, sz: 0.75, rings: 8, sectors: 12, color: P.red, shade: P.redDark });
      }
      addSphere(mb, { cx: bc[0] + wv[0] * br * 0.115, cy: bc[1] + wv[1] * br * 0.115, cz: bc[2] + wv[2] * br * 0.115, r: br * 0.034, rings: 8, sectors: 12, color: P.redHi, emissive: 0.05 });
    }),
  ];
}
function buildCocoa(cfg, L) {
  const br = L.body[3], m = br * 0.27, x = -br * 1.12, z = br * 0.80, rho = Math.hypot(x, z);
  const gY = 0.04 + 0.18 * Math.sqrt(Math.max(0, 1 - (rho / 2.6) ** 2));
  const y0 = gY - m * 0.06, yT = y0 + m * 1.32;
  return [
    part('extra-cocoa', 0.94, mb => {
      addSphere(mb, { cx: x, cy: y0 + m * 0.04, cz: z, r: m * 1.42, sx: 1.10, sy: 0.20, sz: 1.05, rings: 8, sectors: 16, color: P.snow, shade: P.snowShade, noise: 0.08, seed: 91 });
      addCylinder(mb, { a: [x, y0, z], b: [x, yT, z], r1: m * 0.82, r2: m * 0.95, sides: 22, caps: true, color: P.cream, color2: '#fff8ec' });
      addCylinder(mb, { a: [x, y0 + m * 0.58, z], b: [x, y0 + m * 0.86, z], r1: m * 0.898, r2: m * 0.925, sides: 22, caps: true, color: P.red, color2: P.redHi });
      addTorus(mb, { cx: x - m * 0.88, cy: y0 + m * 0.70, cz: z, R: m * 0.42, r: m * 0.085, axis: 'z', tubular: 10, radial: 18, arc: Math.PI, start: Math.PI / 2, color: P.cream });
      addTorus(mb, { cx: x, cy: yT, cz: z, R: m * 0.93, r: m * 0.06, tubular: 8, radial: 24, color: '#fff8ec' });
      addCylinder(mb, { a: [x, yT - m * 0.05, z], b: [x, yT + m * 0.015, z], r1: m * 0.86, r2: m * 0.87, sides: 22, caps: true, color: P.cocoa, color2: P.cocoaHi });
      addSphere(mb, { cx: x + m * 0.16, cy: yT + m * 0.036, cz: z + m * 0.10, r: m * 0.30, sx: 1.25, sy: 0.10, sz: 0.85, rings: 8, sectors: 14, color: P.cocoaHi, shade: P.cocoa });
      const mm = [[0.22, 0.16, 0.15], [-0.20, 0.20, 0.13], [0.02, -0.22, 0.14]];
      for (let i = 0; i < mm.length; i++) {
        addSphere(mb, { cx: x + mm[i][0] * m, cy: yT + m * 0.075, cz: z + mm[i][1] * m, r: m * mm[i][2], sx: 1.05, sy: 0.8, sz: 1.05, rings: 8, sectors: 12, color: P.marsh, shade: '#e8d5b8', noise: 0.04, seed: 95 + i, emissive: 0.04 });
      }
      addCylinder(mb, { a: [x + m * 0.34, yT + m * 0.04, z - m * 0.22], b: [x + m * 0.95, yT + m * 0.34, z - m * 0.72], r1: m * 0.10, r2: m * 0.085, sides: 8, caps: true, color: '#8a4d26', color2: '#5f3215' });
    }),
  ];
}
// ---------------------------------------------------------------- new extras
const groundAt = (x, z) => 0.04 + 0.18 * Math.sqrt(Math.max(0, 1 - (Math.hypot(x, z) / 2.6) ** 2));

/* Aurora ice wings: two layered fans of emissive faceted feathers behind the torso. */
function buildWings(cfg, L) {
  const mr = L.mid[3], my = L.mid[1], mz = L.mid[2];
  const rootY = my + mr * 0.22, rootZ = mz - mr * 0.74;
  const colors = ['#5cf7d6', '#56d8ff', '#6aa8ff', '#8c7dff', '#b06bff'];
  const side = sd => mb => {
    for (let k = 0; k < 5; k++) {
      const a = 0.12 + k * 0.34;
      const Lf = mr * (1.58 - k * 0.13);
      addOctahedron(mb, {
        cx: sd * (mr * 0.30 + Math.sin(a) * Lf * 0.52),
        cy: rootY + Math.cos(a) * Lf * 0.52,
        cz: rootZ - k * mr * 0.03,
        r: 1, sx: mr * (0.115 - k * 0.008), sy: Lf * 0.52, sz: mr * 0.045,
        rotationZ: -sd * a, color: colors[k], emissive: 0.78,
      });
    }
    for (let k = 0; k < 3; k++) {
      const a = 0.36 + k * 0.40;
      const Lf = mr * (0.78 - k * 0.08);
      addOctahedron(mb, {
        cx: sd * (mr * 0.26 + Math.sin(a) * Lf * 0.5),
        cy: rootY + Math.cos(a) * Lf * 0.5,
        cz: rootZ - mr * 0.12,
        r: 1, sx: mr * 0.085, sy: Lf * 0.5, sz: mr * 0.04,
        rotationZ: -sd * a, color: colors[k + 1], emissive: 0.9,
      });
    }
    addSphere(mb, { cx: sd * mr * 0.36, cy: rootY - mr * 0.04, cz: rootZ + mr * 0.02, r: mr * 0.15, sx: 1.0, sy: 1.25, sz: 0.7, rings: 10, sectors: 14, color: '#b8f6ff', shade: '#63b7ff', emissive: 0.62, noise: 0.04, seed: 211 });
  };
  return [
    part('extra-wings-left', 0.835, side(-1)),
    part('extra-wings-right', 0.838, side(1)),
  ];
}

/* Wishing star: extruded emissive five-point star floating beside the head. */
function buildStarFriend(cfg, L) {
  const hr = L.head[3], hy = L.head[1], hz = L.head[2];
  const sx = -hr * 1.52, sy = hy + hr * 0.95, sz = hz + hr * 0.30;
  const R = hr * 0.42, th = R * 0.16;
  const ring = [];
  for (let i = 0; i < 10; i++) {
    const a = Math.PI / 2 + i * Math.PI / 5, rr = i % 2 === 0 ? R : R * 0.44;
    ring.push([Math.cos(a) * rr, Math.sin(a) * rr]);
  }
  return [
    part('extra-star-main', 0.848, mb => {
      const front = mb.positions.length / 3;
      mb.add([sx, sy, sz + th], [0, 0, 1], [1, 0.82, 0.29, 0.95]);
      for (const [px, py] of ring) mb.add([sx + px, sy + py, sz + th], [0, 0, 1], [1, 0.86, 0.38, 0.92]);
      for (let i = 0; i < 10; i++) mb.tri(front, front + 1 + i, front + 1 + (i + 1) % 10);
      const back = mb.positions.length / 3;
      mb.add([sx, sy, sz - th], [0, 0, -1], [1, 0.78, 0.26, 0.9]);
      for (const [px, py] of ring) mb.add([sx + px, sy + py, sz - th], [0, 0, -1], [1, 0.78, 0.26, 0.9]);
      for (let i = 0; i < 10; i++) mb.tri(back, back + 1 + (i + 1) % 10, back + 1 + i);
      for (let i = 0; i < 10; i++) {
        const [ax, ay] = ring[i], [bx, by] = ring[(i + 1) % 10];
        const dx = bx - ax, dy = by - ay, dl = Math.hypot(dx, dy) || 1, onx = dy / dl, ony = -dx / dl;
        const c = i % 2 === 0 ? [1, 0.9, 0.5, 0.88] : [1, 0.7, 0.24, 0.85];
        const a0 = mb.positions.length / 3;
        mb.add([sx + ax, sy + ay, sz + th], [onx, ony, 0], c);
        mb.add([sx + bx, sy + by, sz + th], [onx, ony, 0], c);
        mb.add([sx + bx, sy + by, sz - th], [onx, ony, 0], c);
        mb.add([sx + ax, sy + ay, sz - th], [onx, ony, 0], c);
        mb.tri(a0, a0 + 3, a0 + 2); mb.tri(a0, a0 + 2, a0 + 1);
      }
      addSphere(mb, { cx: sx, cy: sy, cz: sz, r: R * 0.30, sx: 1, sy: 1, sz: 0.82, rings: 10, sectors: 16, color: '#fff6c4', shade: '#ffd24a', emissive: 1 });
      addSphere(mb, { cx: sx, cy: sy, cz: sz + th * 1.08, r: R * 0.14, rings: 8, sectors: 12, color: '#ffffff', emissive: 1 });
    }),
    part('extra-star-sparks', 0.851, mb => {
      const sparks = [[R * 0.95, R * 0.72, 0.08, 0.11], [-R * 0.92, -R * 0.55, 0.10, 0.085], [R * 0.55, -R * 0.95, -0.05, 0.07], [-R * 0.78, R * 0.78, -0.08, 0.06]];
      for (let i = 0; i < sparks.length; i++) {
        const [dx, dy, dz, rr] = sparks[i];
        addOctahedron(mb, { cx: sx + dx, cy: sy + dy, cz: sz + dz, r: rr, color: i % 2 ? '#fff3b0' : '#ffb85c', emissive: 1 });
      }
    }),
  ];
}

/* Crystal snowflake: six-fold ice snowflake with branches, halo and sparkles. */
function buildCrystal(cfg, L) {
  const hr = L.head[3], hy = L.head[1], hz = L.head[2];
  const cx = hr * 1.58, cy = hy + hr * 0.98, cz = hz + hr * 0.18;
  const R = hr * 0.62;
  const iceCols = ['#d9fbff', '#9fe9ff', '#7cc8ff', '#b9b0ff', '#e8ffff'];
  const arm = (mb, ox, oy, oz, ang, len, width, thick, col, em) => {
    addOctahedron(mb, {
      cx: ox + Math.cos(ang) * len * 0.5, cy: oy + Math.sin(ang) * len * 0.5, cz: oz,
      r: 1, sx: width, sy: len * 0.5, sz: thick, rotationZ: ang - Math.PI / 2, color: col, emissive: em,
    });
  };
  return [
    part('extra-crystal-main', 0.855, mb => {
      for (let k = 0; k < 6; k++) {
        const a = Math.PI / 2 + k * Math.PI / 3;
        arm(mb, cx, cy, cz, a, R, R * 0.075, R * 0.055, iceCols[k % 3], 0.82);
        for (const sd of [-1, 1]) {
          const a2 = a + sd * Math.PI / 3;
          arm(mb, cx + Math.cos(a) * R * 0.60, cy + Math.sin(a) * R * 0.60, cz, a2, R * 0.36, R * 0.05, R * 0.042, iceCols[(k + (sd > 0 ? 1 : 2)) % 5], 0.92);
        }
        addOctahedron(mb, { cx: cx + Math.cos(a) * R * 1.02, cy: cy + Math.sin(a) * R * 1.02, cz, r: R * 0.075, sz: 0.8, rotationZ: a, color: '#ffffff', emissive: 1 });
      }
      addCylinder(mb, { a: [cx, cy, cz - R * 0.10], b: [cx, cy, cz + R * 0.10], r1: R * 0.17, r2: R * 0.13, sides: 6, caps: true, color: '#bfefff', color2: '#ffffff', emissive: 0.9 });
      addSphere(mb, { cx, cy, cz: cz + R * 0.02, r: R * 0.09, rings: 10, sectors: 14, color: '#ffffff', emissive: 1 });
      addTorus(mb, { cx, cy, cz, R: R * 0.46, r: R * 0.028, axis: 'z', tubular: 8, radial: 30, color: '#9d8cff', emissive: 0.75 });
    }),
    part('extra-crystal-sparks', 0.858, mb => {
      const sparks = [[R * 0.95, -R * 0.62, R * 0.12, R * 0.11, '#b9b0ff'], [-R * 0.86, R * 0.52, R * 0.08, R * 0.09, '#9fe9ff'], [R * 0.28, R * 1.02, -R * 0.10, R * 0.075, '#ffffff'], [-R * 0.55, -R * 0.92, -R * 0.06, R * 0.07, '#d9fbff']];
      for (let i = 0; i < sparks.length; i++) {
        const [dx, dy, dz, rr, colHex] = sparks[i];
        addOctahedron(mb, { cx: cx + dx, cy: cy + dy, cz: cz + dz, r: rr, sy: 1.4, sz: 0.9, rotationZ: 0.3 + i * 0.6, color: colHex, emissive: 1 });
      }
    }),
  ];
}

/* Gift sack: plump crimson sack tied with gold, presents peeking out and a tag. */
function buildGiftSack(cfg, L) {
  const br = L.body[3], s = br * 0.42;
  const gx = -br * 1.42, gz = -br * 0.62, gy = groundAt(gx, gz), cy = gy + s * 0.92;
  const red = '#c2344a', redHi = '#e6596d', redDark = '#7a1a2c';
  return [
    part('extra-gift-sack-bag', 0.885, mb => {
      addSphere(mb, { cx: gx, cy, cz: gz, r: s, sx: 1.04, sy: 0.96, sz: 0.98, rings: 20, sectors: 26, color: red, shade: redDark, noise: 0.035, seed: 811 });
      addTorus(mb, { cx: gx, cy: cy + s * 0.78, cz: gz, R: s * 0.34, r: s * 0.095, tubular: 10, radial: 24, color: P.gold, emissive: 0.18 });
      addCylinder(mb, { a: [gx, cy + s * 0.74, gz], b: [gx, cy + s * 1.06, gz], r1: s * 0.30, r2: s * 0.44, sides: 18, caps: true, color: redHi, color2: red });
      addTorus(mb, { cx: gx, cy: cy + s * 1.04, cz: gz, R: s * 0.42, r: s * 0.07, tubular: 8, radial: 24, color: redDark });
      const ex = gx, ey = cy - s * 0.06, er = s * 0.24, fz = gz + s * 0.985;
      for (let k = 0; k < 5; k++) {
        const a = Math.PI / 2 + k * Math.PI * 2 / 5;
        addOctahedron(mb, { cx: ex + Math.cos(a) * er * 0.52, cy: ey + Math.sin(a) * er * 0.52, cz: fz, r: 1, sx: er * 0.16, sy: er * 0.48, sz: er * 0.07, rotationZ: a - Math.PI / 2, color: k % 2 ? P.goldHi : P.gold, emissive: 0.32 });
      }
      addSphere(mb, { cx: ex, cy: ey, cz: fz + er * 0.07, r: er * 0.22, rings: 8, sectors: 12, color: P.goldHi, emissive: 0.4 });
    }),
    part('extra-gift-sack-presents', 0.888, mb => {
      addBox(mb, { cx: gx - s * 0.20, cy: cy + s * 1.10, cz: gz + s * 0.06, w: s * 0.40, h: s * 0.36, d: s * 0.36, rotationY: 0.35, rotationZ: -0.24, color: '#2f9e6e' });
      addBox(mb, { cx: gx - s * 0.18, cy: cy + s * 1.10, cz: gz + s * 0.09, w: s * 0.42, h: s * 0.08, d: s * 0.38, rotationY: 0.35, rotationZ: -0.24, color: P.goldHi, emissive: 0.18 });
      addBox(mb, { cx: gx + s * 0.22, cy: cy + s * 1.06, cz: gz - s * 0.04, w: s * 0.34, h: s * 0.32, d: s * 0.34, rotationY: -0.42, rotationZ: 0.20, color: '#7a4bd0' });
      addBox(mb, { cx: gx + s * 0.22, cy: cy + s * 1.06, cz: gz - s * 0.04, w: s * 0.09, h: s * 0.34, d: s * 0.36, rotationY: -0.42, rotationZ: 0.20, color: '#ff7a9c' });
      addSphere(mb, { cx: gx + s * 0.02, cy: cy + s * 1.27, cz: gz + s * 0.02, r: s * 0.15, rings: 8, sectors: 12, color: '#ffd166', shade: '#d4922a', noise: 0.05, seed: 823 });
    }),
    part('extra-gift-sack-tag', 0.891, mb => {
      addCylinder(mb, { a: [gx + s * 0.50, cy + s * 0.25, gz + s * 0.72], b: [gx + s * 0.72, cy - s * 0.12, gz + s * 0.80], r1: s * 0.018, r2: s * 0.018, sides: 6, caps: true, color: '#f6e7c8' });
      addBox(mb, { cx: gx + s * 0.76, cy: cy - s * 0.20, cz: gz + s * 0.82, w: s * 0.22, h: s * 0.28, d: s * 0.035, rotationZ: -0.22, color: '#fbf0d8' });
      addBox(mb, { cx: gx + s * 0.77, cy: cy - s * 0.20, cz: gz + s * 0.84, w: s * 0.05, h: s * 0.18, d: s * 0.02, rotationZ: -0.22, color: '#d63a52' });
    }),
  ];
}

/* Candy cane: striped hook standing beside the base. */
function buildCandyCane(cfg, L) {
  const br = L.body[3], r = br * 0.072, h = br * 1.32, hookR = br * 0.26;
  const bx = br * 0.88, bz = br * 1.22, gy = groundAt(bx, bz);
  const red = '#e02a44', redHi = '#ff5d70', white = '#fff7ee', whiteShade = '#e6d8ce';
  const pts = [], segs = 20, arcStart = 0.58;
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    if (t < arcStart) {
      pts.push([bx, gy + (h - hookR) * (t / arcStart), bz]);
    } else {
      const ang = Math.PI - ((t - arcStart) / (1 - arcStart)) * Math.PI;
      pts.push([bx + hookR + Math.cos(ang) * hookR, gy + h - hookR + Math.sin(ang) * hookR, bz]);
    }
  }
  return [
    part('extra-candy-cane', 0.895, mb => {
      for (let i = 0; i < segs; i++) {
        const isRed = i % 2 === 0;
        addCylinder(mb, { a: pts[i], b: pts[i + 1], r1: r, r2: r, sides: 12, caps: true, color: isRed ? red : white, color2: isRed ? redHi : whiteShade });
        if (i > 0) {
          const prevRed = i % 2 === 1;
          addSphere(mb, { cx: pts[i][0], cy: pts[i][1], cz: pts[i][2], r: r * 1.04, rings: 8, sectors: 12, color: prevRed ? red : white, shade: prevRed ? '#9a1529' : whiteShade });
        }
      }
      addSphere(mb, { cx: pts[0][0], cy: gy + r * 0.4, cz: bz, r: r * 0.95, rings: 8, sectors: 12, color: white, shade: whiteShade });
      addSphere(mb, { cx: pts[segs][0], cy: pts[segs][1], cz: bz, r: r * 1.02, rings: 8, sectors: 12, color: white, shade: whiteShade });
      /* little snow drift hugging the foot */
      addSphere(mb, { cx: bx, cy: gy + r * 0.15, cz: bz, r: r * 1.9, sx: 1.5, sy: 0.32, sz: 1.3, rings: 8, sectors: 14, color: '#f4f9ff', shade: '#b6d1ea', noise: 0.05, seed: 861 });
    }),
  ];
}

/* Penguin pal: small round penguin chick friend standing in front of the base. */
function buildPenguin(cfg, L) {
  const br = L.body[3], s = br * 0.26;
  const px = -br * 0.30, pz = br * 1.38, gy = groundAt(px, pz), by = gy + s * 1.22;
  const dark = '#1f2a3d', darkHi = '#35455f', light = '#f4f8ff', lightShade = '#cfdcee';
  const orange = '#ff9f1f', orangeHi = '#ffc65c';
  return [
    part('extra-penguin-body', 0.915, mb => {
      addSphere(mb, { cx: px, cy: by, cz: pz, r: s, sx: 0.95, sy: 1.28, sz: 0.92, rings: 16, sectors: 22, color: dark, shade: '#0d1420', noise: 0.015, seed: 905 });
      addSphere(mb, { cx: px, cy: by - s * 0.04, cz: pz + s * 0.34, r: s * 0.78, sx: 0.86, sy: 1.16, sz: 0.58, rings: 14, sectors: 18, color: light, shade: lightShade });
      for (const sd of [-1, 1]) addSphere(mb, { cx: px + sd * s * 0.82, cy: by + s * 0.02, cz: pz - s * 0.05, r: s * 0.42, sx: 0.34, sy: 1.05, sz: 0.70, rings: 10, sectors: 14, color: dark, shade: '#0a101a' });
      for (const sd of [-1, 1]) addSphere(mb, { cx: px + sd * s * 0.38, cy: gy + s * 0.08, cz: pz + s * 0.30, r: s * 0.26, sx: 1.05, sy: 0.34, sz: 1.35, rings: 8, sectors: 12, color: orange, shade: '#c96c0d' });
      addSphere(mb, { cx: px, cy: gy + s * 0.18, cz: pz - s * 0.62, r: s * 0.22, sx: 0.8, sy: 0.5, sz: 1.1, rings: 8, sectors: 12, color: dark, shade: '#0a101a' });
    }),
    part('extra-penguin-head', 0.92, mb => {
      const h0 = by + s * 1.02, hz0 = pz + s * 0.10, hr0 = s * 0.72;
      addSphere(mb, { cx: px, cy: h0, cz: hz0, r: hr0, sx: 1, sy: 0.95, sz: 0.96, rings: 16, sectors: 20, color: dark, shade: '#0d1420', noise: 0.015, seed: 911 });
      for (const sd of [-1, 1]) {
        addSphere(mb, { cx: px + sd * hr0 * 0.34, cy: h0 - hr0 * 0.10, cz: hz0 + hr0 * 0.68, r: hr0 * 0.46, sx: 0.9, sy: 1.02, sz: 0.48, rings: 10, sectors: 14, color: light, shade: lightShade });
        addSphere(mb, { cx: px + sd * hr0 * 0.34, cy: h0 + hr0 * 0.04, cz: hz0 + hr0 * 0.94, r: hr0 * 0.115, rings: 8, sectors: 12, color: '#11151e', shade: '#000000' });
        addSphere(mb, { cx: px + sd * hr0 * 0.34 - hr0 * 0.03, cy: h0 + hr0 * 0.085, cz: hz0 + hr0 * 1.03, r: hr0 * 0.038, rings: 6, sectors: 8, color: '#ffffff', emissive: 1 });
      }
      addCylinder(mb, { a: [px, h0 - hr0 * 0.08, hz0 + hr0 * 0.86], b: [px, h0 - hr0 * 0.18, hz0 + hr0 * 1.52], r1: hr0 * 0.22, r2: 0, sides: 10, caps: true, color: orangeHi, color2: orange });
      addSphere(mb, { cx: px, cy: h0 + hr0 * 0.92, cz: hz0, r: hr0 * 0.18, sx: 0.8, sy: 1.25, sz: 0.8, rings: 8, sectors: 10, color: darkHi, shade: dark });
    }),
  ];
}

/* Sled: little wooden sled with metal runners and a red bow, parked at the right rear. */
function buildSled(cfg, L) {
  const br = L.body[3], sx = br * 1.16, sz = -br * 0.98, gy = groundAt(sx, sz), th = 0.42;
  const c = Math.cos(th), sn = Math.sin(th);
  const pt = (lx, ly, lz) => [sx + lx * c + lz * sn, gy + ly, sz - lx * sn + lz * c];
  const wood = '#a86234', woodHi = '#c98850', woodDark = '#5e3218', metal = '#8a93a6', red = '#d3384c';
  const len = br * 0.46, halfW = br * 0.20, run = br * 0.052;
  return [
    part('extra-sled-runners', 0.907, mb => {
      for (const sd of [-1, 1]) {
        const x = sd * halfW;
        const a = pt(x, run, -len), b = pt(x, run, len * 0.72), m = pt(x, run, len), t = pt(x, run + br * 0.13, len + br * 0.12);
        addCylinder(mb, { a, b, r1: run, r2: run, sides: 10, caps: true, color: metal, color2: '#c6cedd' });
        addCylinder(mb, { a: b, b: m, r1: run, r2: run, sides: 10, caps: true, color: metal, color2: '#c6cedd' });
        addCylinder(mb, { a: m, b: t, r1: run, r2: run * 0.78, sides: 10, caps: true, color: metal, color2: '#c6cedd' });
        addSphere(mb, { cx: t[0], cy: t[1], cz: t[2], r: run * 0.9, rings: 8, sectors: 10, color: '#d7deea', shade: '#8b95a8' });
        for (const zz of [-len * 0.68, len * 0.48]) {
          addCylinder(mb, { a: pt(x, run, zz), b: pt(x, run + br * 0.13, zz), r1: run * 0.62, r2: run * 0.62, sides: 8, caps: true, color: wood, color2: woodDark });
        }
      }
    }),
    part('extra-sled-deck', 0.911, mb => {
      for (const sd of [-1, 1]) {
        addCylinder(mb, { a: pt(sd * halfW, run + br * 0.15, -len * 0.86), b: pt(sd * halfW, run + br * 0.15, len * 0.86), r1: run * 0.72, r2: run * 0.72, sides: 8, caps: true, color: wood, color2: woodDark });
      }
      for (let i = 0; i < 7; i++) {
        const lz = -len * 0.80 + (i / 6) * len * 1.60, p = pt(0, run + br * 0.19, lz);
        addBox(mb, { cx: p[0], cy: p[1], cz: p[2], w: br * 0.40, h: br * 0.036, d: br * 0.075, rotationY: th, color: i % 2 ? woodHi : wood });
      }
      addCylinder(mb, { a: pt(-halfW, run + br * 0.22, len * 0.78), b: pt(halfW, run + br * 0.22, len * 0.78), r1: run * 0.7, r2: run * 0.7, sides: 8, caps: true, color: woodDark });
      const bow = pt(0, run + br * 0.26, len * 0.84);
      for (const sd of [-1, 1]) {
        addSphere(mb, { cx: bow[0] + sd * br * 0.075 * c, cy: bow[1], cz: bow[2] - sd * br * 0.075 * sn, r: br * 0.070, sx: 1.5, sy: 0.72, sz: 0.42, rings: 8, sectors: 12, color: red, shade: P.redDark });
      }
      addSphere(mb, { cx: bow[0], cy: bow[1], cz: bow[2] + br * 0.02, r: br * 0.038, rings: 8, sectors: 10, color: P.redHi, emissive: 0.08 });
    }),
  ];
}

// ---------------------------------------------------------------- assembly
const HAT_BUILDERS = { top: buildTopHat, beanie: buildBeanie, bucket: buildBucket, crown: buildCrown, earmuffs: buildEarmuffs, santa: buildSanta };
const EXTRA_BUILDERS = {
  holly: buildHolly, bird: buildBird, lantern: buildLantern, broom: buildBroom, cocoa: buildCocoa,
  'gift-sack': buildGiftSack, 'candy-cane': buildCandyCane, 'star-friend': buildStarFriend, wings: buildWings,
  penguin: buildPenguin, sled: buildSled, crystal: buildCrystal,
};
const EXTRA_ORDER = ['holly', 'bird', 'lantern', 'broom', 'cocoa', 'gift-sack', 'candy-cane', 'star-friend', 'wings', 'penguin', 'sled', 'crystal'];
export function buildOutfitParts(config = {}) {
  const cfg = config || {};
  const L = BODY_LAYOUT[cfg.body] || BODY_LAYOUT.classic;
  const S = SCARVES[cfg.scarf] || SCARVES.crimson;
  const hat = HAT_BUILDERS[cfg.hat] ? cfg.hat : 'top';
  const out = [...buildScarf(cfg, L, S), ...HAT_BUILDERS[hat](L, S)];
  const extras = new Set(Array.isArray(cfg.extras) ? cfg.extras : []);
  for (const key of EXTRA_ORDER) {
    if (extras.has(key)) out.push(...EXTRA_BUILDERS[key](cfg, L, S));
  }
  return out.sort((a, b) => a.order - b.order);
}
