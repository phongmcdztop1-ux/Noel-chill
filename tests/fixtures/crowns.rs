#[path = "../../src/crown.rs"]
mod crown;
#[path = "../../src/foliage.rs"]
mod foliage;
use std::io::{self, Write};

fn main() -> io::Result<()> {
    let params: Vec<f64> = std::env::args()
        .skip(1)
        .filter_map(|s| s.parse().ok())
        .collect();
    assert_eq!(params.len(), 26);
    let mesh = foliage::build(params[0] as u8, &params[1..]).ok_or(io::ErrorKind::InvalidData)?;
    assert_eq!(mesh.vertices.len() % 60, 0);
    for vertex in mesh.vertices.as_chunks::<20>().0 {
        for v in vertex[..12].as_chunks::<4>().0 {
            assert!(f32::from_le_bytes(*v).is_finite());
        }
    }
    let mut out = io::BufWriter::new(io::stdout().lock());
    for n in [
        mesh.vertices.len(),
        mesh.branches,
        mesh.faces.len(),
        mesh.needles.len(),
        mesh.wood.len(),
    ] {
        out.write_all(&(n as u32).to_le_bytes())?;
    }
    for data in [
        mesh.faces.as_slice(),
        mesh.needles.as_slice(),
        mesh.wood.as_slice(),
        mesh.hangers.as_flattened(),
    ] {
        for val in data {
            out.write_all(&val.to_le_bytes())?;
        }
    }
    out.flush()
}
