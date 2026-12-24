use crate::{tree_design::*, util};

/// Species kept as favourites, stored as a JSON array of indices (e.g. `[1,7,23]`).
const FAVORITES_KEY: &str = "noel-favorite-species-v1";
pub(super) const HISTORY_LIMIT: usize = 32;

pub(super) fn load_favorites() -> Vec<usize> {
    let mut ids: Vec<usize> = util::stored(FAVORITES_KEY)
        .unwrap_or_default()
        .trim()
        .trim_start_matches('[')
        .trim_end_matches(']')
        .split(',')
        .filter_map(|part| part.trim().parse::<usize>().ok())
        .filter(|index| *index < SPECIES.len())
        .collect();
    ids.sort_unstable();
    ids.dedup();
    ids
}

pub(super) fn save_favorites(ids: &[usize]) {
    let mut sorted: Vec<usize> = ids
        .iter()
        .copied()
        .filter(|index| *index < SPECIES.len())
        .collect();
    sorted.sort_unstable();
    sorted.dedup();
    let raw = format!(
        "[{}]",
        sorted
            .iter()
            .map(|index| index.to_string())
            .collect::<Vec<_>>()
            .join(",")
    );
    // Storage may be blocked (private mode); favourites then live for this visit only.
    util::store(FAVORITES_KEY, &raw);
}

/// Inclusive random integer in `0..=max` that can never step outside the design contract.
fn roll(max: u8) -> u8 {
    let value = (js_sys::Math::random() * (f64::from(max) + 1.0)).floor();
    if value.is_finite() && value >= 0.0 {
        (value as u32).min(u32::from(max)) as u8
    } else {
        0
    }
}

pub(super) fn inspired_design(current: &TreeDesign) -> TreeDesign {
    let mut next = current.clone();
    // Name, theme and the falling-snow preference belong to the visitor, not the dice.
    next.shape = roll((SHAPES.len() - 1) as u8);
    next.species = roll((SPECIES.len() - 1) as u8);
    next.foliage = roll((FOLIAGE.len() - 1) as u8);
    next.density = 58 + roll(38);
    next.lights = roll((LIGHTS.len() - 1) as u8);
    next.light_motion = roll((LIGHT_MOTIONS.len() - 1) as u8);
    next.brightness = 50 + roll(46);
    next.ornaments = roll((ORNAMENTS.len() - 1) as u8);
    next.ornament_count = 20 + roll(31);
    next.garland = roll((GARLANDS.len() - 1) as u8);
    next.topper = roll((TOPPERS.len() - 1) as u8);
    next.base = roll((BASES.len() - 1) as u8);
    next.skirt = roll((SKIRTS.len() - 1) as u8);
    let mut accents = 0_u16;
    for bit in 0..ACCENTS.len() {
        if js_sys::Math::random() < 0.34 {
            accents |= 1 << bit;
        }
    }
    next.accents = if accents == 0 {
        1 << roll((ACCENTS.len() - 1) as u8)
    } else {
        accents & 0x3FF
    };
    next.frost = matches!(next.theme, 2 | 7) || js_sys::Math::random() < 0.3;
    // Every field was rolled inside the ranges accepted by `TreeDesign::decode`, so the
    // result is always serialisable, even if the visitor has not named the tree yet.
    next
}

pub(super) const STEPS: &[(&str, &str, &str, &str)] = &[
    (
        "Dáng cây",
        "Mọi điều đẹp đều bắt đầu từ một dáng hình.",
        "Chọn dáng cây",
        "Cậu thích cây thông đầy đặn, thanh mảnh hay những tầng cành xoắn ốc?",
    ),
    (
        "Tán lá",
        "Từng cành nhỏ, từng chiếc lá kim, thành một tán thông thật đầy. Gõ tên không dấu cũng tìm ra, chạm ♡ để giữ mẫu cậu thích.",
        "Chọn tán lá của mình",
        "Lá dẹt, kim ngắn hay chùm lá dài? Xoay cây để ngắm cả những nhánh nhỏ nhé.",
    ),
    (
        "Đèn LED",
        "Mắc lên cành một chút ấm áp.",
        "Thắp sáng cây của mình",
        "Quấn một dây đèn, rồi chọn cách những vì sao nhỏ nhảy múa.",
    ),
    (
        "Đồ treo",
        "Những điều xinh xắn, vừa đủ riêng.",
        "Treo những điều cậu thích",
        "Một quả châu, một chiếc kẹo… mỗi món là một niềm vui nhỏ.",
    ),
    (
        "Đỉnh cây",
        "Để một điều ước ở nơi cao nhất.",
        "Chạm tới điều kỳ diệu",
        "Chọn một điểm nhấn để cây thông có dấu ấn của riêng cậu.",
    ),
    (
        "Của bạn",
        "Một cây thông, một mùa của riêng mình.",
        "Đẹp rồi, cây của cậu đó!",
        "Đặt tên cho cây nhé. Tớ sẽ giấu sáu món quà trên những cành cây này.",
    ),
];
