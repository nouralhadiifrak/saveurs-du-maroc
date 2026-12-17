// Caisse Saveurs du Maroc : garde la caisse utilisable sans Internet.
const CACHE = 'sdm-caisse-v3';
const SHELL = ['/caisse/', '/caisse/vendor/supabase-js-2.120.0.js', '/caisse/vendor/print-bridge.js', '/caisse/manifest.webmanifest', '/assets/img/icon-192.png', '/assets/img/logo-saveurs.webp'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const fonts = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (url.origin !== location.origin && !fonts) return;            // Supabase : jamais en cache
  if (req.mode === 'navigate' && url.pathname.startsWith('/caisse')) {
    // Page : le réseau d'abord (pour avoir les mises à jour), la copie locale si pas de réseau
    e.respondWith(fetch(req).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put('/caisse/', c)); return r; })
      .catch(() => caches.match('/caisse/')));
    return;
  }
  if (fonts || url.pathname.startsWith('/caisse/') || url.pathname.startsWith('/assets/img/')) {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
      if (r.ok || r.type === 'opaque') { const c = r.clone(); caches.open(CACHE).then(x => x.put(req, c)); }
      return r;
    })));
  }
});
