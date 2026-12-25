#!/usr/bin/env node
/* ==========================================================================
   Noël — Design System static audit (tools/ds-audit.mjs)
   Node >= 18, ESM, zero dependencies, no browser, no network.

   Usage:
     node tools/ds-audit.mjs            # readable report, exit 1 on failures
     node tools/ds-audit.mjs --verbose  # also list every contrast pair
     node tools/ds-audit.mjs --json     # machine-readable result

   What it checks (charter: docs/DESIGN-SYSTEM.md, audit: docs/GUI-AUDIT.md)
     1. design-system.css exists, braces balance, required --ds-* tokens exist.
     2. Every REQUIRED_PAIRS text/background pair reaches its WCAG ratio
        (base :root and the prefers-contrast: more override).
     3. index.html links design-system.css BEFORE styles.css. If the link is
        missing the audit prints the exact line and only raises a WARNING
        until the lead integrates it (--strict-html turns that into a failure).
     4. :focus-visible coverage: a global ring is required; `:focus{outline:none}`
        without a replacement is flagged.
     5. z-index > 100 outside Z_ALLOWLIST is flagged (scale is 10/20/30/50/60).
     6. Touch targets: explicit min-height/min-width < 44px.
          - on TOUCH_PRIMARY selectors -> FAILURE (clear violation)
          - on other interactive-looking selectors -> WARNING (best effort;
            the base `button{min-height:44px}` or a later sheet may cover it)
     7. Token adoption: component sheets that do not yet consume --ds-* are
        listed as WARNING while migration is in progress. Once a file is added
        to TOKEN_REQUIRED it becomes a FAILURE if it stops using tokens.
   ========================================================================== */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(SCRIPT_DIR, '..');
const argv = new Set(process.argv.slice(2));
const OPT = {
  json: argv.has('--json'),
  verbose: argv.has('--verbose'),
  strictHtml: argv.has('--strict-html'),
};

/* ------------------------------------------------------------- configuration */

const DS_FILE = 'design-system.css';
const HTML_FILE = 'index.html';
const DS_LINK_LINE = '  <link data-trunk rel="css" href="design-system.css">';

const REQUIRED_TOKENS = [
  // palette primitives
  '--ds-night-900', '--ds-night-700', '--ds-night-600', '--ds-night-500', '--ds-pine',
  '--ds-paper', '--ds-paper-bright', '--ds-paper-ink', '--ds-paper-muted', '--ds-paper-line',
  '--ds-gold', '--ds-gold-strong', '--ds-gold-deep', '--ds-rose', '--ds-rose-soft',
  '--ds-red', '--ds-red-deep', '--ds-mint', '--ds-mint-soft',
  // semantic
  '--ds-bg', '--ds-bg-deep', '--ds-surface-1', '--ds-surface-2', '--ds-surface-paper',
  '--ds-surface-glass', '--ds-border', '--ds-border-strong', '--ds-border-paper',
  '--ds-ink', '--ds-ink-strong', '--ds-text-muted', '--ds-text-soft',
  '--ds-text-on-paper', '--ds-text-muted-on-paper', '--ds-text-gold-on-paper',
  '--ds-text-danger-on-paper', '--ds-text-on-accent', '--ds-text-on-red', '--ds-text-danger',
  '--ds-aurora-cyan', '--ds-aurora-violet', '--ds-aurora-pink', '--ds-aurora-amber', '--ds-aurora-gradient',
  '--ds-gradient-gold', '--ds-gradient-rose', '--ds-gradient-gift',
  // typography
  '--ds-font-body', '--ds-font-display', '--ds-font-sparkle',
  '--ds-text-2xs', '--ds-text-xs', '--ds-text-sm', '--ds-text-md', '--ds-text-lg',
  '--ds-text-xl', '--ds-text-2xl', '--ds-text-3xl', '--ds-text-4xl', '--ds-text-5xl',
  '--ds-leading-display', '--ds-leading-tight', '--ds-leading-body', '--ds-tracking-display',
  // layout
  '--ds-space-1', '--ds-space-2', '--ds-space-3', '--ds-space-4', '--ds-space-5',
  '--ds-space-6', '--ds-space-7', '--ds-space-8', '--ds-space-9', '--ds-space-10', '--ds-space-11',
  '--ds-gutter', '--ds-measure', '--ds-safe-top', '--ds-safe-bottom',
  '--ds-radius-xs', '--ds-radius-sm', '--ds-radius-md', '--ds-radius-lg', '--ds-radius-xl',
  '--ds-radius-pill',
  // elevation
  '--ds-shadow-clay', '--ds-shadow-clay-press', '--ds-shadow-card', '--ds-shadow-paper',
  '--ds-shadow-glow-gold', '--ds-shadow-glow-rose', '--ds-shadow-glow-mint', '--ds-shadow-focus',
  // motion
  '--ds-ease-out', '--ds-ease-spring', '--ds-ease-in-out', '--ds-ease-soft',
  '--ds-dur-instant', '--ds-dur-fast', '--ds-dur-base', '--ds-dur-slow', '--ds-dur-slower',
  '--ds-dur-reveal', '--ds-dur-cap', '--ds-dur-ambient',
  '--ds-stagger-tight', '--ds-stagger-base', '--ds-stagger-loose',
  // focus, touch, z
  '--ds-focus-color', '--ds-focus-width', '--ds-focus-offset', '--ds-touch-min', '--ds-touch-gap',
  '--ds-z-base', '--ds-z-raised', '--ds-z-sticky', '--ds-z-overlay', '--ds-z-dialog', '--ds-z-toast',
];

/* [foreground, background, minRatio, note] — every pair is checked twice:
   base :root and the prefers-contrast: more override. */
