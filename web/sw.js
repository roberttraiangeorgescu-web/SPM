'use strict';
// Each deployment under a different path keeps its own offline cache.
const prefix='spm-shell:'+new URL(self.registration.scope).pathname+':';
const cacheName=prefix+'v1.2';
const shell=['./','./index.html','./privacy.html','./style.css','./data.js','./app.js','./i18n.js','./manifest.webmanifest','./manifest.en.webmanifest','./assets/training.webp','./assets/ciorba.webp','./assets/barlow-condensed-bold.ttf','./assets/icon-192.png','./assets/icon-512.png'];
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(shell)));
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    for(const name of await caches.keys())if(name.startsWith(prefix)&&name!==cacheName)await caches.delete(name);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch',event=>{
  const url=new URL(event.request.url), scope=new URL(self.registration.scope);
  if(event.request.method!=='GET'||url.origin!==scope.origin||!url.pathname.startsWith(scope.pathname))return;
  event.respondWith((async()=>{
    const cache=await caches.open(cacheName);
    const cached=await cache.match(event.request);
    if(cached)return cached;
    if(event.request.mode==='navigate')return await cache.match('./index.html')||fetch(event.request);
    return fetch(event.request);
  })());
});
