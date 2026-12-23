#[path = "../../src/crown.rs"]
mod crown;

fn main() {
    let params: Vec<f64> = std::env::args()
        .skip(1)
        .filter_map(|s| s.parse().ok())
        .collect();
    assert_eq!(params.len(), 5);
    let profiles: Vec<_> = (0..12)
        .map(|shape| crown::skeleton(shape, &params))
        .collect();
    println!("{profiles:?}");
}
