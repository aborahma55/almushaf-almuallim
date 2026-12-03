const CACHE_NAME = 'aborahma-quran-v9';
const VERIFY_HOST = 'hook.eu1.make.com';
const assets = [
  './',
  './index.html',
  './manifest.json',
  './success.html',
  'https://i.postimg.cc/jjs1WzW1/quraan.png'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(assets))
  );
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;

  const url = new URL(e.request.url);

  // عدم تخزين أو اعتراض طلبات التحقق والـ Webhook في Make
  if (url.hostname === VERIFY_HOST || url.searchParams.has('code') || url.searchParams.has('email')) {
    return;
  }

  if (url.origin === self.location.origin) {
    e.respondWith(
      fetch(e.request)
        .then(networkRes => {
          if (networkRes && networkRes.ok) {
            const clone = networkRes.clone();
            caches.open(CACHE_NAME).then(cache => cache.put(e.request, clone));
          }
          return networkRes;
        })
        .catch(() => caches.match(e.request))
    );
  }
});