const REQUIRED_PAIRS = [
  ['--ds-ink', '--ds-bg', 4.5, 'body text on page'],
  ['--ds-ink', '--ds-bg-deep', 4.5, 'body text on deep backdrop'],
  ['--ds-ink', '--ds-surface-1', 4.5, 'body text on card'],
  ['--ds-ink', '--ds-surface-2', 4.5, 'body text on raised card'],
  ['--ds-ink-strong', '--ds-bg', 4.5, 'strong heading on page'],
  ['--ds-ink-strong', '--ds-surface-1', 4.5, 'strong heading on card'],
  ['--ds-text-muted', '--ds-bg', 4.5, 'muted text on page'],
  ['--ds-text-muted', '--ds-surface-1', 4.5, 'muted text on card'],
  ['--ds-text-muted', '--ds-surface-2', 4.5, 'muted text on raised card'],
  ['--ds-text-soft', '--ds-bg', 4.5, 'soft caption on page'],
  ['--ds-text-soft', '--ds-surface-1', 4.5, 'soft caption on card'],
  ['--ds-text-soft', '--ds-surface-2', 4.5, 'soft caption on raised card'],
  ['--ds-gold', '--ds-bg', 4.5, 'eyebrow / gold label on page'],
  ['--ds-gold', '--ds-surface-1', 4.5, 'gold label on card'],
  ['--ds-gold', '--ds-bg-deep', 4.5, 'gold label on deep backdrop'],
  ['--ds-gold-strong', '--ds-bg', 4.5, 'sparkle fallback on page'],
  ['--ds-gold-deep', '--ds-bg', 4.5, 'Gift gold text on page'],
  ['--ds-gold-deep', '--ds-surface-1', 3.0, 'Gift gold — large text / graphics only on cards'],
  ['--ds-rose', '--ds-bg', 3.0, 'surprise pink — graphics / large text only'],
  ['--ds-rose-soft', '--ds-bg', 4.5, 'rose text on page'],
  ['--ds-rose-soft', '--ds-surface-1', 4.5, 'rose text on card'],
  ['--ds-rose-soft', '--ds-surface-2', 4.5, 'rose text on raised card'],
  ['--ds-mint', '--ds-bg', 4.5, 'mint text on page'],
  ['--ds-mint', '--ds-surface-1', 4.5, 'mint text on card'],
  ['--ds-mint', '--ds-surface-2', 4.5, 'mint text on raised card'],
  ['--ds-mint-soft', '--ds-bg', 4.5, 'mint-soft highlight on page'],
  ['--ds-text-danger', '--ds-bg', 4.5, 'error text on page'],
  ['--ds-text-danger', '--ds-surface-1', 4.5, 'error text on card'],
  ['--ds-text-danger', '--ds-surface-2', 4.5, 'error text on raised card'],
  ['--ds-text-on-paper', '--ds-paper', 4.5, 'ink on paper dialog'],
  ['--ds-text-on-paper', '--ds-paper-bright', 4.5, 'ink on bright paper'],
  ['--ds-text-muted-on-paper', '--ds-paper', 4.5, 'muted text on paper'],
  ['--ds-text-muted-on-paper', '--ds-paper-bright', 4.5, 'muted text on bright paper'],
  ['--ds-text-gold-on-paper', '--ds-paper', 4.5, 'gold label on paper'],
  ['--ds-text-gold-on-paper', '--ds-paper-bright', 4.5, 'gold label on bright paper'],
  ['--ds-text-danger-on-paper', '--ds-paper', 4.5, 'error text on paper'],
  ['--ds-text-danger-on-paper', '--ds-paper-bright', 4.5, 'error text on bright paper'],
  ['--ds-text-on-accent', '--ds-gold', 4.5, 'label on gold fill'],
  ['--ds-text-on-accent', '--ds-gold-strong', 4.5, 'label on bright gold fill'],
  ['--ds-text-on-accent', '--ds-mint', 4.5, 'label on mint fill'],
  ['--ds-text-on-accent', '--ds-mint-soft', 4.5, 'label on mint-soft fill'],
  ['--ds-text-on-accent', '--ds-rose-soft', 4.5, 'label on rose-soft fill'],
  ['--ds-text-on-red', '--ds-red', 4.5, 'label on Gift red button'],
  ['--ds-text-on-red', '--ds-red-deep', 4.5, 'label on berry button'],
];

/* z-index values above 100 that are deliberate, with the reason. Anything
   else above 100 is a WARNING: use the --ds-z-* scale instead. */
const Z_THRESHOLD = 100;
const Z_ALLOWLIST = {
  'a11y.css': {
    400: '.skip-link must clear every scene and dialog (→ var(--ds-z-skip-link))',
  },
  'motion.css': {
    120: '.sparkle-burst pointer FX sits above the toast by design (→ var(--ds-z-sparkle))',
  },
  'index.html': {
    200: '.boot critical full-screen loader (inline CSS, lead-owned)',
    201: 'noscript .boot fallback above boot',
  },
};

/* Primary interactive controls that must never declare min-height/min-width
   below 44px. A hit here is a FAILURE. Add selectors as they are verified. */
const TOUCH_PRIMARY = [
  '.primary-button', '.pill-button', '.hero-gift', '.play-button', '.music-seek',
  '.snowman-option', '.snowman-action', '.snowman-card-close', '.snowman-card-theme',
  '.room-decor-close', '.room-decor-cat', '.room-decor-model',
  '.winter-launch', '.skip-link', '.pwa-dock button',
  '.giftbox-button', '.ds-pill',
].map(name => ({ name, re: selectorRegex(name) }));

function selectorRegex(name) {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const last = name.slice(-1);
  const isIdentChar = /[\w-]/.test(last);
  return new RegExp(escaped + (isIdentChar ? '(?![\\w-])' : ''));
}

/* Component sheets that are expected to adopt --ds-* tokens.
   TOKEN_REQUIRED: files that MUST consume at least one --ds-* token (failure);
   keep this empty during the migration wave, then add files as they land. */
const TOKEN_EXPECTED = [
  'styles.css', 'story.css', 'journey.css', 'room.css', 'decor.css', 'outdoor.css',
  'snowman.css', 'room-decor.css', 'player.css', 'share.css', 'winter.css',
];
const TOKEN_REQUIRED = [];
/* Sheets that own system-level concerns (skip-link, PWA dock, motion safety net)
   and may keep their self-contained values. */
const TOKEN_EXEMPT = new Set(['design-system.css', 'a11y.css', 'motion.css']);

const INTERACTIVE_HINT = /(btn|button|close|pill|chip|tab\b|toggle|action|control|option|select|seek|slider|link|favorite|model|preset|step|save|back|next|send|retry|play|tool|wordmark|input|handle)/i;
const NON_INTERACTIVE_SUFFIX = /(?:^|[\s>+~])(?:[a-z0-9-]*)(-icon|-icon\b|-status|-hint|-label|-note|-copy|-title|-count|-text|-glyph|-dot|-thumb|-track|-bar|-rank|-badge)$/i;
const MIN_TOUCH_PX = 44;

/* ------------------------------------------------------------------ results */

const failures = [];
const warnings = [];
const infos = [];
const fail = (code, msg) => failures.push({ code, msg });
const warn = (code, msg) => warnings.push({ code, msg });
const info = (code, msg) => infos.push({ code, msg });

/* ------------------------------------------------------------- color helpers */

