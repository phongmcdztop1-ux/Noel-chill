// Dependency-free solid tree geometry, shared by the atelier and the room.
// Wood, layered foliage, vessels and decorations have opaque, depth-tested surfaces.
// Point sprites are reserved for LED light and the optional falling snow.
const TAU = Math.PI * 2;
const CROWN_TOP = 1.43, CROWN_HEIGHT = 2.38;
const SPIRAL_TURNS = 5.2;
const palettes = [
  ['#17412b', '#467c49', '#adc77a'], ['#123b35', '#377164', '#9fbca4'],
  ['#284f64', '#69aeb5', '#c0badb'], ['#67354d', '#b77694', '#edbacb'],
  ['#70542b', '#b99558', '#eed69e'], ['#607e80', '#acc7c6', '#e5eddf'],
];
const species = [
  { tiers: 18, arms: 7, pairs: 4, spread: 1, rise: .065, droop: .02, length: .074, width: .0049, rows: 2, curl: .003, blunt: .16, colors: ['#092f29', '#347554', '#b5cd7b'] },
  { tiers: 18, arms: 7, pairs: 4, spread: .9, rise: .16, droop: 0, length: .058, width: .0042, rows: 2, curl: .007, blunt: .12, colors: ['#1c4437', '#568a6a', '#b4c9a4'] },
  { tiers: 15, arms: 7, pairs: 4, spread: 1.04, rise: .015, droop: .12, length: .063, width: .0035, rows: 3, curl: -.004, blunt: 0, colors: ['#19432a', '#488449', '#9fba69'] },
  { tiers: 17, arms: 8, pairs: 4, spread: .96, rise: .055, droop: .015, length: .068, width: .0037, rows: 3, curl: .002, blunt: 0, colors: ['#2d525a', '#729da2', '#bdd1c8'] },
  { tiers: 14, arms: 7, pairs: 4, spread: 1.01, rise: .10, droop: .035, length: .135, width: .0027, rows: 2, curl: -.014, blunt: 0, colors: ['#294b35', '#6c965e', '#bcc58a'] },
  { tiers: 14, arms: 6, pairs: 3, spread: 1.02, rise: .12, droop: .07, length: .175, width: .0025, rows: 5, curl: -.037, blunt: 0, colors: ['#244c43', '#669a81', '#afc7ad'] },
];
// Stable indices 0–5 preserve saved trees. New profiles share the mesh pipeline
// with explicit needle families; these are stylized interpretations of the species.
species.forEach((s,i)=>Object.assign(s,{kind:i<2?'flat':i<4?'radial':'bundle',core:[.56,.62,.56,.56,.75,.94][i]}));
const profile=(base,options)=>({...species[base],...options});
species.push(
  profile(1,{tiers:16,arms:7,spread:.95,rise:.22,length:.078,core:.60,colors:['#183d35','#69988a','#bcd6ca']}),
  profile(0,{tiers:19,arms:6,spread:.82,rise:.11,length:.055,colors:['#102f25','#3d7655','#9fbb8a']}),
  profile(0,{tiers:16,arms:8,spread:1.08,rise:.035,length:.092,width:.0045,colors:['#153b24','#518d48','#bad38b']}),
  profile(0,{tiers:18,arms:7,spread:.96,length:.065,rise:.09,colors:['#204338','#709b80','#d0dfcc']}),
  profile(1,{tiers:20,arms:6,spread:.78,length:.048,rise:.19,colors:['#183e34','#608f77','#b7cfba']}),
  profile(3,{tiers:17,arms:7,spread:.90,length:.042,width:.0041,rows:4,rise:.08,colors:['#234b43','#669d92','#adcac0']}),
  profile(2,{tiers:20,arms:6,spread:.74,droop:.17,length:.050,colors:['#173c37','#608e91','#bed2cb']}),
  profile(3,{tiers:18,arms:7,spread:.88,length:.046,rows:3,colors:['#345047','#85a591','#c5d7c7']}),
  profile(3,{tiers:16,arms:6,spread:.92,droop:.065,length:.057,width:.0031,colors:['#34595a','#86afb2','#d4e5df']}),
  profile(2,{tiers:16,arms:8,spread:1.09,rise:.09,droop:.08,length:.076,colors:['#16483b','#569583','#b6d5ae']}),
  profile(2,{tiers:20,arms:6,spread:.86,length:.034,width:.0031,droop:.055,colors:['#0f3027','#356b48','#8eae78']}),
  profile(4,{tiers:13,arms:6,spread:1.08,length:.158,curl:-.022,rise:.14,colors:['#354f2c','#87a566','#d2cf95']}),
  profile(4,{tiers:14,arms:7,spread:1.02,length:.19,width:.0033,curl:-.009,rise:.08,colors:['#193626','#527348','#a4af76']}),
  profile(5,{tiers:16,arms:6,spread:.87,length:.103,curl:-.012,rows:5,droop:.025,colors:['#2e4d38','#769578','#b8c6a2']}),
  profile(4,{tiers:19,arms:5,spread:.71,length:.109,curl:-.017,rise:.18,colors:['#264529','#769452','#becb83']}),
  profile(0,{tiers:16,arms:7,spread:1.04,length:.070,width:.0031,droop:.07,curl:-.012,colors:['#274333','#69916d','#b1c58f']}),
  profile(0,{tiers:17,arms:6,spread:.94,length:.041,width:.0029,droop:.20,rise:.01,colors:['#183d30','#578668','#a3bd8e']}),
  profile(5,{tiers:13,arms:7,spread:1.12,length:.115,rows:5,droop:.23,rise:.015,curl:-.046,colors:['#304c45','#7f9e90','#c5d5c1']})
);
export const TREE_SPECIES_COUNT = species.length;
const lightColors = [
  ['#ff9d36', '#ffca68', '#ffe2a3'], ['#84baff', '#c2eeff', '#f0fcff'],
  ['#ff676b', '#7ce6a1', '#ffde88'], ['#69f2b1', '#73d8ff', '#c495ff'],
  ['#ff8cc6', '#9d9bff', '#7ee5de', '#ffda80'], ['#f195a4', '#ffd0ba', '#f4e2bb'],
];
// Public ornament pack selection: the 12 labels mirror Rust `ORNAMENTS` and the
// installed `decor` studio. Packs 0..10 curate the catalog; pack 11 ("Kho 200 mẫu")
// mixes every model in `TREE_ORNAMENTS` deterministically.
export const TREE_ORNAMENT_PACKS = Object.freeze([
  'Noël cổ điển', 'Ngọc trai', 'Kẹo ngọt', 'Pha lê', 'Sao trời', 'Quả rừng',
  'Tinh giản', 'Vườn kẹo ngọt', 'Rừng nhỏ', 'Biển băng', 'Cực quang', 'Kho 200 mẫu',
]);

const ORNAMENT_PALETTE = {
  red: '#d63a4a', crimson: '#b3283e', scarlet: '#e2553f', rose: '#e98aa4', blush: '#f4b8c4', pink: '#f7c6d8',
  gold: '#e8b54a', amber: '#f0c36a', honey: '#d99a3a', copper: '#c9753f', bronze: '#b08a52',
  cream: '#f5ead6', ivory: '#efe4cd', linen: '#e3d5bd', pearl: '#f1ece2',
  teal: '#3fa89b', mint: '#7fd6b8', emerald: '#2f8f62', pine: '#2c6e52', sage: '#9bb59a', moss: '#7c9a6a',
  ice: '#a9dcec', sky: '#8ec9ee', frost: '#d9eef6', cobalt: '#4d7fc9', navy: '#31507f',
  violet: '#8a6fd1', plum: '#7a4a8f', lilac: '#c3a8ea', lavender: '#b7a9e8',
  brown: '#9a6a45', wood: '#b98a5e', coffee: '#6f4a33', chestnut: '#8a4f34',
  night: '#3a3550', charcoal: '#4b4658', snow: '#f4f7f8', polar: '#e2edf2', orange: '#ee8a3d', rust: '#c65a33',
  jade: '#4bb59a', aqua: '#5fd0c4', magenta: '#c85a9a',
};

// [kind, Vietnamese name, main palette key, accent palette key, optional size multiplier]
const ORNAMENT_SPECS = [
  [ // 0 — Noël cổ điển (20)
    ['bauble', 'Châu đỏ cổ điển', 'red', 'gold'], ['bauble', 'Châu vàng ấm', 'gold', 'crimson'],
    ['bauble', 'Châu xanh thông', 'pine', 'crimson'], ['teardrop', 'Giọt lệ đỏ', 'crimson', 'gold'],
    ['teardrop', 'Giọt lệ vàng', 'gold', 'red'], ['bell', 'Chuông đồng đỏ', 'red', 'gold'],
    ['bell', 'Chuông vàng mật', 'gold', 'crimson'], ['star', 'Ngôi sao vàng', 'gold', 'red'],
    ['star', 'Sao bạc cổ điển', 'ivory', 'gold'], ['giftbox', 'Hộp quà nhung đỏ', 'red', 'gold'],
    ['giftbox', 'Hộp quà xanh thông', 'emerald', 'gold'], ['candycane', 'Gậy kẹo tuyết', 'cream', 'red'],
    ['swirl', 'Châu xoắn ốc đỏ', 'red', 'gold'], ['swirl', 'Châu xoắn ốc xanh', 'emerald', 'gold'],
    ['drum', 'Trống đồng Noel', 'red', 'gold'], ['horn', 'Kèn đồng nhỏ', 'gold', 'red'],
    ['lantern', 'Đèn lồng đỏ', 'red', 'gold'], ['berry', 'Chùm berry đỏ', 'crimson', 'pine'],
    ['pinecone', 'Quả thông vàng nâu', 'brown', 'gold'], ['heart', 'Trái tim nhung đỏ', 'red', 'gold'],
  ],
  [ // 1 — Ngọc trai (18)
    ['bauble', 'Ngọc trai trắng', 'pearl', 'gold'], ['bauble', 'Ngọc trai hồng phấn', 'blush', 'gold'],
    ['bauble', 'Ngọc trai xanh băng', 'ice', 'frost'], ['teardrop', 'Giọt ngọc trai', 'pearl', 'gold'],
    ['teardrop', 'Giọt ngọc hồng', 'rose', 'gold'], ['finial', 'Chóp ngọc trai', 'pearl', 'gold'],
    ['finial', 'Chóp ngọc bạc', 'frost', 'ice'], ['swirl', 'Châu ngọc xoắn', 'pearl', 'blush'],
    ['heart', 'Tim ngọc trai', 'blush', 'gold'], ['bauble', 'Châu ngọc ánh kim', 'cream', 'amber'],
    ['bell', 'Chuông ngọc trai', 'pearl', 'gold'], ['bauble', 'Châu ngọc sữa', 'ivory', 'amber'],
    ['teardrop', 'Giọt sữa', 'cream', 'gold'], ['diamond', 'Kim cương ngọc', 'frost', 'ice'],
    ['bauble', 'Châu ngọc xanh biển', 'ice', 'gold'], ['finial', 'Chóp ngọc hồng', 'blush', 'rose'],
    ['swirl', 'Châu ngọc bạc', 'frost', 'sky'], ['teardrop', 'Giọt ngọc lam', 'sky', 'frost'],
  ],
  [ // 2 — Kẹo ngọt (20)
    ['candycane', 'Gậy kẹo đỏ trắng', 'cream', 'red'], ['candycane', 'Gậy kẹo bạc hà', 'cream', 'mint'],
    ['candycane', 'Gậy kẹo dâu', 'cream', 'pink'], ['candy', 'Kẹo bọc đỏ', 'red', 'gold'],
    ['candy', 'Kẹo bọc xanh', 'mint', 'rose'], ['candy', 'Kẹo bọc vàng', 'gold', 'red'],
    ['candy', 'Kẹo bọc hồng', 'pink', 'violet'], ['gingerbread', 'Bánh gừng ông', 'brown', 'cream'],
    ['gingerbread', 'Bánh gừng bà', 'wood', 'red'], ['gingerbread', 'Bánh gừng nhỏ', 'chestnut', 'gold'],
    ['mushroom', 'Nấm kẹo đỏ', 'red', 'cream'], ['mushroom', 'Nấm kẹo hồng', 'rose', 'cream'],
    ['giftbox', 'Hộp kẹo sọc', 'pink', 'mint'], ['giftbox', 'Hộp kẹo bạc hà', 'mint', 'cream'],
    ['bauble', 'Châu kẹo xoáy', 'pink', 'red'], ['swirl', 'Châu kẹo bạc hà', 'mint', 'red'],
    ['heart', 'Tim kẹo dâu', 'pink', 'red'], ['drum', 'Trống kẹo', 'pink', 'gold'],
    ['bell', 'Chuông kẹo', 'mint', 'pink'], ['star', 'Sao kẹo', 'pink', 'gold'],
  ],
  [ // 3 — Pha lê (18)
    ['diamond', 'Kim cương băng', 'ice', 'frost'], ['diamond', 'Kim cương lam', 'sky', 'frost'],
    ['diamond', 'Kim cương tím', 'lilac', 'violet'], ['diamond', 'Kim cương hồng', 'blush', 'rose'],
    ['icicle', 'Cột băng dài', 'frost', 'sky'], ['icicle', 'Cột băng ngắn', 'ice', 'frost'],
    ['icicle', 'Cột băng xanh', 'sky', 'cobalt'], ['snowflake', 'Bông tuyết pha lê', 'frost', 'ice'],
    ['snowflake', 'Bông tuyết bạc', 'ivory', 'sky'], ['snowflake', 'Bông tuyết lam', 'ice', 'cobalt'],
    ['star', 'Sao pha lê', 'frost', 'sky'], ['bauble', 'Châu pha lê trong', 'frost', 'ice'],
    ['bauble', 'Châu pha lê xanh', 'ice', 'cobalt'], ['teardrop', 'Giọt băng', 'ice', 'frost'],
    ['finial', 'Chóp pha lê', 'frost', 'sky'], ['swirl', 'Châu pha lê xoáy', 'ice', 'frost'],
    ['lantern', 'Đèn băng', 'frost', 'sky'], ['bell', 'Chuông pha lê', 'ice', 'frost'],
  ],
  [ // 4 — Sao trời (18)
    ['star', 'Sao vàng may mắn', 'gold', 'amber'], ['star', 'Sao bạc lấp lánh', 'ivory', 'gold'],
    ['star', 'Sao hồng mơ', 'blush', 'gold'], ['crescent', 'Trăng non vàng', 'gold', 'ivory'],
    ['crescent', 'Trăng non bạc', 'frost', 'sky'], ['crescent', 'Trăng non hồng', 'blush', 'gold'],
    ['snowflake', 'Sao tuyết vàng', 'gold', 'amber'], ['snowflake', 'Sao tuyết bạc', 'ivory', 'sky'],
    ['lantern', 'Đèn sao vàng', 'gold', 'amber'], ['lantern', 'Đèn sao bạc', 'frost', 'ice'],
    ['bauble', 'Châu sao vàng', 'gold', 'amber'], ['bauble', 'Châu sao hồng', 'blush', 'gold'],
    ['finial', 'Chóp sao vàng', 'gold', 'amber'], ['finial', 'Chóp sao bạc', 'ivory', 'gold'],
    ['teardrop', 'Giọt sao vàng', 'gold', 'amber'], ['teardrop', 'Giọt sao hồng', 'rose', 'gold'],
    ['candy', 'Kẹo sao vàng', 'gold', 'amber'], ['swirl', 'Châu sao xoáy', 'gold', 'ivory'],
  ],
  [ // 5 — Quả rừng (20)
    ['pinecone', 'Quả thông nâu', 'brown', 'gold'], ['pinecone', 'Quả thông xanh', 'moss', 'gold'],
    ['pinecone', 'Quả thông đỏ nâu', 'chestnut', 'amber'], ['acorn', 'Hạt dẻ vàng', 'gold', 'brown'],
    ['acorn', 'Hạt dẻ nâu', 'wood', 'chestnut'], ['acorn', 'Hạt dẻ xanh', 'moss', 'brown'],
    ['mushroom', 'Nấm rừng đỏ', 'red', 'cream'], ['mushroom', 'Nấm rừng nâu', 'rust', 'cream'],
    ['berry', 'Chùm berry rừng', 'crimson', 'moss'], ['berry', 'Chùm berry tím', 'plum', 'violet'],
    ['berry', 'Chùm berry vàng', 'amber', 'moss'], ['owl', 'Cú nâu nhỏ', 'brown', 'cream'],
    ['owl', 'Cú xám bạc', 'charcoal', 'cream'], ['owl', 'Cú vàng rơm', 'amber', 'brown'],
    ['fox', 'Cáo cam nhỏ', 'orange', 'cream'], ['fox', 'Cáo đỏ rừng', 'rust', 'cream'],
    ['bear', 'Gấu nâu nhỏ', 'brown', 'amber'], ['bear', 'Gấu nâu mật', 'chestnut', 'gold'],
    ['reindeer', 'Tuần lộc nâu', 'brown', 'gold'], ['pinecone', 'Quả thông phủ tuyết', 'frost', 'brown'],
  ],
  [ // 6 — Tinh giản (16)
    ['bauble', 'Châu xanh xô thơm', 'sage', 'linen'], ['bauble', 'Châu kem mộc', 'linen', 'sage'],
    ['bauble', 'Châu xanh rêu', 'moss', 'cream'], ['teardrop', 'Giọt xô thơm', 'sage', 'linen'],
    ['teardrop', 'Giọt kem', 'linen', 'amber'], ['finial', 'Chóp xanh rêu', 'moss', 'gold'],
    ['finial', 'Chóp kem', 'cream', 'sage'], ['icicle', 'Cột băng mảnh', 'frost', 'ice'],
    ['snowflake', 'Bông tuyết mảnh', 'ivory', 'ice'], ['star', 'Sao nhỏ mộc', 'linen', 'gold'],
    ['heart', 'Tim xô thơm', 'sage', 'cream'], ['diamond', 'Kim cương mờ', 'frost', 'sage'],
    ['bell', 'Chuông nhỏ mộc', 'linen', 'gold'], ['bauble', 'Châu bạc mờ', 'pearl', 'sage'],
    ['swirl', 'Châu xoáy mộc', 'sage', 'linen'], ['teardrop', 'Giọt bạc mờ', 'pearl', 'ice'],
  ],
  [ // 7 — Vườn kẹo ngọt (20)
    ['candycane', 'Kẹo gậy dâu tây', 'cream', 'rose'], ['candycane', 'Kẹo gậy chanh', 'cream', 'mint'],
    ['candy', 'Kẹo dâu sọc', 'pink', 'red'], ['candy', 'Kẹo chanh mát', 'mint', 'gold'],
    ['candy', 'Kẹo nho tím', 'lilac', 'violet'], ['candy', 'Kẹo cam ngọt', 'orange', 'gold'],
    ['gingerbread', 'Người bánh gừng vui', 'brown', 'pink'], ['gingerbread', 'Người bánh gừng nhỏ', 'wood', 'mint'],
    ['gingerbread', 'Bánh gừng quàng khăn', 'chestnut', 'rose'], ['mushroom', 'Nấm đường hồng', 'pink', 'cream'],
    ['mushroom', 'Nấm đường tím', 'lilac', 'cream'], ['mushroom', 'Nấm đường xanh', 'mint', 'cream'],
    ['giftbox', 'Hộp kẹo dâu', 'pink', 'red'], ['giftbox', 'Hộp kẹo chanh', 'mint', 'gold'],
    ['giftbox', 'Hộp kẹo nho', 'lilac', 'violet'], ['berry', 'Chùm kẹo dâu', 'rose', 'mint'],
    ['heart', 'Tim kẹo hồng', 'pink', 'rose'], ['swirl', 'Châu kẹo dâu xoáy', 'pink', 'cream'],
    ['drum', 'Trống kẹo hồng', 'rose', 'gold'], ['horn', 'Kèn kẹo', 'gold', 'rose'],
  ],
  [ // 8 — Rừng nhỏ (20)
    ['fox', 'Cáo nhỏ tinh nghịch', 'orange', 'cream'], ['fox', 'Cáo tuyết', 'snow', 'ice'],
    ['bear', 'Gấu nâu ngủ đông', 'brown', 'cream'], ['bear', 'Gấu trắng Bắc Cực', 'snow', 'ice'],
    ['bear', 'Gấu mật ong', 'amber', 'brown'], ['owl', 'Cú mắt tròn', 'brown', 'cream'],
    ['owl', 'Cú tuyết', 'snow', 'ice'], ['owl', 'Cú đêm tím', 'plum', 'lilac'],
    ['penguin', 'Cánh cụt hoàng đế', 'night', 'amber'], ['penguin', 'Cánh cụt bé', 'navy', 'amber'],
    ['penguin', 'Cánh cụt vui', 'charcoal', 'orange'], ['reindeer', 'Tuần lộc mũi đỏ', 'brown', 'red'],
    ['reindeer', 'Tuần lộc tuyết', 'frost', 'ice'], ['snowman', 'Người tuyết nhỏ', 'snow', 'orange'],
    ['snowman', 'Người tuyết quàng khăn', 'snow', 'red'], ['mushroom', 'Nấm rừng đốm trắng', 'red', 'cream'],
    ['acorn', 'Hạt dẻ nhỏ', 'wood', 'amber'], ['pinecone', 'Quả thông rừng', 'brown', 'moss'],
    ['train', 'Tàu gỗ nhỏ', 'red', 'gold'], ['drum', 'Trống gỗ rừng', 'wood', 'cream'],
  ],
  [ // 9 — Biển băng (16)
    ['penguin', 'Cánh cụt băng', 'sky', 'amber'], ['penguin', 'Cánh cụt biển', 'ice', 'orange'],
    ['snowflake', 'Tuyết biển bạc', 'frost', 'sky'], ['snowflake', 'Tuyết biển lam', 'ice', 'cobalt'],
    ['icicle', 'Cột băng biển', 'ice', 'frost'], ['icicle', 'Cột băng trong', 'frost', 'sky'],
    ['diamond', 'Kim cương nước', 'sky', 'frost'], ['diamond', 'Kim cương bọt biển', 'frost', 'ice'],
    ['star', 'Sao hải âu', 'ivory', 'sky'], ['teardrop', 'Giọt sóng xanh', 'aqua', 'frost'],
    ['bauble', 'Châu sóng biển', 'aqua', 'ice'], ['bauble', 'Châu bọt biển', 'frost', 'sky'],
    ['finial', 'Chóp băng giá', 'ice', 'frost'], ['bauble', 'Châu san hô', 'rose', 'gold'],
    ['swirl', 'Châu xoáy đại dương', 'cobalt', 'frost'], ['lantern', 'Đèn hải đăng', 'sky', 'gold'],
  ],
  [ // 10 — Cực quang (14)
    ['swirl', 'Châu cực quang lục', 'mint', 'violet'], ['swirl', 'Châu cực quang tím', 'violet', 'mint'],
    ['bauble', 'Châu cực quang lam', 'aqua', 'violet'], ['bauble', 'Châu cực quang hồng', 'magenta', 'aqua'],
    ['teardrop', 'Giọt cực quang', 'mint', 'violet'], ['teardrop', 'Giọt cực quang tím', 'violet', 'aqua'],
    ['star', 'Sao cực quang', 'mint', 'violet'], ['crescent', 'Trăng cực quang', 'lilac', 'aqua'],
    ['snowflake', 'Tuyết cực quang', 'aqua', 'violet'], ['diamond', 'Kim cương cực quang', 'aqua', 'violet'],
    ['finial', 'Chóp cực quang', 'mint', 'violet'], ['heart', 'Tim cực quang', 'magenta', 'violet'],
    ['candy', 'Kẹo cực quang', 'aqua', 'violet'], ['lantern', 'Đèn cực quang', 'mint', 'violet'],
  ],
];

