import {dist,inside,perimeterOf,edges,approach,local,gps,turns,length,snap,available,clearLine} from './route.mjs'
import {along} from '../maps/outdoor/walk.mjs'
import {routeGPX} from './field.mjs'

export function gpsSummary(points){
 const samples=points.filter(x=>Number.isFinite(x.accuracy))
 const weak=samples.filter(x=>x.accuracy>25)
 const cells=new Map()
 for(const {p} of weak){
  const key=p.map(v=>Math.round(v/30)).join(',')
  cells.set(key,(cells.get(key)||0)+1)
 }
 const mean=samples.reduce((a,x)=>a+x.accuracy,0)/(samples.length||1)
 const spread=Math.sqrt(samples.reduce((a,x)=>a+(x.accuracy-mean)**2,0)/(samples.length||1))
 return {score:samples.length?Math.max(0,Math.round(100-mean-1.5*spread)):null,weak:[...cells].filter(([,n])=>n>=3).map(([k,n])=>({p:k.split(',').map(x=>30*+x),n}))}
}
export function parseTrack(text,data){
 if(text.length>2500000)throw Error('Select a smaller track.')
 const obj=new DOMParser().parseFromString(text,'application/xml')
 const nodes=[...obj.querySelectorAll('trkpt,rtept')]
 if(obj.querySelector('parsererror')||nodes.length<2||nodes.length>5000)throw Error('Select a GPX track with 2–5,000 points.')
 return nodes.map(n=>{
  const p=local(+n.getAttribute('lat'),+n.getAttribute('lon'))
  if(!inside(p,perimeterOf(data)))throw Error('Track contains points outside campus.')
  return {p}
 })
}
export function outdoor(ctx){
 const {api,pages,actions,user,save,at,sel,field,picker,note,check,btn,open,close,notice,download,diagram,schematic,$,pref}=ctx
 const {s,data,places,state,esc,name,map}=api
 const trail=api.field.state.trail
 let samples=[],imported=[],previous,zone=null,edge=null,near=null,lastSample=0,stopped=0,run=null,checkpointList=[],paused=false,lastBuzz=false,leaving=0
 const anchor=p=>approach(p,edges(data.lines)).point
 const message=document.createElement('div');message.id='nudge13';message.hidden=true;message.setAttribute('role','status')
 const hud=document.createElement('section');hud.id='hud13';hud.hidden=true
 hud.innerHTML='<canvas id="inset13" width="360" height="210" aria-label="Live route overview"></canvas><div><b id="arrow13"></b><span id="land13"></span><button id="mark13">Add checkpoint</button></div>'
 document.body.append(message,hud)
 const inform=text=>{message.textContent=text;message.hidden=false;clearTimeout(leaving);leaving=setTimeout(()=>message.hidden=true,5500)}
 function update(){
  s.v13=pref()
  $('turn').setAttribute('aria-live',pref().reader?'polite':'off')
  $('turn').setAttribute('aria-atomic','true')
  document.body.classList.toggle('reader13',!!pref().reader)
 }
 function boundary(p,accuracy){
  if(!pref().boundary||accuracy>20)return
  const ring=perimeterOf(data)
  if(snap(p,edges([[...ring,ring[0]]])).d<accuracy)return
  const b=inside(p,ring)
  if(edge!==null&&b!==edge)inform(b?'Entering campus':'Leaving campus')
  edge=b
 }
 function forget(){
  samples=[];imported=[];previous=zone=edge=near=run=null;checkpointList=[];lastSample=stopped=0;message.hidden=hud.hidden=true
  trail.length=0
 }
 function expire(){
  const ttl=(pref().expiry||30)*60000
  const cutoff=Date.now()-ttl
  while(samples.length&&samples[0].time<cutoff)samples.shift()
  if(pref().record)while(trail.length&&trail[0].time<cutoff)trail.shift()
  if(previous?.time<cutoff)previous=null
  if(imported.length&&imported[0].loaded<cutoff)imported=[]
  if(checkpointList.some(x=>x.sourceTime<cutoff)){
   checkpointList=checkpointList.filter(x=>x.sourceTime==null||x.sourceTime>=cutoff)
   $('returns')?.remove()
  }
  if(run&&Date.now()-run.start>ttl&&!state().active)run=null
 }
 setInterval(expire,15000)
 function observe(p,time,accuracy){
  const o=pref(),delta=previous?(time-previous.time)/1000:0
  if(delta<0)return
  const d=previous?dist(p,previous.p):0
  const ok=previous&&delta>0&&delta<30&&accuracy<=25&&previous.accuracy<=25&&d/delta<20
  const speed=ok?d/delta:0
  if(o.record&&time-lastSample>=(o.interval||1)*1000){
   samples.push({p,time,accuracy,speed});lastSample=time
   if(samples.length>5000)samples.shift()
  }
  if(accuracy<=20){
   if(o.fence&&at(o.fence)){
    const gap=dist(p,anchor(at(o.fence))),r=o.radius||35
    if(Math.abs(gap-r)>accuracy){
     const now=gap<r
     if(zone!==now&&(now||zone!==null))inform((now?'Entered ':'Left ')+name(at(o.fence))+' zone')
     zone=now
    }
   }
   if(o.proximity){
    const b=places.filter(x=>x.kind==='building').map(x=>[x,dist(p,anchor(x))]).sort((a,b)=>a[1]-b[1])[0]
    if(b[1]<23&&b[0].id!==near){inform('Nearby · '+name(b[0]));near=b[0].id}
    if(b[1]>35)near=null
   }
  }
  if(run&&state().active&&!s.paused){
   if(ok){
    if(speed>.45&&clearLine(previous.p,p,data))run.metres+=d
    if(speed<.45){
     stopped+=delta
     if(stopped>20&&!paused){paused=true;run.breaks++;if(o.assist)inform('Walking break detected')}
     if(paused)run.rest+=delta
    }else{stopped=0;paused=false}
   }
   if(o.tilt&&state().view3&&ok&&!s.reduced)api.twin()?.speedTilt(speed)
   if(accuracy<=15&&s.dest){
    const gap=dist(p,s.path?.at(-1)||anchor(s.dest))
    if(gap<25&&!lastBuzz&&o.pulse){navigator.vibrate?.([90,70,90,70,260]);lastBuzz=true}
    if(gap>40)lastBuzz=false
   }
   for(const item of checkpointList)if(!item.done&&accuracy<=12&&dist(item.p,p)<12&&clearLine(p,item.p,data)){
    item.done=true;inform('Checkpoint reached · '+item.label)
   }
  }
  previous={p,time,accuracy};expire()
 }
 function start(){
  run={start:Date.now(),metres:0,breaks:0,rest:0,mode:state().mode,target:s.dest?.id,detours:0}
  stopped=0;paused=lastBuzz=false
  for(const item of checkpointList)item.done=false
 }
 function finish(){
  // A recalculation may resume the same session before this turn ends.
  const ended=run
  queueMicrotask(()=>{if(run===ended&&!state().active)summary()})
 }
 function summary(){
  if(!run||run.end)return
  run.end=Date.now()
  run.points=checkpointList.filter(x=>x.done).length
  if(pref().assist)inform('Session · '+Math.round(run.metres)+' m · '+run.breaks+' breaks')
 }
 function off(){
  if(run)run.detours++
  if(pref().assist)inform('Route changed · check the next junction or choose a manual start in Directions.')
 }
 function step(done,next){
  const o=pref()
  hud.hidden=!o.assist||!state().active||s.paused||!s.path
  if(hud.hidden)return
  const pos=along(s.path,done),n=next?.[0]??length(s.path),dest=along(s.path,n),gap=Math.max(0,n-done)
  const canvas=$('inset13'),pen=canvas.getContext('2d')
  const zoom=gap<45?2.25:.87
  const xy=p=>[180+(p[0]-pos[0])*zoom,105+(p[1]-pos[1])*zoom]
  pen.fillStyle='#e0f2eb';pen.fillRect(0,0,360,210)
  function line(a,col,w){pen.beginPath();for(const p of a)pen.lineTo(...xy(p));pen.strokeStyle=col;pen.lineWidth=w;pen.lineJoin='round';pen.stroke()}
  for(const path of data.lines)line(path,'#9db2b8',6)
  line(s.path,'white',13);line(s.path,'#0067c9',8)
  for(const [pt,r,color] of [[dest,8,'#d97c18'],[pos,10,'#004242']]){pen.beginPath();pen.arc(...xy(pt),r,0,7);pen.fillStyle=color;pen.fill()}
  const nearest=places.map(x=>[x,dist(dest,anchor(x))]).sort((a,b)=>a[1]-b[1])[0]
  $('arrow13').textContent=({Left:'↰',Right:'↱','Park and walk':'P → 🚶'}[next?.[1]]||'↑')+' '+Math.round(gap)+' m'
  $('land13').textContent='Near '+name(nearest[0])
  if(o.reader)hud.setAttribute('aria-label',$('arrow13').textContent+' '+$('land13').textContent)
 }
 function addPoint(p,label){if(!p)return;checkpointList.push({p:[...p],label,done:false});inform('Added · '+label)}
 $('mark13').onclick=()=>{if(s.path)addPoint(along(s.path,Math.min(length(s.path),state().progress+50)),'Next 50 m')}
 function ret(pt){
  if(!pt)return notice('A saved point is required.')
  close();api.pinAt(pt)
 }
 const format=p=>gps(p).map(v=>v.toFixed(6)).join(', ')
 pages.field13=c=>{
  expire()
  const o=pref(),g=gpsSummary(samples)
  const pt=s.loc||samples.at(-1)?.p
  c.innerHTML=note('Use 2D or 3D guidance for the live inset. Alerts require this page open and GPS enabled.')+btn('gpsOn','Enable GPS')+
   check('assist','Mini-map, junction previews and break alerts',o.assist)+check('pulse','Vibrate near destination',o.pulse)+check('tilt','Tilt 3D camera with speed',o.tilt)+check('adaptive','Adaptive voice cues',o.adaptive)+
   field('arrival13','Arrival radius · 3–15 metres',o.arrival||5,'number')+
   check('proximity','Building alerts',o.proximity)+check('boundary','Campus entry and exit alerts',o.boundary)+
   sel('fence',[[0,'Off'],...places.map(p=>[p.id,name(p)])],o.fence||0,'Personal zone')+field('radius','Zone radius · 20–250 m',o.radius||40,'number')+
   check('record','Record location samples in memory',o.record)+sel('interval',[[1,'1 second'],[5,'5 seconds'],[15,'15 seconds']],o.interval||1,'Minimum recording interval')+
   sel('expiry',[[5,'5 min'],[30,'30 min'],[120,'2 hours']],o.expiry||30,'Erase samples after')+
   note('The browser controls hardware sampling. Recording is separate from the location trail. Exported files contain coordinates.')+btn('apply13','Save alerts and privacy','primary')+
   '<h3>GPS history</h3>'+note(samples.length+' fixes · stability '+(g.score==null?'—':g.score+'/100')+' · lower accuracy and higher variation reduce the score.')+
   '<canvas id="quality13" width="620" height="200"></canvas>'+note('Blue · accuracy radius in m. Gold · speed in km/h. Each line uses its own scale.')+
   note('Possible weak areas · at least three fixes worse than 25 m')+g.weak.map(q=>note(format(q.p)+' · '+q.n+' samples')).join('')+
   btn('trackOut','Export GPX')+'<label>Import GPX<input id="importTrack" type="file" accept=".gpx"></label>'+diagram+
   btn('rewind13','Reverse breadcrumbs')+btn('back13','Route to last recorded point')+btn('clear13','Clear GPS history')+
   '<h3>Coordinates</h3>'+note(pt?format(pt):'No current reading')+btn('copy13','Copy coordinates')+
   field('lat13','Latitude',pt?gps(pt)[0].toFixed(7):'')+field('lon13','Longitude',pt?gps(pt)[1].toFixed(7):'')+
   btn('local13','Convert to campus metres')+field('east13','East · metres')+field('south13','South · metres')+btn('geo13','Convert to GPS')+btn('pin13','Navigate to coordinates')+
   '<h3>Trip checkpoints</h3>'+picker('check13',8)+btn('add13','Add checkpoint')+btn('erase13','Clear checkpoints')+
   checkpointList.map(x=>note((x.done?'✓ ':'○ ')+x.label)).join('')+
   '<h3>Latest live trip</h3>'+note(run?Math.round(run.metres)+' m · '+Math.round(((run.end||Date.now())-run.start)/1000)+' s · '+run.breaks+' breaks · '+Math.round(run.rest)+' s resting · '+run.detours+' reroutes · '+checkpointList.filter(x=>x.done).length+' checkpoints':'Start a live trip for a summary.')
  const pen=$('quality13').getContext('2d')
  for(const [k,color] of [['accuracy','#6bbdff'],['speed','#ffd75c']]){
   const a=samples.slice(-180).map(t=>t[k]*(k==='speed'?3.6:1)),max=Math.max(1,...a)
   pen.strokeStyle=pen.fillStyle=color;pen.lineWidth=3;pen.beginPath()
   a.forEach((v,i)=>pen.lineTo(15+590*i/Math.max(1,a.length-1),185-138*v/max));pen.stroke()
   pen.font='18px system-ui';pen.fillText(k+' max '+max.toFixed(1),k==='speed'?330:14,26)
  }
  const paint=()=>{const seq=imported.length?imported:samples;schematic($('scheme'),seq.length>1?[seq.map(x=>x.p)]:[],seq.at(-1)?.p)}
  paint()
  $('importTrack').onchange=async e=>{
   try{const file=e.target.files[0];if(!file||file.size>2500000)throw Error('Use a GPX below 2.5 MB.');imported=parseTrack(await file.text(),data);for(const item of imported)item.loaded=Date.now();paint();notice(imported.length+' points loaded')}catch(e){notice(e.message)}
  }
 }
 actions.apply13=()=>{
  const o=pref()
  for(const k of ['assist','pulse','tilt','adaptive','record','proximity','boundary'])o[k]=$(k).checked
  for(const k of ['interval','expiry','fence'])o[k]=+$(k).value
  o.radius=Math.max(20,Math.min(250,+$('radius').value||40));o.arrival=Math.max(3,Math.min(15,+$('arrival13').value||5))
  if(!o.record)samples=[]
  zone=edge=null;save();update();expire();open('field13');notice('Saved')
 }
 actions.add13=()=>{const p=at($('check13').value);addPoint(anchor(p),name(p));open('field13')}
 actions.erase13=()=>{checkpointList=[];open('field13')}
 actions.clear13=()=>{forget();open('field13');map.draw()}
 actions.trackOut=()=>{if(samples.length<2)throw Error('Record at least two points.');download('SIET-track.gpx',routeGPX(samples.map(t=>t.p)),'application/gpx+xml')}
 actions.copy13=async()=>{const pt=s.loc||samples.at(-1)?.p;if(!pt)throw Error('No reading');await navigator.clipboard.writeText(format(pt));notice('Copied')}
 const point=()=>{const p=local(+$('lat13').value,+$('lon13').value);if(!inside(p,perimeterOf(data)))throw Error('Outside campus');return p}
 actions.local13=()=>{const [x,y]=point();$('east13').value=x.toFixed(2);$('south13').value=y.toFixed(2)}
 actions.geo13=()=>{const p=[+$('east13').value,+$('south13').value];if(!inside(p,perimeterOf(data)))throw Error('Outside campus');const [lat,lon]=gps(p);$('lat13').value=lat.toFixed(7);$('lon13').value=lon.toFixed(7)}
 actions.pin13=()=>ret(point())
 actions.back13=()=>ret(samples.at(-1)?.p)
 actions.rewind13=()=>{
  const seq=(imported.length?imported:samples).slice().reverse()
  if(seq.length<2)throw Error('Record or import a trail first.')
  schematic($('scheme'),[seq.map(x=>x.p)],seq[0].p)
  checkpointList=seq.filter((_,i)=>i>0&&(i===seq.length-1||i%Math.ceil(seq.length/12)===0)).map((q,i)=>({p:q.p,sourceTime:q.loaded??q.time,label:'Return '+(i+1),done:false}))
  $('returns')?.remove()
  $('scheme').insertAdjacentHTML('afterend','<div id="returns">'+checkpointList.map((x,i)=>btn('crumb:'+i,x.label+' · '+format(x.p))).join('')+'</div>')
  notice('Select a return point. Routes recalculate on mapped paths only.')
 }
 actions.crumb=i=>ret(checkpointList[i].p)
 update()
 return {observe,boundary,step,start,finish,off,forget,update}
}
