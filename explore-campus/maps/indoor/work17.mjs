import {permittedLink} from './design.mjs'
const xy=n=>[n.x*800,n.y*460]
const on=(p,l)=>p.floor===l
const gap=(a,b)=>Math.hypot((a.x-b.x)*800,(a.y-b.y)*460)
const shapes={rectangle:'M-50 -50H50V50H-50Z',L:'M-50 -50H0V0H50V50H-50Z',T:'M-50 -50H50V-10H15V50H-15V-10H-50Z',U:'M-50 -50H-20V12H20V-50H50V50H-50Z'}
const furnishings={Desk:'▰',Chair:'▣',Bed:'▤',Table:'◯',Shelf:'▥'}
export function transformLevel(plan,floor,op){
 const pts=[]
 for(const a of [plan.nodes,plan.furniture17,plan.annotations])for(const p of a||[])if(on(p,floor))pts.push(p)
 for(const wall of plan.walls||[])if(on(wall,floor))pts.push(wall.a,wall.b)
 for(const z of plan.zones||[])if(on(z,floor))pts.push(...z.pts)
 const next=pts.map(({x,y})=>op==='mirror'?[1-x,y]:op==='half'?[1-x,1-y]:[.5-(y-.5)*460/800,.5+(x-.5)*800/460])
 if(next.some(p=>p.some(v=>v<0||v>1)))throw Error('Rotation would clip the plan. Use 180° or move points inward.')
 pts.forEach((p,i)=>{
  ;[p.x,p.y]=next[i]
  if(p.kind){
   p.rot=op==='mirror'?-(+p.rot||0):(+p.rot||0)+(op==='half'?180:90)
   if(op==='mirror')p.flipped17=!p.flipped17
  }
 })
 return plan
}
export function doorPoint(room,corridor){
 const dx=(corridor.x-room.x)*800,dy=(corridor.y-room.y)*460
 const a=(room.rot||0)*Math.PI/180,x=dx*Math.cos(a)+dy*Math.sin(a),y=dy*Math.cos(a)-dx*Math.sin(a)
 const t=Math.min(1,(room.w||24)/2/Math.abs(x||1e-6),(room.h||24)/2/Math.abs(y||1e-6))
 return {x:room.x+dx*t/800,y:room.y+dy*t/460}
}
export function roomShape17(ctx,n,w,h){
 if(n.flipped17)ctx.scale(-1,1)
 ctx.scale(w/100,h/100)
 ctx.fill(new Path2D(Object.hasOwn(shapes,n.shape17)?shapes[n.shape17]:shapes.rectangle))
}
export function floor17({$,floor,canvas,plan,esc,notice,store,guest,download,replace,route}){
 const {nodes,links}=plan
 const rooms=nodes.map((n,i)=>[n,i]).filter(([n])=>on(n,floor)&&n.kind==='Room')
 const levels=[...new Set(nodes.map(n=>n.floor))].filter(n=>n!==floor)
 const box=document.createElement('details')
 box.id='work17'
 const opts=a=>Object.keys(a).map(k=>'<option>'+k+'</option>').join('')
 const button=(id,t)=>'<button type="button" data-floor17="'+id+'">'+t+'</button>'
 let snapshots=[]
 if(!guest)try{snapshots=JSON.parse(localStorage.getItem(store()+'.versions16'))||[]}catch{}
 box.innerHTML='<summary>Floor design · level '+floor+'</summary><p>Draft geometry only. Review suggested connections against an actual floor plan. Transformations leave the reference photograph unchanged.</p>'+
 '<div class="row17">'+button('mirror','Mirror')+button('rotate','Rotate 90°')+button('half','Rotate 180°')+button('svg','Export SVG')+'</div><h4>Room selection</h4><div class="roomList17">'+rooms.map(([n,i])=>'<label><input type="checkbox" data-room17="'+i+'"> '+esc(n.label)+' '+esc(n.group17||'')+'</label>').join('')+'</div>'+
 button('all','All rooms')+button('group','Group selected')+button('ungroup','Ungroup')+
 '<label>Wing<input id="wing17" maxlength="10" value="A"></label>'+button('number','Renumber selection')+
 '<label>Room shape<select id="shape17">'+opts(shapes)+'</select></label>'+button('shape','Apply shape')+
 '<div class="row17">'+['←','→','↑','↓'].map((n,i)=>button('shift'+i,n)).join('')+'</div><h4>Furniture</h4>'+Object.entries(furnishings).map(([k,v])=>'<button draggable="true" data-piece17="'+k+'">'+v+' '+k+'</button>').join('')+button('remove','Remove last piece')+
 '<p>Drag onto the floor drawing, or select a room and tap a piece.</p><h4>Draft suggestions</h4>'+button('doors','Suggest doors')+button('middle','Generate corridor centreline')+button('stairs','Suggest stair alignment')+
 '<label>Overlay level<select id="overlay17"><option value="">None</option>'+levels.map(l=>'<option>'+l+'</option>').join('')+'</select></label><canvas id="revision17" width="800" height="460"></canvas>'+
 '<label>Compare snapshot<select id="revisionSelect17"><option value="">None</option>'+snapshots.map((x,i)=>'<option value="'+i+'">'+esc(new Date(x.at).toLocaleString())+'</option>').join('')+'</select></label><p id="diff17"></p>'+
 button('debug','Trace selected route')+button('matrix','Room connectivity')+'<div id="output17" class="scroll17"></div>'
 $('work16').before(box)
 const selected=()=>[...box.querySelectorAll('[data-room17]:checked')].map(e=>+e.dataset.room17)
 const update=fn=>{
  try{
   const ids=selected(),copy=structuredClone(plan);fn(copy);replace(copy)
   $('work17').open=true
   for(const el of $('work17').querySelectorAll('[data-room17]'))el.checked=ids.includes(+el.dataset.room17)
  }catch(e){notice(e.message)}
 }
 const out=$('output17'),pen=$('revision17').getContext('2d')
 const draw=(trace=[])=>{
  pen.fillStyle='#102e44';pen.fillRect(0,0,800,460)
  const line=(a,b,col,w=5)=>{pen.beginPath();pen.moveTo(...xy(a));pen.lineTo(...xy(b));pen.lineWidth=w;pen.strokeStyle=col;pen.stroke()}
  function layer(d,l,col){
   for(const [i,j] of d.links)if(on(d.nodes[i],l)&&on(d.nodes[j],l))line(d.nodes[i],d.nodes[j],col)
   for(const w of d.walls||[])if(on(w,l))line(w.a,w.b,col,8)
   for(const n of d.nodes)if(on(n,l)){
    pen.save();pen.translate(...xy(n));pen.rotate((+n.rot||0)*Math.PI/180);pen.fillStyle=col;roomShape17(pen,n,n.w||16,n.h||16);pen.restore()
   }
  }
  const old=snapshots[$('revisionSelect17').value]?.plan
  if($('overlay17').value!=='')layer(plan,+$('overlay17').value,'#b9a5f2a6')
  if(old)layer(old,floor,'#ff7755')
  layer(plan,floor,'#5bbec7bb')
  const diff=$('diff17')
  diff.textContent='Current · teal / overlay · violet'
  if(old){
   let changes=0
   for(const [i,n] of nodes.entries())if(on(n,floor)&&JSON.stringify(n)!==JSON.stringify(old.nodes[i])){
    changes++;pen.strokeStyle='#ffdf63';pen.lineWidth=3;pen.beginPath();pen.arc(...xy(n),18,0,Math.PI*2);pen.stroke()
   }
   diff.textContent+=' / old · coral / changed or added points · '+changes+' in yellow / net links · '+(links.length-old.links.length)
  }
  trace.slice(1).forEach((j,i)=>{if(on(nodes[j],floor)&&on(nodes[trace[i]],floor))line(nodes[trace[i]],nodes[j],'#ffee46',7)})
 }
 $('overlay17').onchange=$('revisionSelect17').onchange=()=>draw()
 box.ontoggle=()=>{if(box.open)draw()}
 function furniture(kind,x,y){
  if(!Object.hasOwn(furnishings,kind))return
  update(p=>{if((p.furniture17||[]).length>=500)throw Error('Furniture limit reached.');(p.furniture17??=[]).push({kind,x,y,floor})})
 }
 box.ondragstart=e=>{if(e.target.dataset.piece17)e.dataTransfer.setData('application/x-furniture',e.target.dataset.piece17)}
 for(const el of [canvas,$('revision17')]){
  el.addEventListener('dragover',e=>{if(e.dataTransfer.types.includes('application/x-furniture'))e.preventDefault()})
  el.addEventListener('drop',e=>{
   const k=e.dataTransfer.getData('application/x-furniture')
   if(!k)return
   e.preventDefault();const r=el.getBoundingClientRect();furniture(k,(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height)
  })
 }
 box.onchange=e=>{
  const id=e.target.dataset.room17,g=nodes[id]?.group17
  if(g)for(const input of box.querySelectorAll('[data-room17]'))if(nodes[input.dataset.room17].group17===g)input.checked=e.target.checked
 }
 box.onclick=e=>{
  const k=e.target.dataset.floor17,ids=selected(),piece=e.target.dataset.piece17
  if(piece){const n=nodes[ids[0]];return furniture(piece,n?.x??.5,n?.y??.5)}
  if(!k)return
  if(k==='svg'){
   const coords=p=>xy(p).join(' ')
   const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 460"><rect width="800" height="460" fill="#edf6fa"/>'+
    (plan.walls||[]).filter(w=>on(w,floor)).map(w=>'<path d="M'+coords(w.a)+' L'+coords(w.b)+'" stroke="#182f45" stroke-width="6"/>').join('')+
    links.filter(([i,j])=>on(nodes[i],floor)&&on(nodes[j],floor)).map(([i,j])=>'<path d="M'+coords(nodes[i])+' L'+coords(nodes[j])+'" stroke="#54838e" stroke-width="4"/>').join('')+
    nodes.filter(n=>on(n,floor)).map(n=>'<g transform="translate('+coords(n)+')"><path fill="#76d3bc" d="'+(Object.hasOwn(shapes,n.shape17)?shapes[n.shape17]:shapes.rectangle)+'" transform="rotate('+(+n.rot||0)+') scale('+((n.flipped17?-1:1)*(+n.w||24)/100)+' '+((+n.h||24)/100)+')"/><text y="-10" text-anchor="middle" font-size="12">'+esc(n.label)+'</text></g>').join('')+
    (plan.furniture17||[]).filter(n=>on(n,floor)).map(n=>'<text transform="translate('+coords(n)+')">'+esc(furnishings[n.kind]||'')+'</text>').join('')+'<text x="12" y="448">Unverified draft · Level '+floor+'</text></svg>'
   return download('floor-'+floor+'.svg',svg,'image/svg+xml')
  }
  if(['half','mirror','rotate'].includes(k))return update(p=>transformLevel(p,floor,k))
  if(k==='all'){for(const input of box.querySelectorAll('[data-room17]'))input.checked=true;return}
  if(k==='remove')return update(p=>{const i=p.furniture17?.findLastIndex(n=>on(n,floor));if(i>=0)p.furniture17.splice(i,1)})
  if(k==='matrix'){
   const adj=nodes.map(()=>[])
   for(const [a,b] of links)for(const [i,j] of [[a,b],[b,a]]){
    const u=nodes[i],v=nodes[j]
    if(permittedLink(plan,u,v)&&!(u.kind==='Stairs'&&(u.dir==='Up'&&v.floor<u.floor||u.dir==='Down'&&v.floor>u.floor)))adj[i].push(j)
   }
   const sample=ids.length?rooms.filter(([,i])=>ids.includes(i)):rooms
   out.innerHTML='<p>✓ reachable through permitted links. Select rooms to narrow the table.</p><table><tr><th>Room</th>'+sample.map(([n])=>'<th>'+esc(n.label)+'</th>').join('')+'</tr>'+sample.map(([n,i])=>{
    const visited=new Set([i]);for(const j of visited)for(const next of adj[j])visited.add(next)
    return '<tr><th>'+esc(n.label)+'</th>'+sample.map(([,j])=>'<td>'+(visited.has(j)?'✓':'—')+'</td>').join('')+'</tr>'
   }).join('')+'</table>';return
  }
  if(k==='debug'){
   const ids=route();draw(ids)
   out.textContent=(ids.length?ids.map(i=>nodes[i].label).join(' → '):'No connected route between selected points.')+' · Blocked links: '+(links.filter(([i,j])=>!permittedLink(plan,nodes[i],nodes[j])).map(([i,j])=>nodes[i].label+' → '+nodes[j].label).join(', ')||'none');return
  }
  if(['doors','stairs','middle'].includes(k)){
   const draft=structuredClone(plan),changes=[]
   const nearest=(n,items)=>items.sort((a,b)=>gap(n,a)-gap(n,b))[0]
   if(k==='stairs')for(const n of draft.nodes.filter(n=>on(n,floor)&&n.kind==='Stairs')){
    const ref=nearest(n,nodes.filter(a=>a.kind==='Stairs'&&Math.abs(a.floor-floor)===1))
    if(ref){changes.push(n.label+' ↔ '+ref.label);n.x=ref.x;n.y=ref.y}
   }
   if(k==='doors')for(const [n,i] of rooms){
    const hall=nearest(n,nodes.filter(a=>on(a,floor)&&a.kind==='Corridor'))
    if(!hall||links.some(pair=>pair.includes(i)&&pair.some(j=>nodes[j].kind==='Door')))continue
    const door={...doorPoint(n,hall),kind:'Door',floor,label:'Draft door '+(i+1)}
    const j=draft.nodes.push(door)-1
    if(permittedLink(draft,door,n))draft.links.push([i,j])
    if(permittedLink(draft,door,hall))draft.links.push([j,nodes.indexOf(hall)])
    changes.push(n.label+' → '+hall.label)
   }
   if(k==='middle'){
    const walls=(plan.walls||[]).filter(w=>on(w,floor))
    if(walls.length<2){out.textContent='Draw two parallel corridor walls first.';return}
    const [a,z]=walls.slice(-2),[u,v]=gap(a.a,z.a)<gap(a.a,z.b)?[z.a,z.b]:[z.b,z.a]
    const vector=(a,b)=>[(b.x-a.x)*800,(b.y-a.y)*460]
    const [x,y]=vector(a.a,a.b),[dx,dy]=vector(u,v)
    if(x*dx+y*dy<.94*gap(a.a,a.b)*gap(u,v)||Math.min(gap(a.a,a.b),gap(u,v))<4){out.textContent='Use parallel walls with overlapping lengths.';return}
    const add=(p,q)=>draft.nodes.push({floor,kind:'Corridor',label:'Centre '+draft.nodes.length,x:(p.x+q.x)/2,y:(p.y+q.y)/2})-1
    const pair=[add(a.a,u),add(a.b,v)]
    if(!permittedLink(draft,...pair.map(i=>draft.nodes[i]))){out.textContent='A wall blocks the proposed line.';return}
    draft.links.push(pair);changes.push('Connect the midpoints between your last two wall edges.')
   }
   out.textContent=changes.join(' · ')||'No candidates on this level.'
   if(changes.length){
    const apply=document.createElement('button');apply.textContent='Apply to draft'
    apply.onclick=()=>update(p=>Object.assign(p,draft));out.append(apply)
   }
   return
  }
  if(!ids.length){out.textContent='Select rooms first.';return}
  const group='G'+Date.now().toString(36).slice(-5)
  update(p=>ids.sort((a,b)=>nodes[a].y-nodes[b].y||nodes[a].x-nodes[b].x).forEach((i,j)=>{
   const n=p.nodes[i]
   if(k==='shape')n.shape17=$('shape17').value
   if(k==='number')n.label=($('wing17').value.trim()||'A')+'-'+floor+'-'+String(j+1).padStart(2,'0')
   if(k==='group')n.group17=group
   if(k==='ungroup')delete n.group17
   if(k.startsWith('shift')){const [dx,dy]=[[-8,0],[8,0],[0,-8],[0,8]][+k.at(-1)];n.x+=dx/800;n.y+=dy/460}
  }))
 }
}
export function drawFurniture17(ctx,plan,floor){
 ctx.save();ctx.font='26px system-ui';ctx.textAlign='center';ctx.fillStyle='#ffce79'
 for(const n of plan.furniture17||[])if(n.floor===floor)ctx.fillText(furnishings[n.kind],...xy(n))
 ctx.restore()
}
