/* Offline cache. The page is fetched fresh when there is signal, everything else comes from the cache. */
const V='reel-shady-c1ced400b0',FILES=["./", "three.min.js", "manifest.webmanifest", "fonts/national-park-400.woff2", "fonts/national-park-600.woff2", "fonts/national-park-800.woff2", "icons/icon.svg", "icons/icon-192.png"];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('reel-shady-')&&k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
const page=async()=>{const c=await caches.open(V),old=await c.match('./');
 const net=fetch('./',{cache:'no-cache'}).then(r=>{if(r.ok)c.put('./',r.clone());return r});
 if(!old)return net;
 net.catch(()=>{});
 return Promise.race([net.then(r=>r.ok?r:old,()=>old),new Promise(f=>setTimeout(()=>f(old),2500))])};
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 const home=new URL('./',location).pathname;
 if(e.request.mode==='navigate'&&(u.pathname===home||u.pathname===home+'index.html'))return e.respondWith(page());
 e.respondWith(caches.open(V).then(c=>c.match(e.request)).then(r=>r||fetch(e.request)))});
