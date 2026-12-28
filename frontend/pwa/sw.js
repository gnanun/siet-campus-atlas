const key='atlas-public-1'
const photos=Array.from({length:25},(_,i)=>i+1).filter(n=>n!==11&&n!==24).map(n=>'/photos/-'+String(n).padStart(2,'0')+'.jpg')
self.addEventListener('install',e=>e.waitUntil(caches.open(key).then(c=>c.addAll([...photos,'/','/api/data','/scene.js','/emblem.png','/shridevi.png','/app.mjs','/style.css','/app.webmanifest','/192.png','/512.png']))))
self.addEventListener('activate',e=>e.waitUntil(Promise.all([self.clients.claim(),caches.keys().then(names=>Promise.all(names.filter(k=>k.startsWith('atlas-public-')&&k!==key).map(k=>caches.delete(k))))])))
self.addEventListener('fetch',e=>{
 let u=new URL(e.request.url)
 if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.includes('admin')||u.pathname.startsWith('/api/')&&u.pathname!=='/api/data')return
 e.respondWith((async()=>{
 let c
 try{c=await caches.open(key)}catch{return fetch(e.request)}
 // The server serves the same shell for / and /?lite=1. Preserve the query in the address bar.
 const lookup=e.request.mode==='navigate'&&u.pathname==='/'?'/':e.request
 if(!navigator.onLine||u.pathname.startsWith('/photos/')){
 let local=await c.match(lookup).catch(()=>null);if(local)return local
 }
 try{let r=await fetch(e.request);if(r.ok)await c.put(lookup,r.clone()).catch(()=>{});return r}
 catch{return await c.match(lookup).catch(()=>null)||Response.error()}
 })())
})
