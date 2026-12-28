// The generated asset map contains only content-addressed files in this scope.
const version='__BUILD__',root=self.registration.scope
const prefix='siet-pages:'+root+':',key=prefix+version
const url=path=>new URL(path,root).href
const core=url('index.html'),assets=['app.webmanifest','192.png','512.png'].map(url)
const hashes=/*ASSET_MAP*/{}
const media=new Map(Object.entries(hashes).map(([name,digest])=>[url(name),digest]))
async function valid(response,digest){
 if(!response||response.status!==200)return false
 const bytes=await crypto.subtle.digest('SHA-256',await response.clone().arrayBuffer())
 return Array.from(new Uint8Array(bytes),v=>v.toString(16).padStart(2,'0')).join('')===digest
}
async function currentPage(){
 // Reuse the navigation response without requesting a second HTML download.
 // Cache misses and deployments in progress still require a verified build.
 for(const path of [root,core]){
  try{
   const r=await fetch(path,{cache:'only-if-cached',mode:'same-origin'})
   if(await valid(r,version))return r
  }catch{}
 }
 const latest=await fetch(core+'?v='+version,{cache:'reload'})
 if(!await valid(latest,version))throw Error('Waiting for matching site')
 return latest
}
const broadcast=async data=>{
 for(const client of await self.clients.matchAll({includeUncontrolled:true}))if(client.url.startsWith(root))client.postMessage(data)
}
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const progress=atlasProgress=>broadcast({atlasProgress})
 const cache=await caches.open(key)
 await progress(5)
 const r=await currentPage()
 await progress(70)
 await cache.addAll(assets)
 await progress(90)
 await cache.put(core,r)
 await progress(100)
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 const cache=await caches.open(key)
 for(const name of await caches.keys())if(name.startsWith(prefix)&&name!==key){
  // Carry unchanged media forward without downloading it again.
  const old=await caches.open(name)
  for(const path of media.keys()){
   const saved=await old.match(path)
   if(saved&&await valid(saved,media.get(path)))await cache.put(path,saved).catch(()=>{})
  }
  await caches.delete(name)
 }
 await self.clients.claim()
})()))
const pending=new Map()
async function getAsset(cache,path){
 const local=await cache.match(path).catch(()=>null)
 if(local)return local
 if(!pending.has(path)){
  const request=(async()=>{
   const response=await fetch(path,{cache:'force-cache'})
   if(!await valid(response,media.get(path)))throw Error('Invalid media')
   await cache.put(path,response.clone()).catch(()=>{})
   return response
  })().finally(()=>pending.delete(path))
  pending.set(path,request)
 }
 return (await pending.get(path)).clone()
}
let saving
async function saveMedia(){
 const cache=await caches.open(key)
 let saved=0
 for(const path of media.keys()){
  try{await getAsset(cache,path);if(await cache.match(path))saved++}catch{}
  await broadcast({atlasSaved:saved,atlasTotal:media.size})
 }
 await broadcast({atlasSaved:saved,atlasTotal:media.size,atlasDone:true})
}
self.addEventListener('message',e=>{
 if(e.data==='activate')e.waitUntil(self.skipWaiting())
 if(e.data==='saveMedia'){
  saving??=saveMedia().finally(()=>{saving=null})
  e.waitUntil(saving)
 }
})
async function serveMedia(cache,path,request){
 const r=await getAsset(cache,path)
 const range=request.headers.get('Range')
 if(!range||!path.endsWith('.webm'))return r
 const parts=/^bytes=(\d+)-(\d*)$/.exec(range)
 if(!parts)return r
 const body=await r.arrayBuffer(),n=body.byteLength
 const start=Number(parts[1]),end=parts[2]?Math.min(n-1,Number(parts[2])):n-1
 if(start>end)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+n}})
 return new Response(body.slice(start,end+1),{status:206,headers:{
  'Content-Type':'video/webm','Accept-Ranges':'bytes','Content-Length':String(end-start+1),
  'Content-Range':'bytes '+start+'-'+end+'/'+n
 }})
}
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return
 const path=e.request.url.split(/[?#]/,1)[0]
 const wanted=path===root||path===core?core:assets.includes(path)||media.has(path)?path:null
 if(!wanted)return
 e.respondWith((async()=>{
  let cached,cache
  try{cache=await caches.open(key)}catch{return fetch(e.request)}
  if(media.has(wanted))return serveMedia(cache,wanted,e.request).catch(()=>Response.error())
  try{cached=await cache.match(wanted)}catch{return fetch(e.request)}
  if(e.request.mode==='navigate'){
   try{const r=await fetch(e.request);if(r.ok||!cached)return r}catch{return cached||Response.error()}
  }
  return cached||fetch(e.request)
 })())
})