export const TREE_ORNAMENTS = Object.freeze(ORNAMENT_SPECS.flatMap((list, pack) => list.map(([kind, name, color, accent, size], variant) => Object.freeze({
  id: `orn-${String(ORNAMENT_SPECS.slice(0, pack).reduce((n, l) => n + l.length, 0) + variant).padStart(3, '0')}`,
  name, pack, kind, color: ORNAMENT_PALETTE[color], accent: ORNAMENT_PALETTE[accent], size: size || 1, variant,
}))));

// Kept as a 12-entry palette table so any `design.ornaments` index resolves to colours.
const ornamentColors = TREE_ORNAMENT_PACKS.map((_, pack) => {
  const pool = TREE_ORNAMENTS.filter(entry => entry.pack === Math.min(pack, ORNAMENT_SPECS.length - 1));
  return [pool[0], pool[Math.floor(pool.length / 3)], pool[Math.floor(pool.length * 2 / 3)]].map(entry => entry.color);
});
const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255);
const mix = (a, b, t) => a.map((n, i) => n + (b[i] - n) * t);
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = x => x * x * (3 - 2 * x);
const random = i => { const n = Math.sin(i * 127.1 + 311.7) * 43758.5453123; return n - Math.floor(n); };
const unpack = raw => {
  const f = raw.split('~');
  return { shape: +f[1], foliage: +f[2], density: +f[3], lights: +f[4], motion: +f[5],
    brightness: +f[6], ornaments: +f[7], count: +f[8], garland: +f[9], topper: +f[10],
    base: +f[11], snow: f[12] === '1', name: decodeURIComponent(f[13]), species: +(f[14] || 0),
    theme: +f[16]||0, accents: +f[17]||0, frost: f[18]==='1', skirt: +f[19]||0 };
};

let buildBotanical, projectGifts;
export function installBotanical(build, project) { buildBotanical = build; projectGifts = project; }

