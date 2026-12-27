import {floor17,roomShape17,drawFurniture17} from './work17.mjs'
import {workshop} from './workshop.mjs'
import {permittedLink,edit13} from './design.mjs'
import {floorExtensions,indoorMeasure} from './studio.mjs'
import {levelView,components} from './levels.mjs'
// Plans are independent of the outdoor KML and never inferred from model heights.
export function floorPath(plan,a,b,liftOnly=false){
 const queue=[[a]],seen=new Set([a])
 while(queue.length){
 const path=queue.shift(),last=path.at(-1)
 if(last===b)return path
 for(const pair of plan.links)if(pair.includes(last)){
 const to=pair.find(x=>x!==last)
 const src=plan.nodes[last],dst=plan.nodes[to]
 if(dst&&!permittedLink(plan,src,dst))continue
 if(dst&&src.kind==='Stairs'&&((src.dir==='Up'&&dst.floor<src.floor)||(src.dir==='Down'&&dst.floor>src.floor)))continue
 if(to==null||seen.has(to)||liftOnly&&plan.nodes[to].kind==='Stairs')continue
 seen.add(to);queue.push([...path,to])
 }
 }
 return []
}
export function floorEditor(c,{buildings,place,name,esc,options,notice,hosted,call,download,guest,key,route,connection,reduced,t,qr}){
 let building=buildings.find(p=>p.id===place)||buildings[0],floor=0,plan,start=0,end=0,path=[],stamp='',drag=-1,avoidStairs=false
 const $=id=>c.querySelector('#'+id),store=()=>key+'.floor.'+building.id
 const tools={show:false,snap:true}
 const past=[],future=[],backgrounds=new Map()
 let repaint,checkpoint='',drawing=false,sceneMode=false,spacing=1.5,linkStart=null,playToken=0
 function load(){
 tools.pts=tools.proposed=[];tools.mode=tools.first=null;past.length=future.length=0;linkStart=null;playToken++
 plan={nodes:[],links:[]};path=[];drawing=false;floor=start=end=0;stamp=''
 try{if(connection?.id===building.id&&guest&&connection.plan)plan=check(connection.plan);else if(!guest&&localStorage.getItem(store()))plan=check(JSON.parse(localStorage.getItem(store())))}catch{}
 checkpoint=JSON.stringify(plan)
 if(connection?.anchor&&connection.id===building.id){
  const n=plan.nodes[connection.start]
  if(n&&n.label===connection.anchor&&confirm('Set the indoor start to '+n.label+' on level '+n.floor+'?')){start=end=connection.start;floor=n.floor}
  else notice('Check the room and saved plan.')
  connection=null
 }
 if(connection?.id===building.id&&plan.nodes[connection.start]&&plan.nodes[connection.end]){
  avoidStairs=!!connection.avoidStairs;start=connection.start;end=connection.end;floor=plan.nodes[start].floor;path=floorPath(plan,start,end)
 }
 render();if(path.length)$('find').click()
 }
 const kinds=['Door','Room','Corridor','Entrance','Stairs','Lift']
 function check(p){
 if(!Array.isArray(p.nodes)||!Array.isArray(p.links)||p.nodes.length>500||p.links.length>2000||p.nodes.some(n=>!kinds.includes(n.kind)||typeof n.label!=='string'||!n.label.trim()||n.label.length>80||!Number.isInteger(n.floor)||n.floor< -5||n.floor>60||![n.x,n.y].every(v=>Number.isFinite(v)&&v>=0&&v<=1)))throw Error('Invalid plan')
 if(p.furniture17&&(!Array.isArray(p.furniture17)||p.furniture17.length>500||p.furniture17.some(n=>!n||!Number.isInteger(n.floor)||!['Bed','Table','Chair','Desk','Shelf'].includes(n.kind)||![n.x,n.y].every(v=>Number.isFinite(v)&&v>=0&&v<=1))))throw Error('Invalid furniture')
 if(p.walls&&(!Array.isArray(p.walls)||p.walls.length>2000||p.walls.some(w=>![w.a,w.b].every(pt=>pt&&Number.isFinite(pt.x)&&Number.isFinite(pt.y)))))throw Error('Invalid walls')
 if(p.guides&&(typeof p.guides!=='object'||Object.values(p.guides).some(g=>!g||!Object.values(g).every(Number.isFinite))))throw Error('Invalid calibration')
 if(p.zones&&(!Array.isArray(p.zones)||p.zones.some(z=>!Array.isArray(z.pts)||z.pts.length<3||z.pts.some(p=>![p.x,p.y].every(Number.isFinite)))))throw Error('Invalid polygon')
 if(p.annotations&&!Array.isArray(p.annotations))throw Error('Invalid annotations')
 for(let edge of p.links){
 if(!Array.isArray(edge)||edge.length!==2||edge.some(i=>!Number.isInteger(i)||!p.nodes[i])||edge[0]===edge[1])throw Error('Invalid connection')
 let [a,b]=edge.map(i=>p.nodes[i])
 if(a.floor!==b.floor&&(a.kind!==b.kind||!['Stairs','Lift'].includes(a.kind)))throw Error('Connect levels using paired stairs or paired lifts.')
 }
 return p
 }
 function save(restore=false){
 check(plan);path=[];playToken++
 const value=JSON.stringify(plan)
 if(!restore&&value!==checkpoint){past.push(checkpoint);if(past.length>40)past.shift();future.length=0}
 checkpoint=value
 if(connection?.id===building.id)connection.plan=plan
 if(!guest)try{localStorage.setItem(store(),JSON.stringify(plan))}catch{notice('Storage full. Export your draft.')}
 render()
 }
 function rewind(source,dest){
 if(!source.length)return
 dest.push(checkpoint);plan=JSON.parse(source.pop());start=0;end=Math.max(0,plan.nodes.length-1)
 floor=plan.nodes[end]?.floor||0;linkStart=null;save(true);$('draft').open=true
 }
 const autoLabel=(level,kind,nodes=plan.nodes)=>{
 let k=1,label
 do{label=(kind==='Room'?'R':kind+' ')+level+'-'+String(k++).padStart(2,'0')}while(nodes.some(n=>n.label===label))
 return label
 }
 function render(){
 playToken++
 const items=plan.nodes.map((n,i)=>[i,'L'+n.floor+' · '+n.label+' · '+n.kind])
 c.innerHTML='<select id="block" aria-label="Building">'+options(buildings.map(p=>[p.id,name(p)]),building.id)+'</select><p>Unverified schematic · '+plan.nodes.length+' points. No indoor GPS. Check corridors before use.</p><div class="stack"><button id="outdoor">Outdoor directions</button><button id="lower">−</button><b>Level '+floor+'</b><button id="higher">+</button></div><canvas id="floorMap" width="800" height="460" aria-label="Indoor draft"></canvas><div id="walkthrough"></div>'+
 '<label>Search rooms and levels<input type="search" id="roomQuery" placeholder="Find a room in this diagram"></label><div id="roomResults"></div><label>From<select id="nodeA">'+options(items,start)+'</select></label><label>To<select id="nodeB">'+options(items,end)+'</select></label><label><input type="checkbox" id="liftOnly"> Exclude stair nodes</label><button id="find" class="primary">Trace indoor route</button>'+
 '<details '+(plan.nodes.length?'':'open')+' id="draft"><summary>Edit floor diagram</summary><p>Name a point, choose its type and tap the grid to place it. Drag to adjust. Connect points only along real corridors. Level 0 is ground.</p><input placeholder="Room or landmark" maxlength="80" id="room"><select id="nodeType">'+options(kinds.map(k=>[k,k]),'Room')+'</select><button id="join">Link From and To</button><button id="unlink">Unlink</button><button id="removeNode">Delete To</button></details><button id="exportPlan">Export JSON</button><label>Import JSON<input id="importPlan" type="file" accept=".json"></label>'+(hosted?'<button id="loadPlan">Load campus plan</button><button id="publishPlan">Publish as admin</button>':'')
 $('floorMap').insertAdjacentHTML('beforebegin','<div class="stack"><button id="toggle3">'+(sceneMode?'2D':'3D')+'</button><button id="connectivity">Check connections</button><button id="animatePath">Play route</button></div><section id="modelPanel" hidden><canvas width="800" height="460" id="level3d"></canvas><label>Floor spacing<input type="range" min="0" max="4" step=".1" id="spacing" value="'+spacing+'"></label><small>Drag to rotate · schematic only</small></section>')
 $('draft').insertAdjacentHTML('afterbegin','<div class="stack"><button id="undo" '+(past.length?'':'disabled')+'>Undo</button><button id="redo" '+(future.length?'':'disabled')+'>Redo</button><button id="copyFloor">Copy to next level</button><button id="drawCorridor" aria-pressed="'+drawing+'">Draw corridor</button><button id="dragRoom" draggable="true">Drag a room</button></div><small>Leave names blank for automatic numbering. Draw corridors by tapping successive points.</small><label>Floor image · local reference<input type="file" accept="image/png,image/jpeg,image/webp" id="floorImage"></label><button id="eraseImage">Remove image</button>')
 $('find').insertAdjacentHTML('afterend','<details><summary>Connect outdoor and indoor routes</summary><label>Outdoor door<select id="door">'+options((building.gates||[]).map((g,i)=>[i,g.label]),0)+'</select></label><label>Matching indoor entrance<select id="entry">'+options(items.filter(([i])=>plan.nodes[i].kind==="Entrance"),start)+'</select></label><button id="linkDoor">Navigate to door, then room</button></details>')
 let canvas=$('floorMap'),ctx=canvas.getContext('2d'),nodes=plan.nodes
 floorExtensions({c,$,floor,building,buildings,plan,end,esc,options,notice,download,save,store,guest,qr,tools,trace,key,path:()=>path,rerender:render,
 openLevel:i=>{end=i;floor=nodes[i].floor;path=[];render()},
 restore:p=>{try{plan=check(p);start=end=0;floor=plan.nodes[0]?.floor||0;save()}catch(e){notice(e.message)}}})
 const bgKey=store()+'.'+floor
 const design=edit13({$,plan,floor,tools,building,esc,save,notice,download,backgrounds,bgKey,render,draw,autoLabel,nodeIndex:end,
 indices:()=>[start,end],getPath:floorPath,replace:p=>{plan=check(p);start=end=0;tools.pts=[];tools.proposed=[];tools.mode=tools.first=null;save()}})
 workshop({c,$,canvas,floor,plan,esc,store,guest,notice:msg=>notice(t(msg)),t,replace:(p,l)=>{plan=check(p);start=end=0;floor=l;tools.pts=[];tools.proposed=[];tools.mode=tools.first=null;save()}})
 floor17({$,floor,canvas,plan,esc,notice,store,guest,download,replace:p=>{plan=check(p);tools.first=tools.mode=null;save()},route:()=>floorPath(plan,start,end,avoidStairs)})
 canvas.hidden=!!sceneMode;canvas.style.display=sceneMode?'none':'block';$('modelPanel').hidden=!sceneMode
 $('toggle3').onclick=()=>{sceneMode=!sceneMode;render()}
 $('undo').onclick=()=>rewind(past,future);$('redo').onclick=()=>rewind(future,past)
 $('copyFloor').onclick=()=>{
  if(floor>=60||nodes.some(n=>n.floor===floor+1)||!nodes.some(n=>n.floor===floor))return notice('Choose a populated floor with an empty level above.')
  const clone=structuredClone(plan),map=new Map()
  nodes.forEach((n,i)=>{if(n.floor===floor){map.set(i,clone.nodes.length);clone.nodes.push({...n,label:autoLabel(floor+1,n.kind,clone.nodes),floor:floor+1})}})
  for(const [a,b] of plan.links)if(map.has(a)&&map.has(b))clone.links.push([map.get(a),map.get(b)])
  try{plan=check(clone);floor++;linkStart=null;save()}catch(e){notice(e.message)}
 }
 $('connectivity').onclick=()=>{
  const groups=components(plan)
  notice(!nodes.length?'No points yet':groups.length===1?'All points connected':'Disconnected groups · '+groups.map(g=>nodes[g[0]].label+' ('+g.length+')').join(' / '))
 }
 $('linkDoor').onclick=()=>{
  const input=$('entry').value
  if(!input||!nodes[end]||+input===end)return notice('Select an indoor entrance and a different destination.')
  const entry=+input,gate=+$('door').value
  if(!floorPath(plan,entry,end,avoidStairs).length||building.gates[gate]?.closed)return notice('No connection recorded.')
  if(confirm(t('Confirm the matching door. Indoor tracking is manual.')))route(building,{id:building.id,start:entry,end,gate,avoidStairs,plan})
 }
 $('drawCorridor').onclick=()=>{drawing=!drawing;$('draft').open=true;linkStart=null;$('drawCorridor').setAttribute('aria-pressed',drawing)}
 $('dragRoom').ondragstart=e=>e.dataTransfer.setData('text/plain','SIET-room')
 canvas.ondragover=e=>e.preventDefault()
 canvas.ondrop=e=>{e.preventDefault();if(e.dataTransfer.getData('text/plain')==='SIET-room'&&nodes.length<500){
  nodes.push({...mouse(e),floor,kind:'Room',label:$('room').value.trim()||autoLabel(floor,'Room')});end=nodes.length-1;save();$('draft').open=true
 }}
 $('floorImage').onchange=async e=>{
  try{
   const f=e.target.files[0];if(!f)return
   if(!/^image\/(png|jpeg|webp)$/.test(f.type)||f.size>8000000)throw Error('Use PNG, JPEG or WebP under 8 MB.')
   const bitmap=await createImageBitmap(f,{resizeWidth:1200})
   if(!canvas.isConnected){bitmap.close();return}
   backgrounds.get(bgKey)?.close?.();backgrounds.set(bgKey,bitmap);draw()
  }catch(e){notice(e.message)}
 }
 $('eraseImage').onclick=()=>{backgrounds.get(bgKey)?.close?.();backgrounds.delete(bgKey);draw()}
 repaint=draw
 const xy=n=>[n.x*800,n.y*460]
 function draw(){
 if(sceneMode){
  const spread=levelView($('level3d'),plan,floor,path,reduced,t)
  spread(spacing);$('spacing').oninput=e=>{spacing=+e.target.value;spread(spacing)}
 }
 ctx.clearRect(0,0,800,460)
 const bg=backgrounds.get(bgKey)
 if(bg&&tools.layers.image!==false){
 const g=plan.guides?.[floor]||{},scale=(g.scale||100)/100
 ctx.save();ctx.globalAlpha=.67;ctx.translate(400+(g.x||0),230+(g.y||0));ctx.rotate((g.rotation||0)*Math.PI/180);ctx.scale(scale,scale);ctx.drawImage(bg,-400,-230,800,460);ctx.restore()
 }
 for(const wall of plan.walls||[])if(wall.floor===floor&&tools.layers.walls!==false){
 ctx.strokeStyle='#e1e6ff';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(...xy(wall.a));ctx.lineTo(...xy(wall.b));ctx.stroke()
 }
 ctx.fillStyle='#6f9eab';for(let x=20;x<800;x+=40)for(let y=20;y<460;y+=40)ctx.fillRect(x,y,2,2)
 design.paint(ctx)
 for(let [a,b] of plan.links)if(tools.layers.links!==false&&nodes[a].floor===floor&&nodes[b].floor===floor){
 ctx.beginPath();ctx.moveTo(...xy(nodes[a]));ctx.lineTo(...xy(nodes[b]));ctx.strokeStyle=!permittedLink(plan,nodes[a],nodes[b])?'#ff4343':path.includes(a)&&path.includes(b)&&Math.abs(path.indexOf(a)-path.indexOf(b))===1?'#49ffbb':'#808da8';ctx.lineWidth=Math.max(2,Math.min(32,+plan.corridorWidth||8));ctx.stroke()
 }
 ctx.font='bold 22px system-ui';ctx.textAlign='center'
 nodes.forEach((n,i)=>{
 if(n.floor!==floor||tools.layers.symbols===false)return
 let [x,y]=xy(n);ctx.fillStyle=path.includes(i)?'#6affca':n.kind==='Room'?'#f7ca72':'#97cfff'
 ctx.save();ctx.translate(x,y);ctx.rotate((+n.rot||0)*Math.PI/180)
 if(!path.includes(i)){if(n.kind==='Door')ctx.fillStyle='#ff8457';if(/^#[a-f0-9]{6}$/i.test(n.tint))ctx.fillStyle=n.tint}
 const w=+n.w||24,h=+n.h||24;roomShape17(ctx,n,w,h);ctx.restore();ctx.fillStyle='white';ctx.fillText(n.label,Math.min(720,Math.max(80,x)),y>50?y-18:y+36,155)
 })
 drawFurniture17(ctx,plan,floor)
 if(!bg&&!nodes.some(n=>n.floor===floor)){ctx.fillStyle='#b9d9df';ctx.fillText(t('No plan recorded for this level'),400,225)}
 }
 $('liftOnly').checked=avoidStairs
 $('liftOnly').onchange=e=>{avoidStairs=e.target.checked;if(path.length)trace()}
 function trace(){
 playToken++
 if(start===end||!nodes[start]||!nodes[end])return notice('Select two different points.')
 path=floorPath(plan,start,end,$('liftOnly').checked);draw()
 $('walkthrough').innerHTML=path.length?path.map(i=>'<button data-level="'+nodes[i].floor+'">L'+nodes[i].floor+' · '+esc(nodes[i].label)+'</button>').join(' → '):'No connection recorded.'
 if(path.length){const m=indoorMeasure(plan,path);$('walkthrough').append(document.createTextNode(m==null?' · Set grid widths and level heights for distance.':' · ~'+m.toFixed(1)+' m including vertical rise'))}
 $('walkthrough').onclick=e=>{if(e.target.dataset.level){floor=+e.target.dataset.level;render();trace()}}
 }
 $('animatePath').onclick=()=>{
  if(!path.length)trace()
  if(!path.length||!$('walkthrough').childElementCount)return
  if(reduced)return notice('Select a step to change floors.')
  const savedPath=path.slice();let stop=++playToken
  let i=0,since=performance.now(),currentFloor=floor
  function frame(now){
   if(stop!==playToken||!c.isConnected||!c.closest('dialog')?.open)return
   const a=nodes[savedPath[i]],b=nodes[savedPath[i+1]]||a
   if(a.floor!==currentFloor||sceneMode){
    floor=currentFloor=a.floor;sceneMode=false;render();trace();stop=playToken
   }
   const pos=Math.min(1,(now-since)/1100)
   const [x,y]=xy(a),[u,v]=xy(b)
   const pen=$('floorMap').getContext('2d');repaint()
   pen.beginPath();pen.arc(x+(u-x)*(a.floor===b.floor?pos:0),y+(v-y)*(a.floor===b.floor?pos:0),11,0,7);pen.fillStyle='#fc583d';pen.fill()
   if(a.floor!==b.floor){
    const up=b.floor>a.floor?1:-1
    pen.save();pen.fillStyle='#103048';pen.fillRect(250,100,300,260)
    pen.fillStyle='#99f4d2'
    if(a.kind==='Lift'){pen.fillRect(330,200-up*(pos-.5)*140,140,60)}
    else for(let j=0;j<7;j++)pen.fillRect(284+j*30,218-up*(j-3-pos)*24,31,12)
    pen.fillStyle='white';pen.fillText(a.kind+' · L'+a.floor+' → L'+b.floor,400,338);pen.restore()
   }
   if(pos>=1){i++;since=now}
   if(i<savedPath.length)requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
 }
 function change(n){tools.pts=[];tools.proposed=[];tools.mode=tools.first=null;linkStart=null;floor=Math.max(-5,Math.min(60,n));render();if(path.length)trace()}
 $('block').onchange=e=>{building=buildings.find(p=>p.id==e.target.value);load()}
 $('outdoor').onclick=()=>route(building)
 $('lower').onclick=()=>change(floor-1);$('higher').onclick=()=>change(floor+1)
 function resetTrace(){playToken++;path=[];$('walkthrough').textContent='';draw()}
 $('nodeA').onchange=e=>{start=+e.target.value;resetTrace()};$('nodeB').onchange=e=>{end=+e.target.value;resetTrace();render()}
 $('find').onclick=trace
 $('roomQuery').oninput=e=>{
 const q=e.target.value.toLowerCase().trim()
 $('roomResults').innerHTML=q?items.filter(([i,text])=>text.toLowerCase().includes(q)).slice(0,12).map(([i,text])=>'<button data-dest="'+i+'">'+esc(text)+'</button>').join('')||'No matching rooms':''
 }
 $('roomResults').onclick=e=>{if(e.target.dataset.dest){end=+e.target.dataset.dest;floor=nodes[end].floor;path=[];render();if(start!==end)trace()}}
 const mouse=e=>{let b=canvas.getBoundingClientRect();return {x:Math.min(.98,Math.max(.02,(e.clientX-b.left)/b.width)),y:Math.min(.95,Math.max(.05,(e.clientY-b.top)/b.height))}}
 canvas.onpointerdown=e=>{
 if(!$('draft').open||sceneMode)return
 let pt=mouse(e)
 if(design.tap(pt))return
 if(tools.mode==='wall'){
  if(!tools.first){tools.first=pt;notice('Tap the second endpoint');return}
  if((plan.walls||[]).length>=2000)return notice('Wall limit reached')
  ;(plan.walls??=[]).push({floor,a:tools.first,b:pt});tools.first=tools.mode=null;save();return
 }
 if(tools.mode==='door'){
  if(nodes.length>=500)return notice('Point limit reached')
  nodes.push({...pt,floor,kind:'Door',label:autoLabel(floor,'Door')});tools.mode=null;end=nodes.length-1;save();return
 }
 if(drawing&&tools.snap&&nodes[linkStart]?.floor===floor){
  const prior=nodes[linkStart]
  if(Math.abs(prior.x-pt.x)<.02)pt.x=prior.x
  if(Math.abs(prior.y-pt.y)<.035)pt.y=prior.y
  for(const [a,b] of plan.links)if(nodes[a].floor===floor&&nodes[b].floor===floor){
   const [x,y]=xy(nodes[a]),[u,v]=xy(nodes[b]),[q,r]=xy(pt)
   const k=((q-x)*(u-x)+(r-y)*(v-y))/((u-x)**2+(v-y)**2)
   if(k>0&&k<1&&Math.hypot(x+k*(u-x)-q,y+k*(v-y)-r)<10){pt={x:(x+k*(u-x))/800,y:(y+k*(v-y))/460};break}
  }
 }
 drag=nodes.findIndex(n=>n.floor===floor&&Math.hypot((n.x-pt.x)*800,(n.y-pt.y)*460)<22)
 if(drawing){
  if(plan.links.length>=2000||nodes.length>=500)return notice('Plan limit reached')
  const index=drag<0?nodes.push({...pt,label:autoLabel(floor,'Corridor'),kind:'Corridor',floor})-1:drag
  drag=-1
  if(nodes[linkStart]?.floor===floor&&linkStart!==index&&!plan.links.some(x=>x.includes(linkStart)&&x.includes(index)))plan.links.push([linkStart,index])
  linkStart=end=index;save();$('draft').open=true;return
 }
 if(drag>=0){if(e.isTrusted)canvas.setPointerCapture(e.pointerId);return}
 let label=$('room').value.trim()||autoLabel(floor,$('nodeType').value)
 if(!label||nodes.length>=500)return notice('Enter a point name first. Maximum 500 points.')
 nodes.push({...pt,label,floor,kind:$('nodeType').value});end=nodes.length-1;save();$('draft').open=true
 }
 canvas.onpointermove=e=>{if(drag>=0){Object.assign(nodes[drag],mouse(e));draw()}}
 canvas.onpointerup=canvas.onpointercancel=()=>{if(drag>=0){drag=-1;save();$('draft').open=true}}
 $('join').onclick=()=>{if(plan.links.some(l=>l.includes(start)&&l.includes(end)))return;plan.links.push([start,end]);try{save()}catch(e){plan.links.pop();notice(e.message)}}
 $('unlink').onclick=()=>{plan.links=plan.links.filter(l=>!l.includes(start)||!l.includes(end));save()}
 $('removeNode').onclick=()=>{if(!nodes[end]||!confirm(t('Remove this point and its links?')))return;plan.links=plan.links.filter(l=>!l.includes(end)).map(l=>l.map(i=>i>end?i-1:i));nodes.splice(end,1);start=end=0;save()}
 $('exportPlan').onclick=()=>download('SIET-'+building.id+'-floors.json',JSON.stringify({...plan,building:building.id}))
 const replace=text=>{let p=check(JSON.parse(text));if(p.building!=null&&p.building!==building.id)throw Error('Wrong building');if(nodes.length&&!confirm(t('Replace the local draft?')))return false;plan=p;start=end=0;floor=nodesLevel();save();return true}
 const nodesLevel=()=>plan.nodes[0]?.floor??0
 $('importPlan').onchange=async e=>{try{const file=e.target.files[0];if(file.size>1500000)throw Error('File too large');replace(await file.text())}catch(e){notice(e.message)}}
 if(hosted){
 $('loadPlan').onclick=async()=>{try{const r=await call('floor',{place:building.id});if(!r)return notice('No campus plan published yet.');if(canvas.isConnected&&replace(r.body))stamp=r.stamp}catch(e){notice(e.message)}}
 $('publishPlan').onclick=async()=>{try{if(!nodes.length||!confirm(t('Publish this unverified plan to visitors?')))return;stamp=await call('publish-floor',{place:building.id,body:JSON.stringify(plan),stamp});notice('Campus draft published')}catch(e){notice(e.message)}}
 }
 draw()
 }
 load()
}
