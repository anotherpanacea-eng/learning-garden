/* Generated for dist/world by scripts/build-world-offline.mjs. */
const generation = {
  "fingerprint": "ecb765ebbb943f15916c06ef051e3f5d9282d303c1847288d42e74235f03427d",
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
      "barn-picture.mjs",
      "324d298c71a04351178681d5268b143978faaec3cf1a057504319d8c73d3bc14"
    ],
    [
      "cauldron-core.mjs",
      "33b4b4976fe5e22fec7196a5ab430e8b702aeb3f52fd1ae6b19038614fd57738"
    ],
    [
      "cauldron.mjs",
      "5eaff7944d16a467ae148878210b286005dcfd0d131197ed73ea00d5de44a326"
    ],
    [
      "content/valley.json",
      "7c7d883f0a5d800d63ee3d0da4bac0c7c4da1294b70223cc28456e2023e1990e"
    ],
    [
      "core.mjs",
      "364e0efa20fddd1ad98f8dee976199fa88f305336693f4a79772043be2557d6e"
    ],
    [
      "craft-picture.mjs",
      "2c01c89851c3d582125781c65fddd613b8ca3b0e346bab4f27d9245a354da0c4"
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
      "handwork.css",
      "1600448543f79e040f384b944f71744ced3931a9e8ccaa3d211daf788b60d46f"
    ],
    [
      "handwork.mjs",
      "6e92d035d8875dcfbc51d5cbff2310dc1576a9383e2901d6bb385bd7f4e7d46a"
    ],
    [
      "hearth.css",
      "db5a36644e2282c1254f7d7a998122705909dd940a0790e6bd425a8a2654e09f"
    ],
    [
      "index.html",
      "37693fe6f40d9baeacc3e88e621842ff47337b7813873a39d556da8e219824b7"
    ],
    [
      "landscape.mjs",
      "6a57983f66df106239af56224a321fda66441514bdc13fc7cef2a9a4f88639a1"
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
      "2fcf3199deb2a2a5fec48c07d55ac316ea3e05619b0dae3feb81a7a587706ad0"
    ],
    [
      "pot-picture.mjs",
      "2621218993024255ddec6cc5083cc413cf37296d2741f48618d35e846906d6d0"
    ],
    [
      "valley-core.mjs",
      "e66b2bc2c25231d15210d05f092d333a30e84b8d3b66b1334175e96e773a48d4"
    ],
    [
      "valley.mjs",
      "b085af0519d0dccbcb883521f4a617e54b9b952a229615fa5b9cedfa742982b7"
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
      "af1e66a0a7c80d55b71f8723727915d45ffd09cc29a8039c75f1b42dab08b190"
    ],
    [
      "walk.mjs",
      "2f1392ec889a0e1e77f345a95f7b38b66c5245ff11f460c78d8e679df0e204e3"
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
