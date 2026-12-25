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
  plaid: { main: '#b3263d', light: '#e04a5f', dark: '#6d1226', stripe: '#f4cf6a', ribbon: '#2f8a5b', cuff: '#f3e7d2', pom: '#f7ead6', pattern: 'plaid', accent: '#2f8a5b', accent2: '#f4cf6a' },
  'snow-dots': { main: '#1f3b7a', light: '#4a6fc4', dark: '#10224b', stripe: '#ffffff', ribbon: '#ffffff', cuff: '#eef4ff', pom: '#ffffff', pattern: 'dots' },
  'candy-stripe': { main: '#e02a44', light: '#ff6b7f', dark: '#9a1529', stripe: '#fff7ee', ribbon: '#fff7ee', cuff: '#fff7ee', pom: '#ffffff', pattern: 'candy' },
  aurora: { main: '#2fe0c8', light: '#b58cff', dark: '#2a1f7a', stripe: '#ff7ad9', ribbon: '#5cf7d6', cuff: '#e8fbff', pom: '#efffff', pattern: 'aurora', auroraCols: ['#3af2d0', '#4fd2ff', '#8f7dff', '#d07bff', '#ff7ad9'] },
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
  const pat = S.pattern || '';
  const bands = S.bands;
  const aur = S.auroraCols || [S.main, S.light, S.stripe];
  const em = pat === 'aurora' ? 0.46 : 0;
  const out = [];
  out.push(part('scarf-wrap', 0.58, mb => {
    if (pat === 'candy') {
      /* Candy-stripe scarf: alternating peppermint red and cream knitted rings. */
      for (let k = -3; k <= 3; k++) {
        const isRed = ((k + 3) % 2) === 0;
        addTorus(mb, { cx: 0, cy: cy + k * tube * 0.5, cz: 0, R: R * (1.01 - Math.abs(k) * 0.012), r: tube * 0.54, tubular: 10, radial: 36, color: isRed ? S.main : S.stripe });
      }
    } else if (pat === 'aurora') {
      /* Aurora scarf: five luminous colour bands and a soft teal outer aura ring. */
      for (let k = 0; k < 5; k++) {
        addTorus(mb, { cx: 0, cy: cy + (k - 2) * tube * 0.58, cz: 0, R: R * (1.025 - Math.abs(k - 2) * 0.016), r: tube * 0.52, tubular: 10, radial: 36, color: aur[k % aur.length], emissive: 0.56 });
      }
      addTorus(mb, { cx: 0, cy, cz: 0, R: R * 1.075, r: tube * 0.34, tubular: 8, radial: 32, color: '#5cf7d6', emissive: 0.24 });
      for (let k = 0; k < 7; k++) {
        const a = (k / 7) * Math.PI * 2 + 0.3;
        if (Math.cos(a) < -0.1) continue;
        addOctahedron(mb, { cx: Math.sin(a) * R * 1.02, cy: cy + tube * (1.45 + 0.2 * (k % 2)), cz: Math.cos(a) * R * 1.02, r: tube * 0.2, sy: 1.35, sz: 0.8, color: ['#c8fff4', '#ffe6fb', '#d9d0ff'][k % 3], emissive: 1 });
      }
    } else if (pat === 'plaid') {
      /* Tartan scarf: deep red wrap crossed by forest-green bands and gold lines. */
      addTorus(mb, { cx: 0, cy, cz: 0, R: R * 1.01, r: tube * 0.96, tubular: 12, radial: 36, color: S.main });
      for (const [dy, col, rr, rt] of [[-0.74, S.accent, 0.985, 0.34], [0.74, S.accent, 0.965, 0.34], [-0.2, S.stripe, 1.03, 0.2], [0.3, S.accent2, 1.005, 0.2]]) {
        addTorus(mb, { cx: 0, cy: cy + dy * tube * 0.52, cz: 0, R: R * rr, r: tube * rt, tubular: 8, radial: 36, color: col });
      }
      for (let k = 0; k < 16; k++) {
        const a = (k / 16) * Math.PI * 2 + 0.1;
        if (Math.cos(a) < -0.2) continue;
        addBox(mb, { cx: Math.sin(a) * R * 1.045, cy, cz: Math.cos(a) * R * 1.045, w: tube * 0.3, h: tube * 1.82, d: tube * 0.22, rotationY: a, color: k % 2 ? S.accent : S.stripe });
      }
    } else if (pat === 'dots') {
      /* Snow-dot scarf: navy knit with snowy white polka dots. */
      addTorus(mb, { cx: 0, cy, cz: 0, R: R * 1.01, r: tube * 0.94, tubular: 12, radial: 36, color: S.dark });
      addTorus(mb, { cx: 0, cy: cy - tube * 0.36, cz: 0, R: R * 1.015, r: tube * 0.44, tubular: 10, radial: 36, color: S.main });
      addTorus(mb, { cx: 0, cy: cy + tube * 0.36, cz: 0, R: R * 1.0, r: tube * 0.44, tubular: 10, radial: 36, color: S.light });
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * Math.PI * 2 + 0.2;
        if (Math.cos(a) < -0.25) continue;
        const rr = R * 1.06 + (k % 2) * tube * 0.03;
        addSphere(mb, { cx: Math.sin(a) * rr, cy: cy + ((k % 3) - 1) * tube * 0.5, cz: Math.cos(a) * rr, r: tube * 0.3, sx: 1.05, sy: 1.05, sz: 0.55, rings: 6, sectors: 10, color: '#ffffff', shade: '#c9d9f4' });
      }
    } else if (S.bands) {
      addTorus(mb, { cx: 0, cy, cz: 0, R, r: tube * 0.92, tubular: 12, radial: 36, color: S.dark });
      /* Seven snug colour bands (red → violet) stacked around the neck. */
      const offs = [-3, -2, -1, 0, 1, 2, 3], fac = [0.972, 0.988, 1.0, 1.032, 1.0, 0.988, 0.972];
      for (let k = 0; k < offs.length; k++) {
        addTorus(mb, { cx: 0, cy: cy + offs[k] * tube * 0.49, cz: 0, R: R * fac[k], r: tube * 0.52, tubular: 10, radial: 36, color: S.bands[k % S.bands.length] });
      }
    } else {
      addTorus(mb, { cx: 0, cy, cz: 0, R, r: tube * 0.92, tubular: 12, radial: 36, color: S.dark });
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
    const patCols = pat === 'plaid' ? [S.main, S.accent, S.main, S.stripe, S.accent2, S.main]
      : pat === 'dots' ? [S.dark, S.main, S.light, S.main, S.dark, S.main]
      : pat === 'candy' ? [S.main, S.stripe, S.main, S.stripe, S.main, S.main]
      : pat === 'aurora' ? [0, 1, 2, 3, 4, 1].map(k => aur[k % aur.length]) : null;
    const topColor = bands ? bands[0] : pat === 'aurora' ? aur[0] : S.main;
    addSphere(mb, { cx: pts[0][0], cy: pts[0][1] + Rm * 0.02, cz: pts[0][2] - Rm * 0.01, r: Rm * 0.15, sx: 1.15, sy: 0.9, sz: 0.8, rings: 10, sectors: 18, color: topColor, shade: S.dark, emissive: em });
    const cols = bands
      ? [bands[0], bands[1], bands[2], bands[3], bands[4], bands[5]]
      : patCols || [S.main, S.main, S.stripe, S.main, S.light, S.main];
    const knitColor = (i, k) => {
      if (bands) return bands[(i + 1 + k + 7) % 7];
      if (pat === 'plaid') return k === 0 ? (i % 2 ? S.accent2 : S.stripe) : ((i + k) % 2 ? S.accent : S.main);
      if (pat === 'dots') return k === 0 ? (i % 2 ? '#ffffff' : S.light) : (k < 0 ? '#ffffff' : (i % 2 ? S.light : S.dark));
      if (pat === 'candy') return k === 0 ? (i % 2 ? S.main : S.stripe) : (i % 2 ? S.stripe : S.main);
      if (pat === 'aurora') return aur[(i * 2 + k + 7) % aur.length];
      return i === 2 || i === 4 ? S.light : cols[i];
    };
    for (let i = 0; i < n; i++) {
      const a = pts[i], b = pts[i + 1];
      const px = (a[0] + b[0]) / 2, py = (a[1] + b[1]) / 2, pz = (a[2] + b[2]) / 2;
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const w = Rm * 0.155 * (1 + 0.08 * i / n);
      addSphere(mb, { cx: px, cy: py, cz: pz, r: w, sx: 1, sy: (len * 0.62) / w, sz: (Rm * 0.078) / w, rings: 10, sectors: 18, color: cols[i], shade: bands ? bands[Math.max(0, i - 1)] : S.dark, emissive: em });
      for (let k = -1; k <= 1; k++) {
        addSphere(mb, { cx: px + k * w * 0.52, cy: py, cz: pz + Rm * 0.06, r: w * 0.25, sx: 1, sy: (len * 0.66) / (w * 0.25), sz: 0.8, rings: 6, sectors: 8, color: knitColor(i, k), shade: S.dark, noise: 0.05, seed: i * 5 + k + 3, emissive: pat === 'aurora' ? 0.6 : 0 });
      }
      if (pat === 'plaid') {
        /* Horizontal tartan bars and a long gold thread running down the tail. */
        if (i % 2 === 0) addSphere(mb, { cx: px, cy: py, cz: pz + Rm * 0.072, r: Rm * 0.148, sx: 1.04, sy: 0.3, sz: 0.3, rings: 6, sectors: 12, color: i % 4 === 0 ? S.stripe : S.accent2 });
        addSphere(mb, { cx: px, cy: py, cz: pz + Rm * 0.094, r: Rm * 0.032, sx: 1, sy: (len * 0.66) / (Rm * 0.032), sz: 0.72, rings: 6, sectors: 8, color: i % 2 ? S.accent : S.stripe });
      } else if (pat === 'dots') {
        addSphere(mb, { cx: px + (i % 2 ? Rm * 0.055 : -Rm * 0.04), cy: py + Rm * 0.03, cz: pz + Rm * 0.088, r: Rm * 0.036, sx: 1.12, sy: (len * 0.48) / (Rm * 0.036), sz: 0.42, rings: 6, sectors: 10, color: '#ffffff', shade: '#cddbf5' });
      } else if (pat === 'aurora') {
        addOctahedron(mb, { cx: px + Rm * 0.10, cy: py, cz: pz + Rm * 0.11, r: Rm * 0.024, sy: 1.3, rotationZ: i * 0.5, color: aur[(i + 1) % aur.length], emissive: 1 });
      }
    }
    if (pat === 'aurora') {
      const e = pts[n];
      addSphere(mb, { cx: e[0], cy: e[1] - Rm * 0.055, cz: e[2] + Rm * 0.04, r: Rm * 0.05, rings: 8, sectors: 12, color: '#fff6e8', emissive: 0.9 });
    }
  }));
  const xb = x0 - Rm * 0.10, wb = Rm * 0.165;
  const fringeMain = i => bands ? bands[(i * 2) % bands.length]
    : pat === 'plaid' ? (i % 2 ? S.accent : S.stripe)
    : pat === 'dots' ? (i % 2 ? '#ffffff' : S.light)
    : pat === 'candy' ? (i % 2 ? S.stripe : S.main)
    : pat === 'aurora' ? aur[(i * 2) % aur.length]
    : (i % 2 ? S.light : S.stripe);
  const fringeTip = i => bands ? bands[(i * 2 + 1) % bands.length]
    : pat === 'plaid' ? (i % 2 ? S.accent2 : S.main)
    : pat === 'dots' ? (i % 2 ? S.light : '#ffffff')
    : pat === 'candy' ? (i % 2 ? S.main : S.stripe)
    : pat === 'aurora' ? aur[(i * 2 + 1) % aur.length]
    : (i % 2 ? S.dark : S.main);
  for (let i = 0; i < 4; i++) {
    const fx = xb + (i - 1.5) * wb * 0.62, fz = surfZ(fx, yBot) + Rm * 0.085;
    const fy = yBot + Rm * 0.03, len = Rm * (0.20 + 0.035 * ((i * 7) % 3));
    const hex = fringeMain(i);
    const tipHex = fringeTip(i);
    out.push(part('scarf-fringe-' + i, 0.664 + i * 0.002, mb => {
      addCylinder(mb, { a: [fx - wb * 0.12, fy, fz], b: [fx - wb * 0.22, fy - len, fz + Rm * 0.015], r1: Rm * 0.022, r2: Rm * 0.034, sides: 7, caps: true, color: hex, emissive: em });
      addCylinder(mb, { a: [fx + wb * 0.12, fy, fz], b: [fx + wb * 0.20, fy - len * 0.9, fz + Rm * 0.012], r1: Rm * 0.022, r2: Rm * 0.034, sides: 7, caps: true, color: hex, emissive: em });
      addSphere(mb, { cx: fx, cy: fy - len * 0.55, cz: fz + Rm * 0.02, r: Rm * 0.045, sx: 1.1, sy: 1.4, sz: 0.75, rings: 7, sectors: 10, color: tipHex, emissive: pat === 'aurora' ? 0.62 : 0 });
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
/* Reindeer antlers: forked wooden antlers, red headband, glowing red nose badge and jingle bells. */
function buildReindeer(L, S) {
  const Rh = L.head[3], hy = L.head[1], yB = hy + Rh * 0.68;
  const horn = '#8f5a30', hornHi = '#c58a4e', hornDark = '#5a3218';
  const out = [];
  out.push(part('hat-reindeer-band', 0.72, mb => {
    addTorus(mb, { cx: 0, cy: yB, cz: 0, R: Rh * 0.93, r: Rh * 0.085, tubular: 12, radial: 36, color: '#a52a3c' });
    addTorus(mb, { cx: 0, cy: yB + Rh * 0.06, cz: 0, R: Rh * 0.915, r: Rh * 0.034, tubular: 8, radial: 36, color: P.gold, emissive: 0.12 });
    addTorus(mb, { cx: 0, cy: yB - Rh * 0.06, cz: 0, R: Rh * 0.92, r: Rh * 0.034, tubular: 8, radial: 36, color: P.gold, emissive: 0.12 });
    for (const sd of [-1, 1]) {
      addSphere(mb, { cx: sd * Rh * 0.5, cy: yB + Rh * 0.07, cz: -Rh * 0.02, r: Rh * 0.2, sx: 1.2, sy: 0.72, sz: 1.0, rings: 10, sectors: 16, color: '#f7efe2', shade: '#cdbda6', noise: 0.07, seed: 311 + sd });
    }
  }));
  out.push(part('hat-reindeer-antlers', 0.74, mb => {
    for (const sd of [-1, 1]) {
      const B = (x, y, z) => [sd * Rh * x, yB + Rh * y, Rh * z];
      const beam = [B(0.46, 0.02, -0.04), B(0.62, 0.36, -0.10), B(0.86, 0.66, -0.06), B(0.82, 0.96, 0.04), B(0.94, 1.18, 0.10), B(0.88, 1.34, 0.12)];
      for (let i = 0; i < beam.length - 1; i++) {
        addCylinder(mb, { a: beam[i], b: beam[i + 1], r1: Rh * (0.088 - i * 0.011), r2: Rh * (0.078 - i * 0.011), sides: 10, caps: true, color: i % 2 ? horn : hornHi, color2: i % 2 ? hornDark : horn });
        if (i > 0) addSphere(mb, { cx: beam[i][0], cy: beam[i][1], cz: beam[i][2], r: Rh * (0.092 - i * 0.011), rings: 8, sectors: 12, color: horn, shade: hornDark });
      }
      const tip = beam[beam.length - 1];
      addSphere(mb, { cx: tip[0], cy: tip[1] + Rh * 0.02, cz: tip[2], r: Rh * 0.06, rings: 8, sectors: 12, color: hornHi, shade: horn });
      const tines = [[1, 0.34, 0.34, 0.40, 0.058], [2, 0.42, 0.26, 0.38, 0.050], [3, -0.30, 0.34, 0.34, 0.044], [4, 0.40, 0.20, 0.26, 0.038]];
      for (const [idx, dx, dy, ln, rr] of tines) {
        const a = beam[idx], b = [a[0] + sd * Rh * dx, a[1] + Rh * dy, a[2] + Rh * 0.08];
        addCylinder(mb, { a, b, r1: Rh * rr, r2: Rh * rr * 0.55, sides: 8, caps: true, color: hornHi, color2: horn });
        addCylinder(mb, { a: b, b: [b[0] + sd * Rh * dx * 0.35, b[1] + Rh * ln * 0.45, b[2] + Rh * 0.05], r1: Rh * rr * 0.55, r2: Rh * rr * 0.22, sides: 7, caps: true, color: horn, color2: hornDark });
        addSphere(mb, { cx: a[0], cy: a[1], cz: a[2], r: Rh * rr * 1.08, rings: 8, sectors: 12, color: horn, shade: hornDark });
      }
    }
  }));
  out.push(part('hat-reindeer-bells', 0.80, mb => {
    /* Rudolph red nose badge on the band centre + two golden jingle bells at the temples. */
    const nz = Rh * 0.92;
    addSphere(mb, { cx: 0, cy: yB + Rh * 0.02, cz: nz, r: Rh * 0.17, rings: 14, sectors: 20, color: '#ff3b52', shade: '#b3122c', emissive: 0.72 });
    addSphere(mb, { cx: -Rh * 0.055, cy: yB + Rh * 0.085, cz: nz + Rh * 0.115, r: Rh * 0.052, rings: 8, sectors: 12, color: '#fff2f0', emissive: 1 });
    addTorus(mb, { cx: 0, cy: yB + Rh * 0.02, cz: nz - Rh * 0.02, R: Rh * 0.185, r: Rh * 0.034, axis: 'z', tubular: 8, radial: 22, color: P.goldHi, emissive: 0.3 });
    for (const sd of [-1, 1]) {
      const bx = sd * Rh * 0.99, by = yB - Rh * 0.16, bz = Rh * 0.22;
      addSphere(mb, { cx: bx, cy: by, cz: bz, r: Rh * 0.125, rings: 12, sectors: 16, color: P.gold, shade: P.goldDark, emissive: 0.36 });
      addTorus(mb, { cx: bx, cy: by - Rh * 0.015, cz: bz, R: Rh * 0.112, r: Rh * 0.026, tubular: 8, radial: 20, color: P.goldHi, emissive: 0.45 });
      addCylinder(mb, { a: [bx, by + Rh * 0.11, bz], b: [bx - sd * Rh * 0.04, by + Rh * 0.19, bz - Rh * 0.02], r1: Rh * 0.03, r2: Rh * 0.03, sides: 7, caps: true, color: P.red });
      addSphere(mb, { cx: bx, cy: by - Rh * 0.06, cz: bz + Rh * 0.105, r: Rh * 0.045, rings: 8, sectors: 12, color: P.goldDark, emissive: 0.1 });
    }
  }));
  return out;
}

/* Nightcap: long indigo sleeping cap drooping left with gold stars, cream cuff and big pompom. */
function buildNightcap(L, S) {
  const Rh = L.head[3], hy = L.head[1], yB = hy + Rh * 0.68;
  const blue = '#3543b8', blueHi = '#6272ee', blueDark = '#1d2678', cream = '#f7efdd', creamShade = '#d6c8ad';
  const path = [
    [[0, yB + Rh * 0.02, 0], Rh * 0.88],
    [[0, yB + Rh * 0.34, 0], Rh * 0.74],
    [[-Rh * 0.08, yB + Rh * 0.68, Rh * 0.02], Rh * 0.56],
    [[-Rh * 0.36, yB + Rh * 0.92, Rh * 0.04], Rh * 0.40],
    [[-Rh * 0.72, yB + Rh * 0.88, Rh * 0.04], Rh * 0.27],
    [[-Rh * 1.02, yB + Rh * 0.62, Rh * 0.02], Rh * 0.18],
    [[-Rh * 1.16, yB + Rh * 0.28, 0], Rh * 0.11],
  ];
  const out = [];
  out.push(part('hat-nightcap-cone', 0.72, mb => {
    for (let i = 0; i < path.length - 1; i++) {
      const [a, r1] = path[i], [b, r2] = path[i + 1];
      addCylinder(mb, { a, b, r1, r2, sides: 20, caps: true, color: i % 2 ? blue : blueHi, color2: i % 2 ? blueDark : blue });
      if (i > 0) addSphere(mb, { cx: a[0], cy: a[1], cz: a[2], r: r1 * 1.03, rings: 10, sectors: 18, color: blue, shade: blueDark });
    }
    addSphere(mb, { cx: 0, cy: yB + Rh * 0.02, cz: 0, r: Rh * 0.88, sy: 0.12, rings: 10, sectors: 24, color: blueDark, shade: '#101648' });
  }));
  out.push(part('hat-nightcap-stars', 0.74, mb => {
    const stars = [[0.0, 0.44, 0.705, 0.10], [-0.12, 0.72, 0.53, 0.09], [-0.36, 0.86, 0.40, 0.085], [-0.70, 0.88, 0.255, 0.075], [-0.98, 0.62, 0.16, 0.062], [0.44, 0.36, 0.59, 0.075], [-0.2, 0.58, 0.60, 0.06]];
    for (let i = 0; i < stars.length; i++) {
      const [sx, sy, sz, sr] = stars[i];
      addOctahedron(mb, { cx: sx * Rh, cy: yB + sy * Rh, cz: sz * Rh, r: sr * Rh, sx: 1, sy: 1, sz: 0.34, rotationZ: 0.25 + i * 0.5, color: i % 2 ? P.goldHi : P.gold, emissive: 0.46 });
    }
  }));
  out.push(part('hat-nightcap-cuff', 0.765, mb => {
    addTorus(mb, { cx: 0, cy: yB, cz: 0, R: Rh * 0.89, r: Rh * 0.135, tubular: 14, radial: 40, color: cream });
    addTorus(mb, { cx: 0, cy: yB + Rh * 0.085, cz: 0, R: Rh * 0.875, r: Rh * 0.045, tubular: 8, radial: 36, color: blueHi });
    addTorus(mb, { cx: 0, cy: yB - Rh * 0.085, cz: 0, R: Rh * 0.875, r: Rh * 0.045, tubular: 8, radial: 36, color: blue });
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 + 0.1, rr = Rh * 0.89 + Rh * 0.115;
      addSphere(mb, { cx: Math.sin(a) * rr, cy: yB + Rh * 0.02 * Math.sin(i * 1.9), cz: Math.cos(a) * rr, r: Rh * 0.06, sx: 0.6, sy: 2.0, sz: 0.8, rings: 6, sectors: 10, color: i % 2 ? '#fffaf0' : cream, shade: creamShade, noise: 0.05, seed: 360 + i });
    }
  }));
  out.push(part('hat-nightcap-pom', 0.80, mb => {
    const tip = path[path.length - 1][0];
    const px = tip[0] - Rh * 0.04, py = tip[1] - Rh * 0.13, pz = tip[2];
    addSphere(mb, { cx: px, cy: py, cz: pz, r: Rh * 0.2, rings: 14, sectors: 20, color: '#fffaf0', shade: creamShade, noise: 0.08, seed: 371 });
    const offs = [[0.14, 0.06, 0.04], [-0.13, 0.07, 0.05], [0.02, -0.15, 0.05], [0.04, 0.10, -0.13], [-0.07, 0.09, 0.11], [0.07, -0.10, -0.09], [-0.02, -0.02, 0.15]];
    for (let i = 0; i < offs.length; i++) {
      addSphere(mb, { cx: px + offs[i][0] * Rh, cy: py + offs[i][1] * Rh, cz: pz + offs[i][2] * Rh, r: Rh * 0.105, rings: 10, sectors: 14, color: i % 2 ? cream : '#fffaf0', shade: creamShade, noise: 0.07, seed: 372 + i });
    }
  }));
  return out;
}

/* Halo: floating luminous golden ring with twin aura rims and orbiting sparkles above the head. */
function buildHalo(L, S) {
  const Rh = L.head[3], hy = L.head[1];
  const cy = hy + Rh * 1.62, R = Rh * 0.6;
  const out = [];
  out.push(part('hat-halo-glow', 0.7, mb => {
    addTorus(mb, { cx: 0, cy: cy - Rh * 0.085, cz: 0, R: R * 1.035, r: Rh * 0.032, tubular: 8, radial: 44, color: '#ffcf55', emissive: 0.38 });
    addTorus(mb, { cx: 0, cy: cy + Rh * 0.085, cz: 0, R: R * 0.965, r: Rh * 0.032, tubular: 8, radial: 44, color: '#ffcf55', emissive: 0.38 });
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + 0.15;
      addOctahedron(mb, { cx: Math.sin(a) * R * 1.03, cy: cy + Rh * 0.02 * Math.sin(i * 2.1), cz: Math.cos(a) * R * 1.03, r: Rh * (i % 2 ? 0.04 : 0.055), sy: 1.4, color: '#fff3c0', emissive: 0.85 });
    }
  }));
  out.push(part('hat-halo-ring', 0.74, mb => {
    addTorus(mb, { cx: 0, cy, cz: 0, R, r: Rh * 0.056, tubular: 14, radial: 44, color: '#ffe07a', emissive: 0.92 });
    addTorus(mb, { cx: 0, cy: cy - Rh * 0.022, cz: 0, R: R * 0.988, r: Rh * 0.024, tubular: 8, radial: 40, color: '#fffbe6', emissive: 1 });
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + 0.5;
      addSphere(mb, { cx: Math.sin(a) * R, cy: cy - Rh * 0.06, cz: Math.cos(a) * R, r: Rh * 0.052, rings: 8, sectors: 12, color: '#fffdf0', emissive: 1 });
    }
    addOctahedron(mb, { cx: 0, cy: cy + Rh * 0.18, cz: -R * 0.5, r: Rh * 0.085, sy: 1.45, sz: 0.5, color: '#fff0a8', emissive: 1 });
  }));
  return out;
}

/* Trapper hat: furry ushanka with shearling brow roll, quilted teal top, ear flaps and tied pompoms. */
function buildTrapper(L, S) {
  const Rh = L.head[3], hy = L.head[1], yB = hy + Rh * 0.68;
  const fur = '#8a5a34', furDark = '#553018', lining = '#f1e3c8', liningShade = '#cbb794', teal = '#2f6b5e', tealDark = '#184038', tealHi = '#4c9a88';
  const yc = yB + Rh * 0.16;
  const out = [];
  out.push(part('hat-trapper-crown', 0.72, mb => {
    addSphere(mb, { cx: 0, cy: yc, cz: 0, r: Rh * 1.0, sy: 0.84, sz: 1.0, rings: 20, sectors: 32, color: fur, shade: furDark, noise: 0.045, seed: 331 });
    addSphere(mb, { cx: 0, cy: yc + Rh * 0.2, cz: 0, r: Rh * 0.74, sy: 0.6, sz: 0.74, rings: 16, sectors: 26, color: teal, shade: tealDark, noise: 0.015, seed: 332 });
    for (const phi of [-0.6, 0, 0.6]) {
      addTorus(mb, { cx: 0, cy: yc + Rh * 0.2, cz: 0, R: Rh * 0.55, r: Rh * 0.018, tubular: 6, radial: 30, arc: Math.PI, start: Math.PI + phi * 0.2, scaleY: 0.7, color: tealHi });
    }
    addSphere(mb, { cx: 0, cy: yB + Rh * 0.27, cz: Rh * 0.755, r: Rh * 0.25, sx: 1.05, sy: 0.9, sz: 0.42, rings: 10, sectors: 16, color: tealHi, shade: tealDark });
    addOctahedron(mb, { cx: 0, cy: yB + Rh * 0.27, cz: Rh * 0.88, r: Rh * 0.11, sy: 1.35, sz: 0.45, color: P.goldHi, emissive: 0.5 });
  }));
  out.push(part('hat-trapper-trim', 0.755, mb => {
    addTorus(mb, { cx: 0, cy: yB + Rh * 0.015, cz: 0, R: Rh * 0.95, r: Rh * 0.115, tubular: 14, radial: 40, color: lining });
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2 + 0.05, rr = Rh * 0.95 + Rh * 0.095;
      addSphere(mb, { cx: Math.sin(a) * rr, cy: yB + Rh * 0.02 + Rh * 0.03 * Math.sin(i * 2.2), cz: Math.cos(a) * rr, r: Rh * 0.105, sx: 0.92, sy: 1.0, sz: 0.92, rings: 8, sectors: 12, color: i % 3 === 0 ? '#fffaf0' : lining, shade: liningShade, noise: 0.06, seed: 340 + i });
    }
  }));
  for (const sd of [-1, 1]) {
    out.push(part(sd < 0 ? 'hat-trapper-flap-left' : 'hat-trapper-flap-right', sd < 0 ? 0.77 : 0.775, mb => {
      const fx = sd * Rh * 0.93;
      addSphere(mb, { cx: fx + sd * Rh * 0.04, cy: yB - Rh * 0.24, cz: -Rh * 0.02, r: Rh * 0.3, sx: 0.62, sy: 1.42, sz: 0.95, rings: 14, sectors: 20, color: fur, shade: furDark, noise: 0.05, seed: 350 + sd });
      addSphere(mb, { cx: fx - sd * Rh * 0.06, cy: yB - Rh * 0.26, cz: Rh * 0.06, r: Rh * 0.24, sx: 0.46, sy: 1.34, sz: 0.8, rings: 12, sectors: 18, color: lining, shade: liningShade, noise: 0.05, seed: 352 + sd });
      addTorus(mb, { cx: fx, cy: yB - Rh * 0.02, cz: 0, R: Rh * 0.2, r: Rh * 0.075, tubular: 8, radial: 20, scaleY: 0.72, color: lining });
      addCylinder(mb, { a: [fx, yB - Rh * 0.6, 0.02 * Rh], b: [fx + sd * Rh * 0.03, yB - Rh * 0.86, 0.05 * Rh], r1: Rh * 0.04, r2: Rh * 0.045, sides: 8, caps: true, color: P.red, color2: P.redHi });
      addSphere(mb, { cx: fx + sd * Rh * 0.035, cy: yB - Rh * 0.94, cz: 0.055 * Rh, r: Rh * 0.115, rings: 10, sectors: 14, color: lining, shade: liningShade, noise: 0.08, seed: 355 + sd });
      addSphere(mb, { cx: fx + sd * Rh * 0.055, cy: yB - Rh * 0.985, cz: 0.07 * Rh, r: Rh * 0.07, rings: 8, sectors: 12, color: '#fffaf0', shade: liningShade, noise: 0.06, seed: 358 + sd });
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

// ---------------------------------------------------------------- expanded extras
/* Camera: vintage teal rangefinder on a wooden tripod at front-right. */
function buildCamera(cfg, L) {
  const br = L.body[3], bx = br * 0.98, bz = br * 1.72, gy = groundAt(bx, bz);
  const apexY = gy + br * 0.74, camY = apexY + br * 0.12;
  const th = 0.3, dx = Math.sin(th), dz = Math.cos(th);
  const wood = '#8a5a34', woodHi = '#b9824c', woodDark = '#553018', brass = '#d9b25a', dark = '#2a2e3a';
  const out = [];
  out.push(part('extra-camera-tripod', 0.896, mb => {
    for (let i = 0; i < 3; i++) {
      const a = Math.PI * 0.5 + i * Math.PI * 2 / 3 + 0.2;
      const fx = bx + Math.cos(a) * br * 0.24, fz = bz + Math.sin(a) * br * 0.21;
      addCylinder(mb, { a: [fx, gy - br * 0.01, fz], b: [bx, apexY, bz], r1: br * 0.03, r2: br * 0.022, sides: 8, caps: true, color: woodDark, color2: woodHi });
      addSphere(mb, { cx: fx, cy: gy + br * 0.025, cz: fz, r: br * 0.042, rings: 8, sectors: 12, color: brass, shade: P.goldDark, emissive: 0.12 });
      addCylinder(mb, { a: [bx + (fx - bx) * 0.18, apexY - (apexY - gy) * 0.18, bz + (fz - bz) * 0.18], b: [bx + (fx - bx) * 0.26, apexY - (apexY - gy) * 0.26, bz + (fz - bz) * 0.26], r1: br * 0.036, r2: br * 0.036, sides: 8, caps: true, color: brass, color2: P.goldHi });
    }
    addSphere(mb, { cx: bx, cy: gy + br * 0.02, cz: bz, r: br * 0.3, sx: 1.2, sy: 0.26, sz: 1.1, rings: 8, sectors: 14, color: P.snow, shade: P.snowShade, noise: 0.07, seed: 601 });
    addTorus(mb, { cx: bx, cy: apexY - br * 0.04, cz: bz, R: br * 0.075, r: br * 0.026, tubular: 8, radial: 18, color: brass, emissive: 0.1 });
    addCylinder(mb, { a: [bx, apexY - br * 0.04, bz], b: [bx, camY + br * 0.02, bz], r1: br * 0.035, r2: br * 0.03, sides: 8, caps: true, color: dark, color2: '#4c5366' });
    addSphere(mb, { cx: bx, cy: camY + br * 0.02, cz: bz, r: br * 0.07, rings: 10, sectors: 14, color: '#3d4354', shade: '#1c202b' });
  }));
  out.push(part('extra-camera-body', 0.899, mb => {
    const cy = camY + br * 0.15;
    addBox(mb, { cx: bx, cy, cz: bz, w: br * 0.44, h: br * 0.25, d: br * 0.21, rotationY: th, color: dark });
    addBox(mb, { cx: bx, cy: cy + br * 0.135, cz: bz, w: br * 0.445, h: br * 0.065, d: br * 0.215, rotationY: th, color: brass });
    addBox(mb, { cx: bx, cy: cy - br * 0.125, cz: bz, w: br * 0.445, h: br * 0.04, d: br * 0.215, rotationY: th, color: '#8e97ab' });
    addBox(mb, { cx: bx, cy: cy + br * 0.21, cz: bz - dz * br * 0.02, w: br * 0.15, h: br * 0.08, d: br * 0.11, rotationY: th, color: '#20242f' });
    addBox(mb, { cx: bx + dx * br * 0.02, cy: cy + br * 0.185, cz: bz + dz * br * 0.02, w: br * 0.07, h: br * 0.05, d: br * 0.05, rotationY: th, color: '#aeb7c8', emissive: 0.1 });
    addSphere(mb, { cx: bx + dx * br * 0.13 - dz * br * 0.07, cy: cy + br * 0.18, cz: bz + dz * br * 0.13 + dx * br * 0.07, r: br * 0.032, rings: 8, sectors: 10, color: P.goldHi, emissive: 0.35 });
    addCylinder(mb, { a: [bx - dx * br * 0.1 - dz * br * 0.11, cy + br * 0.17, bz - dz * br * 0.1 + dx * br * 0.11], b: [bx - dx * br * 0.08 - dz * br * 0.11, cy + br * 0.28, bz - dz * br * 0.1 + dx * br * 0.11 + dz * br * 0.02], r1: br * 0.018, r2: br * 0.014, sides: 7, caps: true, color: '#c3ccda' });
    for (const sd of [-1, 1]) {
      addCylinder(mb, { a: [bx + sd * dx * br * 0.21, cy + br * 0.11, bz + sd * dz * br * 0.21], b: [bx + sd * dx * br * 0.25, cy + br * 0.24, bz + sd * dz * br * 0.25], r1: br * 0.022, r2: br * 0.022, sides: 7, caps: true, color: '#5d3a22' });
    }
    addCylinder(mb, { a: [bx - dx * br * 0.25, cy + br * 0.24, bz - dz * br * 0.25], b: [bx + dx * br * 0.25, cy + br * 0.24, bz + dz * br * 0.25], r1: br * 0.024, r2: br * 0.024, sides: 7, caps: true, color: '#6b4428', color2: '#7a4e2e' });
  }));
  out.push(part('extra-camera-lens', 0.902, mb => {
    const cy = camY + br * 0.15;
    const fx = bx + dx * br * 0.1, fz = bz + dz * br * 0.1;
    addCylinder(mb, { a: [fx, cy, fz], b: [fx + dx * br * 0.06, cy, fz + dz * br * 0.06], r1: br * 0.125, r2: br * 0.125, sides: 20, caps: true, color: '#1a1d26', color2: '#343a4a' });
    addCylinder(mb, { a: [fx + dx * br * 0.06, cy, fz + dz * br * 0.06], b: [fx + dx * br * 0.13, cy, fz + dz * br * 0.13], r1: br * 0.115, r2: br * 0.108, sides: 20, caps: true, color: '#2c3140', color2: '#aab3c4' });
    addCylinder(mb, { a: [fx + dx * br * 0.13, cy, fz + dz * br * 0.13], b: [fx + dx * br * 0.16, cy, fz + dz * br * 0.16], r1: br * 0.108, r2: br * 0.095, sides: 20, caps: true, color: brass, color2: P.goldHi });
    addCylinder(mb, { a: [fx + dx * br * 0.162, cy, fz + dz * br * 0.162], b: [fx + dx * br * 0.17, cy, fz + dz * br * 0.17], r1: br * 0.088, r2: br * 0.075, sides: 20, caps: true, color: '#2f6bff', color2: '#79a6ff', emissive: 0.5 });
    addSphere(mb, { cx: fx + dx * br * 0.175 - dz * br * 0.03, cy: cy + br * 0.03, cz: fz + dz * br * 0.175 + dx * br * 0.03, r: br * 0.024, rings: 6, sectors: 10, color: '#ffffff', emissive: 1 });
    addOctahedron(mb, { cx: fx + dx * br * 0.2 + dz * br * 0.12, cy: cy + br * 0.1, cz: fz + dz * br * 0.2 - dx * br * 0.12, r: br * 0.045, sy: 1.5, sz: 0.7, color: '#fff6cf', emissive: 1 });
  }));
  return out;
}

/* Book: open storybook on the snow at front-left with lifted pages and a red bookmark. */
function buildBook(cfg, L) {
  const br = L.body[3], bx = -br * 0.98, bz = br * 1.74, gy = groundAt(bx, bz);
  const u = br * 0.32, y0 = gy + br * 0.045;
  const cover = '#234c7a', coverHi = '#3f76b5', coverDark = '#122a48', page = '#f8efd9';
  const out = [];
  out.push(part('extra-book-cover', 0.904, mb => {
    addSphere(mb, { cx: bx, cy: gy + br * 0.015, cz: bz, r: u * 1.15, sx: 1.0, sy: 0.16, sz: 0.82, rings: 8, sectors: 16, color: P.snow, shade: P.snowShade, noise: 0.07, seed: 631 });
    for (const sd of [-1, 1]) {
      addBox(mb, { cx: bx + sd * u * 0.58, cy: y0 + u * 0.14, cz: bz, w: u * 1.14, h: u * 0.09, d: u * 1.42, rotationZ: sd * 0.13, color: cover });
      addBox(mb, { cx: bx + sd * u * 0.6, cy: y0 + u * 0.185, cz: bz, w: u * 1.06, h: u * 0.045, d: u * 1.33, rotationZ: sd * 0.13, color: coverHi });
      for (const zz of [-1, 1]) {
        addBox(mb, { cx: bx + sd * u * 1.08, cy: y0 + u * 0.31, cz: bz + zz * u * 0.62, w: u * 0.14, h: u * 0.13, d: u * 0.2, rotationZ: sd * 0.13, color: P.gold, emissive: 0.18 });
        addBox(mb, { cx: bx + sd * u * 0.08, cy: y0 + u * 0.085, cz: bz + zz * u * 0.62, w: u * 0.14, h: u * 0.13, d: u * 0.2, rotationZ: sd * 0.13, color: P.gold, emissive: 0.18 });
      }
    }
    addCylinder(mb, { a: [bx, y0 + u * 0.06, bz - u * 0.71], b: [bx, y0 + u * 0.06, bz + u * 0.71], r1: u * 0.11, r2: u * 0.11, sides: 12, caps: true, color: coverDark, color2: '#24446b' });
  }));
  out.push(part('extra-book-pages', 0.907, mb => {
    for (const sd of [-1, 1]) {
      addBox(mb, { cx: bx + sd * u * 0.55, cy: y0 + u * 0.27, cz: bz, w: u * 1.0, h: u * 0.13, d: u * 1.25, rotationZ: sd * 0.13, color: page });
      addBox(mb, { cx: bx + sd * u * 0.57, cy: y0 + u * 0.345, cz: bz, w: u * 1.04, h: u * 0.028, d: u * 1.28, rotationZ: sd * 0.13, color: '#fff8e8' });
      for (let k = 0; k < 2; k++) {
        const ang = 0.4 + k * 0.36, w = u * (0.95 - k * 0.06);
        addBox(mb, { cx: bx + sd * (w / 2) * Math.cos(ang), cy: y0 + u * 0.3 + (w / 2) * Math.sin(ang), cz: bz + u * (0.06 - k * 0.1), w, h: u * 0.03, d: u * 1.12, rotationZ: sd * ang, color: k % 2 ? page : '#fff7e6' });
      }
      for (let k = 0; k < 3; k++) {
        addBox(mb, { cx: bx + sd * u * (0.5 - k * 0.04), cy: y0 + u * (0.255 + k * 0.03), cz: bz + u * (0.28 - k * 0.2), w: u * (0.62 - k * 0.12), h: u * 0.022, d: u * 0.045, rotationZ: sd * 0.13, color: '#6b7c9c' });
      }
    }
    addBox(mb, { cx: bx, cy: y0 + u * 0.25, cz: bz + u * 0.02, w: u * 0.07, h: u * 0.05, d: u * 1.2, color: '#e6d6b4' });
    addBox(mb, { cx: bx + u * 0.04, cy: y0 + u * 0.16, cz: bz + u * 0.76, w: u * 0.14, h: u * 0.05, d: u * 0.38, rotationX: 0.28, color: P.red });
    addSphere(mb, { cx: bx + u * 0.04, cy: y0 + u * 0.05, cz: bz + u * 0.94, r: u * 0.075, rings: 8, sectors: 12, color: P.redHi, shade: P.redDark, emissive: 0.08 });
    addOctahedron(mb, { cx: bx - u * 0.55, cy: y0 + u * 0.37, cz: bz - u * 0.2, r: u * 0.07, sy: 1.3, sz: 0.35, color: P.gold, emissive: 0.55 });
  }));
  return out;
}

/* Mistletoe: pearl-berried sprig with round leaves hanging from a red bow and golden loop. */
function buildMistletoe(cfg, L) {
  const hr = L.head[3], hy = L.head[1], hz = L.head[2];
  const mx = -hr * 1.02, my = hy + hr * 1.8, mz = hz + hr * 0.28;
  const leaf = '#1f7a52', leafHi = '#3fbf86', leafDark = '#0d4530';
  const out = [];
  out.push(part('extra-mistletoe-ribbon', 0.826, mb => {
    addTorus(mb, { cx: mx, cy: my + hr * 0.5, cz: mz, R: hr * 0.085, r: hr * 0.024, axis: 'z', tubular: 8, radial: 20, color: P.goldHi, emissive: 0.3 });
    addTorus(mb, { cx: mx, cy: my + hr * 0.64, cz: mz, R: hr * 0.115, r: hr * 0.022, axis: 'z', tubular: 8, radial: 22, color: P.gold, emissive: 0.2 });
    for (const sd of [-1, 1]) {
      addSphere(mb, { cx: mx + sd * hr * 0.13, cy: my + hr * 0.38, cz: mz, r: hr * 0.115, sx: 1.5, sy: 0.74, sz: 0.42, rings: 8, sectors: 14, color: P.red, shade: P.redDark });
      addSphere(mb, { cx: mx + sd * hr * 0.15, cy: my + hr * 0.41, cz: mz + hr * 0.03, r: hr * 0.05, sx: 1.3, sy: 0.6, sz: 0.35, rings: 6, sectors: 10, color: P.redHi });
      addBox(mb, { cx: mx + sd * hr * 0.1, cy: my + hr * 0.14, cz: mz, w: hr * 0.075, h: hr * 0.34, d: hr * 0.05, rotationZ: -sd * 0.28, color: P.red, });
    }
    addSphere(mb, { cx: mx, cy: my + hr * 0.37, cz: mz + hr * 0.03, r: hr * 0.085, rings: 10, sectors: 14, color: P.gold, shade: P.goldDark, emissive: 0.25 });
  }));
  out.push(part('extra-mistletoe-sprig', 0.829, mb => {
    addCylinder(mb, { a: [mx, my + hr * 0.34, mz], b: [mx, my - hr * 0.02, mz + hr * 0.02], r1: hr * 0.032, r2: hr * 0.045, sides: 8, caps: true, color: '#6b5a2c', color2: '#4b6b34' });
    const leaves = [[-0.75, -0.19, 0.02, 0.16], [0.75, -0.19, 0.02, 0.16], [-0.36, 0.05, 0.08, 0.14], [0.36, 0.05, 0.08, 0.14], [0.0, -0.22, 0.12, 0.17], [-0.5, -0.36, -0.06, 0.13], [0.5, -0.36, -0.06, 0.13], [0.0, 0.28, 0.06, 0.12]];
    for (let i = 0; i < leaves.length; i++) {
      const [dx, dy, dz, rr] = leaves[i];
      addSphere(mb, { cx: mx + dx * hr * 0.42, cy: my + dy * hr * 0.5, cz: mz + dz * hr, r: hr * rr, sx: 0.84 + 0.2 * (i % 2), sy: 1.35, sz: 0.34, rings: 10, sectors: 14, color: i % 3 === 0 ? leafHi : leaf, shade: leafDark, noise: 0.035, seed: 640 + i, emissive: 0.03 });
    }
    const berries = [[-0.12, -0.22, 0.22], [0.08, -0.2, 0.24], [0.0, -0.32, 0.25], [-0.2, -0.34, 0.1], [-0.08, -0.43, 0.12], [0.18, -0.3, 0.08], [0.3, -0.4, 0.06]];
    for (let i = 0; i < berries.length; i++) {
      const [dx, dy, dz] = berries[i], br = hr * (0.072 + 0.012 * (i % 2));
      const bx = mx + dx * hr, by = my + dy * hr, bz = mz + dz * hr;
      addSphere(mb, { cx: bx, cy: by, cz: bz, r: br, rings: 10, sectors: 14, color: i % 3 === 0 ? '#fffdf0' : '#f4f8ff', shade: '#c3d2e6', emissive: 0.14 });
      addSphere(mb, { cx: bx - br * 0.3, cy: by + br * 0.36, cz: bz + br * 0.72, r: br * 0.26, rings: 6, sectors: 8, color: '#ffffff', emissive: 1 });
    }
    for (const [dx, dy, dz] of [[-0.58, 0.38, 0.35], [0.6, 0.3, 0.25], [0.1, -0.62, 0.3]]) {
      addOctahedron(mb, { cx: mx + dx * hr, cy: my + dy * hr, cz: mz + dz * hr, r: hr * 0.045, sy: 1.5, sz: 0.7, color: '#fff3b8', emissive: 1 });
    }
  }));
  return out;
}

/* Snow globe: wooden base with gold plaque and a glassy dome holding a tiny snowman diorama. */
function buildSnowGlobe(cfg, L) {
  const br = L.body[3], gx = -br * 1.88, gz = br * 0.34, gy = groundAt(gx, gz);
  const r0 = br * 0.33, hBase = br * 0.14, Rg = br * 0.4, gcy = gy + hBase + Rg * 0.94;
  const out = [];
  out.push(part('extra-snow-globe-base', 0.881, mb => {
    addSphere(mb, { cx: gx, cy: gy + br * 0.015, cz: gz, r: br * 0.36, sx: 1.15, sy: 0.2, sz: 1.12, rings: 8, sectors: 14, color: P.snow, shade: P.snowShade, noise: 0.07, seed: 651 });
    addCylinder(mb, { a: [gx, gy, gz], b: [gx, gy + hBase, gz], r1: r0 * 1.06, r2: r0 * 0.94, sides: 26, caps: true, color: '#5b3620', color2: '#8a5a34' });
    addCylinder(mb, { a: [gx, gy + hBase * 0.25, gz], b: [gx, gy + hBase * 0.62, gz], r1: r0 * 1.035, r2: r0 * 0.985, sides: 26, caps: true, color: '#6d4227', color2: '#9c683d' });
    addTorus(mb, { cx: gx, cy: gy + hBase * 0.96, cz: gz, R: r0 * 0.9, r: br * 0.035, tubular: 8, radial: 30, color: P.gold, emissive: 0.24 });
    addTorus(mb, { cx: gx, cy: gy + hBase * 0.12, cz: gz, R: r0 * 0.99, r: br * 0.022, tubular: 8, radial: 30, color: P.goldDark, emissive: 0.1 });
    addBox(mb, { cx: gx, cy: gy + hBase * 0.55, cz: gz + r0 * 0.98, w: br * 0.2, h: br * 0.075, d: br * 0.03, color: P.goldHi, emissive: 0.26 });
    addSphere(mb, { cx: gx - br * 0.03, cy: gy + hBase * 0.55, cz: gz + r0 * 1.0, r: br * 0.018, rings: 6, sectors: 8, color: '#fff8dc', emissive: 1 });
  }));
  out.push(part('extra-snow-globe-dome', 0.883, mb => {
    addTorus(mb, { cx: gx, cy: gy + hBase, cz: gz, R: r0 * 0.84, r: br * 0.03, tubular: 8, radial: 28, color: P.goldHi, emissive: 0.3 });
    addSphere(mb, { cx: gx, cy: gcy, cz: gz, r: Rg, sy: 1.03, rings: 22, sectors: 32, color: '#cfe9ff', shade: '#81b8e6', noise: 0.008, seed: 654, emissive: 0.14 });
    addSphere(mb, { cx: gx - Rg * 0.36, cy: gcy + Rg * 0.42, cz: gz + Rg * 0.8, r: Rg * 0.22, sx: 1.3, sy: 0.6, sz: 0.24, rings: 8, sectors: 14, color: '#ffffff', emissive: 0.8 });
    addSphere(mb, { cx: gx + Rg * 0.5, cy: gcy + Rg * 0.28, cz: gz + Rg * 0.76, r: Rg * 0.1, rings: 8, sectors: 12, color: '#ffffff', emissive: 0.7 });
  }));
  out.push(part('extra-snow-globe-scene', 0.886, mb => {
    const fz = Rg * 0.83;
    addSphere(mb, { cx: gx, cy: gcy - Rg * 0.38, cz: gz + Rg * 0.72, r: Rg * 0.52, sx: 1.2, sy: 0.36, sz: 0.5, rings: 8, sectors: 16, color: '#ffffff', shade: '#c9dcf4', noise: 0.06, seed: 661 });
    // tiny snowman
    addSphere(mb, { cx: gx - Rg * 0.12, cy: gcy - Rg * 0.22, cz: gz + fz, r: Rg * 0.24, rings: 12, sectors: 16, color: '#ffffff', shade: '#c5d8f0' });
    addSphere(mb, { cx: gx - Rg * 0.12, cy: gcy + Rg * 0.08, cz: gz + fz + Rg * 0.03, r: Rg * 0.17, rings: 10, sectors: 14, color: '#ffffff', shade: '#c5d8f0' });
    addSphere(mb, { cx: gx - Rg * 0.12, cy: gcy + Rg * 0.31, cz: gz + fz + Rg * 0.04, r: Rg * 0.125, rings: 10, sectors: 14, color: '#ffffff', shade: '#c5d8f0' });
    addSphere(mb, { cx: gx - Rg * 0.12, cy: gcy + Rg * 0.37, cz: gz + fz + Rg * 0.055, r: Rg * 0.09, sy: 0.8, rings: 8, sectors: 12, color: '#d3263f', shade: '#8f1328' });
    addCylinder(mb, { a: [gx - Rg * 0.12, gcy + Rg * 0.31, gz + fz + Rg * 0.15], b: [gx - Rg * 0.12, gcy + Rg * 0.3, gz + fz + Rg * 0.33], r1: Rg * 0.045, r2: 0, sides: 7, caps: true, color: P.orangeHi, color2: P.orange });
    // tiny aurora pine
    addCylinder(mb, { a: [gx + Rg * 0.24, gcy - Rg * 0.3, gz + Rg * 0.7], b: [gx + Rg * 0.24, gcy + Rg * 0.02, gz + Rg * 0.7], r1: Rg * 0.055, r2: Rg * 0.045, sides: 7, caps: true, color: P.woodDark });
    addCylinder(mb, { a: [gx + Rg * 0.24, gcy - Rg * 0.24, gz + Rg * 0.7], b: [gx + Rg * 0.24, gcy + Rg * 0.34, gz + Rg * 0.7], r1: Rg * 0.3, r2: Rg * 0.02, sides: 12, caps: true, color: '#1f8a5c', color2: '#5be0a8', emissive: 0.08 });
    addOctahedron(mb, { cx: gx + Rg * 0.24, cy: gcy + Rg * 0.42, cz: gz + Rg * 0.7, r: Rg * 0.075, sy: 1.4, color: P.goldHi, emissive: 0.9 });
    // swirl of snowflakes on the dome front
    const flakes = [[-0.42, 0.52, 0.74], [0.32, 0.55, 0.77], [0.64, 0.02, 0.75], [-0.7, 0.1, 0.69], [0.06, -0.08, 0.99], [-0.26, -0.4, 0.87], [0.5, -0.34, 0.79], [-0.04, 0.8, 0.59]];
    for (let i = 0; i < flakes.length; i++) {
      const [dx, dy, dz] = flakes[i];
      addOctahedron(mb, { cx: gx + dx * Rg * 0.86, cy: gcy + dy * Rg * 0.86, cz: gz + dz * Rg * 0.78, r: Rg * (i % 3 === 0 ? 0.055 : 0.04), sy: 1.3, sz: 0.8, rotationZ: i * 0.7, color: '#ffffff', emissive: 1 });
    }
  }));
  return out;
}

/* Ribbon: lucky red rosette bow with gold star and two flowing tails pinned to the right chest. */
function buildRibbon(cfg, L) {
  const mr = L.mid[3], my = L.mid[1], mz = L.mid[2];
  const s = mr * 0.42;
  const nx = 0.6, ny = 0.42, nz = Math.sqrt(Math.max(0.05, 1 - nx * nx - ny * ny));
  const bzAt = (x, y, off) => {
    const q = mr * mr - x * x - (y - my) * (y - my);
    return mz + (q > 0 ? Math.sqrt(q) : 0) + off;
  };
  const px = nx * mr, py = my + ny * mr, pz = bzAt(px, py, s * 0.1);
  const red = '#e02a44', redHi = '#ff5d70', redDark = '#8f1328';
  const out = [];
  out.push(part('extra-ribbon-bow', 0.862, mb => {
    for (const sd of [-1, 1]) {
      addTorus(mb, { cx: px + sd * s * 0.62, cy: py + s * 0.14, cz: pz, R: s * 0.42, r: s * 0.16, arc: 5.0, start: sd < 0 ? 0.65 : Math.PI + 0.65, tubular: 10, radial: 24, color: sd < 0 ? red : redHi });
      addTorus(mb, { cx: px + sd * s * 0.62, cy: py + s * 0.14, cz: pz + s * 0.11, R: s * 0.3, r: s * 0.045, arc: 4.4, start: sd < 0 ? 0.95 : Math.PI + 0.95, tubular: 8, radial: 22, color: P.goldHi, emissive: 0.25 });
      addTorus(mb, { cx: px + sd * s * 0.48, cy: py - s * 0.38, cz: pz + s * 0.02, R: s * 0.27, r: s * 0.11, arc: 3.9, start: sd < 0 ? 0.95 : Math.PI + 0.95, tubular: 8, radial: 22, color: red });
      addSphere(mb, { cx: px + sd * s * 0.5, cy: py - s * 0.37, cz: pz + s * 0.08, r: s * 0.09, sx: 1.1, sy: 0.75, sz: 0.5, rings: 8, sectors: 12, color: redHi, shade: redDark });
    }
    addSphere(mb, { cx: px, cy: py, cz: pz + s * 0.22, r: s * 0.24, rings: 14, sectors: 18, color: redHi, shade: redDark });
    addTorus(mb, { cx: px, cy: py, cz: pz + s * 0.25, R: s * 0.265, r: s * 0.05, axis: 'z', tubular: 8, radial: 22, color: P.gold, emissive: 0.22 });
    addOctahedron(mb, { cx: px, cy: py, cz: pz + s * 0.48, r: s * 0.15, sy: 1.25, sz: 0.42, color: P.goldHi, emissive: 0.55 });
    addSphere(mb, { cx: px - s * 0.05, cy: py + s * 0.05, cz: pz + s * 0.55, r: s * 0.035, rings: 6, sectors: 8, color: '#ffffff', emissive: 1 });
  }));
  out.push(part('extra-ribbon-tails', 0.864, mb => {
    const seg = (a, b, w, col) => {
      const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy);
      addBox(mb, { cx: (a[0] + b[0]) / 2, cy: (a[1] + b[1]) / 2, cz: (a[2] + b[2]) / 2, w, h: len * 1.08, d: s * 0.07, rotationZ: Math.atan2(-dx, dy), color: col });
    };
    for (const sd of [-1, 1]) {
      const A = [px + sd * s * 0.1, py - s * 0.2, bzAt(px + sd * s * 0.1, py - s * 0.2, s * 0.1) + s * 0.18];
      const B = [px + sd * s * 0.55, py - s * 0.9, bzAt(px + sd * s * 0.55, py - s * 0.9, s * 0.1) + s * 0.18];
      const C = [px + sd * s * 0.98, py - s * 1.5, bzAt(px + sd * s * 0.98, py - s * 1.5, s * 0.1) + s * 0.2];
      const D = [C[0] + sd * s * 0.14, C[1] - s * 0.24, C[2] + s * 0.02];
      seg(A, B, s * 0.32, sd < 0 ? red : redHi);
      seg(B, C, s * 0.34, red);
      seg(C, D, s * 0.36, P.goldHi);
      addOctahedron(mb, { cx: D[0], cy: D[1] - s * 0.08, cz: D[2] + s * 0.03, r: s * 0.14, sy: 1.2, sz: 0.4, color: P.gold, emissive: 0.42 });
    }
  }));
  return out;
}

/* Candle: trio of warm pillar candles with dripping wax and glowing flames on a brass dish. */
function buildCandle(cfg, L) {
  const br = L.body[3], bx = br * 1.7, bz = br * 0.88, gy = groundAt(bx, bz);
  const dishR = br * 0.32, dishTop = gy + br * 0.07;
  const list = [
    [0, 0, 0.105, 0.56, '#f7ead2', '#c9b58f'],
    [-0.15, 0.13, 0.078, 0.34, '#e8576b', '#9c2a3f'],
    [0.16, 0.1, 0.082, 0.42, '#9fe0cf', '#4f9c8a'],
    [-0.02, -0.17, 0.07, 0.26, '#f5d27a', '#b98d35'],
  ];
  const out = [];
  out.push(part('extra-candle-dish', 0.938, mb => {
    addSphere(mb, { cx: bx, cy: gy + br * 0.012, cz: bz, r: dishR * 1.25, sx: 1.12, sy: 0.18, sz: 1.12, rings: 8, sectors: 16, color: P.snow, shade: P.snowShade, noise: 0.07, seed: 671 });
    addCylinder(mb, { a: [bx, gy + br * 0.005, bz], b: [bx, dishTop, bz], r1: dishR * 1.02, r2: dishR, sides: 28, caps: true, color: '#b98532', color2: '#e6b654' });
    addTorus(mb, { cx: bx, cy: dishTop, cz: bz, R: dishR * 0.96, r: br * 0.032, tubular: 8, radial: 30, color: P.goldHi, emissive: 0.22 });
    addTorus(mb, { cx: bx, cy: gy + br * 0.02, cz: bz, R: dishR * 1.0, r: br * 0.024, tubular: 8, radial: 30, color: P.goldDark });
    addBox(mb, { cx: bx, cy: gy + br * 0.04, cz: bz + dishR * 1.0, w: br * 0.15, h: br * 0.05, d: br * 0.03, color: P.goldHi, emissive: 0.18 });
    addSphere(mb, { cx: bx, cy: dishTop + br * 0.03, cz: bz, r: dishR * 0.9, sx: 1, sy: 0.2, sz: 1, rings: 8, sectors: 18, color: '#f9ead0', shade: '#d6c19c', noise: 0.05, seed: 672 });
  }));
  out.push(part('extra-candle-wax', 0.941, mb => {
    for (let i = 0; i < list.length; i++) {
      const [dx, dz, r, h, col, shade] = list[i];
      const cx = bx + dx * br, cz = bz + dz * br, top = dishTop + h * br, rr = r * br;
      addSphere(mb, { cx, cy: dishTop + rr * 0.3, cz, r: rr * 1.35, sx: 1, sy: 0.45, sz: 1, rings: 8, sectors: 14, color: col, shade });
      addCylinder(mb, { a: [cx, dishTop, cz], b: [cx, top, cz], r1: rr, r2: rr * (0.92 + 0.04 * (i % 2)), sides: 18, caps: true, color: col, color2: col });
      addTorus(mb, { cx, cy: top, cz, R: rr * 0.72, r: rr * 0.28, tubular: 8, radial: 20, color: col, emissive: i === 0 ? 0.05 : 0 });
      addSphere(mb, { cx, cy: top - rr * 0.02, cz, r: rr * 0.64, sy: 0.22, rings: 8, sectors: 14, color: '#fff8e8', shade: col });
      addSphere(mb, { cx: cx + rr * 0.78, cy: top - rr * 0.55, cz: cz + rr * 0.3, r: rr * 0.3, sx: 0.62, sy: 1.75, sz: 0.72, rings: 8, sectors: 10, color: col, shade });
      addSphere(mb, { cx: cx - rr * 0.5, cy: top - rr * 0.2, cz: cz + rr * 0.72, r: rr * 0.26, sx: 0.7, sy: 1.2, sz: 0.6, rings: 6, sectors: 10, color: '#fff8e8', shade: col });
      addCylinder(mb, { a: [cx, top, cz], b: [cx, top + br * 0.055, cz], r1: rr * 0.1, r2: rr * 0.07, sides: 6, caps: true, color: '#2b2420' });
    }
  }));
  out.push(part('extra-candle-flames', 0.944, mb => {
    for (let i = 0; i < list.length; i++) {
      const [dx, dz, r, h] = list[i];
      const cx = bx + dx * br, cz = bz + dz * br, fy = dishTop + h * br + br * 0.055;
      const fw = br * (0.06 + r * 0.16), fh = br * (0.115 + r * 0.24);
      addSphere(mb, { cx, cy: fy + fh * 0.62, cz, r: fw * 1.65, sx: 1, sy: 1.25, sz: 1, rings: 8, sectors: 12, color: '#ff9a2e', emissive: 0.3 });
      addSphere(mb, { cx, cy: fy + fh * 0.58, cz, r: fw, sx: 1, sy: 1.75, sz: 0.86, rings: 10, sectors: 14, color: '#ffb52e', emissive: 0.95 });
      addSphere(mb, { cx, cy: fy + fh * 0.38, cz: cz + fw * 0.35, r: fw * 0.55, sx: 0.9, sy: 1.5, sz: 0.8, rings: 8, sectors: 12, color: '#fff3b0', emissive: 1 });
      addOctahedron(mb, { cx: cx + fw * 1.6, cy: fy + fh * (1.1 + 0.3 * (i % 2)), cz, r: fw * 0.34, sy: 1.5, sz: 0.7, color: '#ffe9a0', emissive: 1 });
    }
  }));
  return out;
}

/* Bell: golden jingle bell with embossed star, ribbon bow and cord hanging at the right side. */
function buildBell(cfg, L) {
  const mr = L.mid[3], my = L.mid[1], mz = L.mid[2];
  const A = [mr * 0.95, my + mr * 0.12, mz + mr * 0.2];
  const B = [mr * 1.22, my - mr * 0.02, mz + mr * 0.3];
  const gold = '#e3a92e', goldHi = '#ffd56a', goldDark = '#8a5c14';
  const out = [];
  out.push(part('extra-bell-bow', 0.856, mb => {
    addTorus(mb, { cx: A[0], cy: A[1], cz: A[2] + mr * 0.05, R: mr * 0.06, r: mr * 0.022, axis: 'z', tubular: 8, radial: 20, color: P.gold, emissive: 0.18 });
    for (const sd of [-1, 1]) {
      addSphere(mb, { cx: A[0] + sd * mr * 0.12, cy: A[1] + mr * 0.06, cz: A[2] + mr * 0.07, r: mr * 0.105, sx: 1.45, sy: 0.72, sz: 0.42, rings: 8, sectors: 14, color: sd < 0 ? P.red : P.redHi, shade: P.redDark });
    }
    addSphere(mb, { cx: A[0], cy: A[1] + mr * 0.06, cz: A[2] + mr * 0.1, r: mr * 0.06, rings: 10, sectors: 14, color: P.goldHi, shade: P.gold, emissive: 0.25 });
    addCylinder(mb, { a: [A[0], A[1], A[2] + mr * 0.04], b: [B[0], B[1] + mr * 0.05, B[2] + mr * 0.02], r1: mr * 0.024, r2: mr * 0.024, sides: 8, caps: true, color: gold, color2: goldHi });
    addCylinder(mb, { a: [B[0], B[1] + mr * 0.05, B[2] + mr * 0.02], b: [B[0], B[1] - mr * 0.02, B[2]], r1: mr * 0.022, r2: mr * 0.022, sides: 8, caps: true, color: gold, color2: goldHi });
    addTorus(mb, { cx: B[0], cy: B[1] - mr * 0.03, cz: B[2], R: mr * 0.06, r: mr * 0.02, axis: 'z', tubular: 8, radial: 18, color: P.goldHi, emissive: 0.25 });
  }));
  out.push(part('extra-bell-body', 0.86, mb => {
    addSphere(mb, { cx: B[0], cy: B[1] - mr * 0.1, cz: B[2], r: mr * 0.12, rings: 12, sectors: 16, color: gold, shade: goldDark, emissive: 0.18 });
    addCylinder(mb, { a: [B[0], B[1] - mr * 0.12, B[2]], b: [B[0], B[1] - mr * 0.44, B[2]], r1: mr * 0.105, r2: mr * 0.31, sides: 24, caps: true, color: gold, color2: goldHi, emissive: 0.18 });
    addTorus(mb, { cx: B[0], cy: B[1] - mr * 0.15, cz: B[2], R: mr * 0.165, r: mr * 0.04, tubular: 8, radial: 24, color: goldHi, emissive: 0.3 });
    addTorus(mb, { cx: B[0], cy: B[1] - mr * 0.44, cz: B[2], R: mr * 0.31, r: mr * 0.055, tubular: 10, radial: 28, color: goldHi, emissive: 0.35 });
    addCylinder(mb, { a: [B[0], B[1] - mr * 0.44, B[2]], b: [B[0], B[1] - mr * 0.46, B[2]], r1: mr * 0.25, r2: mr * 0.24, sides: 22, caps: true, color: goldDark, color2: '#5c3c0c' });
    addSphere(mb, { cx: B[0], cy: B[1] - mr * 0.51, cz: B[2] + mr * 0.02, r: mr * 0.085, rings: 10, sectors: 14, color: '#b9842a', shade: '#5c3c0c' });
    addSphere(mb, { cx: B[0], cy: B[1] - mr * 0.53, cz: B[2] + mr * 0.085, r: mr * 0.028, rings: 6, sectors: 8, color: '#fff4cf', emissive: 0.8 });
  }));
  out.push(part('extra-bell-charm', 0.863, mb => {
    const ey = B[1] - mr * 0.29, ez = B[2] + mr * 0.245;
    addOctahedron(mb, { cx: B[0], cy: ey, cz: ez, r: mr * 0.105, sy: 1.3, sz: 0.36, color: P.goldHi, emissive: 0.68 });
    for (const [dx, dy] of [[-0.14, 0.07], [0.14, 0.07], [-0.1, -0.09], [0.1, -0.09]]) {
      addSphere(mb, { cx: B[0] + dx * mr, cy: ey + dy * mr, cz: ez - mr * 0.005, r: mr * 0.03, rings: 6, sectors: 10, color: '#fff2c2', emissive: 1 });
    }
    for (const [dx, dy, dz, rr] of [[-0.48, 0.14, 0.12, 0.055], [0.44, 0.2, 0.1, 0.045], [-0.38, -0.26, 0.16, 0.04], [0.5, -0.14, 0.12, 0.05]]) {
      addOctahedron(mb, { cx: B[0] + dx * mr, cy: B[1] + dy * mr, cz: B[2] + dz * mr, r: mr * rr, sy: 1.5, sz: 0.7, color: '#fff4c8', emissive: 1 });
    }
  }));
  return out;
}

/* Snow umbrella: open red-and-cream striped umbrella planted in the snow behind the left shoulder. */
function buildUmbrella(cfg, L) {
  const br = L.body[3];
  const fx = -br * 1.58, fz = -br * 1.02, gy = groundAt(fx, fz);
  const rrx = -0.2, rrz = 0.3;
  const dir = [-Math.sin(rrz) * Math.cos(rrx), Math.cos(rrz) * Math.cos(rrx), Math.sin(rrx)];
  const foot = [fx, gy - br * 0.01, fz], Lp = br * 1.8;
  const apex = [foot[0] + dir[0] * Lp, foot[1] + dir[1] * Lp, foot[2] + dir[2] * Lp];
  const exl = Math.hypot(-dir[1], dir[0]), ex = [-dir[1] / exl, dir[0] / exl, 0];
  const ey = [dir[1] * ex[2] - dir[2] * ex[1], dir[2] * ex[0] - dir[0] * ex[2], dir[0] * ex[1] - dir[1] * ex[0]];
  const Rc = br * 0.82, Hc = br * 0.36, G = [apex[0] + dir[0] * br * 0.05, apex[1] + dir[1] * br * 0.05, apex[2] + dir[2] * br * 0.05];
  const P = (s, th) => {
    const rr = Rc * s, ct = Math.cos(th), st = Math.sin(th), drop = br * 0.04 - Hc * Math.pow(s, 1.7);
    return [
      G[0] + dir[0] * drop + (ex[0] * ct + ey[0] * st) * rr,
      G[1] + dir[1] * drop + (ex[1] * ct + ey[1] * st) * rr,
      G[2] + dir[2] * drop + (ex[2] * ct + ey[2] * st) * rr,
    ];
  };
  const C = (hex, em) => { const c = color(hex); return [c[0], c[1], c[2], em || 0]; };
  const red = '#d3263f', cream = '#f7efdd', wood = '#8a5a34', woodDark = '#553018';
  const out = [];
  out.push(part('extra-umbrella-pole', 0.919, mb => {
    addSphere(mb, { cx: fx, cy: gy + br * 0.02, cz: fz, r: br * 0.28, sx: 1.15, sy: 0.24, sz: 1.1, rings: 8, sectors: 14, color: P.snow, shade: P.snowShade, noise: 0.07, seed: 681 });
    addCylinder(mb, { a: [fx, gy, fz], b: [foot[0] + dir[0] * br * 0.04, foot[1] + dir[1] * br * 0.04, foot[2] + dir[2] * br * 0.04], r1: br * 0.055, r2: br * 0.048, sides: 12, caps: true, color: '#6d6f7c', color2: '#a8acb8' });
    addCylinder(mb, { a: [foot[0] + dir[0] * br * 0.03, foot[1] + dir[1] * br * 0.03, foot[2] + dir[2] * br * 0.03], b: [apex[0] + dir[0] * br * 0.2, apex[1] + dir[1] * br * 0.2, apex[2] + dir[2] * br * 0.2], r1: br * 0.044, r2: br * 0.036, sides: 12, caps: true, color: woodDark, color2: wood });
    addCylinder(mb, { a: [apex[0] - dir[0] * br * 0.68, apex[1] - dir[1] * br * 0.68, apex[2] - dir[2] * br * 0.68], b: [apex[0] - dir[0] * br * 0.6, apex[1] - dir[1] * br * 0.6, apex[2] - dir[2] * br * 0.6], r1: br * 0.07, r2: br * 0.06, sides: 12, caps: true, color: '#b98532', color2: P.goldHi, emissive: 0.12 });
    addSphere(mb, { cx: apex[0] + dir[0] * br * 0.18, cy: apex[1] + dir[1] * br * 0.18, cz: apex[2] + dir[2] * br * 0.18, r: br * 0.065, rings: 10, sectors: 14, color: P.goldHi, shade: P.gold, emissive: 0.32 });
    addCylinder(mb, { a: [apex[0] + dir[0] * br * 0.2, apex[1] + dir[1] * br * 0.2, apex[2] + dir[2] * br * 0.2], b: [apex[0] + dir[0] * br * 0.32, apex[1] + dir[1] * br * 0.32, apex[2] + dir[2] * br * 0.32], r1: br * 0.03, r2: 0, sides: 8, caps: true, color: P.gold, color2: P.goldHi, emissive: 0.25 });
  }));
  out.push(part('extra-umbrella-canopy', 0.923, mb => {
    const gores = 8, seg = 4;
    for (let k = 0; k < gores; k++) {
      const a0 = (k / gores) * Math.PI * 2, a1 = ((k + 1) / gores) * Math.PI * 2;
      const col = C(k % 2 ? cream : red, 0), v0 = mb.positions.length / 3;
      for (let i = 0; i <= seg; i++) {
        const s = i / seg;
        for (let j = 0; j < 2; j++) {
          const th = j ? a1 : a0, ct = Math.cos(th), st = Math.sin(th), p = P(s, th);
          const nx = ex[0] * ct + ey[0] * st + dir[0] * (0.85 + 0.55 * s);
          const ny = ex[1] * ct + ey[1] * st + dir[1] * (0.85 + 0.55 * s);
          const nz = ex[2] * ct + ey[2] * st + dir[2] * (0.85 + 0.55 * s);
          mb.add(p, [nx, ny, nz], col);
        }
      }
      for (let i = 0; i < seg; i++) {
        const r0 = v0 + i * 2, r1 = r0 + 2;
        if (i === 0) mb.tri(r0, r1, r1 + 1);
        else mb.quad(r0, r0 + 1, r1 + 1, r1);
      }
    }
    // snow dusting resting on the top of the dome
    addSphere(mb, { cx: G[0] + dir[0] * br * 0.05, cy: G[1] + dir[1] * br * 0.05, cz: G[2] + dir[2] * br * 0.05, r: Rc * 0.4, sx: 1.2, sy: 0.26, sz: 1.2, rings: 10, sectors: 18, color: P.snow, shade: P.snowShade, noise: 0.08, seed: 684 });
    const patch = P(0.62, 0.7);
    addSphere(mb, { cx: patch[0] + dir[0] * br * 0.035, cy: patch[1] + dir[1] * br * 0.035, cz: patch[2] + dir[2] * br * 0.035, r: Rc * 0.2, sx: 1.15, sy: 0.24, sz: 1.1, rings: 8, sectors: 14, color: P.snow, shade: P.snowShade, noise: 0.07, seed: 685 });
  }));
  out.push(part('extra-umbrella-ribs', 0.926, mb => {
    const gores = 8;
    for (let k = 0; k < gores; k++) {
      const a = (k / gores) * Math.PI * 2;
      const chain = [P(0.06, a), P(0.36, a), P(0.68, a), P(0.96, a)];
      for (let i = 0; i < chain.length - 1; i++) {
        addCylinder(mb, {
          a: [chain[i][0] - dir[0] * br * 0.014, chain[i][1] - dir[1] * br * 0.014, chain[i][2] - dir[2] * br * 0.014],
          b: [chain[i + 1][0] - dir[0] * br * 0.014, chain[i + 1][1] - dir[1] * br * 0.014, chain[i + 1][2] - dir[2] * br * 0.014],
          r1: br * 0.02, r2: br * 0.018, sides: 6, caps: true, color: '#6b4428', color2: P.gold,
        });
      }
      const tip = P(1, a);
      addSphere(mb, { cx: tip[0], cy: tip[1], cz: tip[2], r: br * 0.05, rings: 8, sectors: 12, color: P.goldHi, shade: P.gold, emissive: 0.26 });
      addSphere(mb, { cx: tip[0] - dir[0] * br * 0.075, cy: tip[1] - dir[1] * br * 0.075, cz: tip[2] - dir[2] * br * 0.075, r: br * 0.04, rings: 8, sectors: 12, color: P.gold, shade: P.goldDark, emissive: 0.16 });
      const mid = P(1, a + Math.PI / gores);
      addSphere(mb, { cx: mid[0], cy: mid[1], cz: mid[2], r: br * 0.036, rings: 8, sectors: 12, color: k % 2 ? cream : red, shade: P.goldDark });
      // stretcher from the runner to the rib
      addCylinder(mb, { a: [apex[0] - dir[0] * br * 0.72, apex[1] - dir[1] * br * 0.72, apex[2] - dir[2] * br * 0.72], b: [chain[2][0] - dir[0] * br * 0.03, chain[2][1] - dir[1] * br * 0.03, chain[2][2] - dir[2] * br * 0.03], r1: br * 0.015, r2: br * 0.014, sides: 6, caps: true, color: '#8a8f9c', color2: '#c3c8d4' });
    }
  }));
  return out;
}

/* Skates: pair of white ice skates with silver blades, laces and coloured trim at front-left. */
function buildSkates(cfg, L) {
  const br = L.body[3], ox = -br * 1.5, oz = br * 1.3, gy = groundAt(ox, oz), k = br * 0.56;
  const white = '#f7f2e8', whiteShade = '#c9c2d4', metal = '#c7cedd', metalDark = '#7b8496', sole = '#3b2a22', soleDark = '#241813';
  const side = sd => ({ x: ox + sd * k * 0.27, z: oz + sd * k * 0.06, accent: sd < 0 ? '#d3263f' : '#1f8f8a', accentHi: sd < 0 ? '#f0526b' : '#49d4c8', accentDark: sd < 0 ? '#8f1328' : '#11605c' });
  const out = [];
  out.push(part('extra-skates-blades', 0.931, mb => {
    for (const sd of [-1, 1]) {
      const sk = side(sd), x = sk.x, z = sk.z;
      addSphere(mb, { cx: x, cy: gy + k * 0.005, cz: z, r: k * 0.54, sx: 1.05, sy: 0.2, sz: 1.3, rings: 8, sectors: 14, color: P.snow, shade: P.snowShade, noise: 0.07, seed: 731 + sd });
      addCylinder(mb, { a: [x, gy + k * 0.025, z - k * 0.48], b: [x, gy + k * 0.025, z + k * 0.36], r1: k * 0.036, r2: k * 0.036, sides: 8, caps: true, color: metalDark, color2: metal });
      addCylinder(mb, { a: [x, gy + k * 0.025, z + k * 0.36], b: [x, gy + k * 0.115, z + k * 0.67], r1: k * 0.036, r2: k * 0.032, sides: 8, caps: true, color: metal, color2: '#eef3ff' });
      addSphere(mb, { cx: x, cy: gy + k * 0.12, cz: z + k * 0.68, r: k * 0.04, rings: 8, sectors: 10, color: '#f4f8ff', emissive: 0.15 });
      for (const zz of [-0.25, 0.27]) {
        addCylinder(mb, { a: [x, gy + k * 0.03, z + k * zz], b: [x, gy + k * 0.22, z + k * zz], r1: k * 0.038, r2: k * 0.042, sides: 8, caps: true, color: metalDark, color2: '#5c6475' });
      }
    }
  }));
  out.push(part('extra-skates-boots', 0.934, mb => {
    for (const sd of [-1, 1]) {
      const sk = side(sd), x = sk.x, z = sk.z;
      addBox(mb, { cx: x, cy: gy + k * 0.225, cz: z + k * 0.06, w: k * 0.46, h: k * 0.075, d: k * 1.08, color: sole });
      addBox(mb, { cx: x, cy: gy + k * 0.145, cz: z - k * 0.35, w: k * 0.4, h: k * 0.17, d: k * 0.24, color: soleDark });
      addSphere(mb, { cx: x, cy: gy + k * 0.36, cz: z + k * 0.14, r: k * 0.31, sx: 0.84, sy: 0.74, sz: 1.5, rings: 14, sectors: 20, color: white, shade: whiteShade, noise: 0.012, seed: 741 + sd });
      addSphere(mb, { cx: x, cy: gy + k * 0.355, cz: z + k * 0.61, r: k * 0.2, sx: 0.92, sy: 0.82, sz: 0.86, rings: 12, sectors: 16, color: '#fffaf2', shade: whiteShade });
      addCylinder(mb, { a: [x, gy + k * 0.4, z - k * 0.14], b: [x, gy + k * 0.78, z - k * 0.19], r1: k * 0.25, r2: k * 0.27, sides: 18, caps: true, color: white, color2: '#fffaf2' });
      addTorus(mb, { cx: x, cy: gy + k * 0.78, cz: z - k * 0.19, R: k * 0.25, r: k * 0.065, tubular: 10, radial: 26, color: sk.accent });
      addTorus(mb, { cx: x, cy: gy + k * 0.84, cz: z - k * 0.195, R: k * 0.245, r: k * 0.04, tubular: 8, radial: 24, color: '#ffffff' });
      addCylinder(mb, { a: [x, gy + k * 0.55, z - k * 0.167], b: [x, gy + k * 0.62, z - k * 0.175], r1: k * 0.262, r2: k * 0.268, sides: 18, caps: true, color: sk.accent, color2: sk.accentHi });
      addSphere(mb, { cx: x, cy: gy + k * 0.38, cz: z - k * 0.31, r: k * 0.22, sx: 0.82, sy: 0.95, sz: 0.62, rings: 12, sectors: 16, color: sk.accent, shade: sk.accentDark });
    }
  }));
  out.push(part('extra-skates-detail', 0.937, mb => {
    for (const sd of [-1, 1]) {
      const sk = side(sd), x = sk.x, z = sk.z;
      addBox(mb, { cx: x, cy: gy + k * 0.61, cz: z - k * 0.02, w: k * 0.22, h: k * 0.36, d: k * 0.07, rotationX: -0.18, color: '#fff6e6' });
      for (let i = 0; i < 3; i++) {
        const yy = gy + k * (0.48 + i * 0.095), zz = z - k * (0.055 - i * 0.01);
        addCylinder(mb, { a: [x - k * 0.14, yy, zz], b: [x + k * 0.14, yy + k * 0.03, zz], r1: k * 0.022, r2: k * 0.022, sides: 6, caps: true, color: sk.accentHi, color2: sk.accent });
        for (const ex of [-0.14, 0.14]) addSphere(mb, { cx: x + ex * k, cy: yy + (ex > 0 ? k * 0.03 : 0), cz: zz + k * 0.01, r: k * 0.032, rings: 6, sectors: 8, color: P.goldHi, emissive: 0.3 });
      }
      addSphere(mb, { cx: x, cy: gy + k * 0.77, cz: z - k * 0.02, r: k * 0.06, rings: 8, sectors: 12, color: sk.accentHi, shade: sk.accentDark });
      for (const es of [-1, 1]) addSphere(mb, { cx: x + es * k * 0.1, cy: gy + k * 0.77, cz: z - k * 0.02, r: k * 0.075, sx: 1.35, sy: 0.62, sz: 0.42, rings: 8, sectors: 12, color: sk.accentHi, shade: sk.accentDark });
      addBox(mb, { cx: x + sd * k * 0.285, cy: gy + k * 0.585, cz: z - k * 0.13, w: k * 0.05, h: k * 0.1, d: k * 0.13, color: P.gold, emissive: 0.22 });
      addOctahedron(mb, { cx: x + sd * k * 0.24, cy: gy + k * 0.39, cz: z + k * 0.22, r: k * 0.055, sy: 1.2, sz: 0.5, color: '#fff6dd', emissive: 0.7 });
    }
  }));
  return out;
}

/* Aurora fox: little white arctic fox with luminous aurora-gradient tail sitting at front-right. */
function buildAuroraFox(cfg, L) {
  const br = L.body[3], px = br * 0.12, pz = br * 2.02, gy = groundAt(px, pz), s = br * 0.26;
  const white = '#f4f8ff', whiteShade = '#c4d6ef';
  const aur = ['#3af2d0', '#4fd2ff', '#8f7dff', '#d07bff', '#ff7ad9'];
  const out = [];
  out.push(part('extra-aurora-fox-body', 0.902, mb => {
    addSphere(mb, { cx: px, cy: gy + s * 1.02, cz: pz - s * 0.1, r: s * 1.02, sx: 0.94, sy: 1.16, sz: 0.95, rings: 18, sectors: 24, color: white, shade: whiteShade, noise: 0.02, seed: 701 });
    addSphere(mb, { cx: px, cy: gy + s * 1.62, cz: pz + s * 0.2, r: s * 0.68, sx: 0.86, sy: 1.22, sz: 0.8, rings: 14, sectors: 18, color: '#ffffff', shade: whiteShade, noise: 0.02, seed: 702 });
    for (const sd of [-1, 1]) {
      addSphere(mb, { cx: px + sd * s * 0.42, cy: gy + s * 0.78, cz: pz + s * 0.18, r: s * 0.46, sx: 0.7, sy: 0.98, sz: 0.88, rings: 12, sectors: 16, color: white, shade: whiteShade, noise: 0.02, seed: 703 + sd });
      addCylinder(mb, { a: [px + sd * s * 0.32, gy + s * 1.25, pz + s * 0.42], b: [px + sd * s * 0.3, gy + s * 0.15, pz + s * 0.58], r1: s * 0.17, r2: s * 0.14, sides: 10, caps: true, color: white, color2: whiteShade });
      addSphere(mb, { cx: px + sd * s * 0.3, cy: gy + s * 0.11, cz: pz + s * 0.66, r: s * 0.18, sx: 1.02, sy: 0.68, sz: 1.25, rings: 10, sectors: 14, color: '#fffdf8', shade: whiteShade });
    }
    const tail = [[0.55, 0.55, -0.3, 0.45], [1.05, 0.95, -0.44, 0.54], [1.4, 1.5, -0.32, 0.52], [1.44, 2.05, -0.12, 0.45], [1.24, 2.46, 0.04, 0.36], [0.97, 2.62, 0.12, 0.25]];
    for (let i = 0; i < tail.length; i++) {
      const [dx, dy, dz, r] = tail[i];
      addSphere(mb, { cx: px + dx * s, cy: gy + dy * s, cz: pz + dz * s, r: r * s, sx: 1.0, sy: 1.12, sz: 0.88, rings: 14, sectors: 18, color: i < 5 ? aur[i] : '#fff4ff', shade: i < 5 ? aur[Math.max(0, i - 1)] : '#ffb8f0', noise: 0.05, seed: 710 + i, emissive: i < 5 ? 0.5 : 0.85 });
    }
    addOctahedron(mb, { cx: px + s * 1.7, cy: gy + s * 1.2, cz: pz - s * 0.32, r: s * 0.13, sy: 1.4, sz: 0.7, color: '#9ffff0', emissive: 1 });
    addOctahedron(mb, { cx: px + s * 1.65, cy: gy + s * 2.3, cz: pz + s * 0.06, r: s * 0.1, sy: 1.4, sz: 0.7, color: '#ffb0e8', emissive: 1 });
  }));
  out.push(part('extra-aurora-fox-head', 0.905, mb => {
    const hy = gy + s * 2.42, hz = pz + s * 0.28;
    addSphere(mb, { cx: px, cy: hy, cz: hz, r: s * 0.72, sx: 1.0, sy: 0.98, sz: 0.96, rings: 18, sectors: 24, color: white, shade: whiteShade, noise: 0.02, seed: 721 });
    for (const sd of [-1, 1]) {
      addSphere(mb, { cx: px + sd * s * 0.44, cy: hy - s * 0.16, cz: hz + s * 0.2, r: s * 0.37, sx: 1.14, sy: 0.84, sz: 0.74, rings: 12, sectors: 16, color: '#ffffff', shade: whiteShade, noise: 0.03, seed: 722 + sd });
      addCylinder(mb, { a: [px + sd * s * 0.36, hy + s * 0.48, hz - s * 0.05], b: [px + sd * s * 0.5, hy + s * 1.24, hz - s * 0.16], r1: s * 0.24, r2: 0, sides: 12, caps: true, color: white, color2: '#e6eeff' });
      addCylinder(mb, { a: [px + sd * s * 0.36, hy + s * 0.52, hz + s * 0.05], b: [px + sd * s * 0.46, hy + s * 1.02, hz], r1: s * 0.13, r2: 0, sides: 10, caps: true, color: '#ff9ad8', color2: '#b58cff' });
      addSphere(mb, { cx: px + sd * s * 0.5, cy: hy + s * 1.25, cz: hz - s * 0.16, r: s * 0.07, rings: 8, sectors: 10, color: '#9f8cff', emissive: 0.8 });
      addSphere(mb, { cx: px + sd * s * 0.3, cy: hy + s * 0.1, cz: hz + s * 0.52, r: s * 0.095, rings: 10, sectors: 14, color: '#12151f', shade: '#000000' });
      addSphere(mb, { cx: px + sd * s * 0.28, cy: hy + s * 0.13, cz: hz + s * 0.6, r: s * 0.032, rings: 6, sectors: 8, color: '#ffffff', emissive: 1 });
      addSphere(mb, { cx: px + sd * s * 0.34, cy: hy - s * 0.16, cz: hz + s * 0.54, r: s * 0.05, sx: 1.3, sy: 0.7, sz: 0.4, rings: 6, sectors: 8, color: '#ffd0ec', emissive: 0.25 });
    }
    addCylinder(mb, { a: [px, hy - s * 0.14, hz + s * 0.55], b: [px, hy - s * 0.27, hz + s * 1.2], r1: s * 0.25, r2: s * 0.085, sides: 12, caps: true, color: '#fffaf2', color2: '#d9e4f6' });
    addSphere(mb, { cx: px, cy: hy - s * 0.285, cz: hz + s * 1.22, r: s * 0.105, rings: 10, sectors: 14, color: '#141722', shade: '#000000' });
    addSphere(mb, { cx: px - s * 0.035, cy: hy - s * 0.25, cz: hz + s * 1.3, r: s * 0.032, rings: 6, sectors: 8, color: '#ffffff', emissive: 1 });
    addOctahedron(mb, { cx: px, cy: hy + s * 0.34, cz: hz + s * 0.57, r: s * 0.12, sy: 1.4, sz: 0.4, color: '#7df7ff', emissive: 0.85 });
  }));
  return out;
}

/* Letter: leaning cream envelope with airmail border, stamp, red wax seal and Tiny's address lines. */
function buildLetter(cfg, L) {
  const br = L.body[3], gx = br * 1.82, gz = br * 1.62, gy = groundAt(gx, gz), k = br * 0.46;
  const rx = -0.14, cr = Math.cos(rx), sr = Math.sin(rx), bx0 = gx, by0 = gy + k * 0.04, bz0 = gz;
  const T = (lx, ly, lz) => [bx0 + lx * k, by0 + ly * k * cr - lz * k * sr, bz0 + ly * k * sr + lz * k * cr];
  const paper = '#fbf3e2', flapCol = '#efdfc0', shadow = '#d8c39c', red = '#d6394f', blue = '#2f5fb8';
  const out = [];
  out.push(part('extra-letter-envelope', 0.942, mb => {
    addSphere(mb, { cx: gx, cy: gy + br * 0.01, cz: gz, r: k * 0.95, sx: 1.15, sy: 0.2, sz: 0.85, rings: 8, sectors: 14, color: P.snow, shade: P.snowShade, noise: 0.07, seed: 751 });
    const lump = T(0, 0.36, -0.16);
    addSphere(mb, { cx: lump[0], cy: lump[1], cz: lump[2], r: k * 0.5, sx: 1.05, sy: 0.85, sz: 0.6, rings: 10, sectors: 14, color: P.snow, shade: P.snowShade, noise: 0.07, seed: 752 });
    const c = T(0, 0.62, 0);
    addBox(mb, { cx: c[0], cy: c[1], cz: c[2], w: k * 1.15, h: k * 0.78, d: k * 0.075, rotationX: rx, color: paper });
    addBox(mb, { cx: T(0, 0.62, -0.05)[0], cy: T(0, 0.62, -0.05)[1], cz: T(0, 0.62, -0.05)[2], w: k * 1.17, h: k * 0.8, d: k * 0.02, rotationX: rx, color: shadow });
    // airmail border stripes
    for (let i = 0; i < 5; i++) {
      const xx = -0.46 + i * 0.23, col = i % 2 ? blue : red;
      for (const yy of [0.965, 0.275]) {
        const p = T(xx, yy, 0.05);
        addBox(mb, { cx: p[0], cy: p[1], cz: p[2], w: k * 0.19, h: k * 0.07, d: k * 0.02, rotationX: rx, color: col });
      }
    }
    for (const xx of [-0.532, 0.532]) {
      for (const yy of [0.465, 0.62, 0.775]) {
        const p = T(xx, yy, 0.05);
        addBox(mb, { cx: p[0], cy: p[1], cz: p[2], w: k * 0.07, h: k * 0.13, d: k * 0.02, rotationX: rx, color: yy === 0.62 ? blue : red });
      }
    }
  }));
  out.push(part('extra-letter-detail', 0.945, mb => {
    // triangular flap drawn as two shaded diagonals
    for (const sd of [-1, 1]) {
      const sh = T(sd * 0.2875, 0.757, 0.042), p = T(sd * 0.2875, 0.785, 0.06);
      addBox(mb, { cx: sh[0], cy: sh[1], cz: sh[2], w: k * 0.76, h: k * 0.045, d: k * 0.02, rotationX: rx, rotationZ: sd * 0.664, color: shadow });
      addBox(mb, { cx: p[0], cy: p[1], cz: p[2], w: k * 0.76, h: k * 0.052, d: k * 0.026, rotationX: rx, rotationZ: sd * 0.664, color: flapCol });
    }
    // stamp with a tiny festive tree
    const st = T(0.39, 0.85, 0.066);
    addBox(mb, { cx: st[0], cy: st[1], cz: st[2], w: k * 0.19, h: k * 0.22, d: k * 0.024, rotationX: rx, color: '#d6f0ff' });
    const tr = T(0.39, 0.85, 0.09);
    addOctahedron(mb, { cx: tr[0], cy: tr[1], cz: tr[2], r: k * 0.068, sy: 1.35, sz: 0.22, rotationX: rx, color: '#1f8a5c', emissive: 0.15 });
    const ts = T(0.39, 0.945, 0.08);
    addOctahedron(mb, { cx: ts[0], cy: ts[1], cz: ts[2], r: k * 0.028, sy: 1.3, sz: 0.3, rotationX: rx, color: P.goldHi, emissive: 0.6 });
    // address lines
    for (const [lx, ly, lw] of [[-0.28, 0.35, 0.36], [-0.31, 0.28, 0.3], [-0.29, 0.21, 0.34]]) {
      const p = T(lx, ly, 0.053);
      addBox(mb, { cx: p[0], cy: p[1], cz: p[2], w: k * lw, h: k * 0.03, d: k * 0.016, rotationX: rx, color: '#3a547a' });
    }
    // red wax seal with golden heart star
    const ws = T(0, 0.59, 0.08);
    addSphere(mb, { cx: ws[0], cy: ws[1], cz: ws[2], r: k * 0.135, sx: 1.05, sy: 0.95, sz: 0.5, rings: 10, sectors: 16, color: '#d3263f', shade: '#8f1328', emissive: 0.1 });
    addTorus(mb, { cx: ws[0], cy: ws[1], cz: ws[2] + k * 0.05, R: k * 0.085, r: k * 0.028, axis: 'z', tubular: 8, radial: 20, color: '#ff6b7f', emissive: 0.2 });
    const hs = T(0, 0.59, 0.13);
    addOctahedron(mb, { cx: hs[0], cy: hs[1], cz: hs[2], r: k * 0.06, sy: 1.2, sz: 0.4, color: P.goldHi, emissive: 0.55 });
    for (const [dx, dy] of [[-0.14, -0.1], [0.13, -0.12]]) {
      const dp = T(dx, 0.59 + dy, 0.085);
      addSphere(mb, { cx: dp[0], cy: dp[1], cz: dp[2], r: k * 0.045, sx: 0.9, sy: 1.2, sz: 0.5, rings: 6, sectors: 10, color: '#c7243c', shade: '#8f1328' });
    }
  }));
  return out;
}

/* Gift tower: four stacked wrapped presents with contrasting ribbons and a bow at right-rear. */
function buildGiftTower(cfg, L) {
  const br = L.body[3], gx = br * 1.98, gz = -br * 0.78, gy = groundAt(gx, gz);
  const tiers = [
    { y: 0.34, w: 0.68, h: 0.68, ry: 0.22, col: '#b3263d', col2: '#8a1a2e', rib: '#ffd166', order: 0.947 },
    { y: 0.94, w: 0.54, h: 0.52, ry: -0.34, col: '#1f8f6a', col2: '#14674c', rib: '#fff0d0', order: 0.95 },
    { y: 1.41, w: 0.44, h: 0.42, ry: 0.5, col: '#7a4bd0', col2: '#57319e', rib: '#ffd6e6', order: 0.953 },
    { y: 1.77, w: 0.32, h: 0.3, ry: -0.18, col: '#2f6fd0', col2: '#1d4d99', rib: '#ffd166', order: 0.956 },
  ];
  const out = [];
  out.push(part('extra-gift-tower-base', 0.944, mb => {
    addSphere(mb, { cx: gx, cy: gy + br * 0.012, cz: gz, r: br * 0.48, sx: 1.02, sy: 0.18, sz: 0.98, rings: 8, sectors: 16, color: P.snow, shade: P.snowShade, noise: 0.07, seed: 771 });
  }));
  for (let i = 0; i < tiers.length; i++) {
    const t = tiers[i], cy = gy + t.y * br, w = t.w * br, h = t.h * br, d = t.w * br, ry = t.ry;
    out.push(part('extra-gift-tower-' + (i + 1), t.order, mb => {
      addBox(mb, { cx: gx, cy, cz: gz, w, h, d, rotationY: ry, color: t.col });
      addBox(mb, { cx: gx, cy, cz: gz, w: w * 0.22, h: h + br * 0.012, d: d + br * 0.014, rotationY: ry, color: t.rib });
      addBox(mb, { cx: gx, cy, cz: gz, w: w + br * 0.014, h: h + br * 0.012, d: d * 0.22, rotationY: ry, color: t.rib });
      addBox(mb, { cx: gx, cy: cy + h * 0.5 - br * 0.02, cz: gz, w: w + br * 0.008, h: br * 0.035, d: d + br * 0.008, rotationY: ry, color: t.col2 });
      // gold polka dots on the lid edge
      for (let k = 0; k < 4; k++) {
        const a = ry + k * Math.PI * 0.5 + Math.PI * 0.25, rr = w * 0.62;
        addSphere(mb, { cx: gx + Math.sin(a) * rr, cy: cy + h * 0.12, cz: gz + Math.cos(a) * rr, r: br * 0.026, rings: 6, sectors: 8, color: P.goldHi, emissive: 0.28 });
      }
      if (i === tiers.length - 1) {
        const top = cy + h * 0.5;
        for (const sd of [-1, 1]) {
          addSphere(mb, { cx: gx + sd * w * 0.42, cy: top + br * 0.085, cz: gz + br * 0.01, r: br * 0.115, sx: 1.45, sy: 0.72, sz: 0.46, rings: 10, sectors: 14, color: sd < 0 ? P.red : P.redHi, shade: P.redDark });
          addBox(mb, { cx: gx + sd * w * 0.3, cy: top + br * 0.02, cz: gz + br * 0.15, w: br * 0.075, h: br * 0.26, d: br * 0.05, rotationZ: sd * 0.45, color: P.red });
        }
        addSphere(mb, { cx: gx, cy: top + br * 0.085, cz: gz + br * 0.015, r: br * 0.07, rings: 10, sectors: 14, color: P.gold, shade: P.goldDark, emissive: 0.3 });
        addOctahedron(mb, { cx: gx, cy: top + br * 0.085, cz: gz + br * 0.1, r: br * 0.085, sy: 1.3, sz: 0.45, color: P.goldHi, emissive: 0.65 });
        for (const sd of [-1, 1]) addSphere(mb, { cx: gx + sd * w * 0.4, cy: top + br * 0.01, cz: gz - sd * br * 0.12, r: br * 0.075, sx: 1.2, sy: 0.3, sz: 1.05, rings: 8, sectors: 12, color: P.snow, shade: P.snowShade, noise: 0.06, seed: 780 + sd });
        // little gift tag
        addCylinder(mb, { a: [gx + w * 0.34, top - br * 0.1, gz + br * 0.24], b: [gx + w * 0.42, top - br * 0.25, gz + br * 0.32], r1: br * 0.014, r2: br * 0.014, sides: 6, caps: true, color: '#f6e7c8' });
        addBox(mb, { cx: gx + w * 0.44, cy: top - br * 0.3, cz: gz + br * 0.33, w: br * 0.16, h: br * 0.11, d: br * 0.025, rotationZ: -0.2, color: '#fbf0d8' });
      }
    }));
  }
  return out;
}

// ---------------------------------------------------------------- toy / chibi extras (16 free)
/* Small round collectible toys placed on the snow ring around the base. All
 * are free (no unlock gating) and built at a modest vertex budget. */
const toySpot = (deg, rho = 2.42) => {
  const a = deg * Math.PI / 180;
  const x = Math.sin(a) * rho, z = Math.cos(a) * rho;
  return { x, z, y: groundAt(x, z), a };
};
const toySnow = (mb, x, z, gy, r, seed) => addSphere(mb, { cx: x, cy: gy + r * 0.04, cz: z, r, sx: 1.25, sy: 0.18, sz: 1.15, rings: 8, sectors: 14, color: P.snow, shade: P.snowShade, noise: 0.06, seed });

/* Gingerbread cookie man propped on the snow, front-left. */
function buildGingerbread(cfg, L) {
  const br = L.body[3], sp = toySpot(-44, 2.46), u = br * 0.3, g = sp.y, x = sp.x, z = sp.z;
  const cookie = '#cf8a48', cookieHi = '#e6aa68', cookieDark = '#8f5527', icing = '#fff7ec', gum = '#d6394f';
  const fz = z + u * 0.34;
  return [
    part('extra-gingerbread-cookie', 0.912, mb => {
      toySnow(mb, x, z, g, u * 1.25, 941);
      addSphere(mb, { cx: x, cy: g + u * 1.55, cz: z, r: u * 0.6, sx: 1.0, sy: 1.05, sz: 0.5, rings: 12, sectors: 16, color: cookie, shade: cookieDark, noise: 0.02, seed: 942 });
      addSphere(mb, { cx: x, cy: g + u * 0.9, cz: z, r: u * 0.62, sx: 1.12, sy: 1.0, sz: 0.46, rings: 12, sectors: 16, color: cookieHi, shade: cookie, noise: 0.02, seed: 943 });
      addCylinder(mb, { a: [x - u * 0.5, g + u * 1.3, z], b: [x - u * 1.12, g + u * 1.72, z + u * 0.05], r1: u * 0.22, r2: u * 0.2, sides: 9, caps: true, color: cookie, color2: cookieHi });
      addCylinder(mb, { a: [x + u * 0.5, g + u * 1.3, z], b: [x + u * 1.12, g + u * 1.72, z + u * 0.05], r1: u * 0.22, r2: u * 0.2, sides: 9, caps: true, color: cookie, color2: cookieHi });
      addCylinder(mb, { a: [x - u * 0.3, g + u * 0.52, z], b: [x - u * 0.42, g + u * 0.1, z + u * 0.05], r1: u * 0.24, r2: u * 0.22, sides: 9, caps: true, color: cookie, color2: cookieDark });
      addCylinder(mb, { a: [x + u * 0.3, g + u * 0.52, z], b: [x + u * 0.42, g + u * 0.1, z + u * 0.05], r1: u * 0.24, r2: u * 0.22, sides: 9, caps: true, color: cookie, color2: cookieDark });
    }),
    part('extra-gingerbread-icing', 0.915, mb => {
      for (const [dx, dy, rr, col] of [[-0.18, 2.12, 0.075, '#2a1608'], [0.18, 2.12, 0.075, '#2a1608'], [0, 1.6, 0.1, gum], [0, 1.32, 0.1, '#1f8f6a'], [0, 1.04, 0.1, gum]]) {
        addSphere(mb, { cx: x + dx * u, cy: g + dy * u, cz: fz, r: rr * u, sx: 1, sy: 1, sz: 0.5, rings: 8, sectors: 10, color: col });
      }
      addTorus(mb, { cx: x, cy: g + u * 1.78, cz: fz, R: u * 0.34, r: u * 0.05, axis: 'z', tubular: 6, radial: 14, color: icing });
      for (const sd of [-1, 1]) {
        addCylinder(mb, { a: [x + sd * u * 0.62, g + u * 1.34, fz], b: [x + sd * u * 0.98, g + u * 1.6, fz], r1: u * 0.05, r2: u * 0.05, sides: 6, caps: true, color: icing, emissive: 0.04 });
        addCylinder(mb, { a: [x + sd * u * 0.24, g + u * 0.42, fz], b: [x + sd * u * 0.34, g + u * 0.16, fz], r1: u * 0.05, r2: u * 0.05, sides: 6, caps: true, color: icing, emissive: 0.04 });
        addSphere(mb, { cx: x + sd * u * 0.2, cy: g + u * 1.78, cz: fz + u * 0.05, r: u * 0.16, sx: 1.2, sy: 0.7, sz: 0.5, rings: 8, sectors: 10, color: gum, shade: P.redDark });
      }
      addSphere(mb, { cx: x, cy: g + u * 1.78, cz: fz + u * 0.07, r: u * 0.09, rings: 8, sectors: 10, color: P.redHi, emissive: 0.1 });
      addTorus(mb, { cx: x, cy: g + u * 2.02, cz: fz + u * 0.04, R: u * 0.18, r: u * 0.035, axis: 'z', arc: Math.PI, start: 0.15 * Math.PI, tubular: 5, radial: 8, color: '#2a1608' });
    }),
  ];
}

/* Baby reindeer with rosy nose, tiny antlers and a golden bell collar. */
function buildMiniDeer(cfg, L) {
  const br = L.body[3], sp = toySpot(72, 2.42), s = br * 0.26, g = sp.y, x = sp.x, z = sp.z;
  const brown = '#a86b3c', brownHi = '#cf9660', brownDark = '#6b4022', cream = '#f8ead2', hoof = '#2e1d12';
  const yaw = -sp.a * 0.4, cs = Math.cos(yaw), sn = Math.sin(yaw);
  const T = (lx, ly, lz) => [x + lx * cs + lz * sn, g + ly, z - lx * sn + lz * cs];
  return [
    part('extra-mini-deer-body', 0.916, mb => {
      toySnow(mb, x, z, g, s * 1.5, 1101);
      const b0 = T(0, s * 0.95, 0);
      addSphere(mb, { cx: b0[0], cy: b0[1], cz: b0[2], r: s * 0.62, sx: 1.28, sy: 0.95, sz: 0.88, rings: 10, sectors: 14, color: brown, shade: brownDark, noise: 0.02, seed: 1102 });
      const bl = T(0, s * 0.86, s * 0.26);
      addSphere(mb, { cx: bl[0], cy: bl[1], cz: bl[2], r: s * 0.42, sx: 1.25, sy: 0.8, sz: 0.6, rings: 8, sectors: 12, color: cream, shade: '#dcc2a0' });
      for (const [lx, lz] of [[-0.36, 0.24], [0.36, 0.24], [-0.36, -0.26], [0.36, -0.26]]) {
        const a = T(lx * s, s * 0.56, lz * s), b = T(lx * s, s * 0.02, lz * s), h = T(lx * s, s * 0.06, lz * s + s * 0.02);
        addCylinder(mb, { a, b, r1: s * 0.11, r2: s * 0.095, sides: 8, caps: true, color: brown, color2: brownDark });
        addSphere(mb, { cx: h[0], cy: h[1], cz: h[2], r: s * 0.12, sx: 1.0, sy: 0.6, sz: 1.15, rings: 6, sectors: 8, color: hoof });
      }
      const t0 = T(0, s * 1.12, -s * 0.58);
      addSphere(mb, { cx: t0[0], cy: t0[1], cz: t0[2], r: s * 0.16, rings: 8, sectors: 10, color: cream, shade: '#dcc2a0' });
    }),
    part('extra-mini-deer-head', 0.919, mb => {
      const n0 = T(-s * 0.2, s * 1.36, s * 0.34), n1 = T(-s * 0.36, s * 1.84, s * 0.52);
      addCylinder(mb, { a: n0, b: n1, r1: s * 0.26, r2: s * 0.22, sides: 10, caps: true, color: brown, color2: brownHi });
      const h0 = T(-s * 0.44, s * 2.02, s * 0.58);
      addSphere(mb, { cx: h0[0], cy: h0[1], cz: h0[2], r: s * 0.42, sx: 1.06, sy: 0.96, sz: 1.0, rings: 12, sectors: 16, color: brownHi, shade: brown, noise: 0.02, seed: 1103 });
      const m0 = T(-s * 0.74, s * 1.9, s * 0.84);
      addSphere(mb, { cx: m0[0], cy: m0[1], cz: m0[2], r: s * 0.23, sx: 1.15, sy: 0.82, sz: 0.95, rings: 8, sectors: 12, color: cream, shade: '#dcc2a0' });
      const nose = T(-s * 0.92, s * 1.9, s * 0.95);
      addSphere(mb, { cx: nose[0], cy: nose[1], cz: nose[2], r: s * 0.115, rings: 8, sectors: 12, color: '#ff5068', shade: '#b01d34', emissive: 0.35 });
      for (const sd of [-1, 1]) {
        const ear = T(-s * 0.36 + sd * s * 0.42, s * 2.34, s * 0.46);
        addSphere(mb, { cx: ear[0], cy: ear[1], cz: ear[2], r: s * 0.17, sx: 0.55, sy: 1.25, sz: 0.5, rings: 8, sectors: 10, color: brown, shade: brownDark });
        const eye = T(-s * 0.74, s * 2.08, s * 0.76 + sd * s * 0.2), glow = T(-s * 0.79, s * 2.11, s * 0.8 + sd * s * 0.2);
        addSphere(mb, { cx: eye[0], cy: eye[1], cz: eye[2], r: s * 0.07, rings: 6, sectors: 8, color: P.coal });
        addSphere(mb, { cx: glow[0], cy: glow[1], cz: glow[2], r: s * 0.025, rings: 5, sectors: 6, color: '#ffffff', emissive: 1 });
        const a0 = T(-s * 0.38 + sd * s * 0.24, s * 2.38, s * 0.46), a1 = T(-s * 0.42 + sd * s * 0.42, s * 2.86, s * 0.4), a2 = T(-s * 0.36 + sd * s * 0.3, s * 3.0, s * 0.5);
        const t1 = T(-s * 0.4 + sd * s * 0.52, s * 2.68, s * 0.42), t2 = T(-s * 0.48 + sd * s * 0.34, s * 2.62, s * 0.38);
        addCylinder(mb, { a: a0, b: a1, r1: s * 0.062, r2: s * 0.048, sides: 6, caps: true, color: '#e3b584', color2: '#b9824c' });
        addCylinder(mb, { a: a1, b: a2, r1: s * 0.048, r2: s * 0.03, sides: 6, caps: true, color: '#e3b584', color2: '#b9824c' });
        addCylinder(mb, { a: t2, b: t1, r1: s * 0.042, r2: s * 0.028, sides: 6, caps: true, color: '#e3b584', color2: '#b9824c' });
        addSphere(mb, { cx: a2[0], cy: a2[1], cz: a2[2], r: s * 0.045, rings: 6, sectors: 8, color: '#ffe2b8' });
      }
      const c0 = T(-s * 0.24, s * 1.52, s * 0.4), bell = T(-s * 0.46, s * 1.4, s * 0.62);
      addTorus(mb, { cx: c0[0], cy: c0[1], cz: c0[2], R: s * 0.27, r: s * 0.06, tubular: 6, radial: 12, color: P.red, emissive: 0.05 });
      addSphere(mb, { cx: bell[0], cy: bell[1], cz: bell[2], r: s * 0.095, rings: 8, sectors: 10, color: P.gold, shade: P.goldDark, emissive: 0.3 });
    }),
  ];
}

/* Mini snowman buddy with a tiny top hat and twig arms. */
function buildSnowBuddy(cfg, L) {
  const br = L.body[3], sp = toySpot(-86, 2.42), s = br * 0.27, g = sp.y, x = sp.x, z = sp.z;
  const R0 = s * 0.92, R1 = s * 0.66, R2 = s * 0.5;
  const y0 = g + R0 * 0.82, y1 = y0 + R0 * 0.66 + R1 * 0.62, y2 = y1 + R1 * 0.66 + R2 * 0.72;
  return [
    part('extra-snow-buddy-body', 0.922, mb => {
      toySnow(mb, x, z, g, s * 1.5, 1201);
      addSphere(mb, { cx: x, cy: y0, cz: z, r: R0, rings: 14, sectors: 18, color: P.snow, shade: P.snowShade, noise: 0.03, seed: 1202 });
      addSphere(mb, { cx: x, cy: y1, cz: z, r: R1, rings: 12, sectors: 16, color: P.snow, shade: P.snowShade, noise: 0.03, seed: 1203 });
      addSphere(mb, { cx: x, cy: y2, cz: z, r: R2, rings: 12, sectors: 16, color: P.snow, shade: P.snowShade, noise: 0.02, seed: 1204 });
      addTorus(mb, { cx: x, cy: y2 - R2 * 0.9, cz: z, R: R2 * 0.86, r: R2 * 0.2, tubular: 8, radial: 16, color: P.red, emissive: 0.05 });
      addCylinder(mb, { a: [x + R2 * 0.42, y2 - R2 * 0.86, z + R2 * 0.74], b: [x + R2 * 0.62, y2 - R2 * 1.9, z + R2 * 0.82], r1: R2 * 0.16, r2: R2 * 0.2, sides: 8, caps: true, color: P.red, color2: P.redHi });
      for (const yy of [y1 + R1 * 0.3, y1 - R1 * 0.05, y1 - R1 * 0.4]) {
        const dz = Math.sqrt(Math.max(0, R1 * R1 - (yy - y1) ** 2));
        addSphere(mb, { cx: x, cy: yy, cz: z + dz + R1 * 0.02, r: R1 * 0.09, sx: 1, sy: 1, sz: 0.55, rings: 6, sectors: 8, color: P.coal });
      }
      addCylinder(mb, { a: [x, y2 + R2 * 0.84, z], b: [x, y2 + R2 * 0.95, z], r1: R2 * 0.82, r2: R2 * 0.82, sides: 14, caps: true, color: '#26304a', color2: '#33405f' });
      addCylinder(mb, { a: [x, y2 + R2 * 0.95, z], b: [x, y2 + R2 * 1.95, z], r1: R2 * 0.5, r2: R2 * 0.56, sides: 14, caps: true, color: '#33405f', color2: '#26304a' });
      addCylinder(mb, { a: [x, y2 + R2 * 1.0, z], b: [x, y2 + R2 * 1.28, z], r1: R2 * 0.535, r2: R2 * 0.55, sides: 14, caps: true, color: P.red, color2: P.redHi });
    }),
    part('extra-snow-buddy-face', 0.925, mb => {
      for (const sd of [-1, 1]) {
        addSphere(mb, { cx: x + sd * R2 * 0.36, cy: y2 + R2 * 0.12, cz: z + R2 * 0.88, r: R2 * 0.12, sx: 1, sy: 1.1, sz: 0.6, rings: 6, sectors: 8, color: P.coal });
        addSphere(mb, { cx: x + sd * R2 * 0.36 - R2 * 0.04, cy: y2 + R2 * 0.17, cz: z + R2 * 0.94, r: R2 * 0.04, rings: 5, sectors: 6, color: '#ffffff', emissive: 1 });
        addCylinder(mb, { a: [x + sd * R1 * 0.9, y1 + R1 * 0.12, z], b: [x + sd * R1 * 2.0, y1 + R1 * 0.52, z + R1 * 0.1], r1: R1 * 0.075, r2: R1 * 0.04, sides: 6, caps: true, color: P.wood, color2: P.woodLight });
        addCylinder(mb, { a: [x + sd * R1 * 1.5, y1 + R1 * 0.35, z + R1 * 0.06], b: [x + sd * R1 * 1.62, y1 + R1 * 0.78, z + R1 * 0.12], r1: R1 * 0.045, r2: R1 * 0.025, sides: 5, caps: true, color: P.wood, color2: P.woodLight });
      }
      addCylinder(mb, { a: [x, y2 + R2 * 0.06, z + R2 * 0.86], b: [x, y2 - R2 * 0.02, z + R2 * 1.62], r1: R2 * 0.16, r2: 0, sides: 8, caps: true, color: P.orangeHi, color2: P.orange });
    }),
  ];
}

/* Music box with an ajar lid, golden crank and floating emissive notes. */
function buildMusicBox(cfg, L) {
  const br = L.body[3], sp = toySpot(-64, 2.36), u = br * 0.3, g = sp.y, x = sp.x, z = sp.z, ry = -0.3;
  const pink = '#d95d7c', pinkHi = '#f7a1b8', pinkDark = '#8f2a4c', gold = '#efb93c';
  const cs = Math.cos(ry), sn = Math.sin(ry);
  const T = (lx, ly, lz) => [x + lx * cs + lz * sn, g + ly, z - lx * sn + lz * cs];
  return [
    part('extra-music-box', 0.928, mb => {
      toySnow(mb, x, z, g, u * 1.25, 1301);
      const b0 = T(0, u * 0.42, 0), b1 = T(0, u * 0.9, 0), lid = T(0.1, u * 1.14, -u * 0.42), trim = T(0.52, u * 1.24, -u * 0.62);
      addBox(mb, { cx: b0[0], cy: b0[1], cz: b0[2], w: u * 1.72, h: u * 0.84, d: u * 1.12, rotationY: ry, color: pink });
      addBox(mb, { cx: b1[0], cy: b1[1], cz: b1[2], w: u * 1.78, h: u * 0.12, d: u * 1.18, rotationY: ry, color: pinkDark });
      addBox(mb, { cx: lid[0], cy: lid[1], cz: lid[2], w: u * 1.72, h: u * 0.14, d: u * 1.08, rotationY: ry, rotationX: -0.62, color: pinkHi });
      addBox(mb, { cx: trim[0], cy: trim[1], cz: trim[2], w: u * 1.74, h: u * 0.06, d: u * 0.14, rotationY: ry, rotationX: -0.62, color: gold, emissive: 0.15 });
      const f = T(0, u * 0.5, u * 0.58), clasp = T(0, u * 0.86, u * 0.6);
      addOctahedron(mb, { cx: f[0], cy: f[1], cz: f[2], r: u * 0.24, sy: 1.3, sz: 0.32, color: P.goldHi, emissive: 0.55 });
      addBox(mb, { cx: clasp[0], cy: clasp[1], cz: clasp[2], w: u * 0.24, h: u * 0.26, d: u * 0.1, rotationY: ry, color: gold, emissive: 0.2 });
      const c0 = T(u * 0.9, u * 0.5, 0), c1 = T(u * 1.24, u * 0.5, 0), c2 = T(u * 1.3, u * 0.26, 0);
      addCylinder(mb, { a: c0, b: c1, r1: u * 0.07, r2: u * 0.06, sides: 8, caps: true, color: gold, color2: P.goldHi });
      addCylinder(mb, { a: c1, b: c2, r1: u * 0.055, r2: u * 0.055, sides: 8, caps: true, color: gold, color2: P.goldHi });
      addSphere(mb, { cx: c2[0], cy: c2[1], cz: c2[2], r: u * 0.1, rings: 8, sectors: 10, color: P.goldHi, shade: P.goldDark, emissive: 0.3 });
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
        const p = T(sx * u * 0.78, u * 0.8, sz * u * 0.5);
        addSphere(mb, { cx: p[0], cy: p[1], cz: p[2], r: u * 0.055, rings: 6, sectors: 8, color: P.goldHi, emissive: 0.4 });
      }
    }),
    part('extra-music-box-notes', 0.931, mb => {
      const notes = [[-u * 0.5, u * 2.15, 1], [u * 0.1, u * 2.55, 1.2], [u * 0.66, u * 2.1, 0.9]];
      notes.forEach(([nx, ny, sc], i) => {
        const p = T(nx, ny, u * 0.2);
        addSphere(mb, { cx: p[0], cy: p[1], cz: p[2], r: u * 0.14 * sc, sx: 1.25, sy: 0.85, sz: 0.5, color: '#ffe9a8', shade: P.gold, emissive: 0.85 });
        addCylinder(mb, { a: [p[0] + u * 0.13 * sc, p[1], p[2]], b: [p[0] + u * 0.13 * sc, p[1] + u * 0.46 * sc, p[2]], r1: u * 0.035, r2: u * 0.03, sides: 6, caps: true, color: '#ffe9a8', emissive: 0.85 });
        addOctahedron(mb, { cx: p[0] + u * 0.28 * sc, cy: p[1] + u * 0.44 * sc, cz: p[2], r: u * 0.12 * sc, sy: 0.7, sz: 0.5, rotationZ: -0.5, color: i === 1 ? '#fff3c4' : '#ffd9e6', emissive: 0.95 });
      });
    }),
  ];
}

/* Glowing paper lantern on a wooden stake. */
function buildPaperLantern(cfg, L) {
  const br = L.body[3], sp = toySpot(-26, 2.44), u = br * 0.3, g = sp.y, x = sp.x, z = sp.z;
  const R = u * 0.72, cy = g + u * 3.15, poleTop = cy - R * 0.92, poleBot = g - u * 0.04;
  return [
    part('extra-paper-lantern', 0.933, mb => {
      toySnow(mb, x, z, g, u * 1.3, 1401);
      addCylinder(mb, { a: [x, poleBot, z], b: [x, poleTop, z], r1: u * 0.1, r2: u * 0.085, sides: 8, caps: true, color: P.wood, color2: P.woodLight });
      addSphere(mb, { cx: x, cy, cz: z, r: R, sx: 1.0, sy: 1.14, sz: 1.0, rings: 14, sectors: 20, color: '#ff8a4c', shade: '#b31f36', emissive: 0.62 });
      addSphere(mb, { cx: x, cy: cy - R * 0.05, cz: z + R * 0.5, r: R * 0.5, sx: 0.9, sy: 1.05, sz: 0.55, color: '#ffd08a', shade: '#ffb05c', emissive: 0.92 });
      addTorus(mb, { cx: x, cy, cz: z, R: R * 0.985, r: R * 0.035, axis: 'z', tubular: 6, radial: 20, color: '#ffe6a8', emissive: 0.35 });
      addTorus(mb, { cx: x, cy, cz: z, R: R * 0.985, r: R * 0.03, tubular: 6, radial: 20, color: '#ffe6a8', emissive: 0.35 });
      addCylinder(mb, { a: [x, cy + R * 1.04, z], b: [x, cy + R * 1.32, z], r1: R * 0.52, r2: R * 0.34, sides: 12, caps: true, color: '#b31f36', color2: '#e0455c' });
      addCylinder(mb, { a: [x, cy - R * 1.3, z], b: [x, cy - R * 1.04, z], r1: R * 0.34, r2: R * 0.52, sides: 12, caps: true, color: '#b31f36', color2: '#e0455c' });
      addSphere(mb, { cx: x, cy: cy + R * 1.4, cz: z, r: R * 0.12, rings: 8, sectors: 10, color: P.gold, shade: P.goldDark, emissive: 0.35 });
      addCylinder(mb, { a: [x, cy - R * 1.3, z], b: [x, cy - R * 1.92, z], r1: R * 0.11, r2: R * 0.16, sides: 8, caps: true, color: P.gold, color2: P.goldHi, emissive: 0.25 });
      addSphere(mb, { cx: x, cy: cy - R * 1.98, cz: z, r: R * 0.11, rings: 8, sectors: 10, color: '#ff6b7f', shade: P.redDark });
    }),
  ];
}

/* Round little owl with big golden eyes. */
function buildOwl(cfg, L) {
  const br = L.body[3], sp = toySpot(20, 2.46), u = br * 0.3, g = sp.y, x = sp.x, z = sp.z, ry = -0.25;
  const cs = Math.cos(ry), sn = Math.sin(ry);
  const T = (lx, ly, lz) => [x + lx * cs + lz * sn, g + ly, z - lx * sn + lz * cs];
  const brown = '#8a6448', brownDark = '#4a3326', cream = '#fff2da', gold = '#ffb62e';
  const c0 = T(0, u * 1.08, 0);
  return [
    part('extra-owl-body', 0.935, mb => {
      toySnow(mb, x, z, g, u * 1.3, 1501);
      addSphere(mb, { cx: c0[0], cy: c0[1], cz: c0[2], r: u * 0.86, sx: 0.96, sy: 1.14, sz: 0.9, rings: 12, sectors: 16, color: brown, shade: brownDark, noise: 0.025, seed: 1502 });
      const b0 = T(0, u * 1.0, u * 0.42);
      addSphere(mb, { cx: b0[0], cy: b0[1], cz: b0[2], r: u * 0.56, sx: 0.9, sy: 1.1, sz: 0.55, rings: 10, sectors: 14, color: cream, shade: '#e2c9a4' });
      for (const sd of [-1, 1]) {
        const w = T(sd * u * 0.8, u * 1.02, -u * 0.05), f = T(sd * u * 0.3, u * 0.06, u * 0.4), tuft = T(sd * u * 0.5, u * 1.86, -u * 0.05);
        addSphere(mb, { cx: w[0], cy: w[1], cz: w[2], r: u * 0.5, sx: 0.24, sy: 1.05, sz: 0.62, color: brownDark, shade: '#2e1f16' });
        addSphere(mb, { cx: f[0], cy: f[1], cz: f[2], r: u * 0.14, sx: 1.25, sy: 0.5, sz: 0.55, color: gold, shade: '#c96c0d' });
        addCylinder(mb, { a: [tuft[0], tuft[1] - u * 0.05, tuft[2]], b: [tuft[0] + sd * u * 0.2, tuft[1] + u * 0.4, tuft[2] - u * 0.02], r1: u * 0.17, r2: 0.005, sides: 7, caps: true, color: brownDark, color2: brown });
      }
    }),
    part('extra-owl-face', 0.938, mb => {
      for (const sd of [-1, 1]) {
        const e = T(sd * u * 0.32, u * 1.48, u * 0.68), iris = T(sd * u * 0.32, u * 1.48, u * 0.82), pupil = T(sd * u * 0.32, u * 1.48, u * 0.9), glint = T(sd * u * 0.32 - u * 0.04, u * 1.54, u * 0.94);
        addSphere(mb, { cx: e[0], cy: e[1], cz: e[2], r: u * 0.36, sx: 1, sy: 1, sz: 0.42, rings: 10, sectors: 14, color: cream, shade: '#e2c9a4' });
        addSphere(mb, { cx: iris[0], cy: iris[1], cz: iris[2], r: u * 0.22, sx: 1, sy: 1, sz: 0.4, rings: 8, sectors: 12, color: gold, shade: '#d98a12' });
        addSphere(mb, { cx: pupil[0], cy: pupil[1], cz: pupil[2], r: u * 0.11, sx: 1, sy: 1, sz: 0.36, rings: 6, sectors: 10, color: '#1b1a22' });
        addSphere(mb, { cx: glint[0], cy: glint[1], cz: glint[2], r: u * 0.04, rings: 5, sectors: 6, color: '#ffffff', emissive: 1 });
      }
      addCylinder(mb, { a: T(0, u * 1.32, u * 0.8), b: T(0, u * 1.02, u * 1.06), r1: u * 0.15, r2: 0.005, sides: 8, caps: true, color: '#ffa63a', color2: '#f07a1a' });
      for (const [fx, fy] of [[-0.2, 0.86], [0.2, 0.86], [0, 0.7], [-0.2, 0.56], [0.2, 0.56]]) {
        const p = T(fx * u, fy * u, u * 0.6);
        addSphere(mb, { cx: p[0], cy: p[1], cz: p[2], r: u * 0.1, sx: 1.1, sy: 0.85, sz: 0.4, rings: 6, sectors: 8, color: '#e6cba6', shade: brown });
      }
    }),
  ];
}

/* Wishing shooting star with a glowing trail in the upper-right sky. */
function buildShootingStar(cfg, L) {
  const hr = L.head[3], hy = L.head[1], hz = L.head[2];
  const sx = hr * 1.92, sy = hy + hr * 1.78, sz = hz + hr * 0.08, R = hr * 0.3;
  const trail = [[0.36, 0.34, 0.62, '#bff4ff'], [0.66, 0.62, 0.48, '#8fe4ff'], [0.94, 0.88, 0.36, '#9fb8ff'], [1.2, 1.12, 0.26, '#c9a6ff'], [1.42, 1.32, 0.18, '#ffd6f2']];
  return [
    part('extra-shooting-star-trail', 0.94, mb => {
      for (const [dx, dy, rr, col] of trail) {
        addSphere(mb, { cx: sx + hr * dx, cy: sy + hr * dy, cz: sz - hr * dx * 0.4, r: hr * rr * 0.34, rings: 8, sectors: 10, color: col, emissive: 0.75 });
      }
      for (const [dx, dy, dz, rr, col] of [[0.7, 0.1, 0.2, 0.07, '#fff2b0'], [-0.2, -0.7, 0.2, 0.055, '#fff2b0'], [1.05, 0.72, -0.1, 0.05, '#c8f6ff']]) {
        addOctahedron(mb, { cx: sx + hr * dx, cy: sy + hr * dy, cz: sz + hr * dz, r: hr * rr, sy: 1.7, sz: 0.5, rotationZ: 0.6, color: col, emissive: 1 });
      }
    }),
    part('extra-shooting-star', 0.942, mb => {
      addOctahedron(mb, { cx: sx, cy: sy, cz: sz, r: R, sx: 1.55, sy: 1.55, sz: 0.5, color: '#fff3b0', emissive: 0.95 });
      addOctahedron(mb, { cx: sx, cy: sy, cz: sz, r: R, sx: 1.55, sy: 1.55, sz: 0.5, rotationZ: Math.PI / 4, color: '#ffe07a', emissive: 0.9 });
      addSphere(mb, { cx: sx, cy: sy, cz: sz + R * 0.22, r: R * 0.56, sx: 1, sy: 1, sz: 0.42, rings: 10, sectors: 14, color: '#fff6cf', shade: '#ffd45a', emissive: 0.75 });
      for (const sd of [-1, 1]) {
        addSphere(mb, { cx: sx + sd * R * 0.2, cy: sy + R * 0.04, cz: sz + R * 0.42, r: R * 0.085, sx: 1, sy: 1.25, sz: 0.5, rings: 6, sectors: 8, color: '#3a2412' });
        addSphere(mb, { cx: sx + sd * R * 0.32, cy: sy - R * 0.16, cz: sz + R * 0.4, r: R * 0.09, sx: 1.2, sy: 0.7, sz: 0.35, rings: 6, sectors: 8, color: '#ff9fb0', shade: '#ff7d92' });
      }
      addTorus(mb, { cx: sx, cy: sy - R * 0.12, cz: sz + R * 0.42, R: R * 0.16, r: R * 0.035, axis: 'z', arc: Math.PI, start: 0.15 * Math.PI, tubular: 5, radial: 8, color: '#3a2412' });
    }),
  ];
}

/* Pair of knitted mittens (rose + teal) tied together by a yarn string. */
function buildMittens(cfg, L) {
  const br = L.body[3], sp = toySpot(-72, 1.98), u = br * 0.27, g = sp.y, x = sp.x, z = sp.z;
  const cols = [[-u * 0.62, -0.26, '#ff7d92', '#e2415c', '#8f1a34'], [u * 0.62, 0.26, '#4fc7a4', '#1f8f6e', '#0e5441']];
  return [part('extra-mittens', 0.944, mb => {
    toySnow(mb, x, z, g, u * 1.7, 1601);
    for (const [ox, rot, c0, c1, c2] of cols) {
      const cs = Math.cos(rot), sn = Math.sin(rot);
      const P2 = (lx, ly, lz = 0) => [x + ox + lx * cs + lz * sn, g + u * 1.1 + ly, z + u * 0.1 - lx * sn + lz * cs];
      const p = P2(0, 0), sideSign = ox < 0 ? -1 : 1;
      addSphere(mb, { cx: p[0], cy: p[1], cz: p[2], r: u * 0.58, sx: 0.95, sy: 1.28, sz: 0.5, rings: 12, sectors: 16, color: c1, shade: c2, noise: 0.02, seed: 1602 });
      const th = P2(sideSign * u * 0.62, u * 0.18);
      addSphere(mb, { cx: th[0], cy: th[1], cz: th[2], r: u * 0.3, sx: 0.78, sy: 1.15, sz: 0.48, color: c0, shade: c1 });
      const c = P2(0, -u * 0.78);
      addCylinder(mb, { a: [c[0], c[1] + u * 0.26, c[2]], b: [c[0], c[1] - u * 0.02, c[2]], r1: u * 0.56, r2: u * 0.62, sides: 14, caps: true, color: '#fff3e2', color2: '#e6d2b4' });
      for (const [dx, dy] of [[-0.16, 0.2], [0.2, 0.12], [0.0, -0.1]]) {
        const d = P2(dx * u, dy * u);
        addSphere(mb, { cx: d[0], cy: d[1], cz: d[2] + u * 0.13, r: u * 0.085, sx: 1, sy: 1, sz: 0.5, rings: 6, sectors: 8, color: '#fff3e2', emissive: 0.05 });
      }
    }
    addCylinder(mb, { a: [x - u * 0.5, g + u * 2.0, z + u * 0.08], b: [x - u * 0.05, g + u * 2.32, z + u * 0.1], r1: u * 0.05, r2: u * 0.05, sides: 6, caps: true, color: '#f3e3c8' });
    addCylinder(mb, { a: [x - u * 0.05, g + u * 2.32, z + u * 0.1], b: [x + u * 0.5, g + u * 2.0, z + u * 0.08], r1: u * 0.05, r2: u * 0.05, sides: 6, caps: true, color: '#f3e3c8' });
  })];
}

/* Christmas stocking stuffed with tiny wrapped gifts and a fluffy cuff. */
function buildStocking(cfg, L) {
  const br = L.body[3], sp = toySpot(86, 2.1), u = br * 0.3, g = sp.y, x = sp.x, z = sp.z, ry = -0.5;
  const cs = Math.cos(ry), sn = Math.sin(ry);
  const T = (lx, ly, lz = 0) => [x + lx * cs + lz * sn, g + ly, z - lx * sn + lz * cs];
  const red = '#d3263f', redHi = '#f0526b', redDark = '#8f1328', white = '#fff7ee';
  const out = [];
  out.push(part('extra-stocking', 0.946, mb => {
    toySnow(mb, x, z, g, u * 1.5, 1701);
    const legB = T(0, u * 0.5), legT = T(0.02, u * 1.9), heel = T(-u * 0.05, u * 0.46), toe = T(u * 1.02, u * 0.34, u * 0.02);
    addCylinder(mb, { a: legB, b: legT, r1: u * 0.46, r2: u * 0.52, sides: 14, caps: true, color: red, color2: redHi });
    addCylinder(mb, { a: heel, b: toe, r1: u * 0.48, r2: u * 0.36, sides: 14, caps: true, color: red, color2: redHi });
    addSphere(mb, { cx: toe[0], cy: g + u * 0.36, cz: toe[2], r: u * 0.4, sx: 1.0, sy: 0.95, sz: 0.92, rings: 10, sectors: 14, color: white, shade: '#e6d8ce' });
    addSphere(mb, { cx: heel[0], cy: g + u * 0.22, cz: heel[2], r: u * 0.35, sx: 0.7, sy: 0.85, sz: 0.8, rings: 8, sectors: 12, color: redDark, shade: '#6d0d1e' });
    const cuffA = T(0, u * 1.66), cuffB = T(0.02, u * 2.12);
    addCylinder(mb, { a: cuffA, b: cuffB, r1: u * 0.66, r2: u * 0.68, sides: 16, caps: true, color: white, color2: '#efe2cf' });
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2, p = T(Math.cos(a) * u * 0.6, u * 2.12, Math.sin(a) * u * 0.6);
      addSphere(mb, { cx: p[0], cy: p[1], cz: p[2], r: u * 0.2, rings: 8, sectors: 10, color: '#ffffff', shade: '#efe2cf' });
    }
    for (const [dx, dy] of [[-0.14, 1.3], [0.16, 1.02], [-0.06, 0.78]]) {
      const p = T(dx * u, dy * u, u * 0.48);
      addSphere(mb, { cx: p[0], cy: p[1], cz: p[2], r: u * 0.085, sx: 1, sy: 1, sz: 0.4, rings: 6, sectors: 8, color: '#ffffff', emissive: 0.2 });
    }
  }));
  out.push(part('extra-stocking-gifts', 0.949, mb => {
    const gifts = [[-u * 0.3, u * 2.2, u * 0.34, u * 0.4, '#2f9e7a', '#ffd166'], [u * 0.1, u * 2.32, u * 0.36, u * 0.5, '#f0b93c', '#d6394f'], [u * 0.42, u * 2.12, u * 0.3, u * 0.36, '#e2415c', '#fff3e2']];
    for (const [gx, gy, w, h, col, rib] of gifts) {
      const p = T(gx, gy);
      addBox(mb, { cx: p[0], cy: p[1], cz: p[2], w: w * u, h: h * u, d: w * u, rotationY: ry + 0.3, rotationZ: 0.12, color: col });
      addBox(mb, { cx: p[0], cy: p[1], cz: p[2], w: w * u * 0.26, h: h * u * 1.02, d: w * u * 1.02, rotationY: ry + 0.3, rotationZ: 0.12, color: rib });
      addBox(mb, { cx: p[0], cy: p[1], cz: p[2], w: w * u * 1.02, h: h * u * 0.24, d: w * u * 1.02, rotationY: ry + 0.3, rotationZ: 0.12, color: rib });
    }
  }));
  return out;
}

/* Snow cupcake: pastel striped wrapper, pink frosting swirl, cherry and sprinkles. */
function buildCupcake(cfg, L) {
  const br = L.body[3], sp = toySpot(-104, 2.3), u = br * 0.3, g = sp.y, x = sp.x, z = sp.z;
  return [part('extra-cupcake', 0.95, mb => {
    toySnow(mb, x, z, g, u * 1.3, 1801);
    addCylinder(mb, { a: [x, g - u * 0.02, z], b: [x, g + u * 0.86, z], r1: u * 0.5, r2: u * 0.74, sides: 16, caps: true, color: '#4fa8d8', color2: '#8fd6f2' });
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.2;
      addCylinder(mb, { a: [x + Math.cos(a) * u * 0.52, g + u * 0.04, z + Math.sin(a) * u * 0.52], b: [x + Math.cos(a) * u * 0.75, g + u * 0.84, z + Math.sin(a) * u * 0.75], r1: u * 0.045, r2: u * 0.06, sides: 5, caps: true, color: '#d8f3ff', emissive: 0.05 });
    }
    const fr = [[0.9, 0.8, 0.34, '#ffd9e4'], [1.16, 0.64, 0.32, '#ffc6d6'], [1.4, 0.48, 0.3, '#fff0f5'], [1.6, 0.32, 0.26, '#ffd9e4']];
    fr.forEach(([fy, rr, sy, col], i) => addSphere(mb, { cx: x, cy: g + fy * u, cz: z, r: u * rr, sx: 1.0, sy: (sy / rr) * 0.95, sz: 1.0, rings: 10, sectors: 16, color: col, shade: '#f594b0', emissive: 0.06, noise: 0.015, seed: 1810 + i }));
    addSphere(mb, { cx: x, cy: g + u * 1.92, cz: z, r: u * 0.2, rings: 10, sectors: 14, color: '#ff5068', shade: '#a3162c', emissive: 0.25 });
    addSphere(mb, { cx: x - u * 0.07, cy: g + u * 1.99, cz: z + u * 0.12, r: u * 0.045, rings: 6, sectors: 8, color: '#ffffff', emissive: 0.9 });
    addCylinder(mb, { a: [x, g + u * 2.08, z], b: [x + u * 0.16, g + u * 2.42, z], r1: u * 0.04, r2: u * 0.03, sides: 6, caps: true, color: '#3d8f4a', color2: '#6fc47a' });
    for (const [dx, dy, dz, col] of [[-0.52, 1.02, 0.42, '#ffd166'], [0.5, 0.98, 0.4, '#5fd3c4'], [-0.3, 1.32, 0.4, '#b06bff'], [0.34, 1.3, 0.36, '#ff8a5c'], [0.0, 1.02, 0.72, '#5fa8ff']]) {
      addSphere(mb, { cx: x + dx * u, cy: g + dy * u, cz: z + dz * u, r: u * 0.065, sx: 1.5, sy: 0.6, sz: 0.5, color: col, emissive: 0.2 });
    }
  })];
}

/* Toy drum with gold rims, rope studs and two crossed drumsticks. */
function buildToyDrum(cfg, L) {
  const br = L.body[3], sp = toySpot(102, 2.42), u = br * 0.3, g = sp.y, x = sp.x, z = sp.z, ry = 0.35;
  const cs = Math.cos(ry), sn = Math.sin(ry);
  const T = (lx, ly, lz = 0) => [x + lx * cs + lz * sn, g + ly, z - lx * sn + lz * cs];
  const red = '#d3263f', gold = '#efb93c', R = u * 0.82, y0 = g + u * 0.08, y1 = g + u * 0.96;
  return [
    part('extra-toy-drum', 0.952, mb => {
      toySnow(mb, x, z, g, u * 1.3, 1901);
      addCylinder(mb, { a: [x, y0, z], b: [x, y1, z], r1: R, r2: R, sides: 20, caps: true, color: red, color2: '#fff3dc' });
      addTorus(mb, { cx: x, cy: y1 - u * 0.04, cz: z, R: R * 1.02, r: u * 0.075, tubular: 8, radial: 24, color: gold, emissive: 0.2 });
      addTorus(mb, { cx: x, cy: y0 + u * 0.08, cz: z, R: R * 1.02, r: u * 0.075, tubular: 8, radial: 24, color: gold, emissive: 0.2 });
      addTorus(mb, { cx: x, cy: (y0 + y1) / 2, cz: z, R: R * 1.01, r: u * 0.035, tubular: 6, radial: 20, color: '#ffe6a8', emissive: 0.15 });
      addSphere(mb, { cx: x, cy: y1 + u * 0.02, cz: z, r: R * 0.5, sx: 1, sy: 0.14, sz: 1, rings: 8, sectors: 14, color: P.goldHi, shade: gold, emissive: 0.5 });
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2, yy = (y0 + y1) / 2 + (i % 2 ? u * 0.18 : -u * 0.18);
        addSphere(mb, { cx: x + Math.cos(a) * R * 1.03, cy: yy, cz: z + Math.sin(a) * R * 1.03, r: u * 0.06, rings: 6, sectors: 8, color: '#fff3dc', emissive: 0.12 });
      }
    }),
    part('extra-toy-drum-sticks', 0.955, mb => {
      for (const sd of [-1, 1]) {
        const a = T(sd * u * 0.86, u * 0.5), b = T(-sd * u * 0.36, u * 1.76);
        addCylinder(mb, { a, b, r1: u * 0.055, r2: u * 0.045, sides: 7, caps: true, color: '#e3b584', color2: '#f6d7a8' });
        addSphere(mb, { cx: b[0], cy: b[1], cz: b[2], r: u * 0.14, rings: 8, sectors: 10, color: '#fff3df', shade: '#e2c9a4' });
      }
      addOctahedron(mb, { cx: x, cy: g + u * 2.02, cz: z, r: u * 0.22, sx: 1, sy: 1.3, sz: 0.45, color: P.goldHi, emissive: 0.7 });
    }),
  ];
}

