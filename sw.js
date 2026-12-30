// v22: only the public login/install shell can be cached. Never cache Firebase or lessons.
const CACHE='lumera-ipad-shell-v22-4';
const SHELL=['index.html','app.css?v=22.4','app.js?v=22.4','config.js','payments.js?v=22.4','qr-encoder.js?v=22.4','catalog.js','pyq.js?v=22.4','i18n.js?v=22.4','subject-index.js?v=22.4','subject-access.js?v=22.4','logo.png','icon-192.png','icon-512.png','apple-touch-icon.png','manifest.webmanifest','pwa.js?v=22.4'];
const scope=new URL(self.registration.scope),root=new URL('index.html',scope),paths=new Set(SHELL.map(p=>new URL(p,scope).pathname));
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(CACHE);await c.addAll(SHELL);await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('lumera-ipad-shell-')&&k!==CACHE)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==scope.origin||!u.pathname.startsWith(scope.pathname))return;
 // Old cached/direct lesson URLs are not a valid v22 entry point.
 if(u.pathname.startsWith(scope.pathname+'lessons/')){e.respondWith(Promise.resolve(e.request.mode==='navigate'?Response.redirect(root.href,302):new Response('Protected resource; open Lumera 360', {status:403})));return;}
 if(e.request.mode==='navigate'){e.respondWith(fetch(e.request,{cache:'no-store'}).catch(()=>caches.match(root.href)));return;}
 if(paths.has(u.pathname))e.respondWith((async()=>{const c=await caches.open(CACHE);try{const r=await fetch(e.request,{cache:'no-store'});if(r.ok)await c.put(e.request,r.clone());return r;}catch{return (await c.match(e.request))||Response.error()}})());
});
