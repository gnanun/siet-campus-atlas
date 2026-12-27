import {GIFEncoder} from 'gifenc/dist/gifenc.esm.js'
import {center,turns,dist,snap,length,edges,journey} from './route.mjs'
import {along} from '../maps/outdoor/walk.mjs'

export function frame(points,w,h,pad=28){
 const x=points.map(p=>p[0]),y=points.map(p=>p[1])
 const a=Math.min(...x),b=Math.max(...x),c=Math.min(...y),d=Math.max(...y)
 const scale=Math.min((w-pad*2)/Math.max(1,b-a),(h-pad*2)/Math.max(1,d-c))
 return {scale,xy:([x,y])=>[w/2+(x-(a+b)/2)*scale,h/2+(y-(c+d)/2)*scale],world:([x,y])=>[(x-w/2)/scale+(a+b)/2,(y-h/2)/scale+(c+d)/2]}
}
export function chart(canvas,data,points){
 const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height
 const view=frame(points||data.lines.flat(),w,h)
 const {xy}=view
 function line(ps,colour,width){
  c.beginPath();for(const p of ps)c.lineTo(...xy(p))
  c.strokeStyle=colour;c.lineWidth=width;c.lineJoin=c.lineCap='round';c.stroke()
 }
 function dot(p,colour,r){
  c.fillStyle=colour;c.beginPath();c.arc(...xy(p),r,0,Math.PI*2);c.fill()
 }
 c.fillStyle='#eaf5ef';c.fillRect(0,0,w,h)
 for(const p of data.places.filter(p=>p.kind==='building')){
  c.beginPath();p.pts.forEach(pt=>c.lineTo(...xy(pt)));c.fillStyle='#c0d6d6';c.fill()
 }
 for(const path of data.lines)line(path,'#a2bcc1',4)
 return {...view,line,dot,c}
}
export function junctions(data,path){
 const connections=new Map()
 for(const [a,b] of edges(data.lines))for(const p of [a,b])connections.set(String(p),1+(connections.get(String(p))||0))
 return path.filter(p=>connections.get(String(p))>2)
}
export function routeImage(canvas,data,path,d,marks=[]){
 const {line,dot}=chart(canvas,data,path)
 line(path,'white',12);line(path,'#1553ad',7)
 for(const p of junctions(data,path))dot(p,'#ea8e23',5)
 for(const p of marks)dot(along(path,p),'#732da8',6)
 dot(path[0],'#138361',8);dot(path.at(-1),'#b33344',8)
 dot(along(path,d),'white',10);dot(along(path,d),'#132944',6)
}
export function gifRoute(data,path,speed=1){
 const canvas=document.createElement('canvas');canvas.width=400;canvas.height=220
 const c=canvas.getContext('2d',{willReadFrequently:true})
 const palette=[[234,245,239],[192,214,214],[162,188,193],[255,255,255],[21,83,173],[234,142,35],[19,131,97],[179,51,68],[19,41,68]]
 const gif=GIFEncoder(),total=length(path)
 for(let n=0;n<32;n++){
  routeImage(canvas,data,path,total*n/31)
  const image=c.getImageData(0,0,400,220).data,indices=new Uint8Array(image.length/4)
  for(let i=0;i<indices.length;i++){
   const r=image[i*4],g=image[i*4+1],b=image[i*4+2]
   indices[i]=r>248?3:r>225&&g>215?0:r>219&&g<195?5:r>140&&g<115?7:r<75&&b>135?4:r<80&&g>105?6:r<90?8:r>182?1:2
  }
  gif.writeFrame(indices,400,220,{palette,delay:n===31?900:Math.round(160/speed),repeat:0})
 }
 gif.finish();return gif.bytes()
}
export function tripDesk(ctx){
 const {api,$,at,pref,save,button:b,actions,pages,show,close,toast,download,picker,tools}=ctx
 const {s,state,data,name,places,esc,photoURL}=api
 const metre=n=>Math.round(n)+' m'
 const named=()=>at(state().from)
 const choose=(a,z,mode)=>{close();s.reveal();api.manual(a,z,mode)}
 actions.round=()=>{if(named()&&at(s.dest?.id))choose(s.dest,named(),state().mode);else toast('Choose named endpoints to plan a return.')}
 pages.saved=['Route collections',c=>{
  const list=pref().trips||[]
  c.innerHTML='<p>Named routes are recalculated when reopened. Live coordinates are never saved here.</p>'+
   [...new Set(list.map(r=>r.collection))].map(group=>'<h3>'+esc(group)+'</h3>'+list.map((r,i)=>r.collection===group&&at(r.a)&&at(r.b)?'<div class="quick16">'+b('loadTrip:'+i,name(at(r.a))+' → '+name(at(r.b))+' · '+r.mode)+b('removeTrip:'+i,'Remove')+'</div>':'').join('')).join('')+b('route','Plan a trip')
 }]
 actions.loadTrip=i=>{const r=pref().trips[i];choose(at(r.a),at(r.b),r.mode)}
 actions.removeTrip=i=>{pref().trips.splice(+i,1);save();show('saved')}
 pages.route=['Route studio',c=>{
  const q=state(),path=s.path
  if(!path?.length||length(path)<1){
   c.innerHTML='<p>Choose two places to preview a trip.</p><div class="grid16">'+picker('a16',named()?.id||32,'From')+picker('b16',s.dest?.id||8,'To')+'</div><button class="solid16" id="plan16">Preview walk</button>'+b('saved','Collections')+b('range','Walking range')
   $('plan16').onclick=()=>{const a=at($('a16').value),z=at($('b16').value);if(a===z)return toast('Choose a different destination.');choose(a,z,'walk');show('route')}
   return
  }
  const total=length(path),moves=turns(path),points=[],secs=api.minutes(path,q.index)*60
  let d=0,clock,previous,playing=false
  const photoPlaces=places.filter(p=>p.photos?.length).map(p=>({p,hit:snap(center(p),edges([path]))})).filter(x=>x.hit.d<80).sort((a,b)=>a.hit.d-b.hit.d).slice(0,5)
  const alt=q.route.paths.length>1&&!q.active
  const opts=s.dest.gates||[]
  c.innerHTML='<h3>'+esc(name(s.dest))+' · '+metre(total)+'</h3><p>Illustrative preview · amber dots mark junctions. Approaches are estimated.</p>'+
   '<canvas id="play16" width="720" height="320" aria-label="Route and intersections"></canvas><div class="quick16"><button class="solid16" id="playBtn16">Play</button><select aria-label="Playback speed" id="speed16">'+[.5,1,2,4].map(k=>'<option value="'+k+'" '+(k===(s.speed16||1)?'selected':'')+'>'+k+'×</option>').join('')+'</select><output id="clock16"></output></div><input aria-label="Preview distance" id="slider16" type="range" min="0" max="'+total+'" value="0" step="any">'+
   '<div class="quick16"><button id="checkpoint16">+ Checkpoint</button><button id="gif16">Export GIF</button>'+b('range','Walking range')+(alt?'<button id="alt16">Switch route ↔</button>':'')+'</div><div id="marks16"></div>'+
   '<div class="junction16"><canvas id="junction16" width="230" height="154"></canvas><div><small>Next junction</small><h3 id="cue16"></h3><span id="gap16"></span></div></div>'+
   '<h3>Turn by turn</h3><div class="steps16">'+moves.map(([m,dir],i)=>'<button data-metre="'+m+'">'+(i+1)+'. '+(dir==='Road stop'?'Approach':dir)+' · '+metre(m)+'</button>').join('')+'</div>'+
   '<h3>Along this route</h3><div class="grid16">'+photoPlaces.map(({p,hit})=>'<button data-photo16="'+p.photos[0]+'"><img loading="lazy" class="wide16" alt="" src="'+photoURL(p.photos[0])+'">'+esc(name(p))+' · '+metre(hit.d)+' from path</button>').join('')+'</div>'+
   '<h3>Destination approaches</h3><div id="approach16"></div>'+
   (named()&&at(s.dest.id)?'<label>Collection<input maxlength="36" id="collection16" value="Campus trips"></label><div class="quick16"><button id="saveTrip16">Save trip</button>'+b('saved','Collections')+b('round','Return journey')+'</div>':'<p>Use named endpoints to save a trip or reverse it.</p>')+b('tool:compare','Compare modes')
  if(!opts.length)$('approach16').textContent='Single mapped stop'
  opts.forEach((g,i)=>{
   const item={...s.dest,gateIndex:i},walk=q.origin?journey(data,q.origin,item,q.strict,q.mode).paths[0]:null
   const entry=document.createElement('button');entry.textContent=g.label+' · '+g.status+' · '+(walk?metre(length(walk)):'Unavailable')
   entry.disabled=!$('gate')||!walk||q.active||g.closed===true
   entry.onclick=()=>{close();$('gate').value=i;$('gate').dispatchEvent(new Event('change'));show('route')}
   $('approach16').append(entry)
  })
  const seek=m=>{
   d=Math.max(0,Math.min(total,m));$('slider16').value=d
   const left=Math.ceil(secs*(1-d/total)),[n,dir]=moves.find(x=>x[0]>=d)||moves.at(-1)
   $('clock16').textContent=metre(total-d)+' · '+Math.floor(left/60)+':'+String(left%60).padStart(2,'0')+' left'
   $('cue16').textContent=(dir==='Road stop'?'Approach':dir)+' · '+metre(n-d)
   $('gap16').textContent=s.position?'Distance from path · '+metre(snap(s.position,edges([path])).d):'No active position'
   routeImage($('play16'),data,path,d,points)
   const [x,y]=along(path,n),v=chart($('junction16'),data,[[x-25,y-17],[x+25,y+17]])
   v.line(path,'#2655a7',7);v.dot([x,y],'#ee9126',7);v.dot(along(path,Math.max(n-10,0)),'white',5)
  }
  seek(0)
  const pause=()=>{playing=false;cancelAnimationFrame(clock);if($('playBtn16'))$('playBtn16').textContent='Play'}
  const step=time=>{
   if(!playing||!c.isConnected)return
   seek(d+Math.min(120,time-previous)*total/18000*(s.speed16||1));previous=time
   if(d>=total)pause();else clock=requestAnimationFrame(step)
  }
  $('playBtn16').onclick=()=>{if(playing)return pause();if(d>=total)d=0;playing=true;previous=performance.now();$('playBtn16').textContent='Pause';clock=requestAnimationFrame(step)}
  $('speed16').onchange=e=>{pref().speed=s.speed16=+e.target.value;save()}
  $('slider16').oninput=e=>{pause();seek(+e.target.value)}
  $('checkpoint16').onclick=()=>{points.push(d);$('marks16').insertAdjacentHTML('beforeend','<button data-metre="'+d+'">◆ '+metre(d)+'</button>');seek(d)}
  c.onclick=e=>{const el=e.target.closest('button');if(el?.dataset.metre){pause();seek(+el.dataset.metre)}if(el?.dataset.photo16){$('viewer').querySelector('img').src=photoURL(+el.dataset.photo16);$('viewer').querySelector('p').textContent=el.textContent;$('viewer').showModal()}}
  $('gif16').onclick=()=>{pause();download('SIET-route.gif',gifRoute(data,path,s.speed16),'image/gif')}
  if(alt){
   $('alt16').onclick=()=>{api.pickPath((q.index+1)%q.route.paths.length);show('route')}
   let x;const canvas=$('play16')
   canvas.onpointerdown=e=>{x=e.clientX;canvas.setPointerCapture(e.pointerId)}
   canvas.onpointerup=e=>{if(Math.abs(x-e.clientX)>55)$('alt16').click()}
  }
  if($('saveTrip16'))$('saveTrip16').onclick=()=>{
   const list=pref().trips??=[]
   list.push({a:named().id,b:s.dest.id,mode:q.mode,collection:$('collection16').value.trim()||'Campus trips'})
   save();show('saved')
  }
  return pause
 }]
 pages.range=['Walking range',c=>{
  c.innerHTML='<div class="grid16">'+picker('base16',named()?.id||32,'Starting place')+'<label>Walking limit <output id="limitOut"></output><input type="range" min="100" max="900" step="50" id="limit16" value="350"></label></div><canvas id="reach16" width="720" height="408"></canvas><p>Circle = straight-line radius. Green stops are within walking distance along mapped paths. Amber stops take a longer walk.</p><div id="near16"></div>'
  let rows,origin
  const draw=()=>{
   const limit=+$('limit16').value;$('limitOut').textContent=metre(limit)
   const v=chart($('reach16'),data),c=v.c
   c.strokeStyle='#2267a1';c.setLineDash([6,4]);c.beginPath();c.arc(...v.xy(ctx.point(origin)),limit*v.scale,0,Math.PI*2);c.stroke();c.setLineDash([])
   for(const {p,d} of rows){
    const [x,y]=v.xy(ctx.point(p)),rgb=d<=limit?'0,133,94':'219,112,18'
    const g=c.createRadialGradient(x,y,1,x,y,31)
    g.addColorStop(0,'rgba('+rgb+',.54)');g.addColorStop(1,'rgba('+rgb+',0)')
    c.fillStyle=g;c.fillRect(x-31,y-31,62,62);v.dot(ctx.point(p),d<=limit?'#00674e':'#ce6914',5)
   }
   v.dot(ctx.point(origin),'#244599',9)
   $('near16').innerHTML=rows.filter(x=>x.d<=limit).map(({p,d})=>b('walk16:'+p.id,name(p)+' · '+metre(d))).join('')||'No destinations within this distance.'
  }
  const compute=()=>{
   origin=at($('base16').value)
   rows=places.filter(p=>p!==origin).map(p=>{const route=api.runTrip(origin,p).paths[0];return {p,d:route?length(route):Infinity}}).sort((a,b)=>a.d-b.d)
   draw()
  }
  $('base16').onchange=compute;$('limit16').oninput=draw;compute()
  actions.walk16=id=>choose(origin,at(id),'walk')
 }]
}
