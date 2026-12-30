import {manualDeck,turnPages} from './components/preview.mjs'
import {vaultPrefix,fieldGuide} from './navigation/field.mjs'
import {tripMonitor} from './navigation/trip.mjs'
import {closeNames} from './tools/planner.mjs'
import {translateInterface,extendLanguage} from '../frontend/i18n/translate.mjs'
import {installAtlas} from '../frontend/pwa/install.mjs'
import {hindi,hindiPlaces} from '../frontend/i18n/locale.mjs'
import {campusTools} from './tools/tools.mjs'
import {dict} from '../frontend/i18n/strings.mjs'
import {parkingTracker,canStartHere} from './navigation/guidance.mjs'
import {openWalk,along} from './maps/outdoor/walk.mjs'
import {createMap} from './maps/outdoor/map.mjs'
import {validSurvey,accessNetwork,canWalk,journey,available,clearLine,gps,local,dist,edges,length,approach,snap,turns,search,center,inside} from './navigation/route.mjs'
import QR from '../frontend/components/QRCode/index.js'
window.AtlasQR=QR
const pack=window.ATLAS
async function start(){
extendLanguage()
const $=x=>document.querySelector(x),main=$('main'),q=$('#query'),data=pack?.data||await (await fetch('/api/data')).json()
if(pack?.edition&&!Object.keys(pack.photos).length)for(const p of data.places)p.photos=[]
const places=data.places.filter(p=>!p.restricted&&!['boundary','road'].includes(p.kind)),net=edges(data.lines)
const post=(kind,body,base='')=>fetch(base+'/api/'+kind,{method:'POST',redirect:'error',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
let parked=false,leg=null,kn=false,from='gps',mode='walk',strict=false,voice=false,heading=false,active=false,route,index=0,watch,progress=0,bad=0,last='',status='Select a destination',category='',statusReached=false,requested=false,tourFrame=0
let hi=false,tools,priorFix,hapticKey=''
places.forEach(p=>Object.defineProperty(p,'hindi',{value:hindiPlaces[p.id]||p.name}))
const t=x=>hi?(Object.hasOwn(hindi,x)?hindi[x]:x):kn?(Object.hasOwn(dict,x)?dict[x]:null)||String(x).replace(/^GPS ±(\d+) m$/,'ಜಿಪಿಎಸ್ ±$1 ಮೀ'):x,name=p=>s.dual16&&p.kn?p.name+' · '+p.kn:hi?p.hindi||p.name:kn?p.kn:p.name
const s={kn,hidden:new Set(),matches:new Set(),reduced:matchMedia('(prefers-reduced-motion:reduce)').matches,name}
for(let b of document.querySelectorAll('[data-move]'))b.setAttribute('aria-label',({w:'Forward',s:'Back',a:'Left',d:'Right'})[b.dataset.move])

const monitor=tripMonitor(s,data),field=fieldGuide(s,data);s.field=field
let returnPoint=null,custom=null,zoomTurn='',recover=false
const handoff=parkingTracker()
let pendingWalk=false
const strictReady=places.filter(p=>p.gates?.some(g=>!g.closed&&g.status==='surveyed'&&validSurvey(g))).length>=2

const layers=['building','sports','parking','park','road','labels','paths','entrances','wall','green','fountain']
const prefsKey=vaultPrefix()+'siet.v9.preferences'
function remember(){
 try{
  localStorage.setItem(prefsKey,JSON.stringify({hi,kn,large:!!s.large,contrast:document.body.classList.contains('contrast'),reduced:s.reduced,heading,voice,hidden:[...s.hidden]}))
 }catch{} // Storage can be disabled, especially for local files.
}
let saved={}
try{saved=JSON.parse(localStorage.getItem(prefsKey))||{}}catch{}
s.large=saved.large===true
document.body.classList.toggle('large',s.large)
document.body.classList.toggle('contrast',saved.contrast===true)
if(typeof saved.reduced==='boolean')s.reduced=saved.reduced
if(Array.isArray(saved.hidden))s.hidden=new Set(saved.hidden.filter(k=>layers.includes(k)))
heading=saved.heading===true;voice=saved.voice===true
const overview=createMap($('#plan'),data,s,choose)
let twin,view3=false
const photoURL=n=>{
 n=({11:6,24:18})[n]||n
 let file='-'+String(n).padStart(2,'0')+'.jpg'
 const src=pack?.photos[file]
 return pack?.scene&&src?new URL(src,location.href).href:src||'/photos/'+file
}
function switchWorld(on){
 s.reveal?.()
 if(unavailable){relief(!!on);return}
 if(scenePending&&!twin)sceneWanted=!!on
 if(on&&pack?.scene&&!twin&&!scenePending){loadScene(true);return}
 let pose=view3?twin.pose():overview.pose()
 closeTour()
 view3=!!on&&!!twin
 $('#viewport').hidden=!view3;$('#plan').hidden=view3
 document.body.classList.toggle('virtual',view3)
 $('#view').textContent=view3?'3D':'2D'
 const switchLabel='Switch to '+(view3?'2D':'3D')
 $('#view').title=$('#view').dataset.label=switchLabel
 $('#view').setAttribute('aria-label',switchLabel)
 if(view3){twin.resize();twin.restore(pose);twin.sync()}else overview.restore(pose)
}
let scenePending=false,sceneWanted=true,unavailable=false,basic=false,suspended
const viewButton=$('#view'),basicButton=$('#basicView')
function relief(on){
 basic=on
 overview.relief(on)
 basicButton.textContent=on?'3D':'2D'
 basicButton.title=basicButton.dataset.label=on?'Switch to 2D':'Switch to simplified 3D'
 basicButton.setAttribute('aria-label',t(basicButton.title))
}
basicButton.onclick=()=>relief(!basic)
function fallback(error,lost=false){
 const showModel=lost?false:sceneWanted
 scenePending=false
 unavailable=true
 console.warn('Detailed 3D unavailable',error)
 viewButton.removeAttribute('aria-busy')
 viewButton.hidden=true
 basicButton.hidden=false
 // Never query a failed renderer for its pose. Preserve the active trip and
 // rebuild the frame from the same route and live position in the plan.
 if(view3)closeTour()
 view3=false
 twin=null
 document.body.classList.remove('virtual')
 $('#viewport').hidden=true;$('#plan').hidden=false
 relief(showModel)
 if(s.path)fitRoute()
 else if(s.dest)overview.fit(s.dest.pts)
 const message=lost?
  ['3D paused. Showing the map in 2D.','3D ನಿಂತಿದೆ. 2D ನಕ್ಷೆ ತೋರಿಸಲಾಗುತ್ತಿದೆ.','3D रुका है। 2D नक्शा दिख रहा है।']:
  ['Showing simplified 3D. Directions are still available.','ಸರಳ 3D ನಕ್ಷೆ. ಮಾರ್ಗದರ್ಶನ ಲಭ್ಯವಿದೆ.','सरल 3D नक्शा। दिशा निर्देश उपलब्ध हैं।']
 if(!document.body.classList.contains('atHome'))queueMicrotask(()=>s.modelNote?.(message[hi?2:kn?1:0]))
}
const world=$('#world')
world.addEventListener('webglcontextlost',e=>{
 e.preventDefault()
 if(!twin)return
 suspended=twin
 fallback('Graphics context lost',true)
})
world.addEventListener('webglcontextrestored',()=>{
 if(!suspended)return
 // Three restores its resources during this event. Keep navigation in
 // the foreground until the visitor explicitly requests the model again.
 twin=suspended;suspended=null;unavailable=false
 if(basic)relief(false)
 basicButton.hidden=true
 viewButton.hidden=false
 viewButton.textContent='2D'
 viewButton.title=viewButton.dataset.label='Switch to 3D'
 viewButton.setAttribute('aria-label',t(viewButton.title))
})
new ResizeObserver(()=>{if(view3)twin?.resize()}).observe($('#viewport'))
function loadScene(explicit=false){
 if(twin||unavailable)return
 if(scenePending){if(explicit)sceneWanted=true;return}
 if(s.lite17){$('#flatOnly').hidden=false;viewButton.hidden=true;viewButton.textContent='2D';return}
 viewButton.textContent='2D'
 viewButton.setAttribute('aria-label',viewButton.title=viewButton.dataset.label='Switch to 3D')
 if(pack?.scene&&!explicit&&(matchMedia('(max-width: 760px)').matches||navigator.connection?.saveData))return
 viewButton.setAttribute('aria-busy','true')
 viewButton.textContent='…'
 scenePending=true;sceneWanted=true
 function mount(){
  scenePending=false
  viewButton.removeAttribute('aria-busy')
  viewButton.textContent='2D'
  if(!sceneWanted||document.body.classList.contains('atHome'))return
  try{
   if(!window.startCampus)window.loadAtlasScene?.()
   $('#viewport').hidden=false
   twin=window.startCampus(data,s,choose,photoURL,{center,edges,inside,dist,accessNetwork,snap,clearLine,canWalk},fallback)
   view3=true;$('#plan').hidden=true;document.body.classList.add('virtual')
   viewButton.textContent='3D'
   viewButton.setAttribute('aria-label',viewButton.title=viewButton.dataset.label='Switch to 2D')
   if(s.path)fitRoute();else if(s.dest)twin.fit(s.dest.pts)
  }catch(e){fallback(e)}
 }
 if((pack&&!pack.scene)||window.startCampus){mount();return}
 const tag=document.createElement('script')
 tag.src=pack?.scene||'/scene.js'
 function finish(){
  clearTimeout(timer)
  tag.onload=tag.onerror=null
  tag.remove()
 }
 function retry(){
  finish()
  scenePending=false
  viewButton.removeAttribute('aria-busy')
  viewButton.title=viewButton.dataset.label='3D unavailable · tap to retry'
  viewButton.setAttribute('aria-label',t(viewButton.title))
  viewButton.textContent='2D'
  if(sceneWanted)s.modelNote?.(hi?'3D लोड नहीं हुआ। फिर से प्रयास करने के लिए दृश्य दबाएँ।':kn?'3D ಲೋಡ್ ಆಗಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಲು ವೀಕ್ಷಣೆ ಒತ್ತಿ.':'3D didn’t load. Tap View to retry.')
  overview.draw()
 }
 const timer=setTimeout(retry,30000)
 tag.onload=()=>{finish();mount()}
 tag.onerror=retry
 document.head.append(tag)
}
const current=()=>view3?twin:overview
const map={
 draw(){if(view3)twin.sync();else overview.draw()},
 fit(pts){current().fit(pts)},
 home(){closeTour();current().home()},
 rotate(n){current().rotate(n)},zoom(n){current().zoom(n)},heading(n){current().heading(n)}
}
function options(pairs,value){return pairs.map(([k,l])=>'<option value="'+esc(k)+'" '+(value==k?'selected':'')+'>'+esc(l)+'</option>').join('')}
function closeTour(){clearTimeout(tourFrame)
 if($('#walk')?.open)$('#walk').close()
 if(!$('#tour'))return
 $('#tour').remove();$('#turn').hidden=true
 if(s.path&&$('#steps'))steps(progress,false,true)}
function tour(){
 if(!twin)return openWalk(data,s.path,kn,(done)=>steps(done,true),()=>{if(s.path&&$('#steps')){ $('#turn').hidden=true;steps(progress,false,true)}})
 if(!view3)switchWorld(true)
 closeTour()
 let el=document.createElement('div');el.id='tour'
 el.innerHTML='<button>'+t('Play')+'</button><input type="range" min="0" step=".1" value="0" aria-label="'+t('Distance along route')+'"><output></output><button aria-label="'+t('Close')+'">×</button>'
 $('#viewport').append(el)
 let slider=el.querySelector('input'),play=el.querySelector('button'),n=length(s.path),before,playing=false
 slider.max=Math.ceil(n*10)/10;let lastMeter=-1
 function update(){
  let m=Math.min(n,+slider.value),u=Math.min(m,Math.max(0,n-1.8))
  if(lastMeter!==Math.floor(m*2)||m===n||!playing){
   steps(m,true);lastMeter=Math.floor(m*2)
  }
  twin.follow(along(s.path,u),along(s.path,Math.min(n,u+3)))
  el.querySelector('output').textContent=Math.round(m)+' / '+Math.round(n)+' m'
 }
 // Keep the timeline independent of slow WebGL frame delivery.
 function frame(){
  if(!playing||!el.isConnected)return
  if(document.hidden)return pause()
  const now=performance.now()
  const next=+slider.value+Math.min(250,now-before)*.009*(s.speed16||1)
  slider.value=next>=n-.1?slider.max:next;before=now;update()
  if(+slider.value>=n)pause();else tourFrame=setTimeout(frame,s.eco?95:33)
 }
 function pause(){clearTimeout(tourFrame);playing=false;play.textContent=t('Play')}
 play.onclick=()=>{if(playing)return pause();if(+slider.value>=n-.1)slider.value=0;playing=true;play.textContent=t('Pause');before=performance.now();tourFrame=setTimeout(frame,s.eco?95:33)}
 slider.oninput=()=>{pause();update()};el.lastChild.onclick=()=>{closeTour();fitRoute()}
 update()
}
$('#foot').addEventListener('click',closeTour)
function btn(id,fn){$('#'+id).onclick=fn}
function setStatus(x){
 status=x
 const preview=exitStart&&s.dest&&from==='gps'&&!s.loc&&problem!=='last'
 if(preview){
 const info=s.position?(kn?'ಜಿಪಿಎಸ್':'GPS')+' ±'+measure(Math.ceil(s.accuracy)):(kn?'ಜಿಪಿಎಸ್ ನಿರೀಕ್ಷೆ':'Waiting for GPS')
 const caption=exitStart.id===s.dest.id?(kn?'ಅದೇ ಕಟ್ಟಡ':hi?'यही भवन':'Same building'):(kn?'ಹೊರಗಿನ ಮಾರ್ಗ ನೋಟ':hi?'बाहरी मार्ग':'Outdoor preview')
 $('#status').textContent=info+' · '+caption
 return
 }
 $('#status').textContent=t(x)
}
function stop(){if(active)tools?.next.finish();monitor.reset();s.paused=false;recover=false;zoomTurn='';s.guiding=false;handoff.reset();pendingWalk=false;closeTour();s.completed=null;active=false;progress=bad=0;last='';$('#turn').hidden=true;hapticKey='';window.speechSynthesis?.cancel()}
function expandTrip(expanded){
 $('#tripContent').hidden=!expanded
 $('#sheetToggle').setAttribute('aria-expanded',String(expanded))
 $('#sheetToggle').textContent=t(expanded?'Minimise':'Route details')
 document.body.classList.toggle('compactTrip',!expanded)
 $('#tripContent').scrollTop=0
}
function syncBar(){
 let links=data.roadStarts.map((o,i)=>['link'+i,name(o)])
 let order=places.slice().sort((a,b)=>Number(b.kind==='gate')-Number(a.kind==='gate')||name(a).localeCompare(name(b)))
 if(custom)order.push(custom)
 const placeOpts=order.map(x=>[x.id,name(x)])
 const set=(id,items,value)=>{
  const e=$('#'+id),key=JSON.stringify(items)
  if(e.dataset.items!==key){e.innerHTML=options(items,value);e.dataset.items=key}
  e.value=String(value)
 }
 set('from',[['gps',t('Live position')],...placeOpts,...links],from)
 set('to',[['',t('Select a destination')],...placeOpts],s.dest?.id??'')
 set('mode',[['walk',t('Walk')],['chair',t('Wheelchair · unverified')],['cycle',t('Bicycle')],['bike',t('Bike')],['car',t('Car')]],mode)
 document.body.classList.toggle('routing',!!s.dest)
 $('#sheetToggle').hidden=$('#endRoute').hidden=!s.dest
}
$('#to').onchange=e=>e.target.value===''?clearRoute():choose(place(e.target.value))
$('#from').onchange=e=>{
 requested=false;parked=false;from=e.target.value;index=0
 if(from==='gps'&&watch==null)track()
 if(from!=='gps'){stopTracking();setStatus(s.dest?'Manual preview':'Select a destination')}
 if(s.dest){plan();if(s.path)fitRoute()}else{syncBar();map.draw()}
}
$('#mode').onchange=e=>{parked=false;mode=e.target.value;index=0;if(s.dest){plan();if(s.path)fitRoute()}}
function list(){
 s.dropPin=null;s.alternatives=[]
 if(statusReached||status==='GPS required for live progress'){statusReached=false;setStatus(from!=='gps'?'Manual preview':s.loc?'GPS':'Select a destination')}
 requested=false;stop();s.dest=s.path=null;s.drive=null;route=null
 if(!s.position)setExit(null)
 if(problem){showHelp(problem);setStatus(status)}
 expandTrip(true);syncBar()
 main.innerHTML=report()
 refreshPlaces();map.draw()
}
function refreshPlaces(){
 const library=/library|ಗ್ರಂಥಾಲಯ|पुस्तकालय/i.test(q.value)
 const hits=[...new Set([...(tools?.suite.lookup(q.value)||[]),...search(places,q.value)])]
 const found=(hits.length?hits:closeNames(places,q.value)).filter(x=>!category||x.kind===category)
 const matches=new Set(q.value.trim()||category?found:[])
 const changed=matches.size!==s.matches.size||found.some(p=>matches.has(p)&&!s.matches.has(p))
 s.matches=matches
 if(changed)map.draw()
 $('#hits').innerHTML='<select id="category" aria-label="'+t('Category')+'">'+options(['','gate','building','sports','park','parking','fountain'].map(k=>[k,t(k||'All places')]),category)+'</select><h3 role="status">'+t('Places')+' · '+found.length+'</h3><p class="warn">'+t('Route includes estimates. Confirm access on site.')+'</p>'+found.map(p=>'<button class="item" data-id="'+p.id+'">'+esc(name(p))+(library&&p.id===8?'<small>'+t('Central library · Engineering entrance only')+'</small>':'')+'<small>'+esc(t(p.kind))+'</small></button>').join('')+(found.length?'':t('No results'))
 if(library&&found.some(p=>p.id===8))$('#hits').insertAdjacentHTML('beforeend','<p class="libraryNote">'+t('The library room and floor are unverified.')+' <a target="_blank" rel="noopener noreferrer" href="https://shrideviengineering.org/our-library/">'+t('Library website')+' ↗</a></p>')
 $('#category').onchange=e=>{category=e.target.value;refreshPlaces();$('#category').focus({preventScroll:true})}
 $('#hits').querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>choose(places.find(p=>p.id==b.dataset.id)))
 $('#hits').scrollTop=0
}
// Keep unsent text per destination when the view or language changes.
const drafts=new Map()
let reportBase=''
function reportOrigin(value){
 try{
 const url=new URL(value)
 if(url.username||url.password||url.pathname!=='/'||url.search||url.hash)return ''
 if(url.protocol==='https:'||url.protocol==='http:'&&['localhost','127.0.0.1'].includes(url.hostname))return url.origin
 }catch{}
 return ''
}
main.addEventListener('input',e=>{
 if(e.target.matches('#issue textarea'))drafts.set(s.dest?.id,e.target.value)
 if(e.target.id==='endpoint'){
  reportBase=e.target.value.trim()
  $('#report').hidden=!reportOrigin(reportBase)
  $('#issue output').textContent=reportBase&&!reportOrigin(reportBase)?t('Use a valid HTTPS server address.'):''
 }
})
function report(){
 const note=pack?'<p>'+t('No server configured. Save the report on this device or enter a server address.')+'</p>':''
 const controls=pack?'<button id="saveReport">'+t('Save report')+'</button><label>'+t('Report server')+'<input id="endpoint" type="url" placeholder="https://" value="'+esc(reportBase)+'"></label>':''
 return '<details id="issue"><summary>'+t('Report an issue')+'</summary>'+note+'<textarea maxlength="800" aria-label="'+t('Issue')+'">'+esc(drafts.get(s.dest?.id)||'')+'</textarea>'+controls+'<button id="report"'+(pack&&!reportOrigin(reportBase)?' hidden':'')+'>'+t('Send')+'</button><output role="status"></output></details>'
}
main.addEventListener('click',async e=>{
 if(!['report','saveReport'].includes(e.target.id))return
 let text=$('#issue textarea').value.trim(),result=$('#issue output')
 if(!text){result.textContent=t('Please enter a message');return}
 if(e.target.id==='saveReport'){
 const note=JSON.stringify({place:s.dest?name(s.dest):null,id:s.dest?.id,text},null,2)
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([note],{type:'application/json'}));a.download='SIET-report.json'
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 result.textContent=t('Saved locally. Not sent.');return
 }
 let b=e.target,placeId=s.dest?.id;b.disabled=true
 try{
 let base=pack?reportOrigin(reportBase):''
 if(pack&&!base)throw Error()
 let r=await post('report',{text,id:s.dest?.id},base)
 const receipt=await r.json();if(!r.ok||!receipt.id)throw Error();tools.receipt(receipt)
 result.textContent=t('Sent for review')
 if(drafts.get(placeId)?.trim()===text){drafts.delete(placeId);b.parentElement.querySelector('textarea').value=''}
 }catch{result.textContent=t('Could not send · retry')}finally{b.disabled=false}
})
function photo(n){if(!Number.isInteger(n)||n<1||n>25)return '';return '<button data-photo="'+n+'"><img loading="lazy" alt="'+t('Photo')+' '+n+'" src="'+photoURL(n)+'"></button>'}
document.addEventListener('error',e=>{if(e.target.tagName==='IMG'){e.target.alt=t('Photo unavailable');e.target.removeAttribute('src')}},true)
document.addEventListener('click',e=>{
 let item=e.target.closest('[data-photo]');if(!item)return
 let n=Number(item.dataset.photo);$('#viewer img').src=photoURL(n);$('#viewer p').textContent=t('Photo')+' '+n;$('#viewer').showModal()
})
// Online context is opt-in and separate from the local route geometry.
let loadingMap,streetInstance,contextSession=0
function contextButton(loc){
 if(pack)return '<a target="_blank" rel="noreferrer" href="https://www.openstreetmap.org/?mlat='+loc[0]+'&amp;mlon='+loc[1]+'#map=18/'+loc.join('/')+'">'+t('Street map')+' ↗</a>'
 return '<button id="streets">'+t('Street map')+' ↗</button>'
}
function loadStreets(){
 if(!loadingMap)loadingMap=new Promise((ok,fail)=>{
  if(!$('#streetCSS')){
   const css=document.createElement('link');css.id='streetCSS';css.rel='stylesheet';css.href='/streets.css';document.head.append(css)
  }
  const tag=document.createElement('script')
  tag.src='/streets.js';tag.onload=ok;tag.onerror=()=>{loadingMap=null;tag.remove();fail(Error())}
  document.head.append(tag)
 })
 return loadingMap
}
const modal=$('#contextMap')
modal.onclose=()=>{contextSession++;streetInstance?.remove();streetInstance=null}
main.addEventListener('click',async e=>{
 if(e.target.id!=='streets')return
 let session=++contextSession,out=modal.querySelector('p')
 let dest=gps(route.b.point).reverse()
 modal.querySelector('h3').textContent=name(s.dest)
 out.textContent='…'
 modal.showModal()
 try{
  if(navigator.onLine===false||!twin)throw Error()
  await loadStreets()
  if(session!==contextSession||!modal.open)return
  const line=data.places.find(p=>p.kind==='boundary').pts.map(q=>gps(q).reverse());line.push(line[0])
  const map=streetInstance=new window.maplibregl.Map({
   container:'streetMap',center:dest,zoom:16,minZoom:13,maxZoom:19,attributionControl:false,
   style:{version:8,sources:{osm:{type:'raster',tiles:['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],tileSize:256,maxzoom:19},
    campus:{type:'geojson',data:{type:'LineString',coordinates:line}},
    dest:{type:'geojson',data:{type:'Point',coordinates:dest}}},
    layers:[{id:'streets',source:'osm',type:'raster'},{id:'edge',source:'campus',type:'line',paint:{'line-color':'#08634f','line-width':3}},
      {id:'pin',source:'dest',type:'circle',paint:{'circle-color':'#075fe5','circle-stroke-color':'#fff','circle-stroke-width':3,'circle-radius':7}}]}
  })
  map.addControl(new window.maplibregl.NavigationControl({showCompass:false}))
  map.on('error',()=>{if(session===contextSession)out.textContent=t('Street map unavailable')})
  map.on('load',()=>{if(session===contextSession&&out.textContent==='…')out.textContent=t('Route includes estimates. Confirm access on site.')})
 }catch{if(session===contextSession)out.textContent=t('Street map unavailable')}
})

// Indoor coordinates are display-only. Preview starts at a mapped exterior
// door and never substitutes the door coordinates for the GPS reading.
const buildings=places.filter(p=>p.kind==='building'&&p.gates?.length)
let exitStart=null,chosenExit=false
function exitChoices(){
 const travel=mode==='chair'?'chair':'walk'
 return buildings.flatMap(place=>place.gates.flatMap((gate,i)=>
  gate.closed||!gate.modes.includes(travel)||(strict&&gate.status!=='surveyed')?[]:
   [{...place,gateIndex:i,choice:place.id+'-'+i}]))
}
function matchExit(){
 if(from!=='gps'||s.loc||active||statusReached)return null
 const all=exitChoices()
 if(chosenExit&&exitStart){
  const keep=all.find(x=>x.choice===exitStart.choice)
  if(keep)return keep
 }
 if(!s.position||Date.now()-lastFix>25000&&!exitStart)return null
 const building=buildings.find(b=>inside(s.position,b.pts))
 if(!building)return null
 const options=all.filter(x=>x.id===building.id)
 return options.find(x=>x.choice===exitStart?.choice)||
  options.sort((a,b)=>dist(s.position,a.gates[a.gateIndex].path.at(-1))-dist(s.position,b.gates[b.gateIndex].path.at(-1)))[0]||null
}
function setExit(next,chosen=false){
 if(exitStart?.choice!==next?.choice)index=0
 exitStart=next;chosenExit=chosen&&!!next
 if(next)requested=false
}
function exitLabel(place){
 return name(place)+' · '+t(place.gates[place.gateIndex].label)
}
function exitPanel(){
 if(from!=='gps'||s.loc||(!s.position&&!exitStart)||active||statusReached)return ''
 const all=exitChoices().sort((a,b)=>name(a).localeCompare(name(b)))
 const msg=(en,ka)=>kn?ka:hi?hindi[en]||en:en
 if(!all.length)return '<p class="warn">'+msg('No eligible exit with the current travel and access settings.','ಈ ಆಯ್ಕೆಗಳಿಗೆ ಸೂಕ್ತ ನಿರ್ಗಮನವಿಲ್ಲ.')+'</p>'
 const items=all.map(x=>[x.choice,exitLabel(x)])
 let header=msg('Preview from an exit','ನಿರ್ಗಮನದಿಂದ ಮಾರ್ಗ ನೋಟ')
 if(!exitStart)items.unshift(['',msg('Choose your building and exit','ಕಟ್ಟಡ ಮತ್ತು ನಿರ್ಗಮನ ಆರಿಸಿ')])
 let note=!exitStart?'':exitStart.id===s.dest.id?
  msg('This is the selected building. Indoor directions are unavailable.','ಇದೇ ಗಮ್ಯಸ್ಥಾನ. ಕಟ್ಟಡದ ಒಳಗಿನ ಮಾರ್ಗ ಲಭ್ಯವಿಲ್ಲ.'):
  !s.path?msg('No connected route from this exit. Try another exit.','ಈ ನಿರ್ಗಮನದಿಂದ ಮಾರ್ಗವಿಲ್ಲ. ಇನ್ನೊಂದು ನಿರ್ಗಮನ ಆರಿಸಿ.'):
  msg('Check the estimated exit. Distance starts there. Live directions are available once GPS finds a mapped path.','ಅಂದಾಜು ನಿರ್ಗಮನ ಪರಿಶೀಲಿಸಿ. ದೂರ ಅಲ್ಲಿಂದ ಆರಂಭ. ಜಿಪಿಎಸ್ ದಾರಿ ತಲುಪಿದಾಗ ನೇರ ಮಾರ್ಗದರ್ಶನ ಲಭ್ಯ.')
 const summary=s.path?'<strong>'+measure(length(s.path))+' · '+duration(minutes(s.path,index))+'</strong>':''
 return '<section id="exitBox"><label>'+header+' '+summary+'<select id="exitChoice">'+options(items,exitStart?.choice||'')+'</select></label>'+(note?'<p>'+note+'</p>':'')+'</section>'
}
function choose(p){
 s.reveal?.()
 if(document.body.classList.contains('needsUpdate'))return
 if(!p||p.restricted||['road','boundary'].includes(p.kind))return
 if(tools?.door()&&tools.door().id!==p.id)tools.clearDoor()
 if(p.id>0){tools?.suite.searched(q.value);tools?.recent(p)}
 expandTrip(true);category='';s.dropPin=null;parked=false;requested=false;stop();s.matches.clear();s.dest=p;q.value='';q.blur();index=0
 plan();map.fit([...p.pts,route.b.point]);$('#tripContent').scrollTop=0
 if(from!=='gps'){setStatus('Manual preview');if(s.path)fitRoute()}
 else if((s.loc||exitStart)&&s.path)fitRoute()
 if(from==='gps'&&watch==null&&(status==='Select a destination'||p.id===-1))track()
}
function place(id){return id==-1?custom:places.find(p=>p.id==id)}
function setPin(pt,asStart=false){
 const hit=snap(pt,available(data,'walk',strict))
 if(!hit.point||hit.d>20||!clearLine(pt,hit.point,data)){setStatus('Pick a point near an open path');return}
 if(from==='-1')from='gps'
 custom=Object.assign([...hit.point],{id:-1,name:'Map pin',kn:'ನಕ್ಷೆ ಗುರುತು',hindi:'मानचित्र पिन',point:hit.point,kind:'pin',pts:[hit.point],photos:[],description:'Snapped to a mapped walking path.'})
 mode='walk'
 if(asStart===true){
  const dest=s.dest
  stop();stopTracking();from='-1';s.reveal()
  if(dest&&dest.id!==-1)choose(dest)
  else{list();setStatus('Select a destination');s.browse?.()}
  return true
 }
 choose(custom)
}
function openRoute(a,b,m='walk'){
 if(!a||!b)return
 stopTracking();from=String(a.id);mode=m;choose(b);fitRoute()
}
function origin(){return from==='gps'?(s.loc||exitStart):from.startsWith('link')?data.roadStarts[+from.slice(4)].point:place(from)}
function arrival(){return route.b.gate?.status==='surveyed'?'Near entrance':'Near estimated entrance'}
function plan(){
 s.remember17?.(from,s.dest,mode)
 statusReached=false;stop()
 setExit(matchExit(),chosenExit)
 if(problem){showHelp(problem);setStatus(status)}
 let start=origin()
 if(exitStart?.id===s.dest.id)start=null
 route=start?journey(data,start,s.dest,strict,mode,parked):{b:approach(s.dest,net),paths:[]}
 if(s.preference17&&from!=='gps'&&mode==='walk'&&route.paths.length){
  const fn=s.preference17;s.preference17=null
  const suggested=fn(start,s.dest,strict)
  if(suggested?.length)route.paths=[suggested,...route.paths.filter(p=>JSON.stringify(p)!==JSON.stringify(suggested))].slice(0,2)
 }
 if(index>=route.paths.length)index=0
 leg=route.legs?.[index]||null;s.drive=leg?.drive||null;s.offset=Math.max(0,(leg?.first.length||0)-1)
 s.path=route.paths[index]||null
 s.alternatives=route.paths.filter((_,i)=>i!==index);render();map.draw()
}
const measure=n=>Math.round(n)+(kn?' ಮೀ':hi?' मी':' m')
const duration=n=>Math.ceil(n)+(kn?' ನಿಮಿ':hi?' मिनट':' min')
function render(){
 let p=s.dest,{a,b}=route,g=b.gate
 syncBar()
 let select=(id,label,pairs,value)=>'<label>'+t(label)+'<select id="'+id+'">'+options(pairs,value)+'</select></label>'
 let unit=mode==='cycle'?'Bicycle':mode==='car'?'Car':'Bike'
 let vehicle=leg?'<p class="warn">'+t('Estimated vehicle access · confirm permission and signs')+'</p>'+(leg.first.length?t('Walk to road')+' · '+measure(length(leg.first))+'<br>':'')+'<b>'+t(unit)+' · '+measure(length(leg.drive))+'</b>'+(leg.walk.length?'<br>'+t('Park and walk')+' · '+measure(length(leg.walk)):''):''
 let loc=gps(b.point),hint=p.kind==='gate'?'KML gate':g?.status==='surveyed'?'Surveyed entrance':g?.sourceId!=null?'Mapped approach':'Estimated approach'
 let description=p.kind==='gate'?t('Gate footprint supplied in KML. Arch details inferred from photos.'):kn?(g?.sourceId?'KML '+g.sourceId+' · '+t('Mapped approach'):g?.status==='surveyed'?g.source:t('Building position from KML. Access is inferred.')):(g?.source||'')
 let gate=g?select('gate','Entrance',p.gates.map((x,i)=>[i,t(x.label)+' · '+t(x.kind)+(x.closed?' ×':'')]),p.gateIndex||0):''
 let manual=from!=='gps',waiting=!manual&&!s.loc&&!active&&!statusReached
 let button=active&&s.path&&length(s.path)<=1?'<button id="go">'+t('Stop')+'</button><div id="steps"></div>':exitStart?(s.path?'<button id="preview">'+t('Ground preview')+'</button><div id="steps"></div>':''):waiting?'<button id="locate" class="primary">'+t('Locate me')+'</button>':!s.path?'<p>'+t(statusReached?status:strict?'No surveyed route for this trip':'No connected route')+'</p>':length(s.path)<1?'<p>'+t('Near estimated entrance')+'</p>':'<button class="primary" id="go">'+t(active?'Stop':manual?'Manual preview':'Start')+'</button><button id="preview">'+t('Ground preview')+'</button><div id="steps"></div>'
 const live=active&&from==='gps'
 const phase=mode==='chair'?'Wheelchair · unverified':parked?'Walking from parking':leg?.walk.length?'Driving to parking':leg?'Driving':'Walk'
 const actions=live?'<section id="liveActions"><b>'+t(phase)+'</b><div>'+(leg?.walk.length?'<button id="parked">'+t('I’ve parked')+'</button>':'')+'<button id="arrived">'+t('I’ve arrived')+'</button></div></section>':''
 main.innerHTML=actions+exitPanel()+'<h2>'+esc(name(p))+'</h2><small>'+esc(t(p.kind))+(p.floors?' · '+esc(p.floors)+' '+t('floors')+' · '+esc(p.height)+(kn?' ಮೀ':hi?' मी':' m'):'')+'</small>'+
 gate+
 '<div class="warn">'+t(hint)+' · '+loc.map(x=>x.toFixed(6)).join(', ')+'<br>'+t('Route includes estimates. Confirm access on site.')+(mode==='chair'?'<br>'+t('Unverified wheelchair route. Ramps, steps, slopes and kerbs have not been surveyed.'):'')+'</div>'+vehicle+
 (a?.d>1?'<small>'+t('Unmapped gap')+' ≈ '+measure(a.d)+'</small>':'')+
 route.paths.map((path,i)=>'<button class="item '+(i===index?'selected':'')+'" data-path="'+i+'">'+t(i?'Alternative':'Shortest')+(route.paths.length>1&&i===route.paths.reduce((best,x,j)=>minutes(x,j)<minutes(route.paths[best],best)?j:best,0)?(kn?' · ವೇಗ':hi?' · सबसे तेज़':' · Fastest'):'')+' <b>'+measure(length(path))+' · '+duration(minutes(path,i))+'</b></button>').join('')+button+
 '<button id="use">'+t('Use as start')+'</button><button id="morePlace">'+t('Tools')+' ↗</button>'+report()+
 '<details><summary>'+t('Details')+'</summary><p>'+esc(description)+' '+esc(kn?'':p.description)+'</p><a target="_blank" rel="noreferrer" href="https://www.google.com/maps/@?api=1&amp;map_action=map&amp;center='+loc.join(',')+'&amp;zoom=20&amp;basemap=satellite">'+t('Review satellite view')+' ↗</a><br>'+contextButton(loc)+'</details><div class="gallery">'+p.photos.map(photo).join('')+'</div>'
 const controls=document.createElement('section');controls.className='journeyControls'
 const ctl=(id,label,fn)=>{let b=document.createElement('button');b.id=id;b.textContent=t(label);b.onclick=fn;controls.append(b)}
 const named=place(from)
 if(tools?.door()?.id===p.id&&tools.door().gate===(p.gateIndex||0)){
  ctl('indoorStep','At door · open indoor route',()=>{tools.open('floors')})
 }
 if(p.id>0&&s.path)ctl('compareBtn','Compare routes',()=>tools.open('compare'))
 if(named&&named!==p)ctl('reverse','Reverse route',()=>openRoute(p,named,mode))
 if(returnPoint)ctl('returnStart','Return to start',()=>{
  if(from!=='gps'){stopTracking();from='gps'}
  setPin(returnPoint)
 })
 if(p.id>0&&from!=='-1')ctl('sendRoute','Share route',()=>tools.open('shareRoute'))
 if(route.paths.length>1){const mark=document.createElement('small');mark.textContent=t('Amber shows the other route');controls.append(mark)}
 $('#use').before(controls)
 const summary=document.createElement('section')
 summary.className='routeSummary'
 const heading=document.createElement('div')
 heading.append(main.querySelector('h2'),main.querySelector('small'))
 if(s.path)heading.querySelector('small').textContent=measure(length(s.path))+' · '+duration(minutes(s.path,index))+' · '+heading.querySelector('small').textContent
 summary.append(heading)
 for(const button of main.querySelectorAll('#locate,#go,#preview'))summary.append(button)
 main.prepend(summary)
 if(active&&s.path){
  let panel=document.createElement('section');panel.className='tracking'
  panel.innerHTML='<b id="completion"></b> · '+t(live?'Remaining':'Manual preview')+' <output id="countdown"></output><progress aria-label="'+t('Distance remaining')+'" id="remain"></progress>'
  const parent=$('#liveActions')||summary;parent.after(panel)
  if(live){
   const pause=document.createElement('button');pause.id='pauseNav';pause.textContent=t(s.paused?'Resume':'Pause')
   pause.onclick=()=>{
    s.paused=!s.paused;window.speechSynthesis?.cancel()
    monitor.lock(!s.paused&&s.stayAwake)
    if(s.paused){monitor.hold();$('#turn').hidden=true;render();setStatus('Paused')}
    else{recover=true;render();setStatus('GPS pending');if(watch==null)track()}
   }
   panel.append(pause)
  }
  const say=document.createElement('button');say.disabled=s.paused||recover||pendingWalk;say.id='repeatTurn';say.textContent=t('Repeat turn')
  say.onclick=()=>{if(!s.paused&&$('#turn').textContent)speak($('#turn').textContent)}
  panel.append(say)
 }
 btn('morePlace',()=>tools.open(p.id<0?'near':'place'));if($('#parked'))btn('parked',()=>switchToWalk(true))
 if($('#arrived'))btn('arrived',()=>{if(confirm(t('End guidance and mark this trip as arrived?')))finishTrip(true)})
 if($('#exitChoice'))$('#exitChoice').onchange=e=>{
 const choice=exitChoices().find(x=>x.choice===e.target.value)
 if(!choice)return
 setExit(choice,true);index=0;plan();if(s.path)fitRoute()
 }
 if(g)$('#gate').onchange=e=>{p.gateIndex=+e.target.value;index=0;plan();if(exitStart&&s.path)fitRoute();else map.fit([...p.pts,route.b.point])}
 btn('use',()=>{stopTracking();from=String(p.id);category='';list();setStatus('Select a destination');s.browse?.()})
 main.querySelectorAll('[data-path]').forEach(b=>b.onclick=()=>{index=+b.dataset.path;plan();fitRoute()})
 if($('#locate'))btn('locate',()=>{requested=true;track(true)})
 if($('#preview'))btn('preview',tour)
 if(manual&&s.path)manualDeck(main,t,mode==='chair'?t('Unverified wheelchair route. Ramps, steps, slopes and kerbs have not been surveyed.'):leg? t('Estimated vehicle access · confirm permission and signs')+(leg.walk.length?' · '+t('Park and walk')+' '+measure(length(leg.walk)):''):null)
 if(exitStart&&s.path)steps()
 if($('#go')){btn('go',()=>{if(active){stop();setStatus(from==='gps'?(s.loc?'GPS':'GPS pending'):'Manual preview');if(from==='gps'&&!s.loc)plan();else render();map.draw();return}begin()})
 if(live&&recover&&!pendingWalk){
  $('#turn').hidden=true
  $('#steps').textContent=t('GPS pending')
 }else if(pendingWalk||length(s.path)<=1){
  if($('#preview'))$('#preview').hidden=true
  $('#turn').textContent=$('#steps').textContent=t(pendingWalk?'Waiting for a walking position':'Near estimated entrance')
 }else steps()
 }
}
function begin(){
 expandTrip(true);s.reveal?.()
 if(exitStart)return
 closeTour()
 requested=false
 if(!s.path||length(s.path)<1)return
 if(from==='gps'&&(!s.loc||Date.now()-lastFix>25000)){requested=true;track();return}
 if(from==='gps'&&!confirm(t(mode==='chair'?'Unverified wheelchair route. Ramps, steps, slopes and kerbs have not been surveyed.':'Route includes estimates. Confirm access on site.')))return
 if(from==='gps'){returnPoint=[...s.path[0]];monitor.remember(returnPoint);monitor.lock(s.stayAwake)}
 if(from==='gps')tools.next.start()
 tools.suite.log();active=true;s.guiding=true;map.draw();fitRoute();render();if(from==='gps')$('#tripContent').scrollTop=0;if(!pack&&navigator.onLine!==false)post('count',{id:s.dest.id}).catch(()=>{})
 if(from!=='gps')setStatus('GPS required for live progress')
}
function finishTrip(manual=false){
 s.forget17?.()
 s.return17?.(s.dest);s.arrived16?.(s.dest);if(active&&from==="gps"){monitor.visit(s.dest);tools.suite.record()}
 stop();statusReached=true;setStatus(manual?'Arrival confirmed by you':arrival())
 s.path=s.drive=null;s.alternatives=[];route.paths=[];route.legs=[];leg=null
 render();map.draw();map.fit([...s.dest.pts,route.b.point]);if(view3&&!s.reduced&&s.dest.kind==='building')twin.lens(5,s.dest);$('#tripContent').scrollTop=0
}
// Replanning clears the old route. Restore the live session without recording a new trip.
function resumeGuidance(){
 active=true;s.guiding=true;monitor.lock(s.stayAwake);render();fitRoute()
}
function switchToWalk(manual=false){
 if(!active||from!=='gps'||(!leg?.walk.length&&!pendingWalk))return
 const good=s.position&&Date.now()-lastFix<=25000&&canStartHere(data,s.position,s.accuracy,'walk',strict)
 const remaining=leg?.walk
 parked=true;index=0;bad=0;progress=0;last='';s.completed=null
 handoff.reset();closeTour();window.speechSynthesis?.cancel()
 if(!good){
  // Wait for a usable pedestrian fix. The stored walk remains an estimate.
  if(!remaining)return
  pendingWalk=true;s.loc=null;leg=null;s.drive=null;s.offset=0;s.path=remaining
  route={b:route.b,paths:[remaining]};render();fitRoute()
  setStatus('Waiting for a walking position')
  map.draw();return
 }
 s.loc=s.position;showHelp('');plan()
 if(!s.path){setStatus('No connected route');return}
 if(length(s.path)<=1&&s.accuracy<=6&&dist(s.loc,route.b.point)<5&&clearLine(s.loc,route.b.point,data)){finishTrip();return}
 setStatus(manual?'Walking from parking':'Parking reached · continue on foot')
 resumeGuidance()
 if(length(s.path)<=1){$('#turn').hidden=true;setStatus('Near estimated entrance')}
}
function minutes(path,i,done=0){
 let l=route.legs?.[i]
 if(!l)return Math.max(0,length(path)-done)/(mode==='chair'?60:monitor.pace())
 let f=length(l.first),n=length(l.drive)
 return Math.max(0,f-done)/monitor.pace()+Math.max(0,n-Math.max(0,done-f))/(mode==='cycle'?150:210)+Math.max(0,length(l.walk)-Math.max(0,done-f-n))/monitor.pace()
}
function fitRoute(){if(s.path)current().fit([...s.path,center(s.dest),...(exitStart&&s.position?[s.position]:[])],true)}
function speak(text){
 if(!window.speechSynthesis)return
 const utter=new SpeechSynthesisUtterance(text)
 utter.rate=s.v12?.rate??1;utter.volume=s.v12?.volume??1;utter.lang=hi?'hi-IN':kn?'kn-IN':'en-IN'
 speechSynthesis.cancel();speechSynthesis.speak(utter)
}
function steps(done=progress,preview=false,silent=false){
 if(!preview&&active&&from==='gps'&&recover)return
 let instructions=turns(s.path)
 if(leg){
 const split=length(leg.drive),first=length(leg.first)
 instructions=[...(first?[...turns(leg.first).slice(0,-1),[first,'Start driving']]:[]),...turns(leg.drive).slice(0,-1).map(([m,l])=>[first+m,l]),...(leg.walk.length?[[first+split,'Park and walk'],...turns(leg.walk).map(([m,l])=>[m+first+split,l])]:[[first+split,'Road stop']])]
 }
 let rem=length(s.path)-done,up=instructions.filter(([n])=>n>=done-1e-6),msg=([n,l])=>t(l==='Road stop'?route.b.gate?.status==='surveyed'?'Entrance':'Estimated approach':l)+' · '+measure(Math.max(0,n-done))
 if(s.landmarks){const original=msg;msg=item=>original(item)+esc(tools.landmark(along(s.path,item[0])))}
 $('#steps').innerHTML='<progress max="1" value="'+done/length(s.path)+'"></progress><b>'+measure(rem)+' · '+duration(minutes(s.path,index,done))+(exitStart?'':' · '+t('Arrival')+' '+new Date(Date.now()+minutes(s.path,index,done)*60000).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}))+'</b>'
 if(from!=='gps'&&$('#steps').closest('.previewDeck'))turnPages($('#steps'),up.map(msg),t)
 else $('#steps').insertAdjacentHTML('beforeend','<p>'+t('Upcoming turns')+'<br>'+up.map(msg).join('<br>')+'</p>')
 if(active&&!preview){
  tools?.next.step(done,up[0]);monitor.update(rem,length(s.path),minutes(s.path,index,done),!s.paused&&from==='gps')
  if(s.paused){monitor.hold();$('#turn').hidden=true;return}
  if(from==='gps'&&s.autoZoom&&up.length&&up[0][0]-done<24&&zoomTurn!==String(up[0][0])&&!s.reduced&&s.loc){
   zoomTurn=String(up[0][0]);map.fit([s.loc,along(s.path,Math.min(length(s.path),done+34))])
  }
 }
 if((!active&&!preview)||!up.length)return
 const cue=$('#turn')
 cue.hidden=false;cue.textContent=s.cue16=msg(up[0])
 cue.dataset.cue16=({'Left':'↰','Right':'↱','Road stop':'◎','Park and walk':'P'})[up[0][1]]||'↑'
 cue.dataset.remaining=measure(rem)+' · '+duration(minutes(s.path,index,done))
 if(preview||silent)return
 let key=up[0].join('/')+(up[0][0]-done<(s.v13?.adaptive?(leg?43:13):20))
 if(s.buzz&&key!==hapticKey&&from==='gps'){navigator.vibrate?.([60,45,60]);hapticKey=key}
 if(voice&&key!==last&&window.speechSynthesis){let utter=new SpeechSynthesisUtterance(msg(up[0]).replace(' m',kn?' ಮೀಟರ್':' metres'));utter.rate=s.v12?.rate??1;utter.volume=s.v12?.volume??1;utter.lang=hi?'hi-IN':kn?'kn-IN':'en-IN';speechSynthesis.speak(utter);last=key}
}
// A position can be shown on the map without being suitable for navigation.
// Only s.loc can start a route. Never snap an obstructed fix through a building.
let lastFix=0,serial=0,problem='',focusNext=false
const localFile=['file:','content:','blob:','data:'].includes(location.protocol)
const android=/Android/i.test(navigator.userAgent),windows=/Windows/i.test(navigator.userAgent)

btn('pickStart',()=>{
 const field=$('#manualFrom')
 field.innerHTML=$('#from').innerHTML
 field.querySelector('[value=gps]')?.remove()
 field.insertAdjacentHTML('afterbegin','<option value="" selected disabled>'+t('Choose a starting point')+'</option>')
 field.value=''
 $('#startChoice').showModal()
})
$('#manualFrom').onchange=e=>{
 const value=e.target.value
 if(!value)return
 $('#startChoice').close()
 $('#from').value=value;$('#from').dispatchEvent(new Event('change',{bubbles:true}))
 expandTrip(true)
}
btn('helpGPS',()=>{$('#gpsAdvice').textContent=$('#gpsDetail').textContent;$('#helpDialog').showModal()})
function showHelp(code){
 problem=code
 s.problem16=code;s.issue17?.(code);s.signal16?.(code)
 const panel=$('#gpsHelp')
 panel.hidden=!code||!!(s.dest&&exitStart&&['road','weak'].includes(code))
 if(!code)return
 const msg=(en,ka)=>kn?ka:hi?hindi[en]||en:en
 let text=[]
 if(!s.dest)expandTrip(true)
 if(code==='policy'||window.self!==window.top){
 text.push(msg('Open the campus page directly in a browser. If still blocked, the site owner must allow geolocation.','ನಕ್ಷೆಯನ್ನು ನೇರವಾಗಿ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ತೆರೆಯಿರಿ. ಇನ್ನೂ ಸಮಸ್ಯೆ ಇದ್ದರೆ ಸೈಟ್ ನಿರ್ವಾಹಕರು ಸ್ಥಳಕ್ಕೆ ಅನುಮತಿ ನೀಡಬೇಕು.'))
 }
 if(code==='insecure'||(['denied','unavailable'].includes(code)&&localFile)){
 text.push(localFile?msg('This is a local file. If no prompt appears, open the HTTPS version or run it on localhost on this device.','ಇದು ಸ್ಥಳೀಯ ಫೈಲ್. ಅನುಮತಿ ಕೇಳದಿದ್ದರೆ HTTPS ಅಥವಾ ಈ ಸಾಧನದ localhost ಬಳಸಿ.'):msg('Open the campus map over HTTPS or localhost on this device. A plain HTTP link to another computer cannot request location.','ಈ ಸಾಧನದಲ್ಲಿ HTTPS ಅಥವಾ localhost ಬಳಸಿ. ಬೇರೆ ಕಂಪ್ಯೂಟರಿನ HTTP ವಿಳಾಸದಲ್ಲಿ ಸ್ಥಳ ಸಿಗುವುದಿಲ್ಲ.'))
 }
 if(['denied','unavailable','timeout','weak','stale'].includes(code)){
 if(android)text.push(msg('Turn on Location. In Android, allow your browser to use precise location while using the app.','ಸ್ಥಳ ಆನ್ ಮಾಡಿ. ಆ್ಯಪ್ ಬಳಸುವಾಗ ಬ್ರೌಸರ್‌ಗೆ ನಿಖರ ಸ್ಥಳದ ಅನುಮತಿ ನೀಡಿ.'))
 else if(windows)text.push(msg('Turn on Location services in Windows Settings → Privacy & security → Location.','Windows Settings → Privacy & security → Location ನಲ್ಲಿ ಸ್ಥಳ ಸೇವೆ ಆನ್ ಮಾಡಿ.'))
 else text.push(msg('Turn on device location and allow your browser to use it.','ಸಾಧನದಲ್ಲಿ ಸ್ಥಳ ಆನ್ ಮಾಡಿ ಮತ್ತು ಬ್ರೌಸರ್‌ಗೆ ಅನುಮತಿ ನೀಡಿ.'))
 }
 if(code==='denied')text.push(msg('Open site controls beside the address bar, set Location to Allow and retry.','ವಿಳಾಸದ ಪಕ್ಕದ ಸೈಟ್ ಆಯ್ಕೆಗಳಲ್ಲಿ ಸ್ಥಳಕ್ಕೆ ಅನುಮತಿ ನೀಡಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.'))
 if(code==='timeout'||code==='stale'||code==='last')text.push(msg('Waiting for a fresh position. Try outdoors with a clear view of the sky.','ಹೊಸ ಸ್ಥಳಕ್ಕಾಗಿ ಕಾಯಲಾಗುತ್ತಿದೆ. ಹೊರಗೆ ಪ್ರಯತ್ನಿಸಿ.'))
 if(code==='weak'||code==='road'){
 const acc=s.accuracy!=null?'±'+measure(Math.ceil(s.accuracy))+' · ':''
 text.unshift(acc+(code==='weak'?msg('Approximate location. Navigation needs accuracy of 25 m or better. Try outdoors.','ಅಂದಾಜು ಸ್ಥಳ. ಮಾರ್ಗದರ್ಶನಕ್ಕೆ 25 ಮೀ ಅಥವಾ ಉತ್ತಮ ನಿಖರತೆ ಬೇಕು. ಹೊರಗೆ ಪ್ರಯತ್ನಿಸಿ.'):msg('Your location is visible. Move to a mapped path or choose a nearby starting place.','ನಿಮ್ಮ ಸ್ಥಳ ಕಾಣುತ್ತಿದೆ. ನಕ್ಷೆಯಲ್ಲಿರುವ ದಾರಿಗೆ ಹೋಗಿ ಅಥವಾ ಹತ್ತಿರದ ಪ್ರಾರಂಭ ಸ್ಥಳ ಆರಿಸಿ.')))
 }
 if(code==='outside')text.push(msg('Your device reports a point outside the campus boundary. Check precise location and try outdoors.','ನಿಮ್ಮ ಸಾಧನವು ಆವರಣದ ಹೊರಗಿನ ಸ್ಥಳ ತೋರಿಸುತ್ತಿದೆ. ನಿಖರ ಸ್ಥಳ ಪರಿಶೀಲಿಸಿ.'))
 $('#pickStart').hidden=active||!!exitStart
 $('#gpsDetail').textContent=text.join('\n')
 $('#retryGPS').hidden=code==='road'
}
function forgetPosition(){priorFix=null;field.reset();
 setExit(null);s.position=s.loc=null;s.accuracy=null;lastFix=0;$('#recenter').hidden=true
}
function stopTracking(){
 s.cancel16?.();s.cancel17?.()
 clearWatch();forgetPosition();showHelp('');requested=false;parked=false;focusNext=false
}
function clearWatch(){
 serial++
 if(watch!=null)try{navigator.geolocation.clearWatch(watch)}catch{}
 watch=null;$('#gps').setAttribute('aria-pressed','false')
}
function lost(reason,code='stale',keepPin=false){
 if(active&&from==='gps'&&!s.paused)recover=true
 const oldExit=exitStart?.choice,hadPosition=!!s.position
 // Expire the dot, but keep an already displayed outdoor preview during
 // a signal gap. Denial, stop, or an off-campus reading clears both.
 if(!keepPin){
 const keep=exitStart&&s.dest&&s.path&&!active&&watch!=null&&['stale','timeout','unavailable'].includes(code)?exitStart:null
 forgetPosition()
 if(keep)setExit(keep,true)
 }
 s.loc=null;monitor.hold()
 if(keepPin&&code!=='last')setExit(matchExit(),chosenExit)
 const changed=problem!==code||oldExit!==exitStart?.choice||hadPosition!==!!s.position
 showHelp(code);setStatus(from==='gps'?reason:'Manual preview');map.draw()
 if(changed&&!$('#issue')?.open&&['denied','policy','insecure','timeout','unavailable'].includes(code))$('#tripContent').scrollTop=0
 if($('#issue')?.open&&!active&&!changed)return
 if(from==='gps'&&s.dest){
  if(active){
   window.speechSynthesis?.cancel()
   $('#turn').textContent=t(reason)
   if($('#repeatTurn'))$('#repeatTurn').disabled=true
   if($('#steps'))$('#steps').textContent=t(reason)
  }else if(changed||(!exitStart&&s.path)){plan();if(exitStart&&s.path)fitRoute()}
 }
}
function track(focus=false){
 clearWatch();const session=serial
 focusNext=focus;showHelp('')
 function blocked(code){
 stopTracking();stop()
 lost(({denied:'Location denied',policy:'Location blocked by page policy',insecure:'GPS needs a secure page',unavailable:'GPS unavailable'})[code],code)
 }
 if(window.isSecureContext===false)return blocked('insecure')
 const policy=document.permissionsPolicy||document.featurePolicy
 if(policy?.allowsFeature?.('geolocation')===false)return blocked('policy')
 let provider
 try{provider=navigator.geolocation}catch{return blocked('denied')}
 if(typeof provider?.watchPosition!=='function')return blocked('unavailable')
 $('#gps').setAttribute('aria-pressed','true');setStatus('GPS pending')
 let newest=0
 // Some WebKit location providers report epoch microseconds. Normalize
 // before checking freshness, ordering samples or computing walking speed.
 const epochMS=value=>Number.isFinite(value)&&value>=1e15?value/1000:value
 function fix({coords,timestamp:rawTime}){
 const timestamp=epochMS(rawTime)
 if(session!==serial)return
 // An adaptive one-shot reading can overtake a queued watch callback.
 if(timestamp<newest)return
 const {latitude,longitude,accuracy}=coords
 if(![latitude,longitude,accuracy,timestamp].every(Number.isFinite)||Math.abs(latitude)>90||Math.abs(longitude)>180||accuracy<0||Date.now()-timestamp>20000||timestamp>Date.now()+5000)return lost('Weak GPS','stale')
 newest=timestamp
 if(accuracy>100)return lost('Weak GPS','weak')
 let p=local(latitude,longitude)
 s.raw16=p.slice()
 if(s.smooth&&priorFix&&timestamp-priorFix.at<5000&&timestamp>priorFix.at&&accuracy<=16&&accuracy>=priorFix.a&&dist(p,priorFix.p)<Math.min(4,accuracy*.5)){
 const w=Math.min(.68,Math.max(.12,.68-dist(p,priorFix.p)*.16))
 const filtered=p.map((v,i)=>v*(1-w)+priorFix.p[i]*w)
 if(clearLine(p,filtered,data)&&canStartHere(data,p,accuracy,parked?'walk':mode,strict)&&canStartHere(data,filtered,accuracy,parked?'walk':mode,strict))p=filtered
 }
 tools?.next.boundary(p,accuracy)
 if(!inside(p,data.places.find(p=>p.kind==='boundary').pts))return lost('Outside campus','outside')
 const first=!s.position
 priorFix={p,at:timestamp,a:accuracy};s.position=p;s.accuracy=accuracy;lastFix=timestamp;$('#recenter').hidden=false
 s.sample16?.(p,accuracy,timestamp);s.sample17?.(p,accuracy,timestamp)
 const m=from==='gps'&&!parked?mode:'walk'
 const reachable=canStartHere(data,p,accuracy,m,strict)
 if(focusNext||(first&&!active&&(!s.dest||accuracy>25||!reachable))){
 focusNext=false;closeTour();map.fit([p])
 }
 if(!s.paused)tools?.next.observe(p,timestamp,accuracy)
 if(!s.paused)field.observe(p,timestamp,accuracy,active)
 if(!s.lock16&&active&&!s.paused&&s.v12?.spin&&field.state.heading!=null&&!s.reduced&&accuracy<=16)map.heading(field.state.heading)
 if(accuracy>25)return lost('Weak GPS','weak',true)
 if(active&&s.paused){s.loc=reachable?p:null;map.draw();setStatus('Paused');return}
 if(active&&from==='gps'&&leg?.walk.length){
  const decision=handoff.observe(data,leg,p,accuracy,coords.speed,timestamp)
  if(decision==='walk')return switchToWalk()
  if(decision==='confirm'){
   bad=0;s.loc=null;showHelp('');setStatus('On the walking route? Confirm parking to continue on foot.')
   $('#turn').textContent=t(status);map.draw();return
  }
 }
 if(!reachable)return lost('Too far from road · position shown','road',true)
 const leavingExit=!!exitStart
 setExit(null);s.loc=p;showHelp('')
 if(from==='gps'&&!statusReached)setStatus('GPS ±'+Math.round(coords.accuracy)+' m')
 if(!s.lock16&&from==='gps'&&heading&&Number.isFinite(coords.heading))map.heading(coords.heading)
 map.draw()
 if(!s.dest||from!=='gps')return
 if(active&&$('#tour'))closeTour()
 if(!active){
 if(statusReached||(!leavingExit&&(document.activeElement?.matches('textarea,#endpoint')||$('#issue')?.open||$('#tour'))))return
 plan();if(requested&&s.path)begin();else if((first||leavingExit)&&s.path)fitRoute();return
 }
 if(pendingWalk)return switchToWalk(true)
 monitor.observe(p,timestamp,accuracy,mode==='walk'||parked)
 if(recover){
  const next=journey(data,p,s.dest,strict,mode,parked)
  if(next.paths.length){index=0;plan();resumeGuidance();setStatus('GPS restored')}
  else{setStatus('No connected route');return}
 }
 if(!leg?.walk.length&&dist(p,route.b.point)<(s.v13?.arrival||5)&&coords.accuracy<=6&&clearLine(p,route.b.point,data)){
 finishTrip();return
 }
 if(s.path.length<2||length(s.path)<=1){
 if(dist(p,route.b.point)>10){plan();if(s.path&&length(s.path)>1){resumeGuidance()}}
 return
 }
 let es=edges([leg?leg.drive:s.path]),near=snap(p,es)
 if(near.d>Math.max(10,coords.accuracy)||!clearLine(p,near.point,data)){
 field.advance(progress,progress,s.path,true)
 if(++bad>=2){tools?.next.off();monitor.deviation(s.dest,near.d);index=0;plan();setStatus('Route changed');if(s.path&&length(s.path)>1){resumeGuidance()}}
 return
 }
 bad=0
 s.completed=[...s.path.slice(0,(leg?s.offset:0)+es.indexOf(near.e)+1),near.point];field.advance(length(s.completed),progress,s.path,false);progress=length(s.completed);map.draw();steps()
 }
 try{
 s.request17=()=>{try{provider.getCurrentPosition?.(result=>{if(session===serial&&s.adapt17&&epochMS(result.timestamp)>lastFix)fix(result)},()=>{},{enableHighAccuracy:true,maximumAge:0,timeout:8000})}catch{}}
 const handle=provider.watchPosition(fix,e=>{
 if(session!==serial)return
 if(e.code===1)return blocked('denied')
 if(e.code===3)return lost('GPS timed out','timeout')
 lost('GPS unavailable','unavailable')
 },{enableHighAccuracy:!s.eco,maximumAge:s.eco?5000:s.adapt17?0:2000,timeout:20000})
 if(session===serial)watch=handle
 else provider.clearWatch(handle)
 }catch(e){if(session===serial)blocked(['SecurityError','NotAllowedError'].includes(e.name)?'denied':'unavailable')}
}
btn('retryGPS',()=>{if(from==='gps'){requested=false;track(true)}})
setInterval(()=>{if(!s.position)return
 const age=Date.now()-lastFix
 if(age>60000)lost('Location lost · retry GPS')
 else if(age>25000&&problem!=='last'){
  s.accuracy=Math.max(26,s.accuracy)
  lost('Last known position · waiting for GPS','last',true)
 }},5000)
// Safari can suspend a watch while the screen is locked without a pagehide.
 // Only renew a previously active, stale watch. Never prompt a manual user.
let backgroundAt=null
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){backgroundAt=watch!=null?Date.now():null;return}
 const since=backgroundAt
 backgroundAt=null
 if(since==null||watch==null||from!=='gps'||Date.now()-since<25000||Date.now()-lastFix<25000)return
 if(s.position)lost('Last known position · waiting for GPS','last',Date.now()-lastFix<=60000)
 track()
})
let resumeGPS=false
addEventListener('pagehide',()=>{resumeGPS=watch!=null;clearWatch();closeTour()})
addEventListener('pageshow',e=>{if(e.persisted&&resumeGPS&&from==='gps'){forgetPosition();if(s.dest&&!active)plan();map.draw();track()}})
function settings(){
 let fields=['Large text','High contrast','Reduced motion','Heading up','Voice','Avoid estimated junctions and approaches']
 let states=[s.large,document.body.classList.contains('contrast'),s.reduced,heading,voice,strict]
 let check=(k,v)=>'<label><input type="checkbox" '+(v?'checked':'')+'>'+t(k)+'</label>'

 $('#preferences').innerHTML='<h2>'+t('Settings')+'</h2>'+fields.map((k,i)=>check(k,states[i])).join('')+'<h3>'+t('Layers')+'</h3>'+layers.map(k=>check(k,!s.hidden.has(k))).join('')+'<h3>'+t('Photos')+'</h3><div class="gallery">'+Array.from({length:25},(_,i)=>[11,24].includes(i+1)?'':photo(i+1)).join('')+'</div><p>SIET · Tumakuru<br>'+t('Route includes estimates. Confirm access on site.')+'</p>'+(pack?'':'<a href="/admin.html">'+t('Admin')+'</a>')
 if(!strictReady){
 const box=$('#preferences').querySelectorAll('input')[5]
 box.disabled=true;box.setAttribute('aria-describedby','surveyLimit')
 const reason=document.createElement('p');reason.id='surveyLimit';reason.textContent=t('Surveyed routes unavailable. At least two places need surveyed entrances.')
 box.closest('label').after(reason)
 }
 $('#preferences').querySelectorAll('input').forEach((el,i)=>el.onchange=()=>{
 let v=el.checked
 if(i===0){s.large=v;document.body.classList.toggle('large',v)}
 if(i===1)document.body.classList.toggle('contrast',v)
 if(i===2){s.reduced=v;tools.suite.update()}
 if(i===3){heading=v;if(!v)map.rotate(null)}
 if(i===4){voice=v;if(!v)window.speechSynthesis?.cancel();else if(active){last='';steps()}}
 if(i===5){strict=v&&strictReady;index=0;if(s.dest){plan();if(s.path)fitRoute()}}
 if(i>=6)s.hidden[v?'delete':'add'](layers[i-6]);remember();map.draw()
 })
 $('#settings').showModal()
}
btn('opts',settings)
document.querySelectorAll('[aria-label]').forEach(el=>el.dataset.label=el.getAttribute('aria-label'))
btn('lang',()=>{let writing=$('#issue')?.open;closeTour();if(hi){hi=false;kn=false}else kn=!kn;refreshLanguage(writing)})
function refreshLanguage(writing){$('#sheetToggle').textContent=t($('#tripContent').hidden?'Route details':'Minimise');document.querySelectorAll('[data-label]').forEach(el=>el.setAttribute('aria-label',t(el.dataset.label)));$('#hint').textContent=t('Drag to orbit · Scroll to zoom');$('#foot').textContent=t(twin?.ground?'Aerial':'Walk');s.kn=kn;document.documentElement.lang=hi?'hi':kn?'kn':'en';$('#tools').textContent=kn?'ಸಾಧನ':t('Tools');$('#lang').textContent=hi?'English':kn?'English':'Kannada';document.querySelectorAll('[data-t]').forEach(el=>{el.dataset.t||=el.textContent;el.textContent=t(el.dataset.t)});q.placeholder=t('Search places');setStatus(status);showHelp(problem);if(s.dest)render();else list();if(writing){$('.deckTabs [data-section=actions]')?.click();$('#issue').open=true};remember();map.draw()}
document.addEventListener('keydown',e=>{
 if(e.key==='/'&&!document.body.classList.contains('atHome')&&!document.querySelector('dialog[open]')&&!e.target.matches('input,textarea,select')){e.preventDefault();s.browse?.()}
 if(e.key==='Escape'&&$('#tour')){closeTour();fitRoute()}
})
function clearRoute(){
 s.forget17?.()
 q.value='';category='';list();map.home()
 if(from!=='gps'||watch==null)setStatus('Select a destination')
}
btn('clear',()=>{q.value='';category='';refreshPlaces();q.focus()})
btn('endRoute',clearRoute)
btn('reportMenu',()=>{expandTrip(true);const issue=$('#issue');if(issue){$('.deckTabs [data-section=actions]')?.click();issue.open=true;issue.scrollIntoView({block:'start'})}})

