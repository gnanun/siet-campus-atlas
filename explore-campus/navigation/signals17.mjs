import {dist,snap,edges,center} from './route.mjs'
import {chart} from './desk.mjs'
export function report17(rows,threshold=20){
 const n=rows.length
 if(!n)return {count:0}
 const avg=key=>rows.reduce((v,r)=>v+r[key],0)/n
 const radius=avg('accuracy')
 const jitter=rows.slice(1).map((r,i)=>dist(r.pt,rows[i].pt))
 return {count:n,average:Math.round(radius),maximum:Math.max(...rows.map(r=>r.accuracy)),weak:rows.filter(r=>r.accuracy>threshold).length,meanStep:Math.round(jitter.reduce((a,b)=>a+b,0)/Math.max(1,n-1)*10)/10,adjustment:Math.round(10*avg('shift'))/10,offPath:rows.filter(r=>r.offset!=null&&r.offset>Math.max(10,r.accuracy)).length}
}
export function signals17({api,$,at,options,actions,button:b,pages,picker,show,close,save,sel,toast,download}){
 const {s,state,data}=api
 let rows=[],redraw,lastAlert=0,lastAsk=0,failed='',returnToCar=false
 const warning=()=>options().warning||20
 const reset=()=>{rows=[];lastAlert=lastAsk=0;failed='';redraw?.()}
 s.cancel17=reset
 s.issue17=code=>{if(code)failed=code;redraw?.()}
 s.adapt17=!!options().adaptive
 s.sample17=(p,accuracy,ts)=>{
  const raw=s.raw16||p,offset=s.path?.length>1?snap(p,edges([s.path])).d:null
  rows.push({pt:p,raw,accuracy,ts,offset,shift:dist(p,raw)})
  if(rows.length>180)rows.shift()
  if(accuracy>warning()&&Date.now()-lastAlert>30000&&options().warn!==false){
   lastAlert=Date.now();toast('Location ±'+Math.ceil(accuracy)+' m · check your position outdoors')
  }
  if(s.adapt17&&accuracy>warning()&&!s.eco&&state().watch!=null&&Date.now()-lastAsk>30000){
   lastAsk=Date.now();s.request17?.()
  }
  redraw?.()
 }
 s.return17=dest=>{if(options().returnCar&&dest?.id!==4&&dest?.id>0){returnToCar=true;setTimeout(()=>{if(returnToCar&&s.dest===dest&&!state().active&&!document.querySelector('dialog[open]'))show('parking17',dest.id)},3800)}}
 pages.parking17=['Walk back to parking',(c,id)=>{
  c.innerHTML='<p>Plan a return walk from '+api.esc(api.name(at(id)))+'?</p>'+b('parkingGo17:'+id,userPin()?'Use my parked pin':'Campus parking','solid16')+b('close','Stay here')
 }]
 function userPin(){return s.parkedPin17?.()}
 actions.parkingGo17=id=>{close();returnToCar=false;const pt=userPin();if(pt){api.startAt(at(id));api.pinAt(pt)}else api.manual(at(id),at(4))}
 actions.origin17=id=>{const dest=s.dest;close();if(!id)api.locate();else if(dest)api.manual(at(id),dest,state().mode);else api.startAt(at(id))}
 pages.signals17=['GPS coach',c=>{
  const o=options()
  c.innerHTML='<div class="grid16"><section><h3>Navigation readiness</h3><div id="readiness17"></div><p id="advice17"></p>'+b('origin17','Use GPS','solid16')+b('gps','GPS assistant')+'<h3>Correct start by landmark</h3>'+picker('landmark17',8,'I am at')+'<button id="manual17">Use landmark</button><p>Choosing a start keeps your destination and pauses live tracking.</p><label>Warn above <output id="warnLevel17">'+warning()+' m</output><input id="weak17" type="range" min="5" max="80" value="'+warning()+'"></label>'+
  [['warn','Weak signal alerts',true],['adaptive','Request a fresh fix on weak signal'],['returnCar','Offer a return trip on arrival']].map(([k,l,d])=>'<label><input data-gps17="'+k+'" type="checkbox" '+((o[k]??d)?'checked':'')+'> '+l+'</label>').join('')+b('calibrate17','Calibration walkthrough')+'</section><section><h3>Session quality</h3><p id="quality17"></p><canvas id="drift17" width="620" height="354"></canvas><small>Orange · raw position / blue · filtered trail / red · deviation / uncertainty circles show reported accuracy.</small><canvas id="uncertainty17" width="620" height="160"></canvas><p>Accuracy radius over time in metres. Timing depends on your device.</p>'+sel('rate17',[.5,1,2,4,8].map(x=>[x,x+'×']),1,'Playback speed')+'<button id="history17">Replay samples</button><button id="export17">Export summary</button>'+b('failure17','Simulate failures')+'</section></div>'
  let playing,t0
  $('manual17').onclick=()=>actions.origin17($('landmark17').value)
  $('weak17').oninput=e=>{$('warnLevel17').textContent=e.target.value+' m';o.warning=+e.target.value;save();redraw()}
  c.onchange=e=>{const k=e.target.dataset.gps17;if(k){o[k]=e.target.checked;s.adapt17=!!o.adaptive;save()}}
  const draw=sample=>{
   const area=chart($('drift17'),data),graph=$('uncertainty17').getContext('2d')
   graph.fillStyle='#e9f2f1';graph.fillRect(0,0,620,160)
   const top=Math.max(25,...sample.map(r=>r.accuracy))
   const line=sample.map(r=>r.pt)
   if(line.length>1)area.line(line,'#176db3',3)
   sample.forEach((r,i)=>{
    const x=12+590*(r.ts-sample[0].ts)/Math.max(1,sample.at(-1).ts-sample[0].ts)
    graph.fillStyle=r.accuracy>warning()?'#ae5124':'#16776d';graph.fillRect(x,150-115*r.accuracy/top,5,115*r.accuracy/top)
    area.dot(r.raw,'#e4871918',r.accuracy*area.scale)
    area.dot(r.raw,'#d07521',3);area.dot(r.pt,'#0772ca',2)
    if(r.offset>Math.max(10,r.accuracy))area.dot(r.pt,'#e5262038',Math.min(35,r.offset*.5))
   })
   graph.font='18px sans-serif';graph.fillStyle='#173345';graph.fillText('±'+Math.ceil(top)+' m',10,23)
  }
  redraw=()=>{
   const q=state(),r=report17(rows,warning())
   $('readiness17').innerHTML=[[isSecureContext,'Secure page'],[q.watch!=null,'Watching location'],[!!s.position,'Inside campus'],[!!s.loc&&s.accuracy<=25,'Usable outdoor fix'],[!!s.dest,'Destination selected'],[!!s.path,'Connected route']].map(([ok,label])=>'<div>'+(ok?'✓ ':'○ ')+label+'</div>').join('')
   $('advice17').textContent=s.problem16==='denied'?'Allow location in site settings.':s.problem16==='outside'?'Choose a gate to preview directions.':!r.count?'Start GPS outdoors to check accuracy.':!s.loc||s.accuracy>warning()?'Move away from roofs and walls. Wait for a stable outdoor reading or use a landmark.':'Outdoor signal received. Confirm the map matches your surroundings.'
   $('quality17').textContent=r.count?r.count+' fixes · mean ±'+r.average+' m · '+r.weak+' weak · mean movement '+r.meanStep+' m/fix · raw vs filtered '+r.adjustment+' m · '+r.offPath+' off path':'No session samples. Up to 180 readings stay in memory until GPS stops.'
   if(!playing)draw(rows)
  }
  $('export17').onclick=()=>download('GPS-session.json',JSON.stringify(report17(rows,warning()),null,2))
  $('history17').onclick=()=>{
   cancelAnimationFrame(playing)
   const sample=rows.slice()
   if(!sample.length)return
   t0=performance.now()
   const step=t=>{
    const part=sample.filter(r=>r.ts-sample[0].ts<=(t-t0)*+$('rate17').value)
    draw(part)
    playing=part.length<sample.length?requestAnimationFrame(step):null
   }
   step(t0)
  }
  redraw();return ()=>{redraw=null;cancelAnimationFrame(playing)}
 }]
 pages.calibrate17=['Check your position',c=>{
  let n=0
  const steps=['Allow precise location for this site.','Stand outside with an open view of the sky.','Compare the blue dot with a gate or building you recognise.','Check north and rotate your device slowly. Follow any compass prompt from the device.','If the dot is still wrong, switch to a known landmark.']
  function step(){c.innerHTML='<progress max="5" value="'+(n+1)+'"></progress><p>'+steps[n]+'</p><button id="next17">'+(n===4?'Check readiness':'Next')+'</button>'
   $('next17').onclick=()=>++n===steps.length?show('signals17'):step()}
  step()
 }]
 pages.failure17=['GPS failure simulator',c=>{
  const cases={denied:'Location denied. Open site settings or choose a manual start.',timeout:'Timeout. Keep the route preview and wait outside.',drift:'Inconsistent movement. Pause guidance and check a landmark.',weak:'Accuracy above 25 m. Hold guidance.',indoor:'No path from inside a building. Preview from a mapped exit.',outside:'Outside campus. Preview from a gate.'}
  c.innerHTML='<p>Simulation only. Your real trip and GPS feed stay unchanged.</p>'+sel('fault17',Object.keys(cases).map(k=>[k,k]),'weak','Scenario')+'<canvas id="mock17" width="640" height="290"></canvas><p id="mockText17"></p><button id="recover17">Simulate recovery</button>'
  function paint(k){
   const v=chart($('mock17'),data),pt=data.lines[0][0]
   if(!['denied','timeout'].includes(k))v.dot(k==='indoor'?center(at(8)):k==='outside'?[25,10]:pt,k?'#af412b66':'#00866d',k==='weak'?50:9)
   if(k==='drift')v.line([pt,[pt[0]+100,pt[1]+60],pt],'#ad351f',5)
   $('mockText17').textContent=cases[k]||'Outdoor position restored. Recalculate from the new position.'
  }
  $('fault17').onchange=e=>paint(e.target.value);$('recover17').onclick=()=>paint('');paint('weak')
 }]
}
