//! Botanical mesh shared by the WebGL and Canvas2D renderers.
use crate::crown::{noise as rand, skeleton};
use std::{
    f64::consts::{PI, TAU},
    ops::{Add, Mul, Sub},
};

#[derive(Clone, Copy, Default)]
struct V(f64, f64, f64);
impl Add for V {
    type Output = Self;
    fn add(self, b: Self) -> Self {
        Self(self.0 + b.0, self.1 + b.1, self.2 + b.2)
    }
}
impl Sub for V {
    type Output = Self;
    fn sub(self, b: Self) -> Self {
        self + b * (-1.)
    }
}
impl Mul<f64> for V {
    type Output = Self;
    fn mul(self, k: f64) -> Self {
        Self(self.0 * k, self.1 * k, self.2 * k)
    }
}
impl V {
    fn cross(self, b: Self) -> Self {
        Self(
            self.1 * b.2 - self.2 * b.1,
            self.2 * b.0 - self.0 * b.2,
            self.0 * b.1 - self.1 * b.0,
        )
    }
    fn unit(self) -> Self {
        self * (self.0 * self.0 + self.1 * self.1 + self.2 * self.2)
            .sqrt()
            .max(1e-15)
            .recip()
    }
    fn mix(self, b: Self, t: f64) -> Self {
        self + (b - self) * t
    }
    fn frame(self) -> (Self, Self) {
        let side = self
            .cross(if self.1.abs() > 0.95 {
                V(1., 0., 0.)
            } else {
                UP
            })
            .unit();
        (side, side.cross(self).unit())
    }
    fn xyz(self) -> [f32; 3] {
        [self.0 as f32, self.1 as f32, self.2 as f32]
    }
    fn rgb(self) -> [u8; 3] {
        [self.0, self.1, self.2].map(|x| (x * 255.).round() as u8)
    }
}
const UP: V = V(0., 1., 0.);
fn smooth(x: f64) -> f64 {
    let x = x.clamp(0., 1.);
    x * x * (3. - 2. * x)
}
fn rank(seed: f64) -> u8 {
    1 + (254. * rand(seed)) as u8
}

#[derive(Default)]
pub struct Mesh {
    pub vertices: Vec<u8>,
    pub faces: Vec<f32>,
    pub needles: Vec<f32>,
    pub wood: Vec<f32>,
    pub hangers: [[f32; 6]; 6],
    pub branches: usize,
}
#[derive(Clone, Copy)]
struct Surface {
    normal: V,
    shade: f64,
    rank: u8,
    stage: u8,
}
impl Mesh {
    // 20-byte WebGL layout. Only solid foliage surfaces go into the fallback face list.
    fn tri(&mut self, points: [V; 3], colors: [V; 3], s: Surface) {
        let V(x, y, z) = s.normal;
        let normal = [x, y, z].map(|v| (v * 127.).round() as i8 as u8);
        let shade = s.stage * 32 + (s.shade.clamp(0., 1.) * 31.).round() as u8;
        for (p, c) in points.into_iter().zip(colors) {
            for value in p.xyz() {
                self.vertices.extend(value.to_le_bytes());
            }
            self.vertices.extend(normal);
            self.vertices.extend(c.rgb());
            self.vertices.extend([s.rank, shade]);
        }
        if s.stage == 1 && s.rank == 0 {
            for p in points {
                self.faces.extend(p.xyz());
            }
            self.faces
                .extend(((colors[0] + colors[1] + colors[2]) * (1. / 3.)).xyz());
            self.faces.extend(s.normal.xyz());
            self.faces.extend([0., s.shade as f32, 1.]);
        }
    }
    fn blade(&mut self, a: V, b: V, color: V, width: f64, s: Surface) {
        for v in [a, b, color] {
            self.needles.extend(v.xyz());
        }
        self.needles
            .extend([width as f32, s.shade as f32, s.rank as f32]);
    }
    fn tube(&mut self, a: V, b: V, ra: f64, rb: f64, color: V, sides: usize) {
        for v in [a, b, color] {
            self.wood.extend(v.xyz());
        }
        self.wood.extend([((ra + rb) * 0.5) as f32, 0.]);
        let (side, up) = (b - a).unit().frame();
        let radial = |i: usize| {
            let angle = i as f64 / sides as f64 * TAU;
            side * angle.cos() + up * angle.sin()
        };
        for i in 0..sides {
            let (u, v) = (radial(i), radial(i + 1));
            let tint = [color * (0.92 + 0.12 * rand(i as f64 + a.1 * 100.)); 3];
            let s = Surface {
                normal: (u + v).unit(),
                shade: 1.,
                rank: 0,
                stage: 0,
            };
            self.tri([a + u * ra, a + v * ra, b + u * rb], tint, s);
            self.tri([a + v * ra, b + v * rb, b + u * rb], tint, s);
        }
    }
}

