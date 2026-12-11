const CACHE='hangeom-v7';
const ASSETS=['./','./index.html','./style.css','./projects.css','./app.js','./projects.js','./pdf-import.js','./vendor/pdf.min.mjs','./vendor/pdf.worker.min.mjs','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS.map(url=>new Request(url,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('hangeom-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
const assetURLs=new Set(ASSETS.map(path=>new URL(path,self.registration.scope).href));
self.addEventListener('fetch',e=>{
  const req=e.request,url=new URL(req.url);
  if(req.method!=='GET'||url.origin!==self.location.origin||url.pathname.endsWith('/data/events.json'))return;
  if(req.mode==='navigate'){
    e.respondWith((async()=>{
      try{const response=await fetch(req,{cache:'no-cache'});if(response.ok)return response;}
      catch(_){}
      const cache=await caches.open(CACHE);
      return await cache.match(req,{ignoreSearch:true})||await cache.match('./index.html')||Response.error();
    })());return;
  }
  if(!assetURLs.has(url.href))return;
  e.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    try{const response=await fetch(req,{cache:'no-cache'});if(response.ok){try{await cache.put(req,response.clone());}catch(_){}return response;}}
    catch(_){}
    return await cache.match(req)||Response.error();
  })());
});
