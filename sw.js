/* ПДД-Спринт — офлайн-кэш (service worker).
   Приложение полностью работает и без него (в том числе с file://).
   SW включается только на http(s) и кэширует оболочку для офлайна. */
'use strict';

const VERSION = '1.0.2';
const CACHE = 'pdd-sprint-v' + VERSION;

const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './css/base.css',
  './css/home.css',
  './css/session.css',
  './css/profile.css',
  './css/overlays.css',
  './css/responsive.css',
  './js/visuals.js',
  './js/data.js',
  './js/questions-1.js',
  './js/questions-2.js',
  './js/questions-3.js',
  './js/questions-4.js',
  './js/questions-5.js',
  './js/store.js',
  './js/session.js',
  './js/exam.js',
  './js/pages-home.js',
  './js/pages.js',
  './js/profile.js',
  './js/app.js'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE)
      .then(function (cache) { return cache.addAll(ASSETS); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys()
      .then(function (keys) {
        return Promise.all(keys.filter(function (k) {
          return k.indexOf('pdd-sprint-') === 0 && k !== CACHE;
        }).map(function (k) { return caches.delete(k); }));
      })
      .then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  /* Навигация: сеть, при отсутствии — кэшированная оболочка (SPA-роутинг в hash) */
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req, { cache: 'no-cache' })
        .then(function (res) {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then(function (cache) { cache.put('./index.html', copy); });
          }
          return res;
        })
        .catch(function () {
          return caches.match('./index.html').then(function (hit) { return hit || caches.match('./'); });
        })
    );
    return;
  }

  /* Статика: сначала сеть (чтобы обновления подхватывались сразу),
     при отсутствии сети — кэш; успешный ответ обновляет кэш */
  event.respondWith(
    fetch(req, { cache: 'no-cache' })
      .then(function (res) {
        if (res && res.ok && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE).then(function (cache) { cache.put(req, copy); });
        }
        return res;
      })
      .catch(function () {
        return caches.match(req).then(function (hit) { return hit || caches.match('./index.html'); });
      })
  );
});

self.addEventListener('message', function (event) {
  if (event.data === 'skip-waiting') self.skipWaiting();
});
