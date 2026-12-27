import {intersection,inside} from '../../navigation/route.mjs'
import {indoorMeasure} from './studio.mjs'
import {components} from './levels.mjs'
const xy13=n=>[n.x,n.y]
export function permittedLink(plan,a,b){
 if(a.restricted||b.restricted)return false
 if(plan.minWidth&&[a,b].some(n=>['Door','Entrance'].includes(n.kind)&&!(n.widthCm>=plan.minWidth)))return false
 if(a.floor!==b.floor)return true
 if(!plan.walls?.length&&!plan.zones?.length)return true
 const road=[xy13(a),xy13(b)]
 for(const w of plan.walls||[]){
  if(w.floor!==a.floor)continue
  const point=intersection(road,[xy13(w.a),xy13(w.b)])
  if(point&&![a,b].some(n=>['Door','Entrance'].includes(n.kind)&&Math.hypot((n.x-point[0])*800,(n.y-point[1])*460)<=14))return false
 }
 for(const z of plan.zones||[])if(z.floor===a.floor&&z.restricted){
  const poly=z.pts.map(xy13)
  if(road.some(pt=>inside(pt,poly))||poly.some((p,i)=>intersection(road,[p,poly[(i+1)%poly.length]])))return false
 }
 return true
}
export function splitCrossings(plan,floor){
 const nodes=plan.nodes,links=plan.links
 const cuts=links.map(([a,b])=>[a,b])
 const corridor=pair=>pair.every(i=>nodes[i].floor===floor&&nodes[i].kind==='Corridor')
 for(let i=0;i<links.length;i++)if(corridor(links[i]))for(let j=0;j<i;j++)if(corridor(links[j])){
  if(links[i].some(k=>links[j].includes(k)))continue
  const points=x=>links[x].map(k=>xy13(nodes[k]))
  const cross=intersection(points(i),points(j));if(!cross)continue
  const [x,y]=cross
  let k=nodes.findIndex(n=>n.floor===floor&&n.kind==='Corridor'&&Math.hypot(n.x-x,n.y-y)<.00001)
  if(k<0){if(nodes.length>=500)throw Error('Too many intersections.');k=nodes.push({kind:'Corridor',floor,x,y,label:'J'+nodes.length})-1}
  cuts[i].push(k);cuts[j].push(k)
 }
 plan.links=cuts.flatMap(([a,...rest])=>{
  const d=i=>Math.hypot(nodes[i].x-nodes[a].x,nodes[i].y-nodes[a].y)
  const ids=[...new Set([a,...rest])].sort((i,j)=>d(i)-d(j))
  return ids.slice(1).map((v,i)=>[ids[i],v])
 })
 return plan
}
export function outlineArea(pts){
 return Math.abs(pts.reduce((sum,p,i)=>{const n=pts[(i+1)%pts.length];return sum+p.x*n.y-p.y*n.x},0))*.5
}
// Closed light components in an ink-on-paper plan. Proposals require review.
export function candidates(pixels,w,h,threshold){
 const seen=new Uint8Array(w*h),out=[]
 for(let i=0;i<w*h;i++){
  if(seen[i]||pixels[i*4]<threshold)continue
  seen[i]=1;const stack=[i];let l=w,r=0,t=h,b=0,n=0
  while(stack.length){
   const a=stack.pop(),x=a%w,y=Math.floor(a/w)
   n++;l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x);b=Math.max(b,y)
   for(const next of [x?a-1:-1,x<w-1?a+1:-1,a-w,a+w])if(next>=0&&next<w*h&&!seen[next]&&pixels[4*next]>=threshold){seen[next]=1;stack.push(next)}
  }
  if(l&&t&&r<w-1&&b<h-1&&r-l>8&&b-t>8&&n>120&&n>(b-t)*(r-l)*.45)out.push([[l,t],[r,t],[r,b],[l,b]].map(([x,y])=>({x:x/w,y:y/h})))
 }
 return out.slice(0,100)
}
function rectify(source,corners,contrast){
 const [a,b,c,d]=corners,dx=a.x-b.x+c.x-d.x,dy=a.y-b.y+c.y-d.y
 const det=(b.x-c.x)*(d.y-c.y)-(d.x-c.x)*(b.y-c.y)
 if(Math.abs(det)<.001||outlineArea(corners)<.01)throw Error('Mark four corners clockwise, starting at top left.')
 const g=(dx*(d.y-c.y)-dy*(d.x-c.x))/det,h=(dy*(b.x-c.x)-dx*(b.y-c.y))/det
 const work=document.createElement('canvas');work.width=800;work.height=460
 const pen=work.getContext('2d');pen.filter='contrast('+contrast+'%) grayscale(1)';pen.drawImage(source,0,0,800,460)
 const src=pen.getImageData(0,0,800,460).data,dst=pen.createImageData(800,460)
 for(let i=0;i<800*460;i++){
  const x=i%800/800,y=Math.floor(i/800)/460
  const coord=k=>(a[k]+((1+g)*b[k]-a[k])*x+((1+h)*d[k]-a[k])*y)/(1+g*x+h*y)
  const j=4*(Math.floor(coord('x')*800)+Math.floor(coord('y')*460)*800)
  for(let k=0;k<4;k++)dst.data[i*4+k]=src[j+k]||0
 }
 pen.putImageData(dst,0,0);return work
}
export function edit13(u){
 const {$,plan,floor,tools,building,esc,save,notice,download,backgrounds,bgKey,render,draw,autoLabel,replace,nodeIndex,indices,getPath}=u
 const n=plan.nodes[nodeIndex],layers=tools.layers??={},zones=()=>plan.zones??=[]
 const b=(key,l)=>'<button data-edit="'+key+'">'+l+'</button>'
 const box=document.createElement('details');box.open=!!tools.more;box.id='advanced13'
 box.ontoggle=()=>{if(box.isConnected)tools.more=box.open}
 $('studio12').after(box)
 const width=plan.guides?.[floor]?.width
 box.innerHTML='<summary>Plan editor · V14</summary><p>Use a real plan. Shapes and detected outlines are local drafts. Select From and To before comparing routes.</p>'+
  b('review','Validate plan')+b('compare','Compare indoor routes')+b('sign','Print sign')+'<div id="review13"></div>'+
  '<h3>Levels and layers</h3>'+['image','walls','links','symbols','zones','notes'].map(k=>'<label><input type="checkbox" data-layer="'+k+'" '+(layers[k]===false?'':'checked')+'> '+k+'</label>').join('')+
  '<h3>Geometry</h3><input id="label13" maxlength="75" placeholder="Room or annotation">'+b('polygon','Draw room')+b('restricted','Restricted area')+b('finish','Finish polygon')+b('curve','Curve · 3 taps')+b('cross','Connect corridor crossings')+b('note','Place annotation')+b('cancel','Cancel drawing')+
  '<div>'+zones().map((z,i)=>z.floor===floor?b('drop-'+i,esc(z.label)+' · '+(width?(outlineArea(z.pts)*width**2*460/800).toFixed(2)+' m²':'Set grid width')+' ×'):'').join('')+'</div>'+
  '<h3>Access rules</h3><label>Minimum clear door width in cm · 0 ignores widths<input id="minimum13" type="number" value="'+(+plan.minWidth||0)+'"></label>'+
  (n?'<label>Selected point · '+esc(n.label)+'<input type="checkbox" id="deny13" '+(n.restricted?'checked':'')+'> Restricted</label><label>Door or entrance width in cm<input type="number" id="width13" value="'+(+n.widthCm||0)+'"></label>':'')+
  b('access','Apply restrictions')+'<p>With a minimum width, unknown widths are excluded. Access remains unverified.</p>'+
  '<h3>Image preparation</h3><label>Contrast %<input type="range" min="60" max="260" value="150" id="contrast13"></label>'+b('warp','Crop and straighten · 4 corners')+b('enhance','Enhance image')+b('detect','Detect rooms')+b('accept','Keep proposals')+
  '<h3>Bulk editing</h3><label>Number of draft rooms<input type="number" id="count13" value="5"></label>'+b('bulk','Create grid')+b('csv','Export CSV')+'<label>Import Atlas CSV<input type="file" id="csv13" accept=".csv"></label>'
 box.onchange=e=>{if(e.target.dataset.layer){layers[e.target.dataset.layer]=e.target.checked;draw()}}
 const report=t=>{$('review13').textContent=t;notice(t)}
 const arm=k=>{
  tools.mode=k;tools.pts=[];tools.label=$('label13').value.trim()||'L'+floor+' '+k
  $('draft').open=true;notice(k==='warp'?'Top left, top right, bottom right, bottom left':k==='curve'?'Tap start, control and end points':'Tap on the plan. Finish polygons below.')
  $('floorMap').scrollIntoView({block:'center'})
 }
 function finish(){tools.mode=null;tools.pts=[];tools.proposed=[];save()}
 function compare(){
  const [a,b]=indices()
  if(a===b)throw Error('Choose two different points.')
  const choices=[getPath(plan,a,b),getPath(plan,a,b,true)]
  for(const [i,n] of plan.nodes.entries())if(n.kind==='Stairs'&&i!==a&&i!==b)choices.push(getPath({...plan,links:plan.links.filter(x=>!x.includes(i))},a,b))
  const paths=[...new Map(choices.filter(x=>x.length).map(x=>[x.join(),x])).values()]
  $('review13').innerHTML=paths.map(x=>{
   const d=indoorMeasure(plan,x)
   return '<p>'+esc(x.map(j=>plan.nodes[j].label).join(' → '))+' · '+(d==null?x.length+' points':d.toFixed(1)+' m')+'</p>'
  }).join('')||'No permitted route'
 }
 function perform(k){
  const bg=backgrounds.get(bgKey)
  if(['warp','enhance','detect'].includes(k)&&!bg)throw Error('Import a floor image in Edit floor diagram first.')
  if(['polygon','restricted','note','curve','warp'].includes(k))return arm(k)
  if(k==='cancel'){tools.mode=null;tools.pts=[];tools.proposed=[];draw()}
  if(k==='finish'){
   if(!['polygon','restricted'].includes(tools.mode)||tools.pts.length<3)throw Error('Draw at least three vertices.')
   zones().push({floor,label:tools.label,pts:tools.pts,restricted:tools.mode==='restricted'});finish()
  }
  if(k.startsWith('drop-')){zones().splice(+k.split('-')[1],1);save()}
  if(k==='enhance'){backgrounds.set(bgKey,rectify(bg,[{x:0,y:0},{x:1,y:0},{x:1,y:1},{x:0,y:1}],+$('contrast13').value));draw()}
  if(k==='detect'){
   const image=document.createElement('canvas');image.width=800;image.height=460
   const pen=image.getContext('2d'),g=plan.guides?.[floor]||{},z=(g.scale||100)/100
   pen.translate(400+(g.x||0),230+(g.y||0));pen.rotate((g.rotation||0)*Math.PI/180);pen.scale(z,z);pen.drawImage(bg,-400,-230,800,460)
   tools.proposed=candidates(pen.getImageData(0,0,800,460).data,800,460,155)
   notice(tools.proposed.length+' proposed outlines. Check before keeping.');draw()
  }
  if(k==='accept'){for(const pts of tools.proposed||[])zones().push({floor,label:'Draft '+(zones().length+1),pts});finish()}
  if(k==='cross')replace(splitCrossings(structuredClone(plan),floor))
  if(k==='compare')compare()
  if(k==='access'){
   plan.minWidth=Math.max(0,Math.min(1000,+$('minimum13').value))
   if(n){n.widthCm=Math.max(0,Math.min(1000,+$('width13').value));n.restricted=$('deny13').checked}
   save()
  }
  if(k==='review'){
   const links=plan.links.filter(([a,b])=>permittedLink(plan,plan.nodes[a],plan.nodes[b]))
   const groups=components({...plan,links}),levels=new Set(plan.nodes.map(n=>n.floor))
   report('Mapped levels '+levels.size+' · '+Math.min(100,Math.round(levels.size*100/(building.floors||4)))+'% of model levels · '+groups.length+' connected groups · '+(plan.links.length-links.length)+' blocked links · '+plan.nodes.filter(n=>n.kind==='Door'&&!n.widthCm).length+' missing door widths')
  }
  if(k==='bulk'){
   const count=Math.min(80,Math.max(1,Math.floor(+$('count13').value)))
   if(plan.nodes.length+count>500)throw Error('Plan limit reached.')
   for(let i=0;i<count;i++)plan.nodes.push({x:.08+i%10*.09,y:.1+Math.floor(i/10)*.11,label:autoLabel(floor,'Room'),kind:'Room',floor})
   save()
  }
  if(k==='csv'){
   const rows=plan.nodes.map((p,i)=>[i,p.floor,p.kind,encodeURIComponent(p.label),p.x,p.y,plan.links.filter(e=>e[0]===i).map(e=>e[1]).join('|')].join(','))
   download('Atlas-rooms.csv','id,floor,kind,labelURI,x,y,to\n'+rows.join('\n'),'text/csv')
  }
  if(k==='sign'){
   const [a,b]=indices(),path=getPath(plan,a,b)
   if(path.length<2)throw Error('Select connected endpoints.')
   const page=document.createElement('div');page.id='sign13'
   for(const i of path){
    const p=plan.nodes[i],j=path[path.indexOf(i)+1],q=plan.nodes[j]
    const item=document.createElement('article')
    item.innerHTML='<small>'+esc(building.name)+' · Level '+p.floor+' · Estimate</small><h1>'+esc(plan.nodes[b].label)+'</h1><h2>'+esc(p.label)+(q?' → '+esc(q.label)+' · L'+q.floor:' · Destination')+'</h2>'
    page.append(item)
   }
   document.body.append(page);window.print();page.remove()
  }
 }
 box.onclick=e=>{const k=e.target.dataset.edit;if(k)try{perform(k)}catch(err){notice(err.message)}}
 $('csv13').onchange=async e=>{
  try{
   const file=e.target.files[0]
   if(!file||file.size>200000)throw Error('Choose an Atlas CSV under 200 KB.')
   const rows=(await file.text()).trim().split(/\r?\n/)
   if(rows.shift()!=='id,floor,kind,labelURI,x,y,to')throw Error('Use the Atlas CSV format.')
   const links=[],nodes=rows.map((line,i)=>{
    const [id,f,kind,label,x,y,to]=line.split(',')
    if(+id!==i)throw Error('Check row IDs.')
    if(to)for(const j of to.split('|'))links.push([i,+j])
    return {kind,label:decodeURIComponent(label),x:+x,y:+y,floor:+f}
   })
   if(confirm('Replace this plan with CSV points and links? JSON preserves the complete diagram.'))replace({nodes,links})
  }catch(err){notice(err.message)}
 }
 function tap(pt){
  if(!['curve','polygon','restricted','warp','note'].includes(tools.mode))return false
  tools.pts.push(pt)
  try{
   if(tools.mode==='note'){(plan.annotations??=[]).push({...pt,label:tools.label,floor});finish()}
   else if(tools.mode==='warp'&&tools.pts.length===4){
    backgrounds.set(bgKey,rectify(backgrounds.get(bgKey),tools.pts,+$('contrast13').value))
    if(plan.guides?.[floor])Object.assign(plan.guides[floor],{x:0,y:0,scale:100,rotation:0})
    finish()
   }else if(tools.mode==='curve'&&tools.pts.length===3){
    const [a,b,c]=tools.pts,trial=structuredClone(plan)
    for(let i=0;i<=12;i++){
     const t=i/12,value=k=>(1-t)**2*a[k]+2*(1-t)*t*b[k]+t*t*c[k],j=trial.nodes.length
     trial.nodes.push({x:value('x'),y:value('y'),floor,label:autoLabel(floor,'Corridor',trial.nodes),kind:'Corridor'})
     if(i)trial.links.push([j-1,j])
    }
    tools.mode=null;tools.pts=[];replace(splitCrossings(trial,floor))
   }else{draw();notice(tools.pts.length+' points selected')}
  }catch(e){tools.mode=null;tools.pts=[];notice(e.message)}
  return true
 }
 function paint(pen){
  pen.save()
  const poly=(pts,color)=>{
   pen.strokeStyle=color;pen.lineWidth=4;pen.beginPath()
   for(const p of pts)pen.lineTo(p.x*800,p.y*460)
   pen.closePath();pen.stroke();pen.fillStyle=color+'35';pen.fill()
  }
  if(layers.zones!==false)for(const z of plan.zones||[])if(z.floor===floor)poly(z.pts,z.restricted?'#ff524d':'#60deda')
  for(const pts of tools.proposed||[])poly(pts,'#ffcf51')
  if(tools.mode&&tools.pts?.length){poly(tools.pts,'#ffcc22');for(const p of tools.pts)pen.fillRect(p.x*800-6,p.y*460-6,12,12)}
  pen.font='bold 19px sans-serif';pen.fillStyle='white'
  if(layers.notes!==false)for(const p of plan.annotations||[])if(p.floor===floor)pen.fillText(p.label,p.x*800,p.y*460)
  pen.restore()
 }
 return {tap,paint}
}
