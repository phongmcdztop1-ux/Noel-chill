// Room model catalog — furniture group.
// 44 original, self-contained inline-SVG furniture models for the Noël room decorator.
// No <defs> ids, scripts, external references, or event attributes are used.

const models = [
  {
    id: 'furniture-sofa-velvet',
    name: 'Sofa nhung xanh rêu',
    category: 'furniture',
    tags: ['sofa', 'nhung', 'xanh', 'phong khach'],
    layer: 'back',
    anchor: 'floor',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="80" cy="149" rx="66" ry="7" fill="#04161b" opacity="0.45"/>
      <path d="M28 64 Q28 40 52 40 H108 Q132 40 132 64 V88 H28 Z" fill="#1f5a4a" stroke="#0f3229" stroke-width="2.5"/>
      <path d="M44 48 Q80 39 116 48" fill="none" stroke="#3d8f78" stroke-width="2" opacity="0.7"/>
      <rect x="36" y="82" width="88" height="27" rx="9" fill="#2a6f5b" stroke="#0f3229" stroke-width="2.5"/>
      <path d="M65 85 V107 M95 85 V107" stroke="#16463a" stroke-width="2"/>
      <path d="M42 89 Q50 84 58 89 M72 89 Q80 84 88 89 M102 89 Q110 84 118 89" stroke="#5aa890" stroke-width="2" fill="none" opacity="0.65"/>
      <rect x="22" y="62" width="22" height="55" rx="10" fill="#235f4e" stroke="#0f3229" stroke-width="2.5"/>
      <rect x="116" y="62" width="22" height="55" rx="10" fill="#235f4e" stroke="#0f3229" stroke-width="2.5"/>
      <path d="M28 70 Q33 65 38 70 M122 70 Q127 65 132 70" stroke="#5aa890" stroke-width="2" fill="none" opacity="0.7"/>
      <rect x="26" y="113" width="108" height="12" rx="4" fill="#1a4a3d" stroke="#0f3229" stroke-width="2.5"/>
      <path d="M44 66 Q52 55 64 61 L62 82 Q52 87 44 80 Z" fill="#c9573f" stroke="#7a2c1e" stroke-width="2"/>
      <path d="M96 61 Q108 55 116 66 L114 80 Q106 87 96 82 Z" fill="#e0b25a" stroke="#8f6824" stroke-width="2"/>
      <path d="M36 125 L32 144 H42 L44 125 Z M116 125 L116 144 H126 L124 125 Z" fill="#d9a441" stroke="#7c5a1d" stroke-width="2"/>
      <circle cx="37" cy="146" r="2.4" fill="#f3cf7a"/>
      <circle cx="121" cy="146" r="2.4" fill="#f3cf7a"/>
    </svg>`,
  },
  {
    id: 'furniture-sofa-chesterfield',
    name: 'Sofa da Chesterfield nâu',
    category: 'furniture',
    tags: ['sofa', 'da', 'chesterfield', 'nau', 'co dien'],
    layer: 'back',
    anchor: 'floor',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="80" cy="150" rx="66" ry="7" fill="#04161b" opacity="0.45"/>
      <path d="M24 60 Q24 38 50 38 H110 Q136 38 136 60 V96 H24 Z" fill="#9a5426" stroke="#4a2410" stroke-width="2.5"/>
      <path d="M40 52 Q80 44 120 52 M40 64 Q80 56 120 64 M40 76 Q80 68 120 76" fill="none" stroke="#6e3716" stroke-width="2"/>
      <circle cx="52" cy="52" r="2.2" fill="#d98e4a"/><circle cx="72" cy="49" r="2.2" fill="#d98e4a"/><circle cx="92" cy="49" r="2.2" fill="#d98e4a"/><circle cx="112" cy="52" r="2.2" fill="#d98e4a"/>
      <circle cx="52" cy="64" r="2.2" fill="#d98e4a"/><circle cx="72" cy="61" r="2.2" fill="#d98e4a"/><circle cx="92" cy="61" r="2.2" fill="#d98e4a"/><circle cx="112" cy="64" r="2.2" fill="#d98e4a"/>
      <path d="M22 62 Q12 62 12 76 V98 Q12 110 26 110 H40 V70 Q34 62 22 62 Z" fill="#b0652f" stroke="#4a2410" stroke-width="2.5"/>
      <path d="M138 62 Q148 62 148 76 V98 Q148 110 134 110 H120 V70 Q126 62 138 62 Z" fill="#b0652f" stroke="#4a2410" stroke-width="2.5"/>
      <circle cx="24" cy="84" r="2" fill="#e3b35a"/><circle cx="30" cy="92" r="2" fill="#e3b35a"/><circle cx="24" cy="100" r="2" fill="#e3b35a"/>
      <circle cx="136" cy="84" r="2" fill="#e3b35a"/><circle cx="130" cy="92" r="2" fill="#e3b35a"/><circle cx="136" cy="100" r="2" fill="#e3b35a"/>
      <rect x="36" y="82" width="88" height="28" rx="8" fill="#b0652f" stroke="#4a2410" stroke-width="2.5"/>
      <path d="M64 84 V108 M96 84 V108" stroke="#6e3716" stroke-width="2"/>
      <path d="M42 88 Q50 83 58 88 M102 88 Q110 83 118 88" stroke="#e09a58" stroke-width="2" fill="none" opacity="0.7"/>
      <rect x="28" y="110" width="104" height="10" rx="3" fill="#7d421d" stroke="#4a2410" stroke-width="2.5"/>
      <path d="M34 120 L30 144 H42 L44 120 Z M116 120 L116 144 H128 L126 120 Z" fill="#3c1e0d"/>
      <rect x="30" y="140" width="14" height="4" rx="1.5" fill="#d9a441"/><rect x="114" y="140" width="14" height="4" rx="1.5" fill="#d9a441"/>
    </svg>`,
  },
  {
    id: 'furniture-sofa-loveseat',
    name: 'Sofa đôi vải rượu vang',
    category: 'furniture',
    tags: ['sofa', 'doi', 'vai', 'ruou', 'do'],
    layer: 'back',
    anchor: 'floor',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="80" cy="150" rx="58" ry="7" fill="#04161b" opacity="0.45"/>
      <rect x="34" y="44" width="92" height="62" rx="18" fill="#8a2f3a" stroke="#3f1219" stroke-width="2.5"/>
      <path d="M50 50 Q80 44 110 50" fill="none" stroke="#b8525c" stroke-width="2" opacity="0.7"/>
      <path d="M56 76 Q64 70 72 76 M88 76 Q96 70 104 76" fill="none" stroke="#c96a72" stroke-width="2" opacity="0.6"/>
      <rect x="30" y="92" width="46" height="22" rx="8" fill="#a13c47" stroke="#3f1219" stroke-width="2.5"/>
      <rect x="84" y="92" width="46" height="22" rx="8" fill="#a13c47" stroke="#3f1219" stroke-width="2.5"/>
      <rect x="22" y="78" width="18" height="36" rx="8" fill="#7a2832" stroke="#3f1219" stroke-width="2.5"/>
      <rect x="120" y="78" width="18" height="36" rx="8" fill="#7a2832" stroke="#3f1219" stroke-width="2.5"/>
      <rect x="30" y="112" width="100" height="8" rx="3" fill="#5c1c25"/>
      <path d="M34 120 L36 144 H45 L44 120 Z M118 120 L116 144 H125 L127 120 Z" fill="#6b3f26" stroke="#2f1a0d" stroke-width="2"/>
      <path d="M50 124 L46 146 H56 L58 124 Z" fill="#6b3f26" stroke="#2f1a0d" stroke-width="2" opacity="0.9"/>
      <path d="M100 124 L102 146 H112 L108 124 Z" fill="#6b3f26" stroke="#2f1a0d" stroke-width="2" opacity="0.9"/>
      <path d="M62 66 Q72 56 82 64 L80 86 Q70 92 60 86 Z" fill="#e6c27a" stroke="#8f6824" stroke-width="2"/>
      <path d="M84 58 Q100 52 112 64 L114 96 Q100 104 86 98 Z" fill="#e9d6b0" stroke="#8f7a52" stroke-width="2"/>
      <path d="M90 72 H108 M86 86 H112" stroke="#b65a4e" stroke-width="3"/>
      <path d="M96 60 L88 102" stroke="#b65a4e" stroke-width="2" opacity="0.7"/>
    </svg>`,
  },
  {
    id: 'furniture-sofa-sectional',
    name: 'Sofa góc chữ L màu kem',
    category: 'furniture',
    tags: ['sofa', 'goc', 'chu l', 'kem', 'rong'],
    layer: 'back',
    anchor: 'floor',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="82" cy="150" rx="64" ry="7" fill="#04161b" opacity="0.45"/>
      <rect x="18" y="50" width="98" height="46" rx="12" fill="#d9c3a0" stroke="#6e5a3c" stroke-width="2.5"/>
      <rect x="104" y="50" width="38" height="86" rx="12" fill="#cdb590" stroke="#6e5a3c" stroke-width="2.5"/>
      <rect x="24" y="58" width="44" height="32" rx="8" fill="#efe0c4" stroke="#8a7452" stroke-width="2"/>
      <rect x="70" y="58" width="34" height="32" rx="8" fill="#efe0c4" stroke="#8a7452" stroke-width="2"/>
      <rect x="106" y="58" width="30" height="32" rx="8" fill="#e6d3b2" stroke="#8a7452" stroke-width="2"/>
      <path d="M30 64 Q40 60 50 64 M76 64 Q86 60 96 64 M112 64 Q120 60 128 64" stroke="#fff6e4" stroke-width="2" fill="none" opacity="0.8"/>
      <!-- chaise -->
      <rect x="80" y="96" width="60" height="40" rx="10" fill="#e4d1af" stroke="#6e5a3c" stroke-width="2.5"/>
      <path d="M110 100 V134 M80 114 H138" stroke="#8a7452" stroke-width="2"/>
      <path d="M88 102 Q100 97 112 102 M116 102 Q126 97 134 102" stroke="#fff6e4" stroke-width="2" fill="none" opacity="0.8"/>
      <!-- arms -->
      <rect x="14" y="62" width="16" height="46" rx="7" fill="#c9b08a" stroke="#6e5a3c" stroke-width="2.5"/>
      <rect x="132" y="62" width="14" height="80" rx="7" fill="#c9b08a" stroke="#6e5a3c" stroke-width="2.5"/>
      <rect x="18" y="106" width="66" height="10" rx="4" fill="#b89e78" stroke="#6e5a3c" stroke-width="2"/>
      <path d="M24 116 L22 144 H32 L34 116 Z M112 136 L112 148 H122 L124 136 Z M130 142 L128 150 H138 L140 142 Z" fill="#7a4a2a" stroke="#3a2110" stroke-width="2"/>
      <!-- pillows -->
      <path d="M36 62 Q48 52 58 62 L56 82 Q46 88 36 82 Z" fill="#b64a3c" stroke="#6d241b" stroke-width="2"/>
      <path d="M98 100 Q106 92 114 100 L112 118 Q104 122 98 118 Z" fill="#2c6e5a" stroke="#123b30" stroke-width="2"/>
      <path d="M54 44 Q70 34 88 42" stroke="#e0b25a" stroke-width="4" fill="none" stroke-linecap="round"/>
    </svg>`,
  },
  {
    id: 'furniture-armchair-wingback',
    name: 'Ghế bành tai ngựa da bò',
    category: 'furniture',
    tags: ['ghe', 'banh', 'tai ngua', 'da', 'co dien'],
    layer: 'back',
    anchor: 'floor',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="80" cy="149" rx="48" ry="7" fill="#04161b" opacity="0.45"/>
      <path d="M50 44 Q80 28 110 44 L118 70 L132 86 V116 H28 V86 L42 70 Z" fill="#9c5528" stroke="#45210d" stroke-width="2.6"/>
      <path d="M56 48 Q80 36 104 48 L108 84 H52 Z" fill="#b96b36" stroke="#45210d" stroke-width="2"/>
      <path d="M70 44 V84 M90 44 V84" stroke="#7a3d18" stroke-width="2"/>
      <circle cx="80" cy="54" r="2.4" fill="#e3b35a"/><circle cx="80" cy="70" r="2.4" fill="#e3b35a"/>
      <circle cx="60" cy="54" r="2.2" fill="#e3b35a"/><circle cx="100" cy="54" r="2.2" fill="#e3b35a"/>
      <path d="M50 44 Q40 52 40 72 L48 80 Z" fill="#874620" stroke="#45210d" stroke-width="2.2"/>
      <path d="M110 44 Q120 52 120 72 L112 80 Z" fill="#874620" stroke="#45210d" stroke-width="2.2"/>
      <rect x="42" y="88" width="76" height="24" rx="8" fill="#c0763f" stroke="#45210d" stroke-width="2.5"/>
      <path d="M48 94 Q60 89 72 94 M88 94 Q100 89 112 94" stroke="#e6a468" stroke-width="2" fill="none" opacity="0.7"/>
      <rect x="26" y="84" width="20" height="36" rx="9" fill="#b0652f" stroke="#45210d" stroke-width="2.5"/>
      <rect x="114" y="84" width="20" height="36" rx="9" fill="#b0652f" stroke="#45210d" stroke-width="2.5"/>
      <path d="M30 90 Q36 86 42 90" stroke="#e6a468" stroke-width="2" fill="none" opacity="0.7"/>
      <rect x="34" y="118" width="92" height="9" rx="3" fill="#6e3716" stroke="#45210d" stroke-width="2.4"/>
      <path d="M40 127 L36 146 H48 L50 127 Z M110 127 L110 146 H122 L120 127 Z" fill="#3c1d0b"/>
      <path d="M50 122 L46 144 H55 L58 122 Z M102 122 L104 144 H113 L110 122 Z" fill="#5a2c12" stroke="#45210d" stroke-width="2"/>
      <ellipse cx="54" cy="60" rx="8" ry="12" fill="#c9573f" opacity="0.55"/>
    </svg>`,
  },
  {
    id: 'furniture-armchair-velvet',
    name: 'Ghế bành nhung đỏ',
    category: 'furniture',
    tags: ['ghe', 'banh', 'nhung', 'do', 'vang'],
    layer: 'front',
    anchor: 'floor',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="80" cy="149" rx="46" ry="7" fill="#04161b" opacity="0.45"/>
      <path d="M40 72 Q40 34 80 32 Q120 34 120 72 V96 H40 Z" fill="#a5303c" stroke="#4a1018" stroke-width="2.6"/>
      <path d="M52 68 Q52 44 80 42 Q108 44 108 68" fill="none" stroke="#d4656e" stroke-width="2.2" opacity="0.65"/>
      <path d="M60 60 Q66 56 72 60 M88 60 Q94 56 100 60 M64 74 Q70 70 76 74 M84 74 Q90 70 96 74" stroke="#7d1f28" stroke-width="2" fill="none"/>
      <ellipse cx="80" cy="86" rx="26" ry="5" fill="#7d1f28"/>
      <circle cx="80" cy="84" r="3" fill="#f0c96a"/>
      <rect x="36" y="88" width="88" height="24" rx="9" fill="#bd3a47" stroke="#4a1018" stroke-width="2.5"/>
      <path d="M46 94 Q58 89 70 94 M90 94 Q102 89 114 94" stroke="#ef8a90" stroke-width="2" fill="none" opacity="0.6"/>
      <path d="M22 74 Q22 64 34 66 Q38 84 36 112 Q26 114 22 104 Z" fill="#8f2833" stroke="#4a1018" stroke-width="2.5"/>
      <path d="M138 74 Q138 64 126 66 Q122 84 124 112 Q134 114 138 104 Z" fill="#8f2833" stroke="#4a1018" stroke-width="2.5"/>
      <rect x="38" y="112" width="84" height="8" rx="3" fill="#6d1c25"/>
      <path d="M44 120 L38 146 M116 120 L122 146 M52 120 L50 142 M108 120 L110 142" stroke="#d9a441" stroke-width="4.5" stroke-linecap="round"/>
      <circle cx="38" cy="147" r="3" fill="#f3cf7a"/><circle cx="122" cy="147" r="3" fill="#f3cf7a"/>
    </svg>`,
  },
  {
    id: 'furniture-armchair-scandi',
    name: 'Ghế bành gỗ Bắc Âu',
    category: 'furniture',
    tags: ['ghe', 'banh', 'go', 'bac au', 'kem'],
    layer: 'back',
    anchor: 'floor',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="80" cy="149" rx="44" ry="7" fill="#04161b" opacity="0.45"/>
      <path d="M42 114 L34 146 M118 114 L126 146" stroke="#a8713f" stroke-width="7" stroke-linecap="round"/>
      <path d="M42 114 L34 146 M118 114 L126 146" stroke="#d9a066" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M34 70 L32 116 M126 70 L128 116" stroke="#b47c48" stroke-width="6" stroke-linecap="round"/>
      <path d="M34 70 L80 52 L126 70" fill="none" stroke="#b47c48" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M48 74 Q80 42 112 74 L108 92 H52 Z" fill="#f1e4cc" stroke="#b89e78" stroke-width="2"/>
      <path d="M60 74 Q80 54 100 74 M66 84 Q80 66 94 84" fill="none" stroke="#d6c3a0" stroke-width="2"/>
      <rect x="40" y="92" width="80" height="20" rx="8" fill="#f6ecd8" stroke="#b89e78" stroke-width="2.2"/>
      <path d="M44 98 Q56 94 68 98 M92 98 Q104 94 116 98" stroke="#fffaf0" stroke-width="2" fill="none"/>
      <path d="M30 86 H50 M110 86 H130" stroke="#b47c48" stroke-width="6" stroke-linecap="round"/>
      <path d="M36 118 H124" stroke="#a8713f" stroke-width="5" stroke-linecap="round"/>
      <path d="M58 70 Q70 62 84 66" stroke="#c9573f" stroke-width="5" fill="none" stroke-linecap="round"/>
    </svg>`,
  },
  {
    id: 'furniture-chair-dining',
    name: 'Ghế ăn gỗ óc chó',
    category: 'furniture',
    tags: ['ghe', 'an', 'go', 'oc cho', 'bang'],
    layer: 'back',
    anchor: 'floor',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="80" cy="149" rx="38" ry="6" fill="#04161b" opacity="0.45"/>
      <path d="M56 38 Q80 30 104 38 L100 90 H60 Z" fill="#7a4a2a" stroke="#3a2010" stroke-width="2.5"/>
      <path d="M64 46 V86 M76 44 V88 M88 44 V88 M98 46 V86" stroke="#a56c42" stroke-width="3" stroke-linecap="round"/>
      <path d="M62 42 Q80 36 98 42" fill="none" stroke="#c08a5a" stroke-width="2.4"/>
      <rect x="46" y="86" width="68" height="14" rx="5" fill="#b8333f" stroke="#5a141c" stroke-width="2.4"/>
      <path d="M54 89 Q66 86 78 89 M86 89 Q96 86 106 89" stroke="#e07a82" stroke-width="2" fill="none" opacity="0.7"/>
      <rect x="44" y="100" width="72" height="10" rx="3" fill="#6b3f24" stroke="#3a2010" stroke-width="2.4"/>
      <path d="M50 110 L44 146 M110 110 L116 146 M60 110 L58 140 M100 110 L102 140" stroke="#7a4a2a" stroke-width="5" stroke-linecap="round"/>
      <path d="M50 110 L44 146 M110 110 L116 146" stroke="#a56c42" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M44 128 H60 M100 128 H116" stroke="#5a341c" stroke-width="3" stroke-linecap="round"/>
      <path d="M70 60 Q80 52 90 60" fill="none" stroke="#5a341c" stroke-width="2.2" opacity="0.8"/>
    </svg>`,
  },
  {
    id: 'furniture-chair-spindle',
    name: 'Ghế tựa song gỗ sồi',
    category: 'furniture',
    tags: ['ghe', 'tua song', 'go soi', 'thu cong'],
    layer: 'back',
    anchor: 'floor',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="80" cy="149" rx="36" ry="6" fill="#04161b" opacity="0.45"/>
      <path d="M48 60 L58 36 M112 60 L102 36" stroke="#b9824c" stroke-width="6" stroke-linecap="round"/>
      <path d="M46 40 Q80 26 114 40" fill="none" stroke="#c9935c" stroke-width="7" stroke-linecap="round"/>
      <path d="M46 40 Q80 26 114 40" fill="none" stroke="#edc088" stroke-width="2" stroke-linecap="round" opacity="0.7"/>
      <path d="M58 48 V84 M70 44 V84 M82 43 V84 M94 45 V84 M104 50 V84" stroke="#c9935c" stroke-width="4.2" stroke-linecap="round"/>
      <path d="M52 66 H108 M54 58 H106" stroke="#a56f3c" stroke-width="3" stroke-linecap="round"/>
      <path d="M44 86 Q80 78 116 86 L112 98 Q80 104 48 98 Z" fill="#d9b072" stroke="#7a5228" stroke-width="2.4"/>
      <path d="M54 88 L58 98 M66 86 L70 100 M80 85 L82 101 M94 86 L92 100 M106 88 L102 98" stroke="#b58b4e" stroke-width="1.8"/>
      <path d="M50 98 L40 146 M110 98 L120 146 M62 100 L58 138 M98 100 L102 138" stroke="#b9824c" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M46 124 H62 M98 124 H114" stroke="#8f5f30" stroke-width="3.4" stroke-linecap="round"/>
      <path d="M40 146 L120 146" stroke="#8f5f30" stroke-width="3" stroke-linecap="round" opacity="0.9"/>
    </svg>`,
  },
  {
    id: 'furniture-chair-velvet-gold',
    name: 'Ghế nhung vàng chân đồng',
    category: 'furniture',
    tags: ['ghe', 'nhung', 'vang', 'dong', 'sang'],
    layer: 'front',
    anchor: 'floor',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="80" cy="149" rx="40" ry="6" fill="#04161b" opacity="0.45"/>
      <path d="M46 84 Q44 42 80 38 Q116 42 114 84 Q100 96 80 96 Q60 96 46 84 Z" fill="#d9a441" stroke="#7a5518" stroke-width="2.6"/>
      <path d="M56 78 Q54 50 80 46 Q106 50 104 78" fill="none" stroke="#f6d488" stroke-width="2.4" opacity="0.75"/>
      <path d="M68 58 Q74 54 80 58 M80 58 Q86 54 92 58 M74 72 Q80 68 86 72" stroke="#a87824" stroke-width="2" fill="none"/>
      <path d="M40 74 Q30 78 32 92 Q40 100 52 96 L56 82 Z" fill="#c48f35" stroke="#7a5518" stroke-width="2.4"/>
      <path d="M120 74 Q130 78 128 92 Q120 100 108 96 L104 82 Z" fill="#c48f35" stroke="#7a5518" stroke-width="2.4"/>
      <rect x="46" y="92" width="68" height="18" rx="8" fill="#e3b25a" stroke="#7a5518" stroke-width="2.5"/>
      <path d="M54 98 Q66 94 78 98 M86 98 Q96 94 106 98" stroke="#fbe2a4" stroke-width="2" fill="none" opacity="0.8"/>
      <path d="M54 110 L38 146 M106 110 L122 146 M64 110 L60 140 M96 110 L100 140" stroke="#d9a441" stroke-width="5" stroke-linecap="round"/>
      <path d="M54 110 L38 146 M106 110 L122 146" stroke="#fbe2a4" stroke-width="1.6" stroke-linecap="round"/>
      <circle cx="38" cy="147" r="3" fill="#f6d488"/><circle cx="122" cy="147" r="3" fill="#f6d488"/>
    </svg>`,
  },
  {
    id: 'furniture-chair-crossback',
    name: 'Ghế tựa chữ X cổ điển',
    category: 'furniture',
    tags: ['ghe', 'chu x', 'co dien', 'go', 'an'],
    layer: 'back',
    anchor: 'floor',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="80" cy="149" rx="36" ry="6" fill="#04161b" opacity="0.45"/>
      <path d="M54 34 Q80 26 106 34" fill="none" stroke="#5c3520" stroke-width="8" stroke-linecap="round"/>
      <path d="M54 34 Q80 26 106 34" fill="none" stroke="#a06a42" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M56 36 L58 84 M104 36 L102 84" stroke="#6b3f26" stroke-width="6" stroke-linecap="round"/>
      <path d="M58 48 L102 80 M102 48 L58 80" stroke="#8b5634" stroke-width="5" stroke-linecap="round"/>
      <path d="M58 48 L102 80 M102 48 L58 80" stroke="#c08a5a" stroke-width="1.6" stroke-linecap="round" opacity="0.8"/>
      <circle cx="80" cy="64" r="5" fill="#d9a441" stroke="#7a5518" stroke-width="1.8"/>
      <path d="M44 84 Q80 76 116 84 L112 98 Q80 104 48 98 Z" fill="#7e2a33" stroke="#3f1219" stroke-width="2.4"/>
      <path d="M56 86 L62 98 M72 84 L76 100 M88 84 L88 100 M102 86 L98 98" stroke="#b8525c" stroke-width="2" opacity="0.8"/>
      <path d="M48 98 L40 146 M112 98 L120 146" stroke="#6b3f26" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M62 100 L58 140 M98 100 L102 140" stroke="#5c3520" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M45 124 H62 M98 124 H115" stroke="#8b5634" stroke-width="3.4" stroke-linecap="round"/>
    </svg>`,
  },
  {
    id: 'furniture-stool-bar',
    name: 'Ghế quầy bar chân đồng',
    category: 'furniture',
    tags: ['ghe', 'dau', 'quay bar', 'dong', 'cao'],
    layer: 'front',
    anchor: 'floor',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="80" cy="150" rx="38" ry="6" fill="#04161b" opacity="0.45"/>
      <path d="M46 62 Q46 40 80 40 Q114 40 114 62 Q114 74 80 74 Q46 74 46 62 Z" fill="#2c6e5a" stroke="#123b30" stroke-width="2.6"/>
      <path d="M54 56 Q80 44 106 56" fill="none" stroke="#5aa890" stroke-width="2.2" opacity="0.7"/>
      <circle cx="80" cy="62" r="3" fill="#f0c96a"/><circle cx="64" cy="62" r="2.4" fill="#1a4a3d" opacity="0.7"/><circle cx="96" cy="62" r="2.4" fill="#1a4a3d" opacity="0.7"/>
      <rect x="44" y="72" width="72" height="8" rx="4" fill="#c9975b" stroke="#6e4a22" stroke-width="2.2"/>
      <path d="M52 78 L40 146 M108 78 L120 146 M64 78 L62 142 M96 78 L98 142" stroke="#3a2a22" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M52 78 L40 146 M108 78 L120 146" stroke="#6e5444" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M46 118 Q80 112 114 118" fill="none" stroke="#d9a441" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M46 118 Q80 112 114 118" fill="none" stroke="#fbe2a4" stroke-width="1.4" stroke-linecap="round" opacity="0.8"/>
      <path d="M60 128 H100" stroke="#d9a441" stroke-width="3.4" stroke-linecap="round"/>
    </svg>`,
  },
  {
    id: 'furniture-stool-round',
    name: 'Ghế đẩu tròn ba chân',
    category: 'furniture',
    tags: ['ghe', 'dau', 'tron', 'ba chan', 'go'],
    layer: 'front',
    anchor: 'floor',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="80" cy="148" rx="40" ry="6" fill="#04161b" opacity="0.45"/>
      <path d="M66 84 L50 142 M80 88 L80 146 M94 84 L110 142" stroke="#a8713f" stroke-width="8" stroke-linecap="round"/>
      <path d="M66 84 L50 142 M80 88 L80 146 M94 84 L110 142" stroke="#e0b47a" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M58 118 Q80 112 102 118" fill="none" stroke="#8f5f30" stroke-width="4" stroke-linecap="round"/>
      <ellipse cx="80" cy="74" rx="38" ry="13" fill="#8f5f30" stroke="#4a2c14" stroke-width="2.5"/>
      <ellipse cx="80" cy="70" rx="38" ry="13" fill="#c9975b" stroke="#4a2c14" stroke-width="2.5"/>
      <path d="M52 68 Q66 60 80 62 Q96 60 108 68" fill="none" stroke="#f0d09c" stroke-width="2.2" opacity="0.8"/>
      <path d="M58 70 Q80 64 102 70 M64 74 Q80 70 96 74" fill="none" stroke="#8f5f30" stroke-width="1.6" opacity="0.7"/>
      <ellipse cx="80" cy="70" rx="22" ry="6" fill="none" stroke="#7a4f28" stroke-width="1.6" opacity="0.6"/>
    </svg>`,
  },
  {
    id: 'furniture-stool-vanity',
    name: 'Ghế đẩu trang điểm',
    category: 'furniture',
    tags: ['ghe', 'dau', 'trang diem', 'nhung', 'hong'],
    layer: 'front',
    anchor: 'floor',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="80" cy="149" rx="36" ry="6" fill="#04161b" opacity="0.45"/>
      <path d="M52 96 L42 142 M108 96 L118 142 M62 98 L58 138 M98 98 L102 138" stroke="#d9a441" stroke-width="4.6" stroke-linecap="round"/>
      <path d="M52 96 L42 142 M108 96 L118 142" stroke="#fbe2a4" stroke-width="1.5" stroke-linecap="round"/>
      <path d="M50 124 Q80 132 110 124" fill="none" stroke="#d9a441" stroke-width="3.6" stroke-linecap="round"/>
      <path d="M40 96 Q40 70 80 68 Q120 70 120 96 Q120 108 80 110 Q40 108 40 96 Z" fill="#d98a95" stroke="#7a3a46" stroke-width="2.6"/>
      <path d="M48 92 Q48 74 80 72 Q112 74 112 92" fill="none" stroke="#f6bcc4" stroke-width="2.2" opacity="0.75"/>
      <path d="M56 88 Q80 80 104 88" fill="none" stroke="#b8636f" stroke-width="1.8"/>
      <circle cx="80" cy="84" r="2.6" fill="#f6d488"/><circle cx="62" cy="90" r="2.2" fill="#f6d488"/><circle cx="98" cy="90" r="2.2" fill="#f6d488"/>
      <path d="M44 100 Q80 112 116 100" fill="none" stroke="#f6d488" stroke-width="3" stroke-linecap="round"/>
      <path d="M42 142 H50 M112 142 H120" stroke="#7a5518" stroke-width="3" stroke-linecap="round"/>
    </svg>`,
  },
  {
    id: 'furniture-bench-upholstered',
    name: 'Ghế băng bọc nệm',
    category: 'furniture',
    tags: ['ghe', 'bang', 'boc nem', 'hanh lang', 'go'],
    layer: 'back',
    anchor: 'floor',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="80" cy="150" rx="62" ry="7" fill="#04161b" opacity="0.45"/>
      <rect x="34" y="46" width="92" height="26" rx="10" fill="#2c6e5a" stroke="#123b30" stroke-width="2.4"/>
      <path d="M42 52 Q56 48 70 52 M78 52 Q90 48 102 52 M108 52 Q114 48 120 52" stroke="#5aa890" stroke-width="2" fill="none" opacity="0.7"/>
      <rect x="18" y="88" width="124" height="22" rx="9" fill="#3a7f6a" stroke="#123b30" stroke-width="2.6"/>
      <path d="M30 94 Q44 90 58 94 M70 94 Q84 90 98 94 M110 94 Q122 90 134 94" stroke="#7cc0a8" stroke-width="2" fill="none" opacity="0.7"/>
      <path d="M62 90 V108 M98 90 V108" stroke="#1f5a4a" stroke-width="2"/>
      <rect x="22" y="110" width="116" height="9" rx="3" fill="#7a4a2a" stroke="#3a2010" stroke-width="2.4"/>
      <path d="M30 119 L24 146 H38 L42 119 Z M118 119 L118 146 H132 L130 119 Z" fill="#7a4a2a" stroke="#3a2010" stroke-width="2.6"/>
      <path d="M34 126 H40 M122 126 H128" stroke="#c08a5a" stroke-width="2.4" opacity="0.8"/>
      <rect x="48" y="132" width="64" height="8" rx="3" fill="#5c3520" stroke="#3a2010" stroke-width="2"/>
      <path d="M56 62 Q64 52 74 58 L72 76 Q64 80 56 76 Z" fill="#e0b25a" stroke="#8f6824" stroke-width="2"/>
      <path d="M88 58 Q100 52 108 62 L106 76 Q98 80 88 76 Z" fill="#c9573f" stroke="#7a2c1e" stroke-width="2"/>
      <!-- boots detail -->
      <path d="M112 128 V140 Q112 146 120 146 H128 V140 H123 V128 Z" fill="#8a4a2a" stroke="#3a2010" stroke-width="1.8"/>
      <path d="M104 118 H114" stroke="#f0c96a" stroke-width="3" stroke-linecap="round"/>
    </svg>`,
  },
  {
    id: 'furniture-bench-storage',
    name: 'Ghế băng gỗ có ngăn kéo',
    category: 'furniture',
    tags: ['ghe', 'bang', 'ngan keo', 'go', 'luu tru'],
    layer: 'front',
    anchor: 'floor',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="80" cy="150" rx="62" ry="7" fill="#04161b" opacity="0.45"/>
      <rect x="16" y="70" width="128" height="16" rx="5" fill="#c9975b" stroke="#5c3a1a" stroke-width="2.6"/>
      <path d="M24 74 H136 M24 80 Q60 78 80 80 Q110 82 136 80" fill="none" stroke="#e9c48c" stroke-width="1.8" opacity="0.8"/>
      <rect x="22" y="86" width="116" height="44" rx="4" fill="#a8713f" stroke="#4a2c14" stroke-width="2.6"/>
      <rect x="30" y="94" width="48" height="28" rx="3" fill="#c08a52" stroke="#4a2c14" stroke-width="2"/>
      <rect x="82" y="94" width="48" height="28" rx="3" fill="#c08a52" stroke="#4a2c14" stroke-width="2"/>
      <path d="M34 100 H74 M34 112 H74 M86 100 H126 M86 112 H126" stroke="#8f5f30" stroke-width="1.6" opacity="0.7"/>
      <circle cx="54" cy="108" r="4" fill="#d9a441" stroke="#7a5518" stroke-width="1.6"/>
      <circle cx="106" cy="108" r="4" fill="#d9a441" stroke="#7a5518" stroke-width="1.6"/>
      <!-- cubby shelf side -->
      <rect x="28" y="122" width="104" height="8" rx="2" fill="#7a4a2a" stroke="#4a2c14" stroke-width="2"/>
      <path d="M34 130 L28 148 H42 L46 130 Z M114 130 L114 148 H128 L126 130 Z" fill="#7a4a2a" stroke="#4a2c14" stroke-width="2.6"/>
      <!-- folded throw on top -->
      <rect x="86" y="58" width="42" height="14" rx="5" fill="#b64a3c" stroke="#6d241b" stroke-width="2.2"/>
      <path d="M96 58 V72 M108 58 V72 M118 58 V72" stroke="#e6c27a" stroke-width="2" opacity="0.8"/>
      <rect x="94" y="48" width="30" height="12" rx="5" fill="#e6c27a" stroke="#8f6824" stroke-width="2"/>
      <!-- basket under -->
      <path d="M54 138 H98 L94 148 H58 Z" fill="#d9b072" stroke="#7a5228" stroke-width="2"/>
      <path d="M62 138 L64 148 M72 138 V148 M80 138 V148 M88 138 L86 148" stroke="#a67c42" stroke-width="1.6"/>
    </svg>`,
  },
  {
    id: 'furniture-ottoman-tufted',
    name: 'Đôn vuông nhung có khuy',
    category: 'furniture',
    tags: ['don', 'vuong', 'nhung', 'khuy', 'nem'],
    layer: 'front',
    anchor: 'floor',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="80" cy="149" rx="50" ry="7" fill="#04161b" opacity="0.45"/>
      <path d="M34 82 Q34 58 80 56 Q126 58 126 82 V110 Q126 120 80 122 Q34 120 34 110 Z" fill="#c9972f" stroke="#6e4c10" stroke-width="2.6"/>
      <path d="M34 82 Q34 58 80 56 Q126 58 126 82 Q126 96 80 98 Q34 96 34 82 Z" fill="#e0b25a" stroke="#6e4c10" stroke-width="2.6"/>
      <path d="M50 72 Q80 62 110 72 M44 86 Q80 96 116 86" fill="none" stroke="#a87824" stroke-width="2"/>
      <path d="M64 60 L60 94 M96 60 L100 94" stroke="#a87824" stroke-width="2" opacity="0.8"/>
      <circle cx="80" cy="78" r="3" fill="#7a5518"/><circle cx="62" cy="76" r="2.6" fill="#7a5518"/><circle cx="98" cy="76" r="2.6" fill="#7a5518"/><circle cx="80" cy="64" r="2.4" fill="#7a5518"/>
      <path d="M40 92 Q46 84 52 92 M108 92 Q114 84 120 92" stroke="#f6d488" stroke-width="2" fill="none" opacity="0.7"/>
      <circle cx="46" cy="120" r="3.4" fill="#7a4a2a" stroke="#3a2010" stroke-width="1.6"/>
      <circle cx="114" cy="120" r="3.4" fill="#7a4a2a" stroke="#3a2010" stroke-width="1.6"/>
      <circle cx="64" cy="124" r="3" fill="#7a4a2a" stroke="#3a2010" stroke-width="1.6"/>
      <circle cx="96" cy="124" r="3" fill="#7a4a2a" stroke="#3a2010" stroke-width="1.6"/>
    </svg>`,
  },
  {
    id: 'furniture-footstool-wood',
    name: 'Ghế gác chân gỗ',
    category: 'furniture',
    tags: ['ghe', 'gac chan', 'go', 'thap', 'nem'],
    layer: 'front',
    anchor: 'floor',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="80" cy="148" rx="52" ry="6" fill="#04161b" opacity="0.45"/>
      <path d="M34 96 L26 144 M126 96 L134 144 M48 98 L44 138 M112 98 L116 138" stroke="#8b5634" stroke-width="6.5" stroke-linecap="round"/>
      <path d="M34 96 L26 144 M126 96 L134 144" stroke="#c08a5a" stroke-width="2" stroke-linecap="round"/>
      <path d="M30 124 H50 M110 124 H130" stroke="#6b3f26" stroke-width="4" stroke-linecap="round"/>
      <rect x="26" y="86" width="108" height="12" rx="4" fill="#7a4a2a" stroke="#3a2010" stroke-width="2.5"/>
      <rect x="32" y="64" width="96" height="26" rx="10" fill="#b64a3c" stroke="#5e1e16" stroke-width="2.6"/>
      <path d="M44 70 Q58 66 72 70 M82 70 Q94 66 116 70" stroke="#e6887c" stroke-width="2" fill="none" opacity="0.7"/>
      <path d="M56 64 V90 M80 64 V90 M104 64 V90" stroke="#8a2f26" stroke-width="2" opacity="0.8"/>
      <circle cx="68" cy="77" r="2.6" fill="#e6c27a"/><circle cx="92" cy="77" r="2.6" fill="#e6c27a"/>
      <path d="M36 78 Q30 84 32 94" fill="none" stroke="#e0b25a" stroke-width="2" stroke-linecap="round"/>
      <path d="M124 78 Q130 84 128 94" fill="none" stroke="#e0b25a" stroke-width="2" stroke-linecap="round"/>
    </svg>`,
  },
  {
    id: 'furniture-pouf-knit',
    name: 'Đôn tròn đan len',
    category: 'furniture',
    tags: ['don', 'tron', 'dan len', 'kem', 'mem'],
    layer: 'front',
    anchor: 'floor',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="80" cy="148" rx="46" ry="7" fill="#04161b" opacity="0.45"/>
      <path d="M32 100 Q30 64 80 60 Q130 64 128 100 Q128 138 80 140 Q32 138 32 100 Z" fill="#e6d3b0" stroke="#8a7452" stroke-width="2.6"/>
      <path d="M40 92 Q80 76 120 92 M36 108 Q80 94 124 108 M40 124 Q80 112 120 124" fill="none" stroke="#b89e78" stroke-width="3" stroke-linecap="round"/>
      <path d="M48 76 Q80 64 112 76 M54 118 Q80 132 106 118" fill="none" stroke="#c9b08a" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M56 66 Q64 92 58 132 M80 62 Q84 92 80 138 M104 66 Q98 92 102 132" fill="none" stroke="#fff6e4" stroke-width="3" stroke-linecap="round" opacity="0.7"/>
      <path d="M40 84 L48 78 M46 104 L36 98 M44 126 L36 120 M118 84 L112 78 M114 104 L124 98 M116 126 L124 120" stroke="#a88c62" stroke-width="2.4" stroke-linecap="round"/>
      <ellipse cx="80" cy="62" rx="20" ry="7" fill="#f3e3c8" stroke="#8a7452" stroke-width="2.2"/>
      <path d="M72 60 Q80 56 88 60" fill="none" stroke="#c9573f" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M66 64 Q80 68 94 64" fill="none" stroke="#c9b08a" stroke-width="1.8"/>
      <circle cx="80" cy="61" r="2.6" fill="#c9573f"/>
    </svg>`,
  },
  {
    id: 'furniture-coffee-table-oak',
    name: 'Bàn trà gỗ sồi',
    category: 'furniture',
    tags: ['ban', 'tra', 'go soi', 'kay'],
    layer: 'back',
    anchor: 'floor',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="80" cy="150" rx="62" ry="7" fill="#04161b" opacity="0.45"/>
      <rect x="22" y="74" width="116" height="16" rx="5" fill="#c9975b" stroke="#5c3a1a" stroke-width="2.6"/>
      <path d="M30 79 Q62 76 80 80 Q104 84 132 79" fill="none" stroke="#e9c48c" stroke-width="2" opacity="0.8"/>
      <path d="M40 80 Q56 84 72 80 M90 85 Q106 88 122 84" fill="none" stroke="#8f5f30" stroke-width="1.6" opacity="0.7"/>
      <rect x="22" y="88" width="116" height="5" rx="2" fill="#8f5f30" stroke="#5c3a1a" stroke-width="2"/>
      <path d="M32 92 L28 144 M128 92 L132 144" stroke="#a8713f" stroke-width="8" stroke-linecap="round"/>
      <path d="M32 92 L28 144 M128 92 L132 144" stroke="#e0b47a" stroke-width="2" stroke-linecap="round"/>
      <path d="M46 92 L48 126 M114 92 L112 126" stroke="#7a4f28" stroke-width="6" stroke-linecap="round"/>
      <rect x="44" y="122" width="72" height="8" rx="3" fill="#b9824c" stroke="#5c3a1a" stroke-width="2.2"/>
      <path d="M52 126 H108" stroke="#e9c48c" stroke-width="1.6" opacity="0.7"/>
      <!-- books & mug on top -->
      <rect x="40" y="64" width="42" height="6" rx="2" fill="#2c6e5a" stroke="#123b30" stroke-width="1.8"/>
      <rect x="44" y="58" width="34" height="6" rx="2" fill="#b64a3c" stroke="#5e1e16" stroke-width="1.8"/>
      <rect x="98" y="56" width="18" height="18" rx="3" fill="#f3e3c8" stroke="#8a7452" stroke-width="2"/>
      <path d="M116 60 Q124 60 124 66 Q124 72 116 72" fill="none" stroke="#8a7452" stroke-width="2.4"/>
      <path d="M103 52 Q106 48 103 44 M110 52 Q113 48 110 44" fill="none" stroke="#fff6e4" stroke-width="1.8" opacity="0.6" stroke-linecap="round"/>
      <rect x="98" y="63" width="18" height="4" fill="#c9573f" opacity="0.8"/>
    </svg>`,
  },
  {
    id: 'furniture-coffee-table-round',
    name: 'Bàn trà tròn mặt đá',
    category: 'furniture',
    tags: ['ban', 'tra', 'tron', 'da', 'dong'],
    layer: 'back',
    anchor: 'floor',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="80" cy="150" rx="48" ry="7" fill="#04161b" opacity="0.45"/>
      <path d="M56 92 L48 146 M104 92 L112 146 M80 98 V146" stroke="#d9a441" stroke-width="5" stroke-linecap="round"/>
      <path d="M56 92 L48 146 M104 92 L112 146" stroke="#fbe2a4" stroke-width="1.6" stroke-linecap="round"/>
      <ellipse cx="80" cy="132" rx="28" ry="7" fill="none" stroke="#d9a441" stroke-width="4"/>
      <ellipse cx="80" cy="74" rx="56" ry="16" fill="#8f8a80" stroke="#4a4640" stroke-width="2.5"/>
      <ellipse cx="80" cy="70" rx="56" ry="16" fill="#efe9dc" stroke="#4a4640" stroke-width="2.5"/>
      <path d="M44 64 Q56 58 70 64 Q84 70 98 62 Q108 58 116 64" fill="none" stroke="#b9b0a0" stroke-width="2"/>
      <path d="M52 74 Q66 80 82 74 Q96 68 108 74" fill="none" stroke="#cfc6b4" stroke-width="1.8"/>
      <ellipse cx="80" cy="70" rx="56" ry="16" fill="none" stroke="#d9a441" stroke-width="2"/>
      <!-- tray with candles -->
      <ellipse cx="80" cy="66" rx="22" ry="6" fill="#7a4a2a" stroke="#3a2010" stroke-width="1.8"/>
      <rect x="68" y="52" width="7" height="14" rx="2" fill="#f3e3c8" stroke="#8a7452" stroke-width="1.6"/>
      <rect x="82" y="50" width="7" height="16" rx="2" fill="#e6c27a" stroke="#8a6a2a" stroke-width="1.6"/>
      <path d="M71.5 48 Q73 43 71.5 40 Q75 44 73.5 48 Z" fill="#ffb347"/>
      <path d="M85.5 46 Q87 41 85.5 38 Q89 42 87.5 46 Z" fill="#ffb347"/>
      <path d="M58 60 Q60 54 62 60 M96 64 Q99 58 100 64" fill="none" stroke="#2c6e5a" stroke-width="2.4" stroke-linecap="round"/>
    </svg>`,
  },
  {
    id: 'furniture-coffee-table-nesting',
    name: 'Bàn trà lồng nhau',
    category: 'furniture',
    tags: ['ban', 'tra', 'long nhau', 'go', 'hien dai'],
    layer: 'back',
    anchor: 'floor',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="80" cy="150" rx="64" ry="7" fill="#04161b" opacity="0.45"/>
      <!-- tall table -->
      <path d="M24 96 L18 146 M72 96 L78 146 M36 98 L34 132 M62 98 L64 132" stroke="#8b5634" stroke-width="5.5" stroke-linecap="round"/>
      <ellipse cx="48" cy="88" rx="30" ry="10" fill="#6b3f26" stroke="#33200f" stroke-width="2.5"/>
      <ellipse cx="48" cy="84" rx="30" ry="10" fill="#b9824c" stroke="#33200f" stroke-width="2.5"/>
      <path d="M28 82 Q44 74 68 82" fill="none" stroke="#e9c48c" stroke-width="2" opacity="0.8"/>
      <!-- low table overlapping -->
      <path d="M88 114 L84 146 M138 114 L142 146 M98 116 L96 138 M128 116 L130 138" stroke="#a8713f" stroke-width="5.5" stroke-linecap="round"/>
      <ellipse cx="113" cy="106" rx="30" ry="10" fill="#6b3f26" stroke="#33200f" stroke-width="2.5"/>
      <ellipse cx="113" cy="102" rx="30" ry="10" fill="#d9a066" stroke="#33200f" stroke-width="2.5"/>
      <path d="M94 100 Q112 92 132 100" fill="none" stroke="#f6d9a8" stroke-width="2" opacity="0.8"/>
      <path d="M98 106 Q112 112 128 106" fill="none" stroke="#8f5f30" stroke-width="1.6" opacity="0.7"/>
      <!-- decor -->
      <path d="M42 72 Q47 62 52 72 L50 80 H44 Z" fill="#2c6e5a" stroke="#123b30" stroke-width="1.8"/>
      <path d="M47 62 V56" stroke="#8a7452" stroke-width="2.4" stroke-linecap="round"/>
      <rect x="104" y="88" width="20" height="7" rx="2" fill="#b64a3c" stroke="#5e1e16" stroke-width="1.8"/>
      <rect x="107" y="83" width="16" height="6" rx="2" fill="#e6c27a" stroke="#8a6a2a" stroke-width="1.8"/>
    </svg>`,
  },
  {
    id: 'furniture-side-table-drum',
    name: 'Bàn góc tròn dạng trống',
    category: 'furniture',
    tags: ['ban', 'goc', 'tron', 'trong', 'go'],
    layer: 'front',
    anchor: 'floor',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="80" cy="150" rx="40" ry="7" fill="#04161b" opacity="0.45"/>
      <path d="M44 70 V128 Q44 142 80 142 Q116 142 116 128 V70 Z" fill="#9c6a3c" stroke="#45280f" stroke-width="2.6"/>
      <path d="M44 70 V128 Q44 142 80 142 Q116 142 116 128 V70" fill="none" stroke="#45280f" stroke-width="2.6"/>
      <path d="M44 92 Q80 106 116 92 M44 114 Q80 128 116 114" fill="none" stroke="#5c3818" stroke-width="2.4"/>
      <path d="M52 76 Q52 108 52 124 Q60 136 80 138" fill="none" stroke="#c9925a" stroke-width="3" opacity="0.6"/>
      <path d="M60 76 V138 M74 78 V141 M92 78 V140 M104 76 V136" stroke="#7a4f28" stroke-width="1.6" opacity="0.7"/>
      <path d="M44 70 V80 Q44 92 80 92 Q116 92 116 80 V70" fill="#d9a441" stroke="#7a5518" stroke-width="2.4"/>
      <circle cx="56" cy="82" r="2" fill="#fbe2a4"/><circle cx="68" cy="86" r="2" fill="#fbe2a4"/><circle cx="80" cy="88" r="2" fill="#fbe2a4"/><circle cx="92" cy="86" r="2" fill="#fbe2a4"/><circle cx="104" cy="82" r="2" fill="#fbe2a4"/>
      <path d="M44 136 V142 Q44 148 80 148 Q116 148 116 142 V136" fill="#d9a441" stroke="#7a5518" stroke-width="2.2"/>
      <ellipse cx="80" cy="70" rx="36" ry="11" fill="#e0b47a" stroke="#45280f" stroke-width="2.6"/>
      <path d="M54 66 Q80 58 106 66" fill="none" stroke="#f6d9a8" stroke-width="2" opacity="0.8"/>
      <!-- small plant -->
      <path d="M74 64 H86 L84 54 H76 Z" fill="#b64a3c" stroke="#5e1e16" stroke-width="1.8"/>
      <path d="M80 54 Q72 46 72 38 Q80 42 80 54 Q80 42 88 38 Q88 46 80 54" fill="#3a8a6a" stroke="#123b30" stroke-width="1.8"/>
    </svg>`,
  },
  {
    id: 'furniture-side-table-tripod',
    name: 'Bàn góc chân ba chân',
    category: 'furniture',
    tags: ['ban', 'goc', 'ba chan', 'go', 'nho'],
    layer: 'front',
    anchor: 'floor',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="80" cy="148" rx="42" ry="6" fill="#04161b" opacity="0.45"/>
      <path d="M66 78 L42 144 M80 80 L80 148 M94 76 L118 142" stroke="#8b5634" stroke-width="7.5" stroke-linecap="round"/>
      <path d="M66 78 L42 144 M80 80 L80 148 M94 76 L118 142" stroke="#d9a066" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M56 112 Q80 118 104 108" fill="none" stroke="#6b3f26" stroke-width="4" stroke-linecap="round"/>
      <circle cx="80" cy="113" r="4" fill="#d9a441" stroke="#7a5518" stroke-width="1.6"/>
      <ellipse cx="80" cy="72" rx="42" ry="13" fill="#5c3520" stroke="#2f1a0d" stroke-width="2.5"/>
      <ellipse cx="80" cy="67" rx="42" ry="13" fill="#b9824c" stroke="#2f1a0d" stroke-width="2.5"/>
      <path d="M50 63 Q80 52 110 63" fill="none" stroke="#edc088" stroke-width="2.2" opacity="0.8"/>
      <path d="M56 68 Q80 60 104 68 M62 73 Q80 67 98 73" fill="none" stroke="#7a4f28" stroke-width="1.6" opacity="0.7"/>
      <ellipse cx="80" cy="67" rx="42" ry="13" fill="none" stroke="#e0b47a" stroke-width="1.6" opacity="0.6"/>
      <!-- teacup -->
      <path d="M72 56 H90 Q90 66 81 66 Q72 66 72 56 Z" fill="#f3e3c8" stroke="#8a7452" stroke-width="2"/>
      <path d="M90 58 Q96 58 96 61 Q96 64 90 64" fill="none" stroke="#8a7452" stroke-width="2"/>
      <ellipse cx="81" cy="56" rx="9" ry="3" fill="#a85a2a" stroke="#5a2d12" stroke-width="1.6"/>
      <path d="M77 50 Q79 46 77 42 M85 50 Q87 46 85 42" fill="none" stroke="#fff6e4" stroke-width="1.6" opacity="0.55" stroke-linecap="round"/>
    </svg>`,
  },
  {
    id: 'furniture-console-table',
    name: 'Bàn console hành lang',
    category: 'furniture',
    tags: ['ban', 'console', 'hanh lang', 'go', 'keo'],
    layer: 'back',
    anchor: 'floor',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="80" cy="150" rx="66" ry="7" fill="#04161b" opacity="0.45"/>
      <rect x="18" y="72" width="124" height="15" rx="5" fill="#a8713f" stroke="#45280f" stroke-width="2.6"/>
      <path d="M26 77 Q60 74 80 78 Q106 82 134 77" fill="none" stroke="#e0b47a" stroke-width="2" opacity="0.8"/>
      <rect x="26" y="88" width="108" height="24" rx="4" fill="#8f5c34" stroke="#45280f" stroke-width="2.6"/>
      <rect x="32" y="93" width="44" height="14" rx="2.5" fill="#b47c4a" stroke="#45280f" stroke-width="2"/>
      <rect x="84" y="93" width="44" height="14" rx="2.5" fill="#b47c4a" stroke="#45280f" stroke-width="2"/>
      <circle cx="54" cy="100" r="3.6" fill="#e0b25a" stroke="#7a5518" stroke-width="1.6"/>
      <circle cx="106" cy="100" r="3.6" fill="#e0b25a" stroke="#7a5518" stroke-width="1.6"/>
      <path d="M36 112 L30 146 Q30 150 36 150 H44 L46 112 Z M114 112 L114 150 H124 Q130 150 130 146 L124 112 Z" fill="#7a4a2a" stroke="#45280f" stroke-width="2.6"/>
      <path d="M34 118 H43 M118 118 H126" stroke="#c08a5a" stroke-width="2" opacity="0.8"/>
      <path d="M44 138 H116" stroke="#6b3f26" stroke-width="4" stroke-linecap="round"/>
      <!-- table lamp & vase -->
      <path d="M46 54 H68 L64 72 H50 Z" fill="#f3e3c8" stroke="#8a7452" stroke-width="2"/>
      <path d="M46 54 Q57 44 68 54" fill="#ffcf7a" opacity="0.35"/>
      <rect x="55" y="60" width="4" height="12" fill="#d9a441"/>
      <ellipse cx="57" cy="72" rx="9" ry="3" fill="#d9a441" stroke="#7a5518" stroke-width="1.8"/>
      <path d="M96 72 Q96 56 108 56 Q120 56 120 72 Z" fill="#2c6e5a" stroke="#123b30" stroke-width="2"/>
      <path d="M108 56 Q102 44 106 38 M108 56 Q114 44 116 40 M108 56 V40" fill="none" stroke="#5aa890" stroke-width="2" stroke-linecap="round"/>
      <circle cx="106" cy="38" r="3" fill="#c9573f"/><circle cx="116" cy="40" r="3" fill="#e0b25a"/><circle cx="108" cy="40" r="3" fill="#f3e3c8"/>
    </svg>`,
  },
  {
    id: 'furniture-dining-table',
    name: 'Bàn ăn gỗ gia đình',
    category: 'furniture',
    tags: ['ban', 'an', 'go', 'gia dinh', 'dai'],
    layer: 'back',
    anchor: 'floor',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="80" cy="150" rx="68" ry="7" fill="#04161b" opacity="0.45"/>
      <path d="M24 84 L18 146 M136 84 L142 146 M38 86 L36 138 M122 86 L124 138" stroke="#7a4a2a" stroke-width="7" stroke-linecap="round"/>
      <path d="M24 84 L18 146 M136 84 L142 146" stroke="#c08a5a" stroke-width="2" stroke-linecap="round"/>
      <path d="M30 124 H42 M118 124 H130" stroke="#5c3520" stroke-width="4" stroke-linecap="round"/>
      <path d="M14 68 L26 60 H140 L146 68 V82 H14 Z" fill="#b9824c" stroke="#45280f" stroke-width="2.6"/>
      <path d="M14 68 H146" stroke="#edc088" stroke-width="2.4"/>
      <path d="M30 72 Q48 76 66 72 M80 76 Q100 80 120 73 M124 71 Q134 73 140 72" fill="none" stroke="#8f5f30" stroke-width="1.8" opacity="0.7"/>
      <path d="M14 82 V92 H56 V82 M104 82 V92 H146 V82" fill="#8f5c34" stroke="#45280f" stroke-width="2.4"/>
      <!-- table runner -->
      <path d="M60 62 H100 L104 86 H56 Z" fill="#b64a3c" stroke="#6d241b" stroke-width="2"/>
      <path d="M64 70 H96 M62 80 H98" stroke="#e6c27a" stroke-width="2" stroke-dasharray="4 4"/>
      <!-- centerpiece -->
      <ellipse cx="80" cy="60" rx="16" ry="5" fill="#e0b25a" stroke="#7a5518" stroke-width="1.8"/>
      <circle cx="72" cy="56" r="4" fill="#c9573f"/><circle cx="80" cy="53" r="4.4" fill="#e6c27a"/><circle cx="88" cy="56" r="4" fill="#2c6e5a"/>
      <path d="M72 52 Q74 48 72 45 M80 49 Q82 45 80 42 M88 52 Q90 48 88 45" fill="none" stroke="#ffb347" stroke-width="1.8" stroke-linecap="round"/>
      <!-- plates -->
      <ellipse cx="38" cy="72" rx="12" ry="4" fill="#f3e3c8" stroke="#8a7452" stroke-width="1.6"/>
      <ellipse cx="122" cy="72" rx="12" ry="4" fill="#f3e3c8" stroke="#8a7452" stroke-width="1.6"/>
      <!-- candles -->
      <rect x="26" y="50" width="6" height="16" rx="2" fill="#f3e3c8" stroke="#8a7452" stroke-width="1.6"/>
      <path d="M29 44 Q31 48 29 50 Q27 48 29 44 Z" fill="#ffb347"/>
      <rect x="128" y="50" width="6" height="16" rx="2" fill="#f3e3c8" stroke="#8a7452" stroke-width="1.6"/>
      <path d="M131 44 Q133 48 131 50 Q129 48 131 44 Z" fill="#ffb347"/>
    </svg>`,
  },
  {
    id: 'furniture-dining-table-round',
    name: 'Bàn ăn tròn gỗ óc chó',
    category: 'furniture',
    tags: ['ban', 'an', 'tron', 'oc cho', 'pedestal'],
    layer: 'back',
    anchor: 'floor',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="80" cy="150" rx="56" ry="7" fill="#04161b" opacity="0.45"/>
      <path d="M72 88 H88 L92 136 H100 V146 H60 V136 H68 Z" fill="#6b3f26" stroke="#33200f" stroke-width="2.6"/>
      <path d="M76 94 L72 132" stroke="#a06a42" stroke-width="2.4" stroke-linecap="round" opacity="0.8"/>
      <ellipse cx="80" cy="146" rx="34" ry="7" fill="#5c3520" stroke="#33200f" stroke-width="2.4"/>
      <ellipse cx="80" cy="70" rx="62" ry="20" fill="#5c3520" stroke="#2f1a0d" stroke-width="2.5"/>
      <ellipse cx="80" cy="64" rx="62" ry="20" fill="#a8713f" stroke="#2f1a0d" stroke-width="2.6"/>
      <path d="M36 60 Q62 48 86 50 Q112 52 128 62" fill="none" stroke="#e0b47a" stroke-width="2.2" opacity="0.8"/>
      <path d="M46 68 Q72 58 98 60 Q116 62 122 68 M60 74 Q86 66 108 72" fill="none" stroke="#7a4f28" stroke-width="1.8" opacity="0.7"/>
      <ellipse cx="80" cy="64" rx="62" ry="20" fill="none" stroke="#d9a066" stroke-width="1.6" opacity="0.6"/>
      <!-- lazy susan / centerpiece -->
      <ellipse cx="80" cy="62" rx="28" ry="9" fill="#c08a5a" stroke="#5c3520" stroke-width="2"/>
      <path d="M80 58 Q70 48 68 40 Q78 44 80 56 Q82 42 92 38 Q92 50 80 58" fill="#2c6e5a" stroke="#123b30" stroke-width="1.8"/>
      <circle cx="70" cy="40" r="3.4" fill="#c9573f"/><circle cx="90" cy="38" r="3.4" fill="#c9573f"/><circle cx="80" cy="40" r="3.4" fill="#e0b25a"/>
      <!-- plates -->
      <ellipse cx="40" cy="68" rx="12" ry="4.5" fill="#f3e3c8" stroke="#8a7452" stroke-width="1.6"/>
      <ellipse cx="120" cy="68" rx="12" ry="4.5" fill="#f3e3c8" stroke="#8a7452" stroke-width="1.6"/>
      <ellipse cx="80" cy="80" rx="12" ry="4.5" fill="#f3e3c8" stroke="#8a7452" stroke-width="1.6"/>
    </svg>`,
  },
  {
    id: 'furniture-desk-writing',
    name: 'Bàn viết gỗ có hộc tủ',
    category: 'furniture',
    tags: ['ban', 'viet', 'hoc', 'hoc tu', 'go'],
    layer: 'back',
    anchor: 'floor',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="80" cy="150" rx="62" ry="7" fill="#04161b" opacity="0.45"/>
      <rect x="18" y="66" width="124" height="14" rx="5" fill="#b9824c" stroke="#45280f" stroke-width="2.6"/>
      <path d="M26 71 Q58 68 80 72 Q108 76 134 71" fill="none" stroke="#edc088" stroke-width="2" opacity="0.8"/>
      <rect x="22" y="80" width="116" height="10" rx="3" fill="#8f5c34" stroke="#45280f" stroke-width="2.4"/>
      <!-- drawer pedestal right -->
      <rect x="92" y="90" width="46" height="54" rx="3" fill="#a8713f" stroke="#45280f" stroke-width="2.6"/>
      <rect x="98" y="96" width="34" height="13" rx="2.5" fill="#c08a52" stroke="#45280f" stroke-width="2"/>
      <rect x="98" y="113" width="34" height="13" rx="2.5" fill="#c08a52" stroke="#45280f" stroke-width="2"/>
      <rect x="98" y="130" width="34" height="10" rx="2.5" fill="#c08a52" stroke="#45280f" stroke-width="2"/>
      <circle cx="115" cy="102.5" r="3" fill="#e0b25a" stroke="#7a5518" stroke-width="1.4"/>
      <circle cx="115" cy="119.5" r="3" fill="#e0b25a" stroke="#7a5518" stroke-width="1.4"/>
      <circle cx="115" cy="135" r="3" fill="#e0b25a" stroke="#7a5518" stroke-width="1.4"/>
      <!-- left leg -->
      <path d="M24 90 H40 L38 144 H22 Z" fill="#8f5c34" stroke="#45280f" stroke-width="2.6"/>
      <path d="M26 98 H36 M25 136 H39" stroke="#c08a5a" stroke-width="2" opacity="0.8"/>
      <path d="M42 128 H92" stroke="#6b3f26" stroke-width="4" stroke-linecap="round"/>
      <!-- on desk: books, lamp, mug -->
      <rect x="28" y="58" width="34" height="8" rx="2" fill="#2c6e5a" stroke="#123b30" stroke-width="1.8"/>
      <rect x="32" y="51" width="28" height="7" rx="2" fill="#b64a3c" stroke="#5e1e16" stroke-width="1.8"/>
      <path d="M56 51 L60 44 L66 46 L62 53 Z" fill="#f3e3c8" stroke="#8a7452" stroke-width="1.6"/>
      <path d="M70 64 V46 Q70 40 78 40 H90 Q98 40 98 46 Q98 52 90 52 H80" fill="none" stroke="#d9a441" stroke-width="3" stroke-linecap="round"/>
      <path d="M70 46 H80 L84 36 H74 Z" fill="#e0b25a" stroke="#7a5518" stroke-width="2"/>
      <path d="M72 64 H78 L76 56 H68 Z" fill="#ffcf7a" opacity="0.6"/>
      <rect x="104" y="52" width="16" height="14" rx="3" fill="#f3e3c8" stroke="#8a7452" stroke-width="1.8"/>
      <path d="M120 55 Q125 55 125 59 Q125 63 120 63" fill="none" stroke="#8a7452" stroke-width="2"/>
      <path d="M104 59 H120" stroke="#c9573f" stroke-width="3"/>
    </svg>`,
  },
  {
    id: 'furniture-desk-secretary',
    name: 'Bàn viết có kệ trên',
    category: 'furniture',
    tags: ['ban', 'viet', 'ke tren', 'go', 'co dien'],
    layer: 'back',
    anchor: 'floor',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="80" cy="150" rx="54" ry="7" fill="#04161b" opacity="0.45"/>
      <!-- hutch top -->
      <rect x="32" y="24" width="96" height="48" rx="5" fill="#8f5c34" stroke="#3d220d" stroke-width="2.6"/>
      <rect x="40" y="32" width="34" height="32" rx="3" fill="#5c3520" stroke="#3d220d" stroke-width="2"/>
      <rect x="86" y="32" width="34" height="32" rx="3" fill="#5c3520" stroke="#3d220d" stroke-width="2"/>
      <path d="M80 24 V72" stroke="#3d220d" stroke-width="3"/>
      <path d="M44 40 H70 M44 50 H70 M48 36 V58 M54 36 V58 M60 36 V58 M66 36 V58" stroke="#d9a441" stroke-width="2" opacity="0.75"/>
      <rect x="52" y="44" width="10" height="12" rx="2" fill="#b64a3c" stroke="#5e1e16" stroke-width="1.4"/>
      <path d="M92 56 Q98 46 104 56 L102 62 H94 Z" fill="#e0b25a" stroke="#7a5518" stroke-width="1.8"/>
      <path d="M98 46 Q102 40 108 42 M98 46 Q94 40 90 42" fill="none" stroke="#3a8a6a" stroke-width="2.4" stroke-linecap="round"/>
      <circle cx="108" cy="42" r="3" fill="#c9573f"/>
      <!-- slanted desk surface -->
      <path d="M24 76 H136 L128 96 H32 Z" fill="#b9824c" stroke="#3d220d" stroke-width="2.6"/>
      <path d="M34 80 H126" stroke="#edc088" stroke-width="2" opacity="0.8"/>
      <!-- base with drawers -->
      <rect x="34" y="96" width="92" height="44" rx="4" fill="#a8713f" stroke="#3d220d" stroke-width="2.6"/>
      <rect x="42" y="102" width="76" height="13" rx="2.5" fill="#c08a52" stroke="#3d220d" stroke-width="2"/>
      <rect x="42" y="119" width="36" height="15" rx="2.5" fill="#c08a52" stroke="#3d220d" stroke-width="2"/>
      <rect x="82" y="119" width="36" height="15" rx="2.5" fill="#c08a52" stroke="#3d220d" stroke-width="2"/>
      <circle cx="80" cy="108.5" r="3.4" fill="#e0b25a" stroke="#7a5518" stroke-width="1.6"/>
      <circle cx="60" cy="126.5" r="3.2" fill="#e0b25a" stroke="#7a5518" stroke-width="1.6"/>
      <circle cx="100" cy="126.5" r="3.2" fill="#e0b25a" stroke="#7a5518" stroke-width="1.6"/>
      <path d="M40 140 L34 148 H46 L50 140 Z M120 140 L120 148 H132 L126 140 Z" fill="#5c3520" stroke="#3d220d" stroke-width="2.2"/>
      <!-- paper & inkwell on desk -->
      <path d="M52 84 L92 82 L96 90 L56 92 Z" fill="#f6ecd8" stroke="#8a7452" stroke-width="1.6"/>
      <path d="M58 86 H86 M60 89 H80" stroke="#8a7452" stroke-width="1.4"/>
      <rect x="98" y="80" width="10" height="10" rx="2" fill="#2c6e5a" stroke="#123b30" stroke-width="1.6"/>
      <path d="M106 80 L114 70" stroke="#f3e3c8" stroke-width="2" stroke-linecap="round"/>
    </svg>`,
  },
  {
    id: 'furniture-cabinet-nightstand',
    name: 'Tủ đầu giường hai ngăn kéo',
    category: 'furniture',
    tags: ['tu', 'dau giuong', 'ngan keo', 'go', 'nho'],
    layer: 'back',
    anchor: 'floor',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="80" cy="150" rx="46" ry="7" fill="#04161b" opacity="0.45"/>
      <path d="M36 128 L30 146 H42 L46 128 Z M114 128 L114 146 H126 L124 128 Z" fill="#5c3520" stroke="#2f1a0d" stroke-width="2.4"/>
      <path d="M40 116 H120 V128 H40 Z" fill="#7a4a2a" stroke="#3d220d" stroke-width="2.4"/>
      <rect x="34" y="64" width="92" height="8" rx="3" fill="#c9975b" stroke="#3d220d" stroke-width="2.5"/>
      <rect x="38" y="72" width="84" height="46" rx="4" fill="#a8713f" stroke="#3d220d" stroke-width="2.6"/>
      <rect x="46" y="78" width="68" height="16" rx="3" fill="#c08a52" stroke="#3d220d" stroke-width="2"/>
      <rect x="46" y="98" width="68" height="15" rx="3" fill="#c08a52" stroke="#3d220d" stroke-width="2"/>
      <path d="M52 83 H108 M52 103 H108" stroke="#8f5c34" stroke-width="1.5" opacity="0.6"/>
      <circle cx="80" cy="86" r="3.6" fill="#e0b25a" stroke="#7a5518" stroke-width="1.6"/>
      <circle cx="80" cy="105.5" r="3.6" fill="#e0b25a" stroke="#7a5518" stroke-width="1.6"/>
      <!-- lamp -->
      <path d="M52 36 H80 L74 54 H58 Z" fill="#e8c98a" stroke="#8a6a2a" stroke-width="2.2"/>
      <path d="M52 36 Q66 26 80 36" fill="#ffcf7a" opacity="0.35"/>
      <rect x="64" y="54" width="4" height="8" fill="#d9a441"/>
      <ellipse cx="66" cy="63" rx="11" ry="3" fill="#d9a441" stroke="#7a5518" stroke-width="1.8"/>
      <path d="M106 58 H120 Q122 58 122 62 V64 H104 V62 Q104 58 106 58 Z" fill="#b64a3c" stroke="#5e1e16" stroke-width="1.8"/>
      <path d="M108 58 L106 52 L110 50 M114 58 L114 51 L118 51 M119 58 L122 53" fill="none" stroke="#3a8a6a" stroke-width="2" stroke-linecap="round"/>
    </svg>`,
  },
  {
    id: 'furniture-cabinet-shoe',
    name: 'Tủ giày thấp cánh lật',
    category: 'furniture',
    tags: ['tu', 'giay', 'canh lat', 'thap', 'go'],
    layer: 'front',
    anchor: 'floor',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="80" cy="150" rx="62" ry="7" fill="#04161b" opacity="0.45"/>
      <path d="M26 118 L20 146 H32 L36 118 Z M124 118 L124 146 H138 L132 118 Z" fill="#5c3520" stroke="#2d180b" stroke-width="2.4"/>
      <rect x="20" y="62" width="120" height="58" rx="6" fill="#b9824c" stroke="#3d220d" stroke-width="2.6"/>
      <path d="M24 66 H136" stroke="#edc088" stroke-width="2.2" opacity="0.8"/>
      <!-- flip-down panels -->
      <rect x="28" y="70" width="50" height="42" rx="4" fill="#d9a066" stroke="#3d220d" stroke-width="2.2"/>
      <rect x="82" y="70" width="50" height="42" rx="4" fill="#d9a066" stroke="#3d220d" stroke-width="2.2"/>
      <path d="M32 78 Q53 72 74 78 L74 104 Q53 110 32 104 Z" fill="#c08a52" stroke="#5c3818" stroke-width="1.8"/>
      <path d="M86 78 Q107 72 128 78 L128 104 Q107 110 86 104 Z" fill="#c08a52" stroke="#5c3818" stroke-width="1.8"/>
      <path d="M40 88 H68 M40 94 H64 M94 88 H122 M94 94 H118" stroke="#8f5c34" stroke-width="1.6" opacity="0.7"/>
      <circle cx="53" cy="76" r="2.6" fill="#e0b25a"/><circle cx="107" cy="76" r="2.6" fill="#e0b25a"/>
      <!-- top tray with keys/plant -->
      <rect x="22" y="54" width="116" height="9" rx="4" fill="#8f5c34" stroke="#3d220d" stroke-width="2.4"/>
      <path d="M40 54 Q40 42 50 42 Q60 42 60 54 Z" fill="#2c6e5a" stroke="#123b30" stroke-width="2"/>
      <path d="M50 42 Q44 32 46 26 M50 42 Q56 32 58 26 M50 42 V28" fill="none" stroke="#5aa890" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="46" cy="26" r="3" fill="#e0b25a"/><circle cx="58" cy="26" r="3" fill="#c9573f"/>
      <rect x="92" y="44" width="30" height="10" rx="3" fill="#c9573f" stroke="#6d241b" stroke-width="1.8"/>
      <path d="M98 44 Q104 38 110 44 M108 44 Q114 38 120 44" fill="none" stroke="#e6c27a" stroke-width="2"/>
      <!-- shoes peeking -->
      <path d="M44 120 H58 Q58 128 50 128 H42 Q40 124 44 120 Z" fill="#7a4a2a" stroke="#2f1a0d" stroke-width="1.8"/>
      <path d="M104 120 H118 Q118 128 110 128 H100 Q98 124 104 120 Z" fill="#7a4a2a" stroke="#2f1a0d" stroke-width="1.8"/>
    </svg>`,
  },
  {
    id: 'furniture-cabinet-bar',
    name: 'Tủ rượu mini cánh kính',
    category: 'furniture',
    tags: ['tu', 'ruou', 'canh kinh', 'bar', 'go'],
    layer: 'back',
    anchor: 'floor',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="80" cy="150" rx="46" ry="7" fill="#04161b" opacity="0.45"/>
      <path d="M38 130 L34 146 H44 L46 130 Z M114 130 L114 146 H126 L122 130 Z" fill="#5c3520" stroke="#2f1a0d" stroke-width="2.4"/>
      <path d="M44 22 H116 L120 36 H40 Z" fill="#7a4a2a" stroke="#3d220d" stroke-width="2.4"/>
      <rect x="38" y="36" width="84" height="94" rx="5" fill="#3d2414" stroke="#2a1609" stroke-width="2.6"/>
      <!-- glass doors -->
      <rect x="44" y="42" width="34" height="82" rx="3" fill="#1d4a52" stroke="#d9a441" stroke-width="2.4"/>
      <rect x="82" y="42" width="34" height="82" rx="3" fill="#1d4a52" stroke="#d9a441" stroke-width="2.4"/>
      <path d="M48 46 L70 46 L48 74 Z" fill="#8fd0d8" opacity="0.2"/>
      <path d="M86 46 L108 46 L86 74 Z" fill="#8fd0d8" opacity="0.2"/>
      <!-- shelf lines -->
      <path d="M44 68 H78 M82 68 H116 M44 94 H78 M82 94 H116" stroke="#a8713f" stroke-width="3"/>
      <!-- bottles left -->
      <path d="M52 62 V52 Q52 48 55 48 V44 H59 V48 Q62 48 62 52 V62 Z" fill="#2f6a4a" stroke="#12301f" stroke-width="1.6"/>
      <rect x="54" y="54" width="6" height="5" fill="#f3e3c8"/>
      <path d="M66 62 V54 Q66 50 69 50 V47 H72 V50 Q75 50 75 54 V62 Z" fill="#8a3a2a" stroke="#3d150d" stroke-width="1.6"/>
      <!-- glasses left upper shelf -->
      <path d="M54 88 Q54 80 60 80 Q66 80 66 88 Z" fill="#8fd0d8" opacity="0.65" stroke="#d9e8ea" stroke-width="1.4"/>
      <path d="M60 88 V93 M56 93 H64" stroke="#d9e8ea" stroke-width="1.6"/>
      <!-- bottles right -->
      <path d="M90 62 V50 Q90 46 93 46 V42 H96 V46 Q99 46 99 50 V62 Z" fill="#b06a2a" stroke="#4a2a0d" stroke-width="1.6"/>
      <rect x="92" y="53" width="5" height="5" fill="#f3e3c8"/>
      <path d="M104 62 V54 Q104 50 107 50 V47 H110 V50 Q113 50 113 54 V62 Z" fill="#4a6a8a" stroke="#1d2f42" stroke-width="1.6"/>
      <!-- lower shelf decanter -->
      <path d="M96 116 Q96 108 104 108 Q112 108 112 116 Q112 120 104 120 Q96 120 96 116 Z" fill="#d9a441" opacity="0.8" stroke="#f3e3c8" stroke-width="1.4"/>
      <path d="M104 108 V100 H108 V108" fill="none" stroke="#f3e3c8" stroke-width="2"/>
      <!-- handles -->
      <circle cx="74" cy="84" r="2.4" fill="#f0c96a"/><circle cx="86" cy="84" r="2.4" fill="#f0c96a"/>
      <!-- base -->
      <rect x="34" y="126" width="92" height="8" rx="3" fill="#5c3520" stroke="#2a1609" stroke-width="2.4"/>
    </svg>`,
  },
  {
    id: 'furniture-sideboard-walnut',
    name: 'Tủ sideboard gỗ óc chó',
    category: 'furniture',
    tags: ['tu', 'sideboard', 'oc cho', 'phong an', 'go'],
    layer: 'back',
    anchor: 'floor',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="80" cy="150" rx="68" ry="7" fill="#04161b" opacity="0.45"/>
      <path d="M26 118 L20 146 M134 118 L140 146 M40 120 L38 138 M120 120 L122 138" stroke="#d9a441" stroke-width="5" stroke-linecap="round"/>
      <path d="M26 118 L20 146 M134 118 L140 146" stroke="#fbe2a4" stroke-width="1.5" stroke-linecap="round"/>
      <rect x="12" y="58" width="136" height="10" rx="4" fill="#8f5c34" stroke="#33200f" stroke-width="2.6"/>
      <path d="M20 63 Q60 60 80 64 Q112 67 140 62" fill="none" stroke="#d9a066" stroke-width="2" opacity="0.8"/>
      <rect x="16" y="68" width="128" height="52" rx="5" fill="#7a4a2a" stroke="#33200f" stroke-width="2.6"/>
      <!-- three slatted doors -->
      <rect x="22" y="74" width="36" height="40" rx="3" fill="#9c6438" stroke="#33200f" stroke-width="2"/>
      <rect x="62" y="74" width="36" height="40" rx="3" fill="#9c6438" stroke="#33200f" stroke-width="2"/>
      <rect x="102" y="74" width="36" height="40" rx="3" fill="#9c6438" stroke="#33200f" stroke-width="2"/>
      <path d="M28 78 V110 M34 78 V110 M40 78 V110 M46 78 V110 M52 78 V110" stroke="#5c3818" stroke-width="1.6" opacity="0.8"/>
      <path d="M68 78 V110 M74 78 V110 M80 78 V110 M86 78 V110 M92 78 V110" stroke="#5c3818" stroke-width="1.6" opacity="0.8"/>
      <path d="M108 78 V110 M114 78 V110 M120 78 V110 M126 78 V110 M132 78 V110" stroke="#5c3818" stroke-width="1.6" opacity="0.8"/>
      <circle cx="56" cy="94" r="2.8" fill="#f0c96a"/><circle cx="66" cy="94" r="2.8" fill="#f0c96a"/><circle cx="96" cy="94" r="2.8" fill="#f0c96a"/><circle cx="106" cy="94" r="2.8" fill="#f0c96a"/>
      <!-- decor on top -->
      <path d="M36 58 Q36 42 46 42 Q56 42 56 58 Z" fill="#2c6e5a" stroke="#123b30" stroke-width="2"/>
      <path d="M46 42 Q42 32 44 26 M46 42 Q52 32 54 26 M46 42 V28" fill="none" stroke="#5aa890" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="44" cy="26" r="3" fill="#e0b25a"/><circle cx="54" cy="26" r="3" fill="#c9573f"/>
      <ellipse cx="104" cy="54" rx="20" ry="5" fill="#e0b25a" stroke="#7a5518" stroke-width="2"/>
      <circle cx="96" cy="50" r="4.4" fill="#c9573f"/><circle cx="105" cy="48" r="4.6" fill="#e6c27a"/><circle cx="113" cy="50" r="4.4" fill="#b64a3c"/>
      <rect x="64" y="46" width="22" height="12" rx="2" fill="#f3e3c8" stroke="#8a7452" stroke-width="1.8"/>
      <path d="M68 50 H82 M68 54 H78" stroke="#8a7452" stroke-width="1.4"/>
    </svg>`,
  },
  {
    id: 'furniture-sideboard-cane',
    name: 'Tủ sideboard cánh mây',
    category: 'furniture',
    tags: ['tu', 'sideboard', 'canh may', 'moc', 'sang'],
    layer: 'back',
    anchor: 'floor',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="80" cy="150" rx="66" ry="7" fill="#04161b" opacity="0.45"/>
      <path d="M28 112 L20 146 M132 112 L140 146 M42 114 L40 136 M118 114 L120 136" stroke="#b9824c" stroke-width="6" stroke-linecap="round"/>
      <path d="M28 112 L20 146 M132 112 L140 146" stroke="#edc088" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M14 62 L24 54 H136 L146 62 V76 H14 Z" fill="#d9a066" stroke="#5c3a1a" stroke-width="2.6"/>
      <path d="M22 60 H138" stroke="#f6d9a8" stroke-width="2.2" opacity="0.8"/>
      <rect x="18" y="76" width="124" height="40" rx="4" fill="#b9824c" stroke="#5c3a1a" stroke-width="2.6"/>
      <!-- cane doors -->
      <rect x="24" y="81" width="36" height="30" rx="3" fill="#e6c896" stroke="#7a5228" stroke-width="2"/>
      <rect x="62" y="81" width="36" height="30" rx="3" fill="#e6c896" stroke="#7a5228" stroke-width="2"/>
      <rect x="100" y="81" width="36" height="30" rx="3" fill="#e6c896" stroke="#7a5228" stroke-width="2"/>
      <path d="M28 85 L56 107 M28 93 L52 110 M28 101 L40 110 M36 85 L56 99 M44 85 L56 93 M32 110 L56 89 M40 110 L56 96 M48 110 L56 103 M66 85 L94 107 M66 93 L90 110 M66 101 L78 110 M74 85 L94 99 M82 85 L94 93 M70 110 L94 89 M78 110 L94 96 M86 110 L94 103 M104 85 L132 107 M104 93 L128 110 M104 101 L116 110 M112 85 L132 99 M120 85 L132 93 M108 110 L132 89 M116 110 L132 96 M124 110 L132 103" stroke="#b9824c" stroke-width="1.4" opacity="0.85"/>
      <circle cx="57" cy="96" r="2.6" fill="#d9a441"/><circle cx="65" cy="96" r="2.6" fill="#d9a441"/><circle cx="95" cy="96" r="2.6" fill="#d9a441"/><circle cx="103" cy="96" r="2.6" fill="#d9a441"/>
      <!-- decor -->
      <path d="M46 54 V40 Q46 36 50 34 L52 30 H56 L54 36 Q58 38 58 42 V54 Z" fill="#2c6e5a" stroke="#123b30" stroke-width="2"/>
      <path d="M60 54 Q66 42 74 44 Q82 46 82 54 Z" fill="#e0b25a" stroke="#7a5518" stroke-width="2"/>
      <path d="M74 44 Q82 34 92 36 Q96 40 92 46" fill="none" stroke="#3a8a6a" stroke-width="2.4" stroke-linecap="round"/>
      <circle cx="92" cy="37" r="3.4" fill="#c9573f"/>
      <rect x="100" y="44" width="24" height="9" rx="2" fill="#b64a3c" stroke="#6d241b" stroke-width="1.8"/>
      <rect x="103" y="38" width="20" height="7" rx="2" fill="#f3e3c8" stroke="#8a7452" stroke-width="1.8"/>
    </svg>`,
  },
  {
    id: 'furniture-wardrobe-antique',
    name: 'Tủ quần áo gỗ cổ điển',
    category: 'furniture',
    tags: ['tu', 'quan ao', 'co dien', 'go', 'cao'],
    layer: 'back',
    anchor: 'floor',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="80" cy="150" rx="48" ry="7" fill="#04161b" opacity="0.45"/>
      <path d="M34 132 L28 148 H44 L46 132 Z M114 132 L114 148 H130 L124 132 Z" fill="#4a2a14" stroke="#26140a" stroke-width="2.4"/>
      <!-- arched cornice -->
      <path d="M26 32 Q80 14 134 32 L132 42 H28 Z" fill="#8f5c34" stroke="#33200f" stroke-width="2.6"/>
      <path d="M34 32 Q80 18 126 32" fill="none" stroke="#d9a066" stroke-width="2" opacity="0.8"/>
      <circle cx="80" cy="24" r="4.4" fill="#d9a441" stroke="#7a5518" stroke-width="1.8"/>
      <!-- body -->
      <rect x="32" y="42" width="96" height="92" rx="5" fill="#7a4a2a" stroke="#33200f" stroke-width="2.6"/>
      <rect x="38" y="48" width="40" height="62" rx="4" fill="#9c6438" stroke="#33200f" stroke-width="2.2"/>
      <rect x="82" y="48" width="40" height="62" rx="4" fill="#9c6438" stroke="#33200f" stroke-width="2.2"/>
      <path d="M44 54 Q58 48 72 54 V84 Q58 92 44 84 Z" fill="#8a5630" stroke="#33200f" stroke-width="1.8"/>
      <path d="M88 54 Q102 48 116 54 V84 Q102 92 88 84 Z" fill="#8a5630" stroke="#33200f" stroke-width="1.8"/>
      <path d="M50 60 Q58 56 66 60 M50 72 Q58 68 66 72 M94 60 Q102 56 110 60 M94 72 Q102 68 110 72" fill="none" stroke="#c08a5a" stroke-width="1.8" opacity="0.8"/>
      <circle cx="76" cy="82" r="3" fill="#f0c96a" stroke="#7a5518" stroke-width="1.4"/>
      <circle cx="84" cy="82" r="3" fill="#f0c96a" stroke="#7a5518" stroke-width="1.4"/>
      <!-- bottom drawer -->
      <rect x="38" y="114" width="84" height="14" rx="3" fill="#8a5630" stroke="#33200f" stroke-width="2.2"/>
      <circle cx="70" cy="121" r="3.2" fill="#d9a441" stroke="#7a5518" stroke-width="1.4"/>
      <circle cx="90" cy="121" r="3.2" fill="#d9a441" stroke="#7a5518" stroke-width="1.4"/>
      <!-- hat box on top -->
      <rect x="94" y="16" width="24" height="12" rx="3" fill="#b64a3c" stroke="#6d241b" stroke-width="2" transform="rotate(8 106 22)"/>
      <path d="M96 22 H118" stroke="#e6c27a" stroke-width="2" transform="rotate(8 106 22)"/>
      <path d="M48 28 Q60 14 72 28" fill="none" stroke="#2c6e5a" stroke-width="3" stroke-linecap="round"/>
      <circle cx="60" cy="19" r="3.4" fill="#e0b25a"/>
    </svg>`,
  },
  {
    id: 'furniture-wardrobe-armoire',
    name: 'Tủ áo gương lớn',
    category: 'furniture',
    tags: ['tu', 'ao', 'guong', 'kem', 'co dien'],
    layer: 'back',
    anchor: 'floor',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="80" cy="150" rx="48" ry="7" fill="#04161b" opacity="0.45"/>
      <!-- curved feet -->
      <path d="M32 130 Q26 142 32 148 H44 Q42 138 46 130 Z M128 130 Q134 142 128 148 H116 Q118 138 114 130 Z" fill="#7a5a3a" stroke="#3a2810" stroke-width="2.4"/>
      <path d="M28 26 H132 L138 38 H22 Z" fill="#c9a878" stroke="#5c4224" stroke-width="2.6"/>
      <path d="M32 32 H128" stroke="#f6e6c8" stroke-width="2.4" opacity="0.8"/>
      <rect x="28" y="38" width="104" height="94" rx="6" fill="#e3d0ac" stroke="#5c4224" stroke-width="2.6"/>
      <path d="M34 44 H126" stroke="#fff6e4" stroke-width="2" opacity="0.7"/>
      <!-- left mirrored door -->
      <rect x="34" y="46" width="44" height="78" rx="4" fill="#c9a878" stroke="#5c4224" stroke-width="2.2"/>
      <path d="M42 54 Q56 42 70 54 V102 Q70 116 56 118 Q42 116 42 102 Z" fill="#2a6470" stroke="#d9a441" stroke-width="2.4"/>
      <path d="M48 60 L64 52 V78 L48 92 Z" fill="#8fd0d8" opacity="0.25"/>
      <path d="M48 100 Q52 108 58 112" fill="none" stroke="#8fd0d8" stroke-width="2" opacity="0.4"/>
      <!-- right door with panels -->
      <rect x="82" y="46" width="44" height="78" rx="4" fill="#d9c29a" stroke="#5c4224" stroke-width="2.2"/>
      <path d="M88 54 Q104 48 120 54 V82 Q104 88 88 82 Z" fill="#c9a878" stroke="#5c4224" stroke-width="1.8"/>
      <path d="M88 90 Q104 96 120 90 V112 Q104 120 88 112 Z" fill="#c9a878" stroke="#5c4224" stroke-width="1.8"/>
      <path d="M94 62 Q104 58 114 62 M94 70 Q104 66 114 70 M94 100 Q104 96 114 100" fill="none" stroke="#f6e6c8" stroke-width="1.8" opacity="0.8"/>
      <circle cx="78" cy="84" r="3.2" fill="#d9a441" stroke="#7a5518" stroke-width="1.4"/>
      <circle cx="84" cy="84" r="3.2" fill="#d9a441" stroke="#7a5518" stroke-width="1.4"/>
      <!-- wreath on top -->
      <circle cx="80" cy="18" r="9" fill="none" stroke="#2c6e5a" stroke-width="5"/>
      <circle cx="73" cy="12" r="2.4" fill="#c9573f"/><circle cx="88" cy="13" r="2.4" fill="#c9573f"/><circle cx="80" cy="10" r="2.4" fill="#e0b25a"/>
      <path d="M76 26 L72 32 L78 30 Z M84 26 L88 32 L82 30 Z" fill="#b64a3c"/>
    </svg>`,
  },
  {
    id: 'furniture-bookcase-tall',
    name: 'Kệ sách cao năm tầng',
    category: 'furniture',
    tags: ['ke', 'sach', 'cao', 'go', 'nam tang'],
    layer: 'back',
    anchor: 'floor',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="80" cy="150" rx="48" ry="7" fill="#04161b" opacity="0.45"/>
      <rect x="34" y="16" width="92" height="124" rx="4" fill="#5c3818" stroke="#2a1609" stroke-width="2.6"/>
      <rect x="40" y="22" width="80" height="112" fill="#3a2412"/>
      <!-- shelves -->
      <path d="M40 44 H120 M40 66 H120 M40 88 H120 M40 110 H120" stroke="#a8713f" stroke-width="4"/>
      <rect x="30" y="138" width="100" height="8" rx="3" fill="#7a4a2a" stroke="#2a1609" stroke-width="2.4"/>
      <path d="M38 140 V146 M122 140 V146" stroke="#2a1609" stroke-width="3"/>
      <!-- row 1 books -->
      <rect x="44" y="26" width="7" height="17" fill="#b64a3c"/><rect x="52" y="24" width="8" height="19" fill="#e0b25a"/><rect x="61" y="27" width="6" height="16" fill="#2c6e5a"/><rect x="68" y="25" width="7" height="18" fill="#f3e3c8"/><rect x="76" y="28" width="6" height="15" fill="#8a3a4a"/>
      <path d="M84 42 L108 34 L110 39 L86 44 Z" fill="#2c6e5a"/><path d="M86 37 L106 31" stroke="#e0b25a" stroke-width="1.6"/>
      <circle cx="112" cy="36" r="6" fill="#d9a441" stroke="#7a5518" stroke-width="1.6"/><path d="M107 34 Q112 30 117 34" fill="none" stroke="#7a5518" stroke-width="1.4"/>
      <!-- row 2 books -->
      <rect x="44" y="49" width="8" height="16" fill="#e6c27a"/><rect x="53" y="47" width="6" height="18" fill="#c9573f"/><rect x="60" y="50" width="7" height="15" fill="#4a6a8a"/><rect x="68" y="48" width="6" height="17" fill="#2c6e5a"/><rect x="75" y="51" width="8" height="14" fill="#f3e3c8"/>
      <!-- plant -->
      <path d="M96 64 Q96 54 106 54 Q116 54 116 64 Z" fill="#b64a3c" stroke="#5e1e16" stroke-width="1.8"/>
      <path d="M106 54 Q100 46 102 40 M106 54 Q112 46 112 40 M106 54 V42" fill="none" stroke="#3a8a6a" stroke-width="2.4" stroke-linecap="round"/>
      <!-- row 3 books -->
      <rect x="44" y="72" width="6" height="15" fill="#7a4a2a"/><rect x="51" y="70" width="8" height="17" fill="#2c6e5a"/><rect x="60" y="73" width="6" height="14" fill="#e0b25a"/><rect x="67" y="71" width="7" height="16" fill="#b64a3c"/><rect x="75" y="74" width="6" height="13" fill="#f3e3c8"/><rect x="82" y="72" width="8" height="15" fill="#4a6a8a"/><rect x="91" y="70" width="6" height="17" fill="#8a3a4a"/>
      <path d="M102 82 L112 86 L110 87 L100 83 Z" fill="#e0b25a"/>
      <!-- row 4: horizontal stack + books -->
      <rect x="44" y="96" width="26" height="6" rx="1.5" fill="#b64a3c"/><rect x="47" y="92" width="22" height="5" rx="1.5" fill="#f3e3c8"/><rect x="46" y="89" width="18" height="4" rx="1.5" fill="#2c6e5a"/>
      <rect x="78" y="92" width="7" height="17" fill="#e0b25a"/><rect x="86" y="94" width="6" height="15" fill="#8a3a4a"/><rect x="93" y="93" width="8" height="16" fill="#2c6e5a"/><rect x="102" y="95" width="6" height="14" fill="#c9573f"/>
      <!-- bottom: baskets -->
      <rect x="44" y="114" width="32" height="20" rx="3" fill="#d9b072" stroke="#7a5228" stroke-width="2"/>
      <path d="M50 114 V134 M58 114 V134 M66 114 V134 M44 124 H76" stroke="#a67c42" stroke-width="1.6"/>
      <rect x="84" y="114" width="32" height="20" rx="3" fill="#d9b072" stroke="#7a5228" stroke-width="2"/>
      <path d="M90 114 V134 M98 114 V134 M106 114 V134 M84 124 H116" stroke="#a67c42" stroke-width="1.6"/>
    </svg>`,
  },
  {
    id: 'furniture-bookcase-low',
    name: 'Kệ sách thấp ô vuông',
    category: 'furniture',
    tags: ['ke', 'sach', 'thap', 'o vuong', 'go'],
    layer: 'back',
    anchor: 'floor',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="80" cy="150" rx="62" ry="7" fill="#04161b" opacity="0.45"/>
      <rect x="16" y="56" width="128" height="76" rx="5" fill="#a8713f" stroke="#3d220d" stroke-width="2.6"/>
      <path d="M20 60 H140" stroke="#e0b47a" stroke-width="2" opacity="0.8"/>
      <!-- cubbies -->
      <rect x="24" y="64" width="34" height="28" rx="2" fill="#3a2412" stroke="#3d220d" stroke-width="2"/>
      <rect x="63" y="64" width="34" height="28" rx="2" fill="#3a2412" stroke="#3d220d" stroke-width="2"/>
      <rect x="102" y="64" width="34" height="28" rx="2" fill="#3a2412" stroke="#3d220d" stroke-width="2"/>
      <rect x="24" y="96" width="34" height="28" rx="2" fill="#3a2412" stroke="#3d220d" stroke-width="2"/>
      <rect x="63" y="96" width="34" height="28" rx="2" fill="#3a2412" stroke="#3d220d" stroke-width="2"/>
      <rect x="102" y="96" width="34" height="28" rx="2" fill="#3a2412" stroke="#3d220d" stroke-width="2"/>
      <!-- top-left books -->
      <rect x="28" y="68" width="6" height="24" fill="#b64a3c"/><rect x="35" y="70" width="5" height="22" fill="#e0b25a"/><rect x="41" y="67" width="6" height="25" fill="#2c6e5a"/><rect x="48" y="71" width="5" height="21" fill="#f3e3c8"/>
      <!-- top-mid: plant -->
      <path d="M74 92 Q74 82 80 82 Q86 82 86 92 Z" fill="#2c6e5a" stroke="#123b30" stroke-width="1.8"/>
      <path d="M80 82 Q72 74 74 68 M80 82 Q80 72 80 66 M80 82 Q88 74 86 68" fill="none" stroke="#5aa890" stroke-width="2.2" stroke-linecap="round"/>
      <!-- top-right: basket -->
      <rect x="108" y="72" width="22" height="20" rx="3" fill="#d9b072" stroke="#7a5228" stroke-width="2"/>
      <path d="M113 72 V92 M119 72 V92 M125 72 V92 M108 82 H130" stroke="#a67c42" stroke-width="1.6"/>
      <!-- bottom-left: horizontal books -->
      <rect x="28" y="114" width="26" height="7" rx="1.5" fill="#2c6e5a"/><rect x="31" y="108" width="22" height="6" rx="1.5" fill="#e0b25a"/>
      <path d="M34 118 H48 M35 111 H48" stroke="#f3e3c8" stroke-width="1.4" opacity="0.7"/>
      <!-- bottom-mid: books -->
      <rect x="67" y="100" width="6" height="24" fill="#e6c27a"/><rect x="74" y="102" width="5" height="22" fill="#8a3a4a"/><rect x="80" y="99" width="6" height="25" fill="#2c6e5a"/><rect x="87" y="103" width="5" height="21" fill="#c9573f"/>
      <!-- bottom-right: radio/box -->
      <rect x="108" y="104" width="22" height="16" rx="3" fill="#e6c27a" stroke="#7a5518" stroke-width="2"/>
      <circle cx="115" cy="112" r="4" fill="#3a2412"/><circle cx="124" cy="112" r="4" fill="#3a2412"/><path d="M108 104 L112 96" stroke="#7a5518" stroke-width="2" stroke-linecap="round"/>
      <!-- legs -->
      <path d="M22 132 L16 148 H28 L32 132 Z M138 132 L132 148 H144 L140 132 Z" fill="#7a4a2a" stroke="#3d220d" stroke-width="2.4"/>
      <!-- top decor: vase + books -->
      <rect x="40" y="44" width="30" height="6" rx="2" fill="#b64a3c" stroke="#5e1e16" stroke-width="1.8"/>
      <rect x="44" y="38" width="24" height="6" rx="2" fill="#f3e3c8" stroke="#8a7452" stroke-width="1.8"/>
      <path d="M98 56 Q96 44 102 40 Q108 44 106 56 Z" fill="#d9a441" stroke="#7a5518" stroke-width="1.8"/>
      <path d="M102 40 Q96 32 98 26 M102 40 Q108 32 108 26" fill="none" stroke="#3a8a6a" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="98" cy="26" r="3" fill="#c9573f"/><circle cx="108" cy="26" r="3" fill="#e0b25a"/>
    </svg>`,
  },
  {
    id: 'furniture-shelf-ladder',
    name: 'Kệ thang tựa tường',
    category: 'furniture',
    tags: ['ke', 'thang', 'tua tuong', 'go', 'thap'],
    layer: 'back',
    anchor: 'floor',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="80" cy="150" rx="46" ry="6" fill="#04161b" opacity="0.45"/>
      <!-- ladder rails -->
      <path d="M34 138 L64 20 M96 138 L118 20" stroke="#a8713f" stroke-width="7" stroke-linecap="round"/>
      <path d="M34 138 L64 20 M96 138 L118 20" stroke="#e0b47a" stroke-width="2" stroke-linecap="round"/>
      <path d="M30 148 L38 140 M92 140 L100 148" stroke="#8f5c34" stroke-width="6" stroke-linecap="round"/>
      <!-- shelves (angled planks) -->
      <path d="M46 118 L124 108 L126 116 L48 126 Z" fill="#c9975b" stroke="#5c3a1a" stroke-width="2.4"/>
      <path d="M54 90 L116 82 L118 90 L56 98 Z" fill="#c9975b" stroke="#5c3a1a" stroke-width="2.4"/>
      <path d="M64 62 L110 56 L112 64 L66 70 Z" fill="#c9975b" stroke="#5c3a1a" stroke-width="2.4"/>
      <path d="M52 114 L120 105 M60 87 L112 80 M70 59 L106 54" stroke="#f0d09c" stroke-width="1.8" opacity="0.8"/>
      <!-- bottom shelf: basket + books -->
      <rect x="58" y="100" width="26" height="18" rx="3" fill="#d9b072" stroke="#7a5228" stroke-width="2"/>
      <path d="M65 100 V118 M73 100 V118 M81 100 V118 M58 109 H84" stroke="#a67c42" stroke-width="1.6"/>
      <rect x="90" y="86" width="7" height="24" fill="#b64a3c" transform="rotate(-7 93 98)"/>
      <rect x="98" y="84" width="6" height="26" fill="#2c6e5a" transform="rotate(-7 101 97)"/>
      <rect x="105" y="86" width="7" height="23" fill="#e0b25a" transform="rotate(-7 108 97)"/>
      <!-- middle shelf decor -->
      <path d="M68 90 Q68 76 76 76 Q84 76 84 90 Z" fill="#b64a3c" stroke="#5e1e16" stroke-width="2"/>
      <path d="M76 76 Q70 66 72 60 M76 76 Q82 66 82 60" fill="none" stroke="#3a8a6a" stroke-width="2.4" stroke-linecap="round"/>
      <rect x="92" y="70" width="18" height="14" rx="2" fill="#f3e3c8" stroke="#8a7452" stroke-width="1.8" transform="rotate(-7 101 77)"/>
      <rect x="94" y="66" width="14" height="6" rx="1.5" fill="#4a6a8a" transform="rotate(-7 101 69)"/>
      <!-- top shelf: candle + trailing plant -->
      <rect x="76" y="46" width="7" height="14" rx="2" fill="#f3e3c8" stroke="#8a7452" stroke-width="1.6" transform="rotate(-7 80 53)"/>
      <path d="M80 44 Q82 40 80 36 Q84 40 82 44 Z" fill="#ffb347"/>
      <path d="M92 56 Q94 46 100 48 Q106 50 104 58 Z" fill="#2c6e5a" stroke="#123b30" stroke-width="1.8"/>
      <path d="M104 56 Q110 62 108 70 M100 58 Q98 66 100 72" fill="none" stroke="#5aa890" stroke-width="2" stroke-linecap="round"/>
    </svg>`,
  },
  {
    id: 'furniture-shelf-wall',
    name: 'Kệ treo tường có móc',
    category: 'furniture',
    tags: ['ke', 'treo tuong', 'moc', 'go', 'gon'],
    layer: 'back',
    anchor: 'floor',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="80" cy="150" rx="58" ry="6" fill="#04161b" opacity="0.35"/>
      <!-- upper shelf -->
      <rect x="26" y="42" width="108" height="9" rx="3" fill="#c9975b" stroke="#5c3a1a" stroke-width="2.4"/>
      <path d="M34 46 H126" stroke="#f0d09c" stroke-width="1.8" opacity="0.8"/>
      <!-- upper shelf items: books, plant, jar -->
      <rect x="36" y="20" width="7" height="22" fill="#b64a3c"/><rect x="44" y="18" width="8" height="24" fill="#e0b25a"/><rect x="53" y="22" width="6" height="20" fill="#2c6e5a"/><rect x="60" y="19" width="7" height="23" fill="#f3e3c8"/>
      <path d="M78 42 Q78 32 86 32 Q94 32 94 42 Z" fill="#2c6e5a" stroke="#123b30" stroke-width="1.8"/>
      <path d="M86 32 Q80 24 82 18 M86 32 Q90 24 92 18" fill="none" stroke="#5aa890" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="82" cy="18" r="3" fill="#c9573f"/><circle cx="92" cy="18" r="3" fill="#e0b25a"/>
      <rect x="104" y="26" width="20" height="16" rx="3" fill="#e6c27a" stroke="#7a5518" stroke-width="2"/>
      <path d="M106 30 H122" stroke="#b64a3c" stroke-width="3"/>
      <!-- brackets -->
      <path d="M40 51 V62 M120 51 V62" stroke="#7a4a2a" stroke-width="4" stroke-linecap="round"/>
      <path d="M40 58 Q52 58 56 51 M120 58 Q108 58 104 51" fill="none" stroke="#7a4a2a" stroke-width="3" stroke-linecap="round"/>
      <!-- lower rail with pegs -->
      <rect x="30" y="92" width="100" height="10" rx="3" fill="#b9824c" stroke="#5c3a1a" stroke-width="2.4"/>
      <path d="M38 97 H122" stroke="#edc088" stroke-width="1.8" opacity="0.8"/>
      <circle cx="46" cy="102" r="4" fill="#8f5c34" stroke="#3d220d" stroke-width="1.6"/>
      <circle cx="80" cy="102" r="4" fill="#8f5c34" stroke="#3d220d" stroke-width="1.6"/>
      <circle cx="114" cy="102" r="4" fill="#8f5c34" stroke="#3d220d" stroke-width="1.6"/>
      <!-- hanging mug, garland, hat -->
      <path d="M46 106 V118" stroke="#e0b25a" stroke-width="2.4"/>
      <path d="M38 118 H54 V132 Q54 138 46 138 Q38 138 38 132 Z" fill="#f3e3c8" stroke="#8a7452" stroke-width="2"/>
      <path d="M54 122 Q60 122 60 127 Q60 132 54 132" fill="none" stroke="#8a7452" stroke-width="2"/>
      <path d="M38 126 H54" stroke="#c9573f" stroke-width="3"/>
      <path d="M80 106 V116" stroke="#e0b25a" stroke-width="2.4"/>
      <path d="M80 116 Q72 110 66 114 Q72 122 80 118 Q88 122 94 114 Q88 110 80 116" fill="#2c6e5a" stroke="#123b30" stroke-width="1.8"/>
      <circle cx="80" cy="118" r="3" fill="#c9573f"/>
      <path d="M114 106 V116" stroke="#e0b25a" stroke-width="2.4"/>
      <path d="M104 126 Q114 116 124 126 Z" fill="#b64a3c" stroke="#6d241b" stroke-width="2"/>
      <path d="M102 126 H126" stroke="#f3e3c8" stroke-width="4" stroke-linecap="round"/>
      <circle cx="114" cy="118" r="3" fill="#f3e3c8"/>
      <!-- lower ledge -->
      <rect x="40" y="142" width="80" height="7" rx="3" fill="#a8713f" stroke="#5c3a1a" stroke-width="2.2"/>
    </svg>`,
  },
  {
    id: 'furniture-room-divider',
    name: 'Vách ngăn phòng gấp ba',
    category: 'furniture',
    tags: ['vach', 'ngan phong', 'gap ba', 'go', 'man'],
    layer: 'back',
    anchor: 'floor',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="80" cy="150" rx="70" ry="7" fill="#04161b" opacity="0.45"/>
      <!-- left panel slightly angled -->
      <path d="M14 44 L52 36 V136 L14 144 Z" fill="#8f5c34" stroke="#3d220d" stroke-width="2.6"/>
      <path d="M21 52 L46 46 V126 L21 132 Z" fill="#2c6e5a" stroke="#123b30" stroke-width="2"/>
      <path d="M26 58 L42 54 V70 L26 74 Z M26 108 L42 104 V120 L26 124 Z" fill="#1f5a4a" opacity="0.7"/>
      <path d="M33 60 V120 M30 80 L38 76" stroke="#e0b25a" stroke-width="1.8" opacity="0.7"/>
      <!-- center panel -->
      <path d="M52 36 L108 36 V136 L52 136 Z" fill="#a8713f" stroke="#3d220d" stroke-width="2.6"/>
      <path d="M59 46 L101 46 V82 Q80 96 59 82 Z" fill="#f1e4cc" stroke="#8a7452" stroke-width="2"/>
      <path d="M59 96 L101 96 V126 H59 Z" fill="#b64a3c" stroke="#6d241b" stroke-width="2"/>
      <path d="M66 52 Q72 56 78 52 M82 52 Q88 56 94 52 M66 64 Q72 68 78 64 M82 64 Q88 68 94 64" fill="none" stroke="#c9b08a" stroke-width="1.8"/>
      <path d="M80 104 Q70 112 72 122 Q80 128 88 122 Q90 112 80 104 Z" fill="#e0b25a" stroke="#7a5518" stroke-width="1.8"/>
      <circle cx="80" cy="46" r="3.4" fill="#d9a441"/>
      <!-- right panel slightly angled -->
      <path d="M108 36 L146 44 V144 L108 136 Z" fill="#8f5c34" stroke="#3d220d" stroke-width="2.6"/>
      <path d="M114 46 L139 52 V132 L114 126 Z" fill="#2c6e5a" stroke="#123b30" stroke-width="2"/>
      <path d="M118 54 L135 58 V74 L118 70 Z M118 104 L135 108 V124 L118 120 Z" fill="#1f5a4a" opacity="0.7"/>
      <path d="M127 60 V120 M122 78 L132 82" stroke="#e0b25a" stroke-width="1.8" opacity="0.7"/>
      <!-- hinges -->
      <path d="M52 54 H56 M52 84 H56 M52 114 H56 M104 54 H108 M104 84 H108 M104 114 H108" stroke="#f0c96a" stroke-width="3.4" stroke-linecap="round"/>
      <path d="M15 142 H19 M142 142 H146" stroke="#3d220d" stroke-width="4" stroke-linecap="round"/>
    </svg>`,
  },
  {
    id: 'furniture-floor-mirror',
    name: 'Gương soi đứng khung gỗ',
    category: 'furniture',
    tags: ['guong', 'soi dung', 'khung go', 'vang', 'cao'],
    layer: 'back',
    anchor: 'floor',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="80" cy="150" rx="44" ry="7" fill="#04161b" opacity="0.45"/>
      <!-- stand legs -->
      <path d="M44 134 Q34 142 26 146 M116 134 Q126 142 134 146" stroke="#d9a441" stroke-width="5" stroke-linecap="round"/>
      <path d="M54 132 L48 146 H58 L62 132 Z M106 132 L106 146 H116 L112 132 Z" fill="#b9824c" stroke="#7a5518" stroke-width="2"/>
      <!-- frame -->
      <path d="M42 132 V52 Q42 18 80 18 Q118 18 118 52 V132 Z" fill="#d9a441" stroke="#7a5518" stroke-width="2.6"/>
      <path d="M48 52 Q48 24 80 24 Q112 24 112 52 V126 Z" fill="#c18f2c" stroke="#7a5518" stroke-width="2"/>
      <path d="M54 52 Q54 30 80 30 Q106 30 106 52 V122 H54 Z" fill="#2a6470" stroke="#7a5518" stroke-width="2"/>
      <!-- reflection -->
      <path d="M60 52 Q60 36 80 36 Q100 36 100 52 V80 L60 116 Z" fill="#8fd0d8" opacity="0.3"/>
      <path d="M62 92 L86 68 L86 80 L62 104 Z" fill="#d8f0f4" opacity="0.25"/>
      <path d="M58 112 Q80 88 102 100 V122 H58 Z" fill="#123b42" opacity="0.5"/>
      <!-- reflected garland glints -->
      <path d="M66 46 Q74 54 82 46 Q90 54 98 46" fill="none" stroke="#ffcf7a" stroke-width="2" opacity="0.7"/>
      <circle cx="74" cy="50" r="2" fill="#ffb347"/><circle cx="86" cy="50" r="2" fill="#c9573f"/><circle cx="96" cy="48" r="2" fill="#e0b25a"/>
      <circle cx="60" cy="38" r="1.8" fill="#ffb347"/><circle cx="100" cy="38" r="1.8" fill="#ffb347"/>
      <!-- top crest -->
      <path d="M72 20 Q80 10 88 20" fill="none" stroke="#f0c96a" stroke-width="3" stroke-linecap="round"/>
      <circle cx="80" cy="12" r="4" fill="#d9a441" stroke="#7a5518" stroke-width="1.6"/>
      <path d="M46 126 H114" stroke="#f6d488" stroke-width="2" opacity="0.8"/>
    </svg>`,
  },
  {
    id: 'furniture-daybed',
    name: 'Giường ngày bọc nệm',
    category: 'furniture',
    tags: ['giuong ngay', 'daybed', 'boc nem', 'kem', 'phong'],
    layer: 'back',
    anchor: 'floor',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="80" cy="150" rx="66" ry="7" fill="#04161b" opacity="0.45"/>
      <!-- back/frame -->
      <path d="M20 60 Q20 44 38 44 H122 Q140 44 140 60 V112 H20 Z" fill="#c9b08a" stroke="#6e5a3c" stroke-width="2.6"/>
      <path d="M30 54 Q80 46 130 54 M34 72 Q80 64 126 72" fill="none" stroke="#a89068" stroke-width="2" opacity="0.8"/>
      <!-- left arm -->
      <rect x="16" y="78" width="18" height="40" rx="8" fill="#d9c3a0" stroke="#6e5a3c" stroke-width="2.5"/>
      <!-- right arm -->
      <rect x="126" y="78" width="18" height="40" rx="8" fill="#d9c3a0" stroke="#6e5a3c" stroke-width="2.5"/>
      <!-- mattress cushion -->
      <rect x="32" y="88" width="96" height="26" rx="9" fill="#f3e6cf" stroke="#8a7452" stroke-width="2.5"/>
      <path d="M44 94 Q56 90 68 94 M80 94 Q92 90 104 94 M108 102 Q114 99 120 102" stroke="#fffaf0" stroke-width="2" fill="none"/>
      <path d="M64 90 V112 M96 90 V112" stroke="#c9b08a" stroke-width="1.8" opacity="0.8"/>
      <!-- base -->
      <rect x="22" y="112" width="116" height="11" rx="4" fill="#a8713f" stroke="#4a2c14" stroke-width="2.6"/>
      <path d="M30 117 H130" stroke="#e0b47a" stroke-width="1.8" opacity="0.8"/>
      <path d="M30 123 L26 146 H38 L42 123 Z M118 123 L118 146 H130 L130 123 Z M58 123 L56 140 H66 L68 123 Z M92 123 L94 140 H104 L102 123 Z" fill="#7a4a2a" stroke="#3a2010" stroke-width="2.4"/>
      <!-- bolster & pillows -->
      <rect x="42" y="74" width="26" height="22" rx="7" fill="#2c6e5a" stroke="#123b30" stroke-width="2.2" transform="rotate(-8 55 85)"/>
      <path d="M48 80 Q55 76 62 80 M46 88 Q54 84 62 88" fill="none" stroke="#7cc0a8" stroke-width="2" opacity="0.7" transform="rotate(-8 55 85)"/>
      <rect x="76" y="74" width="24" height="22" rx="7" fill="#b64a3c" stroke="#5e1e16" stroke-width="2.2" transform="rotate(6 88 85)"/>
      <path d="M98 70 Q116 64 128 76" stroke="#e0b25a" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M122 72 V100 M126 74 V98" stroke="#c9573f" stroke-width="3" opacity="0.85"/>
      <path d="M126 88 L132 96 L136 90 L142 94" fill="none" stroke="#c9573f" stroke-width="2.4" stroke-linecap="round"/>
    </svg>`,
  },
  {
    id: 'furniture-rocking-chair',
    name: 'Ghế bập bênh gỗ',
    category: 'furniture',
    tags: ['ghe', 'bap benh', 'go', 'thu gian', 'co dien'],
    layer: 'front',
    anchor: 'floor',
    svg: `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="80" cy="148" rx="64" ry="7" fill="#04161b" opacity="0.45"/>
      <!-- rockers -->
      <path d="M12 132 Q80 154 148 128" fill="none" stroke="#6b3f26" stroke-width="7" stroke-linecap="round"/>
      <path d="M12 132 Q80 154 148 128" fill="none" stroke="#c08a5a" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M40 104 L36 142 M116 100 L122 138" stroke="#8b5634" stroke-width="6" stroke-linecap="round"/>
      <!-- spindles back -->
      <path d="M56 42 Q80 30 104 42" fill="none" stroke="#8b5634" stroke-width="8" stroke-linecap="round"/>
      <path d="M56 42 Q80 30 104 42" fill="none" stroke="#d9a066" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M62 44 V84 M72 40 V84 M82 39 V84 M92 40 V84 M100 44 V84" stroke="#a8713f" stroke-width="4.4" stroke-linecap="round"/>
      <!-- seat -->
      <path d="M42 84 Q80 74 118 84 L112 98 Q80 104 48 98 Z" fill="#c08a5a" stroke="#4a2c14" stroke-width="2.4"/>
      <rect x="50" y="78" width="60" height="12" rx="5" fill="#b64a3c" stroke="#5e1e16" stroke-width="2.2"/>
      <path d="M58 82 Q68 79 78 82 M86 82 Q96 79 106 82" stroke="#e6887c" stroke-width="2" fill="none" opacity="0.7"/>
      <!-- arms -->
      <path d="M44 62 Q80 66 116 60" fill="none" stroke="#8b5634" stroke-width="7" stroke-linecap="round"/>
      <path d="M44 62 Q80 66 116 60" fill="none" stroke="#d9a066" stroke-width="2" stroke-linecap="round"/>
      <path d="M48 62 V86 M112 60 V86" stroke="#8b5634" stroke-width="6" stroke-linecap="round"/>
      <!-- rockers -->
      <path d="M56 44 Q60 34 68 36 Q72 40 68 46" fill="#a8713f" stroke="#4a2c14" stroke-width="2"/>
      <!-- folded plaid blanket -->
      <path d="M84 48 Q100 42 112 52 L110 62 Q98 56 86 62 Z" fill="#2c6e5a" stroke="#123b30" stroke-width="2"/>
      <path d="M90 46 L90 62 M98 44 L98 60 M106 46 L106 60" stroke="#e0b25a" stroke-width="1.6" opacity="0.8"/>
      <!-- mug on armrest -->
      <rect x="46" y="52" width="10" height="10" rx="2" fill="#f3e3c8" stroke="#8a7452" stroke-width="1.6"/>
      <path d="M56 54 Q60 54 60 57 Q60 60 56 60" fill="none" stroke="#8a7452" stroke-width="1.6"/>
      <path d="M49 48 Q50 44 48 42 M53 48 Q54 44 52 42" fill="none" stroke="#fff6e4" stroke-width="1.6" opacity="0.6" stroke-linecap="round"/>
    </svg>`,
  },
];

export default models;
