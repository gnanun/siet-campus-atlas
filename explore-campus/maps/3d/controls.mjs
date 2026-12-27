import {chart} from '../../navigation/desk.mjs'
import {center,dist} from '../../navigation/route.mjs'
export function sceneDesk({api,$,at,pref,save,pages,actions,show,close,button:b,sel,toast}){
 const {s,places,name,esc,photoURL,twin,data}=api
 const buildings=places.filter(p=>p.kind==='building')
 const config=()=>s.scene16=pref().scene??={glow:true,gates:true,walkers:true,splash:true,sky:true}
 config()
 const stop=document.createElement('button')
 stop.id='show16';stop.hidden=true;document.body.append(stop)
 let timer,selected=at(8)
 function halt(){clearInterval(timer);stop.hidden=true}
 stop.onclick=()=>{halt();show('cinema',selected.id)}
 new MutationObserver(()=>{if(!$('campusHome').hidden)halt()}).observe($('campusHome'),{attributes:true,attributeFilter:['hidden']})
 $('world').addEventListener('pointerdown',halt)
 function start(){
  halt();close();s.reveal()
  if(!twin()){toast('3D needs WebGL. Try again once the scene loads.');return false}
  if(!api.state().view3)api.view(true)
  return true
 }
 actions.scene16=k=>{
  if(!start())return
  if(k==='tour'||k==='intro'||k==='orbit'){
   if(s.reduced){twin().frame16(selected,0);return toast('Reduced motion is on. Showing a still view.')}
   if(k==='intro')return api.fly()
   if(k==='orbit')return twin().lens(6,selected)
   let n=0
   const next=()=>{
    if(!api.state().view3||s.reduced||n===buildings.length)return halt()
    selected=buildings[n++];twin().frame16(selected,n%3);stop.hidden=false;stop.textContent=name(selected)+' · Stop'
   }
   next();timer=setInterval(next,5100);return
  }
  if(k==='model')return twin().lens(4,selected)
  if(k==='compare'){
   twin().lens(5,selected)
   const chosen=selected
   requestAnimationFrame(()=>{
    if(!api.state().view3)return
    const still=twin().still16()
    show('compare',{chosen,still})
   });return
  }
  twin().frame16(selected,+k)
 }
 pages.compare=['Photo & model', (c,{chosen,still})=>{
  c.innerHTML='<h3>'+esc(name(chosen))+'</h3><div class="grid16"><div>Campus photograph<img class="pair16" src="'+photoURL(chosen.photos[0])+'" alt="Campus photo"></div><div>3D model<img class="pair16" src="'+still+'" alt="3D model"></div></div>'+b('cinema:'+chosen.id,'Camera controls')
 }]
 s.info16=p=>{halt();show('pin16',p)}
 pages.pin16=['Map pin',(c,p)=>{
  c.innerHTML='<h3>'+esc(name(p))+'</h3>'+(p.photos?.length?'<img class="wide16" src="'+photoURL(p.photos[0])+'" alt="">':'')+'<p>'+esc(p.description||p.kind)+'</p><p>'+Math.round(dist(s.position||data.openings.find(o=>o.official).center,center(p)))+' m straight line from '+(s.position?'GPS':'the first gate')+' · '+(p.gates?.length||0)+' mapped approaches</p>'+b('go:'+p.id,'Directions','solid16')+b('cinema:'+p.id,'Camera controls')
 }]
 pages.cinema=['3D showcase',(c,id)=>{
  const o=config()
  selected=at(id)||s.dest&&at(s.dest.id)||selected
  c.innerHTML='<div class="grid16"><section>'+sel('place16',places.map(p=>[p.id,name(p)]),selected.id,'Choose a place or tap the scale model')+'<canvas id="model16" width="730" height="440"></canvas><div id="shots16" class="quick16"></div></section><section><h3>Scene settings</h3>'+sel('quality16',[['0','Adaptive'],['0.55','Power saver'],['0.85','Balanced'],['1','High']],String(o.quality||0),'Render quality')+'<div class="tiles16">'+Object.entries({info:'Info pins',distances:'Show distances',border:'Campus outline',glow:'Selection glow',clear:'Fade buildings on routes',raised:'Elevate route',gates:'Moving barriers',walkers:'Crossing pedestrians',splash:'Water spray',sky:'Drifting clouds'}).map(([k,v])=>'<label><input type="checkbox" data-effect="'+k+'" '+(o[k]?'checked':'')+'> '+v+'</label>').join('')+'</div><p>Distances are straight lines from GPS or the first gate. Animation respects reduced motion and power saving.</p></section></div>'
  function paint(){
   const m=$('model16'),v=chart(m,data)
   for(const p of places)v.dot(center(p),'#206666',6)
   v.dot(center(selected),'#e56d15',12)
   m.onclick=e=>{
    const pt=v.world([e.offsetX*m.width/m.clientWidth,e.offsetY*m.height/m.clientHeight])
    selected=places.slice().sort((a,b)=>dist(center(a),pt)-dist(center(b),pt))[0]
    $('place16').value=selected.id;paint()
   }
   $('shots16').innerHTML=[['intro','Fly over'],['tour','Auto showcase'],['model','Scale model'],['0','Courtyard'],['1','Top'],['2','Low angle'],['orbit','Orbit 360°'],...(selected.photos?.length?[['compare','Photo vs model']]:[])].map(([k,v])=>b('scene16:'+k,v)).join('')
  }
  paint()
  c.onchange=e=>{
   const el=e.target
   if(el.id==='place16'){selected=at(el.value);paint();return}
   if(el.id==='quality16')o.quality=Number(el.value)
   if(el.dataset.effect)o[el.dataset.effect]=el.checked
   save();twin()?.resize();twin()?.sync()
  }
 }]
}
