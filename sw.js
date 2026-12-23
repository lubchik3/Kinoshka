const C="kinoshka-v3",FILES=["./","index.html","config.js","cloud.js","manifest.json","icon-192.png","icon-512.png"];
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)))});
self.addEventListener("activate",e=>e.waitUntil(clients.claim()));
self.addEventListener("fetch",e=>{
 if(e.request.method!=="GET"||!(e.request.url.startsWith(self.registration.scope)||e.request.url.startsWith("https://image.tmdb.org/")||e.request.url.startsWith("https://www.gstatic.com/firebasejs/")))return;
 e.respondWith(fetch(e.request).then(r=>{if(r.ok||r.type==="opaque"){const copy=r.clone();caches.open(C).then(c=>c.put(e.request,copy))}return r})
  .catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match("index.html"))));
});
