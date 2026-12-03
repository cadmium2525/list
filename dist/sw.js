'use strict';
const SCOPE = self.registration.scope;
const CACHE_PREFIX = 'cadmium-gallery-' + encodeURIComponent(new URL(SCOPE).pathname) + '-';
const CACHE_NAME = CACHE_PREFIX + '423ad694e2fdd5f4';
const PRECACHE = [
  "./",
  "./app.js",
  "./assets/581run-cover.webp",
  "./assets/akashiro-cover.webp",
  "./assets/antlion-cover.webp",
  "./assets/atelier-hero.webp",
  "./assets/aurapuzzle-cover.webp",
  "./assets/baby-race-cover.webp",
  "./assets/bloom-dive-cover.webp",
  "./assets/bounce-parade-cover.webp",
  "./assets/c-tools-cover-v2.webp",
  "./assets/chirimen-cover.webp",
  "./assets/climbing-the-mast-cover.webp",
  "./assets/command-cover.webp",
  "./assets/crab-sumo-cover.webp",
  "./assets/donburi-maker-cover.webp",
  "./assets/endless-monsters-cover.webp",
  "./assets/favicon.svg",
  "./assets/garbage-truck-cover.webp",
  "./assets/geddan-cover.webp",
  "./assets/giftntool-cover.webp",
  "./assets/guchitter-cover.webp",
  "./assets/hokorichan-cover.webp",
  "./assets/horse10-000-cover.webp",
  "./assets/human-cover.webp",
  "./assets/icons/apple-touch-icon.png",
  "./assets/icons/icon-192.png",
  "./assets/icons/icon-512.png",
  "./assets/icons/maskable-512.png",
  "./assets/infographic-cover.webp",
  "./assets/ishikoro-cover.webp",
  "./assets/issen-cover.webp",
  "./assets/kanji-tower-cover.webp",
  "./assets/katsuo-cover.webp",
  "./assets/leaf-stream-cover.webp",
  "./assets/marubatsu-cover.webp",
  "./assets/mato-cover.webp",
  "./assets/mic-cover.webp",
  "./assets/monster-collection-cover.webp",
  "./assets/nira-cover.webp",
  "./assets/otoyoke-cover.webp",
  "./assets/pancake-cover.webp",
  "./assets/parkour-cover.webp",
  "./assets/plant-cover.webp",
  "./assets/punching-cover.webp",
  "./assets/rakugaction-cover.webp",
  "./assets/seesaw-jump-cover.webp",
  "./assets/seesaw-sky-cover.webp",
  "./assets/senju-otedama-cover.webp",
  "./assets/shodo-cover.webp",
  "./assets/souiuimi-cover.webp",
  "./assets/sumamama-cover.webp",
  "./assets/sumaraku-cover.webp",
  "./assets/the-menko-cover.webp",
  "./assets/tomoshibi-cover.webp",
  "./index.html",
  "./manifest.webmanifest",
  "./mascot.css",
  "./mascot.js",
  "./mobile.css",
  "./popularity-config.js",
  "./popularity.js",
  "./projects.js",
  "./pwa.js",
  "./styles.css"
];
const INDEX_URL = new URL('index.html', SCOPE).href;
const BASE_PATH = new URL(SCOPE).pathname;
const precacheUrls = new Set(PRECACHE.map(path => new URL(path, SCOPE).href));

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(PRECACHE.map(path => new Request(new URL(path, SCOPE), {cache:'reload'})))));
  // An existing tab continues with its current version until it is closed.
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    await Promise.all((await caches.keys()).filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== new URL(SCOPE).origin || !url.pathname.startsWith(BASE_PATH)) return;
  if (request.mode === 'navigate' && (url.pathname === BASE_PATH || url.href.split('?')[0] === INDEX_URL)) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      try {
        const response = await fetch(request);
        if (response.ok) await cache.put(INDEX_URL, response.clone());
        if (response.ok) return response;
        return (await cache.match(INDEX_URL)) || response;
      } catch {
        return (await cache.match(INDEX_URL)) || Response.error();
      }
    })());
    return;
  }
  if (!precacheUrls.has(url.href.split('?')[0])) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(url.href.split('?')[0]);
    if (cached) return cached;
    const response = await fetch(request);
    if (response.ok) await cache.put(url.href.split('?')[0], response.clone());
    return response;
  })());
});
