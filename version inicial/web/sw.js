const CACHE='integra-2.0.0',files=['./','./index.html','./style.css','./recull.js','./serveis.js','./directory.js','./cases.js','./coach.js','./community.js','./qr.js','./recursos.js','./cali.png','./cali.js','./studio.js','./word.js','./editor.js','./drawing.js','./icon.png','./icon192.png','./manifest.webmanifest','./app.js','./map.js','./bank.js','./levels.js','./classroom.js','./install.js','./results.js','./catala.js','./core.js','./lib/ca.zip','./lib/jszip.min.js','./lib/pdf.min.mjs','./lib/pdf.worker.min.mjs'];
const assets=new Set(files.map(f=>new URL(f,location.href).href));
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(files.map(f=>new Request(f,{redirect:'error',cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const old of await caches.keys())if(/^integra-\d+\.\d+\.\d+$/.test(old)&&old!==CACHE)await caches.delete(old);
 await self.clients.claim()
})()));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||!assets.has(e.request.url))return;
 e.respondWith((async()=>{
  const cache=await caches.open(CACHE),hit=await cache.match(e.request);
  if(hit)return hit;
  const res=await fetch(e.request);
  if(res.ok&&!res.redirected)await cache.put(e.request,res.clone());
  return res
 })())
});
self.addEventListener('message',e=>{
 if(e.data==='offline-status')e.waitUntil((async()=>{
  const c=await caches.open(CACHE),keys=new Set((await c.keys()).map(r=>r.url));
  e.ports[0].postMessage([...assets].every(url=>keys.has(url)))
 })())
})
