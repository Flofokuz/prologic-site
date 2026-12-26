/* The app moved to /hum/ and /sing/. This stays so a phone that saved the old address still gets forwarded with no internet. */
const V='humm-moved',FILES=['/humm/','/humm/sing/'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('humm-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const p=new URL(e.request.url).pathname;if(e.request.mode==='navigate'&&FILES.includes(p))e.respondWith(fetch(e.request).catch(()=>caches.match(p)))});