btn('view',()=>{
 if(!twin){
  if(scenePending){sceneWanted=!sceneWanted;$('#view').textContent=sceneWanted?'…':'2D'}
  else loadScene(true)
  return
 }
 switchWorld(!view3)
})
btn('plus',()=>map.zoom(1.3));btn('minus',()=>map.zoom(.77));btn('rotate',()=>map.rotate(Math.PI/6));btn('compass',()=>{heading=false;map.rotate(null)})
btn('recenter',()=>{if(s.position){closeTour();map.fit([s.position])}})
btn('reset',map.home);btn('gps',()=>{
 if(watch!=null){stopTracking();setStatus('GPS off');if(s.dest&&from==='gps')plan();map.draw();return}
 from='gps';parked=false;index=0;if(s.dest)plan();else syncBar();track(true)
})
q.oninput=()=>{category='';refreshPlaces()}
$('#directory').addEventListener('keydown',e=>{
 if(e.isComposing||e.keyCode===229||e.altKey||e.ctrlKey||e.metaKey)return
 const typing=e.target===q
 if(typing&&e.key==='Enter'){
  e.preventDefault()
  if(q.value.trim()||category)$('#hits .item')?.click()
  return
 }
 if(!['ArrowUp','ArrowDown'].includes(e.key)||(!typing&&!e.target.matches('#hits .item')))return
 const items=[...$('#hits').querySelectorAll('.item')]
 if(!items.length)return
 e.preventDefault()
 const index=items.indexOf(e.target)
 const next=typing?(e.key==='ArrowDown'?0:items.length-1):index+(e.key==='ArrowDown'?1:-1)
 ;(items[next]||q).focus()
})
list();setStatus('Select a destination')

