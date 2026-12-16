// Beyond the Ayah service worker: makes the app installable and keeps it opening offline.
const V = 'bta-v1';
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open(V).then((c) => c.addAll(['/app/', '/app/manifest.json']).catch(() => {}))); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (/\.(mp3|m4a)$/i.test(u.pathname) || r.headers.has('range')) return; // audio streams straight from the network
  if (r.mode === 'navigate') { // pages: fresh when online, cached copy when offline
    e.respondWith(fetch(r).then((res) => { caches.open(V).then((c) => c.put('/app/', res.clone())); return res; }).catch(() => caches.match('/app/')));
    return;
  }
  const isStatic = u.pathname.startsWith('/app/_expo/') || u.pathname.startsWith('/app/assets/') || u.pathname.startsWith('/app/icons/') || /\/art\/.*\.(jpg|png|webp)$/.test(u.pathname) || u.hostname.includes('fonts.g');
  if (!isStatic) return;
  e.respondWith(caches.match(r).then((hit) => hit || fetch(r).then((res) => { if (res.ok || res.type === 'opaque') { const cp = res.clone(); caches.open(V).then((c) => c.put(r, cp)); } return res; })));
});
