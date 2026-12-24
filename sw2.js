// 1. Adds the headers a browser needs before it allows shared memory.
// 2. Keeps this page for offline use. The game files never pass through here.
const SHELL = 'mw3-page-1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
const dress = r => {
  if (!r.status) return r;
  const h = new Headers(r.headers);
  h.set('Cross-Origin-Opener-Policy', 'same-origin');
  h.set('Cross-Origin-Embedder-Policy', 'require-corp');
  h.set('Cross-Origin-Resource-Policy', 'same-origin');
  return new Response(r.body, { status: r.status, statusText: r.statusText, headers: h });
};
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    try {
      const r = await fetch(e.request, { cache: 'no-cache' });
      if (r.ok && r.status === 200) { const c = await caches.open(SHELL); await c.put(e.request.url.split('?')[0], r.clone()); }
      return dress(r);
    } catch (err) {
      const kept = await (await caches.open(SHELL)).match(e.request.url.split('?')[0]);
      if (kept) return dress(kept);
      throw err;
    }
  })());
});
