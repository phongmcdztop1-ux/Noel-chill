//! Crown widths, sampled from the leader (0) to the skirt (1).
use std::f64::consts::PI;

pub const STEPS: usize = 480;

pub fn radius(shape: u8, t: f64) -> f64 {
    let t = t.clamp(0.0, 1.0);
    let tier = |n: f64| 0.76 + 0.24 * ((t * n).fract() * PI / 2.0).sin();
    let arc = (PI * t).sin().max(0.0);
    match shape {
        1 => (0.035 + 0.75 * t.powf(0.87)) * (0.86 + 0.14 * tier(8.0)),
        2 => (0.045 + 1.08 * t.powf(0.8)) * tier(6.0),
        3 => 0.04 + 1.02 * t.powf(0.84),
        4 => 0.04 + 0.67 * arc.sqrt() + 0.34 * t,
        5 => 0.04 + 0.47 * t.sqrt() + 0.62 * t.powi(4),
        6 => 0.05 + 0.55 * (1.0 - (-6.0 * t).exp()) + 0.09 * t,
        7 => 0.04 + 0.97 * t.sqrt() * (0.58 + 0.42 * (3.0 * PI * t).sin().powi(2)),
        8 => 0.04 + 0.93 * (1.0 - (2.0 * t - 1.0).abs()) + 0.14 * t,
        9 => 0.04 + 1.02 * (PI * t / 2.0).sin().powf(0.82),
        10 => 0.04 + 1.06 * t.powf(0.62) * tier(4.0).powi(2),
        11 => 0.05 + 0.56 * arc + 0.48 * t + 0.15 * (5.0 * PI * t).sin(),
        _ => (0.04 + 1.04 * t.powf(0.86)) * (0.85 + 0.15 * tier(8.0)),
    }
}

pub fn profile(shape: u8) -> Vec<f32> {
    (0..=STEPS)
        .map(|i| radius(shape, i as f64 / STEPS as f64) as f32)
        .collect()
}

const SLOTS: [[(f64, f64); 6]; 4] = [
    [
        (0.23, -1.02),
        (0.28, 0.98),
        (0.53, -1.16),
        (0.58, 1.08),
        (0.84, -1.08),
        (0.90, 1.04),
    ],
    [
        (0.21, -0.95),
        (0.28, 0.94),
        (0.51, -1.03),
        (0.59, 1.10),
        (0.83, -1.12),
        (0.92, 1.02),
    ],
    [
        (0.24, -1.10),
        (0.30, 0.98),
        (0.55, -1.15),
        (0.61, 1.03),
        (0.85, -1.08),
        (0.93, 1.06),
    ],
    [
        (0.22, -1.04),
        (0.30, 1.02),
        (0.52, -1.12),
        (0.61, 1.08),
        (0.84, -1.05),
        (0.93, 1.10),
    ],
];

pub(crate) fn noise(seed: f64) -> f64 {
    let x = (seed * 127.1 + 311.7).sin() * 43758.5453123;
    x - x.floor()
}

pub struct Skeleton {
    pub widths: Vec<f64>,
    pub slots: [usize; 6],
    pub branches: Vec<Branch>,
}
pub struct Branch {
    pub level: usize,
    pub arm: usize,
    pub seed: f64,
    pub t: f64,
    pub angle: f64,
    pub r: f64,
    pub y: f64,
    pub lift: f64,
    pub bend: f64,
    pub weight: f64,
}
pub fn skeleton(shape: u8, params: [f64; 5]) -> Skeleton {
    use std::f64::consts::TAU;
    let [tiers, arms, spread, rise, droop] = params;
    let tiers = match shape {
        3 => 36,
        2 => (tiers as usize).saturating_sub(3).max(9),
        _ => (tiers as usize).clamp(2, 36),
    }
    .min(36);
    let slots = SLOTS.get(shape as usize).unwrap_or(&SLOTS[0]);
    let mut scores = [f64::INFINITY; 6];
    let mut data = Skeleton {
        widths: profile(shape)
            .into_iter()
            .map(|w| f64::from(w) * spread)
            .collect(),
        slots: [0; 6],
        branches: Vec::with_capacity(tiers * 8),
    };
    for level in 0..tiers {
        let t = 0.035 + level as f64 / (tiers - 1) as f64 * 0.93;
        let count = if shape == 3 {
            2
        } else {
            (arms as usize).clamp(1, 12) + usize::from(level % 3 == 0)
        };
        for arm in 0..count {
            let seed = (level * 1709 + arm * 101 + 47) as f64;
            let angle = if shape == 3 {
                t * TAU * 5.2 + arm as f64 * 0.33
            } else {
                arm as f64 / count as f64 * TAU
                    + level as f64 * 2.399963
                    + (noise(seed) - 0.5) * 0.18
            };
            let r = radius(shape, t) * spread * (0.84 + noise(seed + 3.0) * 0.15);
            let y = 1.43 - t * 2.38 + (noise(seed + 71.0) - 0.5) * 0.075;
            let lift = rise + (noise(seed + 307.0) - 0.5) * 0.09;
            let bend = (noise(seed + 201.0) - 0.5) * r * 0.22;
            let weight = t * (droop + 0.06 + noise(seed + 53.0) * 0.08);
            let index = data.branches.len();
            for (i, &(height, heading)) in slots.iter().enumerate() {
                let score = (t - height).abs() * 16.0 + (1.0 - (angle - heading).cos()) * 0.65;
                if score < scores[i] {
                    scores[i] = score;
                    data.slots[i] = index;
                }
            }
            data.branches.push(Branch {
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
            });
        }
    }
    data
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn every_crown_is_distinct_and_bounded() {
        let mut profiles = Vec::new();
        for shape in 0..crate::tree_design::SHAPES.len() as u8 {
            let widths = profile(shape);
            assert!(
                widths.iter().all(|w| (0.02..=1.16).contains(w)),
                "shape {shape}"
            );
            assert!(!profiles.contains(&widths));
            profiles.push(widths);
        }
    }
}
