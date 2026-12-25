use crate::{config, util};

pub const STORAGE_KEY: &str = "noel-tree-v1";

const MAX_ENCODED_LEN: usize = 1200;
const MAX_NAME_CHARS: usize = 40;

#[derive(Clone, PartialEq, Debug)]
pub struct TreeDesign {
    pub shape: u8,
    pub species: u8,
    pub foliage: u8,
    pub density: u8,
    pub lights: u8,
    pub light_motion: u8,
    pub brightness: u8,
    pub ornaments: u8,
    pub ornament_count: u8,
    pub garland: u8,
    pub topper: u8,
    pub base: u8,
    pub snow: bool,
    pub theme: u8,
    pub accents: u16,
    pub frost: bool,
    pub skirt: u8,
    pub name: String,
}

impl Default for TreeDesign {
    fn default() -> Self {
        Self {
            shape: 0,
            species: 0,
            foliage: 0,
            density: 78,
            lights: 0,
            light_motion: 0,
            brightness: 80,
            ornaments: 0,
            ornament_count: 32,
            garland: 0,
            topper: 0,
            base: 0,
            snow: true,
            theme: 0,
            accents: 3,
            frost: false,
            skirt: 1,
            name: "Một mùa lấp lánh".into(),
        }
    }
}

impl TreeDesign {
    pub fn load() -> Self {
        util::stored(STORAGE_KEY)
            .and_then(|s| Self::decode(&s).ok())
            .unwrap_or_default()
    }

    pub fn encode(&self) -> String {
        // Field order is part of the persisted `tree-v2` contract:
        // shape, foliage, density, lights, light_motion, brightness, ornaments,
        // ornament_count, garland, topper, base, snow, name, species, then optional winter.
        let mut raw = [
            "tree-v2".to_owned(),
            self.shape.to_string(),
            self.foliage.to_string(),
            self.density.to_string(),
            self.lights.to_string(),
            self.light_motion.to_string(),
            self.brightness.to_string(),
            self.ornaments.to_string(),
            self.ornament_count.to_string(),
            self.garland.to_string(),
            self.topper.to_string(),
            self.base.to_string(),
            u8::from(self.snow).to_string(),
            config::escape(&self.name),
            self.species.to_string(),
        ]
        .join("~");
        if (self.theme, self.accents, self.frost, self.skirt) != (0, 0, false, 0) {
            raw.push_str(&format!(
                "~winter~{}~{}~{}~{}",
                self.theme,
                self.accents,
                u8::from(self.frost),
                self.skirt
            ));
        }
        raw
    }

    pub fn decode(raw: &str) -> Result<Self, String> {
        if raw.len() > MAX_ENCODED_LEN {
            return Err("Thiết kế cây quá dài.".into());
        }
        let f: Vec<&str> = raw.split('~').collect();
        let version = f.first().copied().unwrap_or_default();
        let legacy = f.len() == 14 && version == "tree-v1";
        let winter = f.len() == 20 && f.get(15) == Some(&"winter");
        if !legacy && (version != "tree-v2" || !(winter || f.len() == 15)) {
            return Err("Thiết kế cây không đúng phiên bản.".into());
        }
        let choice = |i: usize, min: u8, max: u8| -> Result<u8, String> {
            let value = f.get(i).copied().unwrap_or_default();
            // Accept digits only: `u8::from_str` would also accept a leading `+`.
            if value.is_empty() || !value.bytes().all(|b| b.is_ascii_digit()) {
                return Err("Lựa chọn trang trí không hợp lệ.".into());
            }
            value
                .parse::<u8>()
                .ok()
                .filter(|v| (min..=max).contains(v))
                .ok_or_else(|| "Lựa chọn trang trí không hợp lệ.".into())
        };
        let encoded_name = f
            .get(13)
            .copied()
            .ok_or("Thiết kế cây không đúng phiên bản.")?;
        let name = config::unescape(encoded_name)?;
        if name.trim().is_empty()
            || name.chars().count() > MAX_NAME_CHARS
            || name.chars().any(char::is_control)
        {
            return Err("Tên cây cần từ 1 đến 40 ký tự.".into());
        }
        Ok(Self {
            shape: choice(1, 0, if legacy { 3 } else { max_choice(SHAPES) })?,
            species: if legacy {
                0
            } else {
                choice(14, 0, max_choice(SPECIES))?
            },
            foliage: choice(2, 0, 5)?,
            density: choice(3, 45, 100)?,
            lights: choice(4, 0, 6)?,
            light_motion: choice(5, 0, 3)?,
            brightness: choice(6, 25, 100)?,
            ornaments: choice(7, 0, max_choice(ORNAMENTS))?,
            ornament_count: choice(8, 12, 60)?,
            garland: choice(9, 0, 3)?,
            topper: choice(10, 0, 5)?,
            base: choice(11, 0, 3)?,
            snow: choice(12, 0, 1)? == 1,
            theme: if winter { choice(16, 0, 7)? } else { 0 },
            accents: if winter {
                let value = f.get(17).copied().unwrap_or_default();
                if value.is_empty() || !value.bytes().all(|b| b.is_ascii_digit()) {
                    return Err("Bộ đồ treo không hợp lệ.".into());
                }
                value
                    .parse::<u16>()
                    .ok()
                    .filter(|v| *v < 1024)
                    .ok_or("Bộ đồ treo không hợp lệ.")?
            } else {
                0
            },
            frost: winter && choice(18, 0, 1)? == 1,
            skirt: if winter { choice(19, 0, 2)? } else { 0 },
            name,
        })
    }