/* Little nutcracker soldier in a blue jacket with a tall black hat and scepter. */
function buildNutcracker(cfg, L) {
  const br = L.body[3], sp = toySpot(34, 2.52), u = br * 0.31, g = sp.y, x = sp.x, z = sp.z, ry = -0.3;
  const cs = Math.cos(ry), sn = Math.sin(ry);
  const T = (lx, ly, lz = 0) => [x + lx * cs + lz * sn, g + ly, z - lx * sn + lz * cs];
  const blue = '#2f5fb8', blueHi = '#4f86e0', gold = '#efb93c', black = '#1c1c26', white = '#fff6ea', skin = '#f6c9a4';
  return [
    part('extra-nutcracker', 0.957, mb => {
      toySnow(mb, x, z, g, u * 1.4, 2001);
      for (const sd of [-1, 1]) {
        const boot = T(sd * u * 0.32, u * 0.18, u * 0.08), leg0 = T(sd * u * 0.32, u * 0.34), leg1 = T(sd * u * 0.32, u * 0.94);
        addBox(mb, { cx: boot[0], cy: boot[1], cz: boot[2], w: u * 0.44, h: u * 0.34, d: u * 0.62, rotationY: ry, color: black });
        addCylinder(mb, { a: leg0, b: leg1, r1: u * 0.17, r2: u * 0.2, sides: 10, caps: true, color: white, color2: '#e6d8c8' });
      }
      addCylinder(mb, { a: T(0, u * 0.92), b: T(0, u * 1.96), r1: u * 0.46, r2: u * 0.56, sides: 14, caps: true, color: blue, color2: blueHi });
      addCylinder(mb, { a: T(0, u * 1.1), b: T(0, u * 1.26), r1: u * 0.49, r2: u * 0.51, sides: 14, caps: true, color: gold, color2: P.goldHi, emissive: 0.15 });
      const buckle = T(0, u * 1.18, u * 0.47);
      addBox(mb, { cx: buckle[0], cy: buckle[1], cz: buckle[2], w: u * 0.22, h: u * 0.22, d: u * 0.12, rotationY: ry, color: P.goldHi, emissive: 0.3 });
      for (const by of [1.44, 1.66, 1.86]) {
        const p = T(0, u * by, u * 0.5);
        addSphere(mb, { cx: p[0], cy: p[1], cz: p[2], r: u * 0.085, rings: 6, sectors: 8, color: P.goldHi, emissive: 0.3 });
      }
      for (const sd of [-1, 1]) {
        const sh = T(sd * u * 0.58, u * 1.88), el = T(sd * u * 0.92, u * 1.5), wr = T(sd * u * 0.86, u * 1.08, u * 0.22), ep = T(sd * u * 0.58, u * 1.98);
        addCylinder(mb, { a: sh, b: el, r1: u * 0.16, r2: u * 0.14, sides: 8, caps: true, color: blueHi, color2: blue });
        addCylinder(mb, { a: el, b: wr, r1: u * 0.14, r2: u * 0.13, sides: 8, caps: true, color: blue, color2: blueHi });
        addSphere(mb, { cx: wr[0], cy: wr[1], cz: wr[2], r: u * 0.15, rings: 8, sectors: 10, color: white, shade: '#e6d8c8' });
        addBox(mb, { cx: ep[0], cy: ep[1], cz: ep[2], w: u * 0.34, h: u * 0.1, d: u * 0.3, rotationY: ry, rotationZ: -sd * 0.15, color: gold, emissive: 0.18 });
      }
    }),
    part('extra-nutcracker-face', 0.96, mb => {
      const h0 = T(0, u * 2.44, u * 0.04);
      for (const [bx, by, rr] of [[-0.28, 2.16, 0.2], [0.28, 2.16, 0.2], [0, 2.04, 0.24], [-0.16, 2.26, 0.2], [0.16, 2.26, 0.2]]) {
        const p = T(bx * u, by * u, u * 0.24);
        addSphere(mb, { cx: p[0], cy: p[1], cz: p[2], r: rr * u, rings: 8, sectors: 10, color: white, shade: '#e2d4c2' });
      }
      addSphere(mb, { cx: h0[0], cy: h0[1], cz: h0[2], r: u * 0.44, sx: 1, sy: 0.98, sz: 0.95, rings: 12, sectors: 16, color: skin, shade: '#d99a72' });
      for (const sd of [-1, 1]) {
        const eye = T(sd * u * 0.17, u * 2.52, u * 0.4), gl = T(sd * u * 0.17 - u * 0.02, u * 2.55, u * 0.44), ch = T(sd * u * 0.32, u * 2.3, u * 0.34);
        addSphere(mb, { cx: eye[0], cy: eye[1], cz: eye[2], r: u * 0.06, rings: 6, sectors: 8, color: black });
        addSphere(mb, { cx: gl[0], cy: gl[1], cz: gl[2], r: u * 0.022, rings: 5, sectors: 6, color: '#ffffff', emissive: 1 });
        addSphere(mb, { cx: ch[0], cy: ch[1], cz: ch[2], r: u * 0.1, sx: 0.8, sy: 0.7, sz: 0.45, color: '#ef6b7c', shade: '#c9405a' });
      }
      const nose = T(0, u * 2.4, u * 0.46), badge = T(0, u * 3.26, u * 0.46);
      addSphere(mb, { cx: nose[0], cy: nose[1], cz: nose[2], r: u * 0.085, rings: 8, sectors: 10, color: '#f2a98a', shade: '#c9795a' });
      addCylinder(mb, { a: T(0, u * 2.82), b: T(0, u * 2.96), r1: u * 0.62, r2: u * 0.58, sides: 16, caps: true, color: black, color2: '#2e2e3c' });
      addCylinder(mb, { a: T(0, u * 2.96), b: T(0, u * 3.86), r1: u * 0.44, r2: u * 0.5, sides: 16, caps: true, color: '#23232f', color2: black });
      addCylinder(mb, { a: T(0, u * 3.0), b: T(0, u * 3.2), r1: u * 0.46, r2: u * 0.47, sides: 16, caps: true, color: gold, color2: P.goldHi, emissive: 0.2 });
      addOctahedron(mb, { cx: badge[0], cy: badge[1], cz: badge[2], r: u * 0.17, sx: 1, sy: 1.3, sz: 0.35, color: P.goldHi, emissive: 0.6 });
      const sc0 = T(-u * 0.9, u * 0.14, u * 0.3), sc1 = T(-u * 0.9, u * 2.24, u * 0.3), st = T(-u * 0.9, u * 2.36, u * 0.3);
      addCylinder(mb, { a: sc0, b: sc1, r1: u * 0.055, r2: u * 0.05, sides: 8, caps: true, color: gold, color2: P.goldHi, emissive: 0.2 });
      addOctahedron(mb, { cx: st[0], cy: st[1], cz: st[2], r: u * 0.2, sx: 1, sy: 1.35, sz: 0.4, color: '#ffe9a8', emissive: 0.85 });
    }),
  ];
}

