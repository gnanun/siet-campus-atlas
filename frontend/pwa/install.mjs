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
  navigator.serviceWorker.ready.then(()=>{if(!r.waiting)s.offlineStatus='Ready offline'})
  s.checkUpdate=async()=>{await r.update();ready()}
  const refresh=()=>{if(!document.hidden&&navigator.onLine)r.update().catch(()=>{})}
  document.addEventListener('visibilitychange',refresh);setInterval(refresh,600000)
 }).catch(()=>{s.offlineStatus='Offline cache unavailable'})
}
