const CACHE_NAME = 'md-clinic-pwa-v4';
const CORE_ASSETS = [
  './',
  './index.html',
  './mobile.html',
  './admin.html',
  './core.js',
  './manifest.json',
  './manifest-mobile.json',
  './manifest-admin.json'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = req.url;
  // Never cache live Supabase / Google Apps Script / Gemini API calls
  if (
    url.includes('supabase.co') ||
    url.includes('script.google.com') ||
    url.includes('script.googleusercontent.com') ||
    url.includes('generativelanguage.googleapis.com')
  ) {
    return;
  }

  // Network-first for HTML so updates propagate, fallback to cache offline
  if (req.mode === 'navigate' || req.headers.get('accept')?.includes('text/html')) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          return res;
        })
        .catch(() =>
          caches.match(req, { ignoreSearch: true }).then((r) => {
            if (r) return r;
            if (url.includes('mobile.html')) return caches.match('./mobile.html');
            if (url.includes('admin.html')) return caches.match('./admin.html');
            return caches.match('./index.html');
          })
        )
    );
    return;
  }

  // Cache-first with background refresh for JS, CSS, fonts, icons
  event.respondWith(
    caches.match(req).then((cached) => {
      const networkFetch = fetch(req)
        .then((res) => {
          if (res && (res.status === 200 || res.type === 'opaque')) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => cached);
      return cached || networkFetch;
    })
  );
});