/* Gingerbread house with icing roof, glowing windows, chimney and candy dots. */
function buildGingerHouse(cfg, L) {
  const br = L.body[3], sp = toySpot(128, 2.42), u = br * 0.36, g = sp.y, x = sp.x, z = sp.z, ry = -0.55;
  const cs = Math.cos(ry), sn = Math.sin(ry);
  const T = (lx, ly, lz = 0) => [x + lx * cs + lz * sn, g + ly, z - lx * sn + lz * cs];
  const wall = '#b06a34', icing = '#fff6ec', red = '#c9253d', gold = '#efb93c';
  return [
    part('extra-ginger-house', 0.961, mb => {
      toySnow(mb, x, z, g, u * 1.95, 2101);
      const w0 = T(0, u * 0.62), top = T(0, u * 1.24);
      addBox(mb, { cx: w0[0], cy: w0[1], cz: w0[2], w: u * 2.0, h: u * 1.24, d: u * 1.5, rotationY: ry, color: wall });
      addBox(mb, { cx: top[0], cy: top[1], cz: top[2], w: u * 2.06, h: u * 0.14, d: u * 1.56, rotationY: ry, color: icing });
      for (const [dx, dz] of [[-0.92, 0.6], [-0.34, 0.62], [0.3, 0.62], [0.9, 0.6]]) {
        const d = T(dx * u, u * 1.14, dz * u);
        addSphere(mb, { cx: d[0], cy: d[1], cz: d[2], r: u * 0.15, sx: 0.9, sy: 1.15, sz: 0.5, color: icing });
      }
      const door = T(0, u * 0.44, u * 0.77);
      addBox(mb, { cx: door[0], cy: door[1], cz: door[2], w: u * 0.52, h: u * 0.86, d: u * 0.08, rotationY: ry, color: red });
      const knob = T(u * 0.14, u * 0.42, u * 0.84);
      addSphere(mb, { cx: knob[0], cy: knob[1], cz: knob[2], r: u * 0.055, rings: 6, sectors: 8, color: gold, emissive: 0.3 });
      for (const sd of [-1, 1]) {
        const win = T(sd * u * 0.62, u * 0.74, u * 0.77), sideWin = T(sd * u * 1.02, u * 0.74, 0);
        addBox(mb, { cx: win[0], cy: win[1], cz: win[2], w: u * 0.42, h: u * 0.42, d: u * 0.08, rotationY: ry, color: '#ffe08a', emissive: 0.55 });
        addBox(mb, { cx: win[0], cy: win[1], cz: win[2], w: u * 0.44, h: u * 0.07, d: u * 0.11, rotationY: ry, color: icing });
        addBox(mb, { cx: win[0], cy: win[1], cz: win[2], w: u * 0.07, h: u * 0.44, d: u * 0.11, rotationY: ry, color: icing });
        addBox(mb, { cx: sideWin[0], cy: sideWin[1], cz: sideWin[2], w: u * 0.08, h: u * 0.4, d: u * 0.42, rotationY: ry, color: '#ffe08a', emissive: 0.5 });
      }
    }),
    part('extra-ginger-house-roof', 0.964, mb => {
      // Gable roof: ridge runs along local X, slopes face front (+z) and back (-z).
      for (const sd of [-1, 1]) {
        const p = T(0, u * 1.72, sd * u * 0.45);
        addBox(mb, { cx: p[0], cy: p[1], cz: p[2], w: u * 2.12, h: u * 0.16, d: u * 1.46, rotationX: sd * 0.86, rotationY: ry, color: sd > 0 ? '#fff6ec' : '#f1dfe4' });
      }
      const ridge = T(0, u * 2.26, 0), ch = T(u * 0.62, u * 1.86, -u * 0.34), chTop = T(u * 0.62, u * 2.2, -u * 0.34);
      addBox(mb, { cx: ridge[0], cy: ridge[1], cz: ridge[2], w: u * 2.16, h: u * 0.18, d: u * 0.24, rotationY: ry, color: icing });
      addBox(mb, { cx: ch[0], cy: ch[1], cz: ch[2], w: u * 0.3, h: u * 0.66, d: u * 0.3, rotationY: ry, color: '#8f5527' });
      addSphere(mb, { cx: chTop[0], cy: chTop[1], cz: chTop[2], r: u * 0.22, sx: 1.1, sy: 0.5, sz: 1.1, color: P.snow, shade: P.snowShade, noise: 0.05, seed: 2150 });
      for (const [dx, dy, dz, col] of [[-0.66, 1.42, 0.72, '#e02a44'], [0.0, 1.42, 0.72, '#2fb491'], [0.6, 1.42, 0.72, '#ffd166'], [-0.34, 1.95, 0.28, '#5fa8ff'], [0.34, 1.95, 0.28, '#ff8a5c']]) {
        const p = T(dx * u, dy * u, dz * u);
        addSphere(mb, { cx: p[0], cy: p[1], cz: p[2], r: u * 0.1, rings: 8, sectors: 10, color: col, shade: '#7a1a2c', emissive: 0.18 });
      }
      for (const sd of [-1, 1]) {
        const c0 = T(sd * u * 0.44, u * 0.04, u * 0.86), c1 = T(sd * u * 0.44, u * 0.66, u * 0.86), hook = T(sd * u * 0.44 + u * 0.1, u * 0.8, u * 0.86);
        addCylinder(mb, { a: c0, b: c1, r1: u * 0.06, r2: u * 0.06, sides: 8, caps: true, color: '#fff7ee', color2: '#ffd6dc' });
        addCylinder(mb, { a: c1, b: hook, r1: u * 0.06, r2: u * 0.055, sides: 8, caps: true, color: '#e02a44', color2: '#ff7d92' });
      }
    }),
  ];
}

