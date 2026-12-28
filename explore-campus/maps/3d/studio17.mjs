import {sunVector} from './sun.mjs'
import {center,dist} from '../../navigation/route.mjs'
import {chart} from '../../navigation/desk.mjs'

export function shadow17(when,height){
 const [x,y,z]=sunVector(when)
 return y>0?[-x*height/y,-z*height/y]:null
}
export function inspect17(canvas,building,angle,gap,wire,dimensions){
 const ctx=canvas.getContext('2d'),[x,z]=center(building),layers=building.floors||1,h=(building.height||12)/layers
 const pts=building.pts.map(([a,b])=>[a-x,b-z])
 const r=Math.max(8,...pts.map(p=>Math.hypot(...p))),extent=(h+gap)*layers
 const k=Math.min(350/r,430/(r+extent))
 function xy([a,b],e){
  const u=a*Math.cos(angle)-b*Math.sin(angle),v=a*Math.sin(angle)+b*Math.cos(angle)
  return [400+u*k,282+(.48*v+.44*extent-.88*e)*k]
 }
 function poly(points,colour){
  ctx.beginPath();points.forEach(p=>ctx.lineTo(...p));ctx.closePath()
  if(!wire){ctx.fillStyle=colour;ctx.fill()}
  ctx.strokeStyle=wire?'#95f4eb':'#25596b';ctx.lineWidth=1.5;ctx.stroke()
 }
 ctx.fillStyle='#102e40';ctx.fillRect(0,0,800,540)
 for(let i=0;i<layers;i++){
  const lo=i*(h+gap),hi=lo+h
  const edges=pts.map((p,j)=>[p,pts[(j+1)%pts.length]]).sort(([a],[b])=>xy(a,0)[1]-xy(b,0)[1])
  for(const [a,b] of edges){
   poly([xy(a,lo),xy(b,lo),xy(b,hi),xy(a,hi)],'#aac5cd')
   if(!wire)poly([xy(a,lo+.23*h),xy(b,lo+.23*h),xy(b,lo+.71*h),xy(a,lo+.71*h)],'#266387')
  }
  poly(pts.map(p=>xy(p,hi)),'#e5e9dc')
 }
 if(dimensions){
  ctx.font='bold 18px system-ui';ctx.fillStyle='#ffdf8a';ctx.fillText('Model height '+(building.height||12)+' m · '+layers+' levels',22,34)
  pts.forEach((a,j)=>{
   const b=pts[(j+1)%pts.length],p=xy(a,0),q=xy(b,0)
   if(dist(p,q)<50)return
   const u=(p[0]+q[0])/2,v=(p[1]+q[1])/2
   ctx.fillStyle='#0b283d';ctx.fillRect(u-39,v-16,78,27);ctx.fillStyle='#ffdf8a';ctx.textAlign='center';ctx.fillText(dist(a,b).toFixed(1)+' m',u,v+4);ctx.textAlign='left'
  })
 }
}
export function studio17({api,$,at,options,actions,pages,button:b,show,close,save,toast,sel,picker}){
 const {s,twin,data,places,esc,name}=api
 const buildings=places.filter(p=>p.kind==='building')
 let building=at(8),tour=[],frame,restore,clock
 const stop=document.createElement('button')
 stop.id='end17';stop.textContent='Stop preview';stop.hidden=true;document.body.append(stop)
 const halt=()=>{
  cancelAnimationFrame(frame);clearInterval(clock);stop.hidden=true
  if(restore){const fn=restore;restore=null;fn()}
 }
 stop.onclick=halt;$('world').addEventListener('pointerdown',halt)
 new MutationObserver(()=>{if(!$('campusHome').hidden)halt()}).observe($('campusHome'),{attributes:true,attributeFilter:['hidden']})
 const open3=()=>{
  halt();close();s.reveal()
  if(!twin())return toast('Open the full map on a WebGL device to use this view.')
  if(!api.state().view3)api.view(true)
  return true
 }
 pages.scene17=['3D studio',(c,id)=>{
  if(at(id)?.kind==='building')building=at(id)
  const p=s.details17??={garden:true}
  c.innerHTML='<div class="grid16"><section>'+picker('build17',building.id,'Inspect building',buildings)+'<canvas id="inspect17" width="800" height="540" aria-label="Building massing study"></canvas><p>Model dimensions and floor slabs are estimates. No rooms are inferred.</p><label>Rotate<input id="angle17" type="range" min="0" max="360" value="24"></label><label>Separate floors<input id="explode17" type="range" min="0" max="15" value="2"></label><div class="row17"><button id="animate17">Explode floors</button><label><input id="dimsMap17" type="checkbox" checked> Dimensions</label><button id="blend17">Photo slider</button></div></section><section><h3>Campus appearance</h3>'+
  [['wire','Architectural wireframe'],['garden','Flower beds and grass'],['leaves','Falling leaves'],['pairs','Walking groups'],['parking','Parking animation']].map(([key,title])=>'<label><input data-detail17="'+key+'" type="checkbox" '+(p[key]?'checked':'')+'> '+title+'</label>').join('')+
  '<label>Lens focus (m, 0 = off)<input type="range" min="0" max="400" step="5" id="focus17" value="'+(p.focus||0)+'"></label><button id="open3d17" class="solid16">Show in 3D</button>'+b('sun17','Sun & shadow')+
  '<h3>Camera path</h3><p>Add two or more building views. The camera follows them in sequence.</p>'+sel('lens17',[[0,'Courtyard'],[1,'Above'],[2,'Street']],0,'View')+'<p id="shots17"></p><div class="row17"><button id="addShot17">Add view</button><button id="undoShot17">Undo</button><button id="travel17">Play path</button></div></section></div>'
  const draw=()=>inspect17($('inspect17'),building,+$('angle17').value*Math.PI/180,+$('explode17').value,p.wire,$('dimsMap17').checked)
  function info(){$('shots17').textContent=tour.map(([id])=>name(at(id))).join(' → ');$('travel17').disabled=tour.length<2;$('blend17').disabled=!building.photos?.length}
  info();draw()
  let anim
  c.oninput=e=>{
   if(e.target.dataset.detail17)p[e.target.dataset.detail17]=e.target.checked
   building=at($('build17').value);p.focus=+$('focus17').value
   info();draw()
  }
  $('animate17').onclick=()=>{
   cancelAnimationFrame(anim);const start=performance.now()
   const tick=t=>{const n=s.reduced?1:Math.min(1,(t-start)/1450);$('explode17').value=n*15;draw();if(n<1)anim=requestAnimationFrame(tick)}
   tick(start)
  }
  $('open3d17').onclick=()=>{
   if(!open3())return
   if(p.pairs)s.traffic=true
   twin().sync();twin().frame16(building,+c.querySelector('#lens17').value)
  }
  $('blend17').onclick=()=>{
   if(!open3())return
   twin().lens(5,building)
   requestAnimationFrame(()=>{if(twin())show('blend17',twin().still16())})
  }
  $('addShot17').onclick=()=>{tour.push([building.id,+$('lens17').value]);info()}
  $('undoShot17').onclick=()=>{tour.pop();info()}
  $('travel17').onclick=()=>{
   if(!open3())return
   let i=0
   const next=()=>{
    if(!api.state().view3||!twin()||i>=tour.length)return halt()
    const [id,lens]=tour[i++];twin().frame16(at(id),lens)
    stop.textContent='Stop · '+name(at(id));stop.hidden=false
   }
   next();clock=setInterval(next,3200)
  }
  return ()=>cancelAnimationFrame(anim)
 }]
 pages.blend17=['Photo and model', (c,image)=>{
  if(!image||!building.photos?.length){c.innerHTML=b('scene17','Choose building');return}
  c.innerHTML='<h3>'+esc(name(building))+'</h3><div class="blend17"><img src="'+image+'" alt="Rendered building"><img src="'+api.photoURL(building.photos[0])+'" alt="Campus photo"></div><label>Reveal photo<input id="mix17" type="range" min="0" max="100" value="50"></label>'+b('scene17','Back to inspection')
  $('mix17').oninput=e=>c.querySelector('.blend17').style.setProperty('--pct',e.target.value+'%')
 }]
 pages.sun17=['Sun & shadow',c=>{
  const now=new Date(Date.now()+19800000).toISOString().slice(0,10)
  c.innerHTML='<div class="grid16">'+picker('solarBlock17',building.id,'Building',buildings)+'<label>Day<input id="date17" type="date" value="'+now+'"></label></div><label>Campus time · IST <output id="hour17"></output><input id="sunTime17" type="range" min="0" max="1439" value="900"></label><canvas id="solar17" width="800" height="410"></canvas><p id="shadow17"></p><div class="row17"><button id="previewSun17">Preview light in 3D</button><button id="day17">24-hour time-lapse</button></div><p>Estimated shadows on level ground from model heights. Buildings and trees can obstruct sunlight.</p>'
  let stamp
  const draw=()=>{
   building=at($('solarBlock17').value)
   const minutes=+$('sunTime17').value
   stamp=Date.parse(($('date17').value||now)+'T00:00:00+05:30')+minutes*60000
   $('hour17').textContent=String(Math.floor(minutes/60)).padStart(2,'0')+':'+String(minutes%60).padStart(2,'0')
   const vector=shadow17(new Date(stamp),building.height)
   const pts=building.pts
   const v=chart($('solar17'),data,[...pts,...pts.map(([x,y])=>[x+Math.max(-120,Math.min(120,vector?.[0]||0)),y+Math.max(-120,Math.min(120,vector?.[1]||0))])])
   const polygon=(ps,color)=>{v.c.beginPath();ps.forEach(p=>v.c.lineTo(...v.xy(p)));v.c.closePath();v.c.fillStyle=color;v.c.fill()}
   if(vector){
    const roof=pts.map(([x,y])=>[x+vector[0],y+vector[1]])
    polygon(roof,'#607783')
    pts.forEach((p,i)=>{const j=(i+1)%pts.length;polygon([p,roof[i],roof[j],pts[j]],'#607783')})
   }
   polygon(pts,'#058379')
   $('shadow17').textContent=vector?'Shadow length · '+Math.hypot(...vector).toFixed(1)+' m':'Sun below the horizon'
  }
  c.oninput=draw;draw()
  const preview=play=>{
   const midnight=stamp-(+$('sunTime17').value)*60000
   if(!open3())return
   const before=s.night
   restore=()=>{s.sun17=null;s.night=before;twin()?.sync()}
   twin().frame16(building,0)
   stop.hidden=false;stop.textContent='Restore lighting'
   if(!play){s.sun17=stamp;twin().sync();return}
   const start=performance.now()
   clock=setInterval(()=>{
    if(!api.state().view3||!twin())return halt()
    const t=(performance.now()-start)/24000
    if(t>=1)return halt()
    s.sun17=midnight+t*86400000;stop.textContent='Stop · '+String(Math.floor(t*24)).padStart(2,'0')+'h IST';twin().sync()
   },s.reduced?1000:175)
  }
  $('day17').onclick=()=>preview(true);$('previewSun17').onclick=()=>preview(false)
 }]
}
