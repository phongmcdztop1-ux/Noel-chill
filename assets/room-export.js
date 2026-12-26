/* Private PNG export: inline catalog art and local snapshots of the room. */
import { clamp, EDITOR_WIDTH, modelFor, normalizeRotation, SCALE_MIN, SCALE_MAX } from './room-decor-state.js';

const WIDTH = 1600;
const HEIGHT = 1000;
const NS = 'http://www.w3.org/2000/svg';

function background(hasRug, originalRoom, floor) {
  if (originalRoom) {
    const y = Math.round(HEIGHT * floor / 100);
    return `<defs>
      <linearGradient id="wall" x2="0" y2="1"><stop stop-color="#0b2224"/><stop offset=".55" stop-color="#1c3835"/><stop offset="1" stop-color="#091c1e"/></linearGradient>
      <pattern id="brick" width="152" height="60" patternUnits="userSpaceOnUse"><path d="M0 0h152M0 30h152M76 0v30M0 30v30" stroke="#08171a" stroke-width="3" opacity=".32"/></pattern>
      <linearGradient id="wood" x2="0" y2="1"><stop stop-color="#7f4e37"/><stop offset="1" stop-color="#42261e"/></linearGradient>
      <radialGradient id="glow"><stop stop-color="#ffb066" stop-opacity=".22"/><stop offset="1" stop-color="#ffb066" stop-opacity="0"/></radialGradient>
    </defs><rect width="1600" height="1000" fill="url(#wall)"/><rect width="1600" height="${y}" fill="url(#brick)"/>
    <rect y="${y}" width="1600" height="${HEIGHT-y}" fill="url(#wood)"/><path d="M0 ${y}h1600" stroke="#d8b075" stroke-opacity=".45" stroke-width="3"/>
    <ellipse cx="310" cy="610" rx="680" ry="540" fill="url(#glow)"/><ellipse cx="1230" cy="720" rx="520" ry="380" fill="url(#glow)"/>`;
  }
  return `<defs>
    <linearGradient id="wall" x2="0" y2="1"><stop stop-color="#7b4353"/><stop offset=".53" stop-color="#4a2c48"/><stop offset="1" stop-color="#2e2140"/></linearGradient>
    <linearGradient id="floor" x2="0" y2="1"><stop stop-color="#7a4a34"/><stop offset=".45" stop-color="#6a3d2f"/><stop offset="1" stop-color="#2c1a25"/></linearGradient>
    <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#0b1b3d"/><stop offset=".78" stop-color="#2a4a7a"/><stop offset="1" stop-color="#3c5f8c"/></linearGradient>
    <radialGradient id="warm"><stop stop-color="#ffcf8a" stop-opacity=".5"/><stop offset="1" stop-color="#ffb068" stop-opacity="0"/></radialGradient>
    <radialGradient id="moonlight"><stop stop-color="#fff2c0" stop-opacity=".7"/><stop offset="1" stop-color="#fff2c0" stop-opacity="0"/></radialGradient>
    <radialGradient id="shade"><stop offset=".55" stop-color="#100a21" stop-opacity="0"/><stop offset="1" stop-color="#100a21" stop-opacity=".4"/></radialGradient>
    <linearGradient id="carpet" x2="0" y2="1"><stop stop-color="#9c4f55"/><stop offset="1" stop-color="#5b2c45"/></linearGradient>
    <pattern id="boards" width="420" height="112" patternUnits="userSpaceOnUse">
      <path d="M0 1h420M0 57h420M64 0v56M274 56v56" stroke="#120a0e" stroke-opacity=".42" stroke-width="2"/>
      <path d="M0 3h420M0 59h420M66 3v53M276 59v53" stroke="#ffd6a0" stroke-opacity=".15"/>
    </pattern>
    <pattern id="wall-lines" width="70" height="70" patternUnits="userSpaceOnUse">
      <path d="M66 0h4v70h-4z" fill="#0c0714" fill-opacity=".2"/><path d="M1 0v70" stroke="#ffe2b8" stroke-opacity=".12"/>
      <path d="M33 29l2 6-2 6-2-6zM28 35h10" fill="#ffe4b8" opacity=".22"/>
    </pattern>
  </defs>
  <rect width="1600" height="1000" fill="url(#wall)"/><rect y="670" width="1600" height="330" fill="url(#floor)"/>
  <rect width="1600" height="670" fill="url(#wall-lines)"/><rect y="670" width="1600" height="330" fill="url(#boards)"/>
  <rect y="525" width="1600" height="9" fill="#eec88a"/>
  <rect y="534" width="1600" height="136" fill="#251b36" opacity=".48"/>
  <path d="M0 664h1600" stroke="#171126" stroke-width="12"/>
  <ellipse cx="180" cy="145" rx="510" ry="360" fill="url(#warm)"/>
  <ellipse cx="800" cy="820" rx="740" ry="250" fill="url(#warm)" opacity=".45"/>
  <rect width="1600" height="1000" fill="url(#shade)"/>
  <g transform="translate(912 90)">
    <path d="M0 330V140C0 -47 336 -47 336 140V330Z" stroke="#301e2a" stroke-width="30"/>
    <path d="M0 330V140C0 -47 336 -47 336 140V330Z" fill="url(#sky)" stroke="#e2b87f" stroke-width="12"/>
    <circle cx="228" cy="90" r="68" fill="url(#moonlight)"/>
    <circle cx="228" cy="90" r="25" fill="#fff6c8"/><circle cx="72" cy="80" r="5" fill="#fff7dc"/><circle cx="126" cy="210" r="4" fill="#d8ecff"/><circle cx="276" cy="230" r="5" fill="#fff2cc"/>
    <path d="M168 0v330M0 152h336" stroke="#e2b87f" stroke-width="7"/>
    <path d="M6 299Q76 277 164 299T330 289V325H6Z" fill="#eef4ff"/>
    <rect x="-23" y="329" width="382" height="13" rx="5" fill="#e2b87f"/>
  </g>
  ${hasRug ? '' : `<g transform="translate(800 850)">
    <ellipse rx="368" ry="120" cy="9" fill="#100a21" opacity=".4"/>
    <ellipse rx="368" ry="120" fill="url(#carpet)" stroke="#d39478" stroke-width="4"/>
    <g stroke="#ffdeb2" stroke-opacity=".32" stroke-width="4" fill="none">
      <ellipse rx="338" ry="110"/><ellipse rx="270" ry="88"/><ellipse rx="202" ry="66"/><ellipse rx="135" ry="44"/>
    </g>
    <ellipse rx="168" ry="70" fill="url(#warm)"/>
  </g>`}`;
}

