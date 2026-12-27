import {routeFactors,routeGPX,diagramPDF,vaultPrefix} from '../navigation/field.mjs'
import {edges,dist,journey,center} from '../navigation/route.mjs'
import {lifeDesk} from './life.mjs'
import {profileDesk} from '../../frontend/components/profile.mjs'

export function addSuite(ctx){
 const {api,pages,actions,at,btn,field,sel,picker,note,notice,download,open,close,qr,apply,schematic,diagram,user,guest,save,clean,links}=ctx
 const {s,places,esc,name,state,map,monitor,data}=api
 const $=id=>document.getElementById(id)
 const check=(k,l,b)=>'<label><input type="checkbox" id="'+k+'" '+(b?'checked':'')+'> '+l+'</label>'
 const settings=()=>user().suite??={autoBattery:true}
 const target=()=>s.dest?.id>0?s.dest:at(8)
 const geo=api.field,trail=geo.state.trail
 const names={
  explore:['Explore in 3D','3D ಅನ್ವೇಷಣೆ','3D भ्रमण'],
  navigator:['Navigation display','ದಿಕ್ಕುಗಳು','मार्गदर्शन'],
  compare:['Compare routes','ಮಾರ್ಗ ಹೋಲಿಕೆ','मार्ग तुलना'],
  journeys:['My routes','ನನ್ನ ಮಾರ್ಗಗಳು','मेरे मार्ग'],
  streets:['Avoid roads','ರಸ್ತೆ ತಪ್ಪಿಸಿ','सड़क टालें'],
  notebook:['Place notebook','ಸ್ಥಳ ಟಿಪ್ಪಣಿಗಳು','स्थान नोटबुक'],
  week:['Weekly timetable','ಅಧ್ಯಯನ ಯೋಜನೆ','अध्ययन योजना'],
  calendar:['My calendar','ನನ್ನ ಕ್ಯಾಲೆಂಡರ್','मेरा कैलेंडर'],
  focus:['Study timer','ಓದುವ ಸಮಯ','अध्ययन घड़ी'],
  records:['Attendance & tasks','ಹಾಜರಾತಿ','उपस्थिति और कार्य'],
  identity:['Profiles & data','ಪ್ರೊಫೈಲ್','प्रोफ़ाइल और डेटा'],
  device:['Device & access','ಸಾಧನ','डिवाइस और पहुँच']
 }
 Object.assign(links,names)
 const tiles=()=>Object.keys(names).filter(k=>!settings().tiles||settings().tiles.includes(k)).map(k=>btn(k,names[k][state().kn?1:state().hi?2:0])).join('')
 const home=()=>'<section class="newDesk"><div class="stack"><strong>My shortcuts</strong>'+btn('identity','Customise')+'</div><div class="deskTiles">'+tiles()+'</div></section>'
 const baseClosed=[...data.closed]
 let battery,deadline,mini,animation,lastAlert=''
 function update(){
  const opts=settings()
  s.v12=opts
  if(!opts.trail)trail.length=0
  document.body.dataset.vision=['orange','purple'].includes(opts.vision)?opts.vision:''
  document.body.classList.toggle('thumb',!!opts.thumb)
  s.eco=!!user().prefs.eco||!!(opts.autoBattery&&battery&&!battery.charging&&battery.level<.2)
  document.body.classList.toggle("atlasRain",!!opts.rain&&!s.reduced&&!s.eco)
  const now=Date.now()
  const roads=(opts.avoid||[]).filter(x=>!x.until||x.until>now)
  data.closed=[...new Set([...baseClosed,...roads.map(x=>x.id)])]
  clearTimeout(deadline)
  const expires=roads.filter(x=>x.until).sort((a,b)=>a.until-b.until)[0]?.until
  if(expires)deadline=setTimeout(()=>{update();map.draw()},Math.min(2147483647,expires-now+50))
 }
 function store(){save();apply();update();map.draw()}
 navigator.getBattery?.().then(b=>{battery=b;for(const k of ['levelchange','chargingchange'])b.addEventListener(k,()=>{update();map.draw()});update()}).catch(()=>{})
 const events=[]
 function diagnostic(e){events.unshift([new Date().toISOString(),String(e?.name||'Error').slice(0,60),Number(e?.lineno)||0]);events.length=Math.min(events.length,24)}
 addEventListener('error',e=>diagnostic({name:e.error?.name,lineno:e.lineno}))
 addEventListener('unhandledrejection',e=>diagnostic(e.reason))
 const alert=document.createElement('aside-alert')
 alert.id='tripAlert';alert.hidden=true;alert.setAttribute('role','status');document.body.append(alert)
 function compass(){
  const origin=s.loc||s.path?.[0],end=s.path?.at(-1)
  if(!origin||!end)return ''
  const angle=Math.round((Math.atan2(end[0]-origin[0],origin[1]-end[1])*180/Math.PI+360)%360)
  return 'Destination '+['N','NE','E','SE','S','SW','W','NW'][Math.round(angle/45)%8]+' '+angle+'°'
 }
 function live(){
  const live=state(),o=settings(),g=geo.state
  const warning=live.active&&!s.paused&&live.from==='gps'?g.warning:''
  const text=[warning,o.bearing&&s.path?compass():'',o.bearing&&s.loc?g.motion:''].filter(Boolean).join(' · ')
  alert.hidden=!text
  if(alert.textContent!==text)alert.textContent=text
  if(warning&&warning!==lastAlert&&s.buzz)navigator.vibrate?.([200,90,200])
  lastAlert=warning
  if(mini&&!mini.closed)mini.document.body.innerText=[$('turn').hidden?'SIET':$('turn').textContent,$('steps')?.querySelector('b')?.textContent,text].filter(Boolean).join('\n')
  if($('fieldState'))$('fieldState').textContent=g.motion+' · '+trail.length+' samples · '+compass()
 }
 setInterval(()=>{
  if(document.hidden)return
  geo.predict(Date.now());live()
  if(!state().view3&&((s.v12?.predict&&s.loc)||s.v12?.arrows&&s.path&&!s.eco&&!s.reduced))map.draw()
 },350)
 pages.navigator=c=>{
  const o=settings()
  c.innerHTML='<div id="fieldState" class="card"></div>'+btn('fullNav','Focus map')+btn('miniNav','Floating directions')+btn('signals','GPS & trips')+
    check('bearing','Destination compass and motion estimate',o.bearing)+check('spin','Rotate map with movement',o.spin)+check('arrows','Animated arrows and distance marks · 2D',o.arrows)+
    check('predict','Show brief position estimate · 2D',o.predict)+check('trail','Keep a GPS trail in memory',o.trail)+check('heat','Colour trail by accuracy',o.heat)+
    note('Blue ≤8 m · amber ≤25 m · pink above 25 m. Prediction lasts up to 8 seconds. Only actual fixes guide a trip. Motion and direction warnings are estimates.')+
    field('rate','Speech speed · 0.5 to 2',o.rate??1,'number')+field('volume','Volume · 0 to 1',o.volume??1,'number')+btn('navSave','Apply','primary')+btn('replay','Replay trail')+btn('trailClear','Erase trail')+'<div id="trailBox"></div>'
  for(const k of ['rate','volume'])$(k).step='.1'
  live()
 }
 actions.navSave=()=>{
  const o=settings()
  for(const k of ['spin','bearing','arrows','predict','trail','heat'])o[k]=$(k).checked
  if(o.heat)o.trail=true
  o.rate=Math.max(.5,Math.min(2,+$('rate').value));o.volume=Math.max(0,Math.min(1,+$('volume').value))
  store();close();if(o.predict||o.arrows||o.trail)api.view(false)
 }
 actions.trailClear=()=>{trail.length=0;geo.reset();clearInterval(animation);open('navigator');map.draw()}
 actions.replay=()=>{
  if(!trail.length)return notice('Enable trail recording and use GPS first.')
  $('trailBox').innerHTML=diagram+'<input aria-label="Replay sample" type="range" min="0" value="0" id="sample"><output id="sampleAt"></output>'
  const copy=trail.slice(),r=$('sample')
  r.max=copy.length-1
  const paint=()=>{
   const i=+r.value
   schematic($('scheme'),i?[copy.slice(0,i+1).map(x=>x.p)]:[],copy[i].p)
   $('sampleAt').textContent=new Date(copy[i].time).toLocaleTimeString()+' ±'+Math.ceil(copy[i].accuracy)+' m'
  }
  clearInterval(animation);paint();r.oninput=()=>{clearInterval(animation);paint()}
  if(!s.reduced)animation=setInterval(()=>{if(+r.value>=+r.max||!r.isConnected)return clearInterval(animation);r.value++;paint()},160)
  clean(()=>clearInterval(animation));r.scrollIntoView({block:'nearest'})
 }
 actions.fullNav=()=>{
  close();document.body.classList.add('focusNav')
  if(!document.fullscreenElement)document.documentElement.requestFullscreen?.().catch(()=>{})
  if(!$('navExit')){
   const exit=document.createElement('button');exit.textContent='Exit focus';exit.id='navExit';document.body.append(exit)
   exit.onclick=()=>{document.body.classList.remove('focusNav');exit.remove();if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});api.twin()?.resize();map.draw()}
  }
  api.twin()?.resize();map.draw()
 }
 actions.miniNav=async()=>{
  if(!window.documentPictureInPicture)return notice('This browser does not support floating windows. Try Focus map.')
  mini=await window.documentPictureInPicture.requestWindow({width:340,height:175})
  mini.document.body.style.cssText='background:#102d38;color:white;font:600 21px/1.55 system-ui;padding:12px';live();close()
 }
 pages.explore=c=>{
  const o=settings()
  c.innerHTML=note('Use the movement pad or WASD. In Drone, Q and E adjust altitude. Tap a simulated walker to make them wave. A section cut shows the model shell only.')+
    '<div class="deskTiles">'+['Walk','Third person','Bicycle','Drone','Bird’s eye','Arrival'].map((l,i)=>btn('lens:'+i,l)).join('')+'</div>'+
    picker('building12',s.dest?.kind==='building'?s.dest.id:o.soloId||8,'Building',places.filter(p=>p.kind==='building'))+
    check('isolate','Isolate building',o.isolate)+check('cut','Horizontal section',o.cut)+
    '<label>Section height · metres<input id="cutAt" type="range" min="1" max="17" value="'+(+o.cutAt||7)+'"></label>'+
    '<label>Building opacity<input id="opacity" type="range" min="10" max="100" value="'+(+o.opacity||100)+'"></label>'+
    check('solar','Real-time campus sun and sky',o.solar)+check('rain','Simulate rain',o.rain)+btn('visual12','Apply scene','primary')+btn('display','3D controls')+
    '<h3>Camera</h3>'+field('camName','Bookmark name')+btn('saveView','Save view')+btn('shot','Save high-resolution PNG')+
    (o.views||[]).map((v,i)=>'<div class="stack">'+btn('loadView:'+i,v.label)+btn('delView:'+i,'Remove')+'</div>').join('')
 }
 function need3D(){if(!api.twin())throw Error('WebGL is unavailable. The 2D plan is still available.')}
 actions.lens=id=>{need3D();const p=at($('building12').value);close();api.view(true);api.twin().lens(+id,p)}
 actions.visual12=()=>{
  need3D();const o=settings()
  for(const k of ['solar','rain','cut','isolate'])o[k]=$(k).checked
  o.soloId=+$('building12').value;o.opacity=+$('opacity').value;o.cutAt=+$('cutAt').value
  close();api.view(true);store()
  if(o.isolate||o.cut)map.fit(at(o.soloId).pts)
 }
 actions.saveView=()=>{
  need3D();const views=settings().views??=[]
  if(views.length>=20)throw Error('Remove an old view first.')
  views.push({label:$('camName').value.trim()||'View '+(views.length+1),...api.twin().bookmark()})
  save();open('explore')
 }
 actions.loadView=i=>{need3D();close();api.view(true);api.twin().recall(settings().views[i])}
 actions.delView=i=>{settings().views.splice(+i,1);save();open('explore')}
 actions.shot=()=>{need3D();close();if(!state().view3)api.view(true);api.twin().snapshot()}
 const network=edges(data.lines)
 pages.streets=c=>{
  const o=settings(),blocked=(o.avoid||[]).filter(x=>!x.until||x.until>Date.now())
  const label=i=>{
   const [a,b]=network[i],mid=a.map((v,k)=>(v+b[k])/2)
   const nearest=places.slice().sort((m,n)=>dist(center(m),mid)-dist(center(n),mid))[0]
   return '#'+(i+1)+' · '+name(nearest)+' · '+Math.round(dist(a,b))+' m'
  }
  c.innerHTML=note('Personal detours affect new routes on this device. Choose a segment to highlight it.')+diagram+
   sel('segment',network.map((_,i)=>[i,label(i)]).filter(([i])=>!baseClosed.includes(i)),0)+sel('duration12',[[0,'Until removed'],[30,'30 minutes'],[120,'2 hours'],[1440,'One day']],0)+
   btn('block12','Avoid segment','primary')+blocked.map(x=>btn('allow12:'+x.id,label(x.id)+' · Reopen')).join('')
  const paint=()=>schematic($('scheme'),[network[+$('segment').value]])
  $('segment').onchange=paint;paint()
  $('scheme').onclick=e=>{
   const r=e.target.getBoundingClientRect(),p=[(e.clientX-r.left)*890/r.width,(e.clientY-r.top)*530/r.height]
   let best=Infinity,selected
   network.forEach(([[x,y],[a,b]],i)=>{
    if(baseClosed.includes(i))return
    const dx=a-x,dy=b-y,t=Math.min(1,Math.max(0,((p[0]-x)*dx+(p[1]-y)*dy)/(dx*dx+dy*dy)))
    const d=Math.hypot(p[0]-x-t*dx,p[1]-y-t*dy)
    if(d<best){best=d;selected=i}
   })
   if(best<35){$('segment').value=selected;paint()}
  }
 }
 const roadsChange=()=>{
  if(state().active)throw Error('Stop guidance before changing roads.')
  store();api.refresh();open('streets')
 }
 actions.block12=()=>{
  if(state().active)throw Error('Stop guidance before changing roads.')
  const id=+$('segment').value,mins=+$('duration12').value
  settings().avoid=[...(settings().avoid||[]).filter(r=>r.id!==id),{id,until:mins?Date.now()+mins*60000:0}]
  roadsChange()
 }
 actions.allow12=id=>{if(state().active)throw Error('Stop guidance before changing roads.');settings().avoid=(settings().avoid||[]).filter(x=>x.id!=id);roadsChange()}

 const saved=()=>settings().routes??=[]
 const history=()=>settings().recent??=[]
 const summary=r=>name(at(r.a))+' → '+name(at(r.b))+' · '+r.mode
 const nowRoute=()=>{
  const a=state().origin?.id,b=s.dest?.id
  return at(a)&&at(b)?{a,b,mode:state().mode,index:state().index,time:Date.now()}:null
 }
 function record(){
  if(s.dest?.id>0){
   const entries=settings().visits??=[]
   entries.unshift({place:s.dest.id,time:Date.now()});entries.length=Math.min(500,entries.length)
  }
  save()
 }
 function log(){
  const r=nowRoute()
  if(!r||!s.path)return
  history().unshift(r);history().length=Math.min(120,history().length);save()
 }
 pages.journeys=c=>{
  const rows=(xs,k)=>xs.map((r,i)=>'<div class="card">'+btn('useRoute:'+k+i,summary(r))+'<small>'+esc(new Date(r.time).toLocaleString())+'</small>'+btn('forgetRoute:'+k+i,'Remove')+'</div>').join('')||note('No routes yet')
  const counts=new Map()
  for(const r of history()){
   const k=summary(r),v=counts.get(k)||{count:0,r};v.count++;counts.set(k,v)
  }
  c.innerHTML=note('Only named endpoints are saved. Start a manual route to add it to history. Routes are recalculated when opened.')+
   btn('bookmark12','Bookmark current route')+btn('compare','Compare routes')+'<h3>Frequent</h3>'+
   [...counts.values()].sort((a,b)=>b.count-a.count).slice(0,4).map(x=>btn('useRoute:h'+history().indexOf(x.r),summary(x.r)+' × '+x.count)).join('')+
   '<h3>Bookmarks</h3>'+rows(saved(),'s')+'<h3>Trip history</h3>'+btn('eraseHistory','Clear trips')+rows(history(),'h')
 }
 actions.eraseHistory=()=>{settings().recent=[];save();open('journeys')}
 actions.bookmark12=()=>{
  const r=nowRoute();if(!r||!s.path)return notice('Select a named origin and destination first.')
  if(!saved().some(x=>summary(x)===summary(r)&&x.index===r.index))saved().unshift(r)
  save();open('journeys')
 }
 const collection=k=>k[0]==='s'?saved():history()
 actions.forgetRoute=k=>{collection(k).splice(+k.slice(1),1);save();open('journeys')}
 actions.useRoute=k=>{const r=collection(k)[+k.slice(1)];close();api.manual(at(r.a),at(r.b),r.mode);api.pickPath(r.index)}
 let choices=[]
 pages.compare=c=>{
  const o=settings()
  c.innerHTML=picker('from12',nowRoute()?.a??32,'From')+picker('to12',target().id,'To')+
   sel('priority',[['metres','Shortest'],['minutes','Fastest'],['count','Fewest turns']],o.priority||'metres','Sort available routes')+
   field('limit12','Maximum walking metres · 0 for unlimited',o.limit||0,'number')+
   field('mass12','Body mass in kg · optional for energy estimate','','number')+
   note('Estimates across available routes. Difficulty uses turns and walking distance. Energy is a rough estimate of active travel. Wheelchair access is unverified.')+
   btn('rank12','Compare','primary')+btn('streets','Avoid roads')+diagram+'<section id="ranked"></section>'+btn('pdf12','Save route PDF')+btn('gpx12','Save GPX')
  actions.rank12()
 }
 let currentChoice
 actions.rank12=()=>{
  const a=at($('from12').value),b=at($('to12').value),mass=Math.max(0,Math.min(500,+$('mass12').value))
  const priority=$('priority').value,limit=Math.max(0,+$('limit12').value)
  Object.assign(settings(),{priority,limit});save();choices=[];currentChoice=null
  for(const mode of ['walk','cycle','bike','car','chair']){
   const r=journey(data,a,b,state().strict,mode)
   r.paths.forEach((path,index)=>{
    const m=routeFactors(path,r.legs?.[index],mode,monitor.pace())
    if(m.metres>0&&(!limit||m.walk<=limit))choices.push({...m,path,index,mode,a,b})
   })
  }
  choices.sort((a,b)=>a[priority]-b[priority]||a.metres-b.metres)
  const min=k=>Math.min(...choices.map(x=>x[k]))
  $('ranked').innerHTML=choices.map((x,i)=>'<div class="card"><strong>'+x.mode+(x.index?' · Alt':'')+(x.metres===min('metres')?' · Shortest':'')+(x.minutes===min('minutes')?' · Fastest':'')+
   '</strong><p>'+Math.round(x.metres)+' m · '+x.minutes.toFixed(1)+' min · '+Math.round(x.walk)+' m on foot · '+x.count+' turns · '+x.effort+
   (mass&&x.mode!=='chair'?' · ~'+Math.round(x.kcalKg*mass)+' kcal':'')+'</p>'+btn('plot12:'+i,'Preview')+btn('take12:'+i,'Directions')+'</div>').join('')||note('No route within the walking limit. Try different endpoints or a higher limit.')
  if(choices.length)actions.plot12(0);else schematic($('scheme'),[])
 }
 actions.plot12=i=>{
  currentChoice=choices[i];schematic($('scheme'),[currentChoice.path])
  $('ranked').querySelectorAll('.card').forEach((el,n)=>el.classList.toggle('picked',n==i))
 }
 actions.take12=i=>{const r=choices[i];close();api.manual(r.a,r.b,r.mode);api.pickPath(r.index)}
 actions.pdf12=()=>{if(currentChoice){const r=currentChoice;diagramPDF($('scheme'),name(r.a)+' → '+name(r.b),r.mode+' · '+Math.round(r.metres)+' m · '+Math.ceil(r.minutes)+' min · '+r.count+' turns',download)}}
 actions.gpx12=()=>{if(currentChoice)download('SIET-route.gpx',routeGPX(currentChoice.path),'application/gpx+xml')}
 const desk={...ctx,$,settings,store,check,diagnostic,events,baseClosed,battery:()=>battery,names}
 lifeDesk(desk);profileDesk(desk)
 update()
 return {home,record,log,update,lookup:q=>{
  if(!q.trim())return []
  return places.filter(p=>{const r=settings().notes?.[p.id];return r&&[r.nick,r.tags].join(' ').toLowerCase().includes(q.trim().toLowerCase())})
 },searched:text=>{
  if(!text.trim())return
  settings().searches=[text.trim().slice(0,100),...(settings().searches||[]).filter(x=>x!==text.trim())].slice(0,30);save()
 },clear:()=>{trail.length=0;geo.reset();mini?.close();update()}}
}
