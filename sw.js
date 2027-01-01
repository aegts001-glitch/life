'use strict';
const base = new URL(self.registration.scope);
const prefix = 'sandride:' + base.pathname + ':';
const studyPrefix = 'study:' + base.pathname + ':';
// Bump the release when changing the precached game or artwork.
const cacheName = prefix + '1';
const assets = new Set([
  'index.html', 'play.html', 'game.css', 'game.js', 'engine.js', 'paint.js',
  'postcards.js', 'sfx.js', 'assets/nunito.woff', 'island.webp',
  'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'
]);

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll([...assets].map(file => new Request(new URL(file, base), {cache: 'reload'})));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    const migrating = keys.some(key => key.startsWith(studyPrefix));
    const obsolete = keys.filter(key => key.startsWith(studyPrefix) ||
      (key.startsWith(prefix) && key !== cacheName));
    await Promise.all(obsolete.map(key => caches.delete(key)));
    await self.clients.claim();
    // The preceding offline reader may already have served its cached home page.
    // Refresh only that entry point, once, leaving open games and other sites alone.
    if (migrating) {
      const windows = await self.clients.matchAll({type: 'window'});
      for (const client of windows) {
        const url = new URL(client.url);
        if (url.origin !== base.origin ||
            ![base.pathname, base.pathname + 'index.html'].includes(url.pathname)) continue;
        // A navigation can only finish after the activate event resolves.
        if (client.navigate) client.navigate(url.href).catch(() => {});
      }
    }
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || request.headers.has('range')) return;
  const url = new URL(request.url);
  if (url.origin !== base.origin || !url.pathname.startsWith(base.pathname)) return;
  const file = url.pathname.slice(base.pathname.length) || 'index.html';
  if (!assets.has(file)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    return (await cache.match(new URL(file, base))) || fetch(request);
  })());
});
