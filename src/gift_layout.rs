//! Project branch anchors, keeping the six 44px controls apart as the tree turns.
const ORDER: [[usize; 6]; 4] = [
    [0, 1, 2, 3, 4, 5],
    [1, 0, 3, 2, 5, 4],
    [2, 1, 3, 0, 4, 5],
    [3, 0, 2, 1, 5, 4],
];

pub fn project(shape: u8, camera: &[f64], anchors: &[f32]) -> Vec<f64> {
    let &[w, h, left, top, lw, lh, yaw, pitch] = camera else {
        return Vec::new();
    };
    let Ok(anchors): Result<&[f32; 36], _> = anchors.try_into() else {
        return Vec::new();
    };
    let (sy, cy) = yaw.sin_cos();
    let (sp, cp) = pitch.sin_cos();
    let bound = |x: f64, extent: f64| x.clamp(22., (extent - 22.).max(22.));
    let mut points = [[0.; 5]; 6];
    for (p, anchor) in points.iter_mut().zip(anchors.as_chunks::<6>().0) {
        let [x, y, z, _, _, _] = anchor.map(f64::from);
        let zz = z * cy - x * sy;
        let depth = zz * cp + y * sp;
        let scale = h * 0.2525 * 5.5 / (5.5 - depth);
        let ax = w * 0.5 + (x * cy + z * sy) * scale;
        let ay = h * 0.5 - (y * cp - zz * sp) * scale;
        *p = [
            left + ax,
            top + ay,
            depth,
            bound(left + bound(ax, w), lw),
            bound(top + bound(ay + 57., h), lh),
        ];
    }
    let overlap = points.iter().enumerate().any(|(i, a)| {
        points[i + 1..]
            .iter()
            .any(|b| (a[3] - b[3]).abs() < 44. && (a[4] - b[4]).abs() < 44.)
    });
    if h < 440. || overlap {
        let order = ORDER.get(shape as usize).unwrap_or(&ORDER[0]);
        let step = (h * 0.23).max(46.);
        let first = (h * 0.36).min(h - 22. - 2. * step).max(22.);
        for (point, &slot) in points.iter_mut().zip(order) {
            let row = (slot / 2) as f64;
            let side = if slot % 2 == 0 { -1. } else { 1. };
            point[3] = bound(
                left + bound(w * 0.5 + side * (w * 0.17).max(24.) * (1. + row * 0.22), w),
                lw,
            );
            point[4] = bound(top + bound(first + row * step, h), lh);
        }
    }
    points.as_flattened().to_vec()
}

#[cfg(test)]
mod tests {
    #[test]
    fn coincident_branches_still_have_six_separate_targets() {
        for shape in 0..crate::tree_design::SHAPES.len() as u8 {
            for (w, h) in [(176., 240.), (310., 420.), (480., 680.)] {
                let data = super::project(shape, &[w, h, 0., 0., w, h, 1., 0.1], &[0.; 36]);
                let points = data.as_chunks::<5>().0;
                assert_eq!(points.len(), 6);
                for (i, a) in points.iter().enumerate() {
                    assert!((22. ..=w - 22.).contains(&a[3]) && (22. ..=h - 22.).contains(&a[4]));
                    assert!(points[i + 1..]
                        .iter()
                        .all(|b| (a[3] - b[3]).abs() >= 44. || (a[4] - b[4]).abs() >= 44.));
                }
            }
        }
    }
}