const plus = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const minus = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const times = (a, n) => [a[0] * n, a[1] * n, a[2] * n];
const cross = (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
const unit = a => times(a, 1 / (Math.hypot(...a) || 1));


function meshBuilder(recordFaces = false) {
  // 20-byte vertices: float position, byte normal/color, density rank and stage/shade.
  // Canvas2D records only the large surfaces, not every triangle of every needle.
  let storage = new ArrayBuffer((recordFaces?512:8192)*1024), floats = new Float32Array(storage), bytes = new Uint8Array(storage), signed = new Int8Array(storage), used = 0;
  const faces = [];
  let pivotY = null;
  // Layer 3 has no density slider. Its spare byte stores the vertical distance
  // to the hanging point so that the string stays pinned as the weight swings.
  const arm = p => Math.round(clamp((pivotY-p[1])*750,0,150));
  function vertex(p, n, c, rank, shade, stage) {
    if (used+20>storage.byteLength) {
      const next=new ArrayBuffer(storage.byteLength*2);new Uint8Array(next).set(bytes);storage=next;
      floats=new Float32Array(storage);bytes=new Uint8Array(storage);signed=new Int8Array(storage);
    }
    const f=used/4;
    floats[f]=p[0];floats[f+1]=p[1];floats[f+2]=p[2];
    signed[used+12]=Math.round(n[0]*127);signed[used+13]=Math.round(n[1]*127);signed[used+14]=Math.round(n[2]*127);
    bytes[used+15]=Math.round(clamp(c[0])*255);bytes[used+16]=Math.round(clamp(c[1])*255);bytes[used+17]=Math.round(clamp(c[2])*255);
    bytes[used+18]=stage===3 && pivotY!==null ? arm(p) : rank;
    bytes[used+19]=stage*32+Math.round(clamp(shade)*31);used+=20;
  }
  function triangle(a, b, c, ca, cb, cc, rank = 0, shade = 1, normal = null, stage = rank ? 1 : 0, capture = recordFaces, center = null) {
    if(pivotY!==null && stage===3) rank=pivotY;
    normal ||= unit(cross(minus(b, a), minus(c, a)));
    if (center) {
      vertex(a, unit(minus(a,center)), ca, rank, shade, stage);
      vertex(b, unit(minus(b,center)), cb, rank, shade, stage);
      vertex(c, unit(minus(c,center)), cc, rank, shade, stage);
    } else {
      vertex(a, normal, ca, rank, shade, stage); vertex(b, normal, cb, rank, shade, stage); vertex(c, normal, cc, rank, shade, stage);
    }
    if (capture) faces.push(...a, ...b, ...c, ...ca.map((v,i)=>(v+cb[i]+cc[i])/3), ...normal, rank, shade, stage);
  }
  function tube(a, b, ra, rb, color, sides = 8, stage = 0) {
    const dir = unit(minus(b, a)), side = unit(cross(dir, Math.abs(dir[1]) > .95 ? [1,0,0] : [0,1,0]));
    const up = unit(cross(side, dir));
    for (let i = 0; i < sides; i++) {
      const r0 = plus(times(side, Math.cos(i / sides * TAU)), times(up, Math.sin(i / sides * TAU)));
      const r1 = plus(times(side, Math.cos((i+1) / sides * TAU)), times(up, Math.sin((i+1) / sides * TAU)));
      const p = plus(a, times(r0, ra)), q = plus(a, times(r1, ra)), r = plus(b, times(r0, rb)), t = plus(b, times(r1, rb));
      const tint = times(color, .92 + .12 * random(i + a[1]*100));
      triangle(p, q, r, tint, tint, tint, 0, 1, unit(plus(r0,r1)), stage);
      triangle(q, t, r, tint, tint, tint, 0, 1, unit(plus(r0,r1)), stage);
    }
  }
  function sphere(center, radii, color, stage, sides = 12, rings = 8) {
    const point = (a,b) => plus(center,[Math.sin(b)*Math.sin(a)*radii[0],Math.cos(b)*radii[1],Math.sin(b)*Math.cos(a)*radii[2]]);
    for (let j=0;j<rings;j++) for (let i=0;i<sides;i++) {
      const a=i/sides*TAU,b=(i+1)/sides*TAU,c=j/rings*Math.PI,e=(j+1)/rings*Math.PI;
      const p=point(a,c),q=point(b,c),r=point(a,e),t=point(b,e),normal=unit(minus(mix(p,t,.5),center));
      // Interpolate the normals of round baubles and soft snow caps, preserving cut crystal facets.
      const round = (stage===3 || stage===5) && rings>2 ? center : null;
      if (j) triangle(p,r,q,color,color,color,0,1,normal,stage,recordFaces,round);
      if (j<rings-1) triangle(q,r,t,color,color,color,0,1,normal,stage,recordFaces,round);
    }
  }
  return { triangle, tube, sphere, faces, hang:y=>{pivotY=y;}, finish: () => bytes.slice(0,used) };
}

function botanicalGeometry(d, detail = 1) {
  const s = species[d.species], colors = (d.foliage === 0 ? s.colors : palettes[d.foliage]).map(rgb);
  const family = ['flat','radial','bundle'].indexOf(s.kind);
  const traits = new Float64Array([s.tiers,s.arms,s.spread,s.rise,s.droop,detail,d.species,
    s.pairs,s.length,s.width,s.rows,s.curl,s.blunt,family,s.core,Number(!!d.frost),...colors.flat()]);
  const [mesh,faces,needles,wood,anchors,branches] = buildBotanical(d.shape,traits);
  const hangers = Array.from({length:6},(_,i)=>{
    const [x,y,z,angle,level,arm] = anchors.subarray(i*6,i*6+6);
    return {anchor:[x,y,z],angle,level,arm};
  });
  return {mesh,faces,needles,wood,branches,hangers,anchors,surface:canopySurface(needles)};
}

// Map the actual canopy by height and azimuth once per tree. Use only needles
// present at minimum density so adjusting the slider never dislodges a strand.
function canopySurface(needles) {
  const cols=48, rows=54, step=CROWN_HEIGHT/rows;
  const index=(i,j)=>clamp(j,0,rows)*cols+((i%cols)+cols)%cols;
  const tips=new Float32Array(cols*(rows+1));
  const clusters=Array.from({length:tips.length},()=>[]);
  for (let k=0;k<needles.length;k+=12) {
    if (needles[k+11]>153) continue;
    const x=needles[k+3], y=needles[k+4], z=needles[k+5];
    const cell=index(Math.round(Math.atan2(x,z)*cols/TAU),Math.round((CROWN_TOP-y)/step));
    clusters[cell].push(k+3);
    tips[cell]=Math.max(tips[cell],Math.hypot(x,z));
  }
  // Span narrow gaps between shoots, then soften corners so the ribbon drapes.
  const wrap=new Float32Array(tips.length);
  for (let j=0;j<=rows;j++) for (let i=0;i<cols;i++) {
    let reach=0;
    for (let v=-3;v<=3;v++) for (let u=-2;u<=2;u++) {
      const r=tips[index(i+u,j+v)];
      reach=Math.max(reach,r-.83*Math.hypot(v*step,u*r*TAU/cols));
    }
    wrap[index(i,j)]=reach;
  }
  function radiusAt(angle,y) {
    const x=angle*cols/TAU, h=clamp((CROWN_TOP-y)/step,0,rows);
    const i=Math.floor(x), j=Math.floor(h), f=x-i, g=h-j;
    const row=k=>wrap[index(i,k)]*(1-f)+wrap[index(i+1,k)]*f;
    return row(j)*(1-g)+row(j+1)*g;
  }
  // A radial envelope alone can bridge empty space below a branch. Pull the
  // strand toward nearby tips in all three dimensions, keeping some slack.
  function support(angle,y) {
    const r=(radiusAt(angle-.10,y)+2*radiusAt(angle,y)+radiusAt(angle+.10,y))*.25;
    const x=Math.sin(angle)*r, z=Math.cos(angle)*r;
    const i=Math.round(angle*cols/TAU), j=Math.round((CROWN_TOP-y)/step);
    let best=Infinity, nearest=-1;
    for(let v=-3;v<=3;v++) for(let u=-2;u<=2;u++) {
      for(const k of clusters[index(i+u,j+v)]) {
        const dist=(needles[k]-x)**2+(needles[k+1]-y)**2+(needles[k+2]-z)**2;
        if(dist<best) { best=dist; nearest=k; }
      }
    }
    if (nearest<0) return [x,y,z];
    // Limit tangential drift so adjacent anchors cannot swap along the ribbon.
    const tip=needles.subarray(nearest,nearest+3);
    const delta=Math.atan2(tip[0]*z-tip[2]*x,tip[0]*x+tip[2]*z);
    const a=angle+clamp(delta*.65,-.03,.03);
    const reach=r*.35+Math.hypot(tip[0],tip[2])*.65;
    return [Math.sin(a)*reach,y*.35+tip[1]*.65,Math.cos(a)*reach];
  }
  return {radiusAt,support};
}

// The spiral tree has only two arms per tier. Follow their pitch and sag.
function strand(d,surface,t,lights) {
  const spiral=d.shape===3;
  const turns=spiral ? SPIRAL_TURNS : lights ? 5.65 : 3.4;
  const a=t*TAU*turns+(spiral ? (lights ? .09 : .31) : lights ? .7 : -.9);
  const sag=spiral ? (.09+species[d.species].droop)*t-.45*species[d.species].rise+(lights ? 0 : .045)
    : lights ? .034*Math.cos(3*a+.5)+.016*Math.sin(7*a) : .03+(.035+.055*t)*Math.cos(2*a-.7);
  const y=CROWN_TOP-t*CROWN_HEIGHT-sag;
  return surface.support(a,y);
}

const LED_COUNT = 156;
function socketOffset(x,z) {
  const scale=.006/Math.max(.1,Math.hypot(x,z));
  return [x*scale,0,z*scale];
}
function lightStrand(d,surface) {
  if (d.lights===6) return [];
  return Array.from({length:LED_COUNT-1},(_,i)=>strand(d,surface,.045+.88*(i/(LED_COUNT-2))**.76,true));
}

// Bake a small light volume once when the cable moves. Adjacent depth slices
// sit side-by-side in a WebGL 1 texture. Every bulb contributes a tight core
// and a soft halo so nearby surfaces pick up a warm/cool pool of light.
function lightVolume(d,wire) {
  const pixels=new Uint8Array(32*32*32*4);
  if (!wire.length) return pixels;
  const colors=lightColors[d.lights].map(rgb);
  wire.forEach(([x,y,z],i)=>{
    const cx=16+12*x, cy=16+10*y, cz=16+12*z, color=colors[i%colors.length];
    const x1=Math.min(31,Math.floor(cx)+3), y1=Math.min(31,Math.floor(cy)+3), z1=Math.min(31,Math.floor(cz)+3);
    for(let k=Math.max(0,Math.floor(cz)-3);k<=z1;k++)
      for(let j=Math.max(0,Math.floor(cy)-3);j<=y1;j++)
        for(let h=Math.max(0,Math.floor(cx)-3);h<=x1;h++) {
          const d2=(h-cx)**2+(j-cy)**2+(k-cz)**2;
          const core=Math.max(0,1-d2/5), halo=Math.max(0,1-d2/18);
          const power=150*core*core+15*halo*halo;
          if(power<=0) continue;
          const p=4*(h+k*32+j*1024);
          for(let c=0;c<3;c++) pixels[p+c]=Math.min(255,pixels[p+c]+power*color[c]);
        }
  });
  return pixels;
}

function addAccents(mesh,d,surface) {
  const kinds=Array.from({length:10},(_,i)=>i).filter(i=>d.accents & (1<<i));
  if(!kinds.length) return;
  const gold=rgb('#ffca62'), cream=rgb('#fff3d6'), red=rgb('#d12b45'), brown=rgb('#ab582b'), ink=rgb('#452327');
  const count=Math.max(kinds.length*(kinds.includes(3)?3:2),12);
  for(let i=0;i<count;i++) {
    const kind=kinds[i%kinds.length], t=.19+.69*(i+.5)/count;
    const angle=d.shape===3 ? t*TAU*SPIRAL_TURNS+.12 : i*2.399963+1.46;
    const root=surface.support(angle,CROWN_TOP-CROWN_HEIGHT*t);
    mesh.hang(root[1]);
    const size=(d.shape===1?.052:.063)*(.75+t*.5);
    const side=Math.cos(angle), front=Math.sin(angle);
    const pos=([x,y,z=0])=>plus(root,times([x*side+z*front,y-1.52,z*side-x*front],size));
    const ball=(p,r,c,segments=8)=>mesh.sphere(pos(p),times(Array.isArray(r)?r:[r,r,r],size),c,3,segments,5);
    const line=(a,b,r,c,end=r)=>mesh.tube(pos(a),pos(b),r*size,end*size,c,7,3);
    const tri=(a,b,c,color)=>mesh.triangle(pos(a),pos(b),pos(c),color,color,color,0,1,null,3);
    const rect=(x,y,w,h,c,z=.65)=>{
      tri([x,y,z],[x+w,y,z],[x,y+h,z],c);tri([x+w,y,z],[x+w,y+h,z],[x,y+h,z],c);
    };
    line([0,1.52],[0,.36,.43],.038,gold);
    const signs=[-1,1];
    switch(kind) {
      case 0: {
        const velvet=d.theme===1?rgb('#ff98b1'):d.theme===2?cream:red;
        for(const s of signs) {
          line([0,.06,.5],[s*.76,.21,.5],.12,velvet,.43);
          line([0,.06,.64],[s*.68,.31,.78],.038,mix(velvet,cream,.35));
          for(const tail of [.2,.67]) tri([0,.1,.48],[s*tail,-.94,.56],[s*.41,-.7,.58],velvet);
        }
        ball([0,.06,.77],.24,velvet);break;
      }
      case 1:
        ball([0,.22,.5],.47,gold);line([0,.22,.5],[0,-.44,.5],.46,gold,.63);
        line([0,-.44,.5],[0,-.53,.5],.7,cream);ball([0,-.59,.5],.2,brown);break;
      case 2:
        for(let j=0;j<6;j++) {
          const point=(r,off=0)=>[Math.cos(j*TAU/6+off)*r,Math.sin(j*TAU/6+off)*r,.5];
          line(point(0),point(.9),.055,cream);
          for(const s of signs) line(point(.44),point(.72,s*.34),.047,rgb('#8ce5ff'));
        }
        ball([0,0,.52],.2,cream,5);break;
      case 3: {
        const variant=Math.floor(i/kinds.length)%3;
        if(variant===0) {
          ball([0,.5,.52],.36,brown);ball([0,-.16,.5],.43,brown);
          for(const s of signs){
            line([0,0,.5],[s*.73,.12,.5],.16,brown);line([0,-.31,.5],[s*.42,-.84,.5],.19,brown);
            ball([s*.13,.54,.87],.05,cream);
          }
          for(const y of [0,-.25]) ball([0,y,.95],.08,red);
        } else if(variant===1) {
          rect(-.58,-.65,1.16,1,brown);tri([-.76,.33,.65],[0,.9,.65],[.76,.33,.65],brown);
          for(const s of signs) line([0,.9,.7],[s*.77,.3,.7],.08,cream);
          rect(-.21,-.65,.42,.66,cream,.7);
        } else {
          for(const s of signs)ball([s*.32,.26,.57],.43,brown);
          tri([-.73,.21,.65],[0,-.77,.65],[.73,.21,.65],brown);
          for(const s of signs)line([s*.56,.04,.93],[0,-.59,.85],.045,cream);
        }break;
      }
      case 4:
        ball([0,-.42,.48],.5,brown);ball([0,.26,.52],.55,rgb('#e3a15e'));
        for(const s of signs){ball([s*.45,.61,.49],.24,brown);ball([s*.2,.34,1.05],.064,ink);ball([s*.42,-.63,.79],.21,brown);}
        ball([0,.1,1.04],.19,cream);ball([0,.13,1.2],.075,ink);
        line([0,.68,.54],[.44,1.11,.54],.46,red,.07);ball([.45,1.1,.6],.15,cream);break;
      case 5:
        line([0,-.7,.48],[0,.28,.48],.29,cream);line([0,.32,.5],[.06,1,.5],.18,gold,.012);
        ball([0,.46,.56],.17,gold);break;
      case 6:
        for(let j=0;j<5;j++) for(let k=0;k<5;k++) {
          const a=(k+j*.5)*TAU/5, r=.15+.18*Math.sin(j*.87);
          ball([r*Math.sin(a),.51-j*.29,.48+r*Math.cos(a)],[.24,.29,.23],j===0?cream:times(brown,1.25-.12*j),5);
        }break;
      case 7:
        for(const s of signs){line([0,.1,.42],[s*.84,.68,.4],.27,rgb('#439954'),.01);ball([s*.33,0,.51],.36,red);ball([s*.33-.09,.13,.83],.065,cream);}
        ball([0,-.42,.72],.34,red);break;
      case 8:
        for(const s of signs) for(let j=0;j<4;j++) {
          const end=[s*(1-j*.15),.88-j*.41,.51];
          line([0,-.25,.46],end,.24,cream,.035);line([0,-.19,.69],end,.031,gold);
        }break;
      case 9:
        rect(-.65,-.73,1.3,1.08,brown);rect(.36,.41,.19,.49,red);tri([-.88,.31,.68],[0,.94,.68],[.88,.31,.68],red);
        for(const s of signs) {line([0,.94,.74],[s*.88,.31,.74],.095,cream);rect(s*.27-.15,-.49,.3,.51,gold,.71);}
        rect(-.51,-.3,1.02,.055,ink,.74);break;
    }
  }
}

// One procedural mini ornament model. Local units are scaled by `s` (world
// radius, ~0.04), so every kind stays between roughly 60 and 330 triangles.
// 30 distinct shapes × colour/accent/variant combinations cover the 200 models.
function buildOrnament(mesh, e, center, s, star) {
  const col = rgb(e.color), acc = rgb(e.accent);
  const white = rgb('#fbf5e9'), ink = rgb('#2c2530'), leaf = rgb('#4f9458'), nose = rgb('#d8353f');
  const v = e.variant | 0;
  const P = (x, y, z = 0) => [center[0] + x * s, center[1] + y * s, center[2] + z * s];
  const ball = (x, y, z, r, c, sx = 1, sy = 1, sz = 1, seg = 8, rings = 5) =>
    mesh.sphere(P(x, y, z), [r * sx * s, r * sy * s, r * sz * s], c, 3, seg, rings);
  const rod = (a, b, ra, c, rb = ra, sides = 5) => mesh.tube(P(...a), P(...b), ra * s, rb * s, c, sides, 3);
  const tri = (a, b, c, color) => mesh.triangle(P(...a), P(...b), P(...c), color, color, color, 0, 1, null, 3);
  const quad = (a, b, c, d, color) => { tri(a, b, c, color); tri(a, c, d, color); };
  const box = (cx, cy, cz, w, h, d, front, side = times(front, .78), top = front, bottom = side) => {
    const x0 = cx - w / 2, x1 = cx + w / 2, y0 = cy - h / 2, y1 = cy + h / 2, z0 = cz - d / 2, z1 = cz + d / 2;
    quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], front);
    quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], side);
    quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], side);
    quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], side);
    quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], top);
    quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], bottom);
  };
  switch (e.kind) {
    case 'bauble': {
      ball(0, 0, 0, .93, col, 1, 1.02, 1, 9, 6);
      ball(0, .12, 0, .95, acc, 1, .14, 1, 9, 3);
      ball(0, -.42, 0, .82, acc, 1, .07, 1, 8, 3);
      if (v % 3 === 0) for (let j = 0; j < 6; j++) {
        const a = j / 6 * TAU + v * .37;
        ball(Math.cos(a) * .8, .46, Math.sin(a) * .8, .14, acc, 1, 1, 1, 5, 3);
      }
      ball(0, .93, 0, .2, acc, 1, .55, 1, 7, 4);
      break;
    }
    case 'teardrop': {
      ball(0, -.18, 0, .72, col, 1, 1.12, 1, 8, 5);
      rod([0, .42, 0], [0, 1.08, 0], .4, col, .06, 7);
      ball(0, .3, 0, .4, acc, 1, .16, 1, 7, 3);
      break;
    }
    case 'finial': {
      ball(0, -.38, 0, .6, col, 1, 1, 1, 8, 5);
      ball(0, .18, 0, .42, acc, 1, 1, 1, 7, 4);
      rod([0, .46, 0], [0, 1.12, 0], .3, col, .03, 7);
      ball(0, -.98, 0, .14, acc, 1, .8, 1, 5, 3);
      break;
    }
    case 'star': {
      star(P(0, 0, 0), s, col, 3);
      if (v % 2 === 0) star(P(0, 0, -.05), s * .55, acc, 3);
      ball(0, 0, .02, .21, acc, 1, 1, .55, 6, 3);
      break;
    }
    case 'snowflake': {
      for (let j = 0; j < 6; j++) {
        const a = j / 6 * TAU + (v % 2) * TAU / 12, c = Math.cos(a), sn = Math.sin(a);
        rod([c * .1, sn * .1, 0], [c * .96, sn * .96, 0], .075, col, .05, 4);
        for (const k of [.55, .78]) {
          const bx = c * k, by = sn * k;
          for (const t of [-1, 1]) {
            const b = a + t * .72;
            rod([bx, by, 0], [bx + Math.cos(b) * .25, by + Math.sin(b) * .25, 0], .055, col, .04, 4);
          }
        }
      }
      ball(0, 0, 0, .25, acc, 1, 1, .8, 7, 4);
      break;
    }
    case 'bell': {
      rod([0, .58, 0], [0, -.3, 0], .26, col, .58, 8);
      rod([0, -.3, 0], [0, -.58, 0], .62, col, .82, 8);
      ball(0, .2, 0, .34, acc, 1, .12, 1, 7, 3);
      ball(0, -.68, 0, .22, acc, 1, 1, 1, 7, 4);
      ball(0, .68, 0, .19, acc, 1, .8, 1, 6, 4);
      break;
    }
    case 'candycane': {
      const stripe = j => (j % 2 ? acc : col);
      let prev = [0, -1.02, 0];
      for (let j = 0; j < 6; j++) {
        const next = [0, -1.02 + (j + 1) * .23, 0];
        rod(prev, next, .14, stripe(j), .14, 6); prev = next;
      }
      for (let j = 0; j < 6; j++) {
        const a0 = Math.PI - j / 6 * Math.PI, a1 = Math.PI - (j + 1) / 6 * Math.PI;
        rod([.32 + Math.cos(a0) * .32, .36 + Math.sin(a0) * .32, 0], [.32 + Math.cos(a1) * .32, .36 + Math.sin(a1) * .32, 0], .14, stripe(j + 6), .14, 6);
      }
      break;
    }
    case 'giftbox': {
      const w = .86, h = .74, d = .86, side = times(col, .78);
      box(0, -.08, 0, w, h, d, col, side, times(col, .82), side);
      box(0, -.08, 0, .2, h + .02, d + .03, acc, times(acc, .8), acc, times(acc, .8));
      box(0, -.08, 0, w + .03, h + .02, .2, acc, times(acc, .82), times(acc, .92), times(acc, .8));
      box(0, .36, 0, w + .14, .18, d + .14, acc, times(acc, .78), times(acc, 1.06), times(acc, .74));
      ball(-.17, .55, 0, .2, acc, 1.15, .62, .85, 6, 4);
      ball(.17, .55, 0, .2, acc, 1.15, .62, .85, 6, 4);
      ball(0, .5, .04, .12, acc, 1, 1, 1, 6, 3);
      break;
    }
    case 'heart': {
      ball(-.34, .2, 0, .5, col, 1, 1, .78, 8, 5);
      ball(.34, .2, 0, .5, col, 1, 1, .78, 8, 5);
      rod([0, -.08, 0], [0, -1.0, 0], .64, col, .04, 8);
      ball(-.42, .38, .28, .14, acc, 1, 1, 1, 5, 3);
      break;
    }
    case 'crescent': {
      const start = .825, span = TAU - 1.65;
      let prev = null;
      for (let j = 0; j <= 9; j++) {
        const a = start + span * j / 9, p = [Math.cos(a) * .74, Math.sin(a) * .74, 0];
        if (prev) rod(prev, p, .3, col, .24, 6);
        prev = p;
      }
      star(P(.5, .02, .12), s * .34, acc, 3);
      ball(.3, -.34, 0, .15, acc, 1, 1, 1, 5, 3);
      break;
    }
    case 'mushroom': {
      rod([0, -.62, 0], [0, .12, 0], .34, white, .26, 7);
      ball(0, .16, 0, .62, times(acc, .88), 1, .22, 1, 8, 3);
      ball(0, .3, 0, .8, col, 1, .58, 1, 9, 5);
      for (const [dx, dy, dz] of [[0, .62, .44], [-.44, .48, .32], [.42, .46, .38]]) ball(dx, dy, dz, .17, v % 2 ? acc : white, 1, 1, 1, 5, 3);
      break;
    }
    case 'acorn': {
      ball(0, -.22, 0, .62, col, 1, 1.12, 1, 8, 5);
      rod([0, -.7, 0], [0, -1.04, 0], .26, col, .04, 6);
      ball(0, .34, 0, .68, acc, 1, .55, 1, 8, 4);
      ball(0, .62, 0, .5, acc, 1, .16, 1, 7, 3);
      rod([0, .6, 0], [0, 1.02, 0], .1, acc, .07, 5);
      break;
    }
    case 'pinecone': {
      const rows = [[.62, 1, .3], [.3, 3, .36], [-.08, 4, .38], [-.46, 3, .34], [-.82, 1, .28]];
      for (let j = 0; j < rows.length; j++) {
        const [y, n, r] = rows[j];
        for (let k = 0; k < n; k++) {
          const a = k / n * TAU + j * .65 + v * .2;
          ball(Math.cos(a) * r, y, Math.sin(a) * r, .34, j % 2 ? acc : col, 1, 1, 1, 6, 3);
        }
      }
      break;
    }
    case 'penguin': {
      ball(0, -.05, 0, .78, col, 1, 1.1, .92, 8, 5);
      ball(0, -.18, .34, .56, white, .88, 1.02, .66, 7, 4);
      for (const side of [-1, 1]) {
        ball(side * .26, .3, .56, .1, ink, 1, 1.15, 1, 5, 3);
        ball(side * .72, -.12, 0, .2, times(col, .74), .5, 1.25, .9, 5, 3);
        ball(side * .36, -.94, .3, .22, acc, 1.2, .5, 1.3, 5, 3);
      }
      ball(0, .14, .68, .13, acc, 1.25, .7, 1.1, 5, 3);
      break;
    }
    case 'owl': {
      ball(0, -.1, 0, .82, col, 1, 1.06, .88, 8, 5);
      ball(0, -.24, .3, .52, acc, .86, .94, .64, 7, 4);
      for (const side of [-1, 1]) {
        ball(side * .32, .26, .56, .28, white, 1, 1, .55, 6, 4);
        ball(side * .32, .26, .72, .1, ink, 1, 1, .8, 5, 3);
        rod([side * .42, .62, 0], [side * .66, 1.0, 0], .15, col, .03, 5);
        ball(side * .28, -.78, .18, .13, acc, 1, .6, 1.2, 5, 3);
      }
      ball(0, .04, .72, .11, acc, .9, 1.2, 1.1, 5, 3);
      break;
    }
    case 'fox': {
      ball(0, 0, 0, .8, col, 1, .88, .94, 8, 5);
      for (const side of [-1, 1]) {
        rod([side * .4, .46, 0], [side * .58, 1.0, -.02], .32, col, .04, 6);
        ball(side * .3, .18, .6, .09, ink, 1, 1.2, 1, 5, 3);
        ball(side * .44, -.16, .42, .2, acc, 1, .9, .8, 5, 3);
      }
      ball(0, -.3, .5, .36, white, 1, .72, 1.15, 7, 4);
      ball(0, -.24, .92, .13, ink, 1, .9, 1, 5, 3);
      break;
    }
    case 'bear': {
      ball(0, 0, 0, .82, col, 1, .94, .94, 8, 5);
      for (const side of [-1, 1]) {
        ball(side * .58, .66, 0, .3, col, 1, 1, .8, 6, 4);
        ball(side * .58, .66, .16, .16, acc, 1, 1, .7, 5, 3);
        ball(side * .31, .2, .68, .09, ink, 1, 1.15, 1, 5, 3);
      }
      ball(0, -.28, .56, .42, acc, 1, .76, .78, 7, 4);
      ball(0, -.16, .86, .13, ink, 1.1, .8, 1, 5, 3);
      break;
    }
    case 'train': {
      const metal = rgb('#3a3344');
      rod([-.72, .04, 0], [.54, .04, 0], .3, col, .3, 8);
      box(.38, .12, 0, .56, .64, .52, times(col, .82), times(col, .64), acc, times(col, .6));
      box(.38, .46, 0, .66, .1, .62, acc, times(acc, .8), acc, times(acc, .8));
      rod([-.16, .3, 0], [-.16, .82, 0], .13, acc, .2, 6);
      ball(-.16, .84, 0, .22, acc, 1, .35, 1, 6, 3);
      for (const x of [-.58, -.02, .46]) ball(x, -.36, .22, .22, metal, 1, 1, .5, 6, 3);
      ball(.66, .06, .2, .14, white, 1, 1, .6, 5, 3);
      box(0, -.34, 0, 1.42, .12, .5, metal, times(metal, .8), metal, times(metal, .8));
      break;
    }
    case 'drum': {
      rod([0, -.46, 0], [0, .46, 0], .6, col, .6, 9);
      rod([0, .46, 0], [0, .56, 0], .67, acc, .67, 9);
      rod([0, -.56, 0], [0, -.46, 0], .67, acc, .67, 9);
      for (let j = 0; j < 4; j++) {
        const x = -.42 + j * .22, z = Math.sqrt(Math.max(.02, .62 * .62 - x * x)) + .015;
        rod([x, -.42, z], [x + .11, .42, z - .02], .045, acc, .045, 4);
        rod([x + .11, .42, z - .02], [x + .22, -.42, z - .005], .045, acc, .045, 4);
      }
      ball(0, 0, .6, .2, acc, 1, 1, .45, 6, 3);
      break;
    }
    case 'horn': {
      rod([-.8, -.36, 0], [-.2, -.04, 0], .09, acc, .15, 6);
      rod([-.2, -.04, 0], [.42, .32, 0], .15, col, .56, 8);
      ball(.5, .37, 0, .64, acc, 1, .34, 1, 8, 4);
      ball(.5, .37, .06, .36, times(col, .55), 1, .32, 1, 7, 3);
      for (const x of [-.36, -.1]) {
        const y = -.2 + (x + .36) * .38;
        rod([x, y, .12], [x, y + .44, .12], .06, acc, .06, 5);
        ball(x, y + .48, .13, .1, acc, 1, 1, 1, 5, 3);
      }
      break;
    }
    case 'snowman': {
      ball(0, -.56, 0, .58, white, 1, .96, .96, 7, 5);
      ball(0, .1, 0, .43, white, 1, 1, .96, 7, 4);
      ball(0, .62, 0, .33, white, 1, 1, .96, 7, 4);
      rod([0, .88, 0], [0, 1.14, 0], .3, ink, .3, 8);
      box(0, .9, 0, .72, .08, .66, ink, times(ink, .8), ink, ink);
      rod([0, .64, .28], [0, .64, .78], .1, acc, .02, 5);
      for (const side of [-1, 1]) {
        ball(side * .13, .74, .27, .065, ink, 1, 1, 1, 5, 3);
        ball(side * .16, .12, .4, .06, ink, 1, 1, 1, 5, 3);
        ball(side * .17, -.12, .54, .06, ink, 1, 1, 1, 5, 3);
      }
      ball(0, .34, 0, .45, col, 1, .16, 1, 7, 3);
      rod([.3, .32, .2], [.5, .04, .24], .11, col, .09, 5);
      break;
    }
    case 'reindeer': {
      ball(0, -.06, 0, .68, col, 1, .92, .9, 8, 5);
      ball(0, -.36, .5, .36, acc, 1, .78, .95, 7, 4);
      ball(0, -.32, .86, .15, nose, 1, 1, .9, 5, 3);
      for (const side of [-1, 1]) {
        ball(side * .3, .2, .58, .08, ink, 1, 1.2, 1, 5, 3);
        rod([side * .5, .38, 0], [side * .74, .62, 0], .16, col, .06, 5);
        rod([side * .26, .52, -.05], [side * .42, 1.0, -.05], .09, acc, .06, 5);
        rod([side * .42, .84, -.05], [side * .74, 1.02, -.05], .07, acc, .04, 5);
        rod([side * .36, .72, -.05], [side * .06, .94, -.05], .07, acc, .04, 5);
      }
      break;
    }
    case 'stocking': {
      rod([0, .58, 0], [0, -.28, 0], .34, col, .33, 8);
      rod([0, -.28, 0], [.66, -.28, 0], .33, col, .3, 8);
      ball(.8, -.29, 0, .3, acc, 1, 1, 1, 7, 4);
      rod([0, .58, 0], [0, .8, 0], .42, acc, .42, 8);
      ball(0, .14, 0, .34, acc, 1, .16, 1, 7, 3);
      ball(0, -.12, 0, .33, acc, 1, .12, 1, 7, 3);
      break;
    }
    case 'lantern': {
      ball(0, 0, 0, .52, mix(col, white, .22), 1, .95, 1, 8, 5);
      rod([0, .44, 0], [0, .68, 0], .5, acc, .2, 8);
      rod([0, -.44, 0], [0, -.68, 0], .2, acc, .5, 8);
      ball(0, .74, 0, .16, acc, 1, 1, 1, 6, 3);
      ball(0, -.78, 0, .14, acc, 1, 1, 1, 6, 3);
      for (const side of [-1, 1]) rod([side * .48, -.46, 0], [side * .48, .46, 0], .05, acc, .05, 4);
      ball(0, .26, 0, .45, acc, 1, .12, 1, 8, 3);
      break;
    }
    case 'candy': {
      ball(0, 0, 0, .52, col, 1, .94, 1, 8, 5);
      ball(0, 0, 0, .53, acc, 1, .16, 1, 8, 3);
      rod([.46, 0, 0], [1.0, .2, 0], .3, acc, .06, 7);
      rod([-.46, 0, 0], [-1.0, -.2, 0], .3, acc, .06, 7);
      break;
    }
    case 'berry': {
      ball(0, .18, .26, .44, col, 1, 1, 1, 7, 4);
      ball(-.46, -.26, .22, .4, col, 1, 1, 1, 7, 4);
      ball(.46, -.26, .22, .4, col, 1, 1, 1, 7, 4);
      ball(.08, -.6, .5, .3, acc, 1, 1, 1, 6, 3);
      rod([0, .5, 0], [.44, .98, -.04], .22, leaf, .02, 5);
      rod([0, .5, 0], [-.4, .96, -.04], .2, leaf, .02, 5);
      ball(0, .56, 0, .12, rgb('#7a5438'), 1, 1, 1, 5, 3);
      break;
    }
    case 'icicle': {
      rod([0, .84, 0], [0, .12, 0], .34, col, .24, 6);
      rod([0, .12, 0], [0, -1.06, 0], .24, acc, .015, 6);
      ball(0, .88, 0, .34, col, 1, .35, 1, 6, 4);
      break;
    }
    case 'gingerbread': {
      ball(0, .06, 0, .62, col, .86, 1.0, .5, 8, 5);
      ball(0, .66, 0, .42, col, 1, 1, .52, 7, 4);
      for (const side of [-1, 1]) {
        rod([side * .42, .22, 0], [side * .92, .44, 0], .2, col, .15, 6);
        rod([side * .24, -.52, 0], [side * .5, -1.0, 0], .22, col, .17, 6);
        ball(side * .14, .7, .2, .06, ink, 1, 1.2, 1, 5, 3);
        ball(side * .84, .42, .1, .16, white, 1, 1, .5, 5, 3);
        ball(side * .16, -.16 - side * .16, .3, .06, acc, 1, 1, 1, 5, 3);
      }
      ball(0, .36, .2, .12, acc, 1.3, .5, .7, 5, 3);
      break;
    }
    case 'diamond': {
      rod([0, .5, 0], [0, .94, 0], .7, col, .44, 6);
      rod([0, .5, 0], [0, -1.04, 0], .7, acc, .02, 6);
      ball(0, .92, 0, .44, times(col, 1.1), 1, .26, 1, 6, 3);
      ball(0, .5, 0, .74, acc, 1, .1, 1, 6, 3);
      break;
    }
    default: { // 'swirl' — a spiral ribbon wrapped around a glass ball
      ball(0, 0, 0, .9, col, 1, 1, 1, 9, 6);
      for (let j = 0; j < 8; j++) {
        const y0 = -.78 + j * .2, y1 = y0 + .2, R = .9;
        const r0 = Math.sqrt(Math.max(.01, R * R - y0 * y0)), r1 = Math.sqrt(Math.max(.01, R * R - y1 * y1));
        const a0 = v * .5 + j * .9, a1 = a0 + .9;
        rod([Math.cos(a0) * r0 * .97, y0, Math.sin(a0) * r0 * .97], [Math.cos(a1) * r1, y1, Math.sin(a1) * r1], .12, acc, .12, 5);
      }
      break;
    }
  }
}

