import {permittedLink} from './design.mjs'

export function draftLevel(level,rows){
 const nodes=[],links=[]
 function add(kind,x,y){
  const i=nodes.length
  nodes.push({kind,x,y,floor:level,label:'Draft '+kind+' '+(i+1),...(kind==='Room'?{w:102,h:72}:{})})
  return i
 }
 let previous=add('Entrance',.08,.5)
 for(let x of [.23,.49,.75]){
  const hall=add('Corridor',x,.5)
  links.push([previous,hall]);previous=hall
  for(let y of rows===2?[.21,.79]:[.21]){
   const door=add('Door',x,y<.5?.32:.68)
   links.push([hall,door],[door,add('Room',x,y)])
  }
 }
 links.push([previous,add('Stairs',.91,.5)])
 return {nodes,links}
}
export function auditDraft(plan){
 const {nodes,links}=plan
 let overlaps=0
 nodes.forEach((a,i)=>{
  if(a.kind!=='Room')return
  for(const b of nodes.slice(i+1))if(b.kind==='Room'&&b.floor===a.floor&&Math.abs(a.x-b.x)*1600<(+a.w||24)+(+b.w||24)&&Math.abs(a.y-b.y)*920<(+a.h||24)+(+b.h||24))overlaps++
 })
 const open=links.filter(([a,b])=>permittedLink(plan,nodes[a],nodes[b]))
 const seen=new Set(nodes.flatMap((n,i)=>n.kind==='Entrance'?[i]:[]))
 let count
 do{count=seen.size;for(const [a,b] of open)if(seen.has(a)||seen.has(b)){seen.add(a);seen.add(b)}}while(count!==seen.size)
 return {'Unreachable from entrances':nodes.length-seen.size,'Blocked links':links.length-open.length,'Room overlaps (bounding boxes)':overlaps,'Rooms without a linked door':nodes.filter((n,i)=>n.kind==='Room'&&!links.some(pair=>pair.includes(i)&&pair.some(j=>nodes[j].kind==='Door'))).length}
}
export function workshop({c,$,canvas,floor,plan,esc,store,guest,notice,t=x=>x,replace}){
 const {nodes,links}=plan
 const levels=[...new Set(nodes.map(n=>n.floor))].sort((a,b)=>a-b)
 const key=store()+'.versions16'
 let versions=[]
 if(!guest)try{const a=JSON.parse(localStorage.getItem(key));if(Array.isArray(a))versions=a.slice(0,8)}catch{}
 const list=nodes.map((n,i)=>'<option value="'+i+'">L'+n.floor+' · '+esc(n.label)+'</option>').join('')
 const box=document.createElement('details')
 box.id='work16'
 box.innerHTML='<summary>Floor workshop · '+levels.length+' levels · '+nodes.length+' points · '+links.length+' links</summary><p>Local draft only. Templates are fictional and must be replaced with a surveyed plan before use.</p>'+
 levels.map(n=>'<button data-level16="'+n+'">L'+n+' · '+nodes.filter(p=>p.floor===n).length+' points</button>').join('')+
 '<h4>1 · Choose an empty level</h4><input type="number" min="-5" max="60" id="level16" value="'+floor+'"><h4>2 · Select a draft template</h4><select id="layout16"><option value="1">Single row · 3 rooms</option><option value="2">Double row · 6 rooms</option></select><button id="create16">3 · Add template</button>'+
 '<h4>Level '+floor+' · Layout in drawing pixels</h4><button draggable="true" id="stairs16">Drag stairs onto plan or tap to add</button><button id="align16">Align room rows</button><label>Corridor stroke <input type="range" min="2" max="32" id="width16" value="'+(+plan.corridorWidth||8)+'"></label>'+
 (nodes.length?'<h4>Graph & dimensions</h4><label>Point A<select id="pointA16">'+list+'</select></label><label>Width<input type="number" id="w16" min="4" max="300"></label><label>Height<input type="number" id="h16" min="4" max="300"></label><button id="dims16">Resize room</button><label>Point B<select id="pointB16">'+list+'</select></label><button id="edge16">Connect</button><button id="cut16">Disconnect</button>':'')+
 '<h4>Validation · schematic checks</h4>'+Object.entries(auditDraft(plan)).map(([l,n])=>'<div>'+l+' · '+n+'</div>').join('')+
 '<h4>Version history</h4>'+(guest?'Guest session · use Export to keep drafts.':'<button id="version16">Save snapshot</button>'+versions.map((v,i)=>'<button data-version16="'+i+'">Restore '+esc(new Date(v?.at).toLocaleString())+'</button>').join(''))
 canvas.before(box)
 const update=(fn,l=floor)=>{
  try{const p=structuredClone(plan);fn(p);replace(p,l);$('work16').open=true}catch(e){notice(e.message)}
 }
 box.querySelectorAll('[data-level16]').forEach(btn=>btn.onclick=()=>update(()=>{},+btn.dataset.level16))
 box.querySelectorAll('[data-version16]').forEach(btn=>btn.onclick=()=>{
  if(confirm(t('Restore this snapshot over your current draft?')))update(p=>{for(const k of Object.keys(p))delete p[k];Object.assign(p,versions[+btn.dataset.version16].plan)})
 })
 if(!guest)$('version16').onclick=()=>{
  try{localStorage.setItem(key,JSON.stringify([{at:Date.now(),plan},...versions].slice(0,8)));update(()=>{})}catch{notice('Snapshot unavailable. Export your plan.')}
 }
 $('create16').onclick=()=>{
  const l=$('level16').valueAsNumber
  if(!Number.isInteger(l)||l< -5||l>60||levels.includes(l)||['walls','zones','annotations'].some(k=>plan[k]?.some(v=>v.floor===l)))return notice('Select an empty level from −5 to 60.')
  const d=draftLevel(l,+$('layout16').value)
  update(p=>{p.nodes.push(...d.nodes);p.links.push(...d.links.map(pair=>pair.map(i=>i+nodes.length)))},l)
 }
 $('align16').onclick=()=>update(p=>{
  const rows=[]
  for(const n of p.nodes.filter(n=>n.floor===floor&&n.kind==='Room').sort((a,b)=>a.y-b.y)){
   const row=rows.find(y=>Math.abs(y-n.y)<.09)
   if(row==null)rows.push(n.y);else n.y=row
  }
 })
 $('width16').onchange=e=>update(p=>p.corridorWidth=+e.target.value)
 const stairs=(x,y)=>update(p=>p.nodes.push({kind:'Stairs',label:'Stairs '+(nodes.length+1),floor,x,y}))
 $('stairs16').onclick=()=>stairs(.5,.5)
 $('stairs16').ondragstart=e=>e.dataTransfer.setData('application/x-siet','stairs')
 canvas.ondragover=e=>{if(e.dataTransfer.types.includes('application/x-siet'))e.preventDefault()}
 canvas.ondrop=e=>{
  if(e.dataTransfer.getData('application/x-siet')!=='stairs')return
  e.preventDefault();const r=canvas.getBoundingClientRect();stairs((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height)
 }
 if(!nodes.length)return
 const a=$('pointA16'),b=$('pointB16')
 a.value=nodes.findIndex(n=>n.floor===floor&&n.kind==='Room')
 if(a.selectedIndex<0)a.selectedIndex=0
 a.onchange=()=>{const n=nodes[a.value];$('w16').value=+n.w||24;$('h16').value=+n.h||24;$('dims16').disabled=n.kind!=='Room'}
 a.onchange()
 $('dims16').onclick=()=>update(p=>{
  for(const k of ['w','h']){
   const v=$(k+'16').valueAsNumber
   if(!Number.isFinite(v)||v<4||v>300)throw Error('Use 4–300 pixels.')
   p.nodes[a.value][k]=v
  }
 })
 const matches=l=>l.includes(+a.value)&&l.includes(+b.value)
 $('edge16').onclick=()=>update(p=>{
  if(a.value===b.value||links.some(matches)||!permittedLink(p,nodes[a.value],nodes[b.value]))throw Error('Choose two distinct, unconnected, accessible points.')
  p.links.push([+a.value,+b.value])
 })
 $('cut16').onclick=()=>{if(a.value!==b.value)update(p=>p.links=p.links.filter(l=>!matches(l)))}
}
