// Only handle this game's public files inside the deployment directory.
const scope=self.registration.scope,prefix='gggy/'+scope+'@',release='0175eeef00e050',store=prefix+release;
const publicFiles=['index.html','run.html','guide.html','manifest.webmanifest','icon-192.png','icon-512.png','icon-mask.png'];
const pages=publicFiles.map(f=>new URL(f,scope).href);
async function getRelease(url){
 const download=new URL(url);
 download.searchParams.set('rev',release);
 const response=await fetch(download.href,{cache:'reload'});
 if(!response.ok)throw new Error('Could not load '+url);
 return response;
}
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(store);
  await Promise.all(pages.map(async url=>cache.put(url,await getRelease(url))));
  await self.skipWaiting();
 })());
});
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  // Take over first. An old controller must not try to read a deleted cache.
  await self.clients.claim();
  const names=await caches.keys();
  await Promise.all(names.filter(k=>k.startsWith(prefix)&&k!==store).map(k=>caches.delete(k)));
 })());
});
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET'||!req.url.startsWith(scope))return;
 const url=new URL(req.url);url.hash='';url.search='';
 const key=url.href===scope?pages[0]:url.href;
 if(!pages.includes(key))return;
 event.respondWith((async()=>{
  const cache=await caches.open(store),hit=await cache.match(key);
  if(hit)return hit;
  const fresh=await getRelease(key);
  try{await cache.put(key,fresh.clone())}catch{}
  return fresh;
 })());
});
