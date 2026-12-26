// Plans are independent of the outdoor KML and never inferred from model heights.
export function floorPath(plan,a,b,liftOnly=false){
 const queue=[[a]],seen=new Set([a])
 while(queue.length){
 const path=queue.shift(),last=path.at(-1)
 if(last===b)return path
 for(const pair of plan.links)if(pair.includes(last)){
 const to=pair.find(x=>x!==last)
 if(to==null||seen.has(to)||liftOnly&&plan.nodes[to].kind==='Stairs')continue
 seen.add(to);queue.push([...path,to])
 }
 }
 return []
}
export function floorEditor(c,{buildings,place,name,esc,options,notice,hosted,call,download,guest,key,route}){
 let building=buildings.find(p=>p.id===place)||buildings[0],floor=0,plan,start=0,end=0,path=[],stamp='',drag=-1,avoidStairs=false
 const $=id=>c.querySelector('#'+id),store=()=>key+'.floor.'+building.id
 function load(){
 plan={nodes:[],links:[]};path=[];floor=start=end=0;stamp=''
 try{if(!guest&&localStorage.getItem(store()))plan=check(JSON.parse(localStorage.getItem(store())))}catch{}
 render()
 }
 const kinds=['Room','Corridor','Entrance','Stairs','Lift']
 function check(p){
 if(!Array.isArray(p.nodes)||!Array.isArray(p.links)||p.nodes.length>500||p.links.length>2000||p.nodes.some(n=>!kinds.includes(n.kind)||typeof n.label!=='string'||!n.label.trim()||n.label.length>80||!Number.isInteger(n.floor)||n.floor< -5||n.floor>60||![n.x,n.y].every(v=>Number.isFinite(v)&&v>=0&&v<=1)))throw Error('Invalid plan')
 for(let edge of p.links){
 if(!Array.isArray(edge)||edge.length!==2||edge.some(i=>!Number.isInteger(i)||!p.nodes[i])||edge[0]===edge[1])throw Error('Invalid connection')
 let [a,b]=edge.map(i=>p.nodes[i])
 if(a.floor!==b.floor&&(a.kind!==b.kind||!['Stairs','Lift'].includes(a.kind)))throw Error('Connect levels using paired stairs or paired lifts.')
 }
 return p
 }
 function save(){
 check(plan);path=[]
 if(!guest)try{localStorage.setItem(store(),JSON.stringify(plan))}catch{notice('Storage full. Export your draft.')}
 render()
 }
 function render(){
 const items=plan.nodes.map((n,i)=>[i,'L'+n.floor+' · '+n.label+' · '+n.kind])
 c.innerHTML='<select id="block" aria-label="Building">'+options(buildings.map(p=>[p.id,name(p)]),building.id)+'</select><p>Unverified schematic · '+plan.nodes.length+' points. No indoor GPS. Check corridors before use.</p><div class="stack"><button id="outdoor">Outdoor directions</button><button id="lower">−</button><b>Level '+floor+'</b><button id="higher">+</button></div><canvas id="floorMap" width="800" height="460" aria-label="Indoor draft"></canvas><div id="walkthrough"></div>'+
 '<label>Search rooms and levels<input type="search" id="roomQuery" placeholder="Find a room in this diagram"></label><div id="roomResults"></div><label>From<select id="nodeA">'+options(items,start)+'</select></label><label>To<select id="nodeB">'+options(items,end)+'</select></label><label><input type="checkbox" id="liftOnly"> Exclude stair nodes</label><button id="find" class="primary">Trace indoor route</button>'+
 '<details '+(plan.nodes.length?'':'open')+' id="draft"><summary>Edit floor diagram</summary><p>Name a point, choose its type and tap the grid to place it. Drag to adjust. Connect points only along real corridors. Level 0 is ground.</p><input placeholder="Room or landmark" maxlength="80" id="room"><select id="nodeType">'+options(kinds.map(k=>[k,k]),'Room')+'</select><button id="join">Link From and To</button><button id="unlink">Unlink</button><button id="removeNode">Delete To</button></details><button id="exportPlan">Export JSON</button><label>Import JSON<input id="importPlan" type="file" accept=".json"></label>'+(hosted?'<button id="loadPlan">Load campus plan</button><button id="publishPlan">Publish as admin</button>':'')
 let canvas=$('floorMap'),ctx=canvas.getContext('2d'),nodes=plan.nodes
 const xy=n=>[n.x*800,n.y*460]
 function draw(){
 ctx.clearRect(0,0,800,460)
 ctx.fillStyle='#6f9eab';for(let x=20;x<800;x+=40)for(let y=20;y<460;y+=40)ctx.fillRect(x,y,2,2)
 for(let [a,b] of plan.links)if(nodes[a].floor===floor&&nodes[b].floor===floor){
 ctx.beginPath();ctx.moveTo(...xy(nodes[a]));ctx.lineTo(...xy(nodes[b]));ctx.strokeStyle=path.includes(a)&&path.includes(b)&&Math.abs(path.indexOf(a)-path.indexOf(b))===1?'#49ffbb':'#808da8';ctx.lineWidth=8;ctx.stroke()
 }
 ctx.font='bold 22px system-ui';ctx.textAlign='center'
 nodes.forEach((n,i)=>{
 if(n.floor!==floor)return
 let [x,y]=xy(n);ctx.fillStyle=path.includes(i)?'#6affca':n.kind==='Room'?'#f7ca72':'#97cfff'
 ctx.fillRect(x-12,y-12,24,24);ctx.fillStyle='white';ctx.fillText(n.label,Math.min(720,Math.max(80,x)),y>50?y-18:y+36,155)
 })
 if(!nodes.some(n=>n.floor===floor)){ctx.fillStyle='#b9d9df';ctx.fillText('No plan recorded for this level',400,225)}
 }
 $('liftOnly').checked=avoidStairs
 $('liftOnly').onchange=e=>{avoidStairs=e.target.checked;if(path.length)trace()}
 function trace(){
 if(start===end||!nodes[start]||!nodes[end])return notice('Select two different points.')
 path=floorPath(plan,start,end,$('liftOnly').checked);draw()
 $('walkthrough').innerHTML=path.length?path.map(i=>'<button data-level="'+nodes[i].floor+'">L'+nodes[i].floor+' · '+esc(nodes[i].label)+'</button>').join(' → '):'No connection recorded.'
 $('walkthrough').onclick=e=>{if(e.target.dataset.level){floor=+e.target.dataset.level;render();trace()}}
 }
 function change(n){floor=Math.max(-5,Math.min(60,n));render();if(path.length)trace()}
 $('block').onchange=e=>{building=buildings.find(p=>p.id==e.target.value);load()}
 $('outdoor').onclick=()=>route(building)
 $('lower').onclick=()=>change(floor-1);$('higher').onclick=()=>change(floor+1)
 function resetTrace(){path=[];$('walkthrough').textContent='';draw()}
 $('nodeA').onchange=e=>{start=+e.target.value;resetTrace()};$('nodeB').onchange=e=>{end=+e.target.value;resetTrace()}
 $('find').onclick=trace
 $('roomQuery').oninput=e=>{
 const q=e.target.value.toLowerCase().trim()
 $('roomResults').innerHTML=q?items.filter(([i,text])=>text.toLowerCase().includes(q)).slice(0,12).map(([i,text])=>'<button data-dest="'+i+'">'+esc(text)+'</button>').join('')||'No matching rooms':''
 }
 $('roomResults').onclick=e=>{if(e.target.dataset.dest){end=+e.target.dataset.dest;floor=nodes[end].floor;path=[];render();if(start!==end)trace()}}
 const mouse=e=>{let b=canvas.getBoundingClientRect();return {x:Math.min(.98,Math.max(.02,(e.clientX-b.left)/b.width)),y:Math.min(.95,Math.max(.05,(e.clientY-b.top)/b.height))}}
 canvas.onpointerdown=e=>{
 if(!$('draft').open)return
 let pt=mouse(e)
 drag=nodes.findIndex(n=>n.floor===floor&&Math.hypot((n.x-pt.x)*800,(n.y-pt.y)*460)<22)
 if(drag>=0){canvas.setPointerCapture(e.pointerId);return}
 let label=$('room').value.trim()
 if(!label||nodes.length>=500)return notice('Enter a point name first. Maximum 500 points.')
 nodes.push({...pt,label,floor,kind:$('nodeType').value});end=nodes.length-1;save();$('draft').open=true
 }
 canvas.onpointermove=e=>{if(drag>=0){Object.assign(nodes[drag],mouse(e));draw()}}
 canvas.onpointerup=canvas.onpointercancel=()=>{if(drag>=0){drag=-1;save();$('draft').open=true}}
 $('join').onclick=()=>{if(plan.links.some(l=>l.includes(start)&&l.includes(end)))return;plan.links.push([start,end]);try{save()}catch(e){plan.links.pop();notice(e.message)}}
 $('unlink').onclick=()=>{plan.links=plan.links.filter(l=>!l.includes(start)||!l.includes(end));save()}
 $('removeNode').onclick=()=>{if(!nodes[end]||!confirm('Remove this point and its links?'))return;plan.links=plan.links.filter(l=>!l.includes(end)).map(l=>l.map(i=>i>end?i-1:i));nodes.splice(end,1);start=end=0;save()}
 $('exportPlan').onclick=()=>download('SIET-'+building.id+'-floors.json',JSON.stringify({...plan,building:building.id}))
 const replace=text=>{let p=check(JSON.parse(text));if(p.building!=null&&p.building!==building.id)throw Error('Wrong building');if(nodes.length&&!confirm('Replace the local draft?'))return false;plan=p;start=end=0;floor=nodesLevel();save();return true}
 const nodesLevel=()=>plan.nodes[0]?.floor??0
 $('importPlan').onchange=async e=>{try{const file=e.target.files[0];if(file.size>200000)throw Error('File too large');replace(await file.text())}catch(e){notice(e.message)}}
 if(hosted){
 $('loadPlan').onclick=async()=>{try{const r=await call('floor',{place:building.id});if(!r)return notice('No campus plan published yet.');if(canvas.isConnected&&replace(r.body))stamp=r.stamp}catch(e){notice(e.message)}}
 $('publishPlan').onclick=async()=>{try{if(!nodes.length||!confirm('Publish this unverified plan to visitors?'))return;stamp=await call('publish-floor',{place:building.id,body:JSON.stringify(plan),stamp});notice('Campus draft published')}catch(e){notice(e.message)}}
 }
 draw()
 }
 load()
}
