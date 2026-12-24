// Snowman geometry helpers — vanilla ES module, no dependencies.
// Vertex format: position(3), normal(3), color(4: r,g,b,emissive). Indices: Uint16.

const TAU = Math.PI * 2;

export const BODY_LAYOUT = {
  classic: { body: [0, 0.95, 0, 0.95], mid: [0, 2.02, 0, 0.72], head: [0, 2.86, 0, 0.51], baseY: 0 },
  plump:   { body: [0, 1.05, 0, 1.12], mid: [0, 2.22, 0, 0.84], head: [0, 3.16, 0, 0.63], baseY: 0 },
  tall:    { body: [0, 0.86, 0, 0.86], mid: [0, 1.92, 0, 0.62], head: [0, 2.78, 0, 0.46], baseY: 0 },
  petite:  { body: [0, 0.74, 0, 0.74], mid: [0, 1.58, 0, 0.52], head: [0, 2.27, 0, 0.39], baseY: 0 },
  /* Wide, heavy bottom with a smaller mid and head; slightly squat overall. */
  pear:    { body: [0, 0.98, 0, 1.08], mid: [0, 2.16, 0, 0.66], head: [0, 2.86, 0, 0.46], baseY: 0 },
  /* Narrow balls stacked with slim overlaps so the silhouette reads tall and slender. */
  slim:    { body: [0, 0.82, 0, 0.80], mid: [0, 2.00, 0, 0.56], head: [0, 2.84, 0, 0.41], baseY: 0 },
  /* Compact stack with rounder, larger mid and head relative to the base. */
  chubby:  { body: [0, 0.92, 0, 0.92], mid: [0, 1.94, 0, 0.80], head: [0, 2.84, 0, 0.63], baseY: 0 },
  /* Large overall: the tallest and broadest stack. */
  giant:   { body: [0, 1.18, 0, 1.22], mid: [0, 2.52, 0, 0.92], head: [0, 3.58, 0, 0.68], baseY: 0 }
};