tools=campusTools({manualPin:p=>setPin(p,true),loadScene,minutes,fitRoute,refreshPlaces,expandTrip,field,pinAt:point=>{s.reveal?.();switchWorld(false);setPin(point)},twin:()=>twin,pickPath:i=>{if(route?.paths[i]&&i!==index){index=i;plan();fitRoute()}},data,places,s,esc,name,options,post,pack,map,choose,photoURL,view:on=>switchWorld(on),
 state:()=>({from,mode,strict,active,watch,lastFix,origin:origin(),kn,hi,leg,route,index,view3,progress}),
 language:lang=>{hi=lang==='hi';kn=lang==='kn';refreshLanguage($('#issue')?.open)},
 locate:()=>{s.reveal?.();if(from!=='gps'){from='gps';if(s.dest)plan();else syncBar()}if(watch==null)track(true)},
 preview:()=>{if(s.path&&$('#steps'))tour()},
 manual:openRoute,t,
 liveRoute:(b,m)=>{from='gps';mode=m;choose(b);if(watch==null)track()},
 pin:()=>{switchWorld(false);s.dropPin=setPin;setStatus('Tap the map near a path')},
 fly:()=>{if(!twin||s.reduced)return false;switchWorld(true);twin.flyover();return true},
 monitor,settingsKey:prefsKey,languageCode:()=>hi?'hi':kn?'kn':'en',
 startAt:p=>{s.reveal?.();stopTracking();from=String(p.id);category='';list();setStatus('Select a destination');s.browse?.()},
 reset:()=>{$('#clear').click()},searchText:text=>{s.reveal?.();s.browse?.();q.value=text;q.dispatchEvent(new Event('input'))},
 runTrip:(a,b)=>journey(data,a,b,strict,'walk'),
 refresh:()=>{if(s.dest){plan();fitRoute()}else list()},
 onUpdate:()=>{stop();stopTracking();s.path=null;s.drive=null;map.draw();setStatus('Map updated · reload before continuing')
  main.innerHTML='<p class="warn">New campus data is available. Reload the map to check for closures.</p><button class="primary" id="reloadNow">Reload map</button>'
  $('#reloadNow').onclick=()=>location.reload()
  document.body.classList.add('needsUpdate')
 },
 guest:()=>{returnPoint=null;custom=null;tools.clearDoor();stopTracking();from='gps';list()}
})
if(saved.hi===true){hi=true;refreshLanguage(false)}else if(saved.kn===true)$('#lang').click()
monitor.attach(tools)
 translateInterface(()=>hi?'hi':kn?'kn':'en',t)
 installAtlas(pack,s,t)
 tools.launch()
if(!pack&&navigator.onLine!==false)post('count',{}).catch(()=>{})
if(!pack&&'serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{})
}
start().catch(e=>{
 console.error(e)
 // One bounded recovery attempt for a self-contained build. Retain route fragments.
 if(pack&&!pack.lite){
  try{
   const u=new URL(location.href)
   if(!u.searchParams.has('lite')&&Date.now()-Number(sessionStorage.getItem('atlas.failure17'))>60000){
    sessionStorage.setItem('atlas.failure17',String(Date.now()))
    u.searchParams.set('lite','1')
    location.replace(u.href)
    return
   }
  }catch{}
 }
 document.getElementById('splash13').hidden=true;document.getElementById('status').textContent='Unable to open campus · Reload to retry / ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ'})
