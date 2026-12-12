/* Generated for dist/world by scripts/build-world-offline.mjs. */
const generation = {
  "fingerprint": "498d13649d3580197ebf60a91a00292d331100555521a7ffbbb438526aa4aeeb",
  "assets": [
    [
      "art/willowbank.json",
      "176af058884b988ecd0e5ab9a9480db343d4809f726012ffec69c02b1523e3aa"
    ],
    [
      "art/willowbank.png",
      "896981fc37f629a338bcdc698ab30540976a896fbce3195187f0a6921395ef42"
    ],
    [
      "cauldron-core.mjs",
      "33b4b4976fe5e22fec7196a5ab430e8b702aeb3f52fd1ae6b19038614fd57738"
    ],
    [
      "cauldron.mjs",
      "6ab9d92b35062844edb7d0c0d6ee52bed5d64af7a6e843305b4ca3bd6cb65d91"
    ],
    [
      "content/valley.json",
      "19ba69906a03b8d424f7dcf1bdaad082d34e3387ef6d5c47911015e5cd09743d"
    ],
    [
      "core.mjs",
      "364e0efa20fddd1ad98f8dee976199fa88f305336693f4a79772043be2557d6e"
    ],
    [
      "craft-picture.mjs",
      "d825b74b98684108a978f7335b117136fd310a448efd48c7335f09d636637317"
    ],
    [
      "evening.mjs",
      "1f0cd86a6041385b0de5169d87bf426dd0650e46b010fa43e1647af8f010d6c9"
    ],
    [
      "farm-data.mjs",
      "b5858a42f1bd21b0c5c382c8d31fd40078ae89e4db8b7134b00a639d3fdb2b76"
    ],
    [
      "farm-panel.mjs",
      "c01e9080e2cb460f49f7171527203f91d06a6923fc42252574ca9b0a7c68d4e4"
    ],
    [
      "farm-store.mjs",
      "62edea03bf4a23c13eb5337ec7bfaaabb07ffbde57e2255d85a461e061d20b49"
    ],
    [
      "hearth.css",
      "6e12523e621c041268f1df89b9592a05287a44b3058c09cede0ec22a05c04d4b"
    ],
    [
      "index.html",
      "661002460f70e239a249c1dc4ec86d6b507a3a97334938c466ef2e557fb6a505"
    ],
    [
      "landscape.mjs",
      "95b446d3bd982c3c8cf400f3d00d3874c8e8a5e8483d71a3aa37e5bcd1c299b9"
    ],
    [
      "library-door.mjs",
      "5098a9308a5f0fe01904cdfb82943c713d1258eed001bbc85a9b2524e65bd18d"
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
      "f52a48f60b4d72af1eee6878d734eb77f7ba77db17dc985e1fc37d33f9562b26"
    ],
    [
      "paint.mjs",
      "98bbea703778852f4f79410cb181d67c75b3b9d26bb526619131b69e9c4f9410"
    ],
    [
      "pot-picture.mjs",
      "33d1273400364c6d0aff95b268df182fa8128381cf1289bfbc73f1a4ef3c2894"
    ],
    [
      "valley-core.mjs",
      "e66b2bc2c25231d15210d05f092d333a30e84b8d3b66b1334175e96e773a48d4"
    ],
    [
      "valley.mjs",
      "d35c7af3368339c38ffbd19df5e3077038e5082213b80c6abdd0caa9dcdffaae"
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
      "9aaf2b552e659ba6ef665e30934a6e7dc3680097b72c666c1f396e58fd36df32"
    ],
    [
      "walk.mjs",
      "d847df1b954e57ac2a5497e43689b7f653dca2b9edd2e3e8a2c1f382bf0a324d"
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
