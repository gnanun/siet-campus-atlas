// CI replaces the digest before publication. Only this project scope is cached.
const version='__BUILD__',root=self.registration.scope
const prefix='siet-pages:'+root+':',key=prefix+version
const url=path=>new URL(path,root).href
const assets=['app.webmanifest','192.png','512.png'].map(url)
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const progress=async n=>{for(const client of await self.clients.matchAll({includeUncontrolled:true}))if(client.url.startsWith(root))client.postMessage({atlasProgress:n})}
 const cache=await caches.open(key)
 await progress(5)
 const r=await fetch(url('index.html')+'?v='+version,{cache:'reload'})
 if(!r.ok)throw Error('Cannot cache map')
 const digest=await crypto.subtle.digest('SHA-256',await r.clone().arrayBuffer())
 if(Array.from(new Uint8Array(digest),v=>v.toString(16).padStart(2,'0')).join('')!==version)throw Error('Waiting for matching site')
 await progress(70)
 await cache.addAll(assets)
 await progress(90)
 await cache.put(url('index.html'),r)
 await progress(100)
})()))
self.addEventListener('message',e=>{if(e.data==='activate')e.waitUntil(self.skipWaiting())})
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const name of await caches.keys())if(name.startsWith(prefix)&&name!==key)await caches.delete(name)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return
 const path=e.request.url.split(/[?#]/,1)[0]
 const wanted=path===root||path===url('index.html')?url('index.html'):assets.includes(path)?path:null
 if(!wanted)return
 e.respondWith((async()=>{
  let cached
  try{cached=await (await caches.open(key)).match(wanted)}catch{return fetch(e.request)}
  if(e.request.mode==='navigate'){
   try{const r=await fetch(e.request);if(r.ok)return r}catch{}
  }
  return cached||fetch(e.request)
 })())
})
