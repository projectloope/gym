/* Optional service worker for Gym 6.0. Place alongside index.html on HTTPS. */
const CACHE='gym5-shell-v15';
const SHELL=new URL('./index.html',self.location.href).href;
function fetchWithTimeout(req,ms){
 const ctrl=new AbortController(),t=setTimeout(()=>ctrl.abort(),ms);
 return fetch(req,{signal:ctrl.signal}).finally(()=>clearTimeout(t));
}
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.add(new Request(SHELL,{cache:'reload'}))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('gym5-shell-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const req=e.request,u=new URL(req.url);if(req.method!=='GET')return;
 const scopePath=new URL(self.registration.scope).pathname;
 const isShell=u.origin===self.location.origin&&(u.pathname===scopePath||u.pathname===scopePath+'index.html');
 if(req.mode==='navigate'&&isShell){
 e.respondWith(fetchWithTimeout(req,3000).then(async r=>{if(r.ok){const c=await caches.open(CACHE);await c.put(SHELL,r.clone());return r;}return await caches.match(SHELL)||r;}).catch(async()=>await caches.match(SHELL)||fetch(req).then(async r=>r.ok?r:(await caches.match(SHELL)||r)).catch(()=>new Response('Gym: нет сохранённой копии. Открой приложение с интернетом один раз.',{status:503,headers:{'Content-Type':'text/plain;charset=utf-8'}}))));return;}
 // Cache only the published Telegram library and Google Fonts assets, never API calls or user data.
 if((u.origin==='https://telegram.org'&&u.pathname==='/js/telegram-web-app.js')||u.origin==='https://fonts.googleapis.com'||u.origin==='https://fonts.gstatic.com'){
 e.respondWith(fetch(req).then(async r=>{if(r.ok||r.type==='opaque'){const c=await caches.open(CACHE);await c.put(req,r.clone());}return r;}).catch(async()=>await caches.match(req)||Response.error()));}
});