/* Swirl peppermint candies (one big red, one small green) standing on the snow. */
function buildPeppermint(cfg, L) {
  const br = L.body[3], sp = toySpot(-14, 2.18), u = br * 0.3, g = sp.y, x = sp.x, z = sp.z, ry = 0.12;
  const cs = Math.cos(ry), sn = Math.sin(ry);
  const T = (lx, ly, lz = 0) => [x + lx * cs + lz * sn, g + ly, z - lx * sn + lz * cs];
  const candies = [[-u * 0.86, u * 0.44, u * 0.42, '#e2415c', '#ff8a9c', '#8f1a34'], [u * 0.12, u * 0.8, u * 0.72, '#1f9e74', '#5fd3a8', '#0e5441']];
  const out = [];
  out.push(part('extra-peppermint', 0.966, mb => {
    toySnow(mb, x, z, g, u * 1.7, 2251);
  }));
  candies.forEach(([cx0, cy0, R, col, colHi, colDark], ci) => {
    out.push(part('extra-peppermint-' + (ci === 0 ? 'small' : 'big'), ci === 0 ? 0.966 : 0.968, mb => {
      const a = T(cx0, cy0, -u * 0.11), b = T(cx0, cy0, u * 0.13);
      addCylinder(mb, { a, b, r1: R, r2: R, sides: 20, caps: true, color: '#fff7f2', color2: '#ffe6ea' });
      // raised swirl studs forming a spiral on the front face
      for (let i = 0; i < 6; i++) {
        const ang = i * 0.95 + ci * 0.6, rad = R * (0.16 + i * 0.135);
        for (const face of [1, -1]) {
          const p = T(cx0 + Math.cos(ang) * rad, cy0 + Math.sin(ang) * rad, face * u * 0.135);
          addSphere(mb, { cx: p[0], cy: p[1], cz: p[2], r: R * 0.125, sx: 1, sy: 1, sz: 0.36, rings: 6, sectors: 8, color: i % 2 ? col : colHi, shade: colDark, emissive: 0.08 });
        }
      }
      const p0 = T(cx0, cy0, u * 0.145), p1 = T(cx0, cy0, -u * 0.145);
      for (const p of [p0, p1]) addSphere(mb, { cx: p[0], cy: p[1], cz: p[2], r: R * 0.17, sx: 1, sy: 1, sz: 0.35, rings: 8, sectors: 10, color: colDark });
    }));
  });
  return out;
}

