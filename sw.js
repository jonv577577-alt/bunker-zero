const CACHE='bunker-zero-v007';
const ASSETS=['./','./index.html','./core.js','./game.js','./render.js','./manifest.webmanifest','./icon-192.png','./icon-512.png','./scout.webp','./raider.webp','./station.webp','./field.webp'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('bunker-zero-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==self.location.origin)return;e.respondWith(caches.open(CACHE).then(async c=>{const cached=await c.match(e.request);if(cached)return cached;try{return await fetch(e.request)}catch(err){if(e.request.mode==='navigate')return await c.match('./index.html');throw err}}))});
self.addEventListener('message', e=>{if(e.data==='apply')e.waitUntil(self.skipWaiting())});
