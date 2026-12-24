// Room model catalog — lighting group.
// 44 original, self-contained inline-SVG light fixtures for the Noël room decorator.
// No <defs> ids, scripts, external references, or event attributes are used.

const halo = (cx, cy, r, color = '#ffb347') =>
  [
    [1, 0.07],
    [0.8, 0.11],
    [0.6, 0.17],
    [0.42, 0.26],
  ]
    .map(
      ([scale, opacity]) =>
        `<circle cx="${cx}" cy="${cy}" r="${(r * scale).toFixed(1)}" fill="${color}" opacity="${opacity}"/>`,
    )
    .join('');

const pool = (cx, cy, rx, ry, color = '#ffcf7a') =>
  [
    [1, 0.08],
    [0.72, 0.14],
    [0.46, 0.22],
  ]
    .map(
      ([scale, opacity]) =>
        `<ellipse cx="${cx}" cy="${cy}" rx="${(rx * scale).toFixed(1)}" ry="${(ry * scale).toFixed(1)}" fill="${color}" opacity="${opacity}"/>`,
    )
    .join('');

const bulb = (cx, cy, r, color = '#ffcf6b') =>
  [
    [(r * 2.8).toFixed(1), 0.08, color],
    [(r * 1.85).toFixed(1), 0.15, color],
    [(r * 1.15).toFixed(1), 0.28, color],
    [r, 0.95, color],
    [(r * 0.5).toFixed(1), 0.96, '#fffdf0'],
  ]
    .map(
      ([radius, opacity, fill]) =>
        `<circle cx="${cx}" cy="${cy}" r="${radius}" fill="${fill}" opacity="${opacity}"/>`,
    )
    .join('');

const star5 = (cx, cy, outer, inner, fill, stroke = '#b9782d', sw = 2) => {
  const points = [];
  for (let i = 0; i < 10; i += 1) {
    const radius = i % 2 === 0 ? outer : inner;
    const angle = (-90 + i * 36) * (Math.PI / 180);
    points.push(`${(cx + radius * Math.cos(angle)).toFixed(1)},${(cy + radius * Math.sin(angle)).toFixed(1)}`);
  }
  return `<polygon points="${points.join(' ')}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`;
};

