import {diagramPDF} from '../../navigation/field.mjs'

export function floorExtensions(u){
 const {c,$,floor,building,buildings,plan,end,esc,options,notice,download,save,store,guest,qr,openLevel,restore,tools,trace}=u
 const n=plan.nodes[end],here=plan.nodes.map((p,i)=>[i,p]).filter(([,p])=>p.floor===floor)
 const val=(id,limit,min=0)=>Math.min(limit,Math.max(min,Number($(id).value)||0))
 const meta=plan.guides?.[floor]||{}
 const input=(id,label,value,type='number')=>'<label>'+label+'<input type="'+type+'" step="any" id="'+id+'" maxlength="100" value="'+esc(value??'')+'"></label>'
 const button=(id,text)=>'<button id="'+id+'">'+text+'</button>'
 const versions=()=>{try{return guest?[]:JSON.parse(localStorage.getItem(store()+'.versions')||'[]')}catch{return []}}
 const buildingList=buildings.map(b=>{
  try{const p=b===building?plan:!guest&&JSON.parse(localStorage.getItem(u.key+'.floor.'+b.id));return p?.nodes?.length?'<button data-block12="'+b.id+'">'+esc(b.name)+' · '+p.nodes.length+'</button>':''}catch{return ''}
 }).join('')
 const box=document.createElement('details');box.id='studio12'
 box.open=tools.show
 box.ontoggle=()=>{if(box.isConnected)tools.show=box.open}
 box.innerHTML='<summary>Floor workspace · V12</summary><h3>Saved buildings</h3>'+buildingList+
  '<h3>Level '+floor+' directory</h3>'+here.map(([i,p])=>'<button data-room12="'+i+'">'+esc(p.label+' · '+(p.category||p.kind))+'</button>').join('')+
  '<div class="card" id="roomInfo"></div><h3>Drawing</h3>'+button('wall12','Draw wall')+button('wallClear','Remove last wall')+button('door12','Place door')+
  '<label><input type="checkbox" id="snap12" '+(tools.snap?'checked':'')+'> Snap corridors to axes or existing lines</label><p>Tap two endpoints per wall. Doors mark openings. Only explicit corridor links are used for routing. Inspect them for wall crossings.</p>'+
  '<h3>Image and scale</h3><div class="filterGrid">'+input('bgX','Horizontal offset',meta.x||0)+input('bgY','Vertical offset',meta.y||0)+input('bgSize','Zoom %',meta.scale||100)+input('bgAngle','Rotation °',meta.rotation||0)+input('metres12','Width of full grid in m',meta.width||0)+input('height12','Height to next level in m',meta.height||0)+'</div>'+button('guide12','Set alignment and calibration')+
  '<h3>Plans</h3>'+button('walk12','Walk traced route')+button('floorPdf','Level PDF')+
  '<div id="hall"></div>'+(!guest?button('version12','Save snapshot')+'<select aria-label="Plan snapshot" id="snapshots">'+options(versions().map((x,i)=>[i,new Date(x.at).toLocaleString()]),0)+'</select>'+button('diff12','Compare')+button('restorePlan','Restore snapshot')+'<p id="delta12"></p>':'')
 $('walkthrough').after(box)
 const edit=$('roomInfo')
 if(n){
  edit.innerHTML='<b>'+esc(n.label)+' · L'+n.floor+'</b><p>'+esc(n.description||n.kind)+'</p>'+
   input('category12','Category',n.category||n.kind,'text')+input('info12','Room details',n.description,'text')+
   '<div class="filterGrid">'+input('rw','Width',n.w||24)+input('rh','Depth',n.h||24)+input('ra','Angle °',n.rot||0)+input('colour12','Colour',n.tint||'#f7ca72','color')+'</div>'+
   (n.kind==='Stairs'?'<label>Direction<select id="stairDir">'+options(['Both','Up','Down'].map(k=>[k,k]),n.dir||'Both')+'</select></label>':'')+
   (n.kind==='Lift'?'<p>Align the linked lift shaft to this point.</p>'+button('shaft','Align lifts'):'')+
   button('edit12','Update selected point')+button('anchor12','Room QR')+'<div id="indoorQR"></div>'
  $('edit12').onclick=()=>{
   Object.assign(n,{category:$('category12').value.trim(),description:$('info12').value.trim(),w:val('rw',300,8),h:val('rh',260,8),rot:val('ra',360,-360),tint:$('colour12').value})
   if(n.kind==='Stairs')n.dir=$('stairDir').value
   save()
  }
  if($('shaft'))$('shaft').onclick=()=>{
   const group=new Set([end])
   for(const i of group)for(const link of plan.links)if(link.includes(i))for(const j of link)if(plan.nodes[j].kind==='Lift')group.add(j)
   if(group.size===1)return notice('Connect lifts on different levels first.')
   for(const j of group)Object.assign(plan.nodes[j],{x:n.x,y:n.y});save()
  }
  $('anchor12').onclick=()=>{
   const code='SIETROOM:'+building.id+':'+end+':'+encodeURIComponent(n.label)
   $('indoorQR').innerHTML='<canvas id="qr"></canvas>'+button('getAnchor','Download QR')+'<p>Scan in Atlas with the same saved plan. Verify the room before starting.</p>'
   qr(code);$('getAnchor').onclick=()=>{let a=document.createElement('a');a.href=$('qr').toDataURL();a.download='SIET-room.png';a.click()}
  }
 }else edit.textContent='Choose a To point to edit or create a QR anchor.'
 box.onclick=e=>{
  const {room12,block12}=e.target.dataset
  if(room12!=null)openLevel(+room12)
  if(block12){$('block').value=block12;$('block').dispatchEvent(new Event('change'))}
 }
 $('guide12').onclick=()=>{
  plan.guides??={};plan.guides[floor]={x:val('bgX',800,-800),y:val('bgY',460,-460),scale:val('bgSize',600,5),rotation:val('bgAngle',360,-360),width:val('metres12',5000),height:val('height12',100)}
  save()
 }
 function arm(k){tools.mode=k;tools.first=null;$('draft').open=true;notice(k==='wall'?'Tap two wall endpoints':'Tap a doorway')}
 $('wall12').onclick=()=>arm('wall')
 $('door12').onclick=()=>arm('door')
 $('wallClear').onclick=()=>{const i=plan.walls?.findLastIndex(x=>x.floor===floor);if(i>=0){plan.walls.splice(i,1);save()}}
 $('snap12').onchange=e=>tools.snap=e.target.checked
 $('floorPdf').onclick=()=>diagramPDF($('floorMap'),building.name+' · Level '+floor,here.length+' points · '+(meta.width?'Grid width '+meta.width+' m':'Uncalibrated'),download)
 if(!guest){
  $('version12').onclick=()=>{
   try{
    localStorage.setItem(store()+'.versions',JSON.stringify([{at:Date.now(),plan},...versions()].slice(0,8)));u.rerender();notice('Saved on device')
   }catch{notice('Storage full. Export JSON instead.')}
  }
  const old=()=>versions()[+$('snapshots').value]?.plan
  $('restorePlan').onclick=()=>{if(old()&&confirm('Replace the current diagram?'))restore(old())}
  $('diff12').onclick=()=>{
   const prior=old();if(!prior)return notice('Save a snapshot first.')
   const labels=p=>new Map(p.nodes.map(x=>[x.floor+' '+x.label,JSON.stringify(x)]))
   const a=labels(prior),b=labels(plan),diff=[]
   for(const [k,v] of b)if(a.get(k)!==v)diff.push((a.has(k)?'Edited ':'Added ')+k)
   for(const k of a.keys())if(!b.has(k))diff.push('Removed '+k)
   for(const k of ['walls','links','guides'])if(JSON.stringify(plan[k])!==JSON.stringify(prior[k]))diff.push('Changed '+k)
   $('delta12').textContent=diff.join(' · ')||'No differences'
  }
 }
 $('walk12').onclick=()=>{
  trace();const path=u.path().map(i=>plan.nodes[i])
  if(path.length<2)return
  const hall=$('hall')
  hall.innerHTML='<canvas width="800" height="430" id="inside12"></canvas><input id="walkStep" type="range" min="0" max="'+(path.length-1)+'" step=".01" value="0" aria-label="Walk route"><p>Illustrative corridor · drag to move</p>'
  const pen=$('inside12').getContext('2d')
  function draw(){
   const value=+$('walkStep').value,i=Math.min(path.length-2,Math.floor(value)),t=value-i,a=path[i],b=path[i+1]
   pen.fillStyle='#132831';pen.fillRect(0,0,800,430)
   const vertical=a.floor!==b.floor,shift=vertical?0:Math.sin(t*Math.PI)*36
   pen.fillStyle='#466070';pen.beginPath();pen.moveTo(0,430);pen.lineTo(400+shift,190);pen.lineTo(800,430);pen.fill()
   for(let j=10;j>=0;j--){
    const z=1/Math.max(.2,1+j-t),x=400+shift
    pen.strokeStyle='#94d2ce';pen.lineWidth=2
    pen.strokeRect(x-390*z,190-180*z,780*z,400*z)
    if(vertical&&a.kind==='Stairs'){
     pen.fillStyle='#89cbb9';pen.fillRect(x-300*z,190+190*z,600*z,10*z)
    }
   }
   if(vertical&&a.kind==='Lift'){
    const opening=Math.abs(2*t-1)*225
    pen.fillStyle='#829cae';pen.fillRect(100,40,300-opening,360);pen.fillRect(400+opening,40,300-opening,360)
   }
   pen.fillStyle='#102539';pen.fillRect(70,18,660,60);pen.fillStyle='white';pen.font='bold 25px sans-serif';pen.textAlign='center'
   pen.fillText('L'+a.floor+' '+a.label+' → L'+b.floor+' '+b.label,400,57,610)
  }
  $('walkStep').oninput=draw;draw();hall.scrollIntoView({block:'nearest'})
 }
}
export function indoorMeasure(plan,path){
 let m=0
 for(let i=1;i<path.length;i++){
  const a=plan.nodes[path[i-1]],b=plan.nodes[path[i]],g=plan.guides?.[a.floor]
  if(a.floor===b.floor){
   if(!g?.width)return null
   m+=Math.hypot(a.x-b.x,(a.y-b.y)*460/800)*g.width
  }else for(let k=Math.min(a.floor,b.floor);k<Math.max(a.floor,b.floor);k++){
   if(!plan.guides?.[k]?.height)return null
   m+=plan.guides[k].height
  }
 }
 return m
}