function solidGeometry(d,surface,wire,needles=null) {
  const mesh=meshBuilder(true),{triangle,tube,sphere}=mesh,gold=rgb('#c5a35e');
  const face=(a,b,c,color,stage)=>triangle(a,b,c,color,color,color,0,1,null,stage);
  function lathe(profile,color,stage=0,sides=40) {
    for(let j=0;j<profile.length-1;j++) for(let i=0;i<sides;i++) {
      const a=i/sides*TAU,b=(i+1)/sides*TAU,[y,r]=profile[j],[yy,rr]=profile[j+1];
      const p=[Math.sin(a)*r,y,Math.cos(a)*r],q=[Math.sin(b)*r,y,Math.cos(b)*r];
      const u=[Math.sin(a)*rr,yy,Math.cos(a)*rr],v=[Math.sin(b)*rr,yy,Math.cos(b)*rr];
      const tint=times(color,.92+.08*Math.cos(a));
      if(r) face(p,q,u,tint,stage);
      if(rr) face(q,v,u,tint,stage);
    }
  }
  function star(center,size,color,stage) {
    const ring=Array.from({length:10},(_,i)=>{
      const a=i/10*TAU+Math.PI/2,r=size*(i%2?.43:1);
      return plus(center,[Math.cos(a)*r,Math.sin(a)*r,.014]);
    });
    for(let i=0;i<10;i++) {
      const p=ring[i],q=ring[(i+1)%10],backP=plus(p,[0,0,-.028]),backQ=plus(q,[0,0,-.028]);
      const facet=i%2?mix(color,[1,1,.85],.37):times(color,.76);
      face(plus(center,[0,0,size*.39]),p,q,facet,stage);
      face(plus(center,[0,0,-size*.34]),backQ,backP,facet,stage);
      face(p,backP,q,times(color,.72),stage);face(q,backP,backQ,times(color,.72),stage);
    }
  }
  // Closed ceramic/metal/basket surfaces, a defined rim, and dark soil at the trunk.
  if(d.skirt) {
    const fabric=rgb(d.skirt===1?'#efe6d5':'#9b243b');
    const point=(a,r)=>[Math.sin(a)*r,-1.69+.045*Math.cos(14*a)*r,Math.cos(a)*r];
    for(let i=0;i<112;i++) {
      const a=i/112*TAU,b=(i+1)/112*TAU;
      const edge=t=>point(t,.62+.025*Math.cos(t*14));
      face([0,-1.66,0],edge(a),edge(b),times(fabric,.91+.09*Math.sin(a*14)),0);
      tube(edge(a),edge(b),.012,.012,d.skirt===1?rgb('#fff9f0'):gold,4,0);
      if(d.skirt===1) sphere(edge(a),[.036,.024+random(i)*.023,.036],fabric,0,5,3);
    }
  }
  if(d.base===3) {
    sphere([0,-1.62,0],[.40,.13,.34],rgb('#dce5df'),0,32,8);
    sphere([.16,-1.58,.08],[.17,.09,.16],rgb('#eaf1ea'),0,16,6);
  } else {
    const color=rgb(['#bc7555','#b89550','#a88a54'][d.base]);
    const profile=d.base===1
      ? [[-1.68,0],[-1.68,.27],[-1.63,.27],[-1.60,.19],[-1.39,.26],[-1.35,.29],[-1.31,.29],[-1.31,.25],[-1.36,.25],[-1.36,0]]
      : [[-1.68,0],[-1.68,.23],[-1.64,.24],[-1.39,.30],[-1.38,.33],[-1.31,.33],[-1.30,.30],[-1.34,.275],[-1.36,.275],[-1.36,0]];
    lathe(profile,color);
    lathe([[-1.345,0],[-1.345,.265]],rgb('#443023'));
    if(d.base===2) {
      for(let j=0;j<7;j++) {
        const y=-1.63+j*.041,r=.245+j*.0095;
        lathe([[y-.006,r],[y+.006,r+.002]],rgb(j%2?'#ccb27b':'#b89c65'));
      }
      for(let i=0;i<32;i++) {
        const a=i/32*TAU;
        tube([Math.sin(a)*.247,-1.64,Math.cos(a)*.247],[Math.sin(a)*.312,-1.37,Math.cos(a)*.312],.005,.005,rgb('#d5b985'),5);
      }
    }
  }
  // The electrical cable is a solid cord; only its bulbs are luminous particles.
  const cable=rgb('#36482a');
  for(let i=1;i<wire.length;i++) tube(wire[i-1],wire[i],.0025,.0025,cable,5,2);
  if(d.garland<3) {
    const color=rgb(['#dbb45b','#eadac0','#bfa9de'][d.garland]);
    const anchors=Array.from({length:221},(_,i)=>strand(d,surface,.12+i*.80/220,false));
    const path=anchors.map((p,i)=>i===0||i===220 ? p : mix(p,mix(anchors[i-1],anchors[i+1],.5),.5));
    const garland=f=>{
      const t=f*220, i=Math.min(219,Math.floor(t));
      return mix(path[i],path[i+1],t-i);
    };
    if(d.garland===1) {
      for(let i=0;i<110;i++) sphere(garland(i/109),[.012,.012,.012],color,3,8,5);
    } else if(d.garland===2) {
      for(let i=0;i<180;i++) tube(garland(i/180),garland((i+1)/180),.0025,.0025,color,5,3);
      for(let i=0;i<40;i++) star(garland(i/39),.019,color,3);
    } else {
      const ribbon=i=>{
        const p=path[i], a=Math.atan2(p[0],p[2]), twist=.87*Math.sin(i*.34), tilt=Math.sin(twist);
        const across=[Math.sin(a)*tilt,Math.cos(twist),Math.cos(a)*tilt];
        return [0,.005,.026,.031].map(w=>plus(p,times(across,w-.0155)));
      };
      const trim=rgb('#ffe198');
      for(let i=0;i<220;i++) {
        const p=ribbon(i),q=ribbon(i+1);
        for(let k=0;k<3;k++) {
          const silk=k===1?times(color,.72+.2*Math.sin(i*.45)):trim;
          face(p[k],q[k],p[k+1],silk,3);face(p[k+1],q[k],q[k+1],silk,3);
        }
      }
    }
  }
  addAccents(mesh,d,surface);
  if(d.ornaments<12) {
    // Twelve curated packs: 0..10 draw their own catalog subset, pack 11 mixes
    // every model. The seed shifts the cycle per tree shape/foliage/species so
    // two saved trees with the same pack still look hand-arranged.
    const pack=clamp(Math.round(d.ornaments)||0,0,TREE_ORNAMENT_PACKS.length-1)|0;
    const all=pack===TREE_ORNAMENT_PACKS.length-1;
    const pool=all?TREE_ORNAMENTS:TREE_ORNAMENTS.filter(entry=>entry.pack===Math.min(pack,ORNAMENT_SPECS.length-1));
    const count=clamp(Math.round(d.count)||32,12,60)|0;
    const seed=(d.shape*7+d.foliage*5+d.species*3+(d.frost?11:0))%200;
    const palette=ornamentColors[pack]||ornamentColors[0];
    for(let i=0;i<count;i++) {
      const t=.22+random(i*3+900)*.70,a=d.shape===3?t*TAU*SPIRAL_TURNS+(random(i+240)-.5)*.5:i*2.399963+.4;
      const root=surface.support(a,CROWN_TOP+.025-t*CROWN_HEIGHT);
      const entry=all?TREE_ORNAMENTS[(i*37+seed)%TREE_ORNAMENTS.length]
        :pool[(i+seed)%pool.length]||{kind:'bauble',color:palette[i%3],accent:palette[(i+1)%3],variant:i};
      const x=root[0],y=root[1]-.055,z=root[2];
      const size=(.038+random(i+204)*.014)*(d.shape===1?.86:1)*(.82+.26*t)*(entry.size||1);
      mesh.hang(root[1]);
      tube(root,[x,y-.012,z],.002,.002,gold,5,3);
      tube([x,y-.002,z],[x,y-.024,z],.011,.011,gold,7,3);
      sphere([x,y-.002,z],[.009,.009,.009],gold,3,5,3);
      buildOrnament(mesh,entry,[x,y-.026-size,z],size,star);
    }
  }
  const topColor=rgb(['#f3c869','#c1e0e8','#e7d6a8','#e5be68','#c87291','#b3d5de'][d.topper]),top=[0,1.61,0];
  tube([0,1.39,0],[0,1.61,0],.011,.008,gold,8,4);
  if(d.topper===0) star(top,.195,topColor,4);
  else if(d.topper===1) {
    for(let i=0;i<6;i++) {
      const a=i/6*TAU,at=(r,side=0)=>plus(top,[Math.cos(a)*r-Math.sin(a)*side,Math.sin(a)*r+Math.cos(a)*side,0]);
      tube(top,at(.195),.011,.008,topColor,6,4);
      for(const r of [.085,.14]) for(const sign of [-1,1]) tube(at(r),at(r+.035,sign*.035),.007,.005,topColor,5,4);
    }
  } else if(d.topper===2) {
    sphere([0,1.72,0],[.043,.043,.043],topColor,4);
    lathe([[1.48,.085],[1.61,.045],[1.67,.019]],topColor,4,20);
    for(const sign of [-1,1]) sphere([sign*.092,1.61,-.015],[.095,.055,.022],rgb('#e4e6d5'),4);
  } else if(d.topper===3) {
    for(let i=0;i<36;i++) {
      const at=(t,inner)=>plus(top,[-Math.sin(t*Math.PI)*(inner?.025:.18),Math.cos(t*Math.PI)*.18,.025]);
      const a=at(i/36,false),b=at((i+1)/36,false),c=at(i/36,true),e=at((i+1)/36,true);
      face(a,b,c,topColor,4);face(c,b,e,topColor,4);
      for(const [p,q] of [[a,b],[e,c]]) {
        const u=plus(p,[0,0,-.05]),v=plus(q,[0,0,-.05]);
        face(p,u,q,topColor,4);face(q,u,v,topColor,4);
      }
      face(plus(c,[0,0,-.05]),plus(b,[0,0,-.05]),plus(a,[0,0,-.05]),topColor,4);
      face(plus(e,[0,0,-.05]),plus(b,[0,0,-.05]),plus(c,[0,0,-.05]),topColor,4);
    }
  } else if(d.topper===4) {
    for(const sign of [-1,1]) {
      sphere([sign*.09,1.64,0],[.10,.067,.035],topColor,4);
      const a=[sign*.025,1.61,0],b=[sign*.045,1.43,.015],c=[sign*.11,1.46,0];
      face(a,b,c,times(topColor,.85),4);
    }
    sphere(top,[.035,.04,.045],mix(topColor,[1,1,1],.12),4);
  } else sphere(top,[.10,.23,.10],topColor,4,4,2);
  // Soft snow settles on outer boughs when falling snow is enabled. Caps live
  // in the solid pass as layer 5 so depth sorting stays exact and the LED and
  // snowfall particle budgets remain untouched.
  if(d.snow && needles) {
    const snowLight=rgb('#e8f3f7'), snowShade=rgb('#b9d2e0'), snowSpread=species[d.species]?.spread||1;
    const cells=new Map(), target=40;
    let placed=0;
    for(let k=0;k<needles.length && placed<target;k+=12) {
      if(needles[k+11]>150) continue;
      const tipX=needles[k+3], tipY=needles[k+4], tipZ=needles[k+5];
      if(tipY>1.20 || tipY<-1.16) continue;
      const seed=k/12;
      if(random(seed+8123)<.90) continue;
      const t=clamp((CROWN_TOP-tipY)/CROWN_HEIGHT,.05,.95);
      const outer=(.075+1.03*Math.pow(t,.86))*snowSpread;
      if(Math.hypot(tipX,tipZ)<outer*.62) continue;
      const sector=Math.floor((Math.atan2(tipX,tipZ)+Math.PI)/TAU*6)%6;
      const band=Math.floor(clamp((tipY+1.2)/2.45,0,.999)*5);
      const cell=sector+':'+band, used=cells.get(cell)||0;
      if(used>=2) continue;
      cells.set(cell,used+1);
      const rootX=needles[k], rootY=needles[k+1], rootZ=needles[k+2];
      const r1=random(seed+91), r2=random(seed+147);
      const size=(.027+.029*r1)*clamp(t+.5,.66,1.06);
      sphere(
        [tipX+(rootX-tipX)*.24, tipY+(rootY-tipY)*.24+.009, tipZ+(rootZ-tipZ)*.24],
        [size, size*(.40+.24*r2), size*(.74+.36*r1)],
        mix(snowShade,snowLight,.25+.55*r2), 5, 7, 3
      );
      placed++;
    }
  }
  return {mesh:mesh.finish(),faces:new Float32Array(mesh.faces)};
}

function geometry(d,wire) {
  const out=[];
  if(d.lights<6) {
    const colors=lightColors[d.lights].map(rgb);
    for(let i=0;i<LED_COUNT-1;i++) {
      out.push(...wire[i],...colors[i%colors.length],21+random(i+57)*15,2,2,i/LED_COUNT*TAU*3);
    }
    // Last light sits in the finial, visible only once the topper is fitted.
    out.push(0,1.61,0,...colors[1],96,2,4,0);
  }
  if(d.snow) for(let i=0;i<130;i++) out.push((random(i+601)-.5)*3.4,(random(i+302)-.5)*3.7,(random(i+477)-.5)*2.6,...rgb('#deedf0'),1+random(i)*2.4,5,5,random(i+77)*TAU);
  return new Float32Array(out);
}