    pub fn description(&self) -> String {
        format!(
            "{}: {}, tán {} với từng lá kim, sắc lá {}, đèn {}, đỉnh {}. Kéo để xem cây từ mọi phía.",
            self.name,
            choice_label(SHAPES, self.shape),
            choice_label(SPECIES, self.species),
            choice_label(FOLIAGE, self.foliage),
            choice_label(LIGHTS, self.lights),
            choice_label(TOPPERS, self.topper)
        )
    }

    pub fn set_choice(&mut self, field: &str, value: u8) {
        match field {
            "shape" => self.shape = value.min(max_choice(SHAPES)),
            "species" => self.species = value.min(max_choice(SPECIES)),
            "foliage" => self.foliage = value.min(max_choice(FOLIAGE)),
            "lights" => self.lights = value.min(max_choice(LIGHTS)),
            "light_motion" => self.light_motion = value.min(max_choice(LIGHT_MOTIONS)),
            "ornaments" => self.ornaments = value.min(max_choice(ORNAMENTS)),
            "garland" => self.garland = value.min(max_choice(GARLANDS)),
            "topper" => self.topper = value.min(max_choice(TOPPERS)),
            "base" => self.base = value.min(max_choice(BASES)),
            "skirt" => self.skirt = value.min(max_choice(SKIRTS)),
            _ => (),
        }
    }

    pub fn apply_theme(&mut self, theme: u8) {
        self.theme = theme.min(7);
        let (species, foliage, lights, ornaments, topper, garland, base, accents, skirt) =
            match self.theme {
                1 => (1, 3, 5, 1, 4, 1, 1, 25, 1),
                2 => (3, 2, 1, 3, 1, 2, 3, 4, 1),
                3 => (1, 3, 4, 4, 3, 2, 1, 260, 0),
                4 => (4, 4, 0, 5, 0, 1, 2, 608, 2),
                5 => (2, 1, 3, 5, 2, 0, 2, 384, 1),
                6 => (0, 1, 0, 1, 5, 0, 1, 3, 2),
                7 => (3, 2, 3, 3, 1, 2, 3, 260, 1),
                _ => (0, 0, 0, 0, 0, 0, 0, 3, 1),
            };
        self.species = species;
        self.foliage = foliage;
        self.lights = lights;
        self.ornaments = ornaments;
        self.topper = topper;
        self.garland = garland;
        self.base = base;
        self.accents = accents;
        self.skirt = skirt;
        self.frost = matches!(self.theme, 2 | 7);
    }
}

/// Botanical family bucket that drives the collection filters (`fir`, `spruce`, `pine`, `soft`).
pub fn species_family(index: usize) -> &'static str {
    match index {
        0 | 1 | 6..=11 => "fir",
        2 | 3 | 12..=16 => "spruce",
        4 | 5 | 17..=20 => "pine",
        _ => "soft",
    }
}

