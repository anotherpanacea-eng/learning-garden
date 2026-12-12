/* Generated for dist/world by scripts/build-world-offline.mjs. */
const generation = {
  "fingerprint": "cdcc67c4fa12b117a739b000d6531ed1842ddc00896539ad0194e54a0aeb10ba",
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
      "1efb7918e6ec60fb8b057d38b8516cced904cf5e310251bc3e22ab17f1930ab5"
    ],
    [
      "content/mill.json",
      "12b2774c291ebd55cbe9c2d6ec3583dd236151776aadcde3cbe786277f47ba07"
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
      "b5ce8170513865ab2b302274c494dd8eaef99f2c2d7f922e43014fd422d5b1b1"
    ],
    [
      "farm-panel.mjs",
      "bc61d54a615ea48e0b46aeae5a8b028d2234302d73caed1f316e2b88f05dd5a7"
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
      "8c81406eba27235c245d57a6ee245a93fbda62bb99739e8f789f01876d0ea63a"
    ],
    [
      "landscape.mjs",
      "54e21f60b28484d301745ea8b7749e292b88f301ab37ddf6f9ac49ac74f6dd5d"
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
      "mill-core.mjs",
      "c2d70a66bc1aa77f8958907bf50b4bb82883e8349bebd97072bca17493dc24a9"
    ],
    [
      "mill-scene.mjs",
      "d34e31f88efb3e09076376cd31870133ed0c473788dea3dace79d8c5ecc4f7db"
    ],
    [
      "mill.css",
      "2dbdadf72c9cd51265abae60a599fbd9ad4c1f6b0cef7583c93012fb40f671ff"
    ],
    [
      "mill.mjs",
      "1ac9a7be37ed08e6a56ddac343f850b0ce7b363686f27da448f98c69d5085c2c"
    ],
    [
      "offline.mjs",
      "f52a48f60b4d72af1eee6878d734eb77f7ba77db17dc985e1fc37d33f9562b26"
    ],
    [
      "paint.mjs",
      "d1e13e210becfac4ad21b328f9ddc632765fe14c0558e2696ef867964eb4617a"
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
      "a40e21beef11e649daad4638604be3dba02a6c00dc895ce25d916b8c786a1d11"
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
      "a706149bbd9f070bbd26fc676bec7a99e7de618af48793423d5796abde036bf7"
    ],
    [
      "walk.mjs",
      "4e23a253855ab1674b850925f10998a5029e397563a4efa2700afb3b61324ced"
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