const meshVertexSource = `
precision highp float;
attribute vec3 aPosition;
attribute vec3 aNormal;
attribute vec3 aColor;
attribute vec2 aMaterial;
uniform vec2 uViewport;
uniform vec2 uView;
uniform float uMorph;
uniform float uDensity;
uniform float uSway;
varying vec3 vPosition;
uniform float uReveal[6];
varying vec3 vColor;
varying vec3 vNormal;
varying float vVisible;
varying float vShade;
varying float vLayer;
void main() {
  float layer = floor(aMaterial.y / 32.);
  float reveal = uReveal[0];
  // Keep evergreen foliage visible during shape selection.
  if (layer > .5 && aMaterial.x > 125.) reveal = uReveal[1];
  if (layer > 1.5) reveal = uReveal[2];
  if (layer > 2.5) reveal = uReveal[3];
  if (layer > 3.5) reveal = uReveal[4];
  if (layer > 4.5) reveal = uReveal[5];
  float delay = layer > .5 && layer < 1.5 ? (aPosition.y + 1.15) / 2.58 * .4 : 0.;
  float grow = smoothstep(delay, delay + .6, reveal);
  vec3 p = aPosition;
  vPosition=p;
  if(layer==3.) {
    float arm=aMaterial.x/750.;
    p.xz+=uSway*arm*vec2(p.z,-p.x);
    p.y+=.5*arm*uSway*uSway*dot(p.xz,p.xz);
  }
  if(layer==1.) p.x+=uSway*.025*length(p.xz);
  p.xz *= (.35 + .65 * grow) * (.97 + .03 * uMorph);
  p.y -= (1. - grow) * .12;
  float cy = cos(uView.x), sy = sin(uView.x), cp = cos(uView.y), sp = sin(uView.y);
  vec3 r = vec3(p.x * cy + p.z * sy, p.y, p.z * cy - p.x * sy);
  r = vec3(r.x, r.y * cp - r.z * sp, r.z * cp + r.y * sp);
  vec3 n = vec3(aNormal.x * cy + aNormal.z * sy, aNormal.y, aNormal.z * cy - aNormal.x * sy);
  vNormal = vec3(n.x, n.y * cp - n.z * sp, n.z * cp + n.y * sp);
  float perspective = 5.5 / (5.5 - r.z);
  gl_Position = vec4(r.x * .505 * perspective / (uViewport.x / uViewport.y), r.y * .505 * perspective - .01, -r.z * .15, 1.);
  vColor = aColor; vVisible = grow * step(aMaterial.x, uDensity); vShade = mod(aMaterial.y, 32.) / 31.;
  vLayer = layer;
}`;

const meshFragmentSource = `
precision highp float;
varying vec3 vPosition;
uniform sampler2D uLightField;
uniform float uSpill;
uniform float uCandle;
uniform float uFrost;
uniform float uSpread;
uniform float uTheme;
varying vec3 vColor;
varying vec3 vNormal;
varying float vVisible;
varying float vShade;
varying float vLayer;
void main() {
  if (vVisible < .025) discard;
  vec3 n = normalize(vNormal.z < 0. ? -vNormal : vNormal);
  // Warm key from the room, low bounce from the hearth, cool skylight and a
  // view-dependent rim give every opaque surface a readable light direction.
  float key = max(0., dot(n, vec3(-.44, .69, .57)));
  float bounce = max(0., dot(n, vec3(-.46, -.24, .86)));
  float sky = .5 + .5 * n.y;
  float rim = pow(1. - clamp(n.z, 0., 1.), 2.6);
  vec3 base = vColor * vShade;
  vec3 color;
  if (vLayer > 4.5) {
    // Snow caps on the boughs: high albedo, soft cool fill and gentle glints.
    float lit = .62 + .38 * max(0., dot(n, vec3(-.32, .78, .54)));
    float glint = pow(max(0., dot(n, vec3(-.22, .46, .86))), 14.);
    color = base * lit + vec3(.60, .78, .92) * (glint * .32 + rim * .14) * (1. + .3 * uFrost);
  } else if (vLayer > 2.5) {
    // Glass, metal, velvet and ribbon: warm key, cool counter-light and fresnel rim.
    float gleam = max(0., dot(n, vec3(-.43, .58, .69)));
    float reflection = pow(gleam, 65.) + .19 * pow(gleam, 9.);
    float cool = pow(max(0., dot(n, vec3(.55, .35, .76))), 22.);
    float lit = max(0., dot(n, vec3(-.45, .75, .49)));
    vec2 pane = abs(n.xy - vec2(-.29, .29));
    float window = (1. - smoothstep(.16, .24, pane.x)) * (1. - smoothstep(.24, .32, pane.y)) * step(.018, min(pane.x, pane.y));
    color = base * (.46 + .68 * lit) + vec3(1., .93, .76) * (reflection + .24 * rim);
    color += vec3(.58, .76, .94) * cool * .24 + vec3(.66, .84, 1.) * .27 * window;
    color += vec3(.19, .07, .012) * smoothstep(.1, .96, -n.y);
    if (vLayer == 3. && vColor.r > .94 && vColor.g > .73 && vColor.b < .47) color += uCandle * vec3(.25, .13, .03);
    if (vLayer > 3.5) color += vColor * .18 + rim * vec3(.14, .17, .20);
  } else if (vLayer > .5 && vLayer < 1.5) {
    // Evergreen needles: recesses darken softly, lit shoulders warm up and outer
    // tips catch a cool rim. Pale/frosted needles add a fine sheen.
    float t = clamp((1.43 - vPosition.y) / 2.38, .04, 1.);
    float outer = (.075 + 1.03 * pow(t, .86)) * max(uSpread, .5);
    float shell = length(vPosition.xz) / max(outer, .06);
    float ao = mix(.70, 1.04, smoothstep(.12, .95, clamp(shell, 0., 1.15)));
    float diffuse = .5 + .5 * dot(n, vec3(-.52, .64, .56));
    vec3 tint = mix(vec3(.52, .64, .76), vec3(1.18, 1.13, .98), diffuse);
    float lum = dot(vColor, vec3(.30, .59, .11));
    float sheen = pow(max(0., dot(n, vec3(-.2, .5, .84))), 18.) * smoothstep(.58, .92, lum);
    color = base * tint * ao;
    color += vec3(.15, .26, .32) * rim * (.35 + .5 * sky) * (.78 + .22 * ao);
    color += vec3(.72, .86, .95) * sheen * (.32 + .38 * uFrost);
    if (uTheme > 6.5) color += vec3(.07, .17, .16) * rim * (.4 + .6 * sky);
    color += base * uFrost * .05;
  } else {
    // Pottery, trunk, skirt and cable: warm matte key light, grounded at the floor.
    float ground = .74 + .26 * smoothstep(-1.70, -1.36, vPosition.y);
    color = base * (.60 + .46 * key + .10 * sky + .08 * bounce) * ground;
    color += vec3(.10, .075, .05) * bounce * .25 * ground + vec3(.05, .07, .09) * rim * .5 * ground;
  }
  if (uSpill > 0. && vLayer > .5) {
    vec3 q = clamp(vPosition * vec3(12., 10., 12.) + 16., 0., 31.);
    vec2 uv = (q.xy + vec2(.5 + 32. * floor(q.z), .5)) / vec2(1024., 32.);
    vec3 field = mix(texture2D(uLightField, uv).rgb, texture2D(uLightField, uv + vec2(1. / 32., 0.)).rgb, fract(q.z));
    color += field * (.52 + vColor * .72) * uSpill;
  }
  gl_FragColor = vec4(color, 1.);
}`;

const vertexSource = `
precision highp float;
attribute vec3 aPosition;
attribute vec3 aSocket;
attribute vec3 aColor;
attribute vec4 aInfo;
uniform vec2 uViewport;
uniform vec2 uView;
uniform float uRatio;
uniform float uTime;
uniform float uMorph;
uniform float uMotion;
uniform float uBrightness;
uniform float uReduced;
uniform float uTheme;
uniform float uReveal[6];
varying vec3 vColor;
varying float vAlpha;
varying float vKind;
varying float vFlare;
void main() {
  float layer = aInfo.z;
  float reveal = uReveal[0];
  if (layer > .5) reveal = uReveal[1];
  if (layer > 1.5) reveal = uReveal[2];
  if (layer > 2.5) reveal = uReveal[3];
  if (layer > 3.5) reveal = uReveal[4];
  if (layer > 4.5) reveal = uReveal[5];
  float delay = layer > .5 && layer < 1.5 ? (aPosition.y + 1.15) / 2.58 * .40 : 0.;
  float grow = smoothstep(delay, delay + .60, reveal);
  vec3 p = aPosition + aSocket;
  if (aInfo.y > 4.5 && aInfo.y < 5.5) {
    p.y = mod(p.y + 1.85 - uTime * .075 * (1. - uReduced), 3.7) - 1.85;
    p.x += sin(uTime * .3 + aInfo.w) * .035 * (1. - uReduced);
  }
  p.xz *= (.35 + .65 * grow) * (layer == 5. ? 1. : .97 + .03 * uMorph);
  p.y -= (1. - grow) * .12;
  float cy = cos(uView.x), sy = sin(uView.x), cp = cos(uView.y), sp = sin(uView.y);
  vec3 r = vec3(p.x * cy + p.z * sy, p.y, p.z * cy - p.x * sy);
  r = vec3(r.x, r.y * cp - r.z * sp, r.z * cp + r.y * sp);
  float perspective = 5.5 / (5.5 - r.z);
  gl_Position = vec4(r.x * .505 * perspective / (uViewport.x / uViewport.y), r.y * .505 * perspective - .01, -r.z * .15, 1.);
  // The finial light shines through the ornament even when viewed from behind.
  if (layer == 4.) gl_Position.z -= .04;
  float scale = uViewport.y / 600. * uRatio;
  gl_PointSize = max(1., aInfo.x * scale * perspective * (.75 + .25 * grow));
  float led = 1., phase = aInfo.w * 71.3 + aInfo.x;
  vFlare = .12 + .68 * smoothstep(31.,36.,aInfo.x);
  if (uMotion < .5) {
    // Twinkle: each bulb breathes at its own tempo, with a sparse bright glint.
    float pulse = .5 + .5 * sin(uTime * (1.7 + .53*sin(phase)) + phase);
    float glint = pow(.5 + .5 * sin(uTime * (2.3 + .7*sin(phase*1.37)) - phase*1.9), 14.);
    vFlare = .08 + .78 * pow(pulse, 12.) + .34 * glint;
    led = .46 + .40 * pulse + .30 * vFlare + .12 * glint;
  }
  else if (uMotion < 1.5) {
    // Slow breathing wave travelling along the garland.
    float breath = sin(uTime * 1.15 - aInfo.w * .22);
    float glint = .5 + .5 * sin(uTime * 2.1 + phase * .7);
    led = .68 + .27 * breath + .07 * glint;
    vFlare = .08 + .32 * smoothstep(.55, 1., .5 + .5 * breath) + .25 * pow(glint, 8.);
  }
  else if (uMotion < 2.5) {
    // Chase: a bright runner followed by a softer echo.
    float run = .5 + .5 * sin(aInfo.w * 2. - uTime * 2.5);
    float echo = .5 + .5 * sin(aInfo.w * 2. - uTime * 2.5 + 2.3);
    led = .28 + .72 * pow(run, 5.) + .24 * pow(echo, 9.);
    vFlare = .08 + .72 * pow(run, 10.);
  }
  else led = .94 + .06 * sin(phase * 7.3);
  if (uReduced > .5) { led = 1.; vFlare = .12 + .68*smoothstep(31.,36.,aInfo.x); }
  if (layer == 4.) { led = .85 + .22*led; vFlare = .62 + .48*vFlare; }
  float depth = .45 + .55 * clamp((r.z + 1.2) / 2.4, 0., 1.);
  vec3 tint = aColor;
  if (uTheme > 6.5 && layer < 2.5) {
    // Aurora Winter: bulbs drift through green, ice blue and violet.
    float drift = .5 + .5 * sin(uTime * .55 + phase * .18 + aInfo.w);
    tint = mix(aColor, aColor.gbr * vec3(.84, 1.02, 1.06) + vec3(.02, .07, .09), .36 * drift);
  }
  vColor = tint;
  vAlpha = grow * depth * (aInfo.y < 2.5 ? led * uBrightness : 1.);
  if (aInfo.y > 4.5 && aInfo.y < 5.5) vAlpha *= uReduced > .5 ? .4 : .32 + .18 * (.5 + .5 * sin(uTime * 1.35 + phase * .9));
  vKind = aInfo.y;
}`;

const fragmentSource = `
precision mediump float;
varying vec3 vColor;
varying float vAlpha;
varying float vKind;
varying float vFlare;
void main() {
  vec2 p = gl_PointCoord * 2. - 1.;
  float d = length(p);
  if (d > 1. || vAlpha < .008) discard;
  vec3 color = vColor;
  float alpha;
  if (vKind < 2.5) {
    float glow = .21*exp(-d*d*4.6) + .56*exp(-d*d*32.);
    float core = 1.-smoothstep(.04,.14,d);
    float axis = min(abs(p.x),abs(p.y));
    float rays = exp(-axis*46.) * (1.-d)*(1.-d) * vFlare;
    color = mix(color, vec3(1., .98, .9), core*.91);
    alpha = (glow + core*1.25 + rays*1.32) * vAlpha;
  } else {
    alpha = (1. - smoothstep(.62, 1., d)) * vAlpha;
    color = mix(color, vec3(1., 1., 1.), (1. - smoothstep(0., .38, d)) * .38);
  }
  gl_FragColor = vec4(color, alpha);
}`;

function compile(gl, kind, source) {
  const shader = gl.createShader(kind);
  gl.shaderSource(shader, source); gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const error = gl.getShaderInfoLog(shader); gl.deleteShader(shader); throw new Error(error);
  }
  return shader;
}

// ---------------------------------------------------------------------------
// Tree FX layer: aurora ribbons, stardust, toy train and decorative base gifts.
// Local artwork and a projected miniature railway share the tree render loop.
// ---------------------------------------------------------------------------
const AURORA_THEMES = {
  1: ['255 150 190', '200 150 255', '255 205 150', '140 230 215'],
  3: ['150 140 255', '110 170 255', '200 150 255', '110 220 235'],
  4: ['255 185 100', '255 140 95', '255 220 150', '150 220 200'],
  7: ['100 250 190', '90 200 255', '170 140 255', '120 255 225'],
};
const AURORA_LIGHTS = [
  ['255 190 110', '255 150 100', '255 220 150', '255 170 120'],
  ['143 216 255', '199 184 255', '232 246 255', '111 208 255'],
  ['255 122 138', '125 232 168', '255 216 110', '255 158 196'],
  ['99 240 180', '95 208 255', '180 140 255', '127 255 224'],
  ['255 154 213', '154 168 255', '125 232 220', '255 216 138'],
  ['255 194 168', '255 159 176', '255 217 176', '255 227 196'],
  ['159 232 200', '143 216 255', '201 182 255', '255 231 168'],
];
function treeAuroraPalette(design) {
  return AURORA_THEMES[design.theme] || AURORA_LIGHTS[clamp(Math.round(design.lights) || 0, 0, 6)];
}
const TREE_STARDUST_HTML = Array.from({ length: 14 }, (_, i) => {
  const x = (7 + random(i + 40) * 86).toFixed(1), y = (4 + random(i + 80) * 56).toFixed(1);
  const d = (5.2 + random(i + 120) * 4.6).toFixed(2), dl = (-random(i + 160) * 9.5).toFixed(2);
  const size = (2.6 + random(i + 200) * 3.4).toFixed(1);
  return `<i style="--x:${x}%;--y:${y}%;--d:${d}s;--dl:${dl}s;--s:${size}px"></i>`;
}).join('');
const TREE_AURORA_HTML = `<div class="tree-aurora">
  <span class="tree-aurora-halo"></span>
  <span class="tree-aurora-ribbon tree-aurora-ribbon-1"></span>
  <span class="tree-aurora-ribbon tree-aurora-ribbon-2"></span>
  <span class="tree-aurora-ribbon tree-aurora-ribbon-3"></span>
  <span class="tree-aurora-ribbon tree-aurora-ribbon-4"></span>
  <span class="tree-aurora-wave tree-aurora-wave-1"></span>
  <span class="tree-aurora-wave tree-aurora-wave-2"></span>
  <span class="tree-aurora-ground"></span>
  <div class="tree-stardust">${TREE_STARDUST_HTML}</div>
</div>`;
const TREE_DECO_GIFTS_SVG = `<svg class="tree-deco-gifts" viewBox="0 0 440 600" preserveAspectRatio="none" focusable="false">
  <g class="tree-deco-spark" fill="#ffe198">
    <path d="M282 582l2.2 5.4 5.4 2.2-5.4 2.2-2.2 5.4-2.2-5.4-5.4-2.2 5.4-2.2Z" opacity=".85"/>
    <path d="M196 590l1.6 4 4 1.6-4 1.6-1.6 4-1.6-4-4-1.6 4-1.6Z" opacity=".7"/>
    <path d="M46 528l1.6 4 4 1.6-4 1.6-1.6 4-1.6-4-4-1.6 4-1.6Z" opacity=".75"/>
  </g>
  <g class="tree-deco-gift tree-deco-sack">
    <ellipse cx="66" cy="590" rx="24" ry="5.4" fill="#06120f" opacity=".45"/>
    <path d="M48 588c-8-15-4-31 7-37-2-4 0-9 5-9h9c5 0 7 5 5 9 11 6 15 22 7 37Z" fill="#b9794f"/>
    <path d="M56 548c7 5 17 5 24 0" stroke="#7c4b2f" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M68 558l3 6.4 7 1-5 5 1.2 7-6.2-3.2-6.2 3.2 1.2-7-5-5 7-1Z" fill="#f6d27a"/>
  </g>
  <g class="tree-deco-gift tree-deco-box-a">
    <ellipse cx="106" cy="590" rx="34" ry="7" fill="#06120f" opacity=".45"/>
    <polygon points="72,540 108,531 132,542 96,552" fill="#8fe3cb"/>
    <polygon points="72,540 96,552 96,590 72,578" fill="#2fa892"/>
    <polygon points="96,552 132,542 132,579 96,590" fill="#238674"/>
    <polygon points="84,537 114,530 120,533 90,540" fill="#f6d27a"/>
    <polygon points="80,544 89,548.5 89,586.5 80,582" fill="#f6d27a"/>
    <polygon points="110,548 119,545.5 119,583 110,585.7" fill="#e2b55c"/>
    <path d="M106 535c-9-9-17-2-9 4Zm0 0c9-9 17-2 9 4Z" fill="#ffe6a0"/>
    <circle cx="106" cy="536" r="4.2" fill="#f6d27a"/>
  </g>
  <g class="tree-deco-gift tree-deco-cane">
    <ellipse cx="170" cy="569" rx="16" ry="4.6" fill="#06120f" opacity=".4"/>
    <path d="M160 567V518a8 8 0 0 1 16 0v5" fill="none" stroke="#fbf3e2" stroke-width="7" stroke-linecap="round"/>
    <path d="M160 567V518a8 8 0 0 1 16 0v5" fill="none" stroke="#d6424f" stroke-width="7" stroke-linecap="round" stroke-dasharray="4 9"/>
  </g>
  <g class="tree-deco-gift tree-deco-box-c">
    <ellipse cx="330" cy="589" rx="34" ry="7" fill="#06120f" opacity=".45"/>
    <polygon points="302,536 336,527 360,538 326,548" fill="#a58be6"/>
    <polygon points="302,536 326,548 326,590 302,578" fill="#6a4fb0"/>
    <polygon points="326,548 360,538 360,580 326,590" fill="#553d92"/>
    <polygon points="315,535 349,526 354,528 320,537" fill="#f5e6c8"/>
    <polygon points="310,540 318,544 318,586 310,582" fill="#f5e6c8"/>
    <polygon points="340,544 348,541.5 348,583.6 340,586" fill="#ead7b0"/>
    <path d="M336 530c-9-9-17-2-9 4Zm0 0c9-9 17-2 9 4Z" fill="#f5e6c8"/>
    <circle cx="336" cy="531" r="4.2" fill="#fff3d6"/>
  </g>
  <g class="tree-deco-gift tree-deco-box-d">
    <ellipse cx="358" cy="592" rx="22" ry="5" fill="#06120f" opacity=".42"/>
    <polygon points="340,558 360,553 375,560 355,566" fill="#ffd98a"/>
    <polygon points="340,558 355,566 355,592 340,584" fill="#d99a2e"/>
    <polygon points="355,566 375,560 375,586 355,592" fill="#b97b22"/>
    <polygon points="345,560 350,562 350,588 345,585" fill="#d6424f"/>
    <circle cx="358" cy="560" r="4" fill="#d6424f"/>
  </g>
  <g class="tree-deco-gift tree-deco-drum">
    <ellipse cx="390" cy="591" rx="24" ry="5" fill="#06120f" opacity=".42"/>
    <path d="M378 546l22 10M404 544l-18 12" stroke="#f3e6c8" stroke-width="3" stroke-linecap="round"/>
    <rect x="369" y="557" width="40" height="31" rx="6" fill="#d6424f"/>
    <ellipse cx="389" cy="557" rx="20" ry="6.4" fill="#ffe7c2" stroke="#f6d27a" stroke-width="3"/>
    <path d="M373 564l8 18 8-18 8 18 8-18" stroke="#f6d27a" stroke-width="2.6" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
    <path d="M369 584c0 4 9 7 20 7s20-3 20-7" fill="none" stroke="#f6d27a" stroke-width="2.6"/>
  </g>
</svg>`;

