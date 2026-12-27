import {center,dist,snap,edges,turns,length,routes,inside,available,clearLine} from './route.mjs'
import {along} from '../maps/outdoor/walk.mjs'
import {chart} from './desk.mjs'

export function shortestTour(matrix){
 const n=matrix.length
 if(n>9||n<2)return []
 const memo=new Map()
 function visit(i,mask){
  if(!mask)return {cost:matrix[i][0],order:[0]}
  const key=mask*n+i
  if(memo.has(key))return memo.get(key)
  let best={cost:Infinity,order:[]}
  for(let j=1;j<n;j++)if(mask&(1<<j)){
   const rest=visit(j,mask^(1<<j)),cost=matrix[i][j]+rest.cost
   if(cost<best.cost)best={cost,order:[j,...rest.order]}
  }
  memo.set(key,best);return best
 }
 const result=visit(0,(1<<n)-2)
 return Number.isFinite(result.cost)?[0,...result.order]:[]
}
const m=d=>Number.isFinite(d)?Math.round(d)+' m':'Unavailable'
export function overlap(path,other){
 const seg=edges([other]),delta=[]
 let common=0
 for(const [a,b] of edges([path])){
  const count=Math.ceil(dist(a,b)/2)
  for(let i=0;i<count;i++){
   const pt=t=>a.map((v,k)=>v+(b[k]-v)*t/count)
   if(snap(pt(i+.5),seg).d<.4)common+=dist(a,b)/count
   else delta.push([pt(i),pt(i+1)])
  }
 }
 return {common,delta}
}
export function walkPlan(data,from,to,strict,style='short',via=null){
 const marks=data.places.filter(p=>p.photos?.length&&!p.restricted).map(center)
 const paved=(p,k)=>data.surfaces[k].some(([outline,...holes])=>inside(p,outline)&&!holes.some(h=>inside(p,h)))
 const costs=new Map()
 const weight=(a,b)=>{
  const d=dist(a,b)
  if(style==='short'||!d)return d
  const key=a+'|'+b
  if(costs.has(key))return costs.get(key)
  const p=a.map((v,i)=>(v+b[i])/2)
  let cost=d
  if(style==='wide'){
   const r=[(b[1]-a[1])/d,(a[0]-b[0])/d]
   let width=0
   for(const side of [-1,1])for(let i=.5;i<=8;i+=.5){
    const q=p.map((v,j)=>v+r[j]*i*side)
    if(!paved(q,'road')&&!paved(q,'paths'))break
    width+=.5
   }
   cost*=1+6/(1+width)
  }else if(style==='quiet'){
   const road=paved(p,'road')
   cost+=road?d*.45:0
   if(paved(a,'road')!==paved(b,'road'))cost+=50
  }else if(style==='landmarks')cost*=1+Math.min(1,Math.min(...marks.map(q=>dist(q,p)))/65)
  costs.set(key,cost);return cost
 }
 const leg=(a,b)=>routes(data,a,b,strict,'walk',weight).paths
 if(!via)return leg(from,to)
 const one=leg(from,via)[0],two=leg(via,to)[0]
 return one&&two?[[...one.slice(0,-1),...two]]:[]
}
export function journeys17(ctx){
 const {api,$,at,button:b,picker,sel,close,show,pages,actions,options,save,user,toast,shareText}=ctx
 const {data,s,places,name,esc,state,photoURL}=api
 const gates=places.filter(p=>p.kind==='gate')
 const label=p=>esc(name(p))
 const go=(a,z)=>{close();api.manual(a,z,'walk')}
 const point=p=>center(p)
 let list=[32,8],a=32,z=8,style='short',via=null,playing,goal=1000
 const path=(a,b)=>api.runTrip(a,b).paths[0]
 const distance=(a,b)=>{const p=path(a,b);return p?length(p):Infinity}
 function shareable(){return 'https://gnanun.github.io/siet-campus-atlas/#walk17='+list.join(',')}
 pages.journeys17=['Build a walk',c=>{
  const stops=list.map(at)
  const paths=stops.slice(1).map((p,i)=>path(stops[i],p))
  const total=paths.every(Boolean)?paths.reduce((n,p)=>n+length(p),0):Infinity
  const checked=options().walk17?.[list.join(',')]||[]
  c.innerHTML='<div class="row17">'+b('compare17','Route preferences')+b('doors17','Gate finder')+b('tool:drive','Parking')+'</div><div class="grid16"><section><h3>Walking itinerary</h3>'+stops.map((p,i)=>'<div class="row17"><input type="checkbox" aria-label="Reached '+label(p)+'" data-stop17="'+i+'" '+(checked.includes(i)?'checked':'')+'><b>'+label(p)+'</b>'+(i?'<button data-leg17="'+i+'" '+(!paths[i-1]?'disabled':'')+'>'+m(paths[i-1]?length(paths[i-1]):Infinity)+' ↗</button>':'')+'<button aria-label="Remove stop" data-drop17="'+i+'">×</button></div>').join('')+
  picker('add17',3,'Destination')+'<div class="row17"><button id="append17">Add stop</button><button id="loop17">Optimise round trip</button><button id="car17">Return to parking</button></div><p id="notice17" role="status"></p></section><section><canvas id="itinerary17" width="700" height="410"></canvas><p><b>'+m(total)+'</b> · '+(Number.isFinite(total)?Math.ceil(total/75)+' min at 75 m/min':'Check closed paths')+'</p><label>Walking challenge (metres)<input type="number" min="100" max="5000" step="100" id="goal17" value="'+goal+'"></label><label>Time budget (minutes)<input type="number" id="budget17" min="1" max="120" value="20"></label><div class="row17"><button id="generate17">Find loop near goal</button><button id="timed17">Fit time budget</button></div><progress max="'+goal+'" value="'+Math.min(goal,paths.reduce((n,p,i)=>n+(p&&checked.includes(i+1)?length(p):0),0))+'"></progress><p>Tick stops to track your challenge. The time estimate excludes breaks.</p></section></div>'+
  (list.length>1?'<label>Share named stops<input id="url17" readonly value="'+esc(shareable())+'"></label><button id="share17">Share itinerary</button>':'')
  const v=chart($('itinerary17'),data)
  paths.forEach((p,i)=>{if(p)v.line(p,['#156bc4','#008061','#8546ad'][i%3],6)})
  stops.forEach(p=>v.dot(point(p),'#0a3d50',8))
  const note=t=>$('notice17').textContent=t
  const refresh=()=>show('journeys17')
  if($('share17'))$('share17').onclick=()=>shareText(shareable()).catch(()=>$('url17').select())
  c.onchange=e=>{
   if(e.target.id==='goal17'){goal=Math.max(100,Math.min(5000,+e.target.value));e.target.value=goal;c.querySelector('progress').max=goal}
   if(e.target.dataset.stop17!=null){
    const i=+e.target.dataset.stop17
    ;(options().walk17??={})[list.join(',')]=checked.includes(i)?checked.filter(j=>j!==i):[...checked,i]
    save();refresh()
   }
  }
  c.onclick=e=>{
   const {leg17,drop17}=e.target.dataset
   if(drop17!=null&&list.length>1){list.splice(+drop17,1);refresh()}
   if(leg17)go(stops[leg17-1],stops[leg17])
  }
  $('append17').onclick=()=>{const p=+$('add17').value;if(list.length>=10||p===list.at(-1))return note('Choose a different stop. Maximum 10 entries.');list.push(p);refresh()}
  $('car17').onclick=()=>{
   if(user().pin?.xy){
    const pin=user().pin.xy
    if(snap(pin,available(data,'walk',state().strict)).d>20||!path(stops.at(-1),pin))return note('Parking pin has no connected path. Choose campus parking instead.')
    close();api.startAt(stops.at(-1));api.pinAt(pin);return
   }
   if(list.at(-1)!==4&&list.length<10){list.push(4);refresh()}else note('Use up to 10 stops, ending at Parking.')
  }
  $('loop17').onclick=()=>{
   const ids=[...new Set(list)]
   if(ids.length<2||ids.length>9)return note('Pick two to nine unique stops.')
   const order=shortestTour(ids.map(x=>ids.map(y=>x===y?0:distance(at(x),at(y)))))
   if(!order.length)return note('No connected loop.')
   list=order.map(i=>ids[i]);refresh()
  }
  async function generate(time){
   const limit=time?Math.min(120,+$('budget17').value)*75:goal
   if(limit<75)return note('Enter a positive time budget.')
   const start=stops[0],others=places.filter(p=>p!==start)
   let best,score=Infinity
   $('generate17').disabled=$('timed17').disabled=true
   const costs=new Map()
   const d=(p,q)=>{const k=p.id+'-'+q.id;if(!costs.has(k))costs.set(k,distance(p,q));return costs.get(k)}
   for(let i=0;i<others.length;i++){
    note('Checking walking loops… '+(i+1)+' / '+others.length)
    await new Promise(r=>setTimeout(r,0))
    if(!c.isConnected||!ctx.dlg.open)return
    const p=others[i]
    const candidates=others.filter(x=>x!==p).sort((x,y)=>Math.abs(dist(center(start),center(x))+dist(center(p),center(x))+d(start,p)-limit)-Math.abs(dist(center(start),center(y))+dist(center(p),center(y))+d(start,p)-limit)).slice(0,4)
    for(const q of candidates){
     const cost=d(start,p)+d(p,q)+d(q,start)
     if(!Number.isFinite(cost)||time&&cost>limit)continue
     const diff=Math.abs(cost-limit)
     if(diff<score){score=diff;best=[start.id,p.id,q.id,start.id]}
    }
   }
   if(best){list=best;refresh()}else{note('No matching loop. Try a larger budget.');$('generate17').disabled=$('timed17').disabled=false}
  }
  $('generate17').onclick=()=>generate(false);$('timed17').onclick=()=>generate(true)
 }]
 const readLink=()=>{
  const ids=new URLSearchParams(location.hash.slice(1)).get('walk17')
  if(!ids||!/^\d{1,2}(,\d{1,2}){1,9}$/.test(ids))return
  const next=ids.split(',').map(Number)
  if(next.every(id=>at(id))){list=next;show('journeys17')}
 }
 addEventListener('hashchange',readLink);queueMicrotask(readLink)
 pages.doors17=['Doors & gates',(c,id)=>{
  c.innerHTML='<div class="grid16">'+picker('doorA17',a,'From')+picker('doorB17',at(id)?.id||z,'Destination')+'</div><section id="matrix17"></section>'
  function render(){
   const x=at($('doorA17').value),y=at($('doorB17').value)
   const entrances=p=>p.gates?.length?p.gates.map((g,i)=>({...p,gateIndex:i,title:g.label})):[{...p,title:name(p)}]
   const nearest=gates.map(g=>[g,distance(g,y)]).sort((l,r)=>l[1]-r[1])
   const u=entrances(x),v=entrances(y)
   $('matrix17').innerHTML='<h3>Nearest campus entrance by walking distance</h3>'+nearest.map(([p,d],i)=>'<button data-entry17="'+p.id+'" '+(!Number.isFinite(d)?'disabled':'')+' class="'+(i===0?'solid16':'')+'">'+label(p)+' · '+m(d)+'</button>').join('')+'<h3>Door-to-door walking distance</h3><div class="scroll17"><table><tr><th>From / To</th>'+v.map(p=>'<th>'+esc(p.title)+'</th>').join('')+'</tr>'+u.map((p,i)=>'<tr><th>'+esc(p.title)+'</th>'+v.map((q,j)=>'<td>'+m(distance(p,q))+'</td>').join('')+'</tr>').join('')+'</table></div><p>Estimated approaches. Check signs on arrival.</p>'+(y.photos?.length?'<img class="wide16" alt="'+label(y)+'" src="'+photoURL(y.photos[0])+'">':'')+b('cinema:'+y.id,'Inspect arrival in 3D')
   $('matrix17').onclick=e=>{if(e.target.dataset.entry17)go(at(e.target.dataset.entry17),y)}
  }
  c.onchange=render;render()
 }]
 pages.compare17=['Compare paths',c=>{
  c.innerHTML='<div class="grid16">'+picker('from17',a,'Start')+picker('to17',z,'Destination')+'</div>'+sel('weight17',[['short','Shortest walk'],['wide','Prefer wider surfaces'],['quiet','Fewer road transitions'],['landmarks','More landmarks']],style,'Walking preference')+'<p>Width and road crossings are estimated from the map. Drag on the map or select a via point.</p><canvas id="paths17" width="820" height="410"></canvas><div class="row17"><button id="via17">Remove via</button><button id="ruler17">Measure</button><output id="readout17"></output></div><div id="details17"></div>'
  const canvas=$('paths17')
  let view,ruler=false,measure=[],frame,record=[]
  const world=e=>view.world([e.offsetX*canvas.width/canvas.clientWidth,e.offsetY*canvas.height/canvas.clientHeight])
  function pointer(e){
   const p=world(e)
   if(ruler){
    if(measure.length===2){measure=[];render()}
    measure.push(p);view.dot(p,'#172941',8)
    if(measure.length===2){view.line(measure,'#24384a',3);$('readout17').textContent=m(dist(...measure))+' straight line'}
    return
   }
   const hit=snap(p,available(data,'walk',state().strict))
   if(!hit.point||hit.d>20||!clearLine(p,hit.point,data)){$('readout17').textContent='Choose a path within 20 m.';return}
   via=hit.point;render()
  }
  canvas.onpointerdown=e=>{if(e.isTrusted)canvas.setPointerCapture(e.pointerId)}
  canvas.onpointerup=pointer
  $('ruler17').onclick=()=>{ruler=!ruler;$('ruler17').textContent=ruler?'Done measuring':'Measure';measure=[];render()}
  $('via17').onclick=()=>{via=null;render()}
  function render(){
   cancelAnimationFrame(frame)
   a=+$('from17').value;z=+$('to17').value;style=$('weight17').value
   const from=at(a),to=at(z),path=walkPlan(data,from,to,state().strict,style,via)[0]
   const fallback=api.runTrip(from,to).paths
   view=chart(canvas,data)
   const out=$('details17')
   $('readout17').textContent=ruler?'Choose two points':via?'Via point set':''
   if(!path||length(path)<1){out.textContent='Choose two different, connected places.';return}
   const alt=fallback.find(x=>overlap(path,x).delta.length),ratio=alt?overlap(path,alt):null
   const total=length(path),steps=turns(path)
   const draw=(d=0)=>{
    view=chart(canvas,data)
    if(alt)view.line(alt,'#df8a15',8)
    view.line(path,'#1164ae',6)
    if(alt)for(const line of overlap(alt,path).delta)view.line(line,'#c55c00',5)
    if(via)view.dot(via,'#8129ac',9)
    view.dot(path.at(-1),'#a02733',9);view.dot(along(path,d),'#0e463c',10)
   }
   draw()
   const cues=steps.map(([d,dir],i)=>{
    const x=along(path,d)
    const p=places.slice().sort((l,r)=>dist(point(l),x)-dist(point(r),x))[0]
    return '<li>'+m(d)+' · '+(i===steps.length-1?'Arrive at '+label(to):dir+' near '+label(p))+'</li>'
   })
   out.innerHTML='<div class="metrics16"><div>Walk<b>'+m(total)+'</b></div><div>Turns<b>'+(steps.length-1)+'</b></div><div>Shared path<b>'+(alt?Math.round(100*ratio.common/total)+'%':'Only route')+'</b></div></div><p>Blue · chosen walk / orange · alternate sections</p><label>Turns per 100 m <meter min="0" max="5" value="'+(steps.length-1)*100/total+'"></meter></label><ol>'+cues.join('')+'</ol><div class="row17"><button class="solid16" id="take17">Preview this walk</button><button id="record17">Record playback</button><button disabled id="replay17">Replay</button>'+b('doors17:'+to.id,'Arrival preview')+'</div><output id="playState17"></output>'
   $('take17').onclick=()=>{
    const chosen=via?.slice(),preference=style
    s.preference17=(x,y,strict)=>walkPlan(data,x,y,strict,preference,chosen)[0]
    go(from,to);s.preference17=null
   }
   record=[]
   function play(replay){
    cancelAnimationFrame(frame)
    if(!replay)record=[]
    const t=performance.now()
    let previous=-100
    function tick(now){
     if(!c.isConnected||!ctx.dlg.open)return
     const elapsed=now-t
     if(elapsed-previous>=80||elapsed>=7000){
      previous=elapsed
      const d=replay?(record.find(r=>r.t>=elapsed)||record.at(-1)).d:Math.min(total,total*elapsed/7000)
      if(!replay)record.push({t:elapsed,d})
      draw(d);$('playState17').textContent=m(d)+' / '+m(total)
     }
     if(elapsed<7000)frame=requestAnimationFrame(tick)
     else $('replay17').disabled=false
    }
    frame=requestAnimationFrame(tick)
   }
   $('record17').onclick=()=>play(false);$('replay17').onclick=()=>play(true)
  }
  c.onchange=()=>{via=null;render()};render()
  return ()=>cancelAnimationFrame(frame)
 }]
}
