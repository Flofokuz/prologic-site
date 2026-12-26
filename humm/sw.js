/* Humm-onizer offline copy. Online you always get the newest page; with no signal you get the last one saved here. */
const V='humm-05cbf52adf',FILES=['/humm/','/humm/app.webmanifest','/humm/icon-192.png','/humm/icon-512.png','/humm/familjen.woff2','/humm/sing/','/humm/sing/sing.webmanifest','/humm/lame.js'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('humm-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||!u.pathname.startsWith('/humm/'))return;
 const page=e.request.mode==='navigate',home=/^\/humm\/(index\.html)?$/.test(u.pathname)?'/humm/':/^\/humm\/sing\/(index\.html)?$/.test(u.pathname)?'/humm/sing/':'',key=page?home:u.pathname;
 if(!FILES.includes(key))return;
 const net=()=>fetch(e.request).then(r=>{if(r.ok&&!r.redirected){const k=r.clone();e.waitUntil(caches.open(V).then(c=>c.put(key,k)))}return r});
 const old=()=>caches.match(key);
 /* page: newest first, but never wait more than 3 seconds on a weak signal. The rest: saved copy first */
 e.respondWith(page?new Promise((ok,no)=>{let done=false;const t=setTimeout(()=>old().then(r=>{if(r&&!done){done=true;ok(r)}}),3000);net().then(r=>{clearTimeout(t);if(!done){done=true;ok(r)}},()=>{clearTimeout(t);old().then(r=>{if(!done){done=true;r?ok(r):no(new TypeError('offline'))}})})}):old().then(r=>r||net()))});