// Circular track in the XZ plane. Y is height above the rail heads. Only
// the bottom 150 units of the 440 × 600 scene need repainting.
export function createRailway(back, front) {
  const radius = 191, gauge = 9, wheel = 5.5, speed = 61;
  const project = (x,y,z) => {
    const p = 1450/(1450-z);
    return [220+x*p, 550+(.195*z-y)*p];
  };
  const rail = (a,r=radius,y=0) => project(r*Math.sin(a),y,r*Math.cos(a));
  const path = (ctx,pts,color,width=0) => {
    ctx.beginPath(); ctx.moveTo(...pts[0]);
    for (let i=1; i<pts.length; i++) ctx.lineTo(...pts[i]);
    if (width) { ctx.strokeStyle=color; ctx.lineWidth=width; ctx.stroke(); }
    else { ctx.closePath(); ctx.fillStyle=color; ctx.fill(); }
  };
  const layer = (parent,name) => {
    const el = document.createElement('canvas');
    el.width=880; el.height=300; el.className=`tree-train ${name}`;
    parent.append(el);
    const ctx=el.getContext('2d');
    ctx.setTransform(2,0,0,2,0,-900); ctx.lineJoin='round';
    return ctx;
  };
  const track=layer(back,'tree-track'), far=layer(back,'tree-train-back'), near=layer(front,'tree-train-front');
  const ring = (r,y) => Array.from({length:193},(_,i)=>rail(i*TAU/192,r,y));
  path(track,ring(radius,-3),'#130a0a66',9);
  for (let i=0; i<104; i++) {
    const a=TAU*i/104, tie=y=>[rail(a,radius-14,y),rail(a,radius+14,y)];
    path(track,tie(-3),'#30191a',4.5); path(track,tie(-2),'#ad7047',3.5);
  }
  for (const r of [radius-gauge,radius+gauge]) {
    path(track,ring(r,-1.5),'#261923',3.6);
    path(track,ring(r,0),'#95684a',2.6); path(track,ring(r,.5),'#ffda93',1.15);
  }
  const red=['#c42d35','#75202b','#ff7560'], green=['#167768','#0d4643','#68cd9c'];
  const gold=['#e9a341','#a2562a','#ffe5a1'], iron=['#293641','#171b2a','#59636c'];
  function carriage({a,z,index,length},distance) {
    const ctx=z>0 ? near : far;
    const s=Math.sin(a), c=Math.cos(a);
    // Local X follows the tangent and local Z points outwards. Each wheelset
    // turns independently so both wheels meet their rail throughout the bend.
    const point=(x,y,d)=>project((radius+d)*s+x*c,y,(radius+d)*c-x*s);
    const side=c>radius/1450 ? 1 : -1, end=s<0 ? 1 : -1;
    const face=(pts,color)=>path(ctx,pts,color);
    function box(x,y,d,w,h,b,paint) {
      const p=(i,j,k)=>point(x+i*w/2,y+j*h,d+k*b/2);
      face([p(-1,0,side),p(1,0,side),p(1,1,side),p(-1,1,side)],paint[0]);
      face([p(end,0,-1),p(end,0,1),p(end,1,1),p(end,1,-1)],paint[1]);
      face([p(-1,1,-1),p(1,1,-1),p(1,1,1),p(-1,1,1)],paint[2]);
    }
    const half=length/2;
    ctx.globalAlpha=z>0 ? 1 : .84;
    face([point(-half,-1,-12),point(half,-1,-12),point(half,-1,12),point(-half,-1,12)],'#120c12aa');
    const wheels=dir=>{
      const r=radius+gauge*dir, spin=distance*r/(radius*wheel), crank=[];
      for (const offset of index ? [-13,13] : [-18,0,18]) {
        const angle=a+offset/radius;
        const rim=(phase,size)=>{
          const t=Math.sin(phase)*size;
          return project(r*Math.sin(angle)+t*Math.cos(angle),wheel+Math.cos(phase)*size,r*Math.cos(angle)-t*Math.sin(angle));
        };
        const disk=size=>Array.from({length:17},(_,i)=>rim(i*TAU/16,size));
        face(disk(wheel),'#161b28'); path(ctx,disk(wheel-.7),'#e5aa55',1.1);
        for (let i=0; i<3; i++) path(ctx,[rim(spin+i*TAU/6,4),rim(spin+i*TAU/6,-4)],'#e3453e',1.4);
        face(disk(1.7),'#fff1ae'); crank.push(rim(spin,2.5));
      }
      if (!index) path(ctx,crank,'#ffe4a3',1.4);
    };
    wheels(-side);
    box(0,6,0,length,4,18,iron); box(0,10,0,length+1,2,21,gold);
    wheels(side);
    if (!index) {
      const cab=()=>{
        box(-16,12,0,19,23,20,green);
        box(-16,21,side*10,11,10,1,gold); box(-16,22,side*10.6,8,8,1,['#fff1b6','#ffcb78','#fff5c6']);
        box(-16,35,0,24,3,24,red); box(-16,38,0,20,1,20,gold);
      };
      if (end>0) cab();
      const barrel=(x,r)=>Array.from({length:16},(_,i)=>point(x,20+Math.cos(i*TAU/16)*r,Math.sin(i*TAU/16)*r));
      const p=barrel(-7,8), q=barrel(23,8);
      for (let i=0; i<16; i++) {
        const t=(i+.5)*TAU/16, j=(i+1)%16;
        if (Math.sin(t)*side+.2*Math.cos(t)<0) continue;
        face([p[i],p[j],q[j],q[i]],`hsl(354 70% ${40+21*Math.cos(t)}%)`);
      }
      for (const x of [-4,9,21]) path(ctx,barrel(x,8.2),'#ffc857',1.5);
      if (end>0) { face(q,iron[0]); face(barrel(23.5,6),iron[1]); face(barrel(24,3),'#ffdf7b'); }
      else cab();
      box(14,27,0,6,8,6,iron); box(14,35,0,10,3,10,gold); box(14,38,0,9,1,9,iron);
      box(1,27,0,6,4,6,gold);
      const [lx,ly]=point(25,24,0);
      const lamp=ctx.createRadialGradient(lx,ly,0,lx,ly,10);
      lamp.addColorStop(0,'#fffee0'); lamp.addColorStop(.24,'#ffd36e'); lamp.addColorStop(1,'#ffc86200');
      ctx.fillStyle=lamp; ctx.fillRect(lx-10,ly-10,20,20);
      for (let i=0; i<3; i++) {
        const age=(distance/94+i/3)%1;
        // Steam rises where it left the chimney, even when the engine turns.
        const release=a-30*age/radius;
        const [x,y]=project(radius*Math.sin(release)+14*Math.cos(release)-4*age,
          41+24*age,radius*Math.cos(release)-14*Math.sin(release));
        ctx.fillStyle=`rgba(255,239,212,${.48*(1-age)})`;
        ctx.beginPath(); ctx.arc(x,y,2+5*age,0,TAU); ctx.fill();
      }
    } else if (index===1) {
      box(0,12,0,39,16,19,red);
      for (const x of [-12,0,12]) box(x,18,9.6*side,8,8,1,['#ffe7a0','#ffc176','#fff7da']);
      box(0,14,0,40,1,20,gold); box(0,28,0,42,4,22,green);
    } else {
      box(0,12,0,39,8,20,green);
      for (const x of [-9,9]) {
        const h=x<0 ? 9 : 14;
        box(x,20,0,15,h,15,x<0 ? gold : red);
        box(x,20,0,3,h+1,16,x<0 ? red : gold);
      }
    }
    ctx.globalAlpha=1;
  }
  let last=0, distance=0;
  function draw(now,still) {
    if (still && last===-1) return;
    if (!still && last>0) distance+=speed*Math.min(.1,(now-last)/1000);
    last=still ? -1 : now;
    for (const ctx of [near,far]) ctx.clearRect(0,450,440,150);
    const cars=[0,54,102].map((offset,index)=>{
      const a=(distance+45-offset)/radius;
      return {a,index,z:Math.cos(a),length:index ? 41 : 52};
    });
    for (let i=1; i<cars.length; i++) {
      const a=cars[i].a, b=cars[i-1].a;
      path(Math.cos((a+b)/2)>0 ? near : far,[rail(a,radius,8),rail(b,radius,8)],'#ca9453',2.6);
    }
    for (const car of cars.sort((a,b)=>a.z-b.z)) carriage(car,distance);
  }
  return {draw,track:track.canvas,far:far.canvas,near:near.canvas};
}

function createTreeFx(canvas, viewport) {
  const drawing = canvas.closest('.tree-drawing');
  if (!drawing || !viewport) return null;
  drawing.querySelectorAll(':scope > .tree-fx').forEach(el => el.remove());
  const host = canvas.closest('.tree-scene, .decor-preview') || viewport;
  const back = document.createElement('div'), front = document.createElement('div');
  back.className = 'tree-fx tree-fx-back'; front.className = 'tree-fx tree-fx-front';
  back.setAttribute('aria-hidden', 'true'); front.setAttribute('aria-hidden', 'true');
  back.innerHTML = TREE_AURORA_HTML;
  front.innerHTML = TREE_DECO_GIFTS_SVG;
  const railway = createRailway(back, front);
  drawing.append(back, front);
  return {
    back, front, host, drawing, railway,
    palette(design) {
      const colors = treeAuroraPalette(design);
      for (let i = 0; i < 4; i++) {
        const name = '--aurora-' + 'abcd'[i], value = colors[i];
        back.style.setProperty(name, value); front.style.setProperty(name, value);
        host.style.setProperty(name, value);
      }
      back.dataset.theme = front.dataset.theme = String(design.theme || 0);
      back.dataset.lights = front.dataset.lights = String(design.lights || 0);
    },
    position() {
      const cr = canvas.getBoundingClientRect(), dr = drawing.getBoundingClientRect();
      if (!cr.width || !cr.height || !dr.width || !dr.height) return;
      const style = { left: (cr.left - dr.left).toFixed(2) + 'px', top: (cr.top - dr.top).toFixed(2) + 'px', width: cr.width.toFixed(2) + 'px', height: cr.height.toFixed(2) + 'px' };
      for (const el of [back, front]) Object.assign(el.style, style);
    },
    destroy() {
      back.remove(); front.remove();
      for (const name of ['--aurora-a', '--aurora-b', '--aurora-c', '--aurora-d']) host.style.removeProperty(name);
    },
  };
}

// Spring-driven 3D gift boxes. The pivot keeps its projected left/top (Rust
// `gift_layout::project`), while these CSS custom properties move only the
// inner `.gift-body`/`.gift-lid`, so hit targets never move.
function createGiftPhysics(buttons, pivots, reduced) {
  const count = Math.min(buttons.length, pivots.length);
  if (!count) return null;
  const states = Array.from({ length: count }, (_, i) => {
    const button = buttons[i], pivot = pivots[i];
    const opened = button.classList.contains('is-opened') || pivot.classList.contains('unwrapped');
    return { i, button, pivot, opened, opening: false, hover: false, angle: 0, angVel: 0, lift: 0, liftVel: 0, lid: opened ? 62 : 0, lidVel: 0 };
  });
  const restingLid = s => (s.opened || s.opening ? 62 : 0);
  const write = s => {
    const style = s.pivot.style;
    style.setProperty('--gift-swing', (s.angle * 57.29578).toFixed(2));
    style.setProperty('--gift-lift', s.lift.toFixed(2) + 'px');
    style.setProperty('--gift-lid', clamp(s.lid, -6, 96).toFixed(2));
    style.setProperty('--gift-lid-lift', clamp(s.lid * .045, 0, 4.2).toFixed(2));
    style.setProperty('--gift-turn', (-28 + s.angle * 30).toFixed(2));
    style.setProperty('--gift-tilt', (-18 - s.lift * .8).toFixed(2));
    style.setProperty('--gift-shadow', clamp(1 + s.lift * .05, .58, 1.16).toFixed(3));
  };
  const controller = new AbortController();
  const kick = (s, kind) => {
    if (reduced.matches) return;
    const dir = s.i % 2 ? -1 : 1;
    if (kind === 'hover') { s.liftVel -= 26; s.angVel += dir * .7; }
    else if (kind === 'focus') { s.liftVel -= 20; s.angVel += dir * .9; }
    else if (kind === 'down') { s.angVel += dir * 2.1; s.liftVel -= 36; }
    else if (kind === 'click') { s.angVel += dir * 3.4; s.liftVel -= 58; s.lidVel += 90; }
  };
  for (const s of states) {
    const opts = { signal: controller.signal, passive: true };
    s.button.addEventListener('pointerenter', () => { s.hover = true; kick(s, 'hover'); }, opts);
    s.button.addEventListener('pointerleave', () => { s.hover = false; }, opts);
    s.button.addEventListener('pointerdown', () => kick(s, 'down'), opts);
    s.button.addEventListener('focus', () => kick(s, 'focus'), opts);
    s.button.addEventListener('click', () => kick(s, 'click'), opts);
    write(s);
  }
  let prev = 0;
  function applyStatic() {
    for (const s of states) {
      s.opened = s.button.classList.contains('is-opened') || s.pivot.classList.contains('unwrapped');
      s.opening = s.button.classList.contains('is-opening') || s.pivot.classList.contains('untying');
      s.hover = false;
      Object.assign(s, { angle: 0, angVel: 0, lift: 0, liftVel: 0, lid: s.opened || s.opening ? 62 : 0, lidVel: 0 });
      write(s);
    }
  }
  function step(time) {
    if (reduced.matches) { if (prev !== -1) { prev = -1; applyStatic(); } return; }
    if (prev < 0) { prev = 0; applyStatic(); }
    const dt = prev ? clamp((time - prev) / 1000, .001, .033) : .016;
    prev = time;
    for (const s of states) {
      const opening = s.button.classList.contains('is-opening') || s.pivot.classList.contains('untying');
      const opened = s.button.classList.contains('is-opened') || s.pivot.classList.contains('unwrapped');
      if (opening && !s.opening) {
        const dir = s.i % 2 ? -1 : 1;
        s.angVel += dir * 7.4; s.liftVel -= 150; s.lidVel += 190; s.angle += dir * .03;
      }
      if (!opened && s.opened) { s.lidVel -= 70; s.liftVel -= 40; s.angVel += (s.i % 2 ? -1 : 1) * 1.4; }
      s.opening = opening; s.opened = opened;
      const idle = Math.sin(time * .0011 + s.i * 1.7 + .4) * .052 + Math.sin(time * .00047 + s.i * 2.3) * .026;
      const targetAngle = idle + (opening ? (s.i % 2 ? -.2 : .2) : 0);
      const targetLid = restingLid(s), targetLift = s.hover ? -2.4 : 0;
      s.angVel += ((targetAngle - s.angle) * 34 - s.angVel * 2.15) * dt; s.angle += s.angVel * dt;
      s.lidVel += ((targetLid - s.lid) * 84 - s.lidVel * 6) * dt; s.lid += s.lidVel * dt;
      s.liftVel += ((targetLift - s.lift) * 130 - s.liftVel * 13) * dt; s.lift += s.liftVel * dt;
      write(s);
    }
  }
  return {
    step,
    sync() { if (reduced.matches) { prev = -1; applyStatic(); } else if (prev < 0) { prev = 0; applyStatic(); } },
    destroy() { controller.abort(); },
  };
}