const models = [
  {
    id: 'lighting-floor-tripod',
    name: 'Đèn sàn chân gỗ ba chân',
    category: 'lighting',
    tags: ['den', 'san', 'chan', 'go', 'am'],
    layer: 'back',
    anchor: 'floor',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      ${halo(80, 46, 58, '#ffb85c')}
      ${pool(80, 150, 60, 12, '#ffcf7a')}
      <path d="M78 104 L42 148" stroke="#8c5525" stroke-width="5" stroke-linecap="round" fill="none"/>
      <path d="M82 104 L118 148" stroke="#8c5525" stroke-width="5" stroke-linecap="round" fill="none"/>
      <path d="M80 106 L80 150" stroke="#6b3f22" stroke-width="4.5" stroke-linecap="round" fill="none"/>
      <path d="M45 149 L38 150 M115 149 L122 150" stroke="#d99a3d" stroke-width="3" stroke-linecap="round"/>
      <path d="M60 126 Q80 118 100 126" stroke="#b9782d" stroke-width="3" stroke-linecap="round" fill="none"/>
      <rect x="77" y="62" width="6" height="44" rx="3" fill="#c98a3a"/>
      <path d="M79 66 L79 102" stroke="#ffe08a" stroke-width="1.5" opacity="0.55" stroke-linecap="round"/>
      <circle cx="80" cy="104" r="9" fill="#b9782d"/>
      <circle cx="80" cy="104" r="4.5" fill="#ffe08a"/>
      <path d="M50 28 L110 28 L124 64 L36 64 Z" fill="#ffd98a" stroke="#8c5525" stroke-width="3" stroke-linejoin="round"/>
      <path d="M56 33 L64 33 L55 59 L47 59 Z" fill="#fff3c4" opacity="0.62"/>
      <path d="M66 29 L62 63 M96 29 L102 63" stroke="#d99a3d" stroke-width="2" opacity="0.65" fill="none"/>
      <ellipse cx="80" cy="64" rx="44" ry="7" fill="#fff3c4" opacity="0.72"/>
      <ellipse cx="80" cy="65" rx="28" ry="4" fill="#fffdf0" opacity="0.85"/>
      <rect x="68" y="21" width="24" height="8" rx="3" fill="#8c5525"/>
      <circle cx="80" cy="20" r="4" fill="#d99a3d"/>
      <path d="M113 67 L114 86" stroke="#d99a3d" stroke-width="2" stroke-linecap="round"/>
      <circle cx="114" cy="89" r="3.5" fill="#ffd36b"/>
      <path d="M36 64 Q80 72 124 64" stroke="#6b3f22" stroke-width="2" fill="none" opacity="0.7"/>
    </svg>`,
  },
  {
    id: 'lighting-floor-arc',
    name: 'Đèn sàn cánh cung đồng',
    category: 'lighting',
    tags: ['den', 'san', 'vong', 'dong', 'thanhlich'],
    layer: 'back',
    anchor: 'floor',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      ${halo(122, 88, 50, '#ffcf6b')}
      ${pool(122, 150, 38, 10, '#ffd98a')}
      <ellipse cx="38" cy="146" rx="29" ry="8" fill="#4a3a35" stroke="#b9782d" stroke-width="2"/>
      <ellipse cx="38" cy="143" rx="18" ry="4" fill="#8c7a6a" opacity="0.65"/>
      <path d="M38 140 L38 48 Q38 16 78 16 Q110 16 118 52" stroke="#c98a3a" stroke-width="6" fill="none" stroke-linecap="round"/>
      <path d="M38 136 L38 50 Q38 20 78 20 Q106 20 114 50" stroke="#ffe0a0" stroke-width="1.6" fill="none" opacity="0.5" stroke-linecap="round"/>
      <circle cx="38" cy="48" r="6" fill="#b9782d"/>
      <circle cx="38" cy="48" r="2.5" fill="#ffe08a"/>
      <path d="M77 16 L79 26" stroke="#8c5525" stroke-width="3"/>
      <path d="M70 28 L88 28 L84 38 L74 38 Z" fill="#8c5525" stroke="#d99a3d" stroke-width="2"/>
      <circle cx="79" cy="28" r="4" fill="#ffd36b"/>
      <path d="M118 52 L118 64" stroke="#8c5525" stroke-width="3"/>
      <path d="M111 64 L125 64 L127 72 L109 72 Z" fill="#b9782d"/>
      <circle cx="122" cy="88" r="25" fill="#ffe3a0" opacity="0.93"/>
      <circle cx="122" cy="88" r="19" fill="#fff3c8" opacity="0.9"/>
      <circle cx="122" cy="88" r="11" fill="#fffdf0"/>
      <path d="M108 79 Q116 70 128 71" stroke="#ffffff" stroke-width="2.5" fill="none" opacity="0.65" stroke-linecap="round"/>
      <path d="M106 98 Q118 110 134 100" stroke="#ff9f43" stroke-width="2" fill="none" opacity="0.55" stroke-linecap="round"/>
      <path d="M122 114 L122 122 M108 111 L103 117 M136 111 L141 117" stroke="#ffd36b" stroke-width="2" stroke-linecap="round" opacity="0.8"/>
      <circle cx="122" cy="122" r="3" fill="#fff3c4"/>
      <path d="M148 62 L150 68 L156 70 L150 72 L148 78 L146 72 L140 70 L146 68 Z" fill="#ffe9a8" opacity="0.8"/>
    </svg>`,
  },
  {
    id: 'lighting-floor-tiffany',
    name: 'Đèn sàn Tiffany hoa văn',
    category: 'lighting',
    tags: ['den', 'san', 'tiffany', 'kinhmau', 'hoa'],
    layer: 'front',
    anchor: 'floor',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      ${halo(80, 52, 62, '#ffb347')}
      ${pool(80, 150, 58, 11, '#ffc46b')}
      <ellipse cx="80" cy="148" rx="31" ry="8" fill="#5a321c" stroke="#d99a3d" stroke-width="2"/>
      <ellipse cx="80" cy="145" rx="20" ry="5" fill="#8c5525"/>
      <ellipse cx="80" cy="140" rx="13" ry="4" fill="#b9782d"/>
      <rect x="76" y="78" width="8" height="62" rx="3" fill="#7a4a22"/>
      <path d="M78 82 L78 138" stroke="#d99a3d" stroke-width="1.6" opacity="0.75"/>
      <circle cx="80" cy="86" r="6" fill="#b9782d"/>
      <circle cx="80" cy="86" r="2.5" fill="#ffe08a"/>
      <ellipse cx="80" cy="79" rx="45" ry="7" fill="#fff3c4" opacity="0.7"/>
      <path d="M80 16 C54 18 36 44 30 78 L58 78 C58 52 66 30 80 16 Z" fill="#ffb347" stroke="#3b2417" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M80 16 C106 18 124 44 130 78 L102 78 C102 52 94 30 80 16 Z" fill="#f08a4b" stroke="#3b2417" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M80 16 C67 31 61 53 59 78 L101 78 C99 53 93 31 80 16 Z" fill="#ffe08a" stroke="#3b2417" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M58 78 C58 61 62 45 68 34 L80 48 L92 34 C98 45 102 61 102 78 Z" fill="#ffd36b" opacity="0.72" stroke="#3b2417" stroke-width="2"/>
      <path d="M49 52 Q56 48 62 54 M111 52 Q104 48 98 54 M42 64 L54 68 M118 64 L106 68" stroke="#3b2417" stroke-width="2" fill="none" opacity="0.6"/>
      <circle cx="67" cy="69" r="5" fill="#3f8f8a" stroke="#3b2417" stroke-width="2"/>
      <circle cx="93" cy="69" r="5" fill="#b83b4a" stroke="#3b2417" stroke-width="2"/>
      <circle cx="80" cy="61" r="4" fill="#fff6d8" stroke="#3b2417" stroke-width="1.5"/>
      <rect x="28" y="76" width="104" height="7" rx="3" fill="#5a321c" stroke="#d99a3d" stroke-width="1.8"/>
      <circle cx="37" cy="87" r="2.6" fill="#ffd36b"/><circle cx="48" cy="88" r="2.6" fill="#b83b4a"/>
      <circle cx="59" cy="87" r="2.6" fill="#3f8f8a"/><circle cx="70" cy="88" r="2.6" fill="#ffd36b"/>
      <circle cx="81" cy="87" r="2.6" fill="#f08a4b"/><circle cx="92" cy="88" r="2.6" fill="#3f8f8a"/>
      <circle cx="103" cy="87" r="2.6" fill="#b83b4a"/><circle cx="114" cy="88" r="2.6" fill="#ffd36b"/>
      <circle cx="124" cy="87" r="2.6" fill="#f08a4b"/>
      <path d="M112 82 L108 101" stroke="#d99a3d" stroke-width="2" stroke-linecap="round"/>
      <circle cx="108" cy="104" r="3.5" fill="#ffe08a"/>
      <circle cx="80" cy="13" r="4.5" fill="#d99a3d"/>
      <path d="M56 24 Q64 20 70 22" stroke="#fff3c4" stroke-width="2.4" fill="none" opacity="0.65" stroke-linecap="round"/>
    </svg>`,
  },
  {
    id: 'lighting-floor-globe',
    name: 'Đèn sàn cầu thủy tinh',
    category: 'lighting',
    tags: ['den', 'san', 'cau', 'thuytinh', 'am'],
    layer: 'back',
    anchor: 'floor',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      ${halo(80, 58, 64, '#ffcf7b')}
      ${pool(80, 150, 58, 11, '#ffcf7b')}
      <path d="M80 122 L52 148 M80 122 L108 148 M80 122 L80 150" stroke="#b9782d" stroke-width="5" stroke-linecap="round" fill="none"/>
      <path d="M50 149 Q44 149 42 145 M110 149 Q116 149 118 145" stroke="#d99a3d" stroke-width="3" fill="none" stroke-linecap="round"/>
      <ellipse cx="80" cy="122" rx="18" ry="6" fill="#b9782d"/>
      <ellipse cx="80" cy="120" rx="10" ry="3.5" fill="#ffe08a"/>
      <rect x="73" y="94" width="14" height="24" rx="4" fill="#b9782d"/>
      <path d="M76 98 L76 114" stroke="#ffe08a" stroke-width="2" opacity="0.65" stroke-linecap="round"/>
      <circle cx="80" cy="58" r="38" fill="#ffcf6b" opacity="0.22"/>
      <circle cx="80" cy="58" r="35" fill="#ffe1a0" opacity="0.55" stroke="#ffd98a" stroke-width="2"/>
      <circle cx="80" cy="58" r="29" fill="#fff0c4" opacity="0.72"/>
      <circle cx="80" cy="58" r="22" fill="#fff9e6" opacity="0.9"/>
      <circle cx="80" cy="58" r="13" fill="#ffffff"/>
      <path d="M54 48 Q80 34 106 48" stroke="#ffffff" stroke-width="3" fill="none" opacity="0.6" stroke-linecap="round"/>
      <path d="M58 80 Q80 94 102 80" stroke="#ff9f43" stroke-width="3" fill="none" opacity="0.5" stroke-linecap="round"/>
      <path d="M62 64 Q70 76 84 80" stroke="#ffffff" stroke-width="2" fill="none" opacity="0.5" stroke-linecap="round"/>
      <rect x="70" y="17" width="20" height="9" rx="4" fill="#b9782d" stroke="#ffe08a" stroke-width="1.5"/>
      <circle cx="80" cy="15" r="4" fill="#d99a3d"/>
      <path d="M128 34 L130 40 L136 42 L130 44 L128 50 L126 44 L120 42 L126 40 Z" fill="#ffe9a8" opacity="0.9"/>
      <circle cx="32" cy="68" r="2.5" fill="#ffe9a8" opacity="0.75"/>
      <circle cx="132" cy="82" r="2" fill="#fff3c4" opacity="0.7"/>
    </svg>`,
  },
  {
    id: 'lighting-floor-rattan',
    name: 'Đèn sàn lồng mây đan',
    category: 'lighting',
    tags: ['den', 'san', 'may', 'dan', 'am'],
    layer: 'back',
    anchor: 'floor',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      ${halo(80, 66, 62, '#ffb85c')}
      ${pool(80, 150, 58, 11, '#ffcf7a')}
      <path d="M62 96 L44 148 M98 96 L116 148 M80 100 L80 150" stroke="#6b3f22" stroke-width="5" stroke-linecap="round" fill="none"/>
      <path d="M42 149 L36 150 M118 149 L124 150" stroke="#d99a3d" stroke-width="3" stroke-linecap="round"/>
      <path d="M50 38 Q80 30 110 38 L116 96 Q80 108 44 96 Z" fill="#e3a857" opacity="0.86" stroke="#8c5525" stroke-width="3" stroke-linejoin="round"/>
      <ellipse cx="80" cy="68" rx="34" ry="28" fill="#ffd36b" opacity="0.5"/>
      <ellipse cx="80" cy="68" rx="19" ry="18" fill="#fff2c0" opacity="0.72"/>
      <path d="M60 40 Q55 70 57 98 M70 37 Q66 70 68 101 M80 36 L80 102 M90 37 Q94 70 92 101 M100 40 Q105 70 103 98" stroke="#a86a2d" stroke-width="2.2" fill="none" opacity="0.85"/>
      <path d="M48 54 Q80 61 112 54 M46 68 Q80 75 114 68 M45 82 Q80 89 115 82" stroke="#ffe0a0" stroke-width="2" fill="none" opacity="0.65"/>
      <path d="M56 44 Q80 33 104 44 M52 88 Q80 100 108 88" stroke="#8c5525" stroke-width="2.2" fill="none" opacity="0.7"/>
      <ellipse cx="80" cy="37" rx="31" ry="7" fill="none" stroke="#b9782d" stroke-width="4"/>
      <ellipse cx="80" cy="97" rx="37" ry="7" fill="none" stroke="#8c5525" stroke-width="4"/>
      <path d="M65 33 Q80 12 95 33" stroke="#6b3f22" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M68 30 Q80 16 92 30" stroke="#d99a3d" stroke-width="1.6" fill="none" opacity="0.7"/>
      <circle cx="80" cy="68" r="5" fill="#fffdf0" opacity="0.9"/>
      <path d="M36 58 L32 64 M124 58 L128 64 M40 80 L35 84 M120 80 L125 84" stroke="#ffe0a0" stroke-width="2" stroke-linecap="round" opacity="0.7"/>
    </svg>`,
  },
  {
    id: 'lighting-floor-reading',
    name: 'Đèn sàn đọc sách cổ điển',
    category: 'lighting',
    tags: ['den', 'san', 'doc', 'co', 'dong'],
    layer: 'front',
    anchor: 'floor',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      ${halo(116, 74, 46, '#ffcf6b')}
      ${pool(118, 150, 42, 10, '#ffcf6b')}
      <ellipse cx="50" cy="146" rx="29" ry="8" fill="#5a321c" stroke="#d99a3d" stroke-width="2"/>
      <ellipse cx="50" cy="143" rx="18" ry="4.5" fill="#8c5525"/>
      <rect x="47" y="58" width="6" height="86" rx="3" fill="#b9782d"/>
      <path d="M49 64 L49 138" stroke="#ffe08a" stroke-width="1.6" opacity="0.6"/>
      <circle cx="50" cy="58" r="7" fill="#d99a3d"/>
      <circle cx="50" cy="58" r="3" fill="#5a321c"/>
      <path d="M52 58 L88 43" stroke="#d99a3d" stroke-width="6" stroke-linecap="round" fill="none"/>
      <circle cx="88" cy="43" r="6.5" fill="#b9782d"/>
      <circle cx="88" cy="43" r="2.6" fill="#ffe08a"/>
      <path d="M90 45 L111 55" stroke="#d99a3d" stroke-width="5" stroke-linecap="round" fill="none"/>
      <circle cx="112" cy="56" r="3.5" fill="#8c5525"/>
      <path d="M95 45 L143 64 L132 92 L87 70 Z" fill="#ffd98a" stroke="#8c5525" stroke-width="3" stroke-linejoin="round"/>
      <path d="M101 51 L111 55 L101 79 L92 75 Z" fill="#fff3c4" opacity="0.6"/>
      <path d="M124 62 L128 78" stroke="#d99a3d" stroke-width="2" opacity="0.6"/>
      <ellipse cx="111" cy="83" rx="20" ry="7" transform="rotate(22 111 83)" fill="#fff3c4" stroke="#d99a3d" stroke-width="2"/>
      <ellipse cx="112" cy="83" rx="12" ry="4" transform="rotate(22 112 83)" fill="#fffdf0"/>
      <circle cx="116" cy="84" r="6" fill="#fffbe8"/>
      <path d="M117 91 L117 100" stroke="#d99a3d" stroke-width="2" stroke-linecap="round"/>
      <circle cx="117" cy="104" r="3.5" fill="#ffe08a"/>
      <path d="M111 108 L111 122 M118 108 L118 122 M125 108 L125 122" stroke="#ffd36b" stroke-width="2" stroke-linecap="round" opacity="0.65"/>
      <path d="M57 96 Q62 106 58 116" stroke="#d99a3d" stroke-width="2" fill="none" stroke-linecap="round"/>
      <circle cx="58" cy="119" r="3" fill="#ffe08a"/>
      <rect x="41" y="128" width="18" height="5" rx="2.5" fill="#5a321c"/>
    </svg>`,
  },
  {
    id: 'lighting-floor-birch',
    name: 'Đèn sàn bạch dương Bắc Âu',
    category: 'lighting',
    tags: ['den', 'san', 'bachduong', 'bacau', 'go'],
    layer: 'back',
    anchor: 'floor',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      ${halo(80, 48, 60, '#ffd27a')}
      ${pool(80, 150, 56, 10, '#ffcf7a')}
      <path d="M80 116 L48 148 M80 116 L112 148 M80 116 L80 150" stroke="#8c5525" stroke-width="5" stroke-linecap="round" fill="none"/>
      <path d="M46 149 L40 150 M114 149 L120 150" stroke="#d99a3d" stroke-width="3" stroke-linecap="round"/>
      <circle cx="80" cy="117" r="8" fill="#b9782d"/>
      <path d="M72 48 L71 132 Q80 139 89 132 L88 48 Z" fill="#f2e8d5" stroke="#8c7a66" stroke-width="2.5" stroke-linejoin="round"/>
      <rect x="74" y="68" width="9" height="3.5" rx="1.5" fill="#4a3a35"/>
      <rect x="82" y="82" width="7" height="3" rx="1.5" fill="#4a3a35"/>
      <rect x="72" y="101" width="10" height="3.5" rx="1.5" fill="#4a3a35"/>
      <rect x="83" y="114" width="6" height="3" rx="1.5" fill="#4a3a35"/>
      <path d="M71 90 Q80 93 89 90 M71 120 Q80 123 89 120" stroke="#c7b8a2" stroke-width="1.5" fill="none"/>
      <path d="M52 25 Q80 18 108 25 L114 63 Q80 72 46 63 Z" fill="#ffe6ac" stroke="#b9782d" stroke-width="3" stroke-linejoin="round"/>
      <ellipse cx="80" cy="42" rx="25" ry="15" fill="#fff3c4" opacity="0.62"/>
      <path d="M64 26 L60 64 M80 24 L80 67 M96 26 L100 64" stroke="#d99a3d" stroke-width="1.8" opacity="0.65" fill="none"/>
      <g stroke="#fff7dd" stroke-width="2" stroke-linecap="round">
        <path d="M66 36 L66 48 M60 42 L72 42 M62 38 L70 46 M70 38 L62 46"/>
        <path d="M96 42 L96 52 M91 47 L101 47 M93 44 L99 50 M99 44 L93 50"/>
      </g>
      <path d="M52 25 Q80 32 108 25" stroke="#ffe08a" stroke-width="2" fill="none" opacity="0.8"/>
      <path d="M68 18 Q80 10 92 18 L90 25 L70 25 Z" fill="#b9782d" stroke="#8c5525" stroke-width="2" stroke-linejoin="round"/>
      <circle cx="80" cy="11" r="4" fill="#d99a3d"/>
      <ellipse cx="80" cy="64" rx="34" ry="6" fill="#ffefc4" opacity="0.45"/>
    </svg>`,
  },
  {
    id: 'lighting-floor-candle',
    name: 'Đèn sàn nến ba ngọn',
    category: 'lighting',
    tags: ['den', 'san', 'nen', 'ba', 'dong'],
    layer: 'front',
    anchor: 'floor',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      ${halo(56, 64, 30, '#ffb347')}
      ${halo(80, 50, 34, '#ffcf6b')}
      ${halo(104, 64, 30, '#ffb347')}
      ${pool(80, 150, 54, 10, '#ffcf7a')}
      <path d="M40 147 Q80 136 120 147" stroke="#3b2417" stroke-width="6" stroke-linecap="round" fill="none"/>
      <path d="M48 147 Q36 144 36 136 M112 147 Q124 144 124 136" stroke="#3b2417" stroke-width="4" stroke-linecap="round" fill="none"/>
      <path d="M80 140 L80 110 M80 130 Q58 132 56 114 M80 126 Q102 128 104 114" stroke="#4a3a35" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M80 138 Q66 130 68 120 M80 134 Q94 126 92 118" stroke="#d99a3d" stroke-width="2" fill="none" stroke-linecap="round"/>
      <ellipse cx="56" cy="98" rx="15" ry="4.5" fill="#b9782d" stroke="#5a321c" stroke-width="2"/>
      <ellipse cx="80" cy="92" rx="16" ry="5" fill="#d99a3d" stroke="#5a321c" stroke-width="2"/>
      <ellipse cx="104" cy="98" rx="15" ry="4.5" fill="#b9782d" stroke="#5a321c" stroke-width="2"/>
      <rect x="50" y="74" width="12" height="24" rx="3" fill="#ffe6b0"/>
      <rect x="73" y="62" width="14" height="30" rx="4" fill="#fff0c8"/>
      <rect x="98" y="72" width="12" height="26" rx="3" fill="#ffe6b0"/>
      <path d="M50 79 Q53 85 50 99 M62 81 Q59 88 62 97 M98 77 Q101 84 98 97 M110 81 Q107 88 110 96" stroke="#fffaf0" stroke-width="2" fill="none" opacity="0.85" stroke-linecap="round"/>
      <path d="M73 69 Q76 76 73 90 M87 66 Q84 74 87 91" stroke="#ffffff" stroke-width="2" fill="none" opacity="0.7" stroke-linecap="round"/>
      <path d="M56 72 L56 67 M80 60 L80 55 M104 70 L104 65" stroke="#4a3a35" stroke-width="2" stroke-linecap="round"/>
      <path d="M56 58 Q48 68 56 74 Q64 68 56 58 Z" fill="#ff9f43"/>
      <path d="M56 63 Q52 69 56 73 Q60 69 56 63 Z" fill="#fff3c4"/>
      <path d="M80 44 Q71 55 80 61 Q89 55 80 44 Z" fill="#ff9f43"/>
      <path d="M80 50 Q75 56 80 60 Q85 56 80 50 Z" fill="#fff8e0"/>
      <path d="M104 56 Q96 66 104 72 Q112 66 104 56 Z" fill="#ff9f43"/>
      <path d="M104 61 Q100 67 104 71 Q108 67 104 61 Z" fill="#fff3c4"/>
      <circle cx="56" cy="92" r="13" fill="#ffd36b" opacity="0.22"/>
      <circle cx="80" cy="86" r="15" fill="#ffe08a" opacity="0.25"/>
      <circle cx="104" cy="92" r="13" fill="#ffd36b" opacity="0.22"/>
    </svg>`,
  },
  {
    id: 'lighting-floor-paper',
    name: 'Đèn sàn giấy washi Nhật',
    category: 'lighting',
    tags: ['den', 'san', 'giay', 'washi', 'nhat'],
    layer: 'back',
    anchor: 'floor',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      ${halo(80, 72, 64, '#ffcf7b')}
      ${pool(80, 152, 56, 10, '#ffcf7a')}
      <path d="M48 146 L112 146 L120 153 L40 153 Z" fill="#5a321c" stroke="#d99a3d" stroke-width="1.5" stroke-linejoin="round"/>
      <rect x="54" y="138" width="52" height="8" rx="3" fill="#8c5525"/>
      <rect x="48" y="34" width="64" height="106" rx="5" fill="#ffdf9f" stroke="#8c5525" stroke-width="4"/>
      <ellipse cx="80" cy="86" rx="26" ry="44" fill="#fff3c4" opacity="0.6"/>
      <ellipse cx="80" cy="86" rx="14" ry="30" fill="#fffbe8" opacity="0.6"/>
      <path d="M68 36 L68 138 M80 36 L80 138 M92 36 L92 138" stroke="#8c5525" stroke-width="2.4" opacity="0.85"/>
      <path d="M50 58 L110 58 M50 82 L110 82 M50 106 L110 106" stroke="#8c5525" stroke-width="2.4" opacity="0.85"/>
      <path d="M56 42 L100 126 M104 42 L60 126" stroke="#ffe08a" stroke-width="1.2" opacity="0.35"/>
      <path d="M58 70 Q54 64 60 62 Q58 56 64 58 Q66 52 70 58 Q64 62 62 68 Z" fill="#ff9f43" opacity="0.85"/>
      <g stroke="#fff7dd" stroke-width="1.8" stroke-linecap="round" opacity="0.9">
        <path d="M99 90 L99 102 M93 96 L105 96 M95 92 L103 100 M103 92 L95 100"/>
      </g>
      <g stroke="#ff9f43" stroke-width="1.8" stroke-linecap="round" opacity="0.7">
        <path d="M60 112 L60 122 M55 117 L65 117 M57 114 L63 120 M63 114 L57 120"/>
      </g>
      <path d="M38 36 Q80 16 122 36 L112 44 L48 44 Z" fill="#6b3f22" stroke="#d99a3d" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M48 36 Q80 24 112 36" stroke="#ffe08a" stroke-width="1.8" fill="none" opacity="0.65"/>
      <rect x="45" y="130" width="70" height="8" rx="2.5" fill="#8c5525" stroke="#d99a3d" stroke-width="1.5"/>
      <path d="M74 28 Q80 16 86 28" stroke="#b9782d" stroke-width="4" fill="none" stroke-linecap="round"/>
      <circle cx="80" cy="17" r="4.5" fill="#ffd36b"/>
      <path d="M122 48 Q128 58 122 66" stroke="#d99a3d" stroke-width="2" fill="none" stroke-linecap="round"/>
      <circle cx="122" cy="69" r="3" fill="#ffe08a"/>
    </svg>`,
  },
  {
    id: 'lighting-table-mushroom',
    name: 'Đèn bàn nấm đỏ chấm bi',
    category: 'lighting',
    tags: ['den', 'ban', 'nam', 'do', 'cham'],
    layer: 'front',
    anchor: 'free',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      ${halo(80, 72, 62, '#ffcf6b')}
      ${halo(80, 92, 40, '#ff9f43')}
      ${pool(80, 150, 50, 10, '#ffcf7a')}
      <ellipse cx="80" cy="145" rx="28" ry="8" fill="#b9782d" stroke="#6b3f22" stroke-width="2"/>
      <ellipse cx="80" cy="142" rx="20" ry="5" fill="#ffd98a" opacity="0.7"/>
      <path d="M64 92 Q63 126 70 138 Q80 146 90 138 Q97 126 96 92 Z" fill="#ffe8bf" stroke="#b9782d" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M67 106 Q80 112 93 106 M68 122 Q80 128 92 122" stroke="#e3b16a" stroke-width="2" fill="none" opacity="0.75"/>
      <path d="M72 114 Q76 118 72 123 M88 114 Q84 118 88 123" stroke="#6b3f22" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      <path d="M76 128 Q80 131 84 128" stroke="#6b3f22" stroke-width="2" fill="none" stroke-linecap="round"/>
      <circle cx="66" cy="123" r="3.5" fill="#f39a7a" opacity="0.55"/>
      <circle cx="94" cy="123" r="3.5" fill="#f39a7a" opacity="0.55"/>
      <ellipse cx="80" cy="90" rx="54" ry="13" fill="#ffdf9f" opacity="0.72"/>
      <ellipse cx="80" cy="91" rx="43" ry="8" fill="#fff3c4" opacity="0.85"/>
      <path d="M28 88 C26 46 50 24 80 24 C110 24 134 46 132 88 Q80 100 28 88 Z" fill="#d9413b" stroke="#7a231f" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="M40 52 Q50 34 72 30" stroke="#ff9c8a" stroke-width="4" fill="none" opacity="0.55" stroke-linecap="round"/>
      <circle cx="54" cy="48" r="6" fill="#fff3d6"/>
      <circle cx="84" cy="38" r="5" fill="#fff3d6"/>
      <circle cx="104" cy="54" r="6.5" fill="#fff3d6"/>
      <circle cx="118" cy="74" r="4" fill="#fff3d6"/>
      <circle cx="42" cy="72" r="4.5" fill="#fff3d6"/>
      <circle cx="72" cy="62" r="4" fill="#fff3d6"/>
      <circle cx="96" cy="72" r="3.5" fill="#fff3d6"/>
      <path d="M48 88 Q80 96 112 88" stroke="#ffb85c" stroke-width="2.2" fill="none" opacity="0.7"/>
      <path d="M120 98 Q128 104 124 116" stroke="#d99a3d" stroke-width="2" fill="none" stroke-linecap="round"/>
      <circle cx="124" cy="120" r="3.5" fill="#ffe08a"/>
      <path d="M132 34 L134 40 L140 42 L134 44 L132 50 L130 44 L124 42 L130 40 Z" fill="#ffe9a8" opacity="0.85"/>
    </svg>`,
  },
  {
    id: 'lighting-table-tiffany',
    name: 'Đèn bàn Tiffany hoa hồng',
    category: 'lighting',
    tags: ['den', 'ban', 'tiffany', 'hoa', 'hong'],
    layer: 'front',
    anchor: 'free',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      ${halo(80, 66, 62, '#ffb86b')}
      ${pool(80, 150, 56, 10, '#ffc46b')}
      <ellipse cx="80" cy="148" rx="31" ry="8" fill="#5a321c" stroke="#d99a3d" stroke-width="2"/>
      <ellipse cx="80" cy="145" rx="21" ry="5" fill="#8c5525"/>
      <ellipse cx="80" cy="140" rx="14" ry="4" fill="#b9782d"/>
      <path d="M83 90 Q80 106 83 140 L77 140 Q80 106 77 90 Z" fill="#7a4a22"/>
      <path d="M79 96 L79 136" stroke="#d99a3d" stroke-width="1.8" opacity="0.8"/>
      <ellipse cx="80" cy="94" rx="12" ry="5" fill="#b9782d" stroke="#ffe08a" stroke-width="1.5"/>
      <ellipse cx="80" cy="90" rx="53" ry="9" fill="#fff3c4" opacity="0.72"/>
      <path d="M80 20 C50 22 32 48 26 88 Q80 102 134 88 C128 48 110 22 80 20 Z" fill="#f2a65a" stroke="#3b2417" stroke-width="3" stroke-linejoin="round"/>
      <path d="M80 20 C68 36 62 58 60 92 M80 20 C92 36 98 58 100 92 M44 50 Q60 58 64 92 M116 50 Q100 58 96 92" stroke="#3b2417" stroke-width="1.8" fill="none" opacity="0.65"/>
      <ellipse cx="56" cy="62" rx="9" ry="8" fill="#ffe3c2" opacity="0.55"/>
      <path d="M44 74 Q54 66 64 74 Q72 82 64 90 Q54 94 46 86 Q40 80 44 74 Z" fill="#3f8268" stroke="#3b2417" stroke-width="1.6"/>
      <path d="M96 72 Q106 66 116 74 Q122 82 114 88 Q104 94 96 86 Q90 80 96 72 Z" fill="#3f8268" stroke="#3b2417" stroke-width="1.6"/>
      <circle cx="56" cy="60" r="11" fill="#f7a8b8" stroke="#3b2417" stroke-width="2"/>
      <path d="M56 60 Q48 52 56 50 Q64 52 56 60 Q62 68 56 70 Q50 68 56 60" fill="#fff0d6" stroke="#b83b4a" stroke-width="1.2"/>
      <circle cx="56" cy="60" r="3" fill="#ffe08a"/>
      <circle cx="80" cy="52" r="12" fill="#ff8f9f" stroke="#3b2417" stroke-width="2"/>
      <path d="M80 52 Q72 44 80 42 Q88 44 80 52 Q86 60 80 62 Q74 60 80 52" fill="#fff0d6" stroke="#b83b4a" stroke-width="1.2"/>
      <circle cx="80" cy="52" r="3.2" fill="#ffe08a"/>
      <circle cx="104" cy="64" r="11" fill="#f7a8b8" stroke="#3b2417" stroke-width="2"/>
      <path d="M104 64 Q96 56 104 54 Q112 56 104 64 Q110 72 104 74 Q98 72 104 64" fill="#fff0d6" stroke="#b83b4a" stroke-width="1.2"/>
      <circle cx="104" cy="64" r="3" fill="#ffe08a"/>
      <circle cx="68" cy="78" r="5" fill="#ffe08a" stroke="#3b2417" stroke-width="1.5"/>
      <circle cx="92" cy="80" r="4.5" fill="#fff3c4" stroke="#3b2417" stroke-width="1.5"/>
      <path d="M26 88 Q80 104 134 88" stroke="#5a321c" stroke-width="4" fill="none" stroke-linecap="round"/>
      <circle cx="34" cy="96" r="2.6" fill="#ffd36b"/><circle cx="48" cy="99" r="2.6" fill="#f7a8b8"/>
      <circle cx="63" cy="101" r="2.6" fill="#ffd36b"/><circle cx="80" cy="102" r="2.8" fill="#b83b4a"/>
      <circle cx="97" cy="101" r="2.6" fill="#ffd36b"/><circle cx="112" cy="99" r="2.6" fill="#f7a8b8"/>
      <circle cx="126" cy="96" r="2.6" fill="#ffd36b"/>
      <path d="M122 100 L124 112" stroke="#d99a3d" stroke-width="2" stroke-linecap="round"/>
      <circle cx="124" cy="115" r="3" fill="#ffe08a"/>
      <circle cx="80" cy="16" r="4.5" fill="#d99a3d"/>
    </svg>`,
  },
  {
    id: 'lighting-table-moon',
    name: 'Đèn bàn mặt trăng phát sáng',
    category: 'lighting',
    tags: ['den', 'ban', 'mattrang', 'sao', 'dem'],
    layer: 'front',
    anchor: 'free',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      ${halo(80, 66, 62, '#ffcf6b')}
      ${halo(80, 68, 46, '#ffe08a')}
      ${pool(80, 150, 50, 10, '#ffd98a')}
      <path d="M42 138 Q44 152 80 152 Q116 152 118 138 Q100 148 80 148 Q60 148 42 138 Z" fill="#7a4a22" stroke="#5a321c" stroke-width="2"/>
      <path d="M48 142 Q80 157 112 142" stroke="#d99a3d" stroke-width="2.5" fill="none"/>
      <path d="M56 138 Q47 114 62 102 M104 138 Q113 114 98 102" stroke="#b9782d" stroke-width="4.5" fill="none" stroke-linecap="round"/>
      <circle cx="62" cy="102" r="4" fill="#ffe08a"/>
      <circle cx="98" cy="102" r="4" fill="#ffe08a"/>
      <circle cx="80" cy="68" r="41" fill="#ffcf6b" opacity="0.16"/>
      <circle cx="80" cy="68" r="37" fill="#ffe2a0" opacity="0.5"/>
      <circle cx="80" cy="68" r="32" fill="#fff0c4" opacity="0.76"/>
      <circle cx="80" cy="68" r="25" fill="#fff8e4" opacity="0.9"/>
      <circle cx="80" cy="68" r="15" fill="#ffffff"/>
      <ellipse cx="66" cy="55" rx="8" ry="6.5" fill="#e8b25c" opacity="0.42" stroke="#d99a3d" stroke-width="1.2"/>
      <ellipse cx="94" cy="64" rx="9" ry="8" fill="#e8b25c" opacity="0.38" stroke="#d99a3d" stroke-width="1.2"/>
      <ellipse cx="73" cy="84" rx="6.5" ry="5" fill="#e8b25c" opacity="0.4" stroke="#d99a3d" stroke-width="1.2"/>
      <circle cx="100" cy="84" r="4" fill="#e8b25c" opacity="0.42" stroke="#d99a3d" stroke-width="1"/>
      <circle cx="57" cy="72" r="3.5" fill="#e8b25c" opacity="0.4" stroke="#d99a3d" stroke-width="1"/>
      <circle cx="84" cy="46" r="3" fill="#e8b25c" opacity="0.35"/>
      <path d="M50 48 Q60 33 80 30" stroke="#ffffff" stroke-width="3" fill="none" opacity="0.7" stroke-linecap="round"/>
      <path d="M40 112 L40 120" stroke="#d99a3d" stroke-width="2" stroke-linecap="round"/>
      <path d="M40 126 L43 132 L49 133 L44 137 L46 143 L40 140 L34 143 L36 137 L31 133 L37 132 Z" fill="#ffd36b" stroke="#d99a3d" stroke-width="1.2" stroke-linejoin="round"/>
      <path d="M124 46 L127 52 L134 53 L129 57 L130 64 L124 60 L118 64 L119 57 L114 53 L121 52 Z" fill="#ffe9a8" opacity="0.85"/>
      <circle cx="136" cy="82" r="2.5" fill="#fff3c4" opacity="0.8"/>
      <circle cx="24" cy="56" r="2" fill="#fff3c4" opacity="0.7"/>
    </svg>`,
  },
  {
    id: 'lighting-table-rattan',
    name: 'Đèn bàn mây thân gốm',
    category: 'lighting',
    tags: ['den', 'ban', 'may', 'gom', 'am'],
    layer: 'front',
    anchor: 'free',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      ${halo(80, 66, 58, '#ffbf66')}
      ${pool(80, 150, 46, 9, '#ffcf7a')}
      <ellipse cx="80" cy="146" rx="24" ry="5" fill="#5a321c" opacity="0.7"/>
      <path d="M62 143 Q46 122 62 108 Q72 101 80 98 Q88 101 98 108 Q114 122 98 143 Q80 150 62 143 Z" fill="#4f8b82" stroke="#234a45" stroke-width="3" stroke-linejoin="round"/>
      <path d="M64 126 Q80 134 96 126" stroke="#7fb5aa" stroke-width="2" fill="none" opacity="0.7"/>
      <path d="M68 138 Q80 143 92 138" stroke="#234a45" stroke-width="2" fill="none" opacity="0.5"/>
      <g stroke="#fff3d6" stroke-width="1.8" stroke-linecap="round" opacity="0.9">
        <path d="M66 118 L66 128 M61 123 L71 123 M63 120 L69 126 M69 120 L63 126"/>
        <path d="M94 118 L94 128 M89 123 L99 123 M91 120 L97 126 M97 120 L91 126"/>
      </g>
      <ellipse cx="80" cy="100" rx="16" ry="5" fill="#b9782d" stroke="#6b3f22" stroke-width="2"/>
      <path d="M46 64 Q44 44 80 40 Q116 44 114 64 L107 96 Q80 104 53 96 Z" fill="#d99a4e" opacity="0.82" stroke="#8c5525" stroke-width="3" stroke-linejoin="round"/>
      <ellipse cx="80" cy="76" rx="25" ry="18" fill="#fff2c0" opacity="0.62"/>
      <ellipse cx="80" cy="42" rx="17" ry="4" fill="#ffcf6b" opacity="0.7" stroke="#8c5525" stroke-width="2"/>
      <path d="M60 46 Q55 68 57 97 M70 42 Q66 68 68 100 M80 41 L80 101 M90 42 Q94 68 92 100 M100 46 Q105 68 103 97" stroke="#8c5525" stroke-width="2" fill="none" opacity="0.8"/>
      <path d="M53 58 Q80 64 107 58 M50 72 Q80 78 110 72 M52 86 Q80 92 108 86" stroke="#ffe0a0" stroke-width="2" fill="none" opacity="0.7"/>
      <path d="M70 42 Q80 22 90 42" stroke="#8c5525" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M74 39 Q80 28 86 39" stroke="#ffe0a0" stroke-width="1.6" fill="none" opacity="0.8"/>
      <circle cx="80" cy="76" r="5" fill="#fffdf0" opacity="0.85"/>
      <path d="M122 58 L126 64 M38 58 L34 64 M44 92 L40 98 M116 92 L120 98" stroke="#ffe0a0" stroke-width="2" stroke-linecap="round" opacity="0.7"/>
    </svg>`,
  },
  {
    id: 'lighting-table-tea',
    name: 'Đèn bàn tách trà ấm',
    category: 'lighting',
    tags: ['den', 'ban', 'tra', 'tach', 'am'],
    layer: 'front',
    anchor: 'free',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      ${halo(80, 60, 58, '#ffcf6b')}
      ${pool(80, 150, 48, 9, '#ffcf7a')}
      <ellipse cx="80" cy="140" rx="47" ry="11" fill="#e8d9c4" stroke="#8c5525" stroke-width="2.5"/>
      <ellipse cx="80" cy="138" rx="34" ry="7" fill="#c9b79c"/>
      <ellipse cx="80" cy="136" rx="22" ry="4" fill="#b9782d" opacity="0.5"/>
      <path d="M112 105 Q137 102 135 119 Q132 132 105 127" stroke="#d99a3d" stroke-width="6.5" fill="none" stroke-linecap="round"/>
      <path d="M113 110 Q128 108 127 118 Q125 125 108 123" stroke="#fff0c8" stroke-width="2" fill="none" opacity="0.7"/>
      <path d="M47 100 Q49 134 80 138 Q111 134 113 100 Z" fill="#fff0d0" stroke="#b9782d" stroke-width="3" stroke-linejoin="round"/>
      <path d="M54 108 Q56 126 66 132" stroke="#ffffff" stroke-width="3" fill="none" opacity="0.55" stroke-linecap="round"/>
      <rect x="67" y="137" width="26" height="6" rx="2.5" fill="#d99a3d" stroke="#b9782d" stroke-width="1.5"/>
      <ellipse cx="80" cy="100" rx="34" ry="9" fill="#ffb347" stroke="#b9782d" stroke-width="2.5"/>
      <ellipse cx="80" cy="100" rx="26" ry="6" fill="#ffe08a"/>
      <ellipse cx="76" cy="99" rx="13" ry="3" fill="#fff6d8" opacity="0.85"/>
      <path d="M80 94 L80 104 M75 97 L85 101 M85 97 L75 101" stroke="#8c5525" stroke-width="1.6" opacity="0.7"/>
      <path d="M64 88 Q55 77 65 66 Q74 57 66 46" stroke="#ffe6a8" stroke-width="3.2" fill="none" stroke-linecap="round" opacity="0.72"/>
      <path d="M84 86 Q77 73 88 62 Q95 53 88 40" stroke="#ffe6a8" stroke-width="3.2" fill="none" stroke-linecap="round" opacity="0.6"/>
      <path d="M101 91 Q95 81 103 72 Q108 66 104 58" stroke="#ffe6a8" stroke-width="2.6" fill="none" stroke-linecap="round" opacity="0.5"/>
      <g stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" opacity="0.8">
        <path d="M74 117 L86 117 M80 111 L80 123 M76 113 L84 121 M84 113 L76 121"/>
      </g>
      <path d="M56 104 Q49 120 58 130" stroke="#b9782d" stroke-width="2" fill="none" stroke-linecap="round"/>
      <rect x="53" y="130" width="11" height="15" rx="2" fill="#ffd36b" stroke="#b9782d" stroke-width="1.5"/>
      <circle cx="58.5" cy="137" r="2.5" fill="#c0392b"/>
      <path d="M128 42 L130 48 L136 50 L130 52 L128 58 L126 52 L120 50 L126 48 Z" fill="#ffe9a8" opacity="0.85"/>
      <circle cx="34" cy="70" r="2.5" fill="#fff3c4" opacity="0.8"/>
    </svg>`,
  },
  {
    id: 'lighting-table-gingerbread',
    name: 'Đèn bàn nhà gừng phát sáng',
    category: 'lighting',
    tags: ['den', 'ban', 'banh', 'gung', 'nha'],
    layer: 'front',
    anchor: 'free',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      ${halo(80, 74, 66, '#ffcf6b')}
      ${pool(80, 150, 58, 10, '#ffcf7a')}
      <ellipse cx="80" cy="146" rx="56" ry="9" fill="#5a321c" stroke="#d99a3d" stroke-width="2"/>
      <path d="M34 142 Q50 134 80 137 Q110 134 126 142 Q110 150 80 150 Q50 150 34 142 Z" fill="#fff6e0" opacity="0.9"/>
      <rect x="96" y="30" width="12" height="24" rx="2" fill="#8c5525" stroke="#5a321c" stroke-width="2"/>
      <path d="M93 31 Q102 23 111 31 L109 36 L95 36 Z" fill="#fff6e0"/>
      <circle cx="103" cy="22" r="5" fill="#ffe6a8" opacity="0.45"/>
      <circle cx="109" cy="15" r="4" fill="#fff3c4" opacity="0.4"/>
      <path d="M44 82 L80 42 L116 82 L116 132 L44 132 Z" fill="#b5703a" stroke="#5a321c" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="80" cy="65" r="8" fill="#fff3c4" stroke="#8c5525" stroke-width="2.5"/>
      <path d="M74 65 L86 65 M80 59 L80 71" stroke="#d99a3d" stroke-width="1.5"/>
      <rect x="54" y="88" width="17" height="19" rx="3" fill="#ffd36b" stroke="#fff6e0" stroke-width="2.5"/>
      <path d="M62.5 88 L62.5 107 M54 97.5 L71 97.5" stroke="#b5703a" stroke-width="2"/>
      <rect x="89" y="88" width="17" height="19" rx="3" fill="#ffd36b" stroke="#fff6e0" stroke-width="2.5"/>
      <path d="M97.5 88 L97.5 107 M89 97.5 L106 97.5" stroke="#b5703a" stroke-width="2"/>
      <path d="M73 132 L73 108 Q80 99 87 108 L87 132 Z" fill="#5a321c" stroke="#fff6e0" stroke-width="2.5" stroke-linejoin="round"/>
      <circle cx="84" cy="118" r="2" fill="#ffd36b"/>
      <path d="M37 83 L80 38 L123 83" stroke="#fff6e0" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M44 86 Q48 92 54 86 Q60 92 66 86 Q72 92 78 86 Q84 92 90 86 Q96 92 102 86 Q108 92 114 86" stroke="#fff6e0" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      <path d="M38 82 L40 114 Q43 118 46 114 L46 92" fill="#fff6e0" opacity="0.9"/>
      <path d="M122 82 L120 114 Q117 118 114 114 L114 92" fill="#fff6e0" opacity="0.9"/>
      <path d="M38 92 L46 98 M38 102 L46 108 M39 111 L45 116 M122 92 L114 98 M122 102 L114 108 M121 111 L115 116" stroke="#c0392b" stroke-width="3" stroke-linecap="round"/>
      <rect x="40" y="120" width="6" height="23" rx="2" fill="#fff6e0"/>
      <rect x="114" y="120" width="6" height="23" rx="2" fill="#fff6e0"/>
      <path d="M40 126 L46 130 M40 134 L46 138 M120 126 L114 130 M120 134 L114 138" stroke="#c0392b" stroke-width="2.5" stroke-linecap="round"/>
      <circle cx="50" cy="141" r="3" fill="#e05a6b"/><circle cx="62" cy="143" r="3" fill="#4f9b6c"/>
      <circle cx="98" cy="143" r="3" fill="#e05a6b"/><circle cx="110" cy="141" r="3" fill="#ffd36b"/>
      <path d="M43 96 L36 100 M117 96 L124 100 M43 120 L36 124 M117 120 L124 124" stroke="#ffe08a" stroke-width="2" stroke-linecap="round" opacity="0.65"/>
    </svg>`,
  },
  {
    id: 'lighting-table-snowglobe',
    name: 'Đèn bàn cầu tuyết phát sáng',
    category: 'lighting',
    tags: ['den', 'ban', 'cau', 'tuyet', 'dem'],
    layer: 'front',
    anchor: 'free',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      ${halo(80, 72, 60, '#ffcf6b')}
      ${pool(80, 150, 48, 9, '#ffcf7a')}
      <path d="M43 126 Q47 150 80 152 Q113 150 117 126 Z" fill="#6b3f22" stroke="#d99a3d" stroke-width="2.5"/>
      <path d="M50 136 Q80 147 110 136" stroke="#8c5525" stroke-width="2" fill="none"/>
      <rect x="39" y="118" width="82" height="11" rx="4" fill="#8c5525" stroke="#d99a3d" stroke-width="2.5"/>
      <rect x="65" y="134" width="30" height="10" rx="3" fill="#d99a3d" stroke="#6b3f22" stroke-width="1.5"/>
      <circle cx="80" cy="139" r="2.5" fill="#6b3f22"/>
      <circle cx="80" cy="71" r="46" fill="#ffe1a0" opacity="0.2"/>
      <circle cx="80" cy="71" r="43" fill="#ffcf6b" opacity="0.2" stroke="#ffd98a" stroke-width="2.5"/>
      <circle cx="80" cy="71" r="37" fill="#fff0c4" opacity="0.16"/>
      <path d="M43 99 Q80 84 117 99 Q100 112 80 112 Q60 112 43 99 Z" fill="#fff6e0" opacity="0.68"/>
      <path d="M68 99 L68 80 L91 80 L91 99 Z" fill="#8c5525" stroke="#5a321c" stroke-width="2"/>
      <path d="M64 82 L79.5 67 L95 82 Z" fill="#fff6e0" stroke="#8c5525" stroke-width="2" stroke-linejoin="round"/>
      <rect x="75" y="86" width="8" height="8" rx="1.5" fill="#fff3c4" stroke="#b9782d" stroke-width="1.2"/>
      <path d="M79 86 L79 94 M75 90 L83 90" stroke="#b9782d" stroke-width="1"/>
      <path d="M108 82 L116 98 L100 98 Z" fill="#3f7f6a" opacity="0.9"/>
      <path d="M108 89 L120 102 L96 102 Z" fill="#356b59" opacity="0.9"/>
      <path d="M108 82 L113 89 L103 89 Z" fill="#fff6e0" opacity="0.8"/>
      <path d="M54 86 L61 100 L47 100 Z" fill="#3f7f6a" opacity="0.9"/>
      <path d="M54 92 L65 104 L43 104 Z" fill="#356b59" opacity="0.9"/>
      <path d="M54 86 L58 92 L50 92 Z" fill="#fff6e0" opacity="0.8"/>
      <circle cx="60" cy="56" r="2.5" fill="#ffffff" opacity="0.85"/>
      <circle cx="96" cy="50" r="2" fill="#ffffff" opacity="0.8"/>
      <circle cx="108" cy="72" r="2.5" fill="#ffffff" opacity="0.75"/>
      <circle cx="70" cy="42" r="1.8" fill="#ffffff" opacity="0.8"/>
      <circle cx="52" cy="72" r="2" fill="#ffffff" opacity="0.7"/>
      <circle cx="88" cy="62" r="1.8" fill="#ffffff" opacity="0.8"/>
      <path d="M48 57 Q52 40 68 34" stroke="#ffffff" stroke-width="3" fill="none" opacity="0.6" stroke-linecap="round"/>
      <path d="M105 84 Q112 88 110 96" stroke="#ffffff" stroke-width="2" fill="none" opacity="0.4" stroke-linecap="round"/>
      <circle cx="80" cy="23" r="5.5" fill="#d99a3d" stroke="#ffe08a" stroke-width="1.5"/>
      <path d="M129 48 L131 54 L137 56 L131 58 L129 64 L127 58 L121 56 L127 54 Z" fill="#ffe9a8" opacity="0.85"/>
      <circle cx="30" cy="66" r="2.5" fill="#fff3c4" opacity="0.75"/>
      <path d="M112 118 Q120 120 118 128" stroke="#d99a3d" stroke-width="2" fill="none" stroke-linecap="round"/>
      <circle cx="118" cy="131" r="3.5" fill="#ffe08a"/>
    </svg>`,
  },
  {
    id: 'lighting-table-hurricane',
    name: 'Đèn bàn bão thủy tinh',
    category: 'lighting',
    tags: ['den', 'ban', 'bao', 'thuytinh', 'co'],
    layer: 'front',
    anchor: 'free',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      ${halo(80, 70, 58, '#ffb85c')}
      ${pool(80, 150, 50, 9, '#ffcf7a')}
      <ellipse cx="80" cy="143" rx="36" ry="8" fill="#8c5525" stroke="#4a2a12" stroke-width="2"/>
      <ellipse cx="80" cy="139" rx="26" ry="5.5" fill="#b9782d"/>
      <ellipse cx="80" cy="133" rx="16" ry="4.5" fill="#d99a3d"/>
      <path d="M76 112 L84 112 L83 133 L77 133 Z" fill="#b9782d" stroke="#6b3f22" stroke-width="1.5"/>
      <ellipse cx="80" cy="113" rx="13" ry="4" fill="#d99a3d" stroke="#6b3f22" stroke-width="1.5"/>
      <path d="M62 38 Q49 68 56 112 Q80 120 104 112 Q111 68 98 38 Z" fill="#ffe9b0" opacity="0.24" stroke="#ffe0a0" stroke-width="2.5" stroke-linejoin="round"/>
      <ellipse cx="80" cy="38" rx="18" ry="4.5" fill="#5a321c" opacity="0.6" stroke="#ffe0a0" stroke-width="2.5"/>
      <path d="M66 48 Q57 74 61 104" stroke="#ffffff" stroke-width="3" fill="none" opacity="0.55" stroke-linecap="round"/>
      <path d="M94 50 Q100 72 97 100" stroke="#fff3c4" stroke-width="2" fill="none" opacity="0.35" stroke-linecap="round"/>
      <ellipse cx="80" cy="108" rx="24" ry="6" fill="#ffcf6b" opacity="0.28"/>
      <rect x="71" y="82" width="18" height="29" rx="4" fill="#fff0c8" stroke="#d99a3d" stroke-width="1.8"/>
      <path d="M72 86 Q75 94 72 100 M88 87 Q85 95 88 103" stroke="#fffaf0" stroke-width="2" fill="none" stroke-linecap="round"/>
      <path d="M80 82 L80 78" stroke="#4a3a35" stroke-width="2" stroke-linecap="round"/>
      <path d="M80 60 Q69 76 80 84 Q91 76 80 60 Z" fill="#ff9f43"/>
      <path d="M80 67 Q75 76 80 82 Q85 76 80 67 Z" fill="#fff8e0"/>
      <circle cx="80" cy="76" r="14" fill="#ffe08a" opacity="0.28"/>
      <circle cx="80" cy="76" r="8" fill="#fff6d8" opacity="0.35"/>
      <path d="M104 68 Q119 66 117 80" stroke="#d99a3d" stroke-width="3" fill="none" stroke-linecap="round"/>
      <circle cx="115" cy="84" r="4" fill="#ffe08a" stroke="#b9782d" stroke-width="1.5"/>
      <path d="M52 78 Q42 78 44 88 Q46 96 55 94" stroke="#d99a3d" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M73 112 L87 112" stroke="#ffe08a" stroke-width="2" opacity="0.8"/>
      <path d="M38 56 L36 62 M124 56 L126 62 M36 94 L33 98 M126 94 L129 98" stroke="#ffe0a0" stroke-width="2" stroke-linecap="round" opacity="0.7"/>
      <circle cx="80" cy="36" r="3" fill="#ffe08a"/>
    </svg>`,
  },
  {
    id: 'lighting-table-owl',
    name: 'Đèn bàn cú tuyết',
    category: 'lighting',
    tags: ['den', 'ban', 'cu', 'tuyet', 'ngong'],
    layer: 'front',
    anchor: 'free',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      ${halo(80, 76, 62, '#ffcf6b')}
      ${pool(80, 150, 44, 9, '#ffcf7a')}
      <ellipse cx="80" cy="144" rx="35" ry="9" fill="#8c5525" stroke="#4a2a12" stroke-width="2"/>
      <ellipse cx="80" cy="142" rx="26" ry="6" fill="#d99a3d"/>
      <path d="M60 139 Q70 133 80 138 Q90 133 100 139" stroke="#8c5525" stroke-width="1.8" fill="none" opacity="0.7"/>
      <path d="M56 44 L49 23 L69 34 Z" fill="#d99a3d" stroke="#8c5525" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M104 44 L111 23 L91 34 Z" fill="#d99a3d" stroke="#8c5525" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M80 31 C56 31 43 57 45 86 C47 116 60 136 80 138 C100 136 113 116 115 86 C117 57 104 31 80 31 Z" fill="#f2d6a2" stroke="#8c5525" stroke-width="3" stroke-linejoin="round"/>
      <path d="M47 90 Q40 108 55 125" stroke="#d99a3d" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M113 90 Q120 108 105 125" stroke="#d99a3d" stroke-width="3" fill="none" stroke-linecap="round"/>
      <ellipse cx="64" cy="70" rx="20" ry="19" fill="#fff3d6" stroke="#d99a3d" stroke-width="2.2"/>
      <ellipse cx="96" cy="70" rx="20" ry="19" fill="#fff3d6" stroke="#d99a3d" stroke-width="2.2"/>
      <circle cx="65" cy="71" r="12" fill="#ffb347"/>
      <circle cx="95" cy="71" r="12" fill="#ffb347"/>
      <circle cx="65" cy="71" r="8" fill="#ffe08a"/>
      <circle cx="95" cy="71" r="8" fill="#ffe08a"/>
      <circle cx="65" cy="71" r="4.5" fill="#fffbe8"/>
      <circle cx="95" cy="71" r="4.5" fill="#fffbe8"/>
      <circle cx="65" cy="71" r="2.2" fill="#3b2417"/>
      <circle cx="95" cy="71" r="2.2" fill="#3b2417"/>
      <path d="M80 74 L73 86 L87 86 Z" fill="#d99a3d" stroke="#8c5525" stroke-width="1.8" stroke-linejoin="round"/>
      <ellipse cx="80" cy="109" rx="13" ry="17" fill="#ffcf6b" opacity="0.35"/>
      <path d="M68 102 Q73 108 78 102 Q73 110 68 102 M82 102 Q87 108 92 102 Q87 110 82 102" fill="none" stroke="#b9782d" stroke-width="2" stroke-linecap="round"/>
      <path d="M64 116 Q70 122 76 116 Q70 124 64 116 M84 116 Q90 122 96 116 Q90 124 84 116" fill="none" stroke="#b9782d" stroke-width="2" stroke-linecap="round"/>
      <path d="M72 128 Q80 133 88 128" fill="none" stroke="#b9782d" stroke-width="2" stroke-linecap="round"/>
      <path d="M78 140 L78 145 M82 140 L82 145 M74 141 Q70 144 68 141 M86 141 Q90 144 92 141" stroke="#d99a3d" stroke-width="2.5" stroke-linecap="round"/>
      <circle cx="50" cy="82" r="3" fill="#fff6d8" opacity="0.8"/>
      <circle cx="110" cy="82" r="3" fill="#fff6d8" opacity="0.8"/>
      <path d="M126 48 L128 54 L134 56 L128 58 L126 64 L124 58 L118 56 L124 54 Z" fill="#ffe9a8" opacity="0.85"/>
      <circle cx="32" cy="66" r="2.5" fill="#fff3c4" opacity="0.75"/>
    </svg>`,
  },
  {
    id: 'lighting-table-lantern',
    name: 'Đèn bàn lồng đèn gỗ',
    category: 'lighting',
    tags: ['den', 'ban', 'longden', 'go', 'nen'],
    layer: 'front',
    anchor: 'free',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      ${halo(80, 82, 58, '#ffb85c')}
      ${pool(80, 150, 48, 9, '#ffcf7a')}
      <rect x="52" y="143" width="12" height="6" rx="2" fill="#5a321c"/>
      <rect x="96" y="143" width="12" height="6" rx="2" fill="#5a321c"/>
      <rect x="45" y="134" width="70" height="10" rx="3" fill="#6b3f22" stroke="#d99a3d" stroke-width="2"/>
      <path d="M38 62 L80 34 L122 62 L112 70 L48 70 Z" fill="#8c5525" stroke="#d99a3d" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M48 62 L80 41 L112 62" stroke="#d99a3d" stroke-width="2" fill="none" opacity="0.6"/>
      <circle cx="80" cy="32" r="5" fill="#d99a3d" stroke="#ffe08a" stroke-width="1.5"/>
      <path d="M66 37 Q80 10 94 37" stroke="#b9782d" stroke-width="4" fill="none" stroke-linecap="round"/>
      <rect x="50" y="70" width="60" height="65" rx="3" fill="#ffdf9f" opacity="0.5" stroke="#8c5525" stroke-width="4"/>
      <ellipse cx="80" cy="102" rx="23" ry="29" fill="#fff3c4" opacity="0.66"/>
      <rect x="66" y="72" width="4" height="62" fill="#8c5525"/>
      <rect x="90" y="72" width="4" height="62" fill="#8c5525"/>
      <path d="M50 92 Q80 96 110 92" stroke="#8c5525" stroke-width="2.5" fill="none" opacity="0.85"/>
      <rect x="73" y="103" width="14" height="28" rx="3.5" fill="#fff0c8" stroke="#d99a3d" stroke-width="1.8"/>
      <path d="M74 108 Q77 116 74 124 M86 109 Q83 117 86 126" stroke="#fffaf0" stroke-width="2" fill="none" stroke-linecap="round"/>
      <path d="M80 102 L80 98" stroke="#4a3a35" stroke-width="2" stroke-linecap="round"/>
      <path d="M80 80 Q69 96 80 104 Q91 96 80 80 Z" fill="#ff9f43"/>
      <path d="M80 87 Q75 96 80 102 Q85 96 80 87 Z" fill="#fff8e0"/>
      <circle cx="80" cy="96" r="16" fill="#ffe08a" opacity="0.25"/>
      <rect x="46" y="128" width="68" height="8" rx="2.5" fill="#6b3f22" stroke="#d99a3d" stroke-width="2"/>
      <path d="M108 70 L114 70 L114 76" stroke="#d99a3d" stroke-width="2" fill="none"/>
      <circle cx="108" cy="100" r="3" fill="#ffe08a" stroke="#8c5525" stroke-width="1.5"/>
      <path d="M45 134 Q34 128 28 136" stroke="#3f7f6a" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      <path d="M36 132 L32 126 M40 133 L38 126 M32 134 L26 131 M36 136 L30 139" stroke="#3f7f6a" stroke-width="2" stroke-linecap="round"/>
      <circle cx="44" cy="136" r="2.5" fill="#c0392b"/><circle cx="39" cy="138" r="2" fill="#c0392b"/>
      <path d="M115 136 Q126 130 132 136" stroke="#3f7f6a" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      <path d="M122 134 L126 128 M118 134 L120 128 M126 136 L132 132 M122 137 L128 140" stroke="#3f7f6a" stroke-width="2" stroke-linecap="round"/>
      <circle cx="116" cy="137" r="2.5" fill="#c0392b"/>
    </svg>`,
  },
  {
    id: 'lighting-pendant-bell',
    name: 'Đèn thả chuông đồng',
    category: 'lighting',
    tags: ['den', 'tha', 'chuong', 'dong', 'tran'],
    layer: 'back',
    anchor: 'free',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      ${halo(80, 60, 54, '#ffcf6b')}
      ${halo(80, 98, 36, '#ffb85c')}
      <rect x="64" y="6" width="32" height="7" rx="3.5" fill="#d99a3d" stroke="#8c5525" stroke-width="1.5"/>
      <path d="M80 13 L80 38" stroke="#b9782d" stroke-width="3"/>
      <circle cx="80" cy="40" r="5" fill="none" stroke="#d99a3d" stroke-width="3"/>
      <path d="M80 36 C66 36 58 48 56 62 C52 76 44 86 36 92 Q80 103 124 92 C116 86 108 76 104 62 C102 48 94 36 80 36 Z" fill="#c98a3a" stroke="#6b3f22" stroke-width="3" stroke-linejoin="round"/>
      <path d="M68 45 Q61 62 52 82" stroke="#ffe08a" stroke-width="4" fill="none" opacity="0.6" stroke-linecap="round"/>
      <path d="M94 45 Q101 62 109 82" stroke="#8c5525" stroke-width="2.5" fill="none" opacity="0.55" stroke-linecap="round"/>
      <path d="M56 62 Q80 71 104 62 M50 76 Q80 86 110 76" stroke="#ffe08a" stroke-width="2" fill="none" opacity="0.55"/>
      <ellipse cx="80" cy="92" rx="44" ry="8" fill="#fff3c4" stroke="#ffe08a" stroke-width="2.5"/>
      <ellipse cx="80" cy="93" rx="33" ry="5" fill="#fffdf0"/>
      <rect x="74" y="90" width="12" height="7" rx="2" fill="#8c5525"/>
      <circle cx="80" cy="101" r="10" fill="#fffdf0" stroke="#ffe08a" stroke-width="1.5"/>
      <circle cx="80" cy="101" r="5" fill="#ffffff"/>
      <path d="M80 114 L80 121 M68 112 L65 118 M92 112 L95 118" stroke="#ffd36b" stroke-width="2" stroke-linecap="round" opacity="0.85"/>
      <path d="M118 96 L119 111" stroke="#d99a3d" stroke-width="2" stroke-linecap="round"/>
      <path d="M119 113 L124 120 L119 128 L114 120 Z" fill="#ffe9a8" stroke="#d99a3d" stroke-width="1.5"/>
      <circle cx="80" cy="32" r="3" fill="#ffe08a"/>
      <path d="M138 48 L140 54 L146 56 L140 58 L138 64 L136 58 L130 56 L136 54 Z" fill="#ffe9a8" opacity="0.8"/>
      <circle cx="24" cy="62" r="2.5" fill="#fff3c4" opacity="0.75"/>
    </svg>`,
  },
  {
    id: 'lighting-pendant-lantern',
    name: 'Đèn thả lồng kính vàng',
    category: 'lighting',
    tags: ['den', 'tha', 'long', 'kinh', 'vang'],
    layer: 'back',
    anchor: 'free',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      ${halo(80, 88, 52, '#ffcf6b')}
      ${halo(80, 94, 34, '#ffb85c')}
      <rect x="68" y="5" width="24" height="6" rx="3" fill="#d99a3d" stroke="#8c5525" stroke-width="1.5"/>
      <path d="M78 11 L78 32 M82 11 L82 32" stroke="#b9782d" stroke-width="2.5"/>
      <circle cx="80" cy="18" r="2.5" fill="none" stroke="#d99a3d" stroke-width="2"/>
      <circle cx="80" cy="26" r="2.5" fill="none" stroke="#d99a3d" stroke-width="2"/>
      <circle cx="80" cy="38" r="6" fill="none" stroke="#d99a3d" stroke-width="3"/>
      <path d="M54 59 L80 42 L106 59 Z" fill="#8c5525" stroke="#d99a3d" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M56 58 L104 58 L112 92 L96 116 L64 116 L48 92 Z" fill="#ffdf9f" opacity="0.42" stroke="#d99a3d" stroke-width="3" stroke-linejoin="round"/>
      <path d="M56 58 L48 92 L64 116 L68 58 Z" fill="#ffe9b0" opacity="0.3"/>
      <path d="M104 58 L112 92 L96 116 L92 58 Z" fill="#ffb347" opacity="0.24"/>
      <ellipse cx="80" cy="88" rx="24" ry="27" fill="#fff3c4" opacity="0.5"/>
      <circle cx="80" cy="92" r="18" fill="#ffe08a" opacity="0.3"/>
      <path d="M68 58 L64 116 M92 58 L96 116 M50 86 Q80 92 110 86" stroke="#d99a3d" stroke-width="2" fill="none" opacity="0.85"/>
      <path d="M64 116 L96 116 L90 124 L70 124 Z" fill="#8c5525" stroke="#d99a3d" stroke-width="2"/>
      <rect x="75" y="98" width="10" height="18" rx="3" fill="#fff0c8" stroke="#d99a3d" stroke-width="1.5"/>
      <path d="M80 98 L80 94" stroke="#4a3a35" stroke-width="2" stroke-linecap="round"/>
      <path d="M80 78 Q70 92 80 99 Q90 92 80 78 Z" fill="#ff9f43"/>
      <path d="M80 84 Q75 92 80 97 Q85 92 80 84 Z" fill="#fff8e0"/>
      <path d="M80 125 L80 133" stroke="#d99a3d" stroke-width="2"/>
      <rect x="74" y="134" width="12" height="4" rx="2" fill="#ffe08a" stroke="#b9782d" stroke-width="1.2"/>
      <path d="M75 138 L85 138 L88 151 L72 151 Z" fill="#b83b4a" stroke="#7a231f" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M76 143 L84 143 M75 147 L85 147" stroke="#ffb3a8" stroke-width="1.5" opacity="0.8"/>
      <path d="M42 68 L38 74 M118 68 L122 74 M36 102 L31 108 M124 102 L129 108" stroke="#ffe0a0" stroke-width="2" stroke-linecap="round" opacity="0.75"/>
      <circle cx="80" cy="42" r="3" fill="#ffe08a"/>
    </svg>`,
  },
  {
    id: 'lighting-pendant-globe',
    name: 'Đèn thả cầu hổ phách',
    category: 'lighting',
    tags: ['den', 'tha', 'cau', 'hophach', 'am'],
    layer: 'back',
    anchor: 'free',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      ${halo(80, 86, 62, '#ffb347')}
      ${halo(80, 86, 44, '#ffcf6b')}
      <rect x="66" y="5" width="28" height="6" rx="3" fill="#d99a3d" stroke="#8c5525" stroke-width="1.5"/>
      <path d="M79 11 L79 32 M81 11 L81 32" stroke="#b9782d" stroke-width="2.5"/>
      <circle cx="80" cy="17" r="2.5" fill="none" stroke="#d99a3d" stroke-width="2"/>
      <circle cx="80" cy="25" r="2.5" fill="none" stroke="#d99a3d" stroke-width="2"/>
      <circle cx="80" cy="32" r="5" fill="none" stroke="#b9782d" stroke-width="2.5"/>
      <path d="M67 36 Q80 30 93 36 L91 48 L69 48 Z" fill="#b9782d" stroke="#ffe08a" stroke-width="2" stroke-linejoin="round"/>
      <circle cx="80" cy="86" r="40" fill="#ff9f43" opacity="0.24"/>
      <circle cx="80" cy="86" r="37" fill="#ffb347" opacity="0.42" stroke="#ffd98a" stroke-width="2.5"/>
      <circle cx="80" cy="86" r="31" fill="#ffd36b" opacity="0.46"/>
      <circle cx="80" cy="86" r="24" fill="#ffe9a8" opacity="0.66"/>
      <circle cx="80" cy="86" r="15" fill="#fff8e0" opacity="0.9"/>
      <circle cx="80" cy="86" r="7" fill="#ffffff"/>
      <path d="M71 99 Q76 86 80 96 Q84 104 88 86" stroke="#fffbe8" stroke-width="2.5" fill="none" stroke-linecap="round" opacity="0.8"/>
      <path d="M55 78 Q58 62 72 54" stroke="#fff3c4" stroke-width="3" fill="none" opacity="0.65" stroke-linecap="round"/>
      <path d="M100 108 Q108 100 110 88" stroke="#c96a1f" stroke-width="2.5" fill="none" opacity="0.5" stroke-linecap="round"/>
      <circle cx="64" cy="92" r="2.5" fill="#fffbe8" opacity="0.6"/>
      <circle cx="98" cy="70" r="2" fill="#fffbe8" opacity="0.65"/>
      <circle cx="88" cy="102" r="1.8" fill="#fffbe8" opacity="0.55"/>
      <circle cx="70" cy="70" r="1.8" fill="#fffbe8" opacity="0.5"/>
      <circle cx="80" cy="126" r="5" fill="#b9782d" stroke="#ffe08a" stroke-width="1.5"/>
      <path d="M80 131 L80 137" stroke="#d99a3d" stroke-width="2"/>
      <circle cx="80" cy="140" r="3.5" fill="#ffd36b" stroke="#b9782d" stroke-width="1.2"/>
      <path d="M132 52 L134 58 L140 60 L134 62 L132 68 L130 62 L124 60 L130 58 Z" fill="#ffe9a8" opacity="0.85"/>
      <circle cx="30" cy="72" r="2.5" fill="#fff3c4" opacity="0.75"/>
    </svg>`,
  },
  {
    id: 'lighting-pendant-star',
    name: 'Đèn thả sao giấy Moravia',
    category: 'lighting',
    tags: ['den', 'tha', 'sao', 'giay', 'moravia'],
    layer: 'back',
    anchor: 'free',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      ${halo(80, 80, 68, '#ffcf6b')}
      ${halo(80, 80, 42, '#ffb347')}
      <rect x="64" y="4" width="32" height="6" rx="3" fill="#d99a3d" stroke="#8c5525" stroke-width="1.5"/>
      <path d="M80 10 L80 26" stroke="#b9782d" stroke-width="3"/>
      <circle cx="80" cy="30" r="3.5" fill="#ffd36b" stroke="#b9782d" stroke-width="1.5"/>
      <polygon points="80,80 68.5,52.3 80,20" fill="#fff0c4" stroke="#8c5525" stroke-width="1.6" stroke-linejoin="round"/>
      <polygon points="80,80 91.5,52.3 80,20" fill="#ffd36b" stroke="#8c5525" stroke-width="1.6" stroke-linejoin="round"/>
      <polygon points="80,80 91.5,52.3 128,32" fill="#ffcf6b" stroke="#8c5525" stroke-width="1.6" stroke-linejoin="round"/>
      <polygon points="80,80 107.7,68.5 128,32" fill="#f08a4b" stroke="#8c5525" stroke-width="1.6" stroke-linejoin="round"/>
      <polygon points="80,80 107.7,68.5 140,80" fill="#ffe08a" stroke="#8c5525" stroke-width="1.6" stroke-linejoin="round"/>
      <polygon points="80,80 107.7,91.5 140,80" fill="#ffb347" stroke="#8c5525" stroke-width="1.6" stroke-linejoin="round"/>
      <polygon points="80,80 107.7,91.5 128,128" fill="#f7c267" stroke="#8c5525" stroke-width="1.6" stroke-linejoin="round"/>
      <polygon points="80,80 91.5,107.7 128,128" fill="#f08a4b" stroke="#8c5525" stroke-width="1.6" stroke-linejoin="round"/>
      <polygon points="80,80 91.5,107.7 80,140" fill="#ffd36b" stroke="#8c5525" stroke-width="1.6" stroke-linejoin="round"/>
      <polygon points="80,80 68.5,107.7 80,140" fill="#ffe9a8" stroke="#8c5525" stroke-width="1.6" stroke-linejoin="round"/>
      <polygon points="80,80 68.5,107.7 32,128" fill="#f08a4b" stroke="#8c5525" stroke-width="1.6" stroke-linejoin="round"/>
      <polygon points="80,80 52.3,91.5 32,128" fill="#ffcf6b" stroke="#8c5525" stroke-width="1.6" stroke-linejoin="round"/>
      <polygon points="80,80 52.3,91.5 20,80" fill="#ffb347" stroke="#8c5525" stroke-width="1.6" stroke-linejoin="round"/>
      <polygon points="80,80 52.3,68.5 20,80" fill="#ffe08a" stroke="#8c5525" stroke-width="1.6" stroke-linejoin="round"/>
      <polygon points="80,80 52.3,68.5 32,32" fill="#f7c267" stroke="#8c5525" stroke-width="1.6" stroke-linejoin="round"/>
      <polygon points="80,80 68.5,52.3 32,32" fill="#fff0c4" stroke="#8c5525" stroke-width="1.6" stroke-linejoin="round"/>
      <circle cx="80" cy="80" r="15" fill="#fff3c4" opacity="0.7"/>
      <circle cx="80" cy="80" r="8" fill="#fffdf0"/>
      <path d="M80 80 L80 24 M80 80 L138 80 M80 80 L80 136 M80 80 L22 80" stroke="#fff8e0" stroke-width="1.5" opacity="0.6"/>
      <path d="M80 80 L123 37 M80 80 L123 123 M80 80 L37 123 M80 80 L37 37" stroke="#b9782d" stroke-width="1.2" opacity="0.5"/>
      <circle cx="80" cy="143" r="3.5" fill="#c0392b" stroke="#7a231f" stroke-width="1.2"/>
      <path d="M77 146 L83 146 L85 155 L75 155 Z" fill="#b83b4a" opacity="0.9"/>
      <path d="M146 44 L148 50 L154 52 L148 54 L146 60 L144 54 L138 52 L144 50 Z" fill="#ffe9a8" opacity="0.85"/>
      <circle cx="20" cy="48" r="2.5" fill="#fff3c4" opacity="0.75"/>
    </svg>`,
  },
  {
    id: 'lighting-pendant-pinecone',
    name: 'Đèn thả quả thông',
    category: 'lighting',
    tags: ['den', 'tha', 'thong', 'go', 'am'],
    layer: 'back',
    anchor: 'free',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      ${halo(80, 88, 58, '#ffb86b')}
      ${halo(80, 88, 36, '#ffcf6b')}
      <rect x="64" y="4" width="32" height="6" rx="3" fill="#d99a3d" stroke="#8c5525" stroke-width="1.5"/>
      <path d="M80 10 L80 32" stroke="#b9782d" stroke-width="3"/>
      <circle cx="80" cy="36" r="4" fill="none" stroke="#d99a3d" stroke-width="2.5"/>
      <path d="M70 42 Q64 34 54 34 M74 40 Q72 30 64 24" stroke="#3f7f6a" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      <path d="M62 34 L56 28 M66 34 L62 27 M59 32 L52 31 M70 30 L67 23" stroke="#3f7f6a" stroke-width="2" stroke-linecap="round"/>
      <path d="M90 42 Q96 34 106 34 M86 40 Q88 30 96 24" stroke="#3f7f6a" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      <path d="M98 34 L104 28 M94 34 L98 27 M101 32 L108 31 M90 30 L93 23" stroke="#3f7f6a" stroke-width="2" stroke-linecap="round"/>
      <rect x="70" y="36" width="20" height="9" rx="3" fill="#b9782d" stroke="#ffe08a" stroke-width="1.5"/>
      <path d="M80 44 C60 48 50 66 50 86 C50 108 64 128 80 138 C96 128 110 108 110 86 C110 66 100 48 80 44 Z" fill="#7a4a22" stroke="#4a2a12" stroke-width="3"/>
      <ellipse cx="80" cy="88" rx="20" ry="32" fill="#ffcf6b" opacity="0.34"/>
      <ellipse cx="80" cy="90" rx="11" ry="20" fill="#fff0c4" opacity="0.42"/>
      <ellipse cx="72" cy="56" rx="9" ry="7" fill="#d99a3d" stroke="#ffe0a0" stroke-width="1.5"/>
      <ellipse cx="88" cy="56" rx="9" ry="7" fill="#c98a3a" stroke="#ffe0a0" stroke-width="1.5"/>
      <ellipse cx="63" cy="68" rx="10" ry="8" fill="#c98a3a" stroke="#ffe0a0" stroke-width="1.5"/>
      <ellipse cx="80" cy="68" rx="10" ry="8" fill="#e8b25c" stroke="#fff0c4" stroke-width="1.5"/>
      <ellipse cx="97" cy="68" rx="10" ry="8" fill="#c98a3a" stroke="#ffe0a0" stroke-width="1.5"/>
      <ellipse cx="59" cy="82" rx="10" ry="8.5" fill="#b9782d" stroke="#ffe0a0" stroke-width="1.5"/>
      <ellipse cx="74" cy="83" rx="10" ry="8.5" fill="#e8b25c" stroke="#fff0c4" stroke-width="1.5"/>
      <ellipse cx="90" cy="83" rx="10" ry="8.5" fill="#f0c06a" stroke="#fff0c4" stroke-width="1.5"/>
      <ellipse cx="103" cy="82" rx="9" ry="8" fill="#b9782d" stroke="#ffe0a0" stroke-width="1.5"/>
      <ellipse cx="62" cy="96" rx="10" ry="8.5" fill="#c98a3a" stroke="#ffe0a0" stroke-width="1.5"/>
      <ellipse cx="78" cy="97" rx="10" ry="8.5" fill="#f0c06a" stroke="#fffbe8" stroke-width="1.5"/>
      <ellipse cx="94" cy="96" rx="10" ry="8.5" fill="#c98a3a" stroke="#ffe0a0" stroke-width="1.5"/>
      <ellipse cx="68" cy="110" rx="10" ry="8" fill="#b9782d" stroke="#ffe0a0" stroke-width="1.5"/>
      <ellipse cx="84" cy="111" rx="10" ry="8" fill="#e8b25c" stroke="#fff0c4" stroke-width="1.5"/>
      <ellipse cx="97" cy="109" rx="7" ry="7" fill="#b9782d" stroke="#ffe0a0" stroke-width="1.5"/>
      <ellipse cx="76" cy="123" rx="8" ry="7" fill="#c98a3a" stroke="#ffe0a0" stroke-width="1.5"/>
      <ellipse cx="88" cy="123" rx="7" ry="6.5" fill="#d99a3d" stroke="#ffe0a0" stroke-width="1.5"/>
      <ellipse cx="81" cy="133" rx="6" ry="5" fill="#d99a3d" stroke="#ffe0a0" stroke-width="1.5"/>
      <circle cx="80" cy="142" r="4" fill="#ffd36b" stroke="#b9782d" stroke-width="1.5"/>
      <path d="M42 70 L38 76 M118 70 L122 76 M38 104 L33 110 M122 104 L127 110" stroke="#ffe0a0" stroke-width="2" stroke-linecap="round" opacity="0.7"/>
      <circle cx="34" cy="50" r="2.5" fill="#fff3c4" opacity="0.75"/>
      <circle cx="128" cy="56" r="2" fill="#fff3c4" opacity="0.7"/>
    </svg>`,
  },
  {
    id: 'lighting-pendant-drum',
    name: 'Đèn thả chụp trống vải',
    category: 'lighting',
    tags: ['den', 'tha', 'trong', 'vai', 'am'],
    layer: 'back',
    anchor: 'free',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      ${halo(80, 72, 64, '#ffcf7b')}
      ${halo(80, 96, 44, '#ffb85c')}
      <rect x="62" y="4" width="36" height="6" rx="3" fill="#d99a3d" stroke="#8c5525" stroke-width="1.5"/>
      <path d="M80 10 L80 38" stroke="#b9782d" stroke-width="3"/>
      <circle cx="80" cy="22" r="3" fill="none" stroke="#d99a3d" stroke-width="2"/>
      <rect x="72" y="36" width="16" height="8" rx="3" fill="#b9782d" stroke="#ffe08a" stroke-width="1.5"/>
      <path d="M38 48 Q80 41 122 48 L126 96 Q80 105 34 96 Z" fill="#ffd98a" stroke="#b9782d" stroke-width="3" stroke-linejoin="round"/>
      <path d="M40 54 Q80 48 120 54 L121 64 Q80 58 39 64 Z" fill="#fff0c4" opacity="0.75"/>
      <path d="M37 78 Q80 86 123 78 L124 86 Q80 94 36 86 Z" fill="#f2b65c" opacity="0.7"/>
      <path d="M52 50 L50 99 M66 48 L65 101 M80 47 L80 102 M94 48 L95 101 M108 50 L110 99" stroke="#e3a94f" stroke-width="1.2" opacity="0.5"/>
      <g stroke="#fff8e0" stroke-width="1.8" stroke-linecap="round" opacity="0.9">
        <path d="M55 68 L55 78 M50 73 L60 73 M52 70 L58 76 M58 70 L52 76"/>
        <path d="M80 62 L80 73 M74 67.5 L86 67.5 M76 64 L84 71 M84 64 L76 71"/>
        <path d="M105 68 L105 78 M100 73 L110 73 M102 70 L108 76 M108 70 L102 76"/>
      </g>
      <ellipse cx="80" cy="48" rx="42" ry="6" fill="#ffd98a" stroke="#b9782d" stroke-width="2.5"/>
      <ellipse cx="80" cy="96" rx="46" ry="8" fill="#fff3c4" stroke="#d99a3d" stroke-width="2.5"/>
      <ellipse cx="80" cy="96" rx="33" ry="5" fill="#fffdf0"/>
      <circle cx="80" cy="101" r="7" fill="#fffdf0" stroke="#ffe08a" stroke-width="1.5"/>
      <path d="M120 98 L121 114" stroke="#d99a3d" stroke-width="2" stroke-linecap="round"/>
      <circle cx="121" cy="118" r="4" fill="#ffd36b" stroke="#b9782d" stroke-width="1.5"/>
      <path d="M80 108 L80 118 M64 106 L60 116 M96 106 L100 116" stroke="#ffd36b" stroke-width="2" stroke-linecap="round" opacity="0.8"/>
      <circle cx="34" cy="44" r="2.5" fill="#fff3c4" opacity="0.75"/>
      <circle cx="130" cy="42" r="2" fill="#fff3c4" opacity="0.7"/>
    </svg>`,
  },
  {
    id: 'lighting-pendant-paper',
    name: 'Đèn thả đèn lồng giấy',
    category: 'lighting',
    tags: ['den', 'tha', 'giay', 'longden', 'nhat'],
    layer: 'back',
    anchor: 'free',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      ${halo(80, 84, 62, '#ffcf7b')}
      ${halo(80, 84, 42, '#ffb85c')}
      <rect x="64" y="4" width="32" height="6" rx="3" fill="#d99a3d" stroke="#8c5525" stroke-width="1.5"/>
      <path d="M80 10 L80 36" stroke="#b9782d" stroke-width="3"/>
      <circle cx="80" cy="22" r="3" fill="none" stroke="#d99a3d" stroke-width="2"/>
      <rect x="67" y="36" width="26" height="8" rx="3" fill="#8c5525" stroke="#d99a3d" stroke-width="2"/>
      <circle cx="80" cy="84" r="40" fill="#ffdf9f" opacity="0.84" stroke="#b9782d" stroke-width="3"/>
      <circle cx="80" cy="84" r="31" fill="#ffd36b" opacity="0.42"/>
      <ellipse cx="80" cy="84" rx="14" ry="39" fill="none" stroke="#b9782d" stroke-width="2" opacity="0.65"/>
      <ellipse cx="80" cy="84" rx="27" ry="39" fill="none" stroke="#c98a3a" stroke-width="2" opacity="0.55"/>
      <path d="M42 72 Q80 82 118 72 M40 84 Q80 95 120 84 M42 96 Q80 106 118 96" stroke="#c98a3a" stroke-width="1.8" fill="none" opacity="0.55"/>
      <circle cx="80" cy="84" r="21" fill="#fff0c4" opacity="0.6"/>
      <circle cx="80" cy="84" r="11" fill="#fffdf0" opacity="0.9"/>
      <path d="M50 66 Q55 52 68 46" stroke="#fff8e0" stroke-width="3" fill="none" opacity="0.6" stroke-linecap="round"/>
      <path d="M64 64 Q70 58 74 67 Q80 71 86 67 Q90 58 96 64" stroke="#c98a3a" stroke-width="1.6" fill="none" opacity="0.55"/>
      <rect x="68" y="123" width="24" height="7" rx="3" fill="#8c5525" stroke="#d99a3d" stroke-width="2"/>
      <path d="M80 130 L80 136" stroke="#d99a3d" stroke-width="2"/>
      <rect x="74" y="136" width="12" height="4" rx="2" fill="#ffe08a" stroke="#b9782d" stroke-width="1.2"/>
      <path d="M75 140 L85 140 L88 152 L72 152 Z" fill="#c0392b" stroke="#7a231f" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M76 145 L84 145 M75 149 L85 149" stroke="#ffb3a8" stroke-width="1.5" opacity="0.75"/>
      <path d="M32 62 L36 68 M128 62 L124 68 M28 94 L34 98 M132 94 L126 98" stroke="#ffe0a0" stroke-width="2" stroke-linecap="round" opacity="0.7"/>
      <circle cx="24" cy="48" r="2.5" fill="#fff3c4" opacity="0.75"/>
      <circle cx="136" cy="46" r="2" fill="#fff3c4" opacity="0.7"/>
    </svg>`,
  },
  {
    id: 'lighting-pendant-glass',
    name: 'Đèn thả thủy tinh xoắn',
    category: 'lighting',
    tags: ['den', 'tha', 'thuytinh', 'xoan', 'trang'],
    layer: 'back',
    anchor: 'free',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      ${halo(80, 88, 58, '#ffcf7b')}
      ${halo(80, 96, 36, '#ffb85c')}
      <rect x="65" y="4" width="30" height="6" rx="3" fill="#d99a3d" stroke="#8c5525" stroke-width="1.5"/>
      <path d="M79 10 L79 30 M81 10 L81 30" stroke="#b9782d" stroke-width="2.5"/>
      <circle cx="80" cy="18" r="2.5" fill="none" stroke="#d99a3d" stroke-width="2"/>
      <path d="M69 35 L91 35 L88 49 L72 49 Z" fill="#b9782d" stroke="#ffe08a" stroke-width="2" stroke-linejoin="round"/>
      <path d="M80 44 C62 54 52 74 54 94 C56 114 68 128 80 136 C92 128 104 114 106 94 C108 74 98 54 80 44 Z" fill="#ffe9b0" opacity="0.34" stroke="#ffe0a0" stroke-width="2.5" stroke-linejoin="round"/>
      <ellipse cx="80" cy="92" rx="21" ry="31" fill="#ffcf6b" opacity="0.35"/>
      <ellipse cx="80" cy="96" rx="13" ry="21" fill="#fff0c4" opacity="0.55"/>
      <circle cx="80" cy="96" r="9" fill="#fffdf0" opacity="0.92"/>
      <path d="M62 68 Q84 76 74 92 Q64 106 94 116" stroke="#fff8e0" stroke-width="4" fill="none" opacity="0.78" stroke-linecap="round"/>
      <path d="M98 66 Q78 78 88 92 Q98 104 68 112" stroke="#ffb347" stroke-width="3" fill="none" opacity="0.6" stroke-linecap="round"/>
      <path d="M64 68 Q57 82 60 98" stroke="#ffffff" stroke-width="3" fill="none" opacity="0.55" stroke-linecap="round"/>
      <circle cx="92" cy="72" r="2.2" fill="#fffbe8" opacity="0.7"/>
      <circle cx="66" cy="100" r="2.5" fill="#fffbe8" opacity="0.65"/>
      <circle cx="92" cy="112" r="2" fill="#fffbe8" opacity="0.6"/>
      <circle cx="80" cy="137" r="4.5" fill="#d99a3d" stroke="#ffe08a" stroke-width="1.5"/>
      <path d="M80 141 L80 144" stroke="#d99a3d" stroke-width="2"/>
      <path d="M80 144 L87 151 L80 158 L73 151 Z" fill="#ffe9a8" stroke="#d99a3d" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M80 145 L80 156" stroke="#ffffff" stroke-width="1.5" opacity="0.65"/>
      <path d="M42 78 L38 84 M118 78 L122 84 M36 108 L31 114 M124 108 L129 114" stroke="#ffe0a0" stroke-width="2" stroke-linecap="round" opacity="0.7"/>
      <circle cx="32" cy="58" r="2.5" fill="#fff3c4" opacity="0.75"/>
      <circle cx="128" cy="58" r="2" fill="#fff3c4" opacity="0.7"/>
    </svg>`,
  },
  {
    id: 'lighting-chandelier-antler',
    name: 'Đèn chùm nhánh tuần lộc',
    category: 'lighting',
    tags: ['den', 'chum', 'nhanh', 'tuangloc', 'go'],
    layer: 'back',
    anchor: 'free',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      ${halo(80, 54, 64, '#ffcf6b')}
      ${halo(80, 74, 44, '#ffb85c')}
      <rect x="64" y="4" width="32" height="6" rx="3" fill="#d99a3d" stroke="#8c5525" stroke-width="1.5"/>
      <path d="M80 10 L80 54" stroke="#8c5525" stroke-width="3"/>
      <circle cx="80" cy="20" r="2.5" fill="none" stroke="#b9782d" stroke-width="2"/>
      <circle cx="80" cy="32" r="2.5" fill="none" stroke="#b9782d" stroke-width="2"/>
      <circle cx="80" cy="44" r="2.5" fill="none" stroke="#b9782d" stroke-width="2"/>
      <path d="M80 66 Q66 42 44 42 Q30 42 28 58" stroke="#8c5525" stroke-width="6" fill="none" stroke-linecap="round"/>
      <path d="M80 66 Q94 42 116 42 Q130 42 132 58" stroke="#8c5525" stroke-width="6" fill="none" stroke-linecap="round"/>
      <path d="M80 64 Q66 42 44 42 Q30 42 28 58" stroke="#d99a3d" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M80 64 Q94 42 116 42 Q130 42 132 58" stroke="#d99a3d" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M58 51 Q48 56 42 70 M46 43 Q38 34 28 34 M102 51 Q112 56 118 70 M114 43 Q122 34 132 34" stroke="#c98a3a" stroke-width="4.5" fill="none" stroke-linecap="round"/>
      <path d="M58 51 Q48 56 42 70 M102 51 Q112 56 118 70" stroke="#ffe08a" stroke-width="1.5" fill="none" opacity="0.65" stroke-linecap="round"/>
      <circle cx="80" cy="66" r="9" fill="#b9782d" stroke="#5a321c" stroke-width="2"/>
      <circle cx="80" cy="66" r="4" fill="#ffe08a"/>
      <path d="M80 36 L80 46" stroke="#4a3a35" stroke-width="2" stroke-linecap="round"/>
      <path d="M80 24 Q71 34 80 41 Q89 34 80 24 Z" fill="#ff9f43"/>
      <path d="M80 30 Q75 35 80 40 Q85 35 80 30 Z" fill="#fff8e0"/>
      <ellipse cx="80" cy="51" rx="11" ry="4" fill="#b9782d" stroke="#ffe08a" stroke-width="1.5"/>
      <rect x="74" y="42" width="12" height="12" rx="3" fill="#fff0c8"/>
      <ellipse cx="28" cy="61" rx="9" ry="3.5" fill="#b9782d" stroke="#ffe08a" stroke-width="1.5"/>
      <ellipse cx="132" cy="61" rx="9" ry="3.5" fill="#b9782d" stroke="#ffe08a" stroke-width="1.5"/>
      <ellipse cx="42" cy="73" rx="9" ry="3.5" fill="#b9782d" stroke="#ffe08a" stroke-width="1.5"/>
      <ellipse cx="118" cy="73" rx="9" ry="3.5" fill="#b9782d" stroke="#ffe08a" stroke-width="1.5"/>
      <rect x="25" y="46" width="7" height="16" rx="2.5" fill="#fff0c8" stroke="#d99a3d" stroke-width="1.3"/>
      <rect x="128" y="46" width="7" height="16" rx="2.5" fill="#fff0c8" stroke="#d99a3d" stroke-width="1.3"/>
      <rect x="39" y="58" width="7" height="16" rx="2.5" fill="#fff0c8" stroke="#d99a3d" stroke-width="1.3"/>
      <rect x="114" y="58" width="7" height="17" rx="2.5" fill="#fff0c8" stroke="#d99a3d" stroke-width="1.3"/>
      <path d="M28 38 Q23 43 28 47 Q33 43 28 38 Z" fill="#ff9f43"/>
      <path d="M132 38 Q127 43 132 47 Q137 43 132 38 Z" fill="#ff9f43"/>
      <path d="M42 50 Q37 55 42 59 Q47 55 42 50 Z" fill="#ff9f43"/>
      <path d="M118 50 Q113 55 118 60 Q123 55 118 50 Z" fill="#ff9f43"/>
      <path d="M28 41 Q26 44 28 46 Q30 44 28 41 Z M132 41 Q130 44 132 46 Q134 44 132 41 Z M42 53 Q40 56 42 58 Q44 56 42 53 Z M118 53 Q116 56 118 59 Q120 56 118 53 Z" fill="#fff8e0"/>
      <path d="M56 66 L56 76" stroke="#d99a3d" stroke-width="1.8" stroke-linecap="round"/>
      <circle cx="56" cy="81" r="5" fill="#c0392b" stroke="#7a231f" stroke-width="1.5"/>
      <path d="M104 66 L104 80" stroke="#d99a3d" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M104 83 Q96 90 104 96 Q112 90 104 83 Z" fill="#ffd36b" stroke="#b9782d" stroke-width="1.5"/>
      <path d="M80 76 L80 96" stroke="#d99a3d" stroke-width="1.8" stroke-linecap="round"/>
      <circle cx="80" cy="101" r="6" fill="#b83b4a" stroke="#7a231f" stroke-width="1.5"/>
      <circle cx="78" cy="99" r="1.8" fill="#ffb3a8" opacity="0.8"/>
      <path d="M146 74 L148 80 L154 82 L148 84 L146 90 L144 84 L138 82 L144 80 Z" fill="#ffe9a8" opacity="0.8"/>
      <circle cx="14" cy="82" r="2.5" fill="#fff3c4" opacity="0.75"/>
    </svg>`,
  },
  {
    id: 'lighting-chandelier-crystal',
    name: 'Đèn chùm pha lê tuyết',
    category: 'lighting',
    tags: ['den', 'chum', 'phale', 'tuyet', 'kinh'],
    layer: 'back',
    anchor: 'free',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      ${halo(80, 72, 66, '#ffcf7b')}
      ${halo(80, 62, 42, '#ffb85c')}
      <rect x="61" y="4" width="38" height="6" rx="3" fill="#d99a3d" stroke="#8c5525" stroke-width="1.5"/>
      <path d="M80 10 L80 44" stroke="#b9782d" stroke-width="3"/>
      <circle cx="80" cy="18" r="2.5" fill="none" stroke="#d99a3d" stroke-width="2"/>
      <circle cx="80" cy="27" r="2.5" fill="none" stroke="#d99a3d" stroke-width="2"/>
      <circle cx="80" cy="36" r="2.5" fill="none" stroke="#d99a3d" stroke-width="2"/>
      <circle cx="80" cy="58" r="27" fill="#ffcf6b" opacity="0.2"/>
      <circle cx="80" cy="58" r="20" fill="#ffe08a" opacity="0.38"/>
      <circle cx="80" cy="58" r="14" fill="#fff3c4" stroke="#ffd98a" stroke-width="2"/>
      <circle cx="80" cy="58" r="8" fill="#fffdf0"/>
      <path d="M80 46 Q72 58 80 70 Q88 58 80 46" stroke="#d99a3d" stroke-width="1.8" fill="none" opacity="0.6"/>
      <ellipse cx="80" cy="44" rx="9" ry="4" fill="#d99a3d" stroke="#ffe08a" stroke-width="1.5"/>
      <path d="M80 58 Q56 48 42 66 M80 58 Q104 48 118 66 M80 58 Q56 64 56 86 M80 58 Q104 64 104 86" stroke="#c98a3a" stroke-width="4.5" fill="none" stroke-linecap="round"/>
      <path d="M80 58 Q56 48 42 66 M80 58 Q104 48 118 66 M80 58 Q56 64 56 86 M80 58 Q104 64 104 86" stroke="#ffe08a" stroke-width="1.5" fill="none" opacity="0.65" stroke-linecap="round"/>
      <path d="M42 66 Q60 58 80 68 Q100 58 118 66" stroke="#d99a3d" stroke-width="2.5" fill="none"/>
      <path d="M42 66 L42 69 M118 66 L118 69 M56 86 L56 90 M104 86 L104 90 M80 70 L80 78" stroke="#d99a3d" stroke-width="2"/>
      <path d="M42 69 L49 80 L42 92 L35 80 Z" fill="#fff0c4" opacity="0.82" stroke="#d99a3d" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M118 69 L125 80 L118 92 L111 80 Z" fill="#fff0c4" opacity="0.82" stroke="#d99a3d" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M56 90 L63 103 L56 118 L49 103 Z" fill="#ffe9a8" opacity="0.82" stroke="#d99a3d" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M104 90 L111 103 L104 118 L97 103 Z" fill="#ffe9a8" opacity="0.82" stroke="#d99a3d" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M70 86 L76 97 L70 110 L64 97 Z" fill="#fff8e0" opacity="0.82" stroke="#d99a3d" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M90 86 L96 97 L90 110 L84 97 Z" fill="#fff8e0" opacity="0.82" stroke="#d99a3d" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M80 78 L89 96 L80 122 L71 96 Z" fill="#ffffff" opacity="0.9" stroke="#d99a3d" stroke-width="2" stroke-linejoin="round"/>
      <path d="M71 96 L89 96 M80 78 L80 122" stroke="#ffe0a0" stroke-width="1.2" opacity="0.75"/>
      <path d="M42 73 L42 86 M118 73 L118 86 M56 97 L56 110 M104 97 L104 110 M70 94 L70 103 M90 94 L90 103" stroke="#ffffff" stroke-width="1.3" opacity="0.7"/>
      <g stroke="#ffe9a8" stroke-width="2" stroke-linecap="round">
        <path d="M80 128 L80 142 M74 131 L86 139 M86 131 L74 139 M72 136 L88 136"/>
      </g>
      <circle cx="80" cy="136" r="3" fill="#fffdf0"/>
      <path d="M28 46 L30 52 L36 54 L30 56 L28 62 L26 56 L20 54 L26 52 Z" fill="#fff3c4" opacity="0.85"/>
      <path d="M132 46 L134 52 L140 54 L134 56 L132 62 L130 56 L124 54 L130 52 Z" fill="#fff3c4" opacity="0.85"/>
      <circle cx="30" cy="106" r="2.5" fill="#fff3c4" opacity="0.75"/>
      <circle cx="132" cy="106" r="2.5" fill="#fff3c4" opacity="0.75"/>
    </svg>`,
  },
  {
    id: 'lighting-chandelier-star',
    name: 'Đèn chùm ngôi sao vàng',
    category: 'lighting',
    tags: ['den', 'chum', 'sao', 'vang', 'am'],
    layer: 'back',
    anchor: 'free',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      ${halo(80, 72, 68, '#ffcf6b')}
      ${halo(80, 72, 44, '#ffb85c')}
      <rect x="61" y="4" width="38" height="6" rx="3" fill="#d99a3d" stroke="#8c5525" stroke-width="1.5"/>
      <path d="M80 10 L80 26" stroke="#b9782d" stroke-width="3"/>
      <circle cx="80" cy="29" r="5" fill="none" stroke="#d99a3d" stroke-width="2.5"/>
      <path d="M80 34 L80 72" stroke="#b9782d" stroke-width="2.5"/>
      <path d="M80 72 L44 52 M80 72 L116 52 M80 72 L38 100 M80 72 L122 100 M80 72 L80 120 M68 68 L60 38 M92 68 L100 38" stroke="#d99a3d" stroke-width="2" fill="none"/>
      <circle cx="62" cy="62" r="2.8" fill="#fff0c4" stroke="#b9782d" stroke-width="1.2"/>
      <circle cx="98" cy="62" r="2.8" fill="#fff0c4" stroke="#b9782d" stroke-width="1.2"/>
      <circle cx="59" cy="86" r="2.8" fill="#ffd36b"/>
      <circle cx="101" cy="86" r="2.8" fill="#ffd36b"/>
      <circle cx="80" cy="100" r="2.8" fill="#ffe9a8"/>
      <circle cx="80" cy="72" r="19" fill="#ffcf6b" opacity="0.3"/>
      <circle cx="80" cy="72" r="14" fill="#ffe08a" stroke="#ffd98a" stroke-width="2"/>
      <circle cx="80" cy="72" r="8" fill="#fffdf0"/>
      ${star5(44, 52, 14, 6, '#ffe08a')}
      ${star5(116, 52, 14, 6, '#ffe08a')}
      ${star5(38, 100, 12, 5.2, '#fff0c4')}
      ${star5(122, 100, 12, 5.2, '#fff0c4')}
      ${star5(80, 122, 16, 7, '#ffcf6b')}
      ${star5(60, 38, 9, 4, '#ffd36b')}
      ${star5(100, 38, 9, 4, '#ffd36b')}
      <circle cx="80" cy="72" r="5" fill="#ffffff"/>
      <path d="M80 72 L44 52 M80 72 L116 52 M80 72 L38 100 M80 72 L122 100 M80 72 L80 122" stroke="#fff8e0" stroke-width="1.2" opacity="0.45"/>
      <path d="M64 114 L64 128 M57 118 L71 124 M71 118 L57 124" stroke="#d99a3d" stroke-width="2" stroke-linecap="round"/>
      <circle cx="64" cy="131" r="3.5" fill="#ffe9a8" stroke="#b9782d" stroke-width="1.2"/>
      <path d="M96 114 L96 128 M89 118 L103 124 M103 118 L89 124" stroke="#d99a3d" stroke-width="2" stroke-linecap="round"/>
      <circle cx="96" cy="131" r="3.5" fill="#ffe9a8" stroke="#b9782d" stroke-width="1.2"/>
      <circle cx="24" cy="72" r="2.5" fill="#fff3c4" opacity="0.8"/>
      <circle cx="138" cy="74" r="2.5" fill="#fff3c4" opacity="0.8"/>
      <circle cx="52" cy="22" r="2" fill="#fff3c4" opacity="0.7"/>
      <circle cx="110" cy="24" r="2" fill="#fff3c4" opacity="0.7"/>
    </svg>`,
  },
  {
    id: 'lighting-sconce-candle',
    name: 'Đèn tường nến đồng',
    category: 'lighting',
    tags: ['den', 'tuong', 'nen', 'dong', 'co'],
    layer: 'back',
    anchor: 'wall',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      ${halo(104, 56, 48, '#ffcf6b')}
      ${halo(104, 76, 30, '#ffb85c')}
      <ellipse cx="38" cy="94" rx="12" ry="25" fill="#b9782d" stroke="#5a321c" stroke-width="3"/>
      <ellipse cx="38" cy="94" rx="6" ry="16" fill="#8c5525"/>
      <circle cx="38" cy="82" r="2.6" fill="#ffe08a"/>
      <circle cx="38" cy="106" r="2.6" fill="#ffe08a"/>
      <path d="M38 108 Q54 122 78 114 Q96 108 104 96" stroke="#8c5525" stroke-width="7" fill="none" stroke-linecap="round"/>
      <path d="M38 108 Q54 122 78 114 Q96 108 104 96" stroke="#d99a3d" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M62 117 Q54 128 64 130 Q72 131 72 122" stroke="#b9782d" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      <circle cx="64" cy="130" r="4" fill="#d99a3d" stroke="#5a321c" stroke-width="1.5"/>
      <path d="M82 114 Q88 124 80 128" stroke="#b9782d" stroke-width="3" fill="none" stroke-linecap="round"/>
      <ellipse cx="104" cy="94" rx="23" ry="6" fill="#b9782d" stroke="#5a321c" stroke-width="2.5"/>
      <ellipse cx="104" cy="91" rx="16" ry="4" fill="#ffe08a"/>
      <rect x="95" y="61" width="18" height="30" rx="4.5" fill="#fff0c8" stroke="#d99a3d" stroke-width="2"/>
      <path d="M95 68 Q99 76 96 84 Q93 90 96 91 M113 67 Q109 75 112 86" stroke="#fffaf0" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      <path d="M104 61 L104 55" stroke="#4a3a35" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M104 43 Q94 56 104 63 Q114 56 104 43 Z" fill="#ff9f43"/>
      <path d="M104 50 Q99 57 104 62 Q109 57 104 50 Z" fill="#fff8e0"/>
      <circle cx="104" cy="58" r="14" fill="#ffe08a" opacity="0.3"/>
      <circle cx="104" cy="58" r="8" fill="#fff6d8" opacity="0.35"/>
      <path d="M120 52 L127 48 M123 62 L132 62 M120 74 L127 78" stroke="#ffe0a0" stroke-width="2" stroke-linecap="round" opacity="0.75"/>
      <path d="M128 36 L130 42 L136 44 L130 46 L128 52 L126 46 L120 44 L126 42 Z" fill="#ffe9a8" opacity="0.85"/>
      <circle cx="78" cy="50" r="2.5" fill="#fff3c4" opacity="0.75"/>
      <path d="M40 128 Q48 136 58 136" stroke="#d99a3d" stroke-width="2" fill="none" opacity="0.5" stroke-linecap="round"/>
    </svg>`,
  },
  {
    id: 'lighting-sconce-halfmoon',
    name: 'Đèn tường bán nguyệt',
    category: 'lighting',
    tags: ['den', 'tuong', 'bannguyet', 'nan', 'am'],
    layer: 'back',
    anchor: 'wall',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      ${halo(54, 80, 58, '#ffcf6b')}
      ${halo(58, 80, 38, '#ffb85c')}
      <path d="M40 38 A42 42 0 0 1 40 122 Z" fill="#ffe2a0" opacity="0.82" stroke="#b9782d" stroke-width="3"/>
      <path d="M40 46 A34 34 0 0 1 40 114 Z" fill="#ffd36b" opacity="0.6"/>
      <path d="M40 57 A23 23 0 0 1 40 103 Z" fill="#fff0c4" opacity="0.85"/>
      <path d="M40 68 A12 12 0 0 1 40 92 Z" fill="#fffdf0"/>
      <path d="M53 46 Q66 52 70 66 M58 105 Q67 98 70 88" stroke="#fff8e0" stroke-width="2.5" fill="none" opacity="0.65" stroke-linecap="round"/>
      <path d="M40 38 A42 42 0 0 1 40 122" fill="none" stroke="#ffe08a" stroke-width="1.8" opacity="0.8"/>
      <circle cx="62" cy="80" r="14" fill="#ffe08a" opacity="0.28"/>
      <rect x="25" y="34" width="15" height="92" rx="7" fill="#b9782d" stroke="#5a321c" stroke-width="3"/>
      <rect x="29" y="42" width="4" height="76" rx="2" fill="#ffe08a" opacity="0.5"/>
      <circle cx="32.5" cy="48" r="2.5" fill="#ffe9a8"/>
      <circle cx="32.5" cy="80" r="2.5" fill="#ffe9a8"/>
      <circle cx="32.5" cy="112" r="2.5" fill="#ffe9a8"/>
      <circle cx="32.5" cy="28" r="5" fill="#d99a3d" stroke="#5a321c" stroke-width="2"/>
      <path d="M32.5 127 L38 136 L32.5 146 L27 136 Z" fill="#ffe9a8" stroke="#b9782d" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M128 64 L134 60 M132 80 L141 80 M128 96 L134 100" stroke="#ffe0a0" stroke-width="2.2" stroke-linecap="round" opacity="0.8"/>
      <path d="M136 42 L138 48 L144 50 L138 52 L136 58 L134 52 L128 50 L134 48 Z" fill="#ffe9a8" opacity="0.8"/>
      <circle cx="118" cy="122" r="2.5" fill="#fff3c4" opacity="0.75"/>
      <circle cx="64" cy="28" r="2" fill="#fff3c4" opacity="0.7"/>
    </svg>`,
  },
  {
    id: 'lighting-sconce-ivy',
    name: 'Đèn tường dây thường xuân',
    category: 'lighting',
    tags: ['den', 'tuong', 'day', 'thuongxuan', 'la'],
    layer: 'back',
    anchor: 'wall',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      ${halo(104, 72, 52, '#ffcf6b')}
      ${halo(104, 72, 34, '#ffb85c')}
      <ellipse cx="38" cy="92" rx="11" ry="23" fill="#b9782d" stroke="#5a321c" stroke-width="3"/>
      <ellipse cx="38" cy="92" rx="5.5" ry="14" fill="#8c5525"/>
      <circle cx="38" cy="82" r="2.2" fill="#ffe08a"/>
      <circle cx="38" cy="102" r="2.2" fill="#ffe08a"/>
      <path d="M38 98 Q54 114 76 100 Q90 91 98 88" stroke="#8c5525" stroke-width="6" fill="none" stroke-linecap="round"/>
      <path d="M38 98 Q54 114 76 100 Q90 91 98 88" stroke="#d99a3d" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      <circle cx="104" cy="72" r="24" fill="#ffcf6b" opacity="0.26"/>
      <circle cx="104" cy="72" r="19" fill="#ffe2a0" opacity="0.72" stroke="#ffd98a" stroke-width="2"/>
      <circle cx="104" cy="72" r="13" fill="#fff3c4" opacity="0.9"/>
      <circle cx="104" cy="72" r="7" fill="#fffdf0"/>
      <path d="M93 64 Q98 57 106 56" stroke="#ffffff" stroke-width="2.5" fill="none" opacity="0.65" stroke-linecap="round"/>
      <path d="M96 88 L112 88 L109 96 L99 96 Z" fill="#b9782d" stroke="#5a321c" stroke-width="2"/>
      <path d="M102 96 L104 102 L106 96" fill="#d99a3d" stroke="#5a321c" stroke-width="1.3" stroke-linejoin="round"/>
      <path d="M40 108 Q62 124 88 114 Q108 106 122 118 Q132 126 144 116" stroke="#3f7f6a" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M56 98 Q54 84 66 82 Q72 88 66 96" stroke="#3f7f6a" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      <path d="M0 0 Q6 -8 12 0 Q6 8 0 0 Z" transform="translate(48 116) rotate(24)" fill="#4f9b6c" stroke="#234a45" stroke-width="1.6"/>
      <path d="M0 0 Q6 -8 12 0 Q6 8 0 0 Z" transform="translate(68 117) rotate(-18)" fill="#5fae7d" stroke="#234a45" stroke-width="1.6"/>
      <path d="M0 0 Q6 -8 12 0 Q6 8 0 0 Z" transform="translate(86 111) rotate(15)" fill="#4f9b6c" stroke="#234a45" stroke-width="1.6"/>
      <path d="M0 0 Q6 -8 12 0 Q6 8 0 0 Z" transform="translate(104 110) rotate(-24)" fill="#5fae7d" stroke="#234a45" stroke-width="1.6"/>
      <path d="M0 0 Q6 -8 12 0 Q6 8 0 0 Z" transform="translate(120 116) rotate(26)" fill="#4f9b6c" stroke="#234a45" stroke-width="1.6"/>
      <path d="M0 0 Q6 -8 12 0 Q6 8 0 0 Z" transform="translate(136 120) rotate(-14)" fill="#5fae7d" stroke="#234a45" stroke-width="1.6"/>
      <path d="M0 0 Q5 -7 10 0 Q5 7 0 0 Z" transform="translate(54 88) rotate(42)" fill="#5fae7d" stroke="#234a45" stroke-width="1.5"/>
      <path d="M0 0 Q5 -7 10 0 Q5 7 0 0 Z" transform="translate(62 82) rotate(-30)" fill="#4f9b6c" stroke="#234a45" stroke-width="1.5"/>
      <circle cx="78" cy="120" r="2.8" fill="#ffd36b" stroke="#b9782d" stroke-width="1"/>
      <circle cx="112" cy="110" r="2.8" fill="#ffd36b" stroke="#b9782d" stroke-width="1"/>
      <circle cx="143" cy="116" r="2.8" fill="#ffd36b" stroke="#b9782d" stroke-width="1"/>
      <path d="M128 42 L130 48 L136 50 L130 52 L128 58 L126 52 L120 50 L126 48 Z" fill="#ffe9a8" opacity="0.8"/>
      <circle cx="72" cy="54" r="2.5" fill="#fff3c4" opacity="0.75"/>
    </svg>`,
  },
  {
    id: 'lighting-sconce-antler',
    name: 'Đèn tường nhánh tuần lộc',
    category: 'lighting',
    tags: ['den', 'tuong', 'nhanh', 'tuangloc', 'nen'],
    layer: 'back',
    anchor: 'wall',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      ${halo(92, 54, 56, '#ffcf6b')}
      ${halo(70, 52, 28, '#ffb85c')}
      ${halo(116, 68, 28, '#ffb85c')}
      <ellipse cx="34" cy="96" rx="12" ry="26" fill="#b9782d" stroke="#5a321c" stroke-width="3"/>
      <ellipse cx="34" cy="96" rx="6" ry="16" fill="#8c5525"/>
      <circle cx="34" cy="84" r="2.5" fill="#ffe08a"/>
      <circle cx="34" cy="108" r="2.5" fill="#ffe08a"/>
      <path d="M42 102 Q62 104 78 88 Q96 72 94 52" stroke="#8c5525" stroke-width="6.5" fill="none" stroke-linecap="round"/>
      <path d="M42 102 Q62 104 78 88 Q96 72 94 52" stroke="#d99a3d" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M64 95 Q73 82 70 68" stroke="#8c5525" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M64 95 Q73 82 70 68" stroke="#d99a3d" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      <path d="M84 83 Q102 90 116 78" stroke="#8c5525" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M84 83 Q102 90 116 78" stroke="#d99a3d" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      <path d="M78 74 Q84 62 80 56" stroke="#b9782d" stroke-width="3" fill="none" stroke-linecap="round"/>
      <ellipse cx="70" cy="70" rx="11" ry="4" fill="#b9782d" stroke="#ffe08a" stroke-width="1.5"/>
      <ellipse cx="94" cy="54" rx="11" ry="4" fill="#b9782d" stroke="#ffe08a" stroke-width="1.5"/>
      <ellipse cx="116" cy="80" rx="11" ry="4" fill="#b9782d" stroke="#ffe08a" stroke-width="1.5"/>
      <rect x="66" y="52" width="8" height="18" rx="3" fill="#fff0c8" stroke="#d99a3d" stroke-width="1.5"/>
      <rect x="90" y="36" width="8" height="18" rx="3" fill="#fff0c8" stroke="#d99a3d" stroke-width="1.5"/>
      <rect x="112" y="62" width="8" height="18" rx="3" fill="#fff0c8" stroke="#d99a3d" stroke-width="1.5"/>
      <path d="M70 52 L70 48 M94 36 L94 32 M116 62 L116 58" stroke="#4a3a35" stroke-width="2" stroke-linecap="round"/>
      <path d="M70 39 Q65 45 70 51 Q75 45 70 39 Z" fill="#ff9f43"/>
      <path d="M70 43 Q67 46 70 50 Q73 46 70 43 Z" fill="#fff8e0"/>
      <path d="M94 23 Q89 29 94 35 Q99 29 94 23 Z" fill="#ff9f43"/>
      <path d="M94 27 Q91 30 94 34 Q97 30 94 27 Z" fill="#fff8e0"/>
      <path d="M116 49 Q111 55 116 61 Q121 55 116 49 Z" fill="#ff9f43"/>
      <path d="M116 53 Q113 56 116 60 Q119 56 116 53 Z" fill="#fff8e0"/>
      <circle cx="70" cy="46" r="9" fill="#ffe08a" opacity="0.28"/>
      <circle cx="94" cy="31" r="9" fill="#ffe08a" opacity="0.28"/>
      <circle cx="116" cy="56" r="9" fill="#ffe08a" opacity="0.28"/>
      <path d="M84 94 L84 103" stroke="#d99a3d" stroke-width="1.8" stroke-linecap="round"/>
      <circle cx="84" cy="109" r="5.5" fill="#c0392b" stroke="#7a231f" stroke-width="1.5"/>
      <circle cx="82.5" cy="107" r="1.6" fill="#ffb3a8" opacity="0.8"/>
      <path d="M50 118 Q62 124 72 120" stroke="#3f7f6a" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      <path d="M58 121 L54 127 M64 122 L62 129 M68 122 L70 128" stroke="#3f7f6a" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M132 42 L134 48 L140 50 L134 52 L132 58 L130 52 L124 50 L130 48 Z" fill="#ffe9a8" opacity="0.85"/>
      <circle cx="46" cy="56" r="2.5" fill="#fff3c4" opacity="0.75"/>
    </svg>`,
  },
  {
    id: 'lighting-sconce-lantern',
    name: 'Đèn tường lồng đèn sắt',
    category: 'lighting',
    tags: ['den', 'tuong', 'longden', 'sat', 'co'],
    layer: 'back',
    anchor: 'wall',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      ${halo(90, 90, 52, '#ffcf6b')}
      ${halo(90, 94, 32, '#ffb85c')}
      <rect x="22" y="62" width="13" height="42" rx="6" fill="#4a3a35" stroke="#d99a3d" stroke-width="2"/>
      <circle cx="28.5" cy="72" r="2.2" fill="#ffe08a"/>
      <circle cx="28.5" cy="94" r="2.2" fill="#ffe08a"/>
      <path d="M35 76 Q58 68 72 58 Q82 50 88 42" stroke="#4a3a35" stroke-width="5.5" fill="none" stroke-linecap="round"/>
      <path d="M35 76 Q58 68 72 58 Q82 50 88 42" stroke="#d99a3d" stroke-width="2" fill="none" stroke-linecap="round"/>
      <path d="M38 90 Q48 100 60 92 Q68 86 60 82" stroke="#4a3a35" stroke-width="4" fill="none" stroke-linecap="round"/>
      <circle cx="60" cy="82" r="3" fill="#d99a3d"/>
      <path d="M88 42 Q96 44 90 52" stroke="#b9782d" stroke-width="3" fill="none" stroke-linecap="round"/>
      <circle cx="90" cy="56" r="5.5" fill="none" stroke="#d99a3d" stroke-width="2.5"/>
      <path d="M66 72 L90 54 L114 72 Z" fill="#4a3a35" stroke="#d99a3d" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M90 54 L90 72" stroke="#d99a3d" stroke-width="1.5" opacity="0.6"/>
      <rect x="70" y="72" width="40" height="45" rx="3" fill="#ffdf9f" opacity="0.52" stroke="#4a3a35" stroke-width="4"/>
      <ellipse cx="90" cy="95" rx="16" ry="19" fill="#fff3c4" opacity="0.66"/>
      <circle cx="90" cy="95" r="10" fill="#ffe08a" opacity="0.42"/>
      <path d="M80 74 L80 115 M100 74 L100 115 M72 94 L108 94" stroke="#4a3a35" stroke-width="3" fill="none"/>
      <rect x="85" y="104" width="10" height="12" rx="2.5" fill="#fff0c8" stroke="#d99a3d" stroke-width="1.5"/>
      <path d="M90 104 L90 100" stroke="#4a3a35" stroke-width="2" stroke-linecap="round"/>
      <path d="M90 86 Q81 98 90 105 Q99 98 90 86 Z" fill="#ff9f43"/>
      <path d="M90 92 Q85 98 90 103 Q95 98 90 92 Z" fill="#fff8e0"/>
      <rect x="65" y="115" width="50" height="8" rx="2.5" fill="#4a3a35" stroke="#d99a3d" stroke-width="2"/>
      <path d="M70 123 Q90 132 110 123" stroke="#d99a3d" stroke-width="2.5" fill="none"/>
      <circle cx="90" cy="130" r="3.5" fill="#d99a3d"/>
      <path d="M70 60 Q78 58 82 54" stroke="#3f7f6a" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      <path d="M74 59 L70 53 M78 57 L76 51" stroke="#3f7f6a" stroke-width="2" stroke-linecap="round"/>
      <circle cx="70" cy="62" r="2.5" fill="#c0392b"/>
      <circle cx="76" cy="58" r="2.2" fill="#c0392b"/>
      <path d="M122 86 L128 82 M122 98 L130 98 M122 110 L128 114" stroke="#ffe0a0" stroke-width="2" stroke-linecap="round" opacity="0.75"/>
      <path d="M128 54 L130 60 L136 62 L130 64 L128 70 L126 64 L120 62 L126 60 Z" fill="#ffe9a8" opacity="0.85"/>
      <circle cx="54" cy="116" r="2.5" fill="#fff3c4" opacity="0.7"/>
    </svg>`,
  },
  {
    id: 'lighting-string-lights',
    name: 'Dây đèn sao lấp lánh',
    category: 'lighting',
    tags: ['den', 'day', 'sao', 'laplanh', 'trangtri'],
    layer: 'back',
    anchor: 'wall',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      ${halo(80, 66, 68, '#ffb347')}
      <circle cx="8" cy="42" r="5" fill="#b9782d" stroke="#5a321c" stroke-width="2"/>
      <circle cx="152" cy="62" r="5" fill="#b9782d" stroke="#5a321c" stroke-width="2"/>
      <path d="M8 42 Q36 86 72 64 Q106 38 152 62" stroke="#6b3f22" stroke-width="2.8" fill="none" stroke-linecap="round"/>
      <path d="M8 42 Q36 86 72 64 Q106 38 152 62" stroke="#d99a3d" stroke-width="1" fill="none" opacity="0.65"/>
      <rect x="20" y="58" width="8" height="8" rx="2.5" fill="#8c5525"/>
      <rect x="38" y="68" width="8" height="8" rx="2.5" fill="#8c5525"/>
      <rect x="56" y="67" width="8" height="8" rx="2.5" fill="#8c5525"/>
      <rect x="76" y="56" width="8" height="8" rx="2.5" fill="#8c5525"/>
      <rect x="94" y="49" width="8" height="8" rx="2.5" fill="#8c5525"/>
      <rect x="112" y="48" width="8" height="8" rx="2.5" fill="#8c5525"/>
      <rect x="130" y="51" width="8" height="8" rx="2.5" fill="#8c5525"/>
      <rect x="144" y="57" width="8" height="8" rx="2.5" fill="#8c5525"/>
      ${bulb(24, 73, 7, '#fff0c4')}
      ${bulb(42, 83, 6.5, '#ffcf6b')}
      ${bulb(60, 82, 7, '#ffb347')}
      ${bulb(80, 71, 6.5, '#ffcf6b')}
      ${bulb(98, 63, 6.5, '#ffe08a')}
      ${bulb(116, 62, 7, '#ffb347')}
      ${bulb(134, 66, 6.5, '#ffcf6b')}
      ${bulb(148, 72, 6.5, '#fff0c4')}
      <path d="M50 44 L51.5 48.5 L56 50 L51.5 51.5 L50 56 L48.5 51.5 L44 50 L48.5 48.5 Z" fill="#ffe9a8" opacity="0.9"/>
      <path d="M106 30 L107.5 34.5 L112 36 L107.5 37.5 L106 42 L104.5 37.5 L100 36 L104.5 34.5 Z" fill="#fff3c4" opacity="0.85"/>
      <path d="M136 28 L137.5 32.5 L142 34 L137.5 35.5 L136 40 L134.5 35.5 L130 34 L134.5 32.5 Z" fill="#ffe9a8" opacity="0.85"/>
      <circle cx="26" cy="40" r="2.2" fill="#fff3c4" opacity="0.8"/>
      <circle cx="80" cy="34" r="2" fill="#fff3c4" opacity="0.75"/>
      <circle cx="122" cy="84" r="2.5" fill="#ffe9a8" opacity="0.8"/>
      <circle cx="66" cy="108" r="2.2" fill="#fff3c4" opacity="0.7"/>
      <circle cx="34" cy="108" r="2" fill="#ffe9a8" opacity="0.65"/>
      <path d="M54 116 Q60 110 66 116 Q60 122 54 116 Z" fill="#ffcf6b" opacity="0.25"/>
      <path d="M100 106 Q106 100 112 106 Q106 112 100 106 Z" fill="#ffcf6b" opacity="0.22"/>
    </svg>`,
  },
  {
    id: 'lighting-fairy-curtain',
    name: 'Rèm đèn tiên lấp lánh',
    category: 'lighting',
    tags: ['den', 'rem', 'tien', 'cua', 'am'],
    layer: 'back',
    anchor: 'wall',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      ${halo(80, 80, 72, '#ffcf6b')}
      ${halo(80, 96, 52, '#ffb85c')}
      <path d="M22 24 L30 24 L36 146 L16 146 Z" fill="#ffd98a" opacity="0.07"/>
      <path d="M40 24 L48 24 L56 152 L32 152 Z" fill="#ffb347" opacity="0.06"/>
      <path d="M58 24 L66 24 L72 138 L52 138 Z" fill="#ffe08a" opacity="0.07"/>
      <path d="M76 24 L84 24 L92 152 L70 152 Z" fill="#ffd36b" opacity="0.07"/>
      <path d="M94 24 L102 24 L108 144 L88 144 Z" fill="#ffb347" opacity="0.06"/>
      <path d="M112 24 L120 24 L130 152 L106 152 Z" fill="#ffe08a" opacity="0.07"/>
      <path d="M130 24 L138 24 L146 142 L126 142 Z" fill="#ffd98a" opacity="0.06"/>
      <path d="M26 24 L26 140 M44 24 L44 148 M62 24 L62 132 M80 24 L80 148 M98 24 L98 138 M116 24 L116 148 M134 24 L134 136" stroke="#d99a3d" stroke-width="1.3" fill="none" opacity="0.6"/>
      <rect x="12" y="17" width="136" height="6" rx="3" fill="#b9782d" stroke="#5a321c" stroke-width="2"/>
      <path d="M18 20 L142 20" stroke="#ffe08a" stroke-width="1.4" opacity="0.6"/>
      <circle cx="12" cy="20" r="5.5" fill="#d99a3d" stroke="#5a321c" stroke-width="2"/>
      <circle cx="148" cy="20" r="5.5" fill="#d99a3d" stroke="#5a321c" stroke-width="2"/>
      <circle cx="26" cy="20" r="2.5" fill="#ffe9a8"/>
      <circle cx="44" cy="20" r="2.5" fill="#ffe9a8"/>
      <circle cx="62" cy="20" r="2.5" fill="#ffe9a8"/>
      <circle cx="80" cy="20" r="2.5" fill="#ffe9a8"/>
      <circle cx="98" cy="20" r="2.5" fill="#ffe9a8"/>
      <circle cx="116" cy="20" r="2.5" fill="#ffe9a8"/>
      <circle cx="134" cy="20" r="2.5" fill="#ffe9a8"/>
      ${bulb(26, 42, 5, '#fff0c4')}
      ${bulb(26, 66, 4, '#ffcf6b')}
      ${bulb(26, 90, 5, '#ffb347')}
      ${bulb(26, 114, 4, '#ffe08a')}
      ${bulb(26, 136, 5, '#ffcf6b')}
      ${bulb(44, 50, 4.5, '#ffcf6b')}
      ${bulb(44, 76, 5, '#ffe08a')}
      ${bulb(44, 102, 4.5, '#ffb347')}
      ${bulb(44, 126, 5, '#fff0c4')}
      ${bulb(44, 146, 4, '#ffcf6b')}
      ${bulb(62, 40, 5, '#ffb347')}
      ${bulb(62, 62, 4.5, '#fff0c4')}
      ${bulb(62, 86, 5, '#ffcf6b')}
      ${bulb(62, 108, 4.5, '#ffe08a')}
      ${bulb(62, 128, 4.5, '#ffb347')}
      ${bulb(80, 48, 4.5, '#ffe08a')}
      ${bulb(80, 72, 5, '#ffcf6b')}
      ${bulb(80, 96, 4.5, '#fff0c4')}
      ${bulb(80, 120, 5, '#ffb347')}
      ${bulb(80, 144, 4.5, '#ffcf6b')}
      ${bulb(98, 42, 5, '#fff0c4')}
      ${bulb(98, 64, 4.5, '#ffcf6b')}
      ${bulb(98, 88, 5, '#ffb347')}
      ${bulb(98, 112, 4.5, '#ffe08a')}
      ${bulb(98, 134, 5, '#ffcf6b')}
      ${bulb(116, 54, 4.5, '#ffb347')}
      ${bulb(116, 80, 5, '#ffe08a')}
      ${bulb(116, 104, 4.5, '#ffcf6b')}
      ${bulb(116, 128, 5, '#fff0c4')}
      ${bulb(116, 146, 4, '#ffb347')}
      ${bulb(134, 46, 5, '#ffcf6b')}
      ${bulb(134, 68, 4.5, '#ffe08a')}
      ${bulb(134, 92, 5, '#fff0c4')}
      ${bulb(134, 116, 4.5, '#ffb347')}
      ${bulb(134, 134, 4.5, '#ffcf6b')}
      <circle cx="26" cy="142" r="2.5" fill="#d99a3d"/>
      <circle cx="44" cy="152" r="2.5" fill="#d99a3d"/>
      <circle cx="62" cy="134" r="2.5" fill="#d99a3d"/>
      <circle cx="80" cy="152" r="2.5" fill="#d99a3d"/>
      <circle cx="98" cy="140" r="2.5" fill="#d99a3d"/>
      <circle cx="116" cy="152" r="2.5" fill="#d99a3d"/>
      <circle cx="134" cy="138" r="2.5" fill="#d99a3d"/>
      <path d="M54 30 L55.5 34.5 L60 36 L55.5 37.5 L54 42 L52.5 37.5 L48 36 L52.5 34.5 Z" fill="#ffe9a8" opacity="0.85"/>
      <path d="M108 30 L109.5 34.5 L114 36 L109.5 37.5 L108 42 L106.5 37.5 L102 36 L106.5 34.5 Z" fill="#ffe9a8" opacity="0.85"/>
      <circle cx="72" cy="52" r="2" fill="#fff3c4" opacity="0.8"/>
      <circle cx="126" cy="84" r="2.2" fill="#fff3c4" opacity="0.8"/>
      <circle cx="36" cy="118" r="2" fill="#fff3c4" opacity="0.75"/>
    </svg>`,
  },
  {
    id: 'lighting-neon-star',
    name: 'Biển neon ngôi sao vàng',
    category: 'lighting',
    tags: ['den', 'neon', 'sao', 'vang', 'treotuong'],
    layer: 'back',
    anchor: 'wall',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      ${halo(80, 68, 68, '#ffb347')}
      ${halo(80, 126, 36, '#ffcf6b')}
      <rect x="16" y="18" width="128" height="124" rx="20" fill="#2a1c2e" opacity="0.78" stroke="#5a3a4a" stroke-width="2.5"/>
      <rect x="22" y="24" width="116" height="112" rx="15" fill="none" stroke="#ff8c42" stroke-width="1.5" opacity="0.35"/>
      <circle cx="27" cy="29" r="2.6" fill="#b9782d"/>
      <circle cx="133" cy="29" r="2.6" fill="#b9782d"/>
      <circle cx="27" cy="131" r="2.6" fill="#b9782d"/>
      <circle cx="133" cy="131" r="2.6" fill="#b9782d"/>
      ${star5(80, 67, 41, 17.5, 'none', '#ff7a2f', 14)}
      ${star5(80, 67, 41, 17.5, 'none', '#ffb347', 9)}
      ${star5(80, 67, 41, 17.5, 'none', '#ffe08a', 5.5)}
      ${star5(80, 67, 41, 17.5, 'none', '#fffdf0', 2.4)}
      <polygon points="80,58 82.5,64.5 89,67 82.5,69.5 80,76 77.5,69.5 71,67 77.5,64.5" fill="#fffdf0" opacity="0.92"/>
      <circle cx="80" cy="67" r="11" fill="#ffe08a" opacity="0.35"/>
      <path d="M80 23 L80 14 M39 55 L30 50 M121 55 L130 50 M55 103 L48 109 M105 103 L112 109" stroke="#ffb347" stroke-width="2.5" stroke-linecap="round" opacity="0.75"/>
      <circle cx="80" cy="26" r="2.5" fill="#fff3c4"/>
      <circle cx="40" cy="60" r="2.5" fill="#fff3c4"/>
      <circle cx="120" cy="60" r="2.5" fill="#fff3c4"/>
      <text x="80" y="121" text-anchor="middle" font-family="Verdana, sans-serif" font-size="21" font-weight="700" letter-spacing="4" fill="none" stroke="#ff7a2f" stroke-width="8" stroke-linejoin="round" opacity="0.28">NOEL</text>
      <text x="80" y="121" text-anchor="middle" font-family="Verdana, sans-serif" font-size="21" font-weight="700" letter-spacing="4" fill="none" stroke="#ffb347" stroke-width="4.2" stroke-linejoin="round">NOEL</text>
      <text x="80" y="121" text-anchor="middle" font-family="Verdana, sans-serif" font-size="21" font-weight="700" letter-spacing="4" fill="#fff6d8" stroke="#ffe08a" stroke-width="1.2" stroke-linejoin="round">NOEL</text>
      <path d="M24 46 L25.5 50.5 L30 52 L25.5 53.5 L24 58 L22.5 53.5 L18 52 L22.5 50.5 Z" fill="#ffe9a8" opacity="0.9"/>
      <path d="M136 40 L137.5 44.5 L142 46 L137.5 47.5 L136 52 L134.5 47.5 L130 46 L134.5 44.5 Z" fill="#ffe9a8" opacity="0.9"/>
      <circle cx="136" cy="88" r="2.3" fill="#fff3c4" opacity="0.8"/>
      <circle cx="23" cy="92" r="2.3" fill="#fff3c4" opacity="0.8"/>
      <path d="M137 68 L138.5 72.5 L143 74 L138.5 75.5 L137 80 L135.5 75.5 L131 74 L135.5 72.5 Z" fill="#ffcf6b" opacity="0.85"/>
    </svg>`,
  },
  {
    id: 'lighting-neon-snowflake',
    name: 'Biển neon hoa tuyết xanh',
    category: 'lighting',
    tags: ['den', 'neon', 'tuyet', 'xanh', 'bang'],
    layer: 'back',
    anchor: 'wall',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      ${halo(80, 80, 70, '#67e8f9')}
      ${halo(80, 80, 46, '#a5f3fc')}
      ${halo(124, 32, 18, '#ffcf6b')}
      <rect x="16" y="16" width="128" height="128" rx="22" fill="#142235" opacity="0.8" stroke="#3d6078" stroke-width="2.5"/>
      <rect x="22" y="22" width="116" height="116" rx="17" fill="none" stroke="#67e8f9" stroke-width="1.5" opacity="0.3"/>
      <circle cx="27" cy="27" r="2.6" fill="#67e8f9" opacity="0.8"/>
      <circle cx="133" cy="27" r="2.6" fill="#67e8f9" opacity="0.8"/>
      <circle cx="27" cy="133" r="2.6" fill="#67e8f9" opacity="0.8"/>
      <circle cx="133" cy="133" r="2.6" fill="#67e8f9" opacity="0.8"/>
      <g fill="none" stroke="#38bdf8" stroke-width="11" stroke-linecap="round" stroke-linejoin="round" opacity="0.24">
        <path d="M80 80 L80 40 M80 56 L71 47 M80 56 L89 47 M80 68 L74 62 M80 68 L86 62"/>
        <path d="M80 80 L80 40 M80 56 L71 47 M80 56 L89 47 M80 68 L74 62 M80 68 L86 62" transform="rotate(60 80 80)"/>
        <path d="M80 80 L80 40 M80 56 L71 47 M80 56 L89 47 M80 68 L74 62 M80 68 L86 62" transform="rotate(120 80 80)"/>
        <path d="M80 80 L80 40 M80 56 L71 47 M80 56 L89 47 M80 68 L74 62 M80 68 L86 62" transform="rotate(180 80 80)"/>
        <path d="M80 80 L80 40 M80 56 L71 47 M80 56 L89 47 M80 68 L74 62 M80 68 L86 62" transform="rotate(240 80 80)"/>
        <path d="M80 80 L80 40 M80 56 L71 47 M80 56 L89 47 M80 68 L72 60 M80 68 L88 60" transform="rotate(300 80 80)"/>
      </g>
      <g fill="none" stroke="#67e8f9" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" opacity="0.72">
        <path d="M80 80 L80 40 M80 56 L71 47 M80 56 L89 47 M80 68 L74 62 M80 68 L86 62"/>
        <path d="M80 80 L80 40 M80 56 L71 47 M80 56 L89 47 M80 68 L74 62 M80 68 L86 62" transform="rotate(60 80 80)"/>
        <path d="M80 80 L80 40 M80 56 L71 47 M80 56 L89 47 M80 68 L74 62 M80 68 L86 62" transform="rotate(120 80 80)"/>
        <path d="M80 80 L80 40 M80 56 L71 47 M80 56 L89 47 M80 68 L74 62 M80 68 L86 62" transform="rotate(180 80 80)"/>
        <path d="M80 80 L80 40 M80 56 L71 47 M80 56 L89 47 M80 68 L74 62 M80 68 L86 62" transform="rotate(240 80 80)"/>
        <path d="M80 80 L80 40 M80 56 L71 47 M80 56 L89 47 M80 68 L74 62 M80 68 L86 62" transform="rotate(300 80 80)"/>
      </g>
      <g fill="none" stroke="#e8fcff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
        <path d="M80 80 L80 40 M80 56 L71 47 M80 56 L89 47 M80 68 L74 62 M80 68 L86 62"/>
        <path d="M80 80 L80 40 M80 56 L71 47 M80 56 L89 47 M80 68 L74 62 M80 68 L86 62" transform="rotate(60 80 80)"/>
        <path d="M80 80 L80 40 M80 56 L71 47 M80 56 L89 47 M80 68 L74 62 M80 68 L86 62" transform="rotate(120 80 80)"/>
        <path d="M80 80 L80 40 M80 56 L71 47 M80 56 L89 47 M80 68 L74 62 M80 68 L86 62" transform="rotate(180 80 80)"/>
        <path d="M80 80 L80 40 M80 56 L71 47 M80 56 L89 47 M80 68 L74 62 M80 68 L86 62" transform="rotate(240 80 80)"/>
        <path d="M80 80 L80 40 M80 56 L71 47 M80 56 L89 47 M80 68 L74 62 M80 68 L86 62" transform="rotate(300 80 80)"/>
      </g>
      <g fill="#e8fcff">
        <path d="M80 32 L84 40 L80 48 L76 40 Z"/>
        <path d="M80 32 L84 40 L80 48 L76 40 Z" transform="rotate(60 80 80)"/>
        <path d="M80 32 L84 40 L80 48 L76 40 Z" transform="rotate(120 80 80)"/>
        <path d="M80 32 L84 40 L80 48 L76 40 Z" transform="rotate(180 80 80)"/>
        <path d="M80 32 L84 40 L80 48 L76 40 Z" transform="rotate(240 80 80)"/>
        <path d="M80 32 L84 40 L80 48 L76 40 Z" transform="rotate(300 80 80)"/>
      </g>
      <circle cx="80" cy="80" r="13" fill="none" stroke="#38bdf8" stroke-width="10" opacity="0.24"/>
      <circle cx="80" cy="80" r="12" fill="none" stroke="#67e8f9" stroke-width="6" opacity="0.72"/>
      <circle cx="80" cy="80" r="11" fill="#142235" stroke="#e8fcff" stroke-width="2.6"/>
      <circle cx="80" cy="80" r="4.5" fill="#e8fcff"/>
      ${star5(124, 32, 8, 3.4, '#ffe08a', '#ffb347', 1.5)}
      <path d="M134 48 L140 44 M134 56 L140 58" stroke="#a5f3fc" stroke-width="2" stroke-linecap="round" opacity="0.8"/>
      <path d="M28 120 L29.5 124.5 L34 126 L29.5 127.5 L28 132 L26.5 127.5 L22 126 L26.5 124.5 Z" fill="#e8fcff" opacity="0.9"/>
      <circle cx="132" cy="118" r="2.3" fill="#a5f3fc" opacity="0.85"/>
      <circle cx="34" cy="42" r="2.3" fill="#a5f3fc" opacity="0.85"/>
      <circle cx="42" cy="132" r="1.8" fill="#e8fcff" opacity="0.75"/>
      <circle cx="126" cy="86" r="1.8" fill="#e8fcff" opacity="0.75"/>
    </svg>`,
  },
  {
    id: 'lighting-candles-trio',
    name: 'Cụm nến quế ba cây',
    category: 'lighting',
    tags: ['den', 'nen', 'cum', 'que', 'am'],
    layer: 'front',
    anchor: 'free',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      ${halo(80, 78, 64, '#ffb347')}
      ${pool(80, 146, 56, 10, '#ffcf7a')}
      ${halo(53, 94, 25, '#ffb85c')}
      ${halo(80, 74, 30, '#ffcf6b')}
      ${halo(107, 100, 25, '#ffb85c')}
      <path d="M30 136 Q24 122 32 114 M36 136 Q36 124 42 118" stroke="#3f7f6a" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      <path d="M31 120 L25 116 M33 124 L27 122 M34 116 L31 110 M40 125 L46 121 M38 130 L44 128" stroke="#3f7f6a" stroke-width="2" stroke-linecap="round"/>
      <path d="M130 136 Q136 122 128 114 M124 136 Q124 124 118 118" stroke="#3f7f6a" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      <path d="M129 120 L135 116 M127 124 L133 122 M126 116 L129 110 M120 125 L114 121 M122 130 L116 128" stroke="#3f7f6a" stroke-width="2" stroke-linecap="round"/>
      <circle cx="28" cy="118" r="3" fill="#c0392b"/><circle cx="34" cy="114" r="2.5" fill="#c0392b"/>
      <circle cx="132" cy="118" r="3" fill="#c0392b"/><circle cx="126" cy="114" r="2.5" fill="#c0392b"/>
      <ellipse cx="80" cy="140" rx="58" ry="12" fill="#6b3f22" stroke="#d99a3d" stroke-width="3"/>
      <ellipse cx="80" cy="138" rx="49" ry="8" fill="#8c5525"/>
      <path d="M36 143 Q80 152 124 143" stroke="#d99a3d" stroke-width="2" fill="none" opacity="0.7"/>
      <rect x="20" y="131" width="34" height="7" rx="3" fill="#a86a2d" stroke="#5a321c" stroke-width="1.5" transform="rotate(-14 37 134)"/>
      <rect x="104" y="132" width="34" height="7" rx="3" fill="#a86a2d" stroke="#5a321c" stroke-width="1.5" transform="rotate(14 121 135)"/>
      <rect x="42" y="101" width="22" height="33" rx="5" fill="#f3d9a4" stroke="#b9782d" stroke-width="2.5"/>
      <ellipse cx="53" cy="102" rx="10" ry="3.2" fill="#ffe9be" stroke="#b9782d" stroke-width="1.5"/>
      <path d="M42 108 Q46 116 43 124 M64 107 Q60 113 63 119" stroke="#fff8e6" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      <rect x="67" y="84" width="26" height="50" rx="5.5" fill="#ffe6b0" stroke="#b9782d" stroke-width="2.5"/>
      <ellipse cx="80" cy="85" rx="12" ry="3.6" fill="#fff3d6" stroke="#b9782d" stroke-width="1.5"/>
      <path d="M67 91 Q72 100 68 111 Q65 118 68 124 M93 90 Q88 98 92 108" stroke="#fffaf0" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M74 116 Q80 112 86 116" stroke="#d99a3d" stroke-width="2" fill="none" opacity="0.6"/>
      <rect x="98" y="107" width="20" height="27" rx="5" fill="#e8c287" stroke="#b9782d" stroke-width="2.5"/>
      <ellipse cx="108" cy="108" rx="9" ry="3" fill="#fff0c8" stroke="#b9782d" stroke-width="1.5"/>
      <path d="M98 113 Q102 120 99 127 M118 113 Q114 118 117 124" stroke="#fff8e6" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      <path d="M53 101 L53 96 M80 84 L80 79 M108 107 L108 102" stroke="#4a3a35" stroke-width="2" stroke-linecap="round"/>
      <path d="M53 86 Q47 93 53 99 Q59 93 53 86 Z" fill="#ff9f43"/>
      <path d="M53 90 Q50 93 53 97 Q56 93 53 90 Z" fill="#fff8e0"/>
      <path d="M80 64 Q72 74 80 82 Q88 74 80 64 Z" fill="#ff9f43"/>
      <path d="M80 70 Q76 75 80 80 Q84 75 80 70 Z" fill="#fff8e0"/>
      <path d="M108 92 Q102 99 108 105 Q114 99 108 92 Z" fill="#ff9f43"/>
      <path d="M108 96 Q105 99 108 103 Q111 99 108 96 Z" fill="#fff8e0"/>
      <circle cx="53" cy="94" r="8" fill="#ffe08a" opacity="0.28"/>
      <circle cx="80" cy="74" r="10" fill="#ffe08a" opacity="0.3"/>
      <circle cx="108" cy="100" r="8" fill="#ffe08a" opacity="0.28"/>
      ${star5(76, 139, 7, 2.8, '#8c5525', '#4a2a12', 1.2)}
      ${star5(92, 141, 6, 2.4, '#8c5525', '#4a2a12', 1.2)}
      <circle cx="76" cy="139" r="1.8" fill="#ffcf6b"/>
      <circle cx="92" cy="141" r="1.5" fill="#ffcf6b"/>
      <circle cx="36" cy="143" r="6" fill="#ffb347" stroke="#d99a3d" stroke-width="1.8"/>
      <path d="M36 143 L36 138 M36 143 L40 145 M36 143 L32 145 M36 143 L40 140 M36 143 L32 140" stroke="#fff3c4" stroke-width="1" opacity="0.8"/>
      <circle cx="124" cy="143" r="6" fill="#ffb347" stroke="#d99a3d" stroke-width="1.8"/>
      <path d="M124 143 L124 138 M124 143 L128 145 M124 143 L120 145 M124 143 L128 140 M124 143 L120 140" stroke="#fff3c4" stroke-width="1" opacity="0.8"/>
      <path d="M54 40 L56 46 L62 48 L56 50 L54 56 L52 50 L46 48 L52 46 Z" fill="#ffe9a8" opacity="0.8"/>
      <circle cx="98" cy="56" r="2.3" fill="#fff3c4" opacity="0.75"/>
    </svg>`,
  },
  {
    id: 'lighting-candle-holders',
    name: 'Chân nến đồng xoắn ốc',
    category: 'lighting',
    tags: ['den', 'chan', 'nen', 'dong', 'xoan'],
    layer: 'front',
    anchor: 'free',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      ${halo(80, 52, 58, '#ffcf6b')}
      ${halo(44, 40, 28, '#ffb85c')}
      ${halo(80, 24, 28, '#ffcf6b')}
      ${halo(116, 40, 28, '#ffb85c')}
      ${pool(80, 152, 48, 8, '#ffcf7a')}
      <ellipse cx="80" cy="147" rx="37" ry="8.5" fill="#b9782d" stroke="#5a321c" stroke-width="2.5"/>
      <ellipse cx="80" cy="143" rx="26" ry="6" fill="#d99a3d"/>
      <path d="M34 145 Q80 154 126 145" stroke="#ffe08a" stroke-width="1.8" fill="none" opacity="0.7"/>
      <path d="M66 140 Q68 127 80 125 Q92 127 94 140 Z" fill="#d99a3d" stroke="#6b3f22" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M72 136 Q80 131 88 136" stroke="#ffe08a" stroke-width="1.6" fill="none" opacity="0.8"/>
      <path d="M76 127 Q68 115 80 105 Q92 95 80 85 Q68 75 80 65 Q86 60 80 55" stroke="#b9782d" stroke-width="7" fill="none" stroke-linecap="round"/>
      <path d="M76 127 Q68 115 80 105 Q92 95 80 85 Q68 75 80 65 Q86 60 80 55" stroke="#e0a64a" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      <path d="M74 124 Q67 114 79 105 M83 96 Q91 96 86 88 M76 82 Q68 76 78 68 M83 62 Q87 59 82 55" stroke="#ffe08a" stroke-width="1.6" fill="none" opacity="0.8" stroke-linecap="round"/>
      <path d="M80 95 Q62 108 46 92 Q40 84 44 76" stroke="#8c5525" stroke-width="6" fill="none" stroke-linecap="round"/>
      <path d="M80 95 Q62 108 46 92 Q40 84 44 76" stroke="#d99a3d" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      <path d="M80 95 Q98 108 114 92 Q120 84 116 76" stroke="#8c5525" stroke-width="6" fill="none" stroke-linecap="round"/>
      <path d="M80 95 Q98 108 114 92 Q120 84 116 76" stroke="#d99a3d" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      <path d="M49 92 Q42 102 51 105 Q59 106 58 97 M111 92 Q118 102 109 105 Q101 106 102 97" stroke="#b9782d" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      <circle cx="57" cy="108" r="3.5" fill="#ffe9a8" stroke="#b9782d" stroke-width="1.2"/>
      <circle cx="103" cy="108" r="3.5" fill="#ffe9a8" stroke="#b9782d" stroke-width="1.2"/>
      <ellipse cx="44" cy="74" rx="12" ry="4" fill="#d99a3d" stroke="#5a321c" stroke-width="2"/>
      <ellipse cx="80" cy="58" rx="13" ry="4.5" fill="#e0a64a" stroke="#5a321c" stroke-width="2"/>
      <ellipse cx="116" cy="74" rx="12" ry="4" fill="#d99a3d" stroke="#5a321c" stroke-width="2"/>
      <rect x="39" y="50" width="10" height="24" rx="3.5" fill="#fff0c8" stroke="#d99a3d" stroke-width="1.8"/>
      <rect x="75" y="32" width="10" height="26" rx="3.5" fill="#fff6dc" stroke="#d99a3d" stroke-width="1.8"/>
      <rect x="111" y="50" width="10" height="24" rx="3.5" fill="#fff0c8" stroke="#d99a3d" stroke-width="1.8"/>
      <path d="M39 56 Q42 62 40 68 M121 56 Q118 62 120 68 M75 38 Q78 44 76 49 M85 37 Q82 43 84 47" stroke="#fffaf0" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      <path d="M44 50 L44 45 M80 32 L80 27 M116 50 L116 45" stroke="#4a3a35" stroke-width="2" stroke-linecap="round"/>
      <path d="M44 36 Q37 43 44 50 Q51 43 44 36 Z" fill="#ff9f43"/>
      <path d="M44 40 Q40 44 44 48 Q48 44 44 40 Z" fill="#fff8e0"/>
      <path d="M80 18 Q72 26 80 33 Q88 26 80 18 Z" fill="#ff9f43"/>
      <path d="M80 23 Q76 27 80 31 Q84 27 80 23 Z" fill="#fff8e0"/>
      <path d="M116 36 Q109 43 116 50 Q123 43 116 36 Z" fill="#ff9f43"/>
      <path d="M116 40 Q112 44 116 48 Q120 44 116 40 Z" fill="#fff8e0"/>
      <circle cx="44" cy="43" r="11" fill="#ffe08a" opacity="0.28"/>
      <circle cx="80" cy="26" r="12" fill="#ffe08a" opacity="0.3"/>
      <circle cx="116" cy="43" r="11" fill="#ffe08a" opacity="0.28"/>
      <path d="M34 36 L36 42 L42 44 L36 46 L34 52 L32 46 L26 44 L32 42 Z" fill="#ffe9a8" opacity="0.8"/>
      <path d="M126 34 L128 40 L134 42 L128 44 L126 50 L124 44 L118 42 L124 40 Z" fill="#ffe9a8" opacity="0.8"/>
      <circle cx="62" cy="28" r="2.3" fill="#fff3c4" opacity="0.75"/>
      <circle cx="100" cy="20" r="2.3" fill="#fff3c4" opacity="0.75"/>
    </svg>`,
  },
  {
    id: 'lighting-oil-lamp',
    name: 'Đèn dầu cổ pha lê',
    category: 'lighting',
    tags: ['den', 'dau', 'co', 'phale', 'am'],
    layer: 'front',
    anchor: 'free',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      ${halo(80, 56, 60, '#ffcf6b')}
      ${halo(80, 100, 42, '#ffb85c')}
      ${pool(80, 152, 44, 8, '#ffcf7a')}
      <ellipse cx="80" cy="148" rx="33" ry="8" fill="#b9782d" stroke="#5a321c" stroke-width="2.5"/>
      <path d="M33 147 Q80 157 127 147" stroke="#ffe08a" stroke-width="1.8" fill="none" opacity="0.7"/>
      <path d="M66 146 Q69 132 80 129 Q91 132 94 146 Q80 151 66 146 Z" fill="#d99a3d" stroke="#6b3f22" stroke-width="2.5" stroke-linejoin="round"/>
      <ellipse cx="80" cy="131" rx="13" ry="4" fill="#ffe08a" stroke="#8c5525" stroke-width="1.5"/>
      <path d="M72 141 Q80 146 88 141" stroke="#8c5525" stroke-width="2" fill="none" opacity="0.7"/>
      <ellipse cx="80" cy="114" rx="35" ry="21" fill="#ffe0a0" opacity="0.52" stroke="#d99a3d" stroke-width="3"/>
      <ellipse cx="80" cy="114" rx="27" ry="15" fill="#ffcf6b" opacity="0.46"/>
      <path d="M49 120 Q80 138 111 120 Q99 135 80 136 Q61 135 49 120 Z" fill="#ff9f43" opacity="0.55"/>
      <ellipse cx="80" cy="112" rx="14" ry="7" fill="#fff3c4" opacity="0.55"/>
      <path d="M55 108 Q66 100 78 103 M104 117 Q94 124 82 122" stroke="#fff8e0" stroke-width="2.2" fill="none" opacity="0.65" stroke-linecap="round"/>
      <path d="M62 101 L98 101 L92 92 L68 92 Z" fill="#b9782d" stroke="#5a321c" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M68 96 L92 96" stroke="#ffe08a" stroke-width="1.5" opacity="0.8"/>
      <path d="M97 98 L111 98" stroke="#8c5525" stroke-width="3.5" stroke-linecap="round"/>
      <circle cx="115" cy="98" r="4.5" fill="#d99a3d" stroke="#5a321c" stroke-width="1.5"/>
      <rect x="73" y="86" width="14" height="8" rx="2.5" fill="#8c5525" stroke="#5a321c" stroke-width="1.5"/>
      <path d="M68 88 Q57 68 62 48 L68 35 L92 35 L98 48 Q103 68 92 88 Z" fill="#ffe9b0" opacity="0.26" stroke="#ffe0a0" stroke-width="2.5" stroke-linejoin="round"/>
      <ellipse cx="80" cy="35" rx="12" ry="3.5" fill="#3b2417" opacity="0.45" stroke="#ffe0a0" stroke-width="2"/>
      <path d="M69 50 Q64 66 69 81" stroke="#ffffff" stroke-width="3" fill="none" opacity="0.62" stroke-linecap="round"/>
      <path d="M92 52 Q96 66 93 78" stroke="#fff3c4" stroke-width="2" fill="none" opacity="0.4" stroke-linecap="round"/>
      <path d="M80 44 Q67 65 80 83 Q93 65 80 44 Z" fill="#ff9f43"/>
      <path d="M80 52 Q72 65 80 81 Q88 65 80 52 Z" fill="#ffcf6b"/>
      <path d="M80 60 Q75 67 80 77 Q85 67 80 60 Z" fill="#fffbe8"/>
      <circle cx="80" cy="68" r="15" fill="#ffe08a" opacity="0.26"/>
      <circle cx="80" cy="70" r="8" fill="#fff6d8" opacity="0.35"/>
      <path d="M111 52 L118 48 M114 64 L122 64 M111 76 L118 80" stroke="#ffe0a0" stroke-width="2.2" stroke-linecap="round" opacity="0.8"/>
      <path d="M46 50 Q54 48 60 52 M50 62 Q56 66 60 72" stroke="#ffe0a0" stroke-width="1.8" fill="none" opacity="0.45" stroke-linecap="round"/>
      <path d="M126 36 L128 42 L134 44 L128 46 L126 52 L124 46 L118 44 L124 42 Z" fill="#ffe9a8" opacity="0.85"/>
      <circle cx="34" cy="54" r="2.5" fill="#fff3c4" opacity="0.75"/>
      <circle cx="134" cy="92" r="2.3" fill="#fff3c4" opacity="0.7"/>
      <circle cx="36" cy="88" r="2" fill="#ffe9a8" opacity="0.65"/>
    </svg>`,
  },
  {
    id: 'lighting-fireplace-glow',
    name: 'Đèn lò sưởi ấm áp',
    category: 'lighting',
    tags: ['den', 'losuoi', 'lua', 'am', 'trangtri'],
    layer: 'front',
    anchor: 'floor',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      ${halo(80, 90, 66, '#ffb347')}
      ${halo(80, 102, 44, '#ff8c42')}
      ${pool(80, 153, 64, 9, '#ffb347')}
      <rect x="36" y="32" width="88" height="110" rx="6" fill="#5a3a2e" stroke="#2e1a14" stroke-width="2.5"/>
      <path d="M40 62 H52 M40 78 H52 M40 94 H52 M40 110 H52 M108 62 H120 M108 78 H120 M108 94 H120 M108 110 H120 M46 70 H60 M100 70 H114 M46 86 H60 M100 86 H114 M46 102 H60 M100 102 H114 M46 118 H60 M100 118 H114" stroke="#8c5a45" stroke-width="1.8" opacity="0.75"/>
      <rect x="66" y="32" width="28" height="16" fill="#6b4434" opacity="0.9"/>
      <path d="M72 48 H88 M64 48 H98" stroke="#8c5a45" stroke-width="1.5" opacity="0.65"/>
      <path d="M50 134 L50 90 Q50 62 80 62 Q110 62 110 90 L110 134 Z" fill="#24130e" stroke="#d99a3d" stroke-width="3"/>
      <path d="M55 130 L55 91 Q55 67 80 67 Q105 67 105 91 L105 130 Z" fill="#7a2e16" opacity="0.75"/>
      <ellipse cx="80" cy="102" rx="26" ry="26" fill="#ff8c42" opacity="0.28"/>
      <ellipse cx="80" cy="108" rx="17" ry="18" fill="#ffcf6b" opacity="0.3"/>
      <path d="M56 127 Q64 116 62 106 M104 127 Q96 116 98 106" stroke="#3b1d12" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M80 119 Q62 108 67 90 Q71 78 80 71 Q86 81 92 79 Q97 90 98 100 Q100 110 91 119 Z" fill="#ff8c42"/>
      <path d="M80 119 Q68 109 72 96 Q76 87 82 83 Q84 93 90 95 Q92 105 88 113 Z" fill="#ffcf6b"/>
      <path d="M80 117 Q74 109 77 99 Q80 93 82 89 Q86 97 86 105 Q86 113 80 117 Z" fill="#fff6d8"/>
      <circle cx="80" cy="108" r="6" fill="#ffffff" opacity="0.55"/>
      <rect x="57" y="116" width="46" height="8" rx="4" fill="#5a321c" stroke="#d99a3d" stroke-width="1.5" transform="rotate(-7 80 120)"/>
      <rect x="57" y="116" width="46" height="8" rx="4" fill="#6b3f22" stroke="#d99a3d" stroke-width="1.5" transform="rotate(7 80 120)"/>
      <circle cx="60" cy="130" r="3" fill="#ffcf6b"/><circle cx="70" cy="132" r="2.5" fill="#ffb347"/>
      <circle cx="80" cy="131" r="3.2" fill="#ffe08a"/><circle cx="90" cy="132" r="2.5" fill="#ffb347"/>
      <circle cx="100" cy="130" r="3" fill="#ffcf6b"/>
      <path d="M78 131 Q80 125 82 131 Q80 136 78 131 Z" fill="#ff8c42" opacity="0.85"/>
      <rect x="29" y="136" width="102" height="10" rx="4" fill="#8c5525" stroke="#d99a3d" stroke-width="2"/>
      <path d="M34 141 H126" stroke="#ffe08a" stroke-width="1.3" opacity="0.5"/>
      <rect x="24" y="22" width="112" height="11" rx="4" fill="#8c5525" stroke="#d99a3d" stroke-width="2.5"/>
      <path d="M28 26 H132" stroke="#ffe08a" stroke-width="1.5" opacity="0.55"/>
      <path d="M30 32 Q20 28 16 34 M130 32 Q140 28 144 34" stroke="#3f7f6a" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M24 32 L18 26 M28 32 L24 25 M34 31 L31 24 M136 32 L142 26 M132 32 L136 25 M126 31 L129 24" stroke="#3f7f6a" stroke-width="2" stroke-linecap="round"/>
      <circle cx="22" cy="34" r="3" fill="#c0392b"/><circle cx="32" cy="35" r="2.5" fill="#c0392b"/>
      <circle cx="138" cy="34" r="3" fill="#c0392b"/><circle cx="128" cy="35" r="2.5" fill="#c0392b"/>
      ${star5(80, 16, 9, 3.8, '#ffd36b', '#b9782d', 1.5)}
      <circle cx="80" cy="16" r="2.5" fill="#fffbe8"/>
      <path d="M48 26 L49.5 30.5 L54 32 L49.5 33.5 L48 38 L46.5 33.5 L42 32 L46.5 30.5 Z" fill="#ffcf6b" opacity="0.85"/>
      <path d="M112 26 L113.5 30.5 L118 32 L113.5 33.5 L112 38 L110.5 33.5 L106 32 L110.5 30.5 Z" fill="#ffcf6b" opacity="0.85"/>
      <path d="M128 84 L130 90 L136 92 L130 94 L128 100 L126 94 L120 92 L126 90 Z" fill="#ffe9a8" opacity="0.75"/>
      <circle cx="28" cy="72" r="2.5" fill="#fff3c4" opacity="0.7"/>
    </svg>`,
  },
  {
    id: 'lighting-candle-arch',
    name: 'Cổng nến gỗ Giáng sinh',
    category: 'lighting',
    tags: ['den', 'cong', 'nen', 'go', 'giangsinh'],
    layer: 'front',
    anchor: 'free',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      ${halo(80, 56, 64, '#ffcf6b')}
      ${halo(80, 104, 42, '#ffb347')}
      ${halo(44, 32, 22, '#ffb85c')}
      ${halo(66, 22, 23, '#ffcf6b')}
      ${halo(94, 22, 23, '#ffcf6b')}
      ${halo(116, 32, 22, '#ffb85c')}
      ${pool(80, 151, 62, 8, '#ffcf7a')}
      <path d="M14 139 L14 96 Q14 50 80 42 Q146 50 146 96 L146 139 Z" fill="#6b3f22" stroke="#d99a3d" stroke-width="3" stroke-linejoin="round"/>
      <path d="M21 133 L21 97 Q21 56 80 49 Q139 56 139 97 L139 133" fill="none" stroke="#c98a3a" stroke-width="1.8" opacity="0.7"/>
      <path d="M34 133 L34 101 Q34 63 80 58 Q126 63 126 101 L126 133 Z" fill="#2e1a10" stroke="#d99a3d" stroke-width="2.5"/>
      <ellipse cx="80" cy="106" rx="40" ry="29" fill="#ffb347" opacity="0.32"/>
      <ellipse cx="80" cy="104" rx="28" ry="21" fill="#ffe08a" opacity="0.28"/>
      <path d="M34 128 Q56 120 80 124 Q104 120 126 128 L126 133 L34 133 Z" fill="#fff0c8" opacity="0.55"/>
      <path d="M44 131 L58 100 L70 131 Z" fill="#2f5d4c" stroke="#1e3d32" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M51 113 L62 113 M46 124 L67 124" stroke="#fff0c8" stroke-width="2" opacity="0.65" stroke-linecap="round"/>
      <path d="M90 131 L102 100 L116 131 Z" fill="#2f5d4c" stroke="#1e3d32" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M97 113 L108 113 M94 124 L112 124" stroke="#fff0c8" stroke-width="2" opacity="0.65" stroke-linecap="round"/>
      <path d="M60 131 L70 114 L80 131 Z" fill="#3f7f6a" stroke="#1e3d32" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M80 131 L90 114 L100 131 Z" fill="#3f7f6a" stroke="#1e3d32" stroke-width="1.5" stroke-linejoin="round"/>
      ${star5(80, 82, 12, 5, '#ffe08a', '#b9782d', 1.6)}
      <circle cx="80" cy="82" r="9" fill="#fff3c4" opacity="0.45"/>
      <circle cx="80" cy="82" r="3.5" fill="#ffffff"/>
      <path d="M38 80 L42 76 M122 80 L118 76 M52 67 L55 62 M108 67 L105 62" stroke="#ffe0a0" stroke-width="2" stroke-linecap="round" opacity="0.75"/>
      <path d="M22 111 L22 123 M20 114 L24 114 M20 120 L24 120" stroke="#ffe08a" stroke-width="1.8" stroke-linecap="round" opacity="0.7"/>
      <path d="M138 111 L138 123 M136 114 L140 114 M136 120 L140 120" stroke="#ffe08a" stroke-width="1.8" stroke-linecap="round" opacity="0.7"/>
      <ellipse cx="44" cy="58" rx="10" ry="3.5" fill="#d99a3d" stroke="#5a321c" stroke-width="1.8"/>
      <ellipse cx="66" cy="48" rx="10" ry="3.5" fill="#d99a3d" stroke="#5a321c" stroke-width="1.8"/>
      <ellipse cx="94" cy="48" rx="10" ry="3.5" fill="#d99a3d" stroke="#5a321c" stroke-width="1.8"/>
      <ellipse cx="116" cy="58" rx="10" ry="3.5" fill="#d99a3d" stroke="#5a321c" stroke-width="1.8"/>
      <rect x="39" y="39" width="10" height="19" rx="3.5" fill="#fff0c8" stroke="#d99a3d" stroke-width="1.8"/>
      <rect x="61" y="29" width="10" height="19" rx="3.5" fill="#fff6dc" stroke="#d99a3d" stroke-width="1.8"/>
      <rect x="89" y="29" width="10" height="19" rx="3.5" fill="#fff6dc" stroke="#d99a3d" stroke-width="1.8"/>
      <rect x="111" y="39" width="10" height="19" rx="3.5" fill="#fff0c8" stroke="#d99a3d" stroke-width="1.8"/>
      <path d="M39 45 Q42 50 40 54 M121 45 Q118 50 120 54 M61 34 Q64 38 62 42 M99 34 Q96 38 98 42" stroke="#fffaf0" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      <path d="M44 39 L44 35 M66 29 L66 25 M94 29 L94 25 M116 39 L116 35" stroke="#4a3a35" stroke-width="2" stroke-linecap="round"/>
      <path d="M44 26 Q38 32 44 38 Q50 32 44 26 Z" fill="#ff9f43"/>
      <path d="M44 30 Q41 33 44 36 Q47 33 44 30 Z" fill="#fff8e0"/>
      <path d="M66 16 Q59 22 66 28 Q73 22 66 16 Z" fill="#ff9f43"/>
      <path d="M66 20 Q63 23 66 26 Q69 23 66 20 Z" fill="#fff8e0"/>
      <path d="M94 16 Q87 22 94 28 Q101 22 94 16 Z" fill="#ff9f43"/>
      <path d="M94 20 Q91 23 94 26 Q97 23 94 20 Z" fill="#fff8e0"/>
      <path d="M116 26 Q110 32 116 38 Q122 32 116 26 Z" fill="#ff9f43"/>
      <path d="M116 30 Q113 33 116 36 Q119 33 116 30 Z" fill="#fff8e0"/>
      <circle cx="44" cy="34" r="9" fill="#ffe08a" opacity="0.28"/>
      <circle cx="66" cy="24" r="9" fill="#ffe08a" opacity="0.28"/>
      <circle cx="94" cy="24" r="9" fill="#ffe08a" opacity="0.28"/>
      <circle cx="116" cy="34" r="9" fill="#ffe08a" opacity="0.28"/>
      <rect x="7" y="138" width="146" height="10" rx="5" fill="#5a321c" stroke="#d99a3d" stroke-width="2.5"/>
      <path d="M14 143 H146" stroke="#ffe08a" stroke-width="1.4" opacity="0.5"/>
      <path d="M14 143 Q6 138 4 144 M146 143 Q154 138 156 144" stroke="#d99a3d" stroke-width="3" fill="none" stroke-linecap="round"/>
      ${star5(26, 143, 5, 2, '#ffd36b', '#b9782d', 1)}
      ${star5(134, 143, 5, 2, '#ffd36b', '#b9782d', 1)}
      <path d="M64 115 L65.5 119.5 L70 121 L65.5 122.5 L64 127 L62.5 122.5 L58 121 L62.5 119.5 Z" fill="#fff3c4" opacity="0.8"/>
      <path d="M98 108 L99.5 112.5 L104 114 L99.5 115.5 L98 120 L96.5 115.5 L92 114 L96.5 112.5 Z" fill="#fff3c4" opacity="0.8"/>
    </svg>`,
  },
];

export default models;
