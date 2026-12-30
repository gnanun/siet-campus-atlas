import {apron,accessNetwork,center,inside,edges,dist,approach} from '../../navigation/route.mjs'
export function createMap(canvas,d,s,select){
 const c=canvas.getContext('2d'),all=edges(d.lines)
 let w,h,z,ox,oy,angle=0,tilt=1,cx=410,cy=250,scale=1,labels=[],hits=[],anim=0
 const small=()=>innerWidth<760
 // Use the long dimension of the phone for the east–west campus.
 const rail=document.getElementById('mapButtons')
 let firstFrame=true,framed=null
 // Fit the destination or route beside the controls, even after the GPS badge changes the grid.
 // Single-point recentering still uses the physical centre of the canvas.
 function freeSpace(){
  const r=rail?.getBoundingClientRect(),box=canvas.getBoundingClientRect()
  if(!r?.width||r.bottom<=box.top||r.top>=box.bottom)return {left:0,right:w}
  const before=r.left-box.left-5,after=r.right-box.left+5
  if(Math.max(before,w-after)<96)return {left:0,right:w}
  return before>=w-after?{left:0,right:Math.min(w,before)}:{left:Math.max(0,after),right:w}
 }
 function camera(box,space){
  const {left,right}=space
  const base=Math.max(.2,Math.min((w-64)/840,(h-60)/500))
  const k=Math.max(.1,Math.min(15,(right-left-(small()?28:80))/(box.width+31)/base,(h*.78)/(box.height+31)/base))
  return [box.x+(w-right-left)/(2*k*base),box.y,k]
 }

 function project([x,y],height=0){
 x-=cx;y-=cy
 return [ox+(x*Math.cos(angle)-y*Math.sin(angle))*z,oy+((x*Math.sin(angle)+y*Math.cos(angle))*tilt-height*Math.sqrt(1-tilt*tilt))*z]
 }
 function move(x,y){framed=null;
 y/=tilt
 cx-=(x*Math.cos(angle)+y*Math.sin(angle))/z
 cy-=(-x*Math.sin(angle)+y*Math.cos(angle))/z
 }
 function shape(pts,fill,line,width=1,close=true){
 c.beginPath();pts.forEach(([x,y])=>c.lineTo(x,y));if(close)c.closePath()
 if(fill){c.fillStyle=fill;c.fill()}
 if(line){c.lineWidth=width;c.strokeStyle=line;c.stroke()}
 }
 function dot([x,y],r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
 // Low-memory axonometric projection. It shares the plan's real footprints,
 // route, picking, GPS and rotation even when the GPU is unavailable.
 const elevation=p=>tilt<1&&p.kind==='building'?p.height||12.8:0
 function facades(p,base,roof,active){
  const walls=base.map((a,i)=>[a,base[(i+1)%base.length],roof[(i+1)%base.length],roof[i]])
  walls.sort((a,b)=>a[0][1]+a[1][1]-b[0][1]-b[1][1])
  for(const face of walls){
   const [a,b,u,v]=face
   const light=(b[0]-a[0])*(b[1]-a[1])>0
   shape(face,active?(light?'#539dc6':'#3178a2'):(light?'#bbafa1':'#85939a'),'#6d7e84',.6)
   if(!p.restricted)hits.push([face,p])
   if(z<1.4||Math.abs(a[0]-b[0])<5)continue
   const floors=p.floors||4
   for(let i=0;i<floors;i++){
    const edge=(a,b,r)=>[a[0],a[1]+(b[1]-a[1])*(i+r)/floors]
    shape([edge(a,v,.28),edge(b,u,.28),edge(b,u,.73),edge(a,v,.73)],light?'#46667e':'#284a61')
   }
  }
 }
 function draw(){
 if(canvas.hidden||!canvas.clientWidth)return
 w=canvas.clientWidth;h=canvas.clientHeight
 let ratio=Math.min(devicePixelRatio,2)
 if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){canvas.width=w*ratio;canvas.height=h*ratio}
 c.setTransform(ratio,0,0,ratio,0,0)
 ox=w/2;oy=h/2
 if(framed){
  const space=freeSpace(),layout=[w,h,space.left,space.right].join()
  if(layout!==framed.layout){
   framed.layout=layout
   anim++
   const [x,y,k]=camera(framed,space)
   cx=x;cy=y;scale=k
  }
 }
 if(firstFrame){
  firstFrame=false
  if(small()&&h>w*1.15){
   angle=Math.PI/2;cx=435;cy=220
   scale=Math.min((w-34)/430,(h-45)/770)/Math.max(.2,Math.min((w-64)/840,(h-60)/500))
  }
 }
 z=Math.max(.2,Math.min((w-64)/840,(h-60)/500))*scale
 labels=[];hits=[];c.clearRect(0,0,w,h);c.lineJoin='round';c.lineCap='round'
 let visible=d.places.filter(p=>!s.hidden.has(p.kind))
 const poly=p=>p.pts.map(q=>project(q))
 s.satellite?.(c,project);shape(poly(d.places.find(p=>p.kind==='boundary')),s.satellite?'#15424855':s.land||'#337064','#66bda7',2)
 for(let p of visible.filter(p=>['park','parking','sports','fountain'].includes(p.kind))){
 let pts=poly(p)
 shape(pts,({fountain:'#3bb5f4',park:'#55bf82',parking:'#728899',sports:p.appearance?.style==='basketball'?'#bb7051':'#498e72'})[p.kind],'#94cdb4')
 if(p.kind==='sports'&&pts.length===4){
 let [a,b,u,v]=pts,mid=([x,y],[r,t])=>[(x+r)/2,(y+t)/2]
 shape([mid(a,b),mid(u,v)],null,'#ffffff80')
 c.beginPath();c.ellipse(...project(center(p)),dist(a,b)/9,dist(a,b)*tilt/9,0,0,7);c.stroke()
 }
 hits.push([pts,p])
 }
 for(let [kind,parts] of Object.entries(d.surfaces||{})){
 if(s.hidden.has(kind)||s.satellite)continue
 for(let rings of parts){
 c.beginPath()
 for(let ring of rings){ring.forEach((v,i)=>i?c.lineTo(...project(v)):c.moveTo(...project(v)));c.closePath()}
 c.fillStyle=kind==='road'?'#52626b':'#dbbd92';c.fill('evenodd')
 }}
 if(!s.hidden.has('road')){

 if(!d.surfaces||z<.65)for(let [i,l] of all.entries())if(!d.walkways.includes(i))shape(l.map(q=>project(q)),null,'#465762',Math.max(3,z*6),false)
 c.setLineDash([5,6])
 for(let [i,l] of all.entries())if(!d.walkways.includes(i))shape(l.map(q=>project(q)),null,'#fffcdf',1,false)
 c.setLineDash([])

 for(let i of d.closed)shape(all[i].map(q=>project(q)),null,'#ed4455',5,false)
 }
 if(!s.hidden.has('paths'))for(let i of d.walkways)shape(all[i].map(q=>project(q)),null,'#f1cc95',Math.max(2,z*2.2),false)
 if(!s.hidden.has('wall'))for(let e of d.walls)shape(e.map(q=>project(q)),null,'#f2ddaf',Math.max(2,z*.6),false)
 for(let o of d.openings){
 if(!s.hidden.has('road'))shape([project(o.point),project(apron(o))],null,'#465762',Math.max(3,z*6),false)
 if(o.official&&s.hidden.has('entrances'))continue
 if(o.official){
 const shifted=v=>project(v.map((t,k)=>t+o.arch[k]-o.center[k]))
 shape([shifted(o.left),shifted(o.right)],null,'#e28c32',4,false)
 for(let v of [o.left,o.right])dot(shifted(v),3,'#ffdf90')
 let p=d.places.find(p=>p.kind==='gate'&&d.openings[p.opening]===o),[x,y]=project(o.arch)
 if(p)hits.push([[[x-9,y-9],[x+9,y-9],[x+9,y+9],[x-9,y+9]],p])
 }
 }
 let blocks=visible.filter(p=>p.kind==='building').sort((a,b)=>project(center(a))[1]-project(center(b))[1])
 for(let p of blocks){
 const base=poly(p),height=elevation(p),active=s.dest===p
 const roof=height?p.pts.map(v=>project(v,height)):base
 if(height)facades(p,base,roof,active)
  shape(roof,active?'#80daff':s.matches.has(p)?'#ffd575':'#e0e8e3',active?'#168bff':'#faf9e9',active?3:1)
 if(!p.restricted)hits.push([roof,p])
 }
 for(let {gate,path} of accessNetwork(d).links){
 let color=gate.closed?'#f44':gate.status==='surveyed'?'#42ffcc':'#ffbd56'
 if(!s.hidden.has(gate.kind==='drive'?'road':'paths')){
 c.setLineDash(gate.status==='surveyed'?[]:[5,4])
 shape(path.map(v=>project(v)),null,color,4,false)
 c.setLineDash([])
 }
 if(!s.hidden.has('entrances')){const r=Math.min(5,Math.max(2,z*4));dot(project(path.at(-1)),r+1.3,'#0b1b2e');dot(project(path.at(-1)),r,color)}
 }
 if(s.path?.length){
 for(const alt of s.alternatives||[]){
  c.setLineDash([10,6]);shape(alt.map(pt=>project(pt)),null,s.v12?.vision==='orange'?'#eb5d16':'#ffb63c',5,false);c.setLineDash([])
 }
 let pts=s.path.map(q=>project(q))
 shape(pts,null,'white',9,false);shape(pts,null,s.colors16==='mono'?'#111111':s.colors16==='blue'?'#005dbf':s.colors16==='purple'?'#7529af':s.v12?.vision==='purple'?'#732ace':s.v12?.vision==='orange'?'#006dac':'#0669ff',6,false);if(s.drive)shape(s.drive.map(q=>project(q)),null,({blue:'#be4700',purple:'#b78400',mono:'#333333'})[s.colors16]||'#923cff',6,false)
 c.setLineDash([4,18]);c.lineDashOffset=s.reduced?0:-performance.now()/45;shape(pts,null,'#9aeaff',2,false);c.setLineDash([]);c.lineDashOffset=0
 if(s.completed)shape(s.completed.map(q=>project(q)),null,'#637a8d',6,false)
 dot(pts[0],7,'white');dot(pts[0],4,'#115ccc')
 }
 s.field?.draw(c,project,z)
 if(s.dest&&!s.hidden.has('entrances')){let q=project(approach(s.dest,all).point);dot(q,8,'white');dot(q,5,s.dest.gates?.[s.dest.gateIndex||0]?.status==='surveyed'?'#009270':'#fa7731')}
 if(s.path?.length){let [x,y]=project(s.path[0]);labels.push([x-8,y,16,null])}
 if(s.position){let [px,py]=project(s.position);labels.push([px-15,py,30,null])}
 if(!s.hidden.has('labels')){
 // The toolbar can change sides or grow to several columns after GPS or the trip sheet opens.
 const bounds=canvas.getBoundingClientRect(),controls=rail?.getBoundingClientRect()
 const half=small()?15:12
 c.font='600 '+(s.large?16:small()?13:12)+'px system-ui';c.textBaseline='middle'
 for(let p of [...visible].filter(p=>!p.restricted&&!['boundary','road'].includes(p.kind)).sort((a,b)=>priority(b)-priority(a))){
 let [x,y]=project(center(p),elevation(p)),name=s.name(p),width=c.measureText(name).width+18,left=x-width/2
 let lo=5,hi=w-8
 if(controls?.width&&y+half>=controls.top-bounds.top&&y-half<=controls.bottom-bounds.top){
  const before=controls.left-bounds.left-5,after=controls.right-bounds.left+5
  if(before>=w-after)hi=Math.min(hi,before)
  else lo=Math.max(lo,after)
 }
 if(x>=0&&x<w&&(p===s.dest||p.kind==='gate')&&width<=hi-lo){
  left=Math.max(lo,Math.min(left,hi-width))
 }
 if(p.kind==='gate'&&s.hidden.has('entrances')||left<lo||y<half+1||left+width>hi||y>h-half||labels.some(([a,b,l])=>Math.abs(b-y)<(small()?34:27)&&a<left+width+4&&a+l+4>left))continue
 labels.push([left,y,width,p]);c.fillStyle=s.dest===p?'#0264dc':s.matches.has(p)?'#915100':'#09202de8'
 const top=y-(small()?15:11),height=small()?30:23
 c.beginPath()
 if(typeof c.roundRect==='function')c.roundRect(left,top,width,height,8)
 else c.rect(left,top,width,height)
 c.fill();c.fillStyle='white';c.fillText(name,left+9,y+1)
 }
 }
 if(s.position){
 let q=project(s.position),weak=s.accuracy>25
 dot(q,Math.max(15,s.accuracy*z),weak?'#ffab3533':'#2888fc33')
 dot(q,8,'white');dot(q,6,weak?'#a55200':'#116cef')
 }
 for(let i of d.closed)if(all[i])shape(all[i].map(v=>project(v)),null,'#f33c49',6,false)
 for(let [pt,color] of [[s.parkPin,'#ffbf2e'],[s.peer,'#c641fa']])if(pt){dot(project(pt),9,'white');dot(project(pt),6,color)}
 function priority(p){return (p===s.dest?100:s.matches.has(p)?50:0)+(p.appearance?.priority2D??0)}
 document.querySelector('#north').style.transform='rotate('+angle+'rad)'
 let m=[1,5,10,20,50,100,200].filter(x=>x*z<110).pop()||1
 document.querySelector('#scale').textContent=m+' m';document.querySelector('#scale').style.width=m*z+'px'
 }
 function fly(x,y,k){
 let id=++anim,t=performance.now(),a=cx,b=cy,l=scale
 function frame(){
 if(anim!==id)return
 let f=s.reduced?1:1-(1-Math.min(1,(performance.now()-t)/500))**3
 cx=a+(x-a)*f;cy=b+(y-b)*f;scale=l+(k-l)*f;draw()
 if(f<1)requestAnimationFrame(frame)
 } frame()
 }
 function fit(pts,routeView=false){
 framed=null
 draw();angle=0
 const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),a=Math.min(...xs),b=Math.max(...xs),u=Math.min(...ys),v=Math.max(...ys)
 const box={x:(a+b)/2,y:(u+v)/2,width:b-a,height:v-u}
 const auto=pts.length>1&&(routeView||!!s.dest)
 const space=auto?freeSpace():{left:0,right:w}
 if(auto)framed={...box,layout:[w,h,space.left,space.right].join()}
 fly(...camera(box,space))
 }
 let pointers=new Map(),moved=false
 canvas.onpointerdown=e=>{anim++;if(e.isTrusted)canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY]);moved=pointers.size>1}
 canvas.onpointermove=e=>{
 let a=pointers.get(e.pointerId);if(!a)return
 let b=[e.clientX,e.clientY];if(!moved&&dist(a,b)<4)return
 moved=true
 if(pointers.size===2){let q=[...pointers.values()].find(x=>x!==a);scale=Math.min(48,Math.max(.4,scale*dist(q,b)/(dist(q,a)||1)))}
 else if(e.buttons===2||e.shiftKey)angle+=(b[0]-a[0])*.01
 else move(b[0]-a[0],b[1]-a[1])
 pointers.set(e.pointerId,b);draw()
 }
 canvas.oncontextmenu=e=>e.preventDefault()
 canvas.onpointercancel=e=>pointers.delete(e.pointerId)
 canvas.onpointerup=e=>{
 pointers.delete(e.pointerId)
 if(moved||pointers.size)return
 let rect=canvas.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top
 if(s.dropPin){
  const u=(x-ox)/z,v=(y-oy)/z/tilt
  return s.dropPin([cx+u*Math.cos(angle)+v*Math.sin(angle),cy-u*Math.sin(angle)+v*Math.cos(angle)])
 }
 let p=labels.find(([a,b,l])=>x>=a&&x<=a+l&&Math.abs(y-b)<(small()?18:13))?.[3]||[...hits].reverse().find(([pts])=>inside([x,y],pts))?.[1]
 if(p)select(p)
 }
 canvas.onwheel=e=>{framed=null;e.preventDefault();anim++;let old=scale;scale=Math.max(.4,Math.min(48,scale*Math.exp(-e.deltaY*.001)));move((e.clientX-canvas.getBoundingClientRect().left-ox)*(old/scale-1),(e.clientY-canvas.getBoundingClientRect().top-oy)*(old/scale-1));draw()}
 canvas.onkeydown=e=>{let v={ArrowLeft:[45,0],ArrowRight:[-45,0],ArrowDown:[0,-45],ArrowUp:[0,45]}[e.key];if(v){e.preventDefault();move(...v);draw()}}
 const resize=new ResizeObserver(draw)
 resize.observe(canvas)
 if(rail)resize.observe(rail)
 addEventListener('resize',draw)
 function pose(){return {x:cx,y:cy,angle,ppm:z}}
 function restore(v){framed=null;anim++;draw();cx=v.x;cy=v.y;angle=v.angle;scale*=v.ppm/z;draw()}
 draw()
 return {pose,restore,draw,fit,relief(on){
  tilt=on ? .72 : 1
  canvas.dataset.projection=on?'relief':'plan'
  draw()
 },home(){framed=null;angle=0;fly(427,250,1)},zoom(k){framed=null;anim++;scale=Math.max(.4,Math.min(48,scale*k));draw()},rotate(a){framed=null;angle=a===null?0:angle+a;draw()},heading(h){framed=null;angle=-h*Math.PI/180;draw()}}
}