/* Toy train: red engine with green cab, puffing chimney, blue wagon and gold hubs. */
function buildTinyTrain(cfg, L) {
  const br = L.body[3], sp = toySpot(6, 2.42), u = br * 0.3, g = sp.y, x = sp.x, z = sp.z, ry = -0.3;
  const cs = Math.cos(ry), sn = Math.sin(ry);
  const T = (lx, ly, lz = 0) => [x + lx * cs + lz * sn, g + ly, z - lx * sn + lz * cs];
  const red = '#d3263f', redHi = '#f0526b', green = '#1f8f6a', greenDark = '#14674c', gold = '#efb93c', blue = '#2f5fb8', dark = '#1c1c26';
  const out = [];
  out.push(part('extra-tiny-train', 0.971, mb => {
    toySnow(mb, x, z, g, u * 2.15, 2201);
    const a = T(-u * 0.92, u * 0.56), b = T(u * 0.2, u * 0.56), face = T(-u * 0.93, u * 0.56), band0 = T(-u * 0.56, u * 0.56), band1 = T(-u * 0.44, u * 0.56);
    addCylinder(mb, { a, b, r1: u * 0.42, r2: u * 0.42, sides: 16, caps: true, color: red, color2: redHi });
    addCylinder(mb, { a: band0, b: band1, r1: u * 0.445, r2: u * 0.445, sides: 16, caps: true, color: gold, color2: P.goldHi, emissive: 0.12 });
    addSphere(mb, { cx: face[0], cy: face[1], cz: face[2], r: u * 0.3, sx: 0.45, sy: 1, sz: 1, color: gold, shade: P.goldDark, emissive: 0.25 });
    const cab = T(u * 0.46, u * 1.06), cabTop = T(u * 0.46, u * 1.56), cabWin = T(u * 0.46, u * 1.12, u * 0.45), cow = T(-u * 1.26, u * 0.28);
    addBox(mb, { cx: cab[0], cy: cab[1], cz: cab[2], w: u * 0.74, h: u * 0.92, d: u * 0.92, rotationY: ry, color: green });
    addBox(mb, { cx: cabTop[0], cy: cabTop[1], cz: cabTop[2], w: u * 0.9, h: u * 0.14, d: u * 1.04, rotationY: ry, color: greenDark });
    addBox(mb, { cx: cabWin[0], cy: cabWin[1], cz: cabWin[2], w: u * 0.36, h: u * 0.36, d: u * 0.08, rotationY: ry, color: '#ffe9a8', emissive: 0.45 });
    addCylinder(mb, { a: T(-u * 0.72, u * 0.9), b: T(-u * 0.72, u * 1.4), r1: u * 0.15, r2: u * 0.13, sides: 10, caps: true, color: dark, color2: '#3a3a4a' });
    addCylinder(mb, { a: T(-u * 0.72, u * 1.36), b: T(-u * 0.72, u * 1.5), r1: u * 0.18, r2: u * 0.2, sides: 10, caps: true, color: gold, color2: P.goldHi });
    addBox(mb, { cx: cow[0], cy: cow[1], cz: cow[2], w: u * 0.34, h: u * 0.28, d: u * 0.7, rotationY: ry, color: gold });
    const wag = T(u * 1.44, u * 0.66), wagRib = T(u * 1.44, u * 0.72), load = T(u * 1.44, u * 1.08);
    addBox(mb, { cx: wag[0], cy: wag[1], cz: wag[2], w: u * 0.92, h: u * 0.56, d: u * 0.84, rotationY: ry, color: blue });
    addBox(mb, { cx: wagRib[0], cy: wagRib[1], cz: wagRib[2], w: u * 0.16, h: u * 0.62, d: u * 0.88, rotationY: ry, color: gold });
    addBox(mb, { cx: load[0], cy: load[1], cz: load[2], w: u * 0.42, h: u * 0.34, d: u * 0.44, rotationY: ry + 0.3, color: '#f0526b' });
    for (const [dx, dy, rr, col] of [[-0.9, 1.72, 0.2, '#ffffff'], [-1.14, 2.02, 0.16, '#f4f8ff'], [-0.94, 2.3, 0.13, '#e6eef8']]) {
      const p = T(dx * u, dy * u);
      addSphere(mb, { cx: p[0], cy: p[1], cz: p[2], r: rr * u, rings: 8, sectors: 10, color: col, shade: '#c7d6ea', emissive: 0.15 });
    }
  }));
  out.push(part('extra-tiny-train-wheels', 0.974, mb => {
    for (const [wx, wz, wr] of [[-0.74, 0.38, 0.28], [0.08, 0.38, 0.28], [0.5, 0.38, 0.24], [1.24, 0.38, 0.22], [1.64, 0.38, 0.22], [-0.74, -0.38, 0.28], [0.08, -0.38, 0.28], [0.5, -0.38, 0.24], [1.24, -0.38, 0.22], [1.64, -0.38, 0.22]]) {
      const a = T(wx * u, u * 0.28, wz * u), b = T(wx * u, u * 0.28, wz * u * 1.18), hub = T(wx * u, u * 0.28, wz * u * 1.3);
      addCylinder(mb, { a, b, r1: wr * u, r2: wr * u, sides: 14, caps: true, color: dark, color2: '#34343f' });
      addSphere(mb, { cx: hub[0], cy: hub[1], cz: hub[2], r: wr * u * 0.42, sx: 1, sy: 1, sz: 0.4, rings: 8, sectors: 10, color: gold, emissive: 0.2 });
    }
  }));
  return out;
}

