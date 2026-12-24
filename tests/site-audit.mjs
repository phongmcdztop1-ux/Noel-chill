// Noël — site audit: PWA installability/offline shell, SEO/social metadata,
// accessibility shell (skip link, focus, reduced motion) and generic layout
// overlap checks for the intro and the room at four viewports.
//
// Usage:  node tests/site-audit.mjs
// Env:    NOEL_URL (default http://127.0.0.1:8081/), CHROME_BIN, NOEL_CDP_PORT
// Output: artifacts/site-audit-report.json, artifacts/site-audit-*.png
// No npm packages: Chrome DevTools Protocol through tests/cdp.mjs (Node 22+).
import { mkdirSync, writeFileSync } from 'node:fs';
import { launch, delay } from './cdp.mjs';

const base = process.env.NOEL_URL || 'http://127.0.0.1:8081/';
const outDir = 'artifacts';
mkdirSync(outDir, { recursive: true });

const VIEWPORTS = [
  { width: 320, height: 568, mobile: true },
  { width: 390, height: 844, mobile: true },
  { width: 768, height: 1024, mobile: false },
  { width: 1440, height: 900, mobile: false },
];
const SKIP_LINK = '#skip-link';
const startedAt = Date.now();
const report = {
  url: base,
  startedAt: new Date(startedAt).toISOString(),
  durationMs: 0,
  complete: false,
  passed: 0, failed: 0, skipped: 0,
  checks: [],
  warnings: [],
  screenshots: [],
  timings: [],
  pageErrors: [],
  httpErrors: [],
};

function record(name, status, detail, ms) {
  const entry = { name, status, ms: ms ?? 0 };
  if (detail !== undefined) entry.detail = detail;
  report.checks.push(entry);
  if (status === 'pass') report.passed++;
  else if (status === 'fail') report.failed++;
  else report.skipped++;
  const mark = status === 'pass' ? 'PASS' : status === 'fail' ? 'FAIL' : 'SKIP';
  const suffix = detail === undefined || status === 'pass' ? ''
    : ` — ${typeof detail === 'string' ? detail : JSON.stringify(detail)}`;
  const slow = ms !== undefined && status !== 'pass' ? ` [${ms}ms]` : '';
  console.log(`${mark} ${name}${suffix}${slow}`);
  return status !== 'fail';
}

async function check(name, fn) {
  const started = Date.now();
  try {
    const result = await fn();
    const ms = Date.now() - started;
    if (result === false) return record(name, 'fail', 'condition was false', ms);
    if (result && result.skip) return record(name, 'skip', result.detail ?? result.reason, ms);
    if (result && result.ok === false) return record(name, 'fail', result.detail ?? 'condition was false', ms);
    return record(name, 'pass', result && typeof result === 'object' ? result.detail : undefined, ms);
  } catch (error) {
    return record(name, 'fail', error && error.message ? error.message : String(error), Date.now() - started);
  }
}

function warn(name, detail) {
  report.warnings.push({ name, detail });
}

/* ------------------------------------------------------------------ */
/* Static HTML / manifest / asset checks (plain fetch, no browser)     */
/* ------------------------------------------------------------------ */

function attr(html, tag, key, value) {
  const re = new RegExp(`<${tag}\\b[^>]*\\b${key}\\s*=\\s*["']${value}["'][^>]*>`, 'i');
  return re.exec(html)?.[0] ?? null;
}
function metaContent(html, key) {
  for (const tag of html.match(/<meta\b[^>]*>/gi) ?? []) {
    const name = /\b(?:name|property)\s*=\s*["']([^"']+)["']/i.exec(tag)?.[1];
    if (name && name.toLowerCase() === key.toLowerCase()) {
      return /\bcontent\s*=\s*["']([^"']*)["']/i.exec(tag)?.[1] ?? '';
    }
  }
  return null;
}
function linkHref(html, rel) {
  for (const tag of html.match(/<link\b[^>]*>/gi) ?? []) {
    const rels = (/\brel\s*=\s*["']([^"']+)["']/i.exec(tag)?.[1] ?? '').toLowerCase().split(/\s+/);
    if (rels.includes(rel)) {
      const href = /\bhref\s*=\s*["']([^"']+)["']/i.exec(tag)?.[1];
      if (href) return href;
    }
  }
  return null;
}
const isAbsoluteHttp = value => /^https?:\/\//i.test(value || '');
const assetPathFrom = (value, marker = '/assets/') => {
  try {
    const pathname = new URL(value, base).pathname;
    const at = pathname.indexOf(marker);
    return at >= 0 ? pathname.slice(at + 1) : null;
  } catch { return null; }
};
async function fetchStatus(url) {
  try {
    const response = await fetch(url, { redirect: 'follow' });
    const type = response.headers.get('content-type') || '';
    const text = response.ok ? await response.text() : '';
    return { ok: response.ok, status: response.status, type, text, url: response.url };
  } catch (error) {
    return { ok: false, status: 0, type: '', text: '', error: String(error), url };
  }
}

let html = '';

