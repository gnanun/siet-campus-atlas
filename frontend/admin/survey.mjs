import {checkGates,edges,center,dist,snap,local,gps,routes} from '../../explore-campus/navigation/route.mjs'
export function survey(root,data,place,edit){
 root.replaceChildren()
 if(!place||['road','boundary','gate'].includes(place.kind))return
 root.innerHTML=`<h3>Entrance survey</h3>
 <p>Drag white handles to adjust an approach. Select a road first, trace the public approach, then mark the door or gate. Use GPS outdoors over HTTPS. Check every point before publishing.</p>
 <select aria-label="Approach" id="existing"></select>
 <canvas style="width:100%;height:auto;cursor:crosshair;background:#122a39" width="960" height="540"></canvas>
 <button id="zoomIn">+</button> <button id="zoomOut">−</button> <button id="undo">Undo point</button> <button id="locate">Add GPS fix</button>
 <p role="status" id="feedback"></p>
 <label>Latitude, longitude<input id="coords" placeholder="Decimal degrees"></label>
 <button id="addPoint">Add coordinate</button>
 <label>Entrance name<input id="label" placeholder="Public entrance"></label>
 <label>Source or survey notes<input id="source" placeholder="Site observation, date and notes"></label>
 <label>Type<select id="kind"><option>walkway</option><option>stairs</option><option>ramp</option><option>drive</option></select></label>
 <label>Evidence<select id="status"><option>estimated</option><option>surveyed</option></select></label>
 <label>Surveyor ID (required for surveyed status)<input id="surveyor" maxlength="100"></label>
 <label>Site visit date<input id="surveyDate" type="date"></label>
 <label><input type="checkbox" id="closed">Closed to everyone</label>
 <fieldset><legend>Allowed modes on this approach</legend>${['walk','chair','bike','car','cycle'].map(m=>'<label><input type="checkbox" id="'+m+'">'+m+'</label>').join('')}</fieldset>
 <button id="stage">Check and apply to draft</button> <button id="export">Export GeoJSON</button>
 <p>Use Review &amp; publish below to save the draft. Changing the selected place discards unsaved work.</p>`
 let $=id=>root.querySelector('#'+id),canvas=root.querySelector('canvas'),c=canvas.getContext('2d')
 let path=[],focus=center(place),scale=2,roads=edges(data.lines),outline=edges([[...place.pts,place.pts[0]]])
 let feedback=x=>$('feedback').textContent=x
 let project=([x,y])=>[480+(x-focus[0])*scale,270+(y-focus[1])*scale]
 function draw(){
 c.clearRect(0,0,960,540)
 function line(pts,color,fill=false,width=2){
 c.beginPath();pts.forEach(p=>c.lineTo(...project(p)));c.strokeStyle=color;c.lineWidth=width
 if(fill){c.fillStyle=color;c.fill()}else c.stroke()
 }
 for(let p of data.places)line(p.pts,p===place?'#37c8ac':p.kind==='road'?'#94adb9':p.kind==='boundary'?'#224d49':'#648797',true)
 data.lines.forEach(l=>line(l,'#27374b',false,4))
 line(path,'#ffc358',false,5)
 for(let v of path){c.beginPath();c.arc(...project(v),6,0,7);c.fillStyle='#fff';c.fill()}
 c.fillStyle='white';c.font='24px sans-serif';c.fillText(place.name+' · N ↑ · '+path.length+' points',18,34)
 }
 function populate(i='new'){
 let gates=JSON.parse(edit.value).gates||[]
 $('existing').replaceChildren(new Option('Add an approach','new'),...gates.map((g,k)=>new Option(g.label,k)))
 $('existing').value=i
 let gate=gates[i]||{label:'',source:'',status:'estimated',kind:'walkway',modes:['walk'],path:[]}
 path=structuredClone(gate.path)
 for(let k of ['surveyor','surveyDate'])$(k).value=gate[k]||''
 for(let k of ['label','source','status','kind'])$(k).value=gate[k]
 for(let m of ['walk','chair','bike','car','cycle'])$(m).checked=gate.modes.includes(m)
 $('closed').checked=!!gate.closed;draw()
 }
 populate(place.gates?.length?'0':'new')
 $('existing').onchange=e=>populate(e.target.value)
 function add(v){
 let match=snap(v,path.length?outline:roads)
 if(!path.length&&match.d>4)return feedback('First point must be within 4 m of a road centreline.')
 if(!path.length||match.d<=1)v=match.point
 if(path.length&&dist(v,path.at(-1))<.2)return feedback('Duplicate point')
 path.push(v);feedback('Point '+path.length+' · '+gps(v).map(n=>n.toFixed(7)).join(', '));draw()
 }
 let drag=-1,moved=false
 function cursor(e){
 let b=canvas.getBoundingClientRect()
 return [focus[0]+((e.clientX-b.left)*960/b.width-480)/scale,focus[1]+((e.clientY-b.top)*540/b.height-270)/scale]
 }
 canvas.onpointerdown=e=>{moved=false;drag=path.findIndex(v=>dist(v,cursor(e))*scale<13);if(drag>=0)canvas.setPointerCapture(e.pointerId)}
 canvas.onpointermove=e=>{
 if(drag<0)return
 moved=true
 let v=cursor(e),hit=snap(v,drag===0?roads:outline)
 path[drag]=hit.d<2?hit.point:v
 if($('status').value==='surveyed')$('status').value='estimated'
 draw();feedback('Draft moved. Check and apply before publishing.')
 }
 canvas.onpointerup=canvas.onpointercancel=()=>drag=-1
 canvas.onclick=e=>{if(moved){moved=false;return}let box=canvas.getBoundingClientRect();add([focus[0]+((e.clientX-box.left)*960/box.width-480)/scale,focus[1]+((e.clientY-box.top)*540/box.height-270)/scale])}
 $('zoomIn').onclick=()=>{scale=Math.min(8,scale*1.5);draw()}
 $('zoomOut').onclick=()=>{scale=Math.max(.45,scale/1.5);draw()}
 $('undo').onclick=()=>{path.pop();draw();feedback('Last point removed')}
 $('addPoint').onclick=()=>{
 let xy=$('coords').value.trim().split(/[, ]+/).map(Number)
 if(xy.length!==2||!xy.every(Number.isFinite))return feedback('Enter latitude, longitude')
 add(local(...xy))
 }
 $('locate').onclick=()=>{
 if(!navigator.geolocation)return feedback('GPS requires HTTPS or localhost')
 feedback('Waiting for GPS…')
 navigator.geolocation.getCurrentPosition(({coords})=>{
 let {latitude,longitude,accuracy}=coords
 $('coords').value=latitude+', '+longitude
 if(accuracy>6)return feedback('Accuracy ±'+Math.ceil(accuracy)+' m. Retry outside. Point not added.')
 add(local(latitude,longitude))
 feedback($('feedback').textContent+' · GPS ±'+Math.ceil(accuracy)+' m')
 },()=>feedback('GPS unavailable. Check permission or add coordinates manually.'),{enableHighAccuracy:true,maximumAge:0,timeout:20000})
 }
 function record(){
 let g={path,closed:$('closed').checked,modes:['walk','chair','bike','car','cycle'].filter(k=>$(k).checked)}
 for(let k of ['label','kind','status','source'])g[k]=$(k).value.trim()
 if(g.status==='surveyed'){
  g.surveyor=$('surveyor').value.trim()
  g.surveyDate=$('surveyDate').value
 }
 return g
 }
 $('stage').onclick=()=>{
 try{
 let d=structuredClone(data),p=JSON.parse(edit.value),g=record()
 p.gates??=[]
 let i=$('existing').value==='new'?p.gates.length:Number($('existing').value)
 p.gates[i]=g;d.places[d.places.findIndex(x=>x.id===place.id)]=p
 checkGates(d)
 if(g.status==='surveyed'&&!confirm('Have you verified this entire approach, entrance and permissions on site?'))return
 let connected=routes(d,[763,199],{...p,gateIndex:i}).paths.length
 edit.value=JSON.stringify(p,null,2);populate(String(i))
 feedback('Draft updated. '+(connected?'Walking connection found.':'No walking connection from east end.')+' Review and publish below.')
 }catch(e){feedback(e.message)}
 }
 $('export').onclick=()=>{
 if(path.length<2)return feedback('Trace at least two points first')
 let {path:pts,...properties}=record()
 let feature={type:'Feature',properties:{...properties,placeId:place.id,name:place.name},geometry:{type:'LineString',coordinates:pts.map(p=>gps(p).reverse())}}
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(feature)],{type:'application/geo+json'}));a.download='approach-'+place.id+'.geojson';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
 }
}
