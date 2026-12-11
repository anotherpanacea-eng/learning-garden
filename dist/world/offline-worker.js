/* Generated for dist/world by scripts/build-world-offline.mjs. */
const generation = {
  "fingerprint": "41ff56672c712dd276af52d164fd7104fbff713dc43f695a9eaf5a7bda34b76e",
  "assets": [
    [
      "cauldron-core.mjs",
      "b65f540ebae3263b885eec97dc43b7d3f863972085cd601df1dc849c6a0a12e9"
    ],
    [
      "cauldron.mjs",
      "2b5f65eecfaebbd051521f498a790ca345fa17ea0980644b94cfbeb32a42dc87"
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
      "fd0326e216c156b57a1c72b03b45dc8376f20d142b063460ffa7fbabdbef9c1f"
    ],
    [
      "farm-store.mjs",
      "62edea03bf4a23c13eb5337ec7bfaaabb07ffbde57e2255d85a461e061d20b49"
    ],
    [
      "index.html",
      "bf0c94a8754b83795224c304fb8bc6828f233e3b2084f8e9eb2dee4bd5d47be3"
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
      "offline.mjs",
      "7ebf82be99a9d159c5526498523c156c9c14b0b99caab02b763dad0abf43846a"
    ],
    [
      "vendor/phaser.esm.min.js",
      "5d4b22d425d03eca0dddca625c1eaf064e0fc531b988f915f8f2ffe485bc98b3"
    ],
    [
      "walk-core.mjs",
      "e9fe0bef953ceb155ba50e29dca4aed9885a020a4749bf9bbec9c6c65411e8aa"
    ],
    [
      "walk.css",
      "af88b6862dc72eb6cf5136064d6945f071d72164f49e24dfc25299d8c1f0c4c2"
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
