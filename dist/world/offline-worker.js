/* Generated for dist/world by scripts/build-world-offline.mjs. */
const generation = {
  "fingerprint": "7f056222cb7536b44197f413d846d5823fc0f1b8d33c2c829c88ea50bb19d5ef",
  "assets": [
    [
      "cauldron-core.mjs",
      "f3b07ffff529e16f1a970ab4a21c48bbe697be6a3c3c56e1c9f0b3d2cb26d5b7"
    ],
    [
      "cauldron.mjs",
      "61d5c234bf5a162aede99b4a5ebfb842f024992e223272dd103744dbe1c48187"
    ],
    [
      "core.mjs",
      "fea1768cdd34b706d9117117c5a2cfab7c1bda42a7d433c15e8da432d190eba9"
    ],
    [
      "farm-data.mjs",
      "1034c6182eff51c209da5cc382a432312eddfa00da89d807759d7e5b92911ea3"
    ],
    [
      "farm-panel.mjs",
      "3f4130c48adc7d436c626c15e389ee871fbd9b881ac61bc40fa27fe75504e472"
    ],
    [
      "farm-store.mjs",
      "62edea03bf4a23c13eb5337ec7bfaaabb07ffbde57e2255d85a461e061d20b49"
    ],
    [
      "index.html",
      "95a9bb79c219d4ce779e3d3debebbc6e38e0df081fad38300e42f63a22231d00"
    ],
    [
      "library-door.mjs",
      "93c2bd7f460d3c21bfe70d5d24153f7a2cee895859d6bfb9afc0c432c9f4bf66"
    ],
    [
      "maps/farm-tiles.png",
      "05e8c78a85dc91f641180afc54ec538fe4002591d3a3a3c251e7e2f45b6f8563"
    ],
    [
      "maps/farm.json",
      "cde43b4d472410a444c9d5683ec6c2efcb8f06aad5397e92211b3a103708fd91"
    ],
    [
      "narration.mjs",
      "76e4502198e87f7f0d46a90dd216f198fc090f5cfede826bf32a8bb59fbc2516"
    ],
    [
      "offline.mjs",
      "f52a48f60b4d72af1eee6878d734eb77f7ba77db17dc985e1fc37d33f9562b26"
    ],
    [
      "vendor/phaser.esm.min.js",
      "5d4b22d425d03eca0dddca625c1eaf064e0fc531b988f915f8f2ffe485bc98b3"
    ],
    [
      "voices/barn.mp3",
      "7654680e2f4e2b4e6b2eace5e59791b49c07249ab643f54be385e9806af8762f"
    ],
    [
      "voices/boat.mp3",
      "7cf1aa8220ed99340bbf4dd87096ff4a5e4b206656056ca0df2a8b7a4c4a6cea"
    ],
    [
      "voices/cottage.mp3",
      "f5f60a488e8bc6c95c0eec7783dce0d11af6fc55bbc6146e2ce14d77ac9d450b"
    ],
    [
      "voices/half.mp3",
      "61256a63c959e2e906c38b6459ffd3f67dac3e531018dbf9b7ee1f193f59bef8"
    ],
    [
      "voices/level.mp3",
      "8a53b17080ed2b2bed240d47bd9171f6fcb5f867b5452469bc2af0531a4f3993"
    ],
    [
      "voices/shopA.mp3",
      "0fe64e1b8867c98206985afb1808601c84984a190e473e7821a8a8bf5604a775"
    ],
    [
      "voices/shopB.mp3",
      "ecad9b921db917a10351383f7bbc43059de46fcb52152893a217cc92407e0ef6"
    ],
    [
      "walk-core.mjs",
      "e9fe0bef953ceb155ba50e29dca4aed9885a020a4749bf9bbec9c6c65411e8aa"
    ],
    [
      "walk.css",
      "ac96df8ee39a998bdfdb1ba0debfe60567369bee1abb9fb55a5efa0742f1dc3b"
    ],
    [
      "walk.mjs",
      "8a6ef3687873364f19aeced5a0efd12298b6f4faeaf9ece5398c26c622604156"
    ]
  ]
};
const cacheName = `lg-world-offline-${generation.fingerprint}`;
const scope = new URL(self.registration.scope);
const start = scope.href;
const indexPath = new URL('index.html', scope).pathname;
const assets = new Map(generation.assets.map(([path, hash]) => [path === 'index.html' ? start : new URL(path, scope).href, hash]));

async function verifiedFile(url, hash) {
  const response = await fetch(url, {cache: 'no-store', redirect: 'error'});
  if (!response.ok || response.redirected || response.url !== url) throw new Error('World file unavailable.');
  const bytes = await response.clone().arrayBuffer();
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  const hex = Array.from(digest, value => value.toString(16).padStart(2, '0')).join('');
  if (hex !== hash) throw new Error('World file belongs to a different generation.');
  return response;
}

async function complete() {
  if (!await caches.has(cacheName)) return false;
  const cache = await caches.open(cacheName);
  for (const url of assets.keys()) if (!await cache.match(url)) return false;
  return true;
}

async function fill(onlyMissing) {
  const cache = await caches.open(cacheName);
  for (const [url, hash] of assets) {
    if (onlyMissing && await cache.match(url)) continue;
    await cache.put(url, await verifiedFile(url, hash));
  }
  if (!await complete()) throw new Error('Offline download did not finish.');
}

self.addEventListener('install', event => event.waitUntil(fill(false)));

async function serve(url, navigation) {
  try {
    const cache = await caches.open(cacheName);
    const cached = await cache.match(url);
    if (cached) return cached;
    const response = await verifiedFile(url, assets.get(url));
    await cache.put(url, response.clone());
    return response;
  } catch {
    if (!navigation) return new Response('This world file is unavailable.', {status: 503});
    return new Response('<!doctype html><html lang="en"><meta charset="utf-8"><title>World unavailable</title>' +
      '<h1>The world could not open.</h1><p>Reconnect and try again. If a world update is waiting, close the world ' +
      'in your other tabs and reopen it. Saved farms are kept separately from the world files.</p><a href="./">Try again</a></html>',
    {status: 503, headers: {'Content-Type': 'text/html; charset=utf-8'}});
  }
}

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== scope.origin) return;
  const navigation = event.request.mode === 'navigate';
  const key = navigation && (url.pathname === scope.pathname || url.pathname === indexPath)
    ? start : url.href;
  if (assets.has(key)) event.respondWith(serve(key, navigation));
});

self.addEventListener('message', event => {
  const action = event.data?.action;
  const reply = event.ports[0];
  if (!reply || (action !== 'status' && action !== 'retry')) return;
  event.waitUntil((async () => {
    let ready = false;
    try {
      if (action === 'retry') await fill(true);
      ready = await complete();
    } catch {
      // Incomplete caches remain unavailable. A later retry can complete one.
    }
    reply.postMessage({ready, fingerprint: generation.fingerprint});
  })());
});