async function staticChecks() {
  await check('HTML shell: language, title, description, canonical and robots', async () => {
    const page = await fetchStatus(base);
    if (!page.ok) return { ok: false, detail: `GET ${base} → ${page.status || page.error}` };
    html = page.text;
    const problems = [];
    if (!/<html\b[^>]*\blang\s*=\s*["']vi["']/i.test(html)) problems.push('html lang="vi" missing');
    const title = /<title>([^<]{3,})<\/title>/i.exec(html)?.[1]?.trim();
    if (!title) problems.push('title missing');
    if (!(metaContent(html, 'description') || '').trim()) problems.push('meta description missing');
    const robots = metaContent(html, 'robots') || '';
    if (!/\bindex\b/i.test(robots) || !/\bfollow\b/i.test(robots)) problems.push(`robots is "${robots}"`);
    const canonical = linkHref(html, 'canonical');
    if (!isAbsoluteHttp(canonical)) problems.push(`canonical is not absolute: ${canonical}`);
    const themeColor = metaContent(html, 'theme-color') || '';
    if (!/^#[0-9a-f]{6}$/i.test(themeColor)) problems.push(`theme-color invalid: ${themeColor}`);
    if (!/<noscript\b/i.test(html)) problems.push('noscript fallback missing');
    return problems.length ? { ok: false, detail: problems.join('; ') } : { detail: `${title} · robots="${robots}" · canonical=${canonical}` };
  });

  await check('Social metadata: Open Graph, Twitter card and alt text', async () => {
    const problems = [];
    const og = {
      'og:type': 'website', 'og:locale': 'vi_VN', 'og:title': null, 'og:description': null,
      'og:url': null, 'og:image': null, 'og:image:alt': null, 'og:image:width': null, 'og:image:height': null,
    };
    for (const [key, expected] of Object.entries(og)) {
      const value = metaContent(html, key);
      if (!value) problems.push(`${key} missing`);
      else if (expected && value !== expected) problems.push(`${key} is "${value}"`);
      else if (['og:url', 'og:image'].includes(key) && !isAbsoluteHttp(value)) problems.push(`${key} is not absolute: ${value}`);
    }
    if (metaContent(html, 'twitter:card') !== 'summary_large_image') problems.push('twitter:card is not summary_large_image');
    for (const key of ['twitter:title', 'twitter:description', 'twitter:image', 'twitter:image:alt']) {
      const value = metaContent(html, key);
      if (!value) problems.push(`${key} missing`);
      else if (key === 'twitter:image' && !isAbsoluteHttp(value)) problems.push(`${key} is not absolute: ${value}`);
    }
    const image = metaContent(html, 'og:image');
    const twitterImage = metaContent(html, 'twitter:image');
    if (image && twitterImage && image !== twitterImage) problems.push('og:image and twitter:image differ');
    return problems.length ? { ok: false, detail: problems.join('; ') } : { detail: `og:image=${image}` };
  });

  await check('Structured data: JSON-LD WebSite + CreativeWork in Vietnamese', async () => {
    const blocks = [...html.matchAll(/<script\b[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
    if (!blocks.length) return { ok: false, detail: 'no application/ld+json block' };
    const nodes = [];
    for (const [, body] of blocks) {
      const data = JSON.parse(body);
      for (const node of Array.isArray(data) ? data : data['@graph'] ?? [data]) nodes.push(node);
    }
    const types = nodes.map(node => node?.['@type']);
    const problems = [];
    if (!types.includes('WebSite')) problems.push('WebSite node missing');
    if (!types.some(type => ['CreativeWork', 'WebPage', 'Article'].includes(type))) problems.push('CreativeWork/WebPage node missing');
    for (const node of nodes) {
      if (!String(node.inLanguage || '').toLowerCase().startsWith('vi')) problems.push(`${node['@type']} inLanguage is "${node.inLanguage}"`);
      if (!node.name) problems.push(`${node['@type']} name missing`);
    }
    for (const node of nodes) {
      if (node.aggregateRating || node.review) problems.push('unverifiable rating/review present');
    }
    return problems.length ? { ok: false, detail: problems.join('; ') } : { detail: `${types.join(', ')} · inLanguage=vi` };
  });

  await check('Accessibility CSS and helper scripts are served', async () => {
    const links = [...html.matchAll(/<link\b[^>]*rel\s*=\s*["']stylesheet["'][^>]*>/gi)].map(match => match[0]);
    const hrefs = links.map(tag => /\bhref\s*=\s*["']([^"']+)["']/i.exec(tag)?.[1]).filter(Boolean);
    let css = '';
    const failed = [];
    for (const href of hrefs) {
      const result = await fetchStatus(new URL(href, base).href);
      if (!result.ok) failed.push(`${href} → ${result.status || result.error}`);
      else css += '\n' + result.text;
    }
    const requirements = {
      'skip-link rule': /\.skip-link\b/,
      'prefers-contrast rule': /prefers-contrast\s*:\s*more/,
      'forced-colors rule': /forced-colors\s*:\s*active/,
      'reduced-motion safety net': /data-motion\s*=\s*["']?reduce/,
    };
    const missing = Object.entries(requirements).filter(([, re]) => !re.test(css)).map(([name]) => name);
    for (const script of ['assets/a11y.js', 'assets/pwa.js']) {
      const result = await fetchStatus(new URL(script, base).href);
      if (!result.ok) failed.push(`${script} → ${result.status || result.error}`);
    }
    if (failed.length || missing.length) {
      return { ok: false, detail: [failed.join('; '), missing.length ? `CSS missing: ${missing.join(', ')}` : ''].filter(Boolean).join(' | ') };
    }
    return { detail: `${hrefs.length} stylesheets; a11y markers present; pwa.js + a11y.js reachable` };
  });

  await check('Manifest: linked, valid JSON, standalone, vi, icons (any + maskable)', async () => {
    const href = linkHref(html, 'manifest');
    if (!href) return { ok: false, detail: 'no <link rel="manifest">' };
    const manifestUrl = new URL(href, base).href;
    const result = await fetchStatus(manifestUrl);
    if (!result.ok) return { ok: false, detail: `manifest ${manifestUrl} → ${result.status || result.error}` };
    let manifest;
    try { manifest = JSON.parse(result.text); } catch (error) { return { ok: false, detail: `manifest is not valid JSON: ${error.message}` }; }
    const problems = [];
    if (!manifest.name || !manifest.short_name) problems.push('name/short_name missing');
    if (!manifest.description) problems.push('description missing');
    if (manifest.lang !== 'vi') problems.push(`lang is "${manifest.lang}"`);
    if (manifest.display !== 'standalone') problems.push(`display is "${manifest.display}"`);
    if (!/^#[0-9a-f]{6}$/i.test(manifest.background_color || '')) problems.push('background_color missing');
    if (!/^#[0-9a-f]{6}$/i.test(manifest.theme_color || '')) problems.push('theme_color missing');
    if (!manifest.start_url || !manifest.scope) problems.push('start_url/scope missing');
    const start = new URL(manifest.start_url || './', manifestUrl);
    const scope = new URL(manifest.scope || './', manifestUrl);
    const pageUrl = new URL(base);
    if (start.origin !== pageUrl.origin || scope.origin !== pageUrl.origin) problems.push('start_url/scope are not same-origin');
    if (!pageUrl.pathname.startsWith(scope.pathname)) problems.push(`page path ${pageUrl.pathname} is outside scope ${scope.pathname}`);
    const icons = Array.isArray(manifest.icons) ? manifest.icons : [];
    if (icons.length < 2) problems.push('fewer than 2 icons');
    if (!icons.some(icon => Number.parseInt(icon.sizes, 10) >= 192)) problems.push('no icon >= 192px');
    if (!icons.some(icon => /\bany\b/.test(icon.purpose || '') )) problems.push('no purpose "any" icon');
    if (!icons.some(icon => /\bmaskable\b/.test(icon.purpose || ''))) problems.push('no maskable icon');
    const iconResults = [];
    for (const icon of icons) {
      const iconUrl = new URL(icon.src, manifestUrl).href;
      const fetched = await fetchStatus(iconUrl);
      iconResults.push({ src: icon.src, status: fetched.status, type: fetched.type });
      if (!fetched.ok) problems.push(`icon ${icon.src} → ${fetched.status || fetched.error}`);
      else if (!/^image\//i.test(fetched.type)) problems.push(`icon ${icon.src} has content-type "${fetched.type}"`);
    }
    // Only the four largest icon fetches are kept as text; report sizes instead.
    const iconSummary = icons.map(icon => `${icon.src} (${icon.sizes}${icon.purpose ? ', ' + icon.purpose : ''})`).join(', ');
    return problems.length ? { ok: false, detail: problems.join('; ') } : { detail: `${manifest.name} · scope=${scope.pathname} · icons: ${iconSummary}` };
  });

  await check('Icons, apple-touch-icon and share preview image are reachable', async () => {
    const problems = [];
    const found = [];
    const apple = linkHref(html, 'apple-touch-icon');
    if (!apple) problems.push('apple-touch-icon link missing');
    const iconLinks = [...html.matchAll(/<link\b[^>]*rel\s*=\s*["']icon["'][^>]*>/gi)].map(match => match[0]);
    if (!iconLinks.length) problems.push('no rel=icon link');
    for (const href of [apple, ...iconLinks.map(tag => /\bhref\s*=\s*["']([^"']+)["']/i.exec(tag)?.[1])].filter(Boolean)) {
      const result = await fetchStatus(new URL(href, base).href);
      if (!result.ok) problems.push(`${href} → ${result.status || result.error}`);
      else if (!/^image\//i.test(result.type)) problems.push(`${href} type "${result.type}"`);
      else found.push(href);
    }
    // og:image points at the deployed absolute URL; check the same relative asset on this origin.
    const ogImage = metaContent(html, 'og:image');
    const previewPath = assetPathFrom(ogImage);
    if (!previewPath) problems.push(`cannot map og:image to a local asset: ${ogImage}`);
    else {
      const result = await fetchStatus(new URL(previewPath, base).href);
      if (!result.ok) problems.push(`share preview ${previewPath} → ${result.status || result.error}`);
      else if (!/^image\/png/i.test(result.type)) problems.push(`share preview type "${result.type}"`);
      else found.push(`${previewPath} (og:image, ${result.text.length} chars)`);
    }
    const pwaMeta = ['apple-mobile-web-app-capable', 'apple-mobile-web-app-title', 'mobile-web-app-capable'];
    const missingMeta = pwaMeta.filter(key => metaContent(html, key) === null);
    if (missingMeta.length) problems.push(`missing meta: ${missingMeta.join(', ')}`);
    if (metaContent(html, 'color-scheme') === null) problems.push('meta color-scheme missing');
    return problems.length ? { ok: false, detail: problems.join('; ') } : { detail: found.join(' | ') };
  });
}

/* ------------------------------------------------------------------ */
/* In-page layout audit (self-contained: serialized by api.run)        */
/* ------------------------------------------------------------------ */

function auditLayout(options) {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const doc = document.documentElement;
  const body = document.body;
  const describe = el => {
    if (!el) return 'nothing';
    const tag = String(el.tagName || '').toLowerCase();
    const id = el.id ? `#${el.id}` : '';
    let cls = '';
    if (typeof el.className === 'string' && el.className.trim()) {
      cls = '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.');
    }
    const text = ((el.getAttribute && (el.getAttribute('aria-label') || el.textContent)) || '')
      .trim().replace(/\s+/g, ' ').slice(0, 34);
    return `${tag}${id}${cls}${text ? ` "${text}"` : ''}`;
  };
  const visible = el => {
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || cs.visibility === 'collapse') return false;
    if (Number(cs.opacity) === 0) return false;
    const r = el.getBoundingClientRect();
    return r.width > 1 && r.height > 1;
  };
  const rectOf = el => {
    const r = el.getBoundingClientRect();
    return { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height };
  };
  const round = value => Math.round(value * 10) / 10;

  // Start from the top so measurements and screenshots share a baseline.
  window.scrollTo({ top: 0, left: 0, behavior: 'instant' });

  const overflowX = Math.max(doc.scrollWidth, body ? body.scrollWidth : 0) - vw;

  // Offenders only matter when the page itself overflows; list the widest ones then.
  let overflowOffenders = [];
  if (overflowX > 1) {
    for (const el of document.querySelectorAll('body *')) {
      if (!visible(el)) continue;
      const r = el.getBoundingClientRect();
      if (r.right > vw + 1 || r.left < -1) {
        const cs = getComputedStyle(el);
        if (cs.position === 'fixed') continue;
        overflowOffenders.push({ el: describe(el), left: round(r.left), right: round(r.right), position: cs.position });
      }
    }
    overflowOffenders = overflowOffenders.slice(0, 14);
  }

  // Critical blocks must stay inside the horizontal viewport (vertical page scroll is fine).
  const criticalSelectors = ['#room', '.room-content', '.room-heading', '.music-card', '.room-quest', '.room-footer',
    '.intro-content', '.winter-launch', '.contest-strip', '#room canvas', '.tree-viewport'];
  const criticalOutOfView = [];
  for (const selector of criticalSelectors) {
    for (const el of document.querySelectorAll(selector)) {
      if (!visible(el)) continue;
      const r = el.getBoundingClientRect();
      if (r.left < -1 || r.right > vw + 1) {
        criticalOutOfView.push({ el: describe(el), left: round(r.left), right: round(r.right) });
      }
    }
  }

  const interactiveSelector = 'a[href], button, input:not([type="hidden"]), select, textarea, summary, [role="button"], [tabindex]:not([tabindex="-1"])';
  const isHiddenDeep = el => Boolean(el.closest('[hidden], [inert], dialog:not([open])'));
  const interactive = [...document.querySelectorAll(interactiveSelector)]
    .filter(el => !isHiddenDeep(el) && !el.disabled && visible(el));

  // Pairwise overlap between interactive controls visible in the initial viewport.
  const inView = el => {
    const r = el.getBoundingClientRect();
    return r.right > 0 && r.bottom > 0 && r.left < vw && r.top < vh;
  };
  // Container-like focus targets (a whole section, a large region) are not controls
  // for overlap purposes; their children are tested individually.
  const isContainer = el => {
    if (/^(section|main|article|aside|header|footer|nav|form|dialog)$/i.test(el.tagName)) return true;
    const r = el.getBoundingClientRect();
    return r.width * r.height > vw * vh * 0.4;
  };
  const overlaps = [];
  const nested = [];
  const visibleNow = interactive.filter(inView);
  const rects = new Map(visibleNow.map(el => [el, el.getBoundingClientRect()]));
  const compact = visibleNow.filter(el => !isContainer(el) && !el.querySelector('a[href], button, input, select, textarea, [role="button"]'));
  for (let i = 0; i < compact.length; i++) {
    for (let j = i + 1; j < compact.length; j++) {
      const a = compact[i], b = compact[j];
      const ra = rects.get(a), rb = rects.get(b);
      if (a.contains(b) || b.contains(a)) {
        // Nested interactive elements are unusual; report only when it is not a label pattern.
        if (!a.closest('label') && !b.closest('label')) nested.push([describe(a), describe(b)]);
        continue;
      }
      const w = Math.min(ra.right, rb.right) - Math.max(ra.left, rb.left);
      const h = Math.min(ra.bottom, rb.bottom) - Math.max(ra.top, rb.top);
      if (w > 0 && h > 0) {
        const area = w * h;
        if (area > 16) {
          const small = Math.min(ra.width * ra.height, rb.width * rb.height);
          overlaps.push({ a: describe(a), b: describe(b), area: Math.round(area), ratio: round(area / Math.max(1, small)) });
        }
      }
    }
  }

  // Touch targets smaller than 44px (reported as warnings, not failures).
  const smallTargets = [];
  for (const el of visibleNow) {
    const r = rects.get(el);
    if (r.width < 44 - 0.5 || r.height < 44 - 0.5) {
      smallTargets.push({ el: describe(el), width: round(r.width), height: round(r.height) });
    }
  }

  // Center-point hit testing. Controls outside the viewport are scrolled into view first.
  const hitFailures = [];
  const offscreen = [];
  for (const el of interactive) {
    if (el.matches(options.skipSelector)) continue;
    const before = el.getBoundingClientRect();
    const fullyInside = before.top >= 0 && before.left >= 0 && before.bottom <= vh && before.right <= vw;
    if (!fullyInside) {
      try { el.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' }); } catch { /* ignore */ }
    }
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    if (cx < 1 || cy < 1 || cx > vw - 1 || cy > vh - 1) {
      offscreen.push({ el: describe(el), top: round(r.top), left: round(r.left) });
      continue;
    }
    const top = document.elementFromPoint(cx, cy);
    if (!top) {
      hitFailures.push({ el: describe(el), coveredBy: 'nothing (no hit target)', center: [Math.round(cx), Math.round(cy)] });
      continue;
    }
    if (top === el || el.contains(top)) continue;
    const label = el.closest('label');
    if (label && (top === label || label.contains(top))) continue;
    if (el.matches('input, select, textarea') && top.closest('label') === label) continue;
    hitFailures.push({ el: describe(el), coveredBy: describe(top), center: [Math.round(cx), Math.round(cy)] });
  }

  // Text clipped inside key regions (warnings only; ellipsis truncation is intentional design).
  const clipped = [];
  const clipRoots = document.querySelectorAll('.music-card, .room-quest, .room-footer, .winter-launch, .room-heading, .intro-content');
  for (const root of clipRoots) {
    for (const el of root.querySelectorAll('*')) {
      if (clipped.length >= 10) break;
      if (!visible(el)) continue;
      if (el.closest('[aria-hidden="true"]')) continue; // decorative glyphs/sparkles
      // Only elements that directly hold text; layout wrappers are not "text".
      const hasOwnText = [...el.childNodes].some(node => node.nodeType === 3 && node.textContent.trim().length > 0);
      if (!hasOwnText) continue;
      const cs = getComputedStyle(el);
      if (cs.overflowX === 'visible' || cs.textOverflow === 'ellipsis') continue;
      if (el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 2) {
        clipped.push({ el: describe(el), scrollWidth: el.scrollWidth, clientWidth: el.clientWidth });
      }
    }
  }

  // Restore the page to the top so the next step (screenshot) is reproducible.
  window.scrollTo({ top: 0, left: 0, behavior: 'instant' });

  return {
    viewport: [vw, vh],
    scrollWidth: doc.scrollWidth,
    clientWidth: doc.clientWidth,
    overflowX: Math.round(overflowX),
    overflowOffenders,
    criticalOutOfView,
    interactiveCount: interactive.length,
    visibleInteractive: visibleNow.length,
    overlaps: overlaps.slice(0, 12),
    nested: nested.slice(0, 6),
    hitFailures: hitFailures.slice(0, 14),
    smallTargets: smallTargets.slice(0, 12),
    offscreen: offscreen.slice(0, 10),
    clipped,
  };
}

async function runLayoutAudit(stage, viewport, screenshot = true) {
  const { width, height, mobile } = viewport;
  await api.viewport(width, height, mobile);
  await delay(350);
  await api.eval('document.fonts.ready.then(() => true)');
  await delay(120);
  const label = `${stage} ${width}x${height}`;
  let data = null;
  const measuredAt = Date.now();
  const timing = { stage, viewport: `${width}x${height}`, measureMs: 0, shotMs: 0 };
  report.timings.push(timing);
  try {
    data = await api.run(auditLayout, { skipSelector: SKIP_LINK });
  } catch (error) {
    record(`${label}: layout audit runs`, 'fail', error.message, Date.now() - measuredAt);
    return null;
  }
  timing.measureMs = Date.now() - measuredAt;
  await check(`${label}: no horizontal page overflow`, () => {
    if (data.overflowX <= 1) return { detail: `scrollWidth ${data.scrollWidth}px = viewport ${data.viewport[0]}px` };
    return { ok: false, detail: `overflow ${data.overflowX}px (scrollWidth ${data.scrollWidth}px); widest: ${JSON.stringify(data.overflowOffenders.slice(0, 5))}` };
  });
  await check(`${label}: interactive controls are not covered at their center`, () => {
    if (!data.hitFailures.length) return { detail: `${data.interactiveCount} controls hit-tested` };
    return { ok: false, detail: `${data.hitFailures.length} covered: ${JSON.stringify(data.hitFailures.slice(0, 6))}` };
  });
  await check(`${label}: interactive controls do not overlap each other`, () => {
    if (!data.overlaps.length) return { detail: `${data.visibleInteractive} controls in view, no overlaps > 16px²` };
    return { ok: false, detail: JSON.stringify(data.overlaps.slice(0, 5)) };
  });
  await check(`${label}: key blocks stay inside the horizontal viewport`, () => {
    if (!data.criticalOutOfView.length) return { detail: 'heading, player, note, footer, tree and dock inside viewport width' };
    return { ok: false, detail: JSON.stringify(data.criticalOutOfView.slice(0, 6)) };
  });
  if (data.smallTargets.length) warn(`${label}: touch targets under 44px`, data.smallTargets);
  if (data.offscreen.length) warn(`${label}: interactive controls still offscreen after scrolling`, data.offscreen);
  if (data.clipped.length) warn(`${label}: text clipped inside key regions`, data.clipped);
  if (data.nested.length) warn(`${label}: nested interactive elements`, data.nested);
  if (!screenshot) return data;
  const shot = `${outDir}/site-audit-${stage}-${width}x${height}.png`;
  const shotStarted = Date.now();
  try {
    // A slow software-rendered canvas must not blow the 60 s audit budget.
    await Promise.race([
      api.shot(shot),
      new Promise((_, reject) => setTimeout(() => reject(Error('screenshot timed out after 10s')), 10000)),
    ]);
    report.screenshots.push(shot);
  } catch (error) {
    warn(`${label}: screenshot skipped`, error.message);
  }
  timing.shotMs = Date.now() - shotStarted;
  return data;
}

/* ------------------------------------------------------------------ */
/* Browser-driven checks                                               */
/* ------------------------------------------------------------------ */

let api = null;

async function roomRegions() {
  return api.eval(`(() => {
    const selectors = {
      treeCanvas: '#room canvas, .tree-canvas, .scene-room canvas',
      giftButtons: '.tree-gift, [id^="tree-gift-"]',
      player: '.music-card, [class*="music-card"], #play-button',
      footer: '.room-footer, #room footer, .scene-footer',
      stars: '.room-quest, .journey-stars, .room-note',
      door: '#open-outdoor, .room-door',
    };
    const found = {};
    for (const [key, selector] of Object.entries(selectors)) {
      const els = [...document.querySelectorAll(selector)].filter(el => {
        const cs = getComputedStyle(el);
        if (cs.display === 'none' || cs.visibility === 'hidden') return false;
        const r = el.getBoundingClientRect();
        return r.width > 1 && r.height > 1;
      });
      found[key] = { count: els.length, selector, first: els[0] ? (els[0].id ? '#' + els[0].id : els[0].tagName.toLowerCase() + '.' + String(els[0].className).split(/\\s+/)[0]) : null };
    }
    const uniqueGifts = new Set([...document.querySelectorAll('.tree-gift, [id^="tree-gift-"]')].map(el => el.id || el)).size;
    return { room: !!document.getElementById('room'), found, giftCount: document.querySelectorAll('.tree-gift').length || uniqueGifts };
  })()`);
}

// Advance the opening story until the hold-to-open gift appears. The story is
// driven with real Enter presses; a studio preview that opens mid-story is closed.
async function advanceToGift(maxPresses = 70) {
  for (let i = 0; i < maxPresses; i++) {
    const state = await api.eval(`({
      gift: !!document.getElementById('open-gift'),
      intro: !!document.getElementById('intro'),
      decor: !!document.getElementById('decor-dialog')?.open,
      room: !!document.getElementById('room'),
    })`);
    if (state.gift || state.room) return state;
    if (state.decor) {
      const clicked = await api.eval(`(() => {
        const btn = document.getElementById('decor-close');
        if (btn && !btn.disabled) { btn.click(); return true; }
        return false;
      })()`);
      if (!clicked) await api.key('Escape', 'Escape', 27);
      await delay(220);
      continue;
    }
    if (state.intro) {
      await api.eval(`document.getElementById('intro')?.focus(); void 0`);
      await api.key('Enter', 'Enter', 13);
      await delay(120);
    } else {
      await delay(140);
    }
  }
  throw Error('open-gift did not appear after advancing the story');
}

async function run() {
  await staticChecks();

  api = await launch();
  await api.viewport(1440, 900, false);
  await api.goto(base);
  const ready = await check('Page boots (appReady) without leaving the recovery screen', async () => {
    await api.until('document.readyState !== "loading" && document.documentElement.dataset.appReady === "true"', 30000);
    const state = await api.eval(`({
      bootVisible: (() => { const b = document.getElementById('boot'); return b ? getComputedStyle(b).display !== 'none' : false; })(),
      intro: !!document.getElementById('intro'),
      room: !!document.getElementById('room'),
    })`);
    if (state.bootVisible) return { ok: false, detail: 'boot overlay is still visible' };
    if (!state.intro && !state.room) return { ok: false, detail: 'neither #intro nor #room mounted' };
    return { detail: JSON.stringify(state) };
  });
  if (!ready) throw Error('app did not boot; remaining browser checks cannot run');

  await check('Intro mounts with its story region and interactive controls', async () => {
    if (await api.eval('!!document.getElementById("room")')) return { skip: true, detail: 'page opened directly in the room' };
    const state = await api.eval(`(() => {
      const intro = document.getElementById('intro');
      if (!intro) return { intro: false };
      const controls = [...intro.querySelectorAll('a[href], button, [tabindex]')].filter(el => {
        const r = el.getBoundingClientRect();
        const cs = getComputedStyle(el);
        return r.width > 1 && r.height > 1 && cs.display !== 'none' && cs.visibility !== 'hidden';
      });
      return {
        intro: true, motion: document.documentElement.dataset.motion,
        heading: !!intro.querySelector('h1'),
        controls: controls.length,
        names: controls.slice(0, 6).map(el => el.id || el.tagName.toLowerCase()),
        step: /\\d+\\s*\\/\\s*\\d+/.exec(intro.textContent || '')?.[0] || null,
      };
    })()`);
    if (!state.intro) return { ok: false, detail: 'no #intro section' };
    if (!state.controls) return { ok: false, detail: `#intro has no visible interactive control: ${JSON.stringify(state)}` };
    return { detail: `#intro + ${state.controls} controls (${state.names.join(', ')}); h1=${state.heading}; step=${state.step || 'n/a'}; data-motion=${state.motion}` };
  });

  /* ---------- Skip link ---------- */
  await check('Skip link is the first focusable element and starts off-screen', async () => {
    const state = await api.eval(`(() => {
      const link = document.querySelector('${SKIP_LINK}');
      if (!link) return { exists: false };
      const first = document.body.firstElementChild;
      const r = link.getBoundingClientRect();
      const cs = getComputedStyle(link);
      const offscreen = r.bottom <= 0 || r.right <= 0 || r.top >= innerHeight || r.left >= innerWidth;
      return {
        exists: true, first: first === link, tag: link.tagName, text: link.textContent.trim(),
        href: link.getAttribute('href'), offscreen, hidden: cs.display === 'none' || cs.visibility === 'hidden',
        pointerEvents: cs.pointerEvents,
      };
    })()`);
    if (!state.exists) return { ok: false, detail: 'no #skip-link' };
    if (!state.first) return { ok: false, detail: 'skip link is not the first element in <body>' };
    if (!/^#(intro|room)$/.test(state.href || '')) return { ok: false, detail: `href="${state.href}" does not target #intro/#room` };
    if (!/Bỏ qua/i.test(state.text)) return { ok: false, detail: `unexpected label "${state.text}"` };
    if (!state.offscreen && !state.hidden) return { ok: false, detail: `visible without focus at ${JSON.stringify(state)}` };
    return { detail: `"${state.text}" → ${state.href}` };
  });

  let skipRevealed = false;
  await check('Skip link appears on keyboard focus, meets 44px height and shows a focus ring', async () => {
    // Tab order starts from the element before the skip link (the app auto-focuses #intro on load).
    const anchored = await api.eval(`(() => {
      const anchor = document.createElement('button');
      anchor.type = 'button';
      anchor.id = 'site-audit-tab-anchor';
      anchor.setAttribute('aria-hidden', 'true');
      anchor.tabIndex = 0;
      anchor.style.cssText = 'position:fixed;left:-9999px;top:0;width:1px;height:1px;padding:0;border:0';
      document.body.prepend(anchor);
      anchor.focus();
      return document.activeElement === anchor;
    })()`);
    await api.key('Tab', 'Tab', 9);
    await delay(260); // let the 160 ms focus transition settle before the next frame check
    await api.eval(`document.getElementById('site-audit-tab-anchor')?.remove(); void 0`);
    // Headless frames can lag behind wall-clock time: wait until the reveal has settled.
    try {
      await api.until(`(() => {
        const link = document.getElementById('skip-link');
        if (document.activeElement !== link) return false;
        const r = link.getBoundingClientRect();
        return r.top >= 0 && r.left >= 0 && r.bottom <= innerHeight && r.right <= innerWidth;
      })()`, 3000);
    } catch { /* measured and reported below */ }
    const state = await api.eval(`(() => {
      const link = document.activeElement;
      if (!link || link.id !== 'skip-link') return { focused: false, active: document.activeElement ? (document.activeElement.id || document.activeElement.tagName) : null };
      const r = link.getBoundingClientRect();
      const cs = getComputedStyle(link);
      return {
        focused: true, top: Math.round(r.top), left: Math.round(r.left), bottom: Math.round(r.bottom), right: Math.round(r.right),
        width: Math.round(r.width), height: Math.round(r.height), vw: innerWidth, vh: innerHeight,
        visible: r.top >= 0 && r.left >= 0 && r.bottom <= innerHeight && r.right <= innerWidth && r.width > 40 && r.height >= 43.5,
        focusVisible: link.matches(':focus-visible'),
        outline: cs.outlineStyle + ' ' + cs.outlineWidth + ' ' + cs.outlineColor,
        outlineVisible: cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) >= 2,
        transform: cs.transform,
      };
    })()`);
    skipRevealed = state.focused && state.visible && state.outlineVisible;
    if (!state.focused) return { ok: false, detail: `first Tab focused ${state.active} instead of #skip-link` };
    if (!state.visible) return { ok: false, detail: `not fully visible after focus: ${JSON.stringify(state)}` };
    if (!state.focusVisible || !state.outlineVisible) return { ok: false, detail: `focus ring missing: ${JSON.stringify({ focusVisible: state.focusVisible, outline: state.outline })}` };
    return { detail: `revealed at ${state.left},${state.top} (${state.width}x${state.height}); outline ${state.outline}` };
  });

  await check('Activating the skip link moves focus to the intro region', async () => {
    if (!skipRevealed) return { skip: true, detail: 'skip link was not revealed by Tab' };
    const target = await api.eval('document.getElementById("skip-link").getAttribute("href").slice(1)');
    await api.key('Enter', 'Enter', 13);
    await delay(320);
    const state = await api.eval(`({ active: document.activeElement?.id || '', hash: location.hash, targetIsTabindexed: document.getElementById(${JSON.stringify(target)})?.hasAttribute('tabindex') })`);
    await api.eval('document.activeElement?.blur?.(); void 0');
    if (state.active !== target) return { ok: false, detail: `focus went to "${state.active}" instead of "${target}" (hash "${state.hash}")` };
    return { detail: `focus on #${target}; URL hash stays "${state.hash}"` };
  });

  /* ---------- PWA: service worker, cache, offline ---------- */
  const swEnv = await api.eval(`({ secure: window.isSecureContext === true, supported: 'serviceWorker' in navigator, protocol: location.protocol, host: location.hostname })`);
  let swActive = false;
  if (!swEnv.supported || !swEnv.secure) {
    record('Service worker registered, active and in control', 'skip', `unavailable in this context: ${JSON.stringify(swEnv)}`);
  } else {
    await check('Service worker registered, active and in control', async () => {
      // `ready` can resolve while the worker is still "activating"; poll for "activated".
      const ready = await api.eval(`(async () => {
        const reg = await Promise.race([
          navigator.serviceWorker.ready,
          new Promise(resolve => setTimeout(() => resolve(null), 10000)),
        ]);
        if (!reg) return false;
        for (let i = 0; i < 100; i++) {
          if (reg.active && reg.active.state === 'activated') return true;
          await new Promise(resolve => setTimeout(resolve, 100));
        }
        return false;
      })()`);
      if (!ready) return { ok: false, detail: 'navigator.serviceWorker.ready did not reach an activated worker within 10s' };
      let controlled = false;
      try { await api.until('!!navigator.serviceWorker.controller', 5000); controlled = true; } catch { controlled = false; }
      const info = await api.eval(`(async () => {
        const reg = await navigator.serviceWorker.ready;
        return {
          scope: reg.scope,
          scriptURL: reg.active?.scriptURL || '',
          state: reg.active?.state || '',
          controlled: !!navigator.serviceWorker.controller,
          expectedScope: new URL('./', location.href).href,
          expectedScript: new URL('./sw.js', location.href).href,
        };
      })()`);
      swActive = info.state === 'activated';
      const problems = [];
      if (info.scope !== info.expectedScope) problems.push(`scope ${info.scope} != ${info.expectedScope}`);
      if (!info.scriptURL.endsWith('/sw.js')) problems.push(`scriptURL ${info.scriptURL}`);
      if (!controlled) problems.push('page is not controlled by the worker');
      if (problems.length) return { ok: false, detail: problems.join('; ') };
      return { detail: `scope=${info.scope} · ${info.scriptURL}` };
    });

    await check('Precache holds the shell HTML, hashed build files and unhashed module chain', async () => {
      if (!swActive) return { skip: true, detail: 'service worker is not active' };
      const info = await api.eval(`(async () => {
        const keys = await caches.keys();
        const name = keys.find(key => key.startsWith('noel-shell-'));
        if (!name) return { cache: null, keys };
        const cache = await caches.open(name);
        const requests = await cache.keys();
        const urls = requests.map(request => new URL(request.url).pathname);
        const scopePath = new URL('./', location.href).pathname;
        const relative = urls.map(path => path.startsWith(scopePath) ? './' + path.slice(scopePath.length) : path);
        const has = re => relative.some(path => re.test(path));
        return {
          cache: name, count: relative.length, keys,
          nav: relative.includes('./') || relative.includes('./index.html'),
          renderer: has(/src\\/tree_scene\\.js$/),
          bridges: ['./assets/rust-bridge.js', './assets/export-bridge.js', './assets/tree-bridge.js'].every(path => relative.includes(path)),
          collection: ['./assets/snowman-unlocks.js', './assets/snowman-card.js'].every(path => relative.includes(path)),
          js: has(/\\.js$/), css: has(/\\.css$/), wasm: has(/\\.wasm$/),
          fonts: has(/fonts\\/font-\\d+\\.ttf$/),
          sample: relative.filter(path => /\\.(js|css|wasm)$/.test(path)).slice(0, 8),
        };
      })()`);
      if (!info.cache) return { ok: false, detail: `no noel-shell-* cache found (keys: ${JSON.stringify(info.keys)})` };
      const missing = ['nav', 'js', 'css', 'wasm', 'renderer', 'bridges', 'collection'].filter(key => !info[key]);
      if (missing.length) return { ok: false, detail: `cache "${info.cache}" missing ${missing.join(', ')}; entries: ${JSON.stringify(info.sample)}` };
      return { detail: `cache "${info.cache}": ${info.count} entries; nav + js + css + wasm${info.fonts ? ' + fonts' : ''}` };
    });

    await check('Chrome parses the manifest and reports no installability errors', async () => {
      if (!swActive) return { skip: true, detail: 'service worker is not active' };
      let manifest, installability;
      try {
        manifest = await api.send('Page.getAppManifest');
        installability = await api.send('Page.getInstallabilityErrors');
      } catch (error) {
        return { skip: true, detail: `CDP manifest inspection unavailable: ${error.message}` };
      }
      const problems = [];
      const expected = new URL('manifest.webmanifest', base).href;
      if (manifest.url !== expected) problems.push(`manifest URL is ${manifest.url}`);
      if (manifest.errors && manifest.errors.length) problems.push(`manifest parse errors: ${JSON.stringify(manifest.errors).slice(0, 300)}`);
      const errors = (installability && installability.installabilityErrors) || [];
      if (errors.length) problems.push(`installability errors: ${JSON.stringify(errors).slice(0, 420)}`);
      return problems.length ? { ok: false, detail: problems.join('; ') } : { detail: 'manifest parsed; 0 installability errors' };
    });

    await check('Offline navigation is served from the cached shell and boots', async () => {
      if (!swActive) return { skip: true, detail: 'service worker is not active' };
      const controlled = await api.eval('!!navigator.serviceWorker.controller');
      if (!controlled) return { skip: true, detail: 'page not controlled; offline fetch would bypass the worker' };
      let result = null;
      try {
        await api.send('Network.clearBrowserCache');
        await api.send('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
        result = await api.eval(`new Promise(resolve => {
          const frame = document.createElement('iframe');
          frame.id = 'site-audit-offline-probe';
          frame.setAttribute('aria-hidden', 'true');
          frame.style.cssText = 'position:fixed;left:-10000px;top:0;width:390px;height:844px;border:0;visibility:hidden';
          let settled = false;
          const finish = value => {
            if (settled) return;
            settled = true;
            try { frame.remove(); } catch { /* already gone */ }
            resolve(value);
          };
          const deadline = setTimeout(() => finish({ loaded: false, booted: false, reason: 'timeout after 12s' }), 12000);
          const poll = () => {
            if (settled) return;
            try {
              const doc = frame.contentDocument;
              const root = doc && doc.documentElement;
              if (root && root.dataset.appReady === 'true') {
                const state = { loaded: true, booted: true, title: doc.title || '', intro: !!doc.getElementById('intro'), offlineNotice: /Chưa có bản lưu/.test(doc.body?.textContent || '') };
                clearTimeout(deadline); finish(state); return;
              }
            } catch { /* frame not ready yet */ }
            setTimeout(poll, 150);
          };
          frame.addEventListener('load', () => {
            try {
              const doc = frame.contentDocument;
              if (doc && /Chưa có bản lưu/.test(doc.body?.textContent || '')) {
                clearTimeout(deadline); finish({ loaded: true, booted: false, offlineNotice: true, title: doc.title || '' });
              }
            } catch { /* ignore */ }
          });
          frame.src = './?site-audit-offline=' + Date.now();
          document.body.append(frame);
          setTimeout(poll, 200);
          setTimeout(() => { try { frame.remove(); } catch { /* ignore */ } }, 12500);
        })`);
      } finally {
        try {
          await api.send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
        } catch { /* ignore */ }
        await api.eval('document.getElementById("site-audit-offline-probe")?.remove(); void 0').catch(() => {});
      }
      if (result && result.offlineNotice) return { ok: false, detail: 'worker returned the generic offline notice instead of the cached shell' };
      if (!result || !result.loaded) return { ok: false, detail: `offline iframe never loaded: ${result?.reason || 'no result'}` };
      if (!result.booted) return { ok: false, detail: `cached HTML loaded ("${result.title}") but the app did not boot offline` };
      return { detail: `cached shell booted offline ("${result.title}"; intro=${result.intro})` };
    });
  }

  /* ---------- Reduced motion safety net ---------- */
  await check('Reduced motion switch stops CSS animation and smooth scrolling', async () => {
    const previous = await api.eval('document.documentElement.dataset.motion || "full"');
    await api.eval(`document.documentElement.dataset.motion = 'reduce'; void 0`);
    await delay(180);
    const state = await api.eval(`(() => {
      const animations = (document.getAnimations ? document.getAnimations() : []).filter(animation => {
        if (animation.playState !== 'running') return false;
        try {
          const timing = animation.effect.getComputedTiming();
          return Number.isFinite(timing.endTime) && timing.endTime > 1;
        } catch { return false; }
      }).slice(0, 6).map(animation => ({
        name: animation.animationName || animation.transitionProperty || 'animation',
        target: animation.effect?.target ? (animation.effect.target.id || String(animation.effect.target.className).slice(0, 30) || animation.effect.target.tagName) : '',
      }));
      const samples = ['.tiny-motion', '.sparkle-field span', '.scene', '#intro', '.story-line'].map(selector => {
        const el = document.querySelector(selector);
        if (!el) return null;
        const cs = getComputedStyle(el);
        return { selector, animation: cs.animationName, duration: cs.animationDuration, transition: cs.transitionDuration };
      }).filter(Boolean);
      return { scrollBehavior: getComputedStyle(document.documentElement).scrollBehavior, animations, samples };
    })()`);
    const smoothScroll = await api.eval(`(() => {
      const root = document.documentElement;
      const before = root.dataset.motion;
      root.dataset.motion = 'full';
      void document.body.offsetHeight;
      const full = getComputedStyle(root).scrollBehavior;
      root.dataset.motion = 'reduce';
      void document.body.offsetHeight;
      const reduce = getComputedStyle(root).scrollBehavior;
      root.dataset.motion = before;
      return { full, reduce, prefersReduced: matchMedia('(prefers-reduced-motion: reduce)').matches };
    })()`);
    await api.eval(`document.documentElement.dataset.motion = ${JSON.stringify(previous)}; void 0`);
    await delay(80);
    const problems = [];
    if (state.scrollBehavior !== 'auto') problems.push(`scroll-behavior=${state.scrollBehavior} under reduce`);
    if (state.animations.length) problems.push(`running CSS animations under reduce: ${JSON.stringify(state.animations)}`);
    for (const sample of state.samples) {
      if (sample.animation !== 'none' && parseFloat(sample.duration) > 0) problems.push(`${sample.selector} keeps animation ${sample.animation} ${sample.duration}`);
    }
    if (smoothScroll.prefersReduced) {
      if (smoothScroll.full !== 'auto') problems.push(`smooth scroll allowed while OS asks for reduced motion (full=${smoothScroll.full})`);
    } else if (smoothScroll.full !== 'smooth') {
      warn('Smooth scrolling not active with data-motion=full', smoothScroll);
    }
    if (smoothScroll.reduce !== 'auto') problems.push(`data-motion=reduce still has scroll-behavior=${smoothScroll.reduce}`);
    return problems.length ? { ok: false, detail: problems.join('; ') } : { detail: `0 running animations; scroll-behavior auto under reduce${smoothScroll.prefersReduced ? ' (OS reduced motion honored)' : ''}` };
  });

  /* ---------- Intro layout at four viewports ---------- */
  const inRoomAtStart = await api.eval('!!document.getElementById("room")');
  if (!inRoomAtStart) {
    // Baseline screenshots only at phone + desktop sizes (the canvas tree makes
    // full-height captures slow); layout is still measured at all four viewports.
    for (const viewport of VIEWPORTS) {
      await runLayoutAudit('intro', viewport, viewport.width === 390 || viewport.width === 1440);
    }
    await api.viewport(1440, 900, false);
    await delay(200);
  } else {
    record('Intro layout audit', 'skip', 'page opened directly in the room');
  }

  /* ---------- Enter the room ---------- */
  await check('Entering the room (finish story, hold the gift)', async () => {
    if (await api.eval('!!document.getElementById("room")')) return { detail: 'already in the room' };
    await advanceToGift();
    await delay(350);
    await api.eval('document.getElementById("open-gift")?.focus(); void 0');
    await api.keydown(' ', 'Space', 32);
    await delay(1800);
    await api.keyup(' ', 'Space', 32);
    await api.until('!!document.querySelector("#room")', 15000);
    await api.until('!!document.querySelector("#room canvas")', 10000);
    await delay(900); // let the scene transition settle before measuring
    return { detail: 'room mounted with tree canvas' };
  });

  const inRoom = await api.eval('!!document.getElementById("room")');
  if (inRoom) {
    await check('Room keeps its core regions: tree canvas, six gifts, player, footer, stars and garden door', async () => {
      const state = await roomRegions();
      const missing = [];
      if (!state.found.treeCanvas.count) missing.push('tree canvas');
      if (state.giftCount < 6) missing.push(`six gift buttons (found ${state.giftCount})`);
      if (!state.found.player.count) missing.push('player card');
      if (!state.found.footer.count) missing.push('footer');
      if (!state.found.stars.count) missing.push('journey stars');
      if (!state.found.door.count) missing.push('garden door');
      if (missing.length) return { ok: false, detail: `missing: ${missing.join(', ')}; found ${JSON.stringify(state.found)}` };
      const noNoteBar = await api.eval(`!document.querySelector('.tiny-room-note')`);
      if (!noNoteBar) return { ok: false, detail: 'the removed Tiny note bar is still mounted' };
      return { detail: `canvas×${state.found.treeCanvas.count}, gifts×${state.giftCount}, player×${state.found.player.count}, footer×${state.found.footer.count}, stars×${state.found.stars.count}, door×${state.found.door.count}` };
    });

    await check('Skip link re-targets #room and moves focus there', async () => {
      const before = await api.eval(`(() => { const link = document.getElementById('skip-link'); return link ? { href: link.getAttribute('href'), text: link.textContent.trim() } : null; })()`);
      if (!before) return { ok: false, detail: 'skip link disappeared in the room' };
      if (before.href !== '#room') return { ok: false, detail: `href is "${before.href}" in the room` };
      const state = await api.eval(`(() => {
        const link = document.getElementById('skip-link');
        document.getElementById('room').removeAttribute('tabindex');
        link.focus();
        link.click();
        const active = document.activeElement?.id || '';
        const tabindex = document.getElementById('room').getAttribute('tabindex');
        document.activeElement?.blur?.();
        return { active, tabindex, hasLink: !!link, roomTabindexAfter: tabindex };
      })()`);
      if (state.active !== 'room') return { ok: false, detail: `focus went to "${state.active}" after activating skip link` };
      return { detail: `"${before.text}" → #room, tabindex=${state.roomTabindexAfter}` };
    });

    // Full-height room screenshots are slow with the canvas tree: keep the two
    // most useful baselines (phone + desktop) and audit all four viewports.
    for (const viewport of VIEWPORTS) {
      await runLayoutAudit('room', viewport, viewport.width === 390 || viewport.width === 1440);
    }
    await api.viewport(1440, 900, false);
  } else {
    record('Room keeps its core regions: tree canvas, six gifts, player, footer, stars and garden door', 'skip', 'room was not reached');
    for (const viewport of VIEWPORTS) record(`room ${viewport.width}x${viewport.height}: layout audit`, 'skip', 'room was not reached');
  }

  /* ---------- Final hygiene ---------- */
  report.pageErrors = [...api.errors];
  await check('No uncaught page exceptions during the audit', () => {
    if (!api.errors.length) return { detail: '0 exceptions' };
    return { ok: false, detail: api.errors.slice(0, 5) };
  });
  report.httpErrors = [...api.responses];
  await check('No failed network responses (4xx/5xx) during the audit', () => {
    if (!api.responses.length) return { detail: '0 failed responses' };
    return { ok: false, detail: api.responses.slice(0, 8) };
  });
}

let fatal = null;
try {
  await run();
} catch (error) {
  fatal = error;
  record('Audit run completed', 'fail', error && error.message ? error.message : String(error));
} finally {
  if (api) {
    report.pageErrors = [...api.errors];
    report.httpErrors = [...api.responses];
    try { await api.close(); } catch { /* ignore */ }
  }
  report.complete = !fatal;
  report.durationMs = Date.now() - startedAt;
  if (report.durationMs > 60000) {
    warn('Audit exceeded the 60s budget', `${(report.durationMs / 1000).toFixed(1)}s — usually CPU contention from parallel Chrome runs`);
  }
  report.finishedAt = new Date().toISOString();
  writeFileSync(`${outDir}/site-audit-report.json`, JSON.stringify(report, null, 2));
  console.log(`\n${report.passed} passed, ${report.failed} failed, ${report.skipped} skipped, ${report.warnings.length} warning group(s) in ${(report.durationMs / 1000).toFixed(1)}s`);
  console.log(`Report: ${outDir}/site-audit-report.json`);
  if (report.failed) process.exitCode = 1;
}
