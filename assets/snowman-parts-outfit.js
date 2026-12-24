// Snowman outfit parts: scarf, five hats and configurable extras.
// Geometry API comes from ./snowman-geometry.js (see docs/SNOWMAN-ENGINE-CONTRACT.md).
import {
  BODY_LAYOUT, color, MeshBuilder, addSphere, addCylinder, addTorus, addBox, makePart,
} from './snowman-geometry.js';
const SCARVES = {
  crimson: { main: '#c41f3d', light: '#f0526b', dark: '#7d0f27', stripe: '#ffd7a0', ribbon: '#f0b64a', cuff: '#f7ead6', pom: '#fff3e2' },
  emerald: { main: '#0f8f63', light: '#3fd6a0', dark: '#07563c', stripe: '#ffe08a', ribbon: '#f2c45a', cuff: '#f7ead6', pom: '#fff3e2' },
  gold: { main: '#d99a22', light: '#ffd166', dark: '#8c5c10', stripe: '#b5223c', ribbon: '#b5223c', cuff: '#fbf0de', pom: '#fff6ea' },
  violet: { main: '#6d3bd0', light: '#a883f8', dark: '#42208e', stripe: '#ffd27d', ribbon: '#f2c45a', cuff: '#f7ead6', pom: '#fff3e2' },
  ice: { main: '#3aa6dc', light: '#a5e6ff', dark: '#1f6ea8', stripe: '#ffffff', ribbon: '#e8f6ff', cuff: '#f4fbff', pom: '#ffffff' },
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
    const rings = [[-2, 0.975, S.dark], [-1, 0.995, S.main], [0, 1.03, S.stripe], [1, 0.995, S.light], [2, 0.97, S.main]];
    for (const [k, rr, hex] of rings) {
      addTorus(mb, { cx: 0, cy: cy + k * tube * 0.62, cz: 0, R: R * rr, r: tube * 0.58, tubular: 10, radial: 36, color: hex });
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
    addSphere(mb, { cx: pts[0][0], cy: pts[0][1] + Rm * 0.02, cz: pts[0][2] - Rm * 0.01, r: Rm * 0.15, sx: 1.15, sy: 0.9, sz: 0.8, rings: 10, sectors: 18, color: S.main, shade: S.dark });
    const cols = [S.main, S.main, S.stripe, S.main, S.light, S.main];
    for (let i = 0; i < n; i++) {
      const a = pts[i], b = pts[i + 1];
      const px = (a[0] + b[0]) / 2, py = (a[1] + b[1]) / 2, pz = (a[2] + b[2]) / 2;
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const w = Rm * 0.155 * (1 + 0.08 * i / n);
      addSphere(mb, { cx: px, cy: py, cz: pz, r: w, sx: 1, sy: (len * 0.62) / w, sz: (Rm * 0.078) / w, rings: 10, sectors: 18, color: cols[i], shade: S.dark });
      for (let k = -1; k <= 1; k++) {
        addSphere(mb, { cx: px + k * w * 0.52, cy: py, cz: pz + Rm * 0.06, r: w * 0.25, sx: 1, sy: (len * 0.66) / (w * 0.25), sz: 0.8, rings: 6, sectors: 8, color: i === 2 || i === 4 ? S.light : cols[i], shade: S.dark, noise: 0.05, seed: i * 5 + k + 3 });
      }
    }
  }));
  const xb = x0 - Rm * 0.10, wb = Rm * 0.165;
  for (let i = 0; i < 4; i++) {
    const fx = xb + (i - 1.5) * wb * 0.62, fz = surfZ(fx, yBot) + Rm * 0.085;
    const fy = yBot + Rm * 0.03, len = Rm * (0.20 + 0.035 * ((i * 7) % 3));
    const hex = i % 2 ? S.light : S.stripe;
    out.push(part('scarf-fringe-' + i, 0.664 + i * 0.002, mb => {
      addCylinder(mb, { a: [fx - wb * 0.12, fy, fz], b: [fx - wb * 0.22, fy - len, fz + Rm * 0.015], r1: Rm * 0.022, r2: Rm * 0.034, sides: 7, caps: true, color: hex });
      addCylinder(mb, { a: [fx + wb * 0.12, fy, fz], b: [fx + wb * 0.20, fy - len * 0.9, fz + Rm * 0.012], r1: Rm * 0.022, r2: Rm * 0.034, sides: 7, caps: true, color: hex });
      addSphere(mb, { cx: fx, cy: fy - len * 0.55, cz: fz + Rm * 0.02, r: Rm * 0.045, sx: 1.1, sy: 1.4, sz: 0.75, rings: 7, sectors: 10, color: i % 2 ? S.dark : S.main });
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
// ---------------------------------------------------------------- assembly
const HAT_BUILDERS = { top: buildTopHat, beanie: buildBeanie, bucket: buildBucket, crown: buildCrown, earmuffs: buildEarmuffs };
const EXTRA_BUILDERS = { holly: buildHolly, bird: buildBird, lantern: buildLantern, broom: buildBroom, cocoa: buildCocoa };
export function buildOutfitParts(config = {}) {
  const cfg = config || {};
  const L = BODY_LAYOUT[cfg.body] || BODY_LAYOUT.classic;
  const S = SCARVES[cfg.scarf] || SCARVES.crimson;
  const hat = HAT_BUILDERS[cfg.hat] ? cfg.hat : 'top';
  const out = [...buildScarf(cfg, L, S), ...HAT_BUILDERS[hat](L, S)];
  const extras = new Set(Array.isArray(cfg.extras) ? cfg.extras : []);
  for (const key of ['holly', 'bird', 'lantern', 'broom', 'cocoa']) {
    if (extras.has(key)) out.push(...EXTRA_BUILDERS[key](cfg, L, S));
  }
  return out.sort((a, b) => a.order - b.order);
}
