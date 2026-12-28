export function installAtlas(pack,s,t){
 if(!pack||pack.edition||location.port==="8765"||!['https:','http:'].includes(location.protocol)||!isSecureContext)return
 const manifest=document.createElement('link')
 manifest.rel='manifest';manifest.href='./app.webmanifest';document.head.append(manifest)
 let prompt,worker
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();prompt=e})
 s.install=async()=>{
  if(!prompt)return
  await prompt.prompt()
  const action=(await prompt.userChoice).outcome;prompt=null
  return action==='accepted'?'Installation requested':'Installation cancelled'
 }
 if(!navigator.serviceWorker)return
 // A prior build installed a separate worker under a numbered subdirectory.
 // Only retire matching campus workers after the current site has been opened.
 const root=new URL('./',location.href).href
 navigator.serviceWorker.getRegistrations?.().then(async registrations=>{
  for(const old of registrations){
   if(!old.scope.startsWith(root)||!/^v[0-9]+\/$/.test(old.scope.slice(root.length)))continue
   if(old.active?.scriptURL!==old.scope+'offline.js')continue
   if(await old.unregister()&&'caches' in window){
    for(const key of await caches.keys())if(key.startsWith('siet-pages:'+old.scope+':'))await caches.delete(key)
   }
  }
 }).catch(()=>{})
 const rev=document.getElementById('revision')
 const ready=()=>{
  if(!worker.waiting||!navigator.serviceWorker.controller)return
  s.offlineStatus='Update ready'
  rev.hidden=false;rev.textContent='Update ready · reload'
  rev.onclick=()=>{
   if(!confirm(t('Reload and end the current trip?')))return
   navigator.serviceWorker.addEventListener('controllerchange',()=>location.reload(),{once:true})
   worker.waiting?.postMessage('activate')
  }
 }
 navigator.serviceWorker.register('./offline.js',{scope:'./',updateViaCache:'none'}).then(r=>{
  worker=r
  const watch=()=>r.installing?.addEventListener('statechange',ready)
  r.addEventListener('updatefound',watch);watch();ready()
  navigator.serviceWorker.ready.then(()=>{
   if(!r.waiting)s.offlineStatus=pack.scene?'2D ready offline':'Ready offline'
   if(!pack.scene)return
   s.saveMedia=()=>{if(r.active&&!r.waiting)navigator.serviceWorker.controller?.postMessage('saveMedia')}
   // Leave the first visit free for routing. Offer immediate caching on demand.
   setTimeout(()=>{
    const connection=navigator.connection
    if(!document.hidden&&navigator.onLine&&!s.lite17&&!connection?.saveData&&!/2g/.test(connection?.effectiveType||''))s.saveMedia()
   },45000)
  })
  s.checkUpdate=async()=>{await r.update();ready()}
  const refresh=()=>{if(!document.hidden&&navigator.onLine)r.update().catch(()=>{})}
  document.addEventListener('visibilitychange',refresh);setInterval(refresh,600000)
 }).catch(()=>{s.offlineStatus='Offline cache unavailable'})
}
