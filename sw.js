/* Offline cache for the guide. Relative paths keep GitHub Pages and a local server in the same scope. */
const CACHE='llamasgarage-v35';
const FILES=[
  './',
  './index.html',
  './diagnostic-walkthrough.html',
  './quiz.html',
  './manifest.webmanifest',
  './assets/guide-additions.css',
  './assets/garage-nav.css',
  './assets/garage-nav.js',
  './assets/system-diagrams.js',
  './assets/reported-issues.js',
  './assets/mfr-comms.js',
  './assets/training-lab.js',
  './assets/vehicle-webgl.js',
  './assets/vehicle-bodies.js',
  './assets/added-vehicles.js',
  './assets/three-r145.min.js',
  './assets/OrbitControls-r145.js',
  './assets/icon-192.png',
  './assets/docs/2004-Jeep-Laredo-Windows.pdf',
  './assets/docs/2011-Sorento-shift-lock.pdf',
  './assets/docs/2012-dodge-grand-caravan-tipm-reference.pdf'
];
self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(CACHE);
    await Promise.all(FILES.map(async path=>{
      const response=await fetch(path+'?v='+CACHE,{cache:'reload'});
      if(!response.ok)throw new Error(path);
      await cache.put(path,response);
    }));
    await self.skipWaiting();
  })());
});
// GitHub Pages projects share an origin. Only manage this guide's own files.
const urls=new Set(FILES.map(path=>new URL(path,self.registration.scope).href));
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    for(const key of await caches.keys()){
      if(key===CACHE || !/^(gc-guide|llamasgarage)-v\d+$/.test(key))continue;
      const old=await caches.open(key);
      if(!await old.match(new URL('./index.html',self.registration.scope)))continue;
      await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET'||request.headers.has('range'))return;
  const url=new URL(request.url);
  url.hash='';
  if(!urls.has(url.href))return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    return await cache.match(url.href)||fetch(request);
  })());
});