/// Fold Vietnamese (and Latin) diacritics, case and spacing so "vansam", "Vân sam"
/// and "VAN SAM" all find the same trees. Only letters and digits survive.
pub fn normalize_search(raw: &str) -> String {
    raw.chars()
        .flat_map(char::to_lowercase)
        .filter_map(|c| match c {
            'à' | 'á' | 'ạ' | 'ả' | 'ã' | 'â' | 'ầ' | 'ấ' | 'ậ' | 'ẩ' | 'ẫ' | 'ă' | 'ằ' | 'ắ'
            | 'ặ' | 'ẳ' | 'ẵ' => Some('a'),
            'è' | 'é' | 'ẹ' | 'ẻ' | 'ẽ' | 'ê' | 'ề' | 'ế' | 'ệ' | 'ể' | 'ễ' => {
                Some('e')
            }
            'ì' | 'í' | 'ị' | 'ỉ' | 'ĩ' => Some('i'),
            'ò' | 'ó' | 'ọ' | 'ỏ' | 'õ' | 'ô' | 'ồ' | 'ố' | 'ộ' | 'ổ' | 'ỗ' | 'ơ' | 'ờ' | 'ớ'
            | 'ợ' | 'ở' | 'ỡ' => Some('o'),
            'ù' | 'ú' | 'ụ' | 'ủ' | 'ũ' | 'ư' | 'ừ' | 'ứ' | 'ự' | 'ử' | 'ữ' => {
                Some('u')
            }
            'ỳ' | 'ý' | 'ỵ' | 'ỷ' | 'ỹ' => Some('y'),
            'đ' => Some('d'),
            '\u{0300}'..='\u{036f}' => None,
            c if c.is_alphanumeric() => Some(c),
            _ => None,
        })
        .collect()
}

/// Everything a visitor can type to find a species: Vietnamese name, botanical
/// description, family name and the Latin/English genus words.
pub fn species_search_text(index: usize) -> String {
    let Some(&(name, description, _)) = SPECIES.get(index) else {
        return String::new();
    };
    let family = match species_family(index) {
        "fir" => "linh sam fir abies",
        "spruce" => "van sam spruce picea",
        "pine" => "thong pine pinus",
        _ => "tan mem soft cedar pseudotsuga tsuga cedrus",
    };
    normalize_search(&format!("{name} {description} {family}"))
}

pub fn species_matches(index: usize, normalized_query: &str) -> bool {
    normalized_query.is_empty() || species_search_text(index).contains(normalized_query)
}

pub const THEMES: [&str; 8] = [
    "Classic Christmas",
    "Sugar Plum",
    "White Christmas",
    "Midnight Magic",
    "Cozy Cabin",
    "Enchanted Forest",
    "Royal Christmas",
    "Aurora Winter",
];
pub const ACCENTS: [&str; 10] = [
    "Nơ nhung",
    "Chuông vàng",
    "Tuyết pha lê",
    "Bánh gừng",
    "Gấu Noel",
    "Nến điện",
    "Quả thông",
    "Chùm berry",
    "Cánh thiên thần",
    "Nhà tí hon",
];
pub const SKIRTS: &[Choice] = &[
    ("Sàn trống", "Giữ bóng chậu", "#9a805c"),
    ("Thảm lông", "Trắng kem", "#faf1dc"),
    ("Váy nhung", "Đỏ rượu", "#c04f5f"),
];

