import {length,dist} from '../navigation/route.mjs'
import {nextEntry,readCalendar,calendarText} from './planner.mjs'

export function extendTools(ctx){
 const {api,pages,actions,at,btn,field,sel,picker,list,note,notice,download,open,close,qr,shareText,apply,freshPoint,user,guest,save,clean}=ctx
 const {s,places,esc,name,state,monitor}=api
 const $=id=>document.getElementById(id)
 const stats=()=>user().activity??={days:{},picks:{},visits:{},deviations:[]}
 const prefs=()=>user().prefs
 const check=(id,label,val)=>'<label><input type="checkbox" id="'+id+'" '+(val?'checked':'')+'> '+label+'</label>'
 const enhance=(key,fn)=>{
  const previous=pages[key]
  pages[key]=c=>{previous(c);fn(c)}
 }
 const modes=['walk','car','bike','cycle','chair']
 const origin=()=>state().origin?.id>0?state().origin.id:32
 const target=()=>s.dest?.id>0?s.dest.id:8
 const rank=key=>places.filter(p=>stats()[key][p.id]).sort((a,b)=>stats()[key][b.id]-stats()[key][a.id])
 const walk=(a,b)=>{const path=a&&api.runTrip(a,b).paths[0];return path?length(path):Infinity}
 pages.display=c=>{
  c.innerHTML=note('Vehicles and walkers are simulations. Motion pauses with battery saver or reduced motion.')+
   btn('panorama','Campus flyover','primary')+btn('homeView','End flyover')+
   check('motion','Water and foliage',s.motion)+check('traffic','Simulated traffic and pedestrians',s.traffic)+
   check('noRoof','Open roofs',s.noRoof)+check('fade','Transparent buildings on routes',s.fade)+btn('visual','Apply in 3D')+btn('look','Daylight')
 }
 actions.visual=()=>{
  for(const k of ['motion','traffic','noRoof','fade'])prefs()[k]=$(k).checked
  save();apply()
  if($('view').hidden)return notice('3D requires WebGL')
  close();api.view(true)
 }
 actions.panorama=()=>{if(!api.fly())return notice('Enable WebGL and turn off reduced motion.');close()}
 actions.homeView=()=>{api.map.home();close()}
 pages.pinMap=c=>{c.innerHTML=note('Choose a spot within 20 m of a clear path. The pin snaps to the walking network.')+btn('putPin','Pick on map','primary')}
 actions.putPin=()=>{close();api.pin()}
 pages.signals=c=>{
  c.innerHTML='<div class="card" id="signalReadout" role="status"></div>'+btn('gpsOn','Enable GPS')+
   check('stayAwake','Keep screen awake during navigation',s.stayAwake)+
   check('autoZoom','Zoom near turns',s.autoZoom)+btn('navPrefs','Save')+
   '<h3>Route deviations</h3>'+stats().deviations.filter(x=>at(x.id)).map(x=>note(new Date(x.time).toLocaleString()+' · '+name(at(x.id))+' · '+x.gap+' m')).join('')+btn('clearLog','Clear deviations')
  const refresh=()=>{
   if(!$('signalReadout'))return
   const {watch,lastFix}=state(),age=Math.floor((Date.now()-lastFix)/1000)
   const reading=watch==null?'GPS off':!s.position?'Waiting for GPS':age>25?'Stale':s.accuracy<=8?'Good':s.accuracy<=25?'Fair':'Weak'
   $('signalReadout').innerHTML='<strong>'+reading+'</strong>'+(s.position?' · ±'+Math.ceil(s.accuracy)+' m · '+Math.max(age,0)+' s':'')+note('Based on reported accuracy and age, not radio strength.')+note(monitor.awake?'Screen lock active':navigator.wakeLock?'Screen lock available':'Screen lock unavailable')
  }
  refresh();let timer=setInterval(refresh,1000);clean(()=>clearInterval(timer))
 }
 actions.navPrefs=()=>{
  for(const k of ['autoZoom','stayAwake'])prefs()[k]=$(k).checked
  save();apply();monitor.lock(state().active&&!s.paused&&state().from==='gps'&&s.stayAwake);notice('Saved')
 }
 actions.clearLog=()=>{stats().deviations=[];save();open('signals')}
 pages.insights=c=>{
  const log=stats(),visited=rank('visits'),opened=rank('picks')
  c.innerHTML='<div class="card"><b>'+visited.length+' / '+places.length+'</b> · Destinations reached<progress value="'+visited.length+'" max="'+places.length+'"></progress></div>'+
   note('Estimated walking speed')+note((monitor.pace()*.06).toFixed(1)+' km/h · '+(log.pace?'Personal estimate':'Default pace'))+
   '<h3>Walking by day</h3>'+note('Estimated from GPS during active walking trips only.')+
   (Object.entries(log.days).sort().reverse().map(([day,m])=>note(day+' · '+m+' m')).join('')||note('No walks recorded'))+
   '<h3>Frequent arrivals</h3>'+list(visited,p=>' × '+log.visits[p.id])+
   '<h3>Most opened</h3>'+list(opened.slice(0,5),p=>' × '+log.picks[p.id])+btn('clearActivity','Reset activity')
 }
 actions.clearActivity=()=>{if(confirm(api.t('Clear local activity and learned pace?'))){delete user().activity;if(user().suite)user().suite.visits=[];api.field.state.trail.length=0;save();open('insights')}}
 const folders=()=>user().folders??=[]
 enhance('saved',c=>{
  c.insertAdjacentHTML('beforeend','<h3>Folders</h3>'+field('folderName','New folder')+btn('makeFolder','Create')+
   folders().map((folder,i)=>'<details><summary>'+esc(folder.label)+' · '+folder.ids.length+'</summary>'+list(folder.ids.map(at).filter(Boolean))+picker('inFolder'+i,target(),'Place')+btn('folderAdd:'+i,'Add')+btn('folderDrop:'+i,'Remove')+btn('folderDelete:'+i,'Delete folder')+'</details>').join(''))
 })
 actions.makeFolder=()=>{
  const label=$('folderName').value.trim()
  if(!label||folders().some(f=>f.label===label))throw Error('Enter a unique name')
  folders().push({label,ids:[]});save();open('saved')
 }
 for(const act of ['folderAdd','folderDrop','folderDelete'])actions[act]=i=>{
  const f=folders()[i],id=+$('inFolder'+i).value
  if(act==='folderDelete'){if(!confirm(api.t('Delete folder?')))return;folders().splice(i,1)}
  else if(act==='folderDrop')f.ids=f.ids.filter(x=>x!==id)
  else if(!f.ids.includes(id)){f.ids.push(id);if(!user().favs.includes(id))user().favs.push(id)}
  save();open('saved')
 }
 pages.near=c=>{
  c.innerHTML=sel('around',[['gps','My GPS'],...places.map(p=>[p.id,name(p)])],freshPoint()?'gps':target(),'Walking from')+
   '<div class="filterGrid">'+sel('walkingLimit',[[0,'Any time'],...[2,5,10,15].map(x=>[x,x+' min'])],0,'Walking time')+
   sel('kindFilter',[['','All places'],...[...new Set(places.map(p=>p.kind))].map(x=>[x,x])],'','Category')+'</div>'+
   sel('distanceType',[['walk','Walking distance'],['direct','Straight-line distance']],'walk')+check('photoOnly','With photos',false)+check('favOnly','Favourites only',false)+
   '<div id="nearList" aria-live="polite"></div>'
  let serial=0
  async function show(){
   const token=++serial,from=$('around').value==='gps'?freshPoint():at($('around').value)
   const dest=$('nearList'),limit=+$('walkingLimit').value
   if(!from){dest.innerHTML=note('Select a start or wait for GPS')+btn('gpsOn','Enable GPS');return}
   dest.textContent='Calculating…'
   const found=[]
   const direct=$('distanceType').value==='direct',kind=$('kindFilter').value
   const photos=$('photoOnly').checked,saved=$('favOnly').checked
   $('walkingLimit').disabled=direct
   for(const p of places){
    if(!dest.isConnected||token!==serial)return
    if(p.id===from.id||kind&&p.kind!==kind||photos&&!p.photos.length||saved&&!user().favs.includes(p.id))continue
    const m=direct?dist(Array.isArray(from)?from:ctx.point(from),ctx.point(p)):walk(from,p),minutes=Math.ceil(m/monitor.pace())
    if(isFinite(m)&&(direct||!limit||minutes<=limit))found.push({p,m,minutes})
    if(found.length%3===0)await new Promise(r=>{setTimeout(r,0)})
   }
   if(!dest.isConnected||token!==serial)return
   dest.innerHTML=found.sort((a,b)=>a.m-b.m).map(({p,m,minutes})=>btn('nearGo:'+p.id,name(p)+' · '+Math.round(m)+' m'+(direct?'':' · '+minutes+' min'),'item')).join('')||note('No results')
  }
  c.onchange=show;show()
 }
 actions.nearGo=id=>{
  const a=$('around').value;close()
  if(a==='gps'){api.liveRoute(at(id),'walk')}else api.manual(at(a),at(id))
 }
 enhance('ask',c=>{
  const suggestions=[...new Set([...user().schedule.map(x=>at(x.place)),...user().favs.map(at),...rank('visits'),...rank('picks')])].filter(Boolean).slice(0,5)
  c.insertAdjacentHTML('beforeend',note('Try “from Engineering to Hospital”')+(suggestions.length?'<h3>Suggested for you</h3>'+list(suggestions):''))
 })
 function routeHash(hash){
  const q=new URLSearchParams(hash)
  if(!q.has('route'))return false
  const [a,b,mode]=q.get('route').split(',')
  if(!at(b)||a!=='gps'&&!at(a)||!modes.includes(mode))return false
  close()
  if(a==='gps'){api.liveRoute(at(b),mode)}
  else api.manual(at(a),at(b),mode)
  return true
 }
 const webURL=()=>['https:','http:'].includes(location.protocol)||!api.pack?location.origin+location.pathname:'https://gnanun.github.io/siet-campus-atlas/'
 pages.shareRoute=c=>{
  c.innerHTML=sel('sendA',[['gps','Recipient GPS'],...places.map(p=>[p.id,name(p)])],state().from==='gps'?'gps':origin(),'From')+picker('sendB',target(),'To')+
   sel('sendMode',modes.map(m=>[m,m==='chair'?'Wheelchair · unverified':m]),state().mode,'Travel mode')+
   '<div class="pair"><canvas id="qr" aria-label="Route QR"></canvas><div><a id="routeLink"></a><br>'+btn('passRoute','Share')+btn('saveRouteQR','Save QR')+'</div></div>'+note('The route link never includes your GPS coordinates.')
  function show(){
   const href=webURL()+'#route='+[$('sendA').value,$('sendB').value,$('sendMode').value].join(',')
   $('routeLink').href=href;$('routeLink').textContent=href;qr(href)
  }
  c.onchange=show;show()
 }
 actions.passRoute=()=>shareText($('routeLink').href)
 actions.saveRouteQR=()=>{const a=document.createElement('a');a.download='SIET-route.png';a.href=$('qr').toDataURL();a.click()}
 enhance('student',c=>{
  c.insertAdjacentHTML('beforeend','<h3>Departure reminders</h3>'+note('Reminders appear while the page is open. Walking times use the selected origin.')+
   picker('leaveFrom',prefs().leaveFrom||origin(),'Walking from')+field('buffer','Extra minutes',prefs().buffer??5,'number')+
   check('remind','Remind me when to leave',prefs().remind)+btn('reminders','Save reminders')+
   '<h3>Calendar</h3>'+btn('ics','Export calendar')+'<label>Import calendar<input type="file" id="calendarFile" accept=".ics,text/calendar"></label>'+note('Match the venue to a campus name. Supports single and weekly events.'))
  $('calendarFile').onchange=async e=>{
   try{
    const f=e.target.files[0];if(!f)return
    if(f.size>1000000)throw Error('File too large')
    const {events,skipped}=readCalendar(await f.text(),places)
    if(!c.isConnected)return
    const count=user().schedule.length
    for(const x of events)if(!user().schedule.some(y=>x.title===y.title&&x.place===y.place&&x.date===y.date))user().schedule.push(x)
    save();open('student');notice('Imported '+(user().schedule.length-count)+' · Skipped '+skipped)
   }catch(err){notice(err.message)}
  }
 })
 actions.ics=()=>download('SIET.ics',calendarText(user().schedule,at),'text/calendar')
 actions.reminders=()=>{
  Object.assign(prefs(),{remind:$('remind').checked,buffer:Math.min(120,Math.max(0,+$('buffer').value)),leaveFrom:+$('leaveFrom').value})
  save();notice('Saved');remind()
 }
 const notified=new Set()
 function remind(){
  if(!prefs().remind||document.hidden)return
  const now=Date.now()
  for(const x of user().schedule){
   const d=+nextEntry(x),id=d+'-'+x.place
   if(!at(x.place)||d<=now||d-now>3*3600000||notified.has(id))continue
   const distance=walk(at(prefs().leaveFrom),at(x.place))
   if(!isFinite(distance)||now<d-(Math.ceil(distance/monitor.pace())+prefs().buffer)*60000)continue
   notified.add(id)
   const bar=$('depart');bar.hidden=false;bar.querySelector('button').textContent='Time to leave · '+x.title+' → '+name(at(x.place))
   bar.querySelector('button').onclick=()=>{bar.hidden=true;close();api.manual(at(prefs().leaveFrom),at(x.place))}
   bar.lastElementChild.onclick=()=>bar.hidden=true
   return
  }
 }
 setInterval(remind,30000);setTimeout(remind,1200)
 pages.backup=c=>{
  c.innerHTML=note(s.offlineStatus||'Use the HTTPS website to enable offline access.')+
    btn('install','Install app')+btn('update','Check for updates')+'<h3>Preferences</h3>'+
    note('Includes language, map, display and navigation preferences. Excludes GPS, reports, contacts and schedules.')+
    btn('exportPrefs','Back up settings')+'<label>Restore settings<input type="file" id="restorePrefs" accept=".json"></label>'
  $('restorePrefs').onchange=async e=>{
   try{
    const f=e.target.files[0];if(!f||f.size>20000||guest())throw Error('Use your profile and a settings backup.')
    const obj=JSON.parse(await f.text())
    if(obj.format!=='SIET-settings-1'||!obj.display||!obj.prefs)throw Error('Invalid backup')
    const clean=(o,keys)=>Object.fromEntries(keys.filter(k=>typeof o[k]==='boolean').map(k=>[k,o[k]]))
    const p=clean(obj.prefs,['buzz','smooth','eco','autoZoom','landmarks','motion','noRoof','fade','traffic','stayAwake'])
    for(const [k,v] of Object.entries({theme:['light','dark'],palette:['classic','forest','coast','sand'],sky:['day','night','sunrise','sunset','auto']}))if(v.includes(obj.prefs[k]))p[k]=obj.prefs[k]
    const d=clean(obj.display,['kn','hi','heading','voice','large','contrast','reduced'])
    d.hidden=Array.isArray(obj.display.hidden)?obj.display.hidden.filter(k=>typeof k==='string'):[]
    if(!confirm(api.t('Restore preferences and reload?')))return
    localStorage.setItem(api.settingsKey,JSON.stringify(d));Object.assign(prefs(),p);save();location.reload()
   }catch(err){notice(err.message)}
  }
 }
 actions.install=async()=>notice(await s.install?.()||'Use your browser menu to install or add to Home Screen.')
 actions.update=async()=>{if(s.checkUpdate)await s.checkUpdate();notice(s.offlineStatus||'Open the HTTPS site')}
 actions.exportPrefs=()=>{
  const {leaveFrom,buffer,remind,...settings}=prefs()
  download('SIET-settings.json',JSON.stringify({format:'SIET-settings-1',prefs:settings,display:JSON.parse(localStorage.getItem(api.settingsKey)||'{}')}))
 }
 return {stats,routeHash}
}
