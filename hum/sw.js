/* Humm-onizer offline copy. The same file sits in /hum/ and /sing/ (one app, two addresses); each keeps the whole app. Online you always get the newest page; with no signal you get the last one saved here. */
const ME=new URL(self.registration.scope).pathname,MINE='hz'+ME,V=MINE+'dcb0d3dd17',FILES=['/hum/','/hum/app.webmanifest','/hum/icon-192.png','/hum/icon-512.png','/hum/familjen.woff2','/sing/','/sing/sing.webmanifest','/hum/lame.js'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith(MINE)&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||!/^\/(hum|sing)\//.test(u.pathname))return;
 const page=e.request.mode==='navigate',home=/^\/hum\/(index\.html)?$/.test(u.pathname)?'/hum/':/^\/sing\/(index\.html)?$/.test(u.pathname)?'/sing/':'',key=page?home:u.pathname;
 if(!FILES.includes(key))return;
 const net=()=>fetch(e.request).then(r=>{if(r.ok&&!r.redirected){const k=r.clone();e.waitUntil(caches.open(V).then(c=>c.put(key,k)))}return r});
 const old=()=>caches.open(V).then(c=>c.match(key));
 /* page: newest first, but never wait more than 3 seconds on a weak signal. The rest: saved copy first */
 e.respondWith(page?new Promise((ok,no)=>{let done=false;const t=setTimeout(()=>old().then(r=>{if(r&&!done){done=true;ok(r)}}),3000);net().then(r=>{clearTimeout(t);if(!done){done=true;ok(r)}},()=>{clearTimeout(t);old().then(r=>{if(!done){done=true;r?ok(r):no(new TypeError('offline'))}})})}):old().then(r=>r||net()))});
