// Only the dictionary is cached. Pages always load fresh from the network,
// so a design/JS update can never get stuck behind a stale cached HTML page.
const CACHE = 'wordle-helper-v4';
const DICT = '/fiveLetterWords.json';

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.add(DICT)).catch(() => {}));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  if (!url.pathname.endsWith('fiveLetterWords.json')) return; // let everything else hit the network

  e.respondWith(
    caches.match(req).then(hit => hit || fetch(req).then(res => {
      caches.open(CACHE).then(c => c.put(req, res.clone()));
      return res;
    }))
  );
});