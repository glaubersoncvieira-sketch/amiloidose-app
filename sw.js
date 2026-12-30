/* Amiloidose Cardíaca — service worker leve (30/12/2026)
   Rede primeiro: o site atualiza todo dia e nunca deve servir versão velha.
   O cache só entra quando a rede falha (offline básico). */
const CACHE = 'amiloidose-v1';
self.addEventListener('install', (e) => { self.skipWaiting(); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) =>
    Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
  ).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return;
  e.respondWith(
    fetch(e.request).then((resp) => {
      if (resp && resp.ok) {
        const copy = resp.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy));
      }
      return resp;
    }).catch(() => caches.match(e.request).then((hit) =>
      hit || (e.request.mode === 'navigate' ? caches.match('/') : Response.error())
    ))
  );
});
