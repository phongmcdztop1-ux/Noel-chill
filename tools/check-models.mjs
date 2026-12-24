// Catalog guard for the room decorator: verifies count, uniqueness, shape and SVG safety.
import { readFileSync, existsSync } from 'node:fs';
import { ROOM_MODELS, ROOM_CATEGORIES, MODEL_BY_ID } from '../assets/room-models.js';

const failures = [];
const fail = message => failures.push(message);
const groups = ['furniture', 'lighting', 'textiles', 'decor', 'festive'];
const counts = Object.fromEntries(groups.map(g => [g, 0]));
const ids = new Set();
const names = new Set();
const has = (s, needle) => s.includes(needle);

if (ROOM_MODELS.length < 200) fail(`expected at least 200 models, found ${ROOM_MODELS.length}`);
if (ROOM_CATEGORIES.length !== 5) fail('expected five categories');
for (const item of ROOM_MODELS) {
  const where = item?.id || '(missing id)';
  if (!item || typeof item !== 'object') { fail('non-object item'); continue; }
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)+$/.test(item.id || '')) fail(`${where}: bad id`);
  if (ids.has(item.id)) fail(`${where}: duplicate id`);
  ids.add(item.id);
  if (typeof item.name !== 'string' || item.name.trim().length < 2 || item.name.length > 40) fail(`${where}: bad name`);
  if (names.has(item.name)) fail(`${where}: duplicate name "${item.name}"`);
  names.add(item.name);
  if (!groups.includes(item.category)) fail(`${where}: bad category ${item.category}`);
  else counts[item.category]++;
  if (!Array.isArray(item.tags) || item.tags.length < 2 || item.tags.some(t => typeof t !== 'string' || !t.trim())) fail(`${where}: bad tags`);
  if (!['back', 'front'].includes(item.layer)) fail(`${where}: bad layer`);
  if (!['floor', 'wall', 'free'].includes(item.anchor)) fail(`${where}: bad anchor`);
  const svg = item.svg;
  if (typeof svg !== 'string' || svg.length < 120) { fail(`${where}: svg too short`); continue; }
  if (!svg.trimStart().startsWith('<svg')) fail(`${where}: svg must start with <svg`);
  if (!has(svg, 'xmlns="http://www.w3.org/2000/svg"')) fail(`${where}: missing xmlns`);
  if (!/viewBox="0 0 \d+ \d+"/.test(svg)) fail(`${where}: missing viewBox`);
  if (/<script|on[a-z]+\s*=|<foreignObject|javascript:|https?:\/\/(?!www\.w3\.org\/2000\/svg)/i.test(svg)) fail(`${where}: unsafe or external svg content`);
  const shapes = (svg.match(/<(path|circle|ellipse|rect|line|polyline|polygon)\b/g) || []).length;
  if (shapes < 4) fail(`${where}: only ${shapes} shapes`);
  if (MODEL_BY_ID.get(item.id) !== item) fail(`${where}: lookup mismatch`);
}
for (const g of groups) if (counts[g] < 40) fail(`${g}: only ${counts[g]} models`);
const readme = existsSync('docs/room-decor-research.md') ? readFileSync('docs/room-decor-research.md', 'utf8') : '';
if (failures.length) {
  console.error(`FAIL ${failures.length} catalog issue(s):\n` + failures.slice(0, 30).join('\n'));
  process.exit(1);
}
console.log(`PASS room catalog: ${ROOM_MODELS.length} original SVG models — ${groups.map(g => `${g} ${counts[g]}`).join(', ')}; ${ROOM_MODELS.filter(m => m.layer === 'front').length} front-layer; research notes ${readme.length ? 'present' : 'missing'}`);
