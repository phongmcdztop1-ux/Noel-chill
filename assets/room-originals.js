/* The Yew nodes stay mounted: moving the door, Tiny or the tree must keep
 * their handlers, WebGL context, gift anchors and current progress intact. */
import { clamp, normalizeRotation } from './room-decor-state.js';

const fittings = [
  ['rug', 'Thảm dưới cây', '.tree-rug', 'room-rug.svg', 3],
  ['window', 'Cửa sổ tuyết', '.window-scene', 'santa-window.svg', 4],
  ['garland', 'Dây lá thông', '.room-garland', 'room-garland.svg', 5],
  ['shelf', 'Kệ sách', '.room-shelf', 'room-shelf.svg', 6],
  ['fire', 'Lò sưởi', '.fireplace-scene', 'fireplace.svg', 7],
  ['chair', 'Ghế bành và góc đọc sách', '.reading-corner', 'reading-corner.svg', 8],
  ['record', 'Khung ảnh và đĩa nhạc', '.record-dock', 'character.png', 9],
  ['tree', 'Cây thông 3D', '.tree-viewport', null, 14],
  ['door', 'Cửa ra vườn', '.room-door', 'room-door.svg', 15],
  ['tiny', 'Tiny', '.room-companion', null, 16],
].map(([id, name, selector, file, depth]) => ({ id, name, selector, file, depth, interactive: depth >= 14 }));

// Stowing the furnishing layer must preserve individually hidden pieces.
export const concealed = item => item.hidden || item.stowed;
export function stowFurnishings(items = fittings, stowed = true) {
  return items.map(item => item.interactive ? item : { ...item, stowed });
}

// Never persist DOM measurements, paths, or a snapshot of a visitor's tree.
// An untouched axis follows the original responsive layout after a resize.
export function originalEdits(raw) {
  const changes = [];
  for (const { id, interactive } of fittings) {
    const edit = raw.find(value => value?.id === id);
    if (!edit) continue;
    const clean = { id };
    for (const axis of ['x', 'y']) {
      const bounded = edit.bounds?.[axis];
      const value = bounded && bounded.visible === edit[axis] ? bounded.requested : edit[axis];
      if (Number.isFinite(value) && value !== edit[`home${axis}`]) clean[axis] = clamp(value, 0, 100);
    }
    if (!interactive) {
      if (edit.hidden === true) clean.hidden = true;
      if (edit.stowed === true) clean.stowed = true;
      if (edit.flip === true) clean.flip = true;
      if (edit.layer === 'front') clean.layer = 'front';
      if (Number.isFinite(edit.scale) && edit.scale !== 1) clean.scale = clamp(edit.scale, .35, 2.4);
      if (normalizeRotation(edit.rotation)) clean.rotation = normalizeRotation(edit.rotation);
    }
    if (Object.keys(clean).length > 1) changes.push(clean);
  }
  return changes;
}

// Narrow screens may temporarily constrain a moved control. Saving an unrelated
// change on such a screen must preserve its requested position on wider screens.
export function positionOriginal(home, edit) {
  const item = { ...home, ...edit };
  if (item.interactive) {
    item.bounds = {};
    for (const axis of ['x', 'y']) {
      if (item[axis] === item[`home${axis}`]) continue;
      const margin = (axis === 'x' ? item.w : item.h) / 2;
      const requested = item[axis], visible = clamp(requested, margin, 100 - margin);
      if (visible !== requested) item.bounds[axis] = { requested, visible };
      item[axis] = visible;
    }
  }
  return item;
}

function recordArt(img) {
  if (!img.naturalWidth) return img.src;
  const art = document.createElement('canvas');
  art.width = 440; art.height = 400;
  const c = art.getContext('2d');
  for (let r=116; r>=4; r-=4) {
    c.beginPath(); c.arc(318,120,r,0,2*Math.PI);
    c.fillStyle = r<10 ? '#0f181f' : r<46 ? '#c95755' : r%8 ? '#30303a' : '#181923'; c.fill();
  }
  c.translate(12,74); c.rotate(-.087);
  c.fillStyle='#f7edd8'; c.fillRect(0,0,310,326);
  c.drawImage(img,10,10,290,283);
  c.font='22px Georgia'; c.textAlign='center'; c.fillStyle='#7c5d43'; c.fillText('noël',155,317);
  return art.toDataURL();
}

function artwork({ id, file }, node) {
  if (id === 'tree') {
    const shot = {};
    node.querySelector('.tree-canvas').dispatchEvent(new CustomEvent('room-snapshot', { detail: shot }));
    return shot.url;
  }
  if (id === 'tiny') {
    const xml = new XMLSerializer().serializeToString(node.querySelector('.tiny-robot'));
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xml);
  }
  if (id === 'record') return recordArt(node.querySelector('img'));
  return `./assets/${file}#still`;
}

export function layoutOriginals(stage, edits, preview = false) {
  const nodes = fittings.map(f => stage.querySelector(f.selector));
  for (const node of nodes) {
    for (const key of ['translate', 'scale', 'rotate', 'visibility', 'z-index']) node.style.removeProperty(key);
  }
  const area = stage.getBoundingClientRect();
  if (!area.width || !area.height) return [];
  const boxes = nodes.map((node, i) => (fittings[i].id === 'tree' ? node.querySelector('.tree-canvas') : node).getBoundingClientRect());
  const layout = fittings.map((def, i) => {
    const node = nodes[i], box = boxes[i];
    const w = box.width * 100 / area.width, h = box.height * 100 / area.height;
    const homex = (box.x - area.x + box.width / 2) * 100 / area.width;
    const homey = (box.y - area.y + box.height / 2) * 100 / area.height;
    const item = positionOriginal({ ...def, uid: 'base-' + def.id, w, h, homex, homey, x: homex, y: homey,
      scale: 1, rotation: 0, layer: 'back', flip: false, hidden: false, stowed: false }, edits.find(e => e.id === def.id));
    if (preview) item.src = artwork(def, node);
    if (concealed(item)) node.style.visibility = 'hidden';
    if (item.x !== homex || item.y !== homey) {
      node.style.translate = `${(item.x - homex) * area.width / 100}px ${(item.y - homey) * area.height / 100}px`;
    }
    if (item.scale !== 1 || item.flip) node.style.scale = `${item.flip ? -item.scale : item.scale} ${item.scale}`;
    if (item.rotation) node.style.rotate = `${item.rotation}deg`;
    node.style.zIndex = item.layer === 'front' ? '31' : String(item.depth);
    return item;
  });
  stage.classList.toggle('empty-nook', layout.every(item => item.interactive || concealed(item)));
  return layout;
}

export function styleOriginal(el, item) {
  Object.assign(el.style, { left: `${item.x}%`, top: `${item.y}%`, width: `${item.w * item.scale}%`,
    height: `${item.h * item.scale}%`, zIndex: item.layer === 'front' ? '31' : String(item.depth),
    transform: `translate(-50%, -50%) rotate(${item.rotation}deg) scaleX(${item.flip ? -1 : 1})` });
}
