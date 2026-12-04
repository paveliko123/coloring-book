/* Offline support. VERSION is written by scripts/stamp-version.mjs from the site files (never edit it by hand). */
const VERSION = 'v52819f6f096f';
const CACHE = 'my-coloring-book-' + VERSION;
const FILES = [
  './',
  'index.html',
  'css/app.css',
  'js/draw.js',
  'js/fills.js',
  'js/bucket.js',
  'js/stickers.js',
  'js/drawbook.js',
  'js/app.js',
  'js/books/kept.js',
  'js/books/animals.js',
  'js/books/princesses.js',
  'js/books/sea-life.js',
  'js/books/mandalas.js',
  'js/books/nature.js',
  'js/books/birds.js',
  'js/books/toys.js',
  'js/books/dinosaurs.js',
  'js/books/space.js',
  'js/books/sweet-treats.js',
  'manifest.webmanifest',
  'icons/icon.svg',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
  'icons/apple-touch-icon.png'
];

self.addEventListener('install', function (e) {
  /* Every file must arrive, or the install fails and the old worker and cache stay in charge. A cache of this name that
     already exists may be in use, or may be left half-filled by an install that was cut off: it is never deleted here,
     only its missing files are fetched. Only a cache this install created is deleted when it fails. */
  e.waitUntil(caches.has(CACHE).then(function (exists) {
    return caches.open(CACHE).then(function (c) {
      return Promise.all(FILES.map(function (f) {
        return (exists ? c.match(f) : Promise.resolve()).then(function (hit) {
          if (hit) return;
          return fetch(new Request(f, { cache: 'reload' })).then(function (r) {
            if (!r.ok) throw new Error('could not fetch ' + f);
            return c.put(f, r);
          });
        });
      }));
    }).catch(function (err) {
      return (exists ? Promise.resolve() : caches.delete(CACHE)).then(function () { throw err; });
    });
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    var old = keys.filter(function (k) { return k.indexOf('my-coloring-book-') === 0 && k !== CACHE; });
    return Promise.all(old.map(function (k) { return caches.delete(k); })).then(function () { return old.length > 0; });
  }).then(function (updating) {
    /* A-41: when an update takes over (an older cache existed), pages already open are reloaded once, so an old copy cannot stay
       open long enough to erase drawings it does not know about or drop new fill codes. A first install reloads nothing. */
    return self.clients.claim().then(function () {
      if (!updating) return;
      return self.clients.matchAll({ type: 'window' }).then(function (open) {
        /* each page saves its own drawing and then reloads itself (the worker never navigates a page, so nothing unsaved is cut off) */
        open.forEach(function (c) { try { c.postMessage({ type: 'cb-update' }); } catch (e) { /* the page is gone */ } });
      });
    });
  }));
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(caches.open(CACHE).then(function (c) {
    return c.match(req, { ignoreSearch: true }).then(function (hit) {
      if (hit) return hit;
      return fetch(req).then(function (r) { if (r.ok) c.put(req, r.clone()); return r; }).catch(function () {
        return req.mode === 'navigate' ? c.match('index.html') : Response.error();
      });
    });
  }));
});
