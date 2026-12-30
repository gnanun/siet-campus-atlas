import {launch17} from './workspace17.mjs'
import {discover} from '../../frontend/dashboard/discover.mjs'
import {tripDesk} from '../navigation/desk.mjs'
import {positionDesk} from '../navigation/position.mjs'
import {sceneDesk} from '../maps/3d/controls.mjs'
import {search} from '../navigation/route.mjs'

export function atlas16(ctx){
 const {api,save,user,open,at,links}=ctx
 const {s,places,name,esc,map,state}=api
 const $=id=>document.getElementById(id),dlg=$('atlas16')
 const pref=()=>user().atlas16??={}
 const pages={},actions={}
 let teardown=()=>{},timer
 const button=(id,text,style='')=>'<button type="button" data-a16="'+esc(id)+'" class="'+style+'">'+esc(text)+'</button>'
 const toast=text=>{const t=$('toast16');t.textContent=text;t.hidden=false;clearTimeout(timer);timer=setTimeout(()=>t.hidden=true,3800)}
 s.modelNote=toast
 const dispose=()=>{teardown();teardown=()=>{}}
 const close=()=>{dispose();dlg.close()}
 dlg.addEventListener('close',()=>{if(!dlg.open)dispose()})
 const tools=id=>{close();s.reveal();open(id)}
 const show=(id,arg)=>{
  dispose()
  const item=pages[id]
  if(!item)return
  if(api.pack?.scene&&['cinema','scene17'].includes(id)){
   s.reveal()
   api.loadScene(true)
  }
  dlg.dataset.panel=id
  dlg.innerHTML='<div class="cap16">'+(id!=='desk'&&!document.body.classList.contains('atHome')?button('desk','‹','back16'):'')+'<h2 id="atlasTitle">'+esc(item[0])+'</h2>'+button('close','×','close16')+'</div><div id="view16"></div>'
  if(!dlg.open)dlg.showModal()
  const cleanup=item[1]($('view16'),arg)
  if(typeof cleanup==='function')teardown=cleanup
  dlg.scrollTop=0
 }
 const run=key=>{
  const [k,arg]=key.split(':')
  if(pages[k])return show(k,arg)
  if(actions[k])return actions[k](arg)
 }
 const error=e=>{console.warn(e);toast('Unable to complete this action. Try again or switch to 2D.')}
 document.addEventListener('click',e=>{
  const btn=e.target.closest('[data-a16]')
  if(btn)try{Promise.resolve(run(btn.dataset.a16)).catch(error)}catch(err){error(err)}
 })
 const base={...ctx,$,pref,pages,actions,show,close,tools,button,toast,run,dlg}
 actions.close=close
 actions.tool=k=>{if(k==='home'||Object.hasOwn(links,k))tools(k)}
 actions.go=id=>{const p=at(id);if(p){close();s.reveal();api.choose(p)}}
 pages.desk=['Campus workspace',c=>{
  c.innerHTML='<div class="tiles16">'+button('studio17','Map tools')+['find','route','range','gps','cinema','view','health','saved'].map((k,i)=>button(k,['Find a place or tool','Route studio','Walking range','GPS assistant','3D showcase','Display & access','System health','Route collections'][i])).join('')+button('tool:floors','Floor studio')+button('tool:home','All tools')+'</div>'
 }]
 function apply(){
  const p=pref(),b=document.body
  for(const k of ['left','senior','dual','navOff'])b.classList.toggle(k+'16',!!p[k])
  s.dual16=!!p.dual
  s.colors16=p.palette||'standard'
  b.dataset.palette16=s.colors16
  b.style.setProperty('--size16',(p.buttons||44)+'px')
  b.style.setProperty('--cue16',(p.cues||16)+'px')
  s.speed16=p.speed||1;s.lock16=!!p.lock
  map.draw()
 }
 pages.view=['Display & access',c=>{
  const p=pref()
  c.innerHTML='<div class="grid16">'+ctx.sel('colors16',[['standard','Original'],['blue','Blue / orange'],['purple','Violet / yellow'],['mono','Black / white']],p.palette||'standard','Route colours')+
  [['buttons','Map button size',40,58,44],['cues','Direction text',14,26,16]].map(([key,label,min,max,value])=>'<label>'+label+' <output>'+(p[key]||value)+' px</output><input type="range" data-range="'+key+'" min="'+min+'" max="'+max+'" value="'+(p[key]||value)+'"></label>').join('')+
  [['senior','Simple controls & large print'],['left','Left-handed controls'],['dual','English + ಕನ್ನಡ labels'],['navOff','Hide phone tab bar'],['lock','Keep map facing north']].map(([key,label])=>'<label><input data-switch="'+key+'" type="checkbox" '+(p[key]?'checked':'')+'> '+label+'</label>').join('')+'</div>'+button('close','Done','solid16')
  c.oninput=e=>{
   const el=e.target
   if(el.dataset.range){p[el.dataset.range]=+el.value;el.previousElementSibling.value=el.value+' px'}
   if(el.dataset.switch)p[el.dataset.switch]=el.checked
   if(el.id==='colors16')p.palette=el.value
   apply();save()
   if(p.lock)map.rotate(null)
   if(el.dataset.switch==='dual')api.language(api.languageCode())
  }
 }]
 pages.health=['System health',c=>{
  const started=performance.now()
  let frames=0,id
  c.innerHTML='<div id="metrics16"></div><progress id="cache16" max="100" value="0"></progress><p id="cacheText16" role="status"></p>'+button('checkCache','Check offline files')+(api.pack?.scene?button('cacheMedia','Save 3D and photos offline')+'<p role="status" id="mediaStatus"></p>':'')+button('safe','Use 2D')+button('tool:test13','Run diagnostics')
  const update=()=>{
   const t=(performance.now()-started)/1000
   c.querySelector('#metrics16').innerHTML='<div class="metrics16">'+[['Renderer',state().view3?'WebGL':'Canvas'],['Frame rate',Math.round(frames/Math.max(t,.1))+' fps'],['Connection',navigator.onLine?'Online':'Offline'],['Page load',Math.round(performance.getEntriesByType('navigation')[0]?.duration||0)+' ms'],['Destinations',places.length],['GPS',state().watch!=null?'Active':'Off']].map(([l,v])=>'<div>'+l+'<b>'+v+'</b></div>').join('')+'</div>'
  }
  const loop=()=>{frames++;id=requestAnimationFrame(loop)}
  loop();update();const handle=setInterval(update,1000)
  actions.checkCache()
  return ()=>{cancelAnimationFrame(id);clearInterval(handle)}
 }]
 function cacheState(n,message){
  s.cache16=[n,message]
  if($('cache16')){$('cache16').value=n;$('cacheText16').textContent=message}
 }
 actions.safe=()=>{close();s.reveal();api.view(false);toast('Using the 2D map')}
 actions.cacheMedia=()=>{
  if(!s.saveMedia||!navigator.serviceWorker?.controller){$('mediaStatus').textContent='Wait for the map cache to finish, then retry.';return}
  $('mediaStatus').textContent='Saving media…'
  s.saveMedia()
 }
 navigator.serviceWorker?.addEventListener('message',e=>{
  if(!e.data?.atlasTotal)return
  const {atlasSaved:n,atlasTotal:total,atlasDone:done}=e.data
  const msg=n===total?'3D and photos ready offline':n+' of '+total+' media files saved'+(done?' · reconnect and retry':'')
  if($('mediaStatus'))$('mediaStatus').textContent=msg
  if(n===total)s.offlineStatus='Ready offline'
 })
 actions.checkCache=async()=>{
  if(location.protocol==='file:')return cacheState(100,api.pack?.edition?'Portable edition · '+api.pack.edition:'Portable copy · all 23 campus photos and maps are embedded.')
  if(!('caches' in window))return cacheState(0,'Offline storage unavailable.')
  try{
   if(s.cache16?.[0]>0&&s.cache16[0]<100&&performance.now()-(s.cacheAt16||0)<20000)return cacheState(...s.cache16)
   const urls=api.pack?['index.html','app.webmanifest','192.png','512.png']:['./','api/data','scene.js','app.mjs','style.css']
   let n=0
   for(const url of urls)if(await caches.match(new URL(url,location.href)))n++
   cacheState(n*100/urls.length,n+' of '+urls.length+' core files cached'+(n===urls.length?' · available offline':' · keep the page open'))
   if(api.pack?.scene&&$('mediaStatus')){
    const media=[api.pack.scene,api.pack.video,...Object.values(api.pack.photos)]
    const files=await Promise.all(media.map(path=>caches.match(new URL(path,location.href))))
    if($('mediaStatus'))$('mediaStatus').textContent=files.filter(Boolean).length+' of '+media.length+' media files saved'
   }
   if(!n)s.checkUpdate?.().catch(()=>{})
  }catch{cacheState(0,'Storage unavailable in this browser.')}
 }
 navigator.serviceWorker?.addEventListener('message',e=>{if(e.data?.atlasProgress){s.cacheAt16=performance.now();cacheState(e.data.atlasProgress,e.data.atlasProgress===100?'100% · Core map saved':e.data.atlasProgress+'% · Saving campus files')}})
 function extras(){
  const nav=document.createElement('div');nav.id='map16';nav.role='navigation';nav.setAttribute('aria-label','Campus shortcuts')
  nav.innerHTML=[['find','Search'],['route','Trip'],['gps','GPS'],['desk','Tools']].map(([k,v])=>button(k,v)).join('')
  document.body.append(nav)
  $('otherMenu').insertAdjacentHTML('afterbegin',button('desk','Campus workspace')+button('route','Route studio')+button('cinema','3D showcase')+button('gps','GPS assistant')+button('view','Display & access'))
  const turn=$('turn')
  new MutationObserver(()=>{
   if(turn.textContent!==s.cue16){delete turn.dataset.cue16;delete turn.dataset.remaining}
  }).observe(turn,{childList:true})
  $('tripHead').insertAdjacentHTML('beforeend','<button id="routeDesk" data-a16="route">Trip ↗</button>')
  $('gps').insertAdjacentHTML('afterend','<button id="signal16" hidden data-a16="gps" aria-label="GPS accuracy"></button>')
 }
 extras()
 // Fit the visible controls to the space left by the route sheet and phone tabs.
 const rail=$('mapButtons')
 let pending
 function fitButtons(){
  cancelAnimationFrame(pending)
  pending=requestAnimationFrame(()=>{
   if(document.body.matches('.atHome,.focusNav,.thumb,.split13,.photo13'))return
   // The trip panel can be shorter than the maximum reserved by its tabs.
   const panel=$('campusPanel').getBoundingClientRect()
   const available=innerHeight-panel.top+5
   if(panel.height)
    document.body.style.setProperty('--panelSpace',Math.ceil(available)+'px')
   const buttons=[...rail.children].filter(el=>el.offsetHeight)
   if(!buttons.length)return
   const h=parseFloat(getComputedStyle(rail).maxHeight)
   const step=Math.max(...buttons.map(el=>el.offsetHeight))+3
   const rows=Math.max(1,Math.floor((h-7)/step))
   const cols=Math.ceil(buttons.length/rows)
   rail.style.setProperty('--mapCols',String(Math.max(1,Math.min(cols,Math.floor(innerWidth/step)))))
  })
 }
 const layout=new ResizeObserver(fitButtons)
 for(const element of [rail,$('plan'),$('viewport'),$('campusPanel'),...rail.children])layout.observe(element)
 new MutationObserver(fitButtons).observe(document.body,{attributes:true,attributeFilter:['class']})
 addEventListener('resize',fitButtons)
 discover({...base,search});tripDesk(base);positionDesk(base);sceneDesk(base);launch17(base)
 s.refresh16=()=>{s.scene16=pref().scene||{};apply()}
 apply()
 // Bind once so redrawing the map and changing languages do not add listeners.
 const nav=$('campusPanel')
 let start
 nav.addEventListener('touchstart',e=>{start=e.touches.length===1&&!e.target.closest('select,input,textarea,button,details')?e.touches[0]:null},{passive:true})
 nav.addEventListener('touchend',e=>{
  const end=e.changedTouches[0]
  if(!start||!end)return
  const dx=end.clientX-start.clientX,dy=end.clientY-start.clientY;start=null
  if(Math.abs(dx)<60||Math.abs(dx)<2*Math.abs(dy))return
  const q=state()
  if(q.active)return
  if(q.route?.paths.length>1&&e.target.closest('.choiceCard,.turnCard,#steps'))api.pickPath((q.index+(dx<0?1:-1)+q.route.paths.length)%q.route.paths.length)
  else if(s.dest){const i=places.indexOf(s.dest);api.choose(places[(i+(dx<0?1:-1)+places.length)%places.length])}
 },{passive:true})
 let lastTap
 for(const el of [$('world'),$('plan')]){
  el.addEventListener('pointerup',e=>{
   if(e.pointerType!=='touch'||s.guiding)return
   if(lastTap&&e.timeStamp-lastTap.t<340&&Math.hypot(e.clientX-lastTap.x,e.clientY-lastTap.y)<28){
    if(s.dest)map.fit(s.dest.pts);else map.zoom(1.6)
    lastTap=null
   }else lastTap={t:e.timeStamp,x:e.clientX,y:e.clientY}
  })
 }
 const head=$('tripHead')
 head.onpointerdown=e=>{
  if(e.target.closest('button')||!s.dest||matchMedia('(orientation:landscape) and (min-width:660px) and (max-height:480px)').matches)return
  const y=e.clientY,old=nav.getBoundingClientRect().height
  head.setPointerCapture(e.pointerId)
  head.onpointermove=move=>{
   const h=Math.max(90,Math.min(innerHeight*.72,old+y-move.clientY))
   if(Math.abs(move.clientY-y)<5)return
   if($('tripContent').hidden)api.expandTrip(true)
   document.body.style.setProperty('--dock',h+18+'px')
   nav.style.height=h+'px'
   map.draw()
  }
  head.onpointerup=head.onpointercancel=()=>{head.onpointermove=null}
 }
 const reset=()=>{document.body.style.removeProperty('--dock');nav.style.height=''}
 for(const id of ['sheetToggle','endRoute','to','from'])$(id).addEventListener(id==='from'||id==='to'?'change':'click',reset)
 addEventListener('resize',reset)
 head.ondblclick=reset
 s.arrived16=p=>{toast('✓ Arrived · '+name(p));$('toast16').classList.add('celebrate');setTimeout(()=>$('toast16').classList.remove('celebrate'),3600)}
 window.addEventListener('error',e=>{
  if(e.target instanceof HTMLImageElement){e.target.hidden=true;return}
  if(e.error&&state().view3){try{api.view(false);toast('Rendering interrupted. Recovered in 2D.')}catch{}}
 },true)
}
