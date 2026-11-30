/* ScamLens service worker — offline support for the app shell.
   Caches the app files on install; other same-origin files (including the
   OCR language data) are cached on first use. Nothing is faked: if a file
   was never cached and there is no network, the app shell is served. */
var CACHE = 'scamlens-chakra-v1';
var CORE = ['index.html', 'style.css', 'app.js', 'decision-engine.js', 'chakra.js', 'favicon.ico', 'favicon.png', 'icon-192.png', 'icon-512.png', 'manifest.webmanifest', 'assets/tesseract.min.js'];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) { return c.addAll(CORE); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  var url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return;
  e.respondWith(
    caches.match(e.request).then(function (hit) {
      if (hit) return hit;
      return fetch(e.request).then(function (res) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
        return res;
      }).catch(function () { return caches.match('index.html'); });
    })
  );
});