function parseColor(input) {
  if (typeof input !== 'string') return null;
  const s = input.trim().toLowerCase();
  let m = s.match(/^#([0-9a-f]{3,8})$/);
  if (m) {
    let h = m[1];
    if (h.length === 3 || h.length === 4) h = h.split('').map(c => c + c).join('');
    if (h.length !== 6 && h.length !== 8) return null;
    const r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
    const a = h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1;
    return { r, g, b, a };
  }
  m = s.match(/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:[\s,/]+([\d.]+%?))?\s*\)$/);
  if (m) {
    let a = 1;
    if (m[4] !== undefined) a = m[4].endsWith('%') ? parseFloat(m[4]) / 100 : parseFloat(m[4]);
    return { r: +m[1], g: +m[2], b: +m[3], a };
  }
  return null;
}
function relativeLuminance({ r, g, b }) {
  const lin = [r, g, b].map(v => {
    const c = Math.max(0, Math.min(255, v)) / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
}
function contrastRatio(a, b) {
  const la = relativeLuminance(a), lb = relativeLuminance(b);
  const hi = Math.max(la, lb), lo = Math.min(la, lb);
  return (hi + 0.05) / (lo + 0.05);
}

/* ----------------------------------------------------------- CSS tokenizers */

function stripCssComments(css) {
  return css.replace(/\/\*[\s\S]*?\*\//g, m => m.replace(/[^\n]/g, ' '));
}

/** Tolerant CSS rule walker. Returns [{ file, sel, body, media, line }]. */
function parseCss(source, file, baseLine = 1) {
  const css = stripCssComments(source);
  const lineStarts = [0];
  for (let i = 0; i < css.length; i++) if (css[i] === '\n') lineStarts.push(i + 1);
  const lineAt = idx => {
    let lo = 0, hi = lineStarts.length - 1;
    while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (lineStarts[mid] <= idx) lo = mid; else hi = mid - 1; }
    return baseLine + lo;
  };
  const out = [];
  const walk = (text, offset, media) => {
    let k = 0;
    while (k < text.length) {
      // skip whitespace and stray semicolons
      while (k < text.length && /[\s;]/.test(text[k])) k++;
      if (k >= text.length) break;
      const open = text.indexOf('{', k);
      const semi = text.indexOf(';', k);
      if (open < 0) break;
      if (semi >= 0 && semi < open) { k = semi + 1; continue; } // at-rule without block (@import, @charset)
      const selRaw = text.slice(k, open).trim();
      let depth = 1, j = open + 1;
      while (j < text.length && depth > 0) {
        const ch = text[j];
        if (ch === '{') depth++;
        else if (ch === '}') depth--;
        else if (ch === '"' || ch === "'") { // skip strings
          const q = ch; j++;
          while (j < text.length && text[j] !== q) { if (text[j] === '\\') j++; j++; }
        }
        j++;
      }
      const body = text.slice(open + 1, j - 1);
      const sel = selRaw.replace(/\s+/g, ' ');
      if (/^@(media|supports|container|layer|scope)\b/i.test(sel)) {
        walk(body, offset + open + 1, media.concat(sel));
      } else if (/^@(keyframes|-webkit-keyframes|font-face|property|page)\b/i.test(sel)) {
        // not a selector rule
      } else if (/^@/.test(sel)) {
        walk(body, offset + open + 1, media); // unknown at-rule: try nested rules
      } else if (sel) {
        out.push({ file, sel, body, media, line: lineAt(offset + k) });
      }
      k = j;
    }
  };
  walk(css, 0, []);
  return { rules: out, css };
}

function splitSelectors(sel) {
  const parts = [];
  let depth = 0, cur = '';
  for (const ch of sel) {
    if (ch === '(' || ch === '[') depth++;
    else if (ch === ')' || ch === ']') depth--;
    if (ch === ',' && depth === 0) { parts.push(cur.trim()); cur = ''; }
    else cur += ch;
  }
  if (cur.trim()) parts.push(cur.trim());
  return parts;
}

/** Split a declaration block into [prop, value] pairs (top-level ';' only). */
function parseDecls(body) {
  const out = [];
  let depth = 0, cur = '', inStr = null;
  for (let i = 0; i < body.length; i++) {
    const ch = body[i];
    if (inStr) { cur += ch; if (ch === '\\') { cur += body[++i] || ''; } else if (ch === inStr) inStr = null; continue; }
    if (ch === '"' || ch === "'") { inStr = ch; cur += ch; continue; }
    if (ch === '(') depth++;
    else if (ch === ')') depth = Math.max(0, depth - 1);
    if (ch === ';' && depth === 0) { pushDecl(out, cur); cur = ''; }
    else cur += ch;
  }
  pushDecl(out, cur);
  return out;
}
function pushDecl(out, chunk) {
  const idx = chunk.indexOf(':');
  if (idx < 1) return;
  const prop = chunk.slice(0, idx).trim();
  let value = chunk.slice(idx + 1).trim();
  let important = false;
  if (/!important\s*$/i.test(value)) { important = true; value = value.replace(/\s*!important\s*$/i, '').trim(); }
  out.push({ prop, value, important });
}

/** Extract --ds-* custom properties from :root rules (base or high-contrast). */
function collectRootTokens(rules) {
  const base = new Map();
  const hc = new Map();
  for (const r of rules) {
    const sels = splitSelectors(r.sel);
    if (!sels.some(s => s === ':root' || s === 'html')) continue;
    const isHc = r.media.some(m => /prefers-contrast\s*:\s*more/i.test(m));
    const isForced = r.media.some(m => /forced-colors/i.test(m));
    if (isForced) continue;
    const target = isHc ? hc : base;
    for (const d of parseDecls(r.body)) {
      if (d.prop.startsWith('--ds-')) target.set(d.prop, d.value);
    }
  }
  return { base, hc };
}

function resolveValue(name, map, seen = new Set()) {
  if (seen.has(name)) return undefined;
  seen.add(name);
  let v = map.get(name);
  if (v === undefined) return undefined;
  v = v.trim();
  for (let guard = 0; guard < 8; guard++) {
    const m = v.match(/^var\(\s*(--[\w-]+)\s*(?:,\s*([\s\S]+))?\)$/);
    if (!m) break;
    const next = map.has(m[1]) ? map.get(m[1]) : m[2];
    if (next === undefined) return undefined;
    v = next.trim();
  }
  if (/^var\(/i.test(v)) return undefined;
  return v;
}
function resolveColor(name, map) {
  const v = resolveValue(name, map);
  if (v === undefined) return { value: undefined, color: null };
  const c = parseColor(v);
  return { value: v, color: c && c.a >= 0.999 ? c : (c ? { ...c } : null), raw: c };
}

/* ------------------------------------------------------- embedded JS CSS */

function looksLikeCss(content) {
  const t = content.trim();
  if (t.length < 200) return false;
  if (!/^[\s]*(?:#|\.|@media|@supports|@container|@keyframes)[^{}\n]*\{/.test(t)) return false;
  const opens = (t.match(/\{/g) || []).length;
  const colons = (t.match(/:/g) || []).length;
  return opens >= 5 && colons >= opens;
}
function extractTemplateLiterals(src) {
  const out = [];
  let i = 0;
  while (i < src.length) {
    const ch = src[i];
    if (ch !== '`') { i++; continue; }
    const start = i;
    i++;
    let content = '';
    let depth = 0;
    while (i < src.length) {
      const c = src[i];
      if (c === '\\') { content += c + (src[i + 1] || ''); i += 2; continue; }
      if (c === '$' && src[i + 1] === '{') { depth++; content += '${'; i += 2; continue; }
      if (c === '{' && depth > 0) { depth++; content += c; i++; continue; }
      if (c === '}' && depth > 0) { depth--; content += c; i++; continue; }
      if (c === '`' && depth === 0) break;
      content += c;
      i++;
    }
    out.push({ start, content });
    i++;
  }
  return out;
}

/* ---------------------------------------------------------- balance check */

function stripCssStrings(css) {
  return css.replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g, '""');
}
function braceBalance(css, file) {
  const s = stripCssStrings(stripCssComments(css));
  const pairs = { '{': '}', '(': ')', '[': ']' };
  const closers = new Set(Object.values(pairs));
  const stack = [];
  let line = 1;
  let problem = null;
  for (let i = 0; i < s.length && !problem; i++) {
    const ch = s[i];
    if (ch === '\n') { line++; continue; }
    if (pairs[ch]) stack.push({ ch, line });
    else if (closers.has(ch)) {
      const top = stack.pop();
      if (!top || pairs[top.ch] !== ch) problem = `${file}:${line} unexpected "${ch}"` + (top ? ` (opened "${top.ch}" at line ${top.line})` : '');
    }
  }
  if (!problem && stack.length) {
    const top = stack[stack.length - 1];
    problem = `${file}:${top.line} unclosed "${top.ch}" (${stack.length} open)`;
  }
  return problem;
}

/* ========================================================================== */
/*                                   RUN                                      */
/* ========================================================================== */

const dsPath = path.join(ROOT, DS_FILE);
let dsSource = '';
if (!fs.existsSync(dsPath)) {
  fail('DS_MISSING', `${DS_FILE} is missing from the project root.`);
} else {
  dsSource = fs.readFileSync(dsPath, 'utf8');
}

/* ---- 1. tokens ---------------------------------------------------------- */
const dsParsed = dsSource ? parseCss(dsSource, DS_FILE) : { rules: [], css: '' };
const { base: tokensBase, hc: tokensHc } = collectRootTokens(dsParsed.rules);
const missingTokens = REQUIRED_TOKENS.filter(t => !tokensBase.has(t));
if (missingTokens.length) {
  fail('TOKENS_MISSING', `${missingTokens.length} required token(s) missing from :root → ${missingTokens.join(', ')}`);
}

/* ---- 2. contrast -------------------------------------------------------- */
const contrastRows = [];
function runPairs(label, map) {
  for (const [fg, bg, min, note] of REQUIRED_PAIRS) {
    const f = resolveColor(fg, map);
    const b = resolveColor(bg, map);
    const row = { label, fg, bg, min, note };
    if (!f.color || !b.color) {
      row.status = 'skip';
      row.detail = !f.color ? `${fg} is not a resolvable solid colour` : `${bg} is not a resolvable solid colour`;
      contrastRows.push(row);
      warn('CONTRAST_SKIPPED', `${label}: cannot verify ${fg} on ${bg} (${row.detail}).`);
      continue;
    }
    if (f.raw && f.raw.a < 0.999) {
      row.status = 'skip';
      row.detail = `${fg} is translucent`;
      contrastRows.push(row);
      warn('CONTRAST_SKIPPED', `${label}: ${fg} is translucent (${f.value}); cannot verify ${fg} on ${bg}.`);
      continue;
    }
    if (b.raw && b.raw.a < 0.999) {
      row.status = 'skip';
      row.detail = `${bg} is translucent`;
      contrastRows.push(row);
      warn('CONTRAST_SKIPPED', `${label}: ${bg} is translucent (${b.value}); cannot verify ${fg} on ${bg}.`);
      continue;
    }
    const ratio = contrastRatio(f.color, b.color);
    row.ratio = ratio;
    row.fgHex = f.value;
    row.bgHex = b.value;
    row.status = ratio + 1e-9 >= min ? 'pass' : 'fail';
    contrastRows.push(row);
    if (row.status === 'fail') {
      fail('CONTRAST_FAIL', `${label}: ${fg} (${f.value}) on ${bg} (${b.value}) = ${ratio.toFixed(2)}:1, needs ${min}:1 (${note}).`);
    }
  }
}
if (tokensBase.size) {
  runPairs('base', tokensBase);
  if (tokensHc.size) runPairs('prefers-contrast: more', new Map([...tokensBase, ...tokensHc]));
}

/* ---- 3. index.html integration ------------------------------------------ */
let html = '';
const linkOrder = new Map(); // href basename → cascade position among linked stylesheets
const htmlPath = path.join(ROOT, HTML_FILE);
if (!fs.existsSync(htmlPath)) {
  warn('HTML_MISSING', `${HTML_FILE} not found; skipped integration check.`);
} else {
  html = fs.readFileSync(htmlPath, 'utf8');
  const linkRe = /<link\b[^>]*>/gi;
  const links = [];
  let m;
  while ((m = linkRe.exec(html))) {
    const tag = m[0];
    const href = (tag.match(/href\s*=\s*["']([^"']+)["']/i) || [])[1] || '';
    links.push({ tag, href, index: m.index });
  }
  let cssPos = 0;
  for (const l of links) {
    if (/rel\s*=\s*["'](?:stylesheet|css)["']/i.test(l.tag) && /\.css(\?|$)/i.test(l.href)) {
      const base = l.href.replace(/^\.\//, '').split(/[?#]/)[0].split('/').pop();
      if (!linkOrder.has(base)) linkOrder.set(base, cssPos++);
    }
  }
  const dsLink = links.find(l => /(^|\/)design-system\.css(\?|$)/i.test(l.href));
  const stylesLink = links.find(l => /(^|\/)styles\.css(\?|$)/i.test(l.href));
  const fontsLink = links.find(l => /fonts\.css(\?|$)/i.test(l.href));
  if (!dsLink) {
    const msg = `${HTML_FILE} does not link ${DS_FILE}. Add exactly this line right after the fonts.css link and before styles.css:\n${DS_LINK_LINE}`;
    if (OPT.strictHtml) fail('HTML_DS_LINK_MISSING', msg); else warn('HTML_DS_LINK_MISSING', msg);
  } else {
    if (!/data-trunk/i.test(dsLink.tag) || !/rel\s*=\s*["']css["']/i.test(dsLink.tag)) {
      warn('HTML_DS_LINK_FORM', `The ${DS_FILE} link should be a Trunk CSS asset: ${DS_LINK_LINE.trim()}`);
    }
    if (stylesLink && dsLink.index > stylesLink.index) {
      fail('HTML_DS_LINK_ORDER', `${DS_FILE} is linked AFTER styles.css. It must load BEFORE styles.css so component sheets can override it.`);
    }
    if (fontsLink && dsLink.index < fontsLink.index) {
      warn('HTML_DS_LINK_ORDER', `${DS_FILE} is linked before fonts.css; the charter places it right after fonts.css.`);
    }
    const count = links.filter(l => /(^|\/)design-system\.css(\?|$)/i.test(l.href)).length;
    if (count > 1) warn('HTML_DS_LINK_DUPLICATE', `${DS_FILE} is linked ${count} times in ${HTML_FILE}.`);
  }
  // every CSS linked with data-trunk must exist
  for (const l of links) {
    if (!/data-trunk/i.test(l.tag) || !/rel\s*=\s*["']css["']/i.test(l.tag)) continue;
    const href = l.href.replace(/^\.\//, '').split(/[?#]/)[0];
    if (href && !fs.existsSync(path.join(ROOT, href))) {
      fail('HTML_CSS_MISSING', `${HTML_FILE} links "${href}" but the file does not exist.`);
    }
  }
}

/* ---- gather every stylesheet source ------------------------------------- */
/* order models the cascade: index.html <link> order first, then runtime-injected
   player.css (WASM), then CSS embedded in assets/*.js, then inline <style>. */
const sources = []; // { file, label, css, baseLine, kind, order }
const orderOfRoot = name => (linkOrder.has(name) ? linkOrder.get(name) : (name === 'player.css' ? 100 : 110));
for (const name of fs.readdirSync(ROOT).filter(f => f.endsWith('.css')).sort()) {
  const raw = fs.readFileSync(path.join(ROOT, name), 'utf8');
  const problem = braceBalance(raw, name);
  if (problem) fail('CSS_BALANCE', `Unbalanced CSS: ${problem}`);
  sources.push({ file: name, label: name, css: raw, baseLine: 1, kind: 'css', order: orderOfRoot(name) });
}
// index.html inline <style> blocks (critical boot CSS — lead-owned)
if (html) {
  const styleRe = /<style\b[^>]*>([\s\S]*?)<\/style>/gi;
  let sm;
  while ((sm = styleRe.exec(html))) {
    const before = html.slice(0, sm.index);
    const baseLine = before.split('\n').length + (sm[0].slice(0, sm[0].indexOf('>') + 1).split('\n').length - 1);
    sources.push({ file: HTML_FILE, label: `${HTML_FILE} <style>`, css: sm[1], baseLine, kind: 'html-inline', order: 300 });
  }
}
// CSS embedded in assets/*.js template literals (e.g. snowball.js)
const assetsDir = path.join(ROOT, 'assets');
if (fs.existsSync(assetsDir)) {
  for (const name of fs.readdirSync(assetsDir).filter(f => f.endsWith('.js')).sort()) {
    const raw = fs.readFileSync(path.join(assetsDir, name), 'utf8');
    if (!/createElement\(['"]style['"]\)|<style\b|insertRule|adoptedStyleSheets/.test(raw)) continue;
    let found = 0;
    for (const lit of extractTemplateLiterals(raw)) {
      if (!looksLikeCss(lit.content)) continue;
      const baseLine = raw.slice(0, lit.start).split('\n').length;
      const problem = braceBalance(lit.content, `assets/${name}`);
      if (problem) fail('CSS_BALANCE', `Unbalanced CSS in embedded block: ${problem}`);
      sources.push({ file: `assets/${name}`, label: `assets/${name} (inline CSS)`, css: lit.content, baseLine, kind: 'js-embedded', order: 200 + found });
      found++;
    }
    if (!found) {
      warn('JS_CSS_UNPARSED', `assets/${name} injects styles but no CSS template literal was recognised; its rules are not audited.`);
    }
  }
}

/* ---- 4–7. per-source scans ---------------------------------------------- */
const fileStats = [];
const focusNoneProblems = [];
const zAbove = [];
const zHistogram = new Map();
let zNumericCount = 0;
const touchPrimaryHits = [];
const touchWarnings = [];
const touchRaw = [];
let focusGlobalRule = false;

const allRules = [];
for (const src of sources) {
  const { rules } = parseCss(src.css, src.file, src.baseLine);
  const stat = {
    file: src.file, kind: src.kind, rules: rules.length,
    focusVisible: 0, focusVisibleSelectors: new Set(), focusNone: 0,
    dsTokenRefs: (src.css.match(/var\(\s*--ds-[\w-]+/g) || []).length,
    zMax: null, zRaw: 0, touchUnder: 0,
  };
  for (let ri = 0; ri < rules.length; ri++) {
    const r = rules[ri];
    const decls = parseDecls(r.body);
    allRules.push({ ...r, decls, srcOrder: src.order, ri, kind: src.kind });
    // global focus ring definition
    if (src.file === DS_FILE && !r.media.length) {
      for (const s of splitSelectors(r.sel)) {
        if (s.trim() === ':focus-visible' && decls.some(d => d.prop === 'outline' && !/none|0\b/.test(d.value))) {
          focusGlobalRule = true;
        }
      }
    }
    if (/:focus-visible(?![\w-])/.test(r.sel)) {
      stat.focusVisible++;
      for (const s of splitSelectors(r.sel)) stat.focusVisibleSelectors.add(s);
    }
    // :focus without :focus-visible replacement
    for (const s of splitSelectors(r.sel)) {
      if (/:focus(?![\w-])/.test(s) && !/:focus-visible|:focus-within/.test(s)) {
        for (const d of decls) {
          if (d.prop === 'outline' && /^(none|0(px)?)$/i.test(d.value)) {
            stat.focusNone++;
            const replacedHere = /:focus-visible|box-shadow/.test(r.body) || decls.some(x => x.prop === 'box-shadow');
            const replacedNext = rules.slice(ri + 1, ri + 4).some(n => n.sel.includes(s.replace(/:focus(?![\w-])/g, ':focus-visible')) || (n.sel.includes(':focus-visible') && n.sel.includes(s.split(/[\s>+~]+/).pop().split(':')[0])));
            if (!replacedHere && !replacedNext) {
              focusNoneProblems.push({ file: src.file, line: r.line, sel: s, media: r.media.join(' ') });
            }
          }
        }
      }
    }
    // z-index
    for (const d of decls) {
      if (d.prop !== 'z-index') continue;
      const num = /^(-?\d+)$/.test(d.value) ? parseInt(d.value, 10) : null;
      if (num === null) continue;
      zNumericCount++;
      stat.zRaw++;
      zHistogram.set(num, (zHistogram.get(num) || 0) + 1);
      if (stat.zMax === null || num > stat.zMax) stat.zMax = num;
      if (num > Z_THRESHOLD) {
        const allowed = Z_ALLOWLIST[src.file] && Object.prototype.hasOwnProperty.call(Z_ALLOWLIST[src.file], num);
        zAbove.push({ file: src.file, line: r.line, value: num, sel: r.sel, allowed, reason: allowed ? Z_ALLOWLIST[src.file][num] : '' });
      }
    }
    // touch targets
    let minH = null, minW = null, h = null, w = null, impH = false, impW = false;
    for (const d of decls) {
      const px = /^(-?[\d.]+)px$/.exec(d.value.trim());
      if (d.prop === 'min-height' && px) { minH = parseFloat(px[1]); impH = d.important; }
      else if (d.prop === 'min-width' && px) { minW = parseFloat(px[1]); impW = d.important; }
      else if (d.prop === 'height' && px) h = parseFloat(px[1]);
      else if (d.prop === 'width' && px) w = parseFloat(px[1]);
    }
    const underMin = (minH !== null && minH < MIN_TOUCH_PX) || (minW !== null && minW < MIN_TOUCH_PX);
    const underBox = !underMin && ((h !== null && h < MIN_TOUCH_PX && !(minH !== null && minH >= MIN_TOUCH_PX)) || (w !== null && w < MIN_TOUCH_PX && !(minW !== null && minW >= MIN_TOUCH_PX)));
    if (underMin || underBox) {
      for (const s of splitSelectors(r.sel)) {
        if (/::?(before|after|backdrop|placeholder|selection)/.test(s)) continue;
        const primary = TOUCH_PRIMARY.find(p => p.re.test(s));
        if (primary && underMin) {
          touchRaw.push({
            primary: true, primaryName: primary.name, file: src.file, line: r.line, selector: s,
            minH, minW, impH, impW, media: r.media.join(' '), srcOrder: src.order, ri,
          });
          stat.touchUnder++;
        } else if (underMin && looksInteractive(s)) {
          touchWarnings.push({ file: src.file, line: r.line, selector: s, minH, minW, media: r.media.join(' '), kind: src.kind });
          stat.touchUnder++;
        }
      }
    }
  }
  fileStats.push(stat);
}

/* Specificity [ids, classes/attrs/pseudo-classes, elements] — heuristic used
   only to decide whether a later rule really supersedes a legacy one. */
function specificity(sel) {
  const s = sel.replace(/:where\([^)]*\)/g, ' ');
  const ids = (s.match(/#[\w-]+/g) || []).length;
  const classes = (s.match(/\.[\w-]+|\[[^\]]+\]|:(?!:)[\w-]+(?:\((?:[^()]|\([^()]*\))*\))?/g) || []).length;
  const stripped = s.replace(/#[\w-]+|\.[\w-]+|\[[^\]]+\]|::?[\w-]+(?:\((?:[^()]|\([^()]*\))*\))?/g, ' ');
  const elems = (stripped.match(/(?:^|[\s>+~,(])([a-z][\w-]*)/gi) || []).length;
  return [ids, classes, elems];
}
function specGte(a, b) {
  for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] > b[i];
  return true;
}
function terminalCompound(sel) {
  const parts = sel.trim().split(/\s*[\s>+~]\s*/);
  return parts[parts.length - 1] || sel;
}
/** Is a sub-44px primary declaration superseded by a later >=44px declaration? */
function findTouchOverride(hit, prop, important) {
  if (!hit) return hit;
  const hitSpec = specificity(hit.selector);
  for (const r of allRules) {
    const later = r.srcOrder > hit.srcOrder || (r.srcOrder === hit.srcOrder && r.ri > hit.ri);
    if (!later) continue;
    for (const d of r.decls) {
      if (d.prop !== prop) continue;
      const px = /^(-?[\d.]+)px$/.exec(d.value.trim());
      if (!px || parseFloat(px[1]) < MIN_TOUCH_PX) continue;
      if (important && !d.important) continue;
      for (const s of splitSelectors(r.sel)) {
        if (!terminalCompound(s).includes(hit.primaryName)) continue;
        if (specGte(specificity(s), hitSpec)) {
          return { file: r.file, line: r.line, selector: s, value: d.value.trim(), important: d.important };
        }
      }
    }
  }
  return null;
}

function looksInteractive(sel) {
  // examine the right-most compound selector only
  const parts = sel.trim().split(/\s*[\s>+~]\s*/);
  const last = parts[parts.length - 1] || sel;
  if (NON_INTERACTIVE_SUFFIX.test(last)) return false;
  return INTERACTIVE_HINT.test(last) || INTERACTIVE_HINT.test(sel);
}

/* focus ring global */
if (!focusGlobalRule) {
  fail('FOCUS_GLOBAL_MISSING', `${DS_FILE} does not define a global :focus-visible outline rule.`);
}
// a11y.css keeps the app-wide ring the base styles rely on
const a11ySource = sources.find(s => s.file === 'a11y.css');
const a11yHasRing = !!a11ySource && /:focus-visible\s*\{[^}]*outline\s*:\s*(?!none|0)/.test(stripCssComments(a11ySource.css).replace(/\s+/g, ' '));
if (!a11yHasRing) warn('FOCUS_A11Y_RING', 'a11y.css no longer defines its global :focus-visible ring.');

const FOCUS_NONE_ALLOW = [
  // selector fragment, file, reason
  { sel: '.scene-intro:focus', file: 'styles.css', reason: 'focusable <section id="intro"> container; film subagent owns the replacement' },
  { sel: '.decor-section-heading h2:focus', file: 'decor.css', reason: 'programmatic tabindex="-1" heading target' },
  { sel: '.decor-dialog .species-search input:focus', file: 'decor.css', reason: 'input shows a visible box-shadow ring' },
  { sel: '.decor-name-field>input:focus', file: 'decor.css', reason: 'input shows a visible box-shadow ring' },
  { sel: 'dialog.playlist-dialog .mp-search input:focus', file: 'player.css', reason: 'input shows a visible box-shadow ring + :focus-visible rule' },
  { sel: '.snowball-canvas', file: 'assets/snowball.js', reason: 'canvas rule adds outline:none but a :focus-visible rule restores the ring' },
];
const focusNoneUnexpected = focusNoneProblems.filter(p => !FOCUS_NONE_ALLOW.some(a => p.file === a.file && p.sel.replace(/\s+/g, ' ').includes(a.sel)));
if (focusNoneUnexpected.length) {
  for (const p of focusNoneUnexpected) {
    warn('FOCUS_NONE', `${p.file}:${p.line} "${p.sel}" removes the outline on :focus without a visible replacement.`);
  }
}

/* focus-visible coverage summary */
const interactiveSheets = fileStats.filter(s => s.kind === 'css' && s.rules > 0);
const sheetsWithoutFocusVisible = interactiveSheets.filter(s => s.focusVisible === 0);
info('FOCUS_COVERAGE', `${interactiveSheets.length - sheetsWithoutFocusVisible.length}/${interactiveSheets.length} root CSS sheets define local :focus-visible rules; all others rely on the global ring (a11y.css + ${DS_FILE}).` +
  (sheetsWithoutFocusVisible.length ? ` No local rule in: ${sheetsWithoutFocusVisible.map(s => s.file).join(', ')}.` : ''));

/* z-index findings */
const zUnexpected = zAbove.filter(z => !z.allowed);
for (const z of zUnexpected) {
  warn('Z_ABOVE_SCALE', `${z.file}:${z.line} z-index:${z.value} on "${z.sel}" is above ${Z_THRESHOLD} and not allowlisted. Use --ds-z-overlay / --ds-z-toast or extend Z_ALLOWLIST with a reason.`);
}
for (const z of zAbove.filter(z => z.allowed)) {
  info('Z_ALLOWED', `${z.file}:${z.line} z-index:${z.value} on "${z.sel}" — allowlisted: ${z.reason}`);
}

/* touch findings */
const touchOverridden = [];
for (const t of touchRaw) {
  const dims = [t.minH !== null && t.minH < MIN_TOUCH_PX ? `min-height:${t.minH}px` : '', t.minW !== null && t.minW < MIN_TOUCH_PX ? `min-width:${t.minW}px` : ''].filter(Boolean).join(', ');
  // A legacy sub-44 rule is not a violation if a later, >=44px rule with equal
  // or higher specificity supersedes it for the same property (best effort).
  const oH = t.minH !== null && t.minH < MIN_TOUCH_PX ? findTouchOverride(t, 'min-height', t.impH) : null;
  const oW = t.minW !== null && t.minW < MIN_TOUCH_PX ? findTouchOverride(t, 'min-width', t.impW) : null;
  const unresolvedH = t.minH !== null && t.minH < MIN_TOUCH_PX && !oH;
  const unresolvedW = t.minW !== null && t.minW < MIN_TOUCH_PX && !oW;
  if (!unresolvedH && !unresolvedW) {
    const by = [oH, oW].filter(Boolean).map(o => `${o.file}:${o.line} "${truncate(o.selector, 56)}" → ${o.value}`).join(' + ');
    touchOverridden.push({ ...t, by });
    touchPrimaryHits.push({ ...t, overridden: true, by });
    continue;
  }
  touchPrimaryHits.push({ ...t, overridden: false });
}
const touchFailures = touchPrimaryHits.filter(t => !t.overridden);
const seenPrimary = new Set();
for (const t of touchFailures) {
  const key = `${t.file}|${t.primaryName}|${t.line}`;
  if (seenPrimary.has(key)) continue;
  seenPrimary.add(key);
  const dims = [t.minH !== null && t.minH < MIN_TOUCH_PX ? `min-height:${t.minH}px` : '', t.minW !== null && t.minW < MIN_TOUCH_PX ? `min-width:${t.minW}px` : ''].filter(Boolean).join(', ');
  fail('TOUCH_PRIMARY', `${t.file}:${t.line} primary control "${t.selector}" declares ${dims} (< ${MIN_TOUCH_PX}px)${t.media ? ` [${truncate(t.media, 70)}]` : ''}.`);
}
for (const t of touchPrimaryHits.filter(x => x.overridden)) {
  info('TOUCH_PRIMARY_OVERRIDDEN', `${t.file}:${t.line} legacy "${t.selector}" (${t.minH !== null && t.minH < 44 ? `min-height:${t.minH}px` : `min-width:${t.minW}px`}) is superseded at runtime by ${t.by}. Clean up when its owner migrates the sheet.`);
}
const touchByFile = new Map();
for (const t of touchWarnings) {
  if (!touchByFile.has(t.file)) touchByFile.set(t.file, []);
  touchByFile.get(t.file).push(t);
}
let touchWarnCount = 0;
for (const [file, list] of touchByFile) {
  touchWarnCount += list.length;
  const sample = list.slice(0, 5).map(t => `L${t.line} ${t.selector}${t.minH !== null && t.minH < 44 ? ` (min-h ${t.minH}px)` : ''}${t.minW !== null && t.minW < 44 ? ` (min-w ${t.minW}px)` : ''}${t.media ? ` [${truncate(t.media.replace(/^@media\s*/, ''), 42)}]` : ''}`).join(' ; ');
  warn('TOUCH_UNDER_44', `${file}: ${list.length} interactive-looking declaration(s) under 44px — ${sample}${list.length > 5 ? ' ; …' : ''}`);
}

/* token adoption */
const adoption = [];
for (const f of TOKEN_EXPECTED) {
  const stat = fileStats.find(s => s.file === f);
  if (!stat) { adoption.push({ file: f, refs: 0, exists: false }); continue; }
  adoption.push({ file: f, refs: stat.dsTokenRefs, exists: true });
}
for (const f of TOKEN_REQUIRED) {
  const a = adoption.find(x => x.file === f);
  if (!a) { fail('TOKEN_REQUIRED_MISSING_FILE', `TOKEN_REQUIRED lists ${f}, but the file is not part of the project.`); continue; }
  if (a.refs === 0) fail('TOKEN_REQUIRED_UNUSED', `${f} is in TOKEN_REQUIRED but consumes no var(--ds-*) token.`);
  else info('TOKEN_REQUIRED_OK', `${f} consumes ${a.refs} --ds-* token reference(s).`);
}
const adopted = adoption.filter(a => a.refs > 0);
const notAdopted = adoption.filter(a => a.exists && a.refs === 0);
for (const a of notAdopted) {
  warn('TOKEN_NOT_ADOPTED', `${a.file} does not consume any var(--ds-*) token yet (migration in progress — see docs/GUI-AUDIT.md § Token adoption map).`);
}
for (const a of adoption.filter(x => !x.exists)) {
  warn('TOKEN_FILE_MISSING', `${a.file} is listed in TOKEN_EXPECTED but no longer exists; update the list in tools/ds-audit.mjs.`);
}
// any other root css consuming ds tokens (e.g. new sheets) is reported as info
for (const s of fileStats) {
  if (s.kind === 'css' && !TOKEN_EXEMPT.has(s.file) && !TOKEN_EXPECTED.includes(s.file) && s.dsTokenRefs > 0) {
    info('TOKEN_ADOPTED_EXTRA', `${s.file} consumes ${s.dsTokenRefs} --ds-* token reference(s).`);
  }
}

/* ------------------------------------------------------------------ output */

function truncate(s, n) { return s.length > n ? s.slice(0, n - 1) + '…' : s; }

const result = {
  ok: failures.length === 0,
  root: ROOT,
  tokens: { required: REQUIRED_TOKENS.length, found: tokensBase.size, missing: missingTokens, highContrastOverrides: tokensHc.size },
  contrast: {
    pairs: contrastRows.length,
    passed: contrastRows.filter(r => r.status === 'pass').length,
    failed: contrastRows.filter(r => r.status === 'fail').length,
    skipped: contrastRows.filter(r => r.status === 'skip').length,
    rows: contrastRows,
  },
  sources: fileStats.map(s => ({ ...s, focusVisibleSelectors: undefined })),
  zIndex: { threshold: Z_THRESHOLD, rawDeclarations: zNumericCount, histogram: Object.fromEntries([...zHistogram.entries()].sort((a, b) => a[0] - b[0])), above: zAbove },
  touch: { primaryViolations: touchFailures.length, legacyOverridden: touchOverridden.length, warnings: touchWarnCount, overridden: touchOverridden, warningsList: touchWarnings },
  adoption,
  failures, warnings, infos,
};

if (OPT.json) {
  console.log(JSON.stringify(result, null, 2));
  process.exit(failures.length ? 1 : 0);
}

const C = process.stdout.isTTY && !process.env.NO_COLOR
  ? { r: '\x1b[0m', b: '\x1b[1m', dim: '\x1b[2m', g: '\x1b[32m', y: '\x1b[33m', red: '\x1b[31m', c: '\x1b[36m' }
  : { r: '', b: '', dim: '', g: '', y: '', red: '', c: '' };
const line = (s = '') => console.log(s);
const heading = t => line(`\n${C.b}${t}${C.r}`);

line(`${C.b}Noël · Design System audit${C.r} ${C.dim}(${ROOT})${C.r}`);
line(`${C.dim}charter: docs/DESIGN-SYSTEM.md · audit: docs/GUI-AUDIT.md${C.r}`);

heading('1. Tokens & contrast');
line(`  tokens   : ${tokensBase.size} --ds-* found · ${REQUIRED_TOKENS.length} required · ${missingTokens.length} missing · ${tokensHc.size} high-contrast override(s)`);
const baseRows = contrastRows.filter(r => r.label === 'base');
const hcRows = contrastRows.filter(r => r.label !== 'base');
const passed = contrastRows.filter(r => r.status === 'pass').length;
const failed = contrastRows.filter(r => r.status === 'fail').length;
const skipped = contrastRows.filter(r => r.status === 'skip').length;
line(`  contrast : ${passed} passed · ${failed} failed · ${skipped} skipped  (base ${baseRows.length} pairs${hcRows.length ? ` + high-contrast ${hcRows.length}` : ''})`);
if (OPT.verbose) {
  for (const r of contrastRows) {
    if (r.status === 'skip') line(`    ${C.dim}skip ${r.label.padEnd(22)} ${r.fg} on ${r.bg} — ${r.detail}${C.r}`);
    else line(`    ${r.status === 'pass' ? C.g + 'pass' : C.red + 'FAIL'} ${r.ratio.toFixed(2).padStart(5)}:1 ${C.r}${C.dim}${r.label.padEnd(22)}${C.r} ${r.fg} on ${r.bg} ${C.dim}(min ${r.min})${C.r}`);
  }
} else if (baseRows.length) {
  const ratios = baseRows.filter(r => r.ratio).map(r => r.ratio);
  const minRow = baseRows.filter(r => r.ratio).sort((a, b) => a.ratio - b.ratio)[0];
  if (minRow) line(`  lowest   : ${minRow.ratio.toFixed(2)}:1 — ${minRow.fg} on ${minRow.bg} ${C.dim}(min ${minRow.min}; ${minRow.note})${C.r}`);
}

heading('2. index.html integration');
if (html) {
  const dsLink = /<link\b[^>]*design-system\.css[^>]*>/i.test(html);
  const stylesAt = html.search(/<link\b[^>]*href=["'][^"']*styles\.css/i);
  const dsAt = html.search(/<link\b[^>]*design-system\.css/i);
  if (!dsLink) line(`  ${C.y}!${C.r} ${DS_FILE} is NOT linked yet.`);
  else if (stylesAt >= 0 && dsAt > stylesAt) line(`  ${C.red}✗${C.r} ${DS_FILE} is linked after styles.css`);
  else line(`  ${C.g}✓${C.r} ${DS_FILE} is linked before styles.css (line ${html.slice(0, dsAt).split('\n').length})`);
}

heading('3. Stylesheets scanned');
line(`  ${fileStats.length} source(s): root *.css + inline <style> + CSS embedded in assets/*.js`);
for (const s of fileStats) {
  const flags = [];
  if (s.focusVisible) flags.push(`focus-visible:${s.focusVisible}`);
  if (s.dsTokenRefs) flags.push(`--ds refs:${s.dsTokenRefs}`);
  if (s.touchUnder) flags.push(`touch<44:${s.touchUnder}`);
  if (s.rules === 0) flags.push('no rules parsed');
  line(`  ${s.file.padEnd(26)} ${String(s.rules).padStart(4)} rules  ${C.dim}${flags.join(' · ') || '—'}${C.r}`);
}
line(`  focus    : global ring in ${DS_FILE} ${focusGlobalRule ? C.g + '✓' + C.r : C.red + '✗' + C.r} · a11y.css ring ${a11yHasRing ? C.g + '✓' + C.r : C.y + '?' + C.r}`);
for (const i of infos.filter(x => x.code === 'FOCUS_COVERAGE')) line(`  ${C.dim}${i.msg}${C.r}`);

heading(`4. z-index scale (target 10/20/30/50/60; > ${Z_THRESHOLD} allowlisted only)`);
const hist = [...zHistogram.entries()].sort((a, b) => a[0] - b[0]);
line(`  ${zNumericCount} numeric declarations · histogram ${hist.map(([v, n]) => `${v}×${n}`).join(' ')}`);
line(`  above ${Z_THRESHOLD}: ${zAbove.length} (${zAbove.filter(z => z.allowed).length} allowlisted, ${zUnexpected.length} unexpected)`);
for (const z of zAbove.filter(z => z.allowed)) line(`  ${C.dim}• ${z.file}:${z.line} z-index:${z.value} ${truncate(z.sel, 48)} — allowlisted${C.r}`);

heading('5. Touch targets (< 44px explicit min-* on interactive selectors)');
line(`  primary violations: ${touchFailures.length} ${touchFailures.length ? C.red + '✗' + C.r : C.g + '✓' + C.r} · legacy rules superseded by a later sheet: ${touchOverridden.length} · warnings: ${touchWarnCount} across ${touchByFile.size} sheet(s)`);
for (const t of touchOverridden) line(`  ${C.dim}• ${t.file}:${t.line} "${truncate(t.selector, 44)}" (${t.minH !== null && t.minH < 44 ? `min-h ${t.minH}px` : `min-w ${t.minW}px`}) → ${t.by}${C.r}`);

heading('6. Token adoption');
line(`  ${adopted.length}/${adoption.length} expected component sheets consume var(--ds-*): ${adopted.length ? adopted.map(a => `${a.file} (${a.refs})`).join(', ') : 'none yet'}`);
if (notAdopted.length) line(`  ${C.y}pending${C.r}: ${notAdopted.map(a => a.file).join(', ')} ${C.dim}(see docs/GUI-AUDIT.md § Token adoption map)${C.r}`);
if (TOKEN_REQUIRED.length) line(`  enforced (TOKEN_REQUIRED): ${TOKEN_REQUIRED.join(', ')}`);

if (OPT.verbose) {
  for (const i of infos) line(`  ${C.dim}info [${i.code}] ${i.msg}${C.r}`);
}

if (warnings.length) {
  heading(`Warnings (${warnings.length}) — not fatal, route to owners`);
  for (const w of warnings) line(`  ${C.y}!${C.r} [${w.code}] ${w.msg}`);
}
if (failures.length) {
  heading(`Failures (${failures.length})`);
  for (const f of failures) line(`  ${C.red}✗${C.r} [${f.code}] ${f.msg}`);
}
heading('Result');
line(failures.length
  ? `  ${C.red}${C.b}FAIL${C.r} — ${failures.length} failure(s), ${warnings.length} warning(s)`
  : `  ${C.g}${C.b}PASS${C.r} — 0 failures, ${warnings.length} warning(s) (${C.dim}warnings are migration items tracked in docs/GUI-AUDIT.md${C.r})`);
process.exit(failures.length ? 1 : 0);
