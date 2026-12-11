const CACHE = 'wordle-helper-v1';
const ASSETS = [
  '/',
  '/index.html',
  '/fiveLetterWords.json',
  '/manifest.json'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(k => k !== CACHE).map(k => caches.delete(k))
  )));
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  e.respondWith(
    caches.match(e.request).then(res => res || fetch(e.request).then(fetchRes => {
      if (fetchRes.ok) caches.open(CACHE).then(c => c.put(e.request, fetchRes.clone()));
      return fetchRes;
    }).catch(() => caches.match('/index.html')))
  );
});