#[derive(PartialEq, Clone, Copy)]
enum Shoot {
    Main,
    Twig,
    Bud,
}
#[derive(PartialEq, Clone, Copy)]
enum Kind {
    Flat,
    Radial,
    Bundle,
}
struct Tree<'a> {
    mesh: Mesh,
    widths: &'a [f64],
    colors: [V; 3],
    detail: f64,
    length: f64,
    width: f64,
    curl: f64,
    blunt: f64,
    rows: usize,
    kind: Kind,
    pitch: f64,
    rise: f64,
    droop: f64,
    frost: bool,
}
impl Tree<'_> {
    fn radius(&self, t: f64) -> f64 {
        let u = t.clamp(0., 1.) * (self.widths.len() - 1) as f64;
        let i = u as usize;
        self.widths[i]
            + (self.widths[(i + 1).min(self.widths.len() - 1)] - self.widths[i]) * u.fract()
    }
    fn spray(&mut self, path: impl Fn(f64) -> V, length: f64, seed: f64, shoot: Shoot) {
        let [dark, mid, light] = self.colors;
        let steps = (match shoot {
            Shoot::Main => 6. + length * 9.,
            Shoot::Bud => 6.,
            Shoot::Twig => 8. + length * 15.,
        } * self.detail)
            .round()
            .max(3.);
        let tip = path(1.);
        let depth = tip.0.hypot(tip.2) / self.radius((1.43 - tip.1) / 2.38);
        let exposure = 0.52 + 0.37 * smooth((depth - 0.3) / 0.63) + rand(seed + 51.) * 0.19;
        for j in 0..steps as usize {
            let j = j as f64;
            let start = if shoot == Shoot::Main { 0.48 } else { 0.06 };
            let f = start + (j + 0.22 + rand(seed + j) * 0.52) / steps * (1. - start);
            let root = path(f);
            let dir = (path((f + 0.025).min(1.)) - path((f - 0.025).max(0.))).unit();
            let (side, up) = dir.frame();
            for k in 0..self.rows {
                let id = seed + j * 37. + k as f64 * 311.;
                let (direction, normal) = if self.kind == Kind::Flat {
                    let sign = if k == 0 { -1. } else { 1. };
                    (
                        dir * (0.2 + rand(id) * 0.32 + f * f * 0.86)
                            + side * sign
                            + up * (self.pitch + (rand(id + 31.) - 0.5) * 0.56),
                        up + side * (sign * (0.3 + rand(id + 50.) * 0.55)),
                    )
                } else {
                    let bundle = self.kind == Kind::Bundle;
                    let angle = k as f64 / self.rows as f64 * TAU
                        + if bundle {
                            rand(seed + j) * TAU
                        } else {
                            j * 2.399963
                        };
                    let out = side * angle.cos() + up * angle.sin();
                    (
                        if bundle {
                            dir + out * 0.72
                        } else {
                            dir * 0.28 + out * 0.95
                        },
                        up * 0.25 + out,
                    )
                };
                let len = self.length
                    * (0.74 + rand(id + 23.) * 0.51)
                    * if shoot == Shoot::Bud { 0.76 } else { 1. }
                    * ((1.52 - root.1) / 0.25).clamp(0.35, 1.);
                let width = self.width * (0.98 + rand(id + 11.) * 0.4);
                let normal = normal.unit();
                let direction = direction.unit();
                let edge = normal.cross(direction).unit() * width;
                let tip = root + direction * len + normal * self.curl;
                let center = root.mix(tip, 0.44 + self.blunt * 0.5)
                    + normal * (width * 0.6 + self.curl.abs() * 0.24);
                let color = dark.mix(mid, 0.14 + rand(id + 733.) * 0.4 + f * 0.38);
                let rim = color.mix(light, 0.2 + f * 0.18 + rand(id + 19.) * 0.22);
                let ridge = color.mix(light, 0.1 + f * 0.14);
                let s = Surface {
                    normal,
                    shade: (exposure * (0.82 + f * 0.24)).clamp(0., 1.),
                    rank: rank(seed + j * 37. + 877.),
                    stage: 1,
                };
                self.mesh.tri(
                    [root, center - edge, center + edge],
                    [dark.mix(color, 0.27), color, ridge],
                    s,
                );
                self.mesh
                    .tri([center - edge, tip, center + edge], [color, rim, ridge], s);
                self.mesh.blade(root, tip, color.mix(rim, 0.4), width, s);
            }
        }
    }
    fn fan(&mut self, root: V, dir: V, t: f64, span: f64, seed: f64, shoot: Shoot) {
        let outer = shoot == Shoot::Main;
        let side = UP.cross(dir);
        let skirt = smooth((t - 0.77) / 0.18);
        let fall =
            0.45 + 0.33 * t + self.droop * 1.7 - self.rise + 0.29 * rand(seed + 38.) - 0.83 * skirt;
        let axis = (dir + side * ((rand(seed + 64.) - 0.5) * 0.48) - UP * fall).unit();
        let normal = axis.cross(side).unit();
        let across = normal.cross(axis);
        let shade = if outer { 0.83 } else { 0.54 } + 0.17 * rand(seed + 18.);
        let [dark, mid, light] = self.colors;
        let stem = dark.mix(mid, 0.38);
        let fresh = mid.mix(light, 0.35);
        let tip_len = (self.length * 1.15).clamp(0.065, 0.115) * (span / 0.22).clamp(0.55, 1.15);
        for k in 0..if outer { 7 } else { 5 } {
            let pair = (k as f64 / 2.).ceil();
            let sign = if k % 2 == 1 { 1. } else { -1. };
            let id = seed + 197. * k as f64;
            let (start, spread, reach) = if k == 0 {
                (0., 0., span)
            } else {
                (
                    0.09 + 0.18 * (pair - 1.) + 0.07 * rand(id + 21.),
                    sign * (1.11 - 0.19 * pair + 0.11 * rand(id + 4.)),
                    span * (0.52 - 0.073 * pair + 0.12 * rand(id + 16.)),
                )
            };
            let along = axis * spread.cos() + across * spread.sin();
            let lateral = normal.cross(along);
            let origin = root + axis * (start * span);
            let arch = 0.18 + 0.18 * rand(id + 9.);
            let path = |f: f64| {
                origin
                    + along * (f * reach)
                    + normal * (reach * f * (arch * (1. - f) + 0.15 * skirt * f))
            };
            let middle = path(0.5);
            let surface = Surface {
                normal,
                shade,
                rank: 0,
                stage: 1,
            };
            for sign in [-1., 1.] {
                let flank = middle + lateral * (0.013 * sign);
                self.mesh
                    .tri([origin, flank, middle], [dark, stem, stem], surface);
                self.mesh
                    .tri([middle, flank, path(1.)], [stem, stem, fresh], surface);
            }
            let steps = (if k == 0 { 15. } else { 8. } * self.detail)
                .round()
                .max(4.);
            for j in 0..steps as usize {
                let f = (j as f64 + 0.45) / steps;
                let base = path(f);
                let length = tip_len * if k == 0 { 1. } else { 0.86 } * (0.94 - 0.34 * f * f);
                let ridge = stem.mix(fresh, 0.19 + 0.69 * f);
                for direction in [-1., 1.] {
                    let n = id + 31. * j as f64 + direction;
                    let sweep = 0.35 + 0.66 * f + 0.18 * rand(n + 12.);
                    let blade = (along * sweep
                        + lateral * direction
                        + normal * (0.06 + 0.34 * rand(n + 3.)))
                    .unit();
                    let tip = base + blade * (length * (0.82 + 0.34 * rand(n + 5.)));
                    let width = (0.005 + self.width * 0.55) * (span / 0.23).clamp(0.63, 1.);
                    let edge = normal.cross(blade).unit() * width;
                    let (center, tint) = if self.frost
                        && outer
                        && normal.1 > 0.42
                        && rand(id + 125.) > 0.33
                        && f > 0.23
                    {
                        (ridge.mix(V(0.69, 0.84, 0.90), 0.82), V(0.97, 1., 1.))
                    } else {
                        (ridge, mid.mix(light, 0.22 + 0.36 * f + 0.24 * rand(n + 1.)))
                    };
                    let s = Surface {
                        rank: rank(n + 36.),
                        ..surface
                    };
                    self.mesh
                        .tri([base - edge, base + edge, tip], [stem, center, tint], s);
                    self.mesh.blade(base, tip, center.mix(tint, 0.35), width, s);
                }
            }
        }
    }
    fn core(&mut self, scale: f64) {
        let shadow = self.colors[0] * 0.66;
        let moss = self.colors[0].mix(self.colors[1], 0.22);
        let mut prev = [V::default(); 48];
        for row in 0..=36 {
            let ring = std::array::from_fn(|i| {
                let a = i as f64 * TAU / 48.;
                let seed = (row * 97 + i) as f64;
                let t = 0.012 + row as f64 * 0.027 + (rand(seed) - 0.5) * 0.022;
                let r = self.radius(t) * scale * (0.93 + rand(seed + 23.) * 0.15);
                V(a.sin() * r, 1.43 - 2.38 * t, a.cos() * r)
            });
            if row > 0 {
                for i in 0..48 {
                    let j = (i + 1) % 48;
                    for (points, colors) in [
                        ([prev[i], ring[i], ring[j]], [shadow, moss, shadow]),
                        ([prev[i], ring[j], prev[j]], [shadow, shadow, moss]),
                    ] {
                        let [a, b, c] = points;
                        self.mesh.tri(
                            points,
                            colors,
                            Surface {
                                normal: (b - a).cross(c - a).unit(),
                                shade: 0.86,
                                rank: 0,
                                stage: 1,
                            },
                        );
                    }
                }
            }
            prev = ring;
        }
    }
}

