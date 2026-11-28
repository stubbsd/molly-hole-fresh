const CACHE='molly-hole-fresh-v12b';
const FILES=['./','index.html','game.js','manifest.webmanifest','icons/icon-180.png','icons/icon-192.png','icons/icon-512.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>Promise.all(FILES.map(f=>c.add(f).catch(()=>{})))))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE&&k.indexOf('molly-hole-3d')!==0).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
// Network first (with 4s timeout), cache fallback for offline. Keeps the iPad on the newest version.
// The 3D test game at /3d/ has its own service worker and cache — do not intercept or store those files.
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url);
 if(e.request.method!=='GET'||url.origin!==location.origin)return;
 if(url.pathname.indexOf('/3d/')!==-1)return;
 e.respondWith(new Promise(resolve=>{let done=false;
  const fb=()=>caches.match(e.request,{ignoreSearch:true}).then(r=>{if(!done&&r){done=true;resolve(r);}return r;});
  const t=setTimeout(fb,4000);
  fetch(e.request,{cache:'no-cache'}).then(res=>{clearTimeout(t);if(res.ok){const cl=res.clone();caches.open(CACHE).then(c=>c.put(e.request,cl));}if(!done){done=true;resolve(res);}})
  .catch(()=>{clearTimeout(t);fb().then(r=>{if(!done){done=true;resolve(r||Response.error());}});});
 }))});
