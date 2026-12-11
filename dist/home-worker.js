const expected = 'e4476d083667bed3f2e55b854c55017dd1548dba227f864734225a9a896f7a21';
const cacheName = `lg-home-launcher-${expected}`;
const root = new URL('/', self.location.origin).href;

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const response = await fetch(root, {cache: 'no-store', redirect: 'error'});
    if (!response.ok) throw new Error('Home launcher is unavailable.');
    const digest = await crypto.subtle.digest('SHA-256', await response.clone().arrayBuffer());
    const hex = Array.from(new Uint8Array(digest), value => value.toString(16).padStart(2, '0')).join('');
    if (hex !== expected) throw new Error('Home launcher bytes changed.');
    const cache = await caches.open(cacheName);
    await cache.put(root, response);
  })());
});

async function openHome(request) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 1200);
  try {
    return await fetch(request, {cache: 'no-store', redirect: 'manual', signal: controller.signal});
  } catch {
    try {
      const response = await caches.match(root, {cacheName});
      if (response) return response;
    } catch {
      // A missing or unavailable cache still leaves a way to the separate world.
    }
    return new Response('<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><title>Learning Garden</title><p>The front door needs a connection.</p><a href="/world/">Open the world</a>',
      {status: 503, headers: {'Content-Type': 'text/html; charset=utf-8'}});
  } finally {
    clearTimeout(timeout);
  }
}

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method === 'GET' && request.mode === 'navigate' && url.origin === self.location.origin &&
      (url.pathname === '/' || url.pathname === '/index.html')) {
    event.respondWith(openHome(request));
  }
});