/* Star wand planted in a snow mound: spiral ribbon stick, bow, glowing smiling star. */
function buildStarWand(cfg, L) {
  const br = L.body[3], sp = toySpot(-54, 2.26), u = br * 0.3, g = sp.y, x = sp.x, z = sp.z, ry = 0.2;
  const cs = Math.cos(ry), sn = Math.sin(ry);
  const T = (lx, ly, lz = 0) => [x + lx * cs + lz * sn, g + ly, z - lx * sn + lz * cs];
  return [
    part('extra-star-wand', 0.976, mb => {
      toySnow(mb, x, z, g, u * 1.2, 2301);
      addCylinder(mb, { a: T(0, -u * 0.02), b: T(-u * 0.26, u * 2.1), r1: u * 0.095, r2: u * 0.075, sides: 10, caps: true, color: '#fff4e2', color2: '#ffe0e8' });
      for (let i = 0; i < 6; i++) {
        const p = T(-u * 0.04 - i * u * 0.04, u * (0.3 + i * 0.3));
        addTorus(mb, { cx: p[0], cy: p[1], cz: p[2], R: u * 0.1, r: u * 0.035, tubular: 5, radial: 10, color: '#f08aa6', emissive: 0.1 });
      }
      const bow = T(-u * 0.26, u * 2.1);
      for (const sd of [-1, 1]) {
        addSphere(mb, { cx: bow[0] + sd * u * 0.26, cy: bow[1] + u * 0.06, cz: bow[2] + u * 0.05, r: u * 0.2, sx: 1.25, sy: 0.75, sz: 0.5, color: sd < 0 ? '#ff7d9a' : '#ff9db4', shade: '#d94a72' });
      }
      addSphere(mb, { cx: bow[0], cy: bow[1] + u * 0.04, cz: bow[2] + u * 0.1, r: u * 0.1, rings: 8, sectors: 10, color: '#ffe08a', emissive: 0.3 });
      const tip = T(-u * 0.3, u * 2.38);
      addOctahedron(mb, { cx: tip[0], cy: tip[1], cz: tip[2], r: u * 0.56, sx: 1.25, sy: 1.25, sz: 0.38, color: '#ffe58a', emissive: 0.9 });
      addOctahedron(mb, { cx: tip[0], cy: tip[1], cz: tip[2], r: u * 0.56, sx: 1.25, sy: 1.25, sz: 0.38, rotationZ: Math.PI / 4, color: '#fff2b0', emissive: 0.85 });
      addSphere(mb, { cx: tip[0], cy: tip[1], cz: tip[2] + u * 0.14, r: u * 0.3, sx: 1, sy: 1, sz: 0.42, rings: 10, sectors: 14, color: '#fff7d6', shade: '#ffd45a', emissive: 0.72 });
      for (const sd of [-1, 1]) {
        addSphere(mb, { cx: tip[0] + sd * u * 0.1, cy: tip[1] + u * 0.02, cz: tip[2] + u * 0.26, r: u * 0.045, sx: 1, sy: 1.2, sz: 0.5, rings: 6, sectors: 8, color: '#3a2412' });
        addSphere(mb, { cx: tip[0] + sd * u * 0.17, cy: tip[1] - u * 0.09, cz: tip[2] + u * 0.25, r: u * 0.05, sx: 1.1, sy: 0.7, sz: 0.36, rings: 5, sectors: 6, color: '#ff9fb0' });
      }
      for (const [dx, dy, rr, col] of [[0.7, 0.5, 0.075, '#fff4c8'], [-0.78, 0.32, 0.06, '#fff4c8'], [0.44, -0.66, 0.05, '#ffe6fb']]) {
        const p = T(-u * 0.3 + dx * u, u * 2.38 + dy * u, u * 0.05);
        addOctahedron(mb, { cx: p[0], cy: p[1], cz: p[2], r: u * rr, sy: 1.6, sz: 0.45, rotationZ: 0.5, color: col, emissive: 1 });
      }
    }),
  ];
}

