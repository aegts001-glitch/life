'use strict';
const base = new URL(self.registration.scope);
const prefix = 'study:' + base.pathname + ':';
const cacheName = prefix + '3fe3c2911cbadd';
const assets = new Set(["index.html", "2.pdf", "23.pdf", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png"]);
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll([...assets].map(name => new Request(new URL(name, base), {cache:'reload'})));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const old = (await caches.keys()).filter(name => name.startsWith(prefix) && name !== cacheName);
    await Promise.all(old.map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== base.origin || !url.pathname.startsWith(base.pathname)) return;
  const name = url.pathname.slice(base.pathname.length) || 'index.html';
  if (!assets.has(name)) return;
  // Safari's PDF viewer may request disjoint byte ranges from GitHub Pages.
  if (name.endsWith('.pdf') && request.headers.has('range')) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    const cached = await cache.match(new URL(name, base));
    return cached || fetch(request);
  })());
});