/// The renderer passes species traits and the active three-color palette once per rebuild.
pub fn build(shape: u8, p: &[f64]) -> Option<Mesh> {
    let &[_, _, _, rise, droop, detail, species, pairs, length, width, rows, curl, blunt, family, core, frost, r, g, b, r1, g1, b1, r2, g2, b2] =
        p
    else {
        return None;
    };
    let data = skeleton(shape, [p[0], p[1], p[2], rise, droop]);
    let detail = detail.clamp(0.1, 1.);
    let mut tree = Tree {
        mesh: Mesh::default(),
        widths: &data.widths,
        colors: [V(r, g, b), V(r1, g1, b1), V(r2, g2, b2)],
        detail,
        length,
        width,
        curl,
        blunt,
        rows: (rows as usize).clamp(1, 5),
        kind: match family as u8 {
            0 => Kind::Flat,
            1 => Kind::Radial,
            _ => Kind::Bundle,
        },
        pitch: if species == 1. { 0.58 } else { 0.2 },
        rise,
        droop,
        frost: frost != 0.,
    };
    tree.core(if shape == 3 { 0.44 } else { core });
    let bark = if species == 4. {
        V(166., 116., 67.)
    } else {
        V(131., 83., 47.)
    } * (1. / 255.);
    let twig_color = bark.mix(tree.colors[0], 0.65);
    for i in 0..18 {
        let f = i as f64 / 18.;
        let g = (i + 1) as f64 / 18.;
        tree.mesh.tube(
            UP * (-1.45 + f * 2.93),
            UP * (-1.45 + g * 2.93),
            0.061 * (1. - f) + 0.004,
            0.061 * (1. - g) + 0.004,
            bark,
            12,
        );
    }
    for (index, record) in data.branches.into_iter().enumerate() {
        let crate::crown::Branch {
            level,
            arm,
            seed,
            t,
            angle,
            r,
            y,
            lift,
            bend,
            weight,
        } = record;
        let dir = V(angle.sin(), 0., angle.cos());
        let side = UP.cross(dir);
        let path = |f: f64| {
            let bow = (f * PI * 0.8).sin();
            dir * (r * f)
                + side * (bend * bow)
                + UP * (y - weight * bow + lift * f * f * (0.4 + t * 0.6))
        };
        for (i, &slot) in data.slots.iter().enumerate() {
            if slot == index {
                let [x, y, z] = path(0.96).xyz();
                tree.mesh.hangers[i] = [x, y, z, angle as f32, level as f32, arm as f32];
            }
        }
        let radius = |f: f64| (0.012 * t + 0.002) * (1. - f) + 0.001;
        for j in 0..5 {
            let a = j as f64 / 5.;
            let b = (j + 1) as f64 / 5.;
            tree.mesh
                .tube(path(a), path(b), radius(a), radius(b), bark, 5);
        }
        tree.mesh.branches += 1;
        tree.spray(path, r, seed, Shoot::Main);
        let span = (r * 0.41).min(0.35) * (1. - 0.28 * smooth((t - 0.77) / 0.18));
        tree.fan(path(0.78), dir, t, span, seed + 10003., Shoot::Main);
        if t > 0.22 && (detail >= 0.9 || level % 2 == 0) {
            for sign in [-1., 1.] {
                tree.fan(
                    path(0.61),
                    (dir + side * (sign * 0.81)).unit(),
                    t,
                    span * 1.11,
                    seed + 20003. + sign * 371.,
                    Shoot::Twig,
                );
            }
        }
        let count = ((pairs + (t * 2.).floor()) * detail).round().clamp(2., 6.) as usize;
        for j in 0..count {
            for sign in [-1., 1.] {
                let seed = seed + j as f64 * 71. + (sign + 1.) * 177.;
                let f =
                    0.22 + j as f64 / (count - 1) as f64 * 0.69 + (rand(seed + 7.) - 0.5) * 0.075;
                let root = path(f);
                let reach = (r * (0.52 * (1. - f).powf(0.62)) + 0.021) * (0.85 + rand(seed) * 0.3);
                let lift = (rise * 0.44 + 0.018 + (rand(seed + 45.) - 0.4) * 0.12)
                    * (reach * 9.).clamp(0.32, 1.);
                let twig = |q: f64| {
                    root + dir * (reach * q * (0.52 + 0.25 * q))
                        + side * (sign * reach * q * (1. - 0.28 * q))
                        + UP * (lift * q * q - (droop * 0.65 + 0.027) * t * q * (2. - q))
                };
                for k in 0..3 {
                    let a = k as f64 / 3.;
                    let b = (k + 1) as f64 / 3.;
                    tree.mesh.tube(
                        twig(a),
                        twig(b),
                        0.0035 * (1. - a) + 0.0007,
                        0.0035 * (1. - b) + 0.0007,
                        twig_color,
                        4,
                    );
                }
                tree.mesh.branches += 1;
                tree.spray(twig, reach, seed, Shoot::Twig);
                if reach > 0.105 && f > 0.3 && f < 0.7 && tree.kind != Kind::Bundle && detail >= 0.9
                {
                    let origin = twig(0.56);
                    let size = reach * 0.52;
                    let height = 0.035 + rand(seed + 63.) * 0.054;
                    let fork = |q: f64| origin + dir * (size * q) + UP * (height * q * q);
                    tree.mesh
                        .tube(origin, fork(0.5), 0.002, 0.0015, twig_color, 3);
                    tree.mesh
                        .tube(fork(0.5), fork(1.), 0.0015, 0.0006, twig_color, 3);
                    tree.spray(fork, size, seed + 41011., Shoot::Bud);
                    tree.mesh.branches += 1;
                }
            }
        }
    }
    tree.spray(
        |f| V((f * 4.).sin() * 0.008, 1.1 + f * 0.28, 0.),
        0.28,
        90071.,
        Shoot::Twig,
    );
    tree.spray(
        |f| V(0.018, 1.12 + f * 0.2, 0.006),
        0.2,
        91091.,
        Shoot::Twig,
    );
    Some(tree.mesh)
}
