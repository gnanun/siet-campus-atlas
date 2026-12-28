export function platform17({api,ctx,options,pages,actions,button:b,show,close,at,$,key,save,guest,toast,enter}){
 const {s,map,state}=api
 const root='https://gnanun.github.io/siet-campus-atlas/'
 const local=/^https?:/.test(location.protocol)&&api.pack
 const base=local?new URL('./',location.href).href:root
 const previous=base+'v16/'
 const recovery=key+'.resume17'
 function get(){try{return JSON.parse(sessionStorage.getItem(recovery))}catch{return null}}
 const forget=()=>{try{sessionStorage.removeItem(recovery)}catch{}}
 s.resume17=()=>{
  if(guest())return
  const r=get()
  if(r&&at(r.dest)&&(r.from==='gps'||at(r.from))&&['walk','chair','bike','cycle','car'].includes(r.mode)&&Date.now()-r.ts<3600000)return r
 }
 s.forget17=forget
 s.remember17=(from,dest,mode)=>{
  if(guest())return
  if(!at(dest?.id)||(from!=='gps'&&!at(from)))return forget()
  try{sessionStorage.setItem(recovery,JSON.stringify({from,dest:dest.id,mode,ts:Date.now()}))}catch{}
 }
 actions.resume17=()=>{
  const r=s.resume17()
  if(!r)return toast('No recent trip in this tab.')
  close();s.reveal()
  if(r.from==='gps'){api.liveRoute(at(r.dest),r.mode);toast('Waiting for a fresh outdoor position')}
  else api.manual(at(r.from),at(r.dest),r.mode)
 }
 actions.forget17=()=>{forget();s.refresh17?.();show('storage17')}
 actions.lite17=()=>{
  const u=new URL(location.href)
  if(s.lite17&&api.pack?.lite){location.href=base;return}
  if(s.lite17)u.searchParams.delete('lite');else u.searchParams.set('lite','1')
  location.href=u.href
 }
 const graphics=()=>navigator.deviceMemory<=4||navigator.hardwareConcurrency<=4||navigator.connection?.saveData
 const adjust=()=>{
  if(options().auto17!==false&&graphics()&&!s.scene16?.quality){
   s.scene16={...s.scene16,quality:.7};api.twin()?.resize()
  }
 }
 adjust()
 const recover=()=>{
  if(!state().view3)return
  try{api.view(false);toast('3D interrupted. Your map is available in 2D.')}catch{}
 }
 addEventListener('unhandledrejection',e=>{if(/WebGL|renderer|shader/i.test(String(e.reason)))recover()})
 // Reopen only the preview. Never restart tracking on behalf of a returning user.
 const r=s.resume17()
 if(r&&performance.getEntriesByType('navigation')[0]?.type==='reload'&&(!location.hash||location.hash==='#campus')&&$('campusHome').hidden){
  const resume=document.createElement('button');resume.id='resume17';resume.dataset.a16='resume17';resume.textContent='Resume · '+api.name(at(r.dest))
  $('otherMenu').prepend(resume)
  if(options().autoResume&&r.from!=='gps')queueMicrotask(actions.resume17)
  else toast('Trip saved · More → Resume')
  resume.onclick=()=>resume.remove()
 }
 pages.storage17=['Offline & recovery',c=>{
  const o=options()
  c.innerHTML='<div class="grid16"><section><h3>Offline editions</h3><p>Download a self-contained copy. Each includes the route network. The smallest edition keeps the dashboard photo.</p>'+
  [['lite','2D essentials'],['gallery','2D with photos'],['model','2D + 3D without gallery'],['','Full V17']].map(([id,title])=>'<a class="link16" download href="'+base+'SIET-V17'+(id?'-'+id:'')+'.html">'+title+' ↓</a>').join('')+
  '<h3>Storage on this device</h3><p id="bytes17" role="status">Checking cached files…</p><button id="remove17">Remove map cache</button>'+b('health','Check system')+'</section><section><h3>Startup & performance</h3>'+b('lite17',s.lite17?'Open full edition':'Use 2D only')+
  '<label><input type="checkbox" id="auto17" '+(o.auto17===false?'':'checked')+'> Adjust graphics for device capacity</label><label><input type="checkbox" id="autoResume17" '+(o.autoResume?'checked':'')+'> Reopen named previews after refresh</label><p>Trips expire after one hour in this tab. GPS and dropped pins are never stored here.</p>'+
  (s.resume17()?b('resume17','Resume trip')+b('forget17','Forget trip'):'')+'<h3>Earlier release</h3><a class="link16" href="'+previous+'">Open V16 ↗</a><a class="link16" href="'+root+'v16/">Hosted V16 ↗</a><p>Opens the original V16 application. Return to V17 with Back. Keep a backup of floor drafts before editing in an older version.</p></section></div>'
  $('auto17').onchange=e=>{o.auto17=e.target.checked;save();if(o.auto17)adjust();else{s.scene16=o.scene||{};api.twin()?.resize()}}
  $('autoResume17').onchange=e=>{o.autoResume=e.target.checked;save()}
  async function storage(remove){
   const output=c.querySelector('#bytes17')
   try{
    if(location.protocol==='file:'||!window.caches)throw Error()
    const prefix='siet-pages:'+new URL('./',location.href).href+':'
    const keys=(await caches.keys()).filter(k=>api.pack?k.startsWith(prefix):k==='atlas-17.0')
    let count=0,total=0
    for(const k of keys){
     if(remove){await caches.delete(k);continue}
     const cache=await caches.open(k)
     for(const request of await cache.keys()){
      const response=await cache.match(request)
      if(response){total+=(await response.blob()).size;count++}
     }
    }
    if(remove){
     const registration=await navigator.serviceWorker?.getRegistration()
     if(registration?.scope===new URL('./',location.href).href)await registration.unregister()
    }
    output.textContent=remove?'Offline cache removed. Reload online to reinstall.':count+' cached files · '+(total/1048576).toFixed(2)+' MB'
   }catch{output.textContent='Use your browser to manage local files.';c.querySelector('#remove17').disabled=true}
  }
  $('remove17').onclick=()=>{if(confirm('Remove this edition’s offline cache? You will need internet to reinstall.'))storage(true)}
  storage(false)
 }]
 const keys={'1':'find','2':'journeys17','3':'signals17','4':'scene17','5':'floors17','6':'storage17','0':'studio17'}
 pages.keys17=['Keyboard controls',c=>{
  c.innerHTML='<p>Press Alt + a number to open a workspace. Use Tab and Shift + Tab to move, Enter to select and Escape to close.</p>'+Object.entries(keys).map(([n,id])=>b(id,n+' · '+(pages[id]?.[0]||'Floor workshop'))).join('')+'<p>Focus a drawing canvas. Arrow keys move the crosshair, Shift makes fine adjustments and Enter selects the point. Use + / − on the map to zoom. F6 jumps between the map and route controls.</p>'
 }]
 document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey)return
  if(e.altKey&&keys[e.key]&&!document.querySelector('dialog[open]:not(#atlas16)')){
   e.preventDefault();e.stopImmediatePropagation()
   if(keys[e.key]==='floors17')actions.floors17();else show(keys[e.key])
   return
  }
  if(e.target.matches?.('input,textarea,select,[contenteditable]'))return
  if(e.key==='F6'&&$('campusHome').hidden&&!document.querySelector('dialog[open]')){
   e.preventDefault();(e.target.closest('#routeBar')?$(state().view3?'world':'plan'):$('from')).focus();return
  }
  if(!(e.target instanceof HTMLCanvasElement))return
  if(['+','=','-'].includes(e.key)&&['plan','world'].includes(e.target.id)){e.preventDefault();map.zoom(e.key==='-'?.8:1.25);return}
  if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter'].includes(e.key)||e.target.id==='world')return
  e.preventDefault();e.stopImmediatePropagation()
  const canvas=e.target,r=canvas.getBoundingClientRect(),step=e.shiftKey?1:10
  const x=Math.max(2,Math.min(r.width-2,+(canvas.dataset.x17||r.width/2)+(e.key==='ArrowLeft'?-step:e.key==='ArrowRight'?step:0)))
  const y=Math.max(2,Math.min(r.height-2,+(canvas.dataset.y17||r.height/2)+(e.key==='ArrowUp'?-step:e.key==='ArrowDown'?step:0)))
  canvas.dataset.x17=x;canvas.dataset.y17=y
  canvas.style.setProperty('--x17',x+'px');canvas.style.setProperty('--y17',y+'px')
  const cross=$('cross17')||document.createElement('span')
  cross.id='cross17';cross.textContent='⊕';cross.setAttribute('aria-hidden','true')
  ;(canvas.closest('dialog')||document.body).append(cross)
  cross.style.left=r.left+x+'px';cross.style.top=r.top+y+'px'
  canvas.onblur=()=>cross.remove()
  if(e.key==='Enter'){
   if(canvas.id==='drag16'){canvas.key17?.(x,y);return}
   const init={clientX:r.left+x,clientY:r.top+y,bubbles:true,pointerId:1,pointerType:'keyboard'}
   for(const type of ['pointerdown','pointerup','click'])canvas.dispatchEvent(new PointerEvent(type,init))
  }
 },true)
 const ready=node=>{
  if(node.nodeType!==1)return
  for(const c of [node,...node.querySelectorAll('canvas')])if(c.matches('canvas:is(#plan,#world,#paths17,#model16,#mapPreview17,#floorMap,#drag16,#clip17)')){
   c.tabIndex=0;if(!c.hasAttribute('aria-label'))c.setAttribute('aria-label','Interactive map · arrow keys and Enter')
  }
 }
 ready(document.body)
 new MutationObserver(events=>{for(const event of events)for(const node of event.addedNodes)ready(node)}).observe(document.body,{childList:true,subtree:true})
}
