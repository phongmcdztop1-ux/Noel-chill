/* Private PNG export: inline catalog art and local snapshots of the room. */
import { clamp, EDITOR_WIDTH, modelFor, normalizeRotation, SCALE_MIN, SCALE_MAX } from './room-decor-state.js';
import { concealed } from './room-originals.js';

const WIDTH = 1600;
const HEIGHT = 1000;
const NS = 'http://www.w3.org/2000/svg';

function background(backdrop, floor) {
  const y = Math.round(HEIGHT * clamp(floor, 0, 100) / 100);
  const pine = backdrop === 'pine', plain = backdrop === 'plain';
  const [top, middle, bottom, ground, edge] = plain ? ['#0d1d34','#213f57','#102638','#233e53','#101c2e']
    : pine ? ['#27202a','#80513c','#21181c','#aa7149','#553326'] : ['#0b2224','#1c3835','#091c1e','#7f4e37','#42261e'];
  const pattern = plain ? '' : pine
    ? '<pattern id="grain" width="100" height="100" patternUnits="userSpaceOnUse"><path d="M0 0v100" stroke="#261411" stroke-width="5"/><path d="M4 0v100M24 0v100M72 0v100" stroke="#f6c486" stroke-width="2" opacity=".18"/></pattern>'
    : '<pattern id="grain" width="152" height="60" patternUnits="userSpaceOnUse"><path d="M0 0h152M0 30h152M76 0v30M0 30v30" stroke="#08171a" stroke-width="3" opacity=".32"/></pattern>';
  return `<defs>
    <linearGradient id="wall" x2="0" y2="1"><stop stop-color="${top}"/><stop offset=".58" stop-color="${middle}"/><stop offset="1" stop-color="${bottom}"/></linearGradient>
    <linearGradient id="floor" x2="0" y2="1"><stop stop-color="${ground}"/><stop offset="1" stop-color="${edge}"/></linearGradient>
    <radialGradient id="glow"><stop stop-color="#ffb066" stop-opacity=".22"/><stop offset="1" stop-color="#ffb066" stop-opacity="0"/></radialGradient>
    ${pattern}
  </defs>
  <rect width="1600" height="1000" fill="url(#wall)"/>
  <rect y="${y}" width="1600" height="${HEIGHT-y}" fill="url(#floor)"/>
  ${plain ? '' : `<rect width="1600" height="${y}" fill="url(#grain)"/>
    <path d="M0 ${y}h1600" stroke="#d8b075" stroke-opacity=".45" stroke-width="3"/>
    <ellipse cx="310" cy="610" rx="680" ry="540" fill="url(#glow)"/><ellipse cx="1230" cy="720" rx="520" ry="380" fill="url(#glow)"/>`}`;
}

export function roomSvg(items, snapshots = [], { floor = 86, backdrop = 'brick' } = {}) {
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
  return `<svg xmlns="${NS}" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}">${background(backdrop, floor)}${shapes}</svg>`;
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
  const snapshots = await Promise.all(originals.filter(o => !concealed(o) && o.src).map(snapshot));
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