export function roomSvg(items, snapshots = [], { floor = 86 } = {}) {
  // Stable sort preserves the editor's DOM order within each layer. Use only
  // the catalog's known IDs and SVG markup, never markup from a saved layout.
  const valid = (Array.isArray(items) ? items : []).map(item => ({ item, model: modelFor(item) })).filter(entry => entry.model);
  const depth = ({ item, model }) => model ? (item.layer === 'front' ? 30 : 10) : (item.layer === 'front' ? 31 : item.depth);
  valid.push(...snapshots);
  valid.sort((a, b) => depth(a) - depth(b));
  const shapes = valid.map(({ item, model, png }) => {
    const width = EDITOR_WIDTH * clamp(item.scale, SCALE_MIN, SCALE_MAX) * WIDTH / 100;
    const x = clamp(item.x, 0, 100) * WIDTH / 100, y = clamp(item.y, 0, 100) * HEIGHT / 100;
    const rug = model?.id.startsWith('textiles-rug-') ? ' scale(1.65 .62)' : '';
    const transform = `translate(${x} ${y}) rotate(${normalizeRotation(item.rotation)}) scale(${item.flip ? -1 : 1} 1)${rug}`;
    if (!model) {
      const w = item.w * item.scale * WIDTH / 100, h = item.h * item.scale * HEIGHT / 100;
      return `<g transform="${transform}"><image x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" href="${png}"/></g>`;
    }
    const inner = model.svg.replace(/^\s*<svg[^>]*>|<\/svg>\s*$/g, '');
    return `<g data-item-id="${model.id}" transform="${transform}"><svg x="${-width / 2}" y="${-width / 2}" width="${width}" height="${width}" viewBox="0 0 160 160">${inner}</svg></g>`;
  }).join('');
  const hasRug = valid.some(({ model }) => model?.id.startsWith('textiles-rug-'));
  return `<svg xmlns="${NS}" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}">${background(hasRug, snapshots.length, floor)}${shapes}</svg>`;
}

async function snapshot(item) {
  const img = new Image(); img.src = item.src;
  await img.decode();
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(item.w * item.scale * WIDTH / 100);
  canvas.height = Math.ceil(item.h * item.scale * HEIGHT / 100);
  const ratio = Math.min(canvas.width / img.naturalWidth, canvas.height / img.naturalHeight);
  const w = img.naturalWidth * ratio, h = img.naturalHeight * ratio;
  canvas.getContext('2d').drawImage(img, (canvas.width-w)/2, (canvas.height-h)/2, w, h);
  return { item, png: canvas.toDataURL() };
}

export async function pngBlob(items, signal, originals = [], room) {
  const snapshots = await Promise.all(originals.filter(o => !o.hidden && o.src).map(snapshot));
  if (signal?.aborted) throw new Error('Đã dừng xuất ảnh');
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH; canvas.height = HEIGHT;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Không tạo được bề mặt ảnh');
  const image = new Image();
  const url = URL.createObjectURL(new Blob([roomSvg(items, snapshots, room)], { type: 'image/svg+xml;charset=utf-8' }));
  let timer, cancel;
  const stopped = new Promise((_, reject) => {
    cancel = () => reject(new Error('Đã dừng xuất ảnh'));
    timer = setTimeout(cancel, 15000);
    signal?.addEventListener('abort', cancel, { once: true });
  });
  try {
    image.src = url;
    await Promise.race([image.decode(), stopped]);
    context.drawImage(image, 0, 0, WIDTH, HEIGHT);
    const encoded = new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
    const blob = await Promise.race([encoded, stopped]);
    if (!blob?.size || blob.type !== 'image/png') throw new Error('Không tạo được tệp PNG');
    return blob;
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', cancel);
    URL.revokeObjectURL(url);
  }
}

export function downloadBlob(blob) {
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  try {
    const now = new Date();
    const localDay = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    link.href = url;
    link.download = `phong-noel-${localDay}.png`;
    link.rel = 'noopener';
    link.hidden = true;
    document.body.append(link);
    link.click();
  } finally {
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }
}
export { HEIGHT, WIDTH };
