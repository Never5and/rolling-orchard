// Cache only this game's own public files under its actual deployment path.
const scope=self.registration.scope,prefix='gggy/'+scope+'@',store=prefix+'88624c3f49d651';
const publicFiles=['index.html','guide.html','manifest.webmanifest','icon-192.png','icon-512.png','icon-mask.png'];
const pages=publicFiles.map(f=>new URL(f,scope).href);
self.addEventListener('install',e=>{
 e.waitUntil((async()=>{
  const cache=await caches.open(store);
  await cache.addAll(pages.map(url=>new Request(url,{cache:'reload'})));
  await self.skipWaiting();
 })());
});
self.addEventListener('activate',e=>{
 e.waitUntil((async()=>{
  const names=await caches.keys();
  await Promise.all(names.filter(x=>x.startsWith(prefix)&&x!==store).map(x=>caches.delete(x)));
  await self.clients.claim();
 })())
});
self.addEventListener('fetch',e=>{
 const req=e.request;
 if(req.method!=='GET'||!req.url.startsWith(scope))return;
 let url=new URL(req.url);url.hash='';url.search='';
 let candidate=url.href===scope?pages[0]:url.href;
 if(!pages.includes(candidate))return;
 e.respondWith((async()=>{
  const cache=await caches.open(store);
  return await cache.match(candidate)||fetch(req);
 })());
});