export function createTreeScene(canvas, roomGifts = false) {
  // Choose once per renderer, avoiding geometry rebuilds during resize/rotation.
  // Dense fascicles get fewer samples but retain their defining needle count.
  const detail = document.documentElement.hasAttribute('data-lite') ? .55 : matchMedia('(max-width: 760px)').matches ? .72 : 1;
  let gl = null, ctx = null, program = null, buffer = null, uniforms = {}, attributes = {};
  let meshProgram = null, meshBuffer = null, meshUniforms = {}, meshAttributes = {}, botanical = null, botanicalKey = '', lastDensity = -1;
  let solidBuffer = null, solids = null, lightTexture, lightMap, lightKey;
  let impulse=0, sway=0, kick=.22;
  let pixelLimit=2, renderAverage=0, measuredFrames=0, frameInterval=gl ? 30 : 48;
  const viewport=canvas.closest('.tree-viewport');
  const keepsakes=viewport?.querySelector('winter-keepsakes');
  let pegs=[];
  const touch=event=>{if(!event.target.closest('button')) {impulse=performance.now();kick=.22;}};
  viewport?.addEventListener('pointerdown',touch);
  let points = new Float32Array(), design = null;
  let geometryDirty = false;
  const pitch = 0;
  let stage = 5, yaw = 0, frame = 0, last = 0, changedAt = 0, dirty = true, disposed = false, lost = false;
  // View-only frames (auto-rotation) are skipped while the canvas is offscreen;
  // design, resize, motion and context updates still render once immediately.
  let onScreen = true, viewOnly = false, screenObserver = null;
  let meshLayout = null;
  const pointLayout = [['aPosition', 3, 0], ['aSocket', 3, 3], ['aColor', 3, 6], ['aInfo', 4, 9]];
  const reduced = { get matches() { return document.documentElement.dataset.motion === 'reduce'; } };
  const reveal = [1, 0, 0, 0, 0, 0];
  const giftLayer = roomGifts ? canvas.closest('.tree-viewport')?.querySelector('.tree-gifts') : null;
  const giftButtons = giftLayer ? [...giftLayer.querySelectorAll('.tree-gift')] : [];
  const giftArt = giftLayer ? [...giftLayer.querySelectorAll('.gift-pivot')] : [];
  const giftLeaders = giftLayer ? [...giftLayer.querySelectorAll('.tree-gift-leaders line')] : [];
  const fx = createTreeFx(canvas, viewport);
  const giftPhysics = createGiftPhysics(giftButtons, giftArt, reduced);
  if (typeof window !== 'undefined') window.__treeCatalog = TREE_ORNAMENTS;
  if (fx && giftLayer) giftLayer.dataset.fx = 'on';
  const stats = { frames: 0, particles: 0, ledParticles: 0, snowParticles: 0, needles: 0, triangles: 0, branches: 0, foliageBuilds: 0, geometryMs: 0, drawCalls: 0, backend: 'canvas' };
  try {
    gl = canvas.getContext('webgl', { alpha: true, antialias: true, depth: true, powerPreference: 'low-power', premultipliedAlpha: false });
  } catch { /* The same individual needles have a Canvas fallback. */ }
  function link(vertexText, fragmentText) {
    const vertex = compile(gl, gl.VERTEX_SHADER, vertexText), fragment = compile(gl, gl.FRAGMENT_SHADER, fragmentText);
    const linked = gl.createProgram(); gl.attachShader(linked, vertex); gl.attachShader(linked, fragment); gl.linkProgram(linked);
    gl.deleteShader(vertex); gl.deleteShader(fragment);
    if (!gl.getProgramParameter(linked, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(linked));
    return linked;
  }
  function setupGL() {
    program = link(vertexSource, fragmentSource); meshProgram = link(meshVertexSource, meshFragmentSource);
    buffer = gl.createBuffer(); meshBuffer = gl.createBuffer(); solidBuffer = gl.createBuffer();
    for (const key of ['uViewport', 'uView', 'uRatio', 'uTime', 'uMorph', 'uMotion', 'uBrightness', 'uReduced', 'uTheme', 'uReveal[0]']) uniforms[key] = gl.getUniformLocation(program, key);
    for (const key of ['aPosition', 'aSocket', 'aColor', 'aInfo']) attributes[key] = gl.getAttribLocation(program, key);
    for (const key of ['uViewport', 'uView', 'uMorph', 'uSway', 'uSpill', 'uCandle', 'uDensity', 'uFrost', 'uSpread', 'uTheme', 'uReveal[0]']) meshUniforms[key] = gl.getUniformLocation(meshProgram, key);
    meshLayout = [['aPosition', 3, gl.FLOAT, false, 0], ['aNormal', 3, gl.BYTE, true, 12], ['aColor', 3, gl.UNSIGNED_BYTE, true, 15], ['aMaterial', 2, gl.UNSIGNED_BYTE, false, 18]];
    lightTexture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,lightTexture);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    lightKey=null;
    for (const key of ['aPosition', 'aNormal', 'aColor', 'aMaterial']) meshAttributes[key] = gl.getAttribLocation(meshProgram, key);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.disable(gl.CULL_FACE);
    stats.backend = 'webgl'; canvas.dataset.renderer = 'webgl';
  }
  if (gl) {
    try { setupGL(); } catch (error) { canvas.dataset.renderError = String(error); gl = null; }
  }
  if (!gl) { ctx = canvas.getContext('2d'); canvas.dataset.renderer = 'canvas'; }
  if (!gl && !ctx) throw new Error('Không mở được phần xem cây. Hãy tải lại trang.');
  frameInterval=gl ? 30 : 48;
  function upload() {
    if (!gl || !buffer || lost) return;
    const vertices = new Float32Array(points.length / 10 * 13);
    for (let i = 0; i < points.length; i += 10) {
      const j = i / 10 * 13;
      vertices.set(points.subarray(i, i + 3), j);
      // Seat each bulb just above its cable, never on the previous tree.
      if (points[i+8]===2) vertices.set(socketOffset(points[i],points[i+2]),j+3);
      vertices.set(points.subarray(i + 3, i + 10), j + 6);
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer); gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
  }
  function uploadBotanical() {
    if (!gl || !botanical || lost) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, meshBuffer); gl.bufferData(gl.ARRAY_BUFFER, botanical.mesh, gl.STATIC_DRAW);
  }
  function uploadSolids() {
    if (!gl || !solids || lost) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, solidBuffer); gl.bufferData(gl.ARRAY_BUFFER, solids.mesh, gl.STATIC_DRAW);
  }
  function bind(target, locations, layout, stride) {
    // Both programs use four attributes; reset all four when changing their layouts.
    gl.bindBuffer(gl.ARRAY_BUFFER, target);
    for (const [name, size, offset] of layout) {
      gl.enableVertexAttribArray(locations[name]); gl.vertexAttribPointer(locations[name], size, gl.FLOAT, false, stride * 4, offset * 4);
    }
  }
  function resize() {
    const r = canvas.getBoundingClientRect();
    // Supersample small in-page trees on standard-density displays, so thin
    // needles and the golden trim do not flicker as the tree rotates.
    const detail = gl && canvas.closest('.decor-preview') && !document.documentElement.hasAttribute('data-lite') ? Math.min(2,800/r.height) : 1;
    const ratio = clamp(Math.max(devicePixelRatio || 1,detail),1,pixelLimit);
    const w = Math.max(1, Math.round(r.width * ratio)), h = Math.max(1, Math.round(r.height * ratio));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; dirty = true; }
  }
  function drawGL(time, morph) {
    gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.depthMask(true);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.disable(gl.BLEND); gl.useProgram(meshProgram);
    gl.bindBuffer(gl.ARRAY_BUFFER,meshBuffer);
    for (const [name,size,type,normalized,offset] of meshLayout) {
      gl.enableVertexAttribArray(meshAttributes[name]);gl.vertexAttribPointer(meshAttributes[name],size,type,normalized,20,offset);
    }
    gl.uniform2f(meshUniforms.uViewport,canvas.width,canvas.height); gl.uniform2f(meshUniforms.uView,yaw,pitch);
    gl.uniform1f(meshUniforms.uMorph,morph); gl.uniform1f(meshUniforms.uDensity,153+(design.density-45)/55*102);
    gl.uniform1f(meshUniforms.uSpill,design.lights===6?0:reveal[2]*design.brightness/85);
    gl.uniform1f(meshUniforms.uSway,sway);
    gl.uniform1f(meshUniforms.uCandle,(design.accents&32)?(reduced.matches?.65:.65+.32*Math.sin(time*.005)):0);
    gl.uniform1f(meshUniforms.uFrost,design.frost?1:0);
    gl.uniform1f(meshUniforms.uSpread,species[design.species]?.spread||1);
    gl.uniform1f(meshUniforms.uTheme,design.theme||0);
    gl.uniform1fv(meshUniforms['uReveal[0]'],reveal);
    gl.drawArrays(gl.TRIANGLES,0,botanical.mesh.byteLength/20);
    gl.bindBuffer(gl.ARRAY_BUFFER,solidBuffer);
    for (const [name,size,type,normalized,offset] of meshLayout) {
      gl.vertexAttribPointer(meshAttributes[name],size,type,normalized,20,offset);
    }
    gl.drawArrays(gl.TRIANGLES,0,solids.mesh.byteLength/20);
    gl.useProgram(program); gl.enable(gl.BLEND);
    bind(buffer, attributes, pointLayout, 13);
    gl.uniform2f(uniforms.uViewport, canvas.width, canvas.height);
    gl.uniform2f(uniforms.uView, yaw, pitch);
    gl.uniform1f(uniforms.uRatio, 1);
    gl.uniform1f(uniforms.uTime, reduced.matches ? 1 : time / 1000);
    gl.uniform1f(uniforms.uMorph, morph);
    gl.uniform1f(uniforms.uMotion, design.motion); gl.uniform1f(uniforms.uBrightness, design.brightness / 80);
    gl.uniform1f(uniforms.uReduced, reduced.matches ? 1 : 0);
    gl.uniform1f(uniforms.uTheme, design.theme || 0);
    gl.uniform1fv(uniforms['uReveal[0]'], reveal);
    gl.depthMask(false); gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE,gl.ONE,gl.ONE);
    gl.drawArrays(gl.POINTS,0,points.length/10);
    gl.depthMask(true);
    stats.drawCalls = 3;
  }
  function drawCanvas(time, morph) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const scale = canvas.height * .2525, cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    const projected = [];
    const project = (x,y,z) => {
      const xx=x*cy+z*sy,zz=z*cy-x*sy,yy=y*cp-zz*sp,depth=zz*cp+y*sp,p=5.5/(5.5-depth);
      return {x:canvas.width/2+xx*scale*p,y:canvas.height*.505-yy*scale*p,z:depth,p};
    };
    // Soft contact shadow and a warm pool of stage light under the tree. Drawn
    // before the opaque pot and skirt so the vessel sits cleanly on top.
    const foot = project(0, -1.685, 0), floorY = foot.y;
    ctx.save();
    ctx.translate(foot.x, floorY); ctx.scale(1, .21);
    const shade = ctx.createRadialGradient(0, 0, 0, 0, 0, scale * .88);
    shade.addColorStop(0, 'rgba(3,10,13,.58)'); shade.addColorStop(.52, 'rgba(3,10,13,.26)'); shade.addColorStop(1, 'rgba(3,10,13,0)');
    ctx.fillStyle = shade; ctx.beginPath(); ctx.arc(0, 0, scale * .88, 0, TAU); ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.translate(foot.x, floorY); ctx.scale(1, .25);
    const pool = ctx.createRadialGradient(0, 0, 0, 0, 0, scale * .8);
    pool.addColorStop(0, 'rgba(255,198,112,.15)'); pool.addColorStop(.42, 'rgba(255,168,92,.06)'); pool.addColorStop(1, 'rgba(255,150,80,0)');
    ctx.fillStyle = pool; ctx.beginPath(); ctx.arc(0, 0, scale * .8, 0, TAU); ctx.fill();
    ctx.restore();
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    const densityLimit=153+(design.density-45)/55*102;
    const spread=species[design.species]?.spread||1;
    const spill=design.lights<6 && lightMap && reveal[2] ? design.brightness*reveal[2]/30000 : 0;
    for(const faces of [botanical.faces,solids.faces]) for(let i=0;i<faces.length;i+=18) {
      const layer=faces[i+17];
      if(faces[i+15]>densityLimit) continue;
      const grow=layer===1 ? 1 : smooth(clamp(reveal[layer]/.6));
      if(grow<.025) continue;
      const radial=(.35+.65*grow)*(.97+.03*morph),drop=(1-grow)*.12;
      const track=layer===3 && faces[i+15]!==0;
      const vertices=[];
      let depthSum=0;
      for(let k=0;k<9;k+=3) {
        const x=faces[i+k], y=faces[i+k+1], z=faces[i+k+2];
        const arm=track ? clamp(faces[i+15]-y,0,.2) : 0;
        const px=(x+z*arm*sway)*radial, py=y-drop+.5*arm*sway*sway*(x*x+z*z), pz=(z-x*arm*sway)*radial;
        const xx=px*cy+pz*sy, zz=pz*cy-px*sy, yy=py*cp-zz*sp, depth=zz*cp+py*sp, p=5.5/(5.5-depth);
        depthSum+=depth;
        vertices.push({x:canvas.width/2+xx*scale*p, y:canvas.height*.505-yy*scale*p, z:depth});
      }
      let nx=faces[i+12]*cy+faces[i+14]*sy, ny=faces[i+13], nz=faces[i+14]*cy-faces[i+12]*sy;
      const tilt=ny*cp-nz*sp; nz=nz*cp+ny*sp; ny=tilt;
      if(nz<0){nx=-nx;ny=-ny;nz=-nz;}
      const sh=faces[i+16], rim=Math.pow(1-clamp(nz),2.5);
      let r=faces[i+9], g=faces[i+10], b=faces[i+11];
      if(layer===1) {
        // Foliage: warm shoulders, cooler recesses and canopy-depth ambient occlusion.
        const cx=(faces[i]+faces[i+3]+faces[i+6])/3, cyy=(faces[i+1]+faces[i+4]+faces[i+7])/3, cz=(faces[i+2]+faces[i+5]+faces[i+8])/3;
        const t=clamp((1.43-cyy)/2.38,.04,1);
        const outer=(.075+1.03*Math.pow(t,.86))*spread;
        const ao=.70+.34*smooth(clamp(Math.hypot(cx,cz)/Math.max(outer,.06)));
        const key=Math.max(0,-nx*.44+ny*.69+nz*.57);
        const diffuse=.5+.5*clamp(-nx*.52+ny*.64+nz*.56,-1,1);
        const k=(.86+.42*key)*sh*ao;
        r=r*(.52+.66*diffuse)*k+rim*.07;
        g=g*(.64+.49*diffuse)*k+rim*.12;
        b=b*(.76+.22*diffuse)*k+rim*.15;
      } else if(layer===5) {
        // Snow caps: cool high-albedo fill with a crisp glint.
        const lit=(.62+.38*Math.max(0,-nx*.32+ny*.78+nz*.54))*sh;
        const glint=Math.pow(Math.max(0,-nx*.22+ny*.46+nz*.86),14);
        r=r*lit+glint*.55+rim*.10;
        g=g*lit+glint*.68+rim*.13;
        b=b*lit+glint*.78+rim*.15;
      } else if(layer>=3) {
        // Baubles, garland, accents and toppers get warm and cool speculars plus a rim.
        const gleam=Math.max(0,-nx*.43+ny*.58+nz*.69);
        const refl=Math.pow(gleam,40)+.2*Math.pow(gleam,8);
        const k=(.48+.62*gleam)*sh;
        r=r*k+refl*1.02+rim*.20;
        g=g*k+refl*.94+rim*.21;
        b=b*k+refl*.78+rim*.26;
        if(layer===4){r+=faces[i+9]*.12;g+=faces[i+10]*.12;b+=faces[i+11]*.12;}
      } else {
        // Pottery, trunk, skirt and cable: grounded matte shading.
        const cyy=faces[i+1];
        const key=Math.max(0,-nx*.44+ny*.69+nz*.57), bounce=Math.max(0,-nx*.46-ny*.24+nz*.86);
        const ground=.74+.26*smooth(clamp((cyy+1.70)/.34));
        const k=(.60+.46*key+.10*bounce)*ground*sh;
        r=r*k+bounce*.035+rim*.025;
        g=g*k+bounce*.027+rim*.035;
        b=b*k+bounce*.018+rim*.045;
      }
      if(spill) {
        const cell=4*(clamp(Math.round(16+12*faces[i]),0,31)+32*clamp(Math.round(16+12*faces[i+2]),0,31)+1024*clamp(Math.round(16+10*faces[i+1]),0,31));
        const boost=spill*(.48+((r+g+b)/3)*.55);
        r+=lightMap[cell]*boost; g+=lightMap[cell+1]*boost; b+=lightMap[cell+2]*boost;
      }
      projected.push({vertices,z:depthSum/3,fill:`rgb(${Math.round(clamp(r)*255)},${Math.round(clamp(g)*255)},${Math.round(clamp(b)*255)})`,kind:10,alpha:1});
    }
    for (let i=0;i<botanical.wood.length;i+=11) {
      const data=botanical.wood,a=project(data[i],data[i+1],data[i+2]),b=project(data[i+3],data[i+4],data[i+5]);
      projected.push({...a,end:b,z:(a.z+b.z)/2,size:Math.max(.45,data[i+9]*scale*a.p*2),color:data.subarray(i+6,i+9),kind:8,alpha:1});
    }
    for (let i=0;i<botanical.needles.length;i+=12) {
      const data=botanical.needles,delay=(data[i+1]+1.15)/2.58*.4;
      const grow=data[i+11]<=125 ? 1 : smooth(clamp((reveal[1]-delay)/.6));
      if (grow<.025||data[i+11]>densityLimit) continue;
      const radial=(.35+.65*grow)*(.97+.03*morph),drop=(1-grow)*.12;
      const bend=sway*.025*Math.hypot(data[i],data[i+2]);
      const a=project((data[i]+bend)*radial,data[i+1]-drop,data[i+2]*radial),b=project((data[i+3]+bend)*radial,data[i+4]-drop,data[i+5]*radial);
      const light=(.86+.24*clamp((a.z+1.1)/2.2))*data[i+10];
      const color=times(data.subarray(i+6,i+9),light);
      if(spill) {
        const cell=4*(clamp(Math.round(16+12*data[i+3]),0,31)+32*clamp(Math.round(16+12*data[i+5]),0,31)+1024*clamp(Math.round(16+10*data[i+4]),0,31));
        for(let k=0;k<3;k++) color[k]+=lightMap[cell+k]*spill;
      }
      projected.push({...a,end:b,z:(a.z+b.z)/2,size:Math.max(.24,data[i+9]*scale*a.p),color,kind:9,alpha:1});
    }
    for (let i = 0; i < points.length; i += 10) {
      const kind = points[i + 7], layer = points[i + 8], phase = points[i + 9];
      if (reveal[layer] < .02) continue;
      let x = points[i], y = points[i + 1], z = points[i + 2];
      if (layer===2) {
        const offset=socketOffset(x,z);
        x+=offset[0]; z+=offset[2];
      }
      if (kind === 5 && !reduced.matches) y = ((y + 1.85 - time * .000075) % 3.7 + 3.7) % 3.7 - 1.85;
      const delay = layer === 1 ? (points[i + 1] + 1.15) / 2.58 * .4 : 0;
      const grow = smooth(clamp((reveal[layer] - delay) / .6));
      const radial=(.35+.65*grow)*(layer===5 ? 1 : .97+.03*morph);
      x *= radial; z *= radial; y -= (1 - grow) * .12;
      const xx = x * cy + z * sy, zz = z * cy - x * sy, yy = y * cp - zz * sp, depth = zz * cp + y * sp;
      const p = 5.5 / (5.5 - depth);
      let light = 1, flare = .12+.68*smooth(clamp((points[i+6]-31)/5));
      if (kind === 2) {
        if (reduced.matches || design.motion === 3) light = 1;
        else if (design.motion === 0) {
          const seed=phase*71.3+points[i+6], pulse=.5+.5*Math.sin(time*.001*(1.7+.53*Math.sin(seed))+seed);
          flare=.08+pulse**12;
          light=.49+.43*pulse+.33*flare;
        }
        else if (design.motion === 1) light = .66 + .34 * Math.sin(time * .0012);
        else light = .35 + .65 * (.5 + .5 * Math.sin(phase * 2 - time * .0025)) ** 5;
        if (layer===4) { light=.85+.22*light; flare=.62+.48*flare; }
        light *= design.brightness / 80;
      }
      projected.push({ x: canvas.width / 2 + xx * scale * p, y: canvas.height * .505 - yy * scale * p,
        z: depth+(layer===4?.27:0), flare, size: Math.max(.6, points[i + 6] * canvas.height / 1200 * p),
        color: points.subarray(i + 3, i + 6), kind, alpha: grow * light * (.45 + .55 * clamp((depth + 1.2) / 2.4)) * (kind===5?.4:1) });
    }
    projected.sort((a, b) => a.z - b.z);
    for (const p of projected) {
      ctx.globalAlpha = clamp(p.alpha);
      if(p.kind===10) {
        const v=p.vertices;
        ctx.fillStyle=p.fill;ctx.beginPath();
        ctx.moveTo(v[0].x,v[0].y);ctx.lineTo(v[1].x,v[1].y);ctx.lineTo(v[2].x,v[2].y);
        ctx.closePath();ctx.fill();continue;
      }
      const r=Math.round(clamp(p.color[0])*255), g=Math.round(clamp(p.color[1])*255), b=Math.round(clamp(p.color[2])*255);
      if (p.kind===8) {
        ctx.strokeStyle=`rgb(${r},${g},${b})`;ctx.lineWidth=p.size;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.end.x,p.end.y);ctx.stroke();continue;
      }
      if (p.kind===9) {
        const dx=p.end.x-p.x,dy=p.end.y-p.y,length=Math.hypot(dx,dy)||1,wx=-dy/length*p.size,wy=dx/length*p.size;
        const mx=p.x+dx*.44,my=p.y+dy*.44;
        ctx.fillStyle=`rgb(${r},${g},${b})`;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(mx-wx,my-wy);ctx.lineTo(p.end.x,p.end.y);ctx.closePath();ctx.fill();
        ctx.fillStyle=`rgb(${Math.min(255,r*1.18)},${Math.min(255,g*1.18)},${Math.min(255,b*1.14)})`;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.end.x,p.end.y);ctx.lineTo(mx+wx,my+wy);ctx.closePath();ctx.fill();continue;
      }
      if (p.kind === 2) {
        const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
        gradient.addColorStop(0, '#fffdf2'); gradient.addColorStop(.08,'#fff4cf');
        gradient.addColorStop(.17, `rgba(${r},${g},${b},.48)`);
        gradient.addColorStop(.43, `rgba(${r},${g},${b},.11)`); gradient.addColorStop(1, `rgba(${r},${g},${b},0)`);
        ctx.globalCompositeOperation='lighter';
        ctx.fillStyle = gradient;
        ctx.beginPath();ctx.arc(p.x,p.y,p.size,0,TAU);ctx.fill();
        ctx.globalAlpha=clamp(p.alpha*p.flare);ctx.fillStyle=`rgb(${r},${g},${b})`;
        ctx.beginPath();
        for(let i=0;i<8;i++) {
          const angle=TAU*i/8, reach=p.size*(i%2?.048:.78);
          ctx.lineTo(p.x+Math.cos(angle)*reach,p.y+Math.sin(angle)*reach);
        }
        ctx.fill();ctx.globalCompositeOperation='source-over';continue;
      } else ctx.fillStyle = `rgb(${r},${g},${b})`;
      ctx.beginPath();ctx.arc(p.x, p.y, p.size, 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1; stats.drawCalls = projected.length;
  }
  function positionGifts() {
    if (!giftLayer || giftButtons.length !== 6 || giftArt.length !== 6 || !botanical) return;
    const drawing = canvas.getBoundingClientRect(), layer = giftLayer.getBoundingClientRect();
    if (!drawing.width || !drawing.height || !layer.width || !layer.height) return;
    const artHeight=parseFloat(getComputedStyle(giftArt[0]).height)||45;
    const camera=new Float64Array([drawing.width,drawing.height,drawing.left-layer.left,
      drawing.top-layer.top,layer.width,layer.height,yaw,pitch]);
    const points=projectGifts(design.shape,camera,botanical.anchors);
    for (let i=0;i<6;i++) {
      const hanger=botanical.hangers[i];
      const [artX,artY,depth,targetX,targetY]=points.subarray(i*5,i*5+5);
      const artStyle=giftArt[i].style;
      artStyle.left=`${artX}px`;artStyle.top=`${artY}px`;artStyle.zIndex=depth>=0?'2':'1';
      giftArt[i].dataset.hanger=`${artX.toFixed(2)},${artY.toFixed(2)}`;
      giftArt[i].dataset.branch=`${hanger.level}-${hanger.arm}`;
      giftArt[i].dataset.side=depth>=0?'front':'back';
      const style=giftButtons[i].style;
      style.left=`${targetX}px`;style.top=`${targetY}px`;style.zIndex=depth>=0?'4':'3';
      giftButtons[i].dataset.side=depth>=0?'front':'back';
      const leader=giftLeaders[i];
      if (leader) {
        leader.setAttribute('x1',`${artX}`);
        leader.setAttribute('y1',`${artY+artHeight-6}`);
        leader.setAttribute('x2',`${targetX}`);
        leader.setAttribute('y2',`${targetY}`);
      }
    }
    giftLayer.dataset.treeShape=String(design.shape);
  }
  function positionKeepsakes() {
    if(!keepsakes?.childElementCount) return;
    const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
    const h=canvas.clientHeight, center=canvas.offsetLeft+canvas.clientWidth*.5;
    for(const el of keepsakes.children) {
      const [x,y,z]=pegs[+el.dataset.peg];
      const xx=x*cy+z*sy, zz=z*cy-x*sy, yy=y*cp-zz*sp, depth=zz*cp+y*sp;
      const scale=h*.2525*5.5/(5.5-depth);
      el.hidden=stage<3 || zz<-.05;
      el.style.left=`${center+xx*scale}px`;
      el.style.top=`${canvas.offsetTop+h*.505-yy*scale}px`;
      el.style.fontSize=`${clamp(scale*.21,14,36)}px`;
    }
  }
  function render(time, force = false) {
    if (disposed || lost || !design) return;
    if (!force && reduced.matches && !dirty && !geometryDirty) return;
    if (geometryDirty) {
      const start=performance.now(), key=[design.shape,design.species,design.foliage,design.frost].join(':');
      if (key!==botanicalKey) {
        const sampling = detail * (species[design.species].rows >= 5 ? .88 : 1);
        botanical=botanicalGeometry(design,sampling);botanicalKey=key;uploadBotanical();stats.foliageBuilds++;lastDensity=-1;
        stats.branches=botanical.branches;
        pegs=[.39,.62,.78,.49,.25].map((t,i)=>botanical.surface.support(design.shape===3?t*TAU*SPIRAL_TURNS+.13:[-.7,.9,-.2,1.42,.35][i],CROWN_TOP-t*CROWN_HEIGHT));
      }
      const wire=lightStrand(design,botanical.surface);
      const nextLightKey=[design.shape,design.species,design.lights].join(':');
      if(lightKey!==nextLightKey){
        lightKey=nextLightKey;lightMap=lightVolume(design,wire);
        if(gl) gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1024,32,0,gl.RGBA,gl.UNSIGNED_BYTE,lightMap);
      }
      solids=solidGeometry(design,botanical.surface,wire,botanical.needles);uploadSolids();
      stats.triangles=(botanical.mesh.byteLength+solids.mesh.byteLength)/60;
      points = geometry(design,wire); changedAt = time;
      stats.particles=points.length/10;stats.ledParticles=design.lights<6?LED_COUNT:0;stats.snowParticles=design.snow?130:0;
      upload(); geometryDirty = false;
      stats.geometryMs=Math.round((performance.now()-start)*10)/10;
    }
    if (lastDensity!==design.density) {
      const limit=153+(design.density-45)/55*102;stats.needles=0;
      for (let i=11;i<botanical.needles.length;i+=12) if (botanical.needles[i]<=limit) stats.needles++;
      lastDensity=design.density;
    }
    const age=(time-impulse)/1000;
    sway=!reduced.matches&&impulse&&age>=0&&age<1.6 ? kick*Math.sin(age*13)*Math.exp(-age*2.85):0;
    resize();
    // Anchors follow view/geometry/size changes; lights do not move their sockets.
    if (dirty || force) { positionGifts(); positionKeepsakes(); fx?.position(); }
    let building = false;
    for (let i = 0; i < 6; i++) {
      const target = i <= stage ? 1 : 0;
      if (reduced.matches) reveal[i] = target;
      else if (Math.abs(reveal[i] - target) > .001) { reveal[i] += Math.sign(target - reveal[i]) * Math.min(.055, Math.abs(target - reveal[i])); building = true; }
    }
    const morph = reduced.matches ? 1 : smooth(clamp((time - changedAt) / 760));
    if (!force && reduced.matches && !dirty && !building) return;
    const drawStart=performance.now();
    if (gl) drawGL(time, morph); else drawCanvas(time, morph);
    fx?.railway.draw(time, reduced.matches || document.documentElement.hasAttribute('data-lite'));
    viewOnly = false;
    if (!force && !reduced.matches) {
      const duration=performance.now()-drawStart;
      renderAverage=measuredFrames ? renderAverage*.95+duration*.05 : duration;
      measuredFrames++;
      // Conservative, one-way changes avoid rebuilding geometry or quality oscillation.
      if (measuredFrames>=60 && renderAverage>24) pixelLimit=1;
      if (measuredFrames>=90 && renderAverage>35) frameInterval=66;
      if (measuredFrames===1 || measuredFrames%30===0) {
        canvas.dataset.drawMs=renderAverage.toFixed(2);
        canvas.dataset.pixelLimit=String(pixelLimit);
        canvas.dataset.frameInterval=String(frameInterval);
      }
    } else if (canvas.dataset.drawMs===undefined || (!force && reduced.matches)) {
      // Reduced motion draws rarely; keep the debug fields populated and fresh.
      canvas.dataset.drawMs=(performance.now()-drawStart).toFixed(2);
      canvas.dataset.pixelLimit=String(pixelLimit);
      canvas.dataset.frameInterval=String(frameInterval);
    }
    stats.frames++; dirty = false;
    canvas.dataset.frames = String(stats.frames); canvas.dataset.drawCalls = String(stats.drawCalls);
    canvas.dataset.particles = String(stats.particles); canvas.dataset.stage = String(stage);
    canvas.dataset.ledParticles=String(stats.ledParticles);canvas.dataset.snowParticles=String(stats.snowParticles);
    canvas.dataset.needles=String(stats.needles);canvas.dataset.triangles=String(stats.triangles);canvas.dataset.branches=String(stats.branches);
    canvas.dataset.foliageBuilds=String(stats.foliageBuilds);canvas.dataset.geometryMs=String(stats.geometryMs);canvas.dataset.species=String(design.species);
    canvas.dataset.detail=String(detail);canvas.dataset.speciesCount=String(species.length);
  }
  function loop(time) {
    frame = 0;
    if (disposed || lost || document.hidden || !design) return;
    const modal = document.querySelector('dialog[open] dialog[open],dialog.winter-panel[open]') || document.querySelector('dialog[open]');
    const covered = !!modal && !modal.contains(canvas);
    if (!covered) giftPhysics?.step(time);
    if (time - last > frameInterval) {
      last = time;
      // Auto-rotation only touches the view; while offscreen those frames are
      // deferred. Design/size/motion changes still draw once so state stays fresh.
      if (onScreen || (dirty && !viewOnly)) {
        if (!covered) render(time);
      }
    }
    schedule();
  }
  function schedule() {
    if (frame || disposed || lost || document.hidden) return;
    if (!onScreen && (viewOnly || !dirty)) return;
    if (reduced.matches && !dirty && !geometryDirty) return;
    frame = requestAnimationFrame(loop);
  }
  const motion = () => { viewOnly = false; dirty = true; giftPhysics?.sync(); schedule(); };
  // Capture the transient WebGL buffer before the dialog pauses rendering.
  const roomSnapshot = event => {
    if (disposed || lost || !design) return;
    render(performance.now(), true);
    const image = document.createElement('canvas');
    image.width = canvas.width; image.height = canvas.height;
    const c = image.getContext('2d');
    const rail = layer => c.drawImage(layer,0,image.height*.75,image.width,image.height*.25);
    if (fx) { rail(fx.railway.track); rail(fx.railway.far); }
    c.drawImage(canvas,0,0);
    if (fx) rail(fx.railway.near);
    event.detail.url = image.toDataURL();
  };
  canvas.addEventListener('room-snapshot', roomSnapshot);
  const visibility = () => { if (document.hidden) { cancelAnimationFrame(frame); frame = 0; } else motion(); };
  const resizeGifts = () => { motion(); positionGifts(); fx?.position(); };
  const observer = new ResizeObserver(resizeGifts);
  const keepsakeObserver = new MutationObserver(motion);
  if (keepsakes) keepsakeObserver.observe(keepsakes,{childList:true,subtree:true,attributes:true,attributeFilter:['data-peg']});
  observer.observe(canvas); if (giftLayer) observer.observe(giftLayer);
  window.addEventListener('resize', resizeGifts);
  const motionObserver = new MutationObserver(motion);
  motionObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-motion'] });
  document.addEventListener('visibilitychange', visibility);
  if (typeof IntersectionObserver === 'function') {
    screenObserver = new IntersectionObserver(entries => {
      const visible = entries.some(entry => entry.isIntersecting);
      if (visible === onScreen) return;
      onScreen = visible;
      if (onScreen) motion();
    }, { rootMargin: '120px' });
    screenObserver.observe(canvas);
  }
  const contextLost = e => { e.preventDefault(); lost = true; canvas.dataset.contextLost = 'true'; };
  const contextRestored = () => { lost = false; setupGL(); uploadBotanical(); geometryDirty = true; motion(); delete canvas.dataset.contextLost; };
  canvas.addEventListener('webglcontextlost', contextLost); canvas.addEventListener('webglcontextrestored', contextRestored);
  frame = requestAnimationFrame(loop);
  return {
    update(raw, nextStage) {
      const next = unpack(raw);
      if (stage !== nextStage) { stage = nextStage; dirty = true; }
      if (!design || ['shape', 'species', 'foliage', 'frost', 'accents', 'skirt', 'theme', 'lights', 'ornaments', 'count', 'garland', 'topper', 'base', 'snow'].some(k => next[k] !== design[k])) {
        // Coalesce range-input events into one geometry rebuild per rendered frame.
        geometryDirty = true;
      }
      design = next; fx?.palette(next); motion();
    },
    view(y) {
      if (yaw === y) return;
      if(onScreen && Math.abs(y-yaw)>.035){kick=clamp((yaw-y)*3,-.36,.36);impulse=performance.now();}
      yaw=y;viewOnly=true;dirty=true;schedule();
    },
    stats() { return { ...stats }; },
    async save() {
      if (document.fonts) await Promise.race([document.fonts.ready, new Promise(resolve => setTimeout(resolve, 2500))]);
      if (disposed || lost) throw new Error('Phần xem cây đang khởi động lại. Hãy thử lại.');
      const time = performance.now();
      render(time, true);
      const image = document.createElement('canvas'); image.width = 1200; image.height = 1600;
      const c = image.getContext('2d');
      const background = c.createRadialGradient(600, 680, 10, 600, 700, 1000);
      background.addColorStop(0, '#1c4740'); background.addColorStop(.6, '#102d2c'); background.addColorStop(1, '#081b21');
      c.fillStyle = background; c.fillRect(0, 0, 1200, 1600);
      for (let i = 0; i < 100; i++) { c.globalAlpha = .12 + random(i) * .35; c.fillStyle = '#f6dcab'; c.beginPath(); c.arc(random(i + 7) * 1200, random(i + 12) * 1600, 1 + random(i + 4) * 2, 0, TAU); c.fill(); }
      c.globalAlpha = 1; c.textAlign = 'center'; c.fillStyle = '#dec69d'; c.font = '500 18px "Be Vietnam Pro"'; c.fillText('MỘT CÂY THÔNG, MỘT MÙA CỦA RIÊNG MÌNH', 600, 100);
      const treeWidth = 900, treeHeight = Math.round(treeWidth * 600 / 440);
      const originalSize = [canvas.width, canvas.height], originalReveal = [...reveal];
      try {
        // Render the finished tree at print resolution even when its live preview is tiny.
        canvas.width = treeWidth; canvas.height = treeHeight; reveal.fill(1);
        if (gl) drawGL(time, 1); else drawCanvas(time, 1);
        c.drawImage(canvas, (1200 - treeWidth) / 2, 180 + (1150 - treeHeight) / 2, treeWidth, treeHeight);
      } finally {
        [canvas.width, canvas.height] = originalSize;
        reveal.splice(0, 6, ...originalReveal);
        dirty = true; render(time, true);
      }
      c.fillStyle = '#ffedca'; c.font = '52px "Pattaya"'; c.fillText(design.name, 600, 1430, 1040);
      c.fillStyle = '#9db6a9'; c.font = '400 18px "Be Vietnam Pro"'; c.fillText('Decor my tree · Made with Tiny', 600, 1500);
      const blob = await new Promise(resolve => image.toBlob(resolve, 'image/png'));
      if (!blob) throw new Error('Chưa tạo được ảnh cây. Hãy thử lại.');
      const url = URL.createObjectURL(blob), a = document.createElement('a'); a.href = url; a.download = 'cay-thong-cua-minh.png'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 5000);
    },
    destroy() {
      canvas.removeEventListener('room-snapshot',roomSnapshot);
      viewport?.removeEventListener('pointerdown',touch);
      fx?.destroy(); giftPhysics?.destroy();
      if(gl && !lost) gl.deleteTexture(lightTexture);
      disposed = true; cancelAnimationFrame(frame); observer.disconnect(); screenObserver?.disconnect(); keepsakeObserver.disconnect(); motionObserver.disconnect(); window.removeEventListener('resize', resizeGifts); document.removeEventListener('visibilitychange', visibility);
      canvas.removeEventListener('webglcontextlost', contextLost); canvas.removeEventListener('webglcontextrestored', contextRestored);
      if (gl && !lost) { gl.deleteBuffer(buffer); gl.deleteBuffer(meshBuffer); gl.deleteBuffer(solidBuffer); gl.deleteProgram(program); gl.deleteProgram(meshProgram); gl.getExtension('WEBGL_lose_context')?.loseContext(); }
    },
  };
}

export function updateTreeScene(scene, design, stage) { scene.update(design, stage); }
export function viewTreeScene(scene, yaw, pitch) { scene.view(yaw, pitch); }
export function destroyTreeScene(scene) { scene.destroy(); }
export function saveTreeScene(scene) { return scene.save(); }
