/* Offline cache for the guide. Relative paths keep GitHub Pages and a local server in the same scope. */
const CACHE='llamasgarage-v72';
const FILES=[
  './selector-review.html',
  './assets/workshop-sources.js',
  './assets/workshop-data.js',
  './assets/mazda-axle.js',
  './assets/fleet-assemblies.js',
  './assets/engineering.js',
  './assets/verification.js',
  './assets/verification.css',
  './assets/assembly-model.js',
  './assets/workshop-index.js',
  './assets/workshop-view.js',
  './assets/GLTFLoader-r145.js',
  './assets/sorento-shifter.js',
  './assets/models/sorento-shifter.glb',
  './assets/workshop.js',
  './assets/workshop.css',
  './tools.html',
  './assets/projects.js',
  './assets/hub.js',
  './assets/hub.css',
  './assets/tools.js',
  './assets/tools.css',
  './assets/garage/chevy.webp',
  './assets/garage/dodge.webp',
  './assets/garage/jeep.webp',
  './assets/garage/kia.webp',
  './assets/garage/mazda.webp',
  './assets/garage/ford.webp',
  './assets/garage/patch.webp',
  './bench/backlight.png',
  './bench/electrical-formulas.png',
  './bench/formulas.html',
  './bench/lg-led.pdf',
  './shop/table/index.html',
  './shop/table/main.js',
  './shop/table/table.js',
  './shop/table/lib/OrbitControls.js',
  './shop/table/lib/RoomEnvironment.js',
  './shop/table/lib/three.core.min.js',
  './shop/table/lib/three.module.min.js',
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
  // The same static tools page handles all vehicle and project selections.
  if(url.origin===self.location.origin && ['./','./index.html','./tools.html'].some(path=>url.pathname===new URL(path,self.registration.scope).pathname))url.search='';
  if(!urls.has(url.href))return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    return await cache.match(url.href)||fetch(request);
  })());
});
