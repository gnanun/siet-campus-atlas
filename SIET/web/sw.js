const key='atlas-13.0'
const photos=Array.from({length:25},(_,i)=>i+1).filter(n=>n!==11&&n!==24).map(n=>'/photos/-'+String(n).padStart(2,'0')+'.jpg')
self.addEventListener('install',e=>e.waitUntil(caches.open(key).then(c=>c.addAll([...photos,'/','/api/data','/scene.js','/walk.mjs','/map.mjs','/route.mjs','/extras.mjs','/planner.mjs','/translate.mjs','/trip.mjs','/field.mjs','/portal.mjs','/outdoor.mjs','/learning.mjs','/design.mjs','/next.mjs','/life.mjs','/profile.mjs','/suite.mjs','/studio.mjs','/install.mjs','/strings.mjs','/guidance.mjs','/tools.mjs','/levels.mjs','/floors.mjs','/locale.mjs','/app.mjs','/style.css','/app.webmanifest','/192.png','/512.png']))))
self.addEventListener('activate',e=>e.waitUntil(Promise.all([self.clients.claim(),caches.keys().then(names=>Promise.all(names.filter(k=>k.startsWith('atlas-')&&k!==key).map(k=>caches.delete(k))))])))
self.addEventListener('fetch',e=>{
 let u=new URL(e.request.url)
 if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.includes('admin')||u.pathname.startsWith('/api/')&&u.pathname!=='/api/data')return
 e.respondWith((async()=>{
 let c=await caches.open(key)
 if(!navigator.onLine||u.pathname.startsWith('/photos/')){
 let local=await c.match(e.request);if(local)return local
 }
 try{let r=await fetch(e.request);if(r.ok)await c.put(e.request,r.clone()).catch(()=>{});return r}
 catch{return await c.match(e.request)||Response.error()}
 })())
})
