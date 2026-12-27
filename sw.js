// Bump CACHE when you deploy changes so old files are cleared.
const CACHE = 'abus-kitchen-v24';
const LOCAL = ['./', 'index.html', 'styles.css', 'menu.js', 'app.js', 'i18n.js', 'manifest.json', 'icons/monogram-128.png', 'icons/favicon-64.png', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png'];
const CDN = [
  'https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js',
  'https://cdn.jsdelivr.net/npm/jspdf-autotable@3.8.2/dist/jspdf.plugin.autotable.min.js',
];

self.addEventListener('install', e => {
  // cache: 'reload' skips the browser's HTTP cache (GitHub Pages keeps files 10 min), so a new version never stores old files.
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(LOCAL.map(u => new Request(u, { cache: 'reload' }))).then(() => c.addAll(CDN).catch(() => {}))));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});

// Stale-while-revalidate: instant from cache (works offline), refreshed in the background when online.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(e.request, { ignoreSearch: true });
    const fresh = new URL(e.request.url).origin === location.origin ? new Request(e.request.url, { cache: 'no-cache' }) : e.request; // revalidate our own files
    const net = fetch(fresh).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }).catch(() => hit);
    return hit || net;
  }));
});