// ---------------------------------------------------------------- assembly
const HAT_BUILDERS = {
  top: buildTopHat, beanie: buildBeanie, bucket: buildBucket, crown: buildCrown, earmuffs: buildEarmuffs, santa: buildSanta,
  reindeer: buildReindeer, nightcap: buildNightcap, halo: buildHalo, trapper: buildTrapper,
};
const EXTRA_BUILDERS = {
  holly: buildHolly, bird: buildBird, lantern: buildLantern, broom: buildBroom, cocoa: buildCocoa,
  'gift-sack': buildGiftSack, 'candy-cane': buildCandyCane, 'star-friend': buildStarFriend, wings: buildWings,
  penguin: buildPenguin, sled: buildSled, crystal: buildCrystal,
  camera: buildCamera, book: buildBook, mistletoe: buildMistletoe, 'snow-globe': buildSnowGlobe,
  ribbon: buildRibbon, candle: buildCandle, bell: buildBell, umbrella: buildUmbrella,
  skates: buildSkates, 'aurora-fox': buildAuroraFox, letter: buildLetter, 'gift-tower': buildGiftTower,
  gingerbread: buildGingerbread, 'mini-deer': buildMiniDeer, 'snow-buddy': buildSnowBuddy, 'music-box': buildMusicBox,
  'paper-lantern': buildPaperLantern, owl: buildOwl, 'shooting-star': buildShootingStar, mittens: buildMittens,
  stocking: buildStocking, cupcake: buildCupcake, 'toy-drum': buildToyDrum, nutcracker: buildNutcracker,
  'ginger-house': buildGingerHouse, peppermint: buildPeppermint, 'tiny-train': buildTinyTrain, 'star-wand': buildStarWand,
};
const EXTRA_ORDER = [
  'holly', 'bird', 'lantern', 'broom', 'cocoa', 'gift-sack', 'candy-cane', 'star-friend', 'wings', 'penguin', 'sled', 'crystal',
  'camera', 'book', 'mistletoe', 'snow-globe', 'ribbon', 'candle', 'bell', 'umbrella', 'skates', 'aurora-fox', 'letter', 'gift-tower',
  'gingerbread', 'mini-deer', 'snow-buddy', 'music-box', 'paper-lantern', 'owl', 'shooting-star', 'mittens', 'stocking', 'cupcake',
  'toy-drum', 'nutcracker', 'ginger-house', 'peppermint', 'tiny-train', 'star-wand',
];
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