pub type Choice = (&'static str, &'static str, &'static str);

/// Highest valid index for a choice table, used to clamp persisted values.
fn max_choice(choices: &[Choice]) -> u8 {
    choices.len().saturating_sub(1) as u8
}

/// Primary label for an index, falling back to the first choice instead of panicking.
fn choice_label(choices: &[Choice], index: u8) -> &'static str {
    choices
        .get(index as usize)
        .or_else(|| choices.first())
        .map_or("", |choice| choice.0)
}
pub const SHAPES: &[Choice] = &[
    ("Thông Bắc Âu", "Đầy đặn & cổ điển", "#79d5aa"),
    ("Tùng thanh mảnh", "Cao vút & thanh thoát", "#a6d8bd"),
    ("Thông xòe tầng", "Từng tầng cành mềm", "#82c9c1"),
    ("Thông xoắn ốc", "Cành lá ôm vòng", "#c4b8ed"),
    ("Quả châu", "Vòm tròn ôm thân", "#f4b9af"),
    ("Chuông ngân", "Chân váy loe rộng", "#efc579"),
    ("Nến đêm", "Thân thẳng, ngọn thon", "#ebd5a2"),
    ("Ba tầng mây", "Ba vòm lá nối nhau", "#afe3dc"),
    ("Kim cương", "Hai chóp gặp nhau", "#a5d8fb"),
    ("Mái tuyết", "Vòm lớn phủ chân", "#b3dfbc"),
    ("Tháp đèn", "Bốn mái xếp tầng", "#ebaf90"),
    ("Sóng cực quang", "Viền lá lượn mềm", "#cbaee9"),
];
pub const SPECIES: &[Choice] = &[
    ("Thông Nordmann", "Lá dẹt · tán xòe đầy", "#7da768"),
    ("Thông Fraser", "Kim ngắn · cành vươn lên", "#9bb6a2"),
    ("Vân sam Na Uy", "Kim tỏa tròn · nhánh rủ", "#75a35d"),
    ("Vân sam xanh", "Kim nhọn · xanh bạc", "#8bb8bf"),
    ("Thông Scots", "Lá dài xoắn · từng đôi", "#a5ba78"),
    ("Thông trắng", "Chùm năm lá · mềm rủ", "#99bdb0"),
    ("Thông Noble", "Linh sam · cành cứng xanh bạc", "#8aafa5"),
    ("Thông Balsam", "Linh sam · tán hẹp xanh sâu", "#598c72"),
    ("Thông Grand", "Linh sam · lá phẳng hai hàng", "#7eae70"),
    (
        "Thông bạc châu Âu",
        "Linh sam · lá sáng đầu cành",
        "#a7c5b3",
    ),
    ("Thông Hàn Quốc", "Linh sam · tán gọn kim ngắn", "#91b6a4"),
    (
        "Thông Tây Ban Nha",
        "Linh sam · kim ngắn tỏa tròn",
        "#7daba4",
    ),
    ("Vân sam Serbia", "Vân sam · dáng hẹp thanh lịch", "#779eab"),
    ("Vân sam trắng", "Vân sam · kim ngắn xanh xám", "#adc1b3"),
    (
        "Vân sam Engelmann",
        "Vân sam · cành mảnh xanh bạc",
        "#a4c7ca",
    ),
    ("Vân sam Sitka", "Vân sam · kim nhọn tán rộng", "#6caa9d"),
    (
        "Vân sam phương Đông",
        "Vân sam · kim rất ngắn xanh đậm",
        "#608873",
    ),
    ("Thông đỏ Nhật", "Thông chùm · đôi kim mảnh", "#a3ba78"),
    ("Thông đen Áo", "Thông chùm · kim dài xanh sâu", "#688b68"),
    ("Thông đá Thụy Sĩ", "Thông chùm · năm kim dày", "#8fad91"),
    ("Thông Lodgepole", "Thông chùm · đôi kim tán hẹp", "#9bb573"),
    ("Thông Douglas", "Tán mềm · cành xòe tự nhiên", "#83a58a"),
    ("Thiết sam Canada", "Tán mềm · đầu cành rủ", "#719b85"),
    ("Tuyết tùng Deodar", "Tán mềm · chùm kim rủ dài", "#9cb7aa"),
];
pub const FOLIAGE: &[Choice] = &[
    ("Màu tự nhiên", "Theo từng loại thông", "#7fa765"),
    ("Rừng đêm", "Xanh sâu dịu mát", "#4aa997"),
    ("Cực quang", "Lam tím huyền ảo", "#8ad8ef"),
    ("Hồng pha lê", "Hồng mơ mộng", "#f3accc"),
    ("Champagne", "Vàng mật óng ánh", "#f3d18f"),
    ("Tuyết bạc", "Trắng băng lấp lánh", "#daedf1"),
];
pub const LIGHTS: &[Choice] = &[
    ("Nến ấm", "Vàng mật dịu dàng", "#ffda8d"),
    ("Sao băng", "Bạc & xanh băng", "#b8e8ff"),
    ("Kẹo Giáng sinh", "Đỏ, xanh & vàng", "#f19a93"),
    ("Aurora", "Lục, lam & tím", "#a5e7d6"),
    ("Cổ tích", "Muôn màu rực rỡ", "#ddb2f3"),
    ("Rose gold", "Hồng ánh đồng", "#f3b5b2"),
    ("Không đèn", "Ngắm màu lá tự nhiên", "#8eaba2"),
];
pub const LIGHT_MOTIONS: &[Choice] = &[
    ("Lấp lánh", "", "#e9d6a5"),
    ("Thở nhẹ", "", "#e9d6a5"),
    ("Chạy đuổi", "", "#e9d6a5"),
    ("Luôn sáng", "", "#e9d6a5"),
];
pub const ORNAMENTS: &[Choice] = &[
    ("Noël cổ điển", "Châu đỏ & vàng", "#d47b6e"),
    ("Ngọc trai", "Tròn xinh óng ánh", "#e7dacb"),
    ("Kẹo ngọt", "Gậy kẹo & châu đỏ", "#f2a3aa"),
    ("Pha lê", "Khối băng trong vắt", "#b3dce8"),
    ("Sao trời", "Những vì sao nhỏ", "#e9cc83"),
    ("Quả rừng", "Đồng, gỗ & quả mọng", "#c6a37d"),
    ("Tinh giản", "Để tán cây tỏa sáng", "#91ac9d"),
    ("Vườn kẹo ngọt", "Bánh gừng & nấm đường", "#f4a9c0"),
    ("Rừng nhỏ", "Cáo, gấu, cú & tuần lộc", "#e39a63"),
    ("Biển băng", "Cánh cụt & bông tuyết", "#8fd3ec"),
    ("Cực quang", "Xanh lục, lam & tím", "#9bf0d0"),
    ("Kho 200 mẫu", "Trộn đều mọi mẫu treo", "#d9b8f2"),
];
pub const GARLANDS: &[Choice] = &[
    ("Dải lụa vàng", "", "#d9b974"),
    ("Chuỗi ngọc", "", "#efdfc7"),
    ("Bụi sao", "", "#d5b8ed"),
    ("Không dây", "", "#8eaba2"),
];
pub const TOPPERS: &[Choice] = &[
    ("Sao Bethlehem", "Một điều ước sáng", "#f7d18a"),
    ("Bông tuyết", "Tinh khôi như đông", "#bfe9f6"),
    ("Thiên thần", "Đôi cánh dịu dàng", "#efdfbb"),
    ("Trăng non", "Một giấc mơ vàng", "#f3d69d"),
    ("Nơ nhung", "Một món quà lớn", "#ee9dba"),
    ("Chóp pha lê", "Vươn tới vì sao", "#c6e1ed"),
];
pub const BASES: &[Choice] = &[
    ("Chậu gốm", "", "#b87969"),
    ("Đế đồng", "", "#e5c284"),
    ("Giỏ mây", "", "#c6ae80"),
    ("Tuyết mềm", "", "#dce9e9"),
];

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn tree_design_preserves_vietnamese_and_every_choice() {
        let tree = TreeDesign {
            shape: 3,
            species: 5,
            foliage: 5,
            density: 100,
            lights: 4,
            light_motion: 2,
            brightness: 25,
            ornaments: 6,
            ornament_count: 60,
            garland: 3,
            topper: 5,
            base: 3,
            snow: false,
            name: "Cây của Phong 🎄 ~ % &".into(),
            ..TreeDesign::default()
        };
        assert_eq!(TreeDesign::decode(&tree.encode()).unwrap(), tree);
    }
    #[test]
    fn winter_choices_round_trip_and_preserve_shape() {
        for theme in 0..8 {
            let mut design = TreeDesign {
                shape: 1,
                ..TreeDesign::default()
            };
            design.apply_theme(theme);
            assert_eq!(design.shape, 1);
            assert_eq!(TreeDesign::decode(&design.encode()).unwrap(), design);
        }
        let old = "tree-v2~0~0~78~0~0~80~0~32~0~0~0~1~Noel~0";
        assert_eq!(TreeDesign::decode(old).unwrap().encode(), old);
        for bad in [
            "~winter~8~0~0~1",
            "~winter~1~1024~0~1",
            "~winter~1~1~2~0",
            "~winter~1~1~0~3",
        ] {
            assert!(TreeDesign::decode(&format!("{old}{bad}")).is_err());
        }
    }
    #[test]
    fn every_ornament_pack_round_trips_and_stays_in_bounds() {
        assert_eq!(ORNAMENTS.len(), 12);
        // The seven original packs keep their saved indices and names.
        let legacy = [
            "Noël cổ điển",
            "Ngọc trai",
            "Kẹo ngọt",
            "Pha lê",
            "Sao trời",
            "Quả rừng",
            "Tinh giản",
        ];
        for (index, name) in legacy.iter().enumerate() {
            assert_eq!(ORNAMENTS[index].0, *name);
        }
        for ornaments in 0..ORNAMENTS.len() as u8 {
            let tree = TreeDesign {
                ornaments,
                ornament_count: 60,
                ..TreeDesign::default()
            };
            let decoded = TreeDesign::decode(&tree.encode()).unwrap();
            assert_eq!(decoded.ornaments, ornaments);
            assert_eq!(decoded, tree);
        }
        let mut tree = TreeDesign::default();
        tree.set_choice("ornaments", 255);
        assert_eq!(tree.ornaments as usize, ORNAMENTS.len() - 1);
        let too_new = format!(
            "tree-v2~0~0~78~0~0~80~{}~32~0~0~0~1~Noel~0",
            ORNAMENTS.len()
        );
        assert!(TreeDesign::decode(&too_new).is_err());
    }
    #[test]
    fn tree_design_rejects_bad_storage_before_rendering() {
        let good = TreeDesign::default().encode();
        for raw in [
            "broken".into(),
            good.replace("tree-v2", "tree-v9"),
            good.replacen("~0~0~78", &format!("~{}~0~78", SHAPES.len()), 1),
            good.replacen("~0~0~78", "~0~0~255", 1),
            good.replacen("~32~", "~255~", 1),
            format!("{}~extra", good),
        ] {
            assert!(TreeDesign::decode(&raw).is_err(), "{raw}");
        }
        let empty = TreeDesign {
            name: "   ".into(),
            ..TreeDesign::default()
        };
        assert!(TreeDesign::decode(&empty.encode()).is_err());
    }

    #[test]
    fn old_particle_trees_keep_their_choices_when_adding_real_needles() {
        let original = "tree-v1~2~4~91~3~2~65~1~48~2~5~1~0~C%C3%A2y%20c%C5%A9";
        let tree = TreeDesign::decode(original).unwrap();
        assert_eq!(tree.species, 0);
        assert_eq!(tree.shape, 2);
        assert_eq!(tree.foliage, 4);
        assert_eq!(tree.density, 91);
        assert_eq!(tree.name, "Cây cũ");
        assert_eq!(TreeDesign::decode(&tree.encode()).unwrap(), tree);
        let invalid = tree.encode().trim_end_matches('0').to_owned() + "255";
        assert!(TreeDesign::decode(&invalid).is_err());
    }

    #[test]
    fn every_species_round_trips_and_preserves_legacy_indices() {
        assert_eq!(SPECIES.len(), 24);
        for species in 0..SPECIES.len() as u8 {
            for shape in 0..SHAPES.len() as u8 {
                let tree = TreeDesign {
                    species,
                    shape,
                    ..TreeDesign::default()
                };
                assert_eq!(TreeDesign::decode(&tree.encode()).unwrap(), tree);
            }
        }
        let mut tree = TreeDesign::default();
        tree.set_choice("species", 255);
        assert_eq!(tree.species as usize, SPECIES.len() - 1);
    }

    #[test]
    fn search_folds_vietnamese_case_diacritics_and_spacing() {
        assert_eq!(normalize_search("Vân Sam"), "vansam");
        assert_eq!(normalize_search("Thông  đỏ Nhật"), "thongdonhat");
        let find = |q: &str| {
            let q = normalize_search(q);
            (0..SPECIES.len())
                .filter(|i| species_matches(*i, &q))
                .collect::<Vec<_>>()
        };
        assert!(find("thong").len() >= 12);
        assert!(find("vansam").contains(&2));
        assert!(find("Vân sam").contains(&12));
        assert!(find("linh sam").contains(&1));
        assert!(find("KHONG DAU").is_empty());
        assert!(find("abies").contains(&0));
        assert!(find("picea").contains(&12));
        assert!(find("pinus").contains(&4));
        assert!(find("fir").contains(&1));
        assert!(find("spruce").contains(&2));
        assert!(find("pine").contains(&4));
        assert_eq!(find("").len(), SPECIES.len());
        assert_eq!(species_family(23), "soft");
        assert_eq!(species_family(0), "fir");
    }
}
