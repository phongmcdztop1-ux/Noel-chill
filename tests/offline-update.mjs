// Exercise the worker install/activate handlers with a previous cache in place.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const root = 'https://noel.test/Noel-chill/';
const source = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
const previous = 'noel-shell-v3-previous';
const current = source.match(/^const VERSION = '([^']+)';/m)[1];
const cached = new Map([[previous, new Map()], ['other-app', new Map()]]);
const events = {};
const script = 'noel-1234567890abcdef.js';
const dependency = 'snippets/noel-1234567890abcdef/src/tree_scene.js';
const css = 'room-decor-abcdef1234567890.css';
const wasm = 'noel-1234567890abcdef_bg.wasm';
const contents = new Map([
  ['', `<script src="./${script}"></script><link href="./${css}"><script src="./assets/pwa.js"></script><script>const url='./${wasm}'</script>`],
  [script, `import { render } from './${dependency}';`],
]);
const types = {js:'text/javascript', css:'text/css', wasm:'application/wasm', mp3:'audio/mpeg', lrc:'text/plain'};
let broken, failure, skipped = 0, claimed = 0;
runInNewContext(source, {
  URL, Response, Request: class { constructor(path) { this.url = new URL(path, root).href; } },
  self: {
    location: new URL('sw.js', root), addEventListener(type, fn) { events[type]=fn; },
    skipWaiting() { skipped++; }, clients: {claim() { claimed++; }},
  },
  caches: {
    has: async key => cached.has(key), keys: async () => [...cached.keys()], delete: async key => cached.delete(key),
    async open(key) {
      if (!cached.has(key)) cached.set(key, new Map());
      const cache = cached.get(key);
      return {
        async match(request) { return cache.get(request.url || request)?.clone(); },
        async keys() { return [...cache.keys()].map(url => ({url})); },
        async put(request, value) {
          const url = request.url || request;
          if (failure === 'quota' && url === root+broken) throw Error('quota exceeded');
          cache.set(url, value);
        },
      };
    },
  },
  async fetch(request) {
    assert.ok(request.url.startsWith(root));
    const path = request.url.slice(root.length);
    if (path===broken && failure==='network') throw Error('offline');
    if (path===broken && failure==='503') return new Response('retry', {status:503});
    if (path===broken && failure==='404') return new Response('removed', {status:404});
    if (path===broken && failure==='html') return new Response('<html>fallback</html>', {headers:{'Content-Type':'text/html'}});
    const type = path ? types[path.split('.').pop()] || 'application/octet-stream' : 'text/html';
    return new Response(contents.get(path) || 'data', {headers:{'Content-Type':type}});
  },
});
function fire(type) {
  let work;
  events[type]({waitUntil(promise) { work = promise; }});
  assert.ok(work);
  return work;
}
for ([broken, failure] of [
  ['assets/room-originals.js','503'],
  ['assets/room-export.js','503'], ['assets/room-placement.js','network'], ['assets/models-decor.js','quota'],
  ['assets/room-decor-state.js','html'], ['assets/pwa.js','503'], ['assets/audio/khe-uoc.mp3','network'],
  ['assets/audio/khe-uoc.lrc','html'], [css,'503'], [wasm,'network'], [dependency,'quota'], ['', '503'],
]) {
  await assert.rejects(fire('install'), /Missing/, `Must refuse incomplete update: ${broken}`);
  assert.deepEqual([...cached.keys()], [previous,'other-app']);
  assert.equal(skipped,0);
  console.log('PASS Keeps previous cache on',failure,broken || 'index.html');
}
broken = 'assets/share-preview.png'; failure = '503';
await fire('install');
assert.equal(skipped,1);
assert.ok(cached.has(previous));
for (const file of ['',script,dependency,css,wasm,'assets/room-export.js','assets/room-placement.js','assets/audio/khe-uoc.mp3']) {
  assert.ok(cached.get(current).has(root+file),file);
}
assert.ok(!cached.get(current).has(root+broken));
await fire('activate');
assert.deepEqual([...cached.keys()], ['other-app',current]);
assert.equal(claimed,1);
console.log('PASS Successful retry tolerates a missing preview and retires only the previous Noël cache');

async function request(path, fault) {
  broken = path; failure = fault;
  let work, response;
  events.fetch({request:new Request(root+path), waitUntil(p) { work=p; }, respondWith(p) { response=p; }});
  await work;
  assert.ok(response);
  return response;
}
for (const path of ['assets/room-export.js','assets/audio/khe-uoc.lrc','assets/audio/khe-uoc.mp3',css]) {
  for (const fault of ['503','html','network']) {
    assert.equal(await (await request(path,fault)).text(),'data',`${path}: ${fault}`);
  }
  assert.equal(await cached.get(current).get(root+path).clone().text(),'data');
  console.log('PASS Keeps cached asset during transient failures and unexpected HTML:',path);
}
assert.equal((await request('assets/room-export.js','404')).status,404);
assert.equal((await request('assets/uncached.js','503')).status,503);
contents.set('assets/room-export.js','updated');
assert.equal(await (await request('assets/room-export.js','ok')).text(),'updated');
assert.equal(await (await request('assets/room-export.js','network')).text(),'updated');
console.log('PASS Missing files keep their status and successful refreshes replace stale code');