export function color(hex) {
  if (typeof hex === 'number' && Number.isFinite(hex)) {
    const n = hex & 0xffffff;
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  }
  let s = String(hex == null ? '' : hex).trim().replace(/^#/, '').toLowerCase();
  if (/^[0-9a-f]{3}$/.test(s)) s = s[0] + s[0] + s[1] + s[1] + s[2] + s[2];
  else if (/^[0-9a-f]{8}$/.test(s)) s = s.slice(0, 6);
  if (/^[0-9a-f]{6}$/.test(s)) {
    const n = parseInt(s, 16);
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  }
  return [1, 1, 1];
}

const num = (v, d) => (Number.isFinite(v) ? v : d);
const pos = (v, d) => { const x = num(v, d); return x > 0 ? x : d; };
const clamp = (v, lo = 0, hi = 1) => (v < lo ? lo : v > hi ? hi : v);
const vec3 = (v, d) => (v && Number.isFinite(v[0]) && Number.isFinite(v[1]) && Number.isFinite(v[2]) ? [v[0], v[1], v[2]] : d);

function parseColor(c, fallback) {
  fallback = fallback || [1, 1, 1];
  if (c && typeof c === 'object' && Number.isFinite(c.length) && c.length >= 3) {
    return [clamp(num(c[0], fallback[0])), clamp(num(c[1], fallback[1])), clamp(num(c[2], fallback[2]))];
  }
  if (typeof c === 'string' || typeof c === 'number') return color(c);
  return [fallback[0], fallback[1], fallback[2]];
}

// Deterministic, seam-safe radial lump field in [-1, 1].
function lump(x, y, z, seed) {
  const s = seed * 1.37;
  return (Math.sin(x * 2.7 + s) * Math.cos(y * 2.9 - s * 0.7)
    + 0.6 * Math.sin(y * 4.3 + s * 1.9 + z * 3.7)
    + 0.5 * Math.cos(z * 5.1 + x * 4.2 - s * 1.1)
    + 0.35 * Math.sin((x + y + z) * 7.3 + s * 2.3)) / 2.45;
}

function rot(x, y, z, rx, ry, rz) {
  if (rx) { const c = Math.cos(rx), s = Math.sin(rx), y1 = y * c - z * s; z = y * s + z * c; y = y1; }
  if (ry) { const c = Math.cos(ry), s = Math.sin(ry), x1 = x * c + z * s; z = z * c - x * s; x = x1; }
  if (rz) { const c = Math.cos(rz), s = Math.sin(rz), x1 = x * c - y * s; y = x * s + y * c; x = x1; }
  return [x, y, z];
}

export class MeshBuilder {
  constructor() {
    this.positions = [];
    this.normals = [];
    this.colors = [];
    this.indices = [];
  }

  add(p, n, c) {
    if (!p || !Number.isFinite(p[0]) || !Number.isFinite(p[1]) || !Number.isFinite(p[2])) return -1;
    const count = this.positions.length / 3;
    if (count >= 65536) return -1;
    let nx = n ? n[0] : 0, ny = n ? n[1] : 1, nz = n ? n[2] : 0;
    let len = Math.hypot(nx, ny, nz);
    if (!(len > 1e-12) || !Number.isFinite(len)) { nx = 0; ny = 1; nz = 0; len = 1; }
    const r = c && Number.isFinite(c[0]) ? c[0] : 1;
    const g = c && Number.isFinite(c[1]) ? c[1] : 1;
    const b = c && Number.isFinite(c[2]) ? c[2] : 1;
    const e = c && Number.isFinite(c[3]) ? c[3] : 0;
    this.positions.push(p[0], p[1], p[2]);
    this.normals.push(nx / len, ny / len, nz / len);
    this.colors.push(clamp(r), clamp(g), clamp(b), clamp(e));
    return count;
  }

  tri(i1, i2, i3) {
    const n = this.positions.length / 3;
    if (!Number.isInteger(i1) || !Number.isInteger(i2) || !Number.isInteger(i3)) return;
    if (i1 < 0 || i2 < 0 || i3 < 0 || i1 >= n || i2 >= n || i3 >= n) return;
    this.indices.push(i1, i2, i3);
  }

  quad(i1, i2, i3, i4) {
    this.tri(i1, i2, i3);
    this.tri(i1, i3, i4);
  }

  build() {
    return {
      positions: new Float32Array(this.positions),
      normals: new Float32Array(this.normals),
      colors: new Float32Array(this.colors),
      indices: new Uint16Array(this.indices)
    };
  }
}

export function makePart(name, order, mb) {
  const g = mb.build();
  return { name, order, positions: g.positions, normals: g.normals, colors: g.colors, indices: g.indices };
}

export function addSphere(mb, opts = {}) {
  const o = opts || {};
  const cx = num(o.cx, 0), cy = num(o.cy, 0), cz = num(o.cz, 0);
  const r = num(o.r, 1);
  const sx = pos(o.sx, 1), sy = pos(o.sy, 1), sz = pos(o.sz, 1);
  const rings = Math.max(2, Math.floor(num(o.rings, 18)));
  const sectors = Math.max(3, Math.floor(num(o.sectors, 28)));
  const noise = num(o.noise, 0), seed = num(o.seed, 1), em = clamp(num(o.emissive, 0));
  if (!(r > 0)) return;
  const rx = r * sx, ry = r * sy, rz = r * sz;
  const base = parseColor(o.color, [1, 1, 1]);
  const hasShade = o.shade !== undefined && o.shade !== null;
  const sh = hasShade ? parseColor(o.shade, base) : base;
  const mottle = noise ? Math.min(0.1, Math.abs(noise) * 1.5) : 0;
  const stride = sectors + 1;
  const v0 = mb.positions.length / 3;

  for (let i = 0; i <= rings; i++) {
    const phi = Math.PI * i / rings, sp = Math.sin(phi), dy = Math.cos(phi);
    for (let j = 0; j <= sectors; j++) {
      const th = TAU * j / sectors, dx = sp * Math.cos(th), dz = sp * Math.sin(th);
      const k = noise ? 1 + noise * lump(dx, dy, dz, seed) : 1;
      const w = hasShade ? Math.pow(clamp((1 - dy) * 0.5), 1.4) * 0.75 : 0;
      const m = mottle ? 1 + lump(dx, dy, dz, seed + 5.1) * mottle : 1;
      mb.add(
        [cx + rx * k * dx, cy + ry * k * dy, cz + rz * k * dz],
        [dx / rx, dy / ry, dz / rz],
        [clamp((base[0] + (sh[0] - base[0]) * w) * m),
         clamp((base[1] + (sh[1] - base[1]) * w) * m),
         clamp((base[2] + (sh[2] - base[2]) * w) * m), em]
      );
    }
  }
  for (let i = 0; i < rings; i++) {
    for (let j = 0; j < sectors; j++) {
      const a = v0 + i * stride + j, b = a + stride;
      if (i > 0) mb.tri(a, a + 1, b + 1);
      if (i < rings - 1) mb.tri(a, b + 1, b);
    }
  }
}

export function addCylinder(mb, opts = {}) {
  const o = opts || {};
  const a = vec3(o.a, [0, 0, 0]), b = vec3(o.b, [0, 1, 0]);
  let r1 = Math.max(0, num(o.r1, num(o.r, 0.5)));
  let r2 = Math.max(0, o.r2 === undefined ? r1 : num(o.r2, r1));
  const sides = Math.max(3, Math.floor(num(o.sides, 12)));
  const caps = o.caps !== false, em = clamp(num(o.emissive, 0));
  const c1 = parseColor(o.color, [1, 1, 1]);
  const c2 = o.color2 === undefined || o.color2 === null ? c1 : parseColor(o.color2, c1);
  const col1 = [c1[0], c1[1], c1[2], em], col2 = [c2[0], c2[1], c2[2], em];
  if (r1 <= 0 && r2 <= 0) return;

  let dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
  const L = Math.hypot(dx, dy, dz);
  if (!(L > 1e-9) || !Number.isFinite(L)) return;
  dx /= L; dy /= L; dz /= L;

  let ux, uy, uz;
  if (Math.abs(dy) < 0.9) { ux = dz; uy = 0; uz = -dx; }
  else { ux = 0; uy = -dz; uz = dy; }
  const ul = Math.hypot(ux, uy, uz);
  ux /= ul; uy /= ul; uz /= ul;
  const vx = dy * uz - dz * uy, vy = dz * ux - dx * uz, vz = dx * uy - dy * ux;

  const rad = [];
  for (let j = 0; j < sides; j++) {
    const t = TAU * j / sides, ct = Math.cos(t), st = Math.sin(t);
    rad.push([ct * ux + st * vx, ct * uy + st * vy, ct * uz + st * vz]);
  }

  // Side wall (smooth normals, slanted for frustums/cones).
  const v0 = mb.positions.length / 3, slope = r1 - r2;
  for (let j = 0; j < sides; j++) {
    const q = rad[j];
    const nx = L * q[0] + slope * dx, ny = L * q[1] + slope * dy, nz = L * q[2] + slope * dz;
    mb.add([a[0] + r1 * q[0], a[1] + r1 * q[1], a[2] + r1 * q[2]], [nx, ny, nz], col1);
    mb.add([b[0] + r2 * q[0], b[1] + r2 * q[1], b[2] + r2 * q[2]], [nx, ny, nz], col2);
  }
  for (let j = 0; j < sides; j++) {
    const j2 = (j + 1) % sides;
    const a0 = v0 + 2 * j, a1 = v0 + 2 * j2, b0 = a0 + 1, b1 = a1 + 1;
    if (r1 > 1e-6) mb.tri(a0, a1, b1);
    if (r2 > 1e-6) mb.tri(a0, b1, b0);
  }

  if (caps) {
    if (r1 > 1e-6) {
      const ci = mb.add(a, [-dx, -dy, -dz], col1);
      const base = mb.positions.length / 3;
      for (let j = 0; j < sides; j++) {
        const q = rad[j];
        mb.add([a[0] + r1 * q[0], a[1] + r1 * q[1], a[2] + r1 * q[2]], [-dx, -dy, -dz], col1);
      }
      for (let j = 0; j < sides; j++) mb.tri(ci, base + (j + 1) % sides, base + j);
    }
    if (r2 > 1e-6) {
      const ci = mb.add(b, [dx, dy, dz], col2);
      const base = mb.positions.length / 3;
      for (let j = 0; j < sides; j++) {
        const q = rad[j];
        mb.add([b[0] + r2 * q[0], b[1] + r2 * q[1], b[2] + r2 * q[2]], [dx, dy, dz], col2);
      }
      for (let j = 0; j < sides; j++) mb.tri(ci, base + j, base + (j + 1) % sides);
    }
  }
}

export function addCone(mb, opts = {}) {
  const o = Object.assign({}, opts || {});
  if (o.r1 === undefined && o.r !== undefined) o.r1 = o.r;
  o.r2 = 0;
  return addCylinder(mb, o);
}

export function addTorus(mb, opts = {}) {
  const o = opts || {};
  const cx = num(o.cx, 0), cy = num(o.cy, 0), cz = num(o.cz, 0);
  const R = num(o.R, 1), r = num(o.r, 0.25);
  const radial = Math.max(3, Math.floor(num(o.radial, 28)));
  const tubular = Math.max(3, Math.floor(num(o.tubular, 10)));
  const arc = Math.min(TAU, Math.max(0, num(o.arc, TAU)));
  const start = num(o.start, 0), sy = pos(o.scaleY, 1);
  const zAxis = o.axis === 'z' || o.axis === 'Z';
  const em = clamp(num(o.emissive, 0));
  const base = parseColor(o.color, [1, 1, 1]);
  if (!(r > 0) || !(arc > 0)) return;
  const col = [base[0], base[1], base[2], em];
  const stride = tubular + 1, v0 = mb.positions.length / 3;

  for (let i = 0; i <= radial; i++) {
    const th = start + arc * i / radial, ct = Math.cos(th), st = Math.sin(th);
    for (let j = 0; j <= tubular; j++) {
      const ph = TAU * j / tubular, cp = Math.cos(ph), sp = Math.sin(ph);
      const rr = R + r * cp;
      let px = rr * ct, py = r * sp * sy, pz = rr * st;
      let nx = cp * ct, ny = sp / sy, nz = cp * st;
      if (zAxis) { const py2 = -pz; pz = py; py = py2; const ny2 = -nz; nz = ny; ny = ny2; }
      mb.add([cx + px, cy + py, cz + pz], [nx, ny, nz], col);
    }
  }
  for (let i = 0; i < radial; i++) {
    for (let j = 0; j < tubular; j++) {
      const a = v0 + i * stride + j, b = a + stride;
      mb.quad(a, a + 1, b + 1, b);
    }
  }
}

export function addBox(mb, opts = {}) {
  const o = opts || {};
  const cx = num(o.cx, 0), cy = num(o.cy, 0), cz = num(o.cz, 0);
  const w = Math.abs(num(o.w, 1)), h = Math.abs(num(o.h, 1)), d = Math.abs(num(o.d, 1));
  const rx = num(o.rotationX, 0), ry = num(o.rotationY, 0), rz = num(o.rotationZ, 0);
  const em = clamp(num(o.emissive, 0));
  const b = parseColor(o.color, [1, 1, 1]), col = [b[0], b[1], b[2], em];
  // [normal, 4 corners CCW from outside, in half-extent sign units]
  const faces = [
    [[1, 0, 0], [[1, -1, 1], [1, -1, -1], [1, 1, -1], [1, 1, 1]]],
    [[-1, 0, 0], [[-1, -1, -1], [-1, -1, 1], [-1, 1, 1], [-1, 1, -1]]],
    [[0, 1, 0], [[-1, 1, 1], [1, 1, 1], [1, 1, -1], [-1, 1, -1]]],
    [[0, -1, 0], [[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1]]],
    [[0, 0, 1], [[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]]],
    [[0, 0, -1], [[1, -1, -1], [-1, -1, -1], [-1, 1, -1], [1, 1, -1]]]
  ];
  for (let f = 0; f < faces.length; f++) {
    const fn = faces[f][0], cs = faces[f][1];
    const rn = rot(fn[0], fn[1], fn[2], rx, ry, rz);
    const idx = [];
    for (let k = 0; k < 4; k++) {
      const s = cs[k], p = rot(s[0] * w * 0.5, s[1] * h * 0.5, s[2] * d * 0.5, rx, ry, rz);
      idx.push(mb.add([cx + p[0], cy + p[1], cz + p[2]], rn, col));
    }
    mb.quad(idx[0], idx[1], idx[2], idx[3]);
  }
}

export function addOctahedron(mb, opts = {}) {
  const o = opts || {};
  const cx = num(o.cx, 0), cy = num(o.cy, 0), cz = num(o.cz, 0);
  const r = num(o.r, 1);
  const ax = pos(o.sx, 1) * r, ay = pos(o.sy, 1) * r, az = pos(o.sz, 1) * r;
  const rx = num(o.rotationX, 0), ry = num(o.rotationY, 0), rz = num(o.rotationZ, 0);
  const em = clamp(num(o.emissive, 0));
  const b = parseColor(o.color, [1, 1, 1]), col = [b[0], b[1], b[2], em];
  if (!(ax > 0 && ay > 0 && az > 0)) return;

  for (const sx of [1, -1]) for (const sy of [1, -1]) for (const sz of [1, -1]) {
    const A = [sx * ax, 0, 0];
    let B = [0, sy * ay, 0], C = [0, 0, sz * az];
    const ux = B[0] - A[0], uy = B[1] - A[1], uz = B[2] - A[2];
    const vx = C[0] - A[0], vy = C[1] - A[1], vz = C[2] - A[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const mx = A[0] + B[0] + C[0], my = A[1] + B[1] + C[1], mz = A[2] + B[2] + C[2];
    if (nx * mx + ny * my + nz * mz < 0) {
      const tb = B; B = C; C = tb; nx = -nx; ny = -ny; nz = -nz;
    }
    const rn = rot(nx, ny, nz, rx, ry, rz);
    const put = (P) => {
      const q = rot(P[0], P[1], P[2], rx, ry, rz);
      return mb.add([cx + q[0], cy + q[1], cz + q[2]], rn, col);
    };
    mb.tri(put(A), put(B), put(C));
  }
}
