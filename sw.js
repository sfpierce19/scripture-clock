/*
 * Offline support: keeps a copy of the clock on the tablet so it keeps
 * running if the Wi-Fi drops. When you publish changes, bump VERSION so
 * the tablet picks up the new files (it also reloads itself nightly).
 */
var VERSION = 'scripture-clock-1.0.0';
var FILES = [
  './',
  'index.html',
  'css/style.css',
  'js/app.js',
  'js/themes.js',
  'js/data-bsb.js',
  'fonts/cinzel.woff2',
  'fonts/cormorant.woff2',
  'manifest.webmanifest',
  'icons/icon-192.png',
  'icons/icon-512.png'
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

// Network first (so updates show up), falling back to the saved copy when offline.
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request).then(function (res) {
      if (res && res.ok && new URL(e.request.url).origin === location.origin) {
        var copy = res.clone();
        caches.open(VERSION).then(function (c) { c.put(e.request, copy); });
      }
      return res;
    }).catch(function () {
      return caches.match(e.request, { ignoreSearch: true }).then(function (m) { return m || caches.match('index.html'); });
    })
  );
});
