import {dist,edges,project,length} from '../../navigation/route.mjs'
export function along(path,m){
 for(let [a,b] of edges([path])){
 let n=dist(a,b)
 if(n>0&&m<n)return a.map((x,i)=>x+(b[i]-x)*m/n)
 m-=n
 }
 return path.at(-1)
}
// Perspective projection with near-plane clipping. Geometry stays in campus metres.
export function scene(canvas,data,path,at,yaw=0,eye=1.65,offset=0){
 let c=canvas.getContext('2d'),w=canvas.width,h=canvas.height,f=w*.65,mid=h*.52
 let pos=along(path,Math.min(at,Math.max(0,length(path)-1.5))),next=along(path,at+5)
 let heading=Math.atan2(next[1]-pos[1],next[0]-pos[0]),cs=Math.cos(heading+yaw),sn=Math.sin(heading+yaw)
 pos=[pos[0]-offset*Math.sin(heading),pos[1]+offset*Math.cos(heading)]
 let sky=c.createLinearGradient(0,0,0,mid);sky.addColorStop(0,'#5795cb');sky.addColorStop(1,'#dcebf0')
 c.fillStyle=sky;c.fillRect(0,0,w,h)
 c.fillStyle='#719e75';c.fillRect(0,mid,w,h-mid)
 function cam([x,y,z=0]){x-=pos[0];y-=pos[1];return [y*cs-x*sn,eye-z,x*cs+y*sn]}
 function poly(world,fill,stroke,append=false){
 let P=world.map(cam),out=[]
 for(let i=0;i<P.length;i++){
 let a=P[i],b=P[(i+1)%P.length]
 if(a[2]>=.3)out.push(a)
 if((a[2]>=.3)!==(b[2]>=.3)){
 let t=(.3-a[2])/(b[2]-a[2]);out.push(a.map((x,k)=>x+(b[k]-x)*t))
 }}
 if(out.length<3)return
 if(!append)c.beginPath();for(let [x,y,z] of out)c.lineTo(w/2+f*x/z,mid+f*y/z)
 c.closePath();if(append)return;c.fillStyle=fill;c.fill()
 if(stroke){c.strokeStyle=stroke;c.stroke()}
 }
 function strip(a,b,width,col){
 let n=dist(a,b);if(!n)return
 let dx=(b[1]-a[1])*width/n,dy=(a[0]-b[0])*width/n
 poly([[a[0]+dx,a[1]+dy],[b[0]+dx,b[1]+dy],[b[0]-dx,b[1]-dy],[a[0]-dx,a[1]-dy]],col)
 }
 for(let p of data.places)if(['park','parking','sports'].includes(p.kind))poly(p.pts,({road:'#677681',park:'#338a64',parking:'#92999a',sports:'#429875'})[p.kind],'#d1d9cd')
 for(let [kind,parts] of Object.entries(data.surfaces))for(let rings of parts){
  c.beginPath()
  for(let ring of rings)poly(ring,null,null,true)
  c.fillStyle=kind==='road'?'#677681':'#c7b99c';c.fill('evenodd')
 }
 for(let [a,b] of edges([path]))strip(a,b,.42,'#0760e7')
 for(let n=at+2;n<Math.min(length(path),at+65);n+=4)strip(along(path,n),along(path,n+1.3),.09,'#fff')
 let walls=[]
 for(let p of data.places.filter(q=>q.kind==='building')){
 let levels=p.floors||3
 for(let [a,b] of edges([[...p.pts,p.pts[0]]])){
 let depth=(cam(a)[2]+cam(b)[2])/2
 if(Math.max(cam(a)[2],cam(b)[2])<.3||depth>300)continue
 walls.push({a,b,depth,p,levels})
 }}
 for(let {a,b,depth,p,levels} of walls.sort((a,b)=>b.depth-a.depth)){
 let n=dist(a,b)
 function rect(l,r,z,t,color){
 let point=(u,v)=>[a[0]+u*(b[0]-a[0]),a[1]+u*(b[1]-a[1]),v]
 poly([point(l,z),point(r,z),point(r,t),point(l,t)],color)
 }
 let tall=levels*3.2
 rect(0,1,0,tall,Math.abs(a[0]-b[0])>n*.65?'#e6e3d6':'#b7c6c9')
 rect(0,1,tall-.28,tall,'#869fa8')
 if(depth<140&&n>4){
 for(let k=0;k<levels;k++){
 let bays=depth<70?Math.max(1,Math.round(n/4)):1
 for(let j=0;j<bays;j++)rect((j+.11)/bays,(j+.89)/bays,1+k*3.2,2.6+k*3.2,['hospital','engineering','medical'].includes(p.appearance?.style)?'#306082':'#576e79')
 }}
 // Illustrative entrance bays tied to the selected footprint edge.
 for(let gate of p.gates||[]){
 let tip=gate.path.at(-1),joint=project(tip,a,b)
 if(dist(tip,joint)>.55||n<3)continue
 let m=dist(a,joint)/n,r=Math.min(m,1-m,(['hospital','engineering','medical'].includes(p.appearance?.style)?5:1.65)/n)
 if(r<.01)continue
 const panel=(l,u,lo,hi,color)=>rect(m+l*r,m+u*r,lo,hi,color)
 panel(-1,1,0,3.25,'#253949')
 panel(-.76,.76,.06,2.66,'#39617a')
 for(let j of [-.75,-.37,0,.37,.75])panel(j-.009,j+.009,.06,2.66,'#ccd7d7')
 for(let j of [-1,.87])panel(j,j+.13,0,3.3,'#eeeada')
 panel(-1,1,2.64,3.32,'#173754')
 panel(-1,1,3.32,3.43,'#f4ede2')
 if(['hospital','engineering','medical'].includes(p.appearance?.style)){
 panel(-.95,.95,3.44,6.5,'#326889')
 for(let j=-.9;j<1;j+=.2)panel(j-.007,j+.007,3.44,6.5,'#819ba9')
 }
 }
 }
 let [x,y,d]=cam([...path.at(-1),2.45])
 if(d>0){let u=w/2+f*x/d,v=Math.max(25,mid+f*y/d);c.fillStyle='#ffb642';c.beginPath();c.arc(u,v,11,0,7);c.fill();c.strokeStyle='#fff';c.stroke()}
}
export function openWalk(data,path,kn,onFrame,onClose){
 let box=document.getElementById('walk'),canvas=box.querySelector('canvas'),slider=box.querySelector('input')
 let yaw=0,offset=0,eye=1.65
 box.onclose=onClose
 slider.max=length(path);slider.value=0
 function paint(){
 scene(canvas,data,path,Number(slider.value),yaw,eye,offset)
 onFrame?.(+slider.value)
 box.querySelector('output').textContent=Math.round(slider.value)+' / '+Math.round(slider.max)+' m'
 }
 box.querySelector('h3').textContent=kn?'ಅಂದಾಜು ಮಾರ್ಗ · ಮಾದರಿ ಕಟ್ಟಡಗಳು':'Route preview · illustrative buildings'
 box.querySelector('p').textContent=kn?'ಅಂದಾಜು ದಾರಿಗಳು. ಸ್ಥಳದಲ್ಲಿ ಪರಿಶೀಲಿಸಿ.':'Blue line shows the planned route. Paths, facades and entrance positions are approximate. Confirm access on site.'
 slider.oninput=paint
 box.querySelectorAll('[data-action]').forEach(b=>b.onclick=()=>{
 let action=b.dataset.action
 if(action==='left')yaw-=.35
 if(action==='right')yaw+=.35
 if(action==='higher')eye=Math.min(12,eye+2)
 if(action==='lower')eye=Math.max(1.65,eye-2)
 if(action==='reset'){eye=1.65;offset=yaw=0}
 
 
 paint()
 })
 let start
 canvas.onpointerdown=e=>{start=[e.clientX,yaw];canvas.setPointerCapture(e.pointerId)}
 canvas.onpointermove=e=>{if(start){yaw=start[1]+(start[0]-e.clientX)*.007;paint()}}
 canvas.onpointerup=canvas.onpointercancel=()=>start=null
 paint();box.showModal()
}
