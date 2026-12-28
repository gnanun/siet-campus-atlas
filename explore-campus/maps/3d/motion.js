import {inside as pointIn} from '../../navigation/route.mjs'
import * as T from 'three'

// These actors are decorative. Their paths never affect the routing graph.
export function motionLayer({data,scene,groups,state,network,paved,dist,vec,unit,arcs,canopies}){
 const root=new T.Group()
 scene.add(root)
 const people=[],cars=[],jets=[]
 const paint=new Map()
 function add(parent,geometry,c,x,y,z,w,h,d){
  if(!paint.has(c))paint.set(c,new T.MeshLambertMaterial({color:c}))
  const mesh=new T.Mesh(geometry,paint.get(c))
  mesh.position.set(x,y,z);mesh.scale.set(w,h,d)
  parent.add(mesh);return mesh
 }
 const sphere=new T.SphereGeometry(1,10,7),wheel=new T.CylinderGeometry(1,1,1,12)
 const drops=new T.InstancedMesh(sphere,new T.MeshBasicMaterial({color:0xefffff}),arcs.length*5)
 groups.fountain.add(drops)
 const frame=new T.Object3D()
 arcs.forEach((curve,i)=>{for(let j=0;j<5;j++)jets.push({curve,phase:j/5+i*.137})})
 for(const [index,[a,b]] of network.base.entries()){
  const len=dist(a,b)
  if(len<17||data.closed.includes(index))continue
  const road=!data.walkways.includes(index)
  if(road&&(!data.modes[index]?.includes('car')||len<48||cars.length>=7))continue
  if(!road&&people.length>=14)continue
  const obj=new T.Group(),heading=-Math.atan2(b[1]-a[1],b[0]-a[0])
  const actor={obj,a,b,heading,len,phase:index*.414,offset:0}
  if(road){
   // Omit narrow streets where a full lane does not fit inside the paving.
   const fit=(t,o)=>paved([a[0]+(b[0]-a[0])*t+Math.sin(heading)*o,a[1]+(b[1]-a[1])*t+Math.cos(heading)*o])
   if(!Array.from({length:21},(_,i)=>(i+1)/22).every(t=>[-2.5,0,2.5].every(o=>fit(t,o))))continue
   add(obj,unit,[0xf6f4e5,0x366d91,0xc8553b][index%3],0,.62,0,3.9,.72,1.7)
   add(obj,unit,0x254052,-.16,1.19,0,2.36,.55,1.56)
   add(obj,unit,0xeeeada,-.16,1.5,0,2.34,.09,1.56)
   actor.wheels=[]
   actor.beams=new T.Group();obj.add(actor.beams)
   for(let side of [-1,1]){
    const cone=new T.Mesh(new T.ConeGeometry(.64,3,12),new T.MeshBasicMaterial({color:0xffed9a,transparent:true,opacity:.25,depthWrite:false}))
    cone.position.set(3.45,.52,side*.53);cone.rotation.z=1.47;actor.beams.add(cone)
   }
   for(let side of [-1,1]){
    add(obj,unit,0xffebb6,1.965,.68,side*.58,.06,.22,.35)
    for(let x of [-1.22,1.22]){
     const w=add(obj,wheel,0x1d2430,x,.34,side*.81,.34,.22,.34);w.rotation.x=Math.PI/2
     actor.wheels.push(w)
    }
   }
   actor.signals=[-1,1].map(x=>add(obj,unit,0xff9d00,1.98*x,.68,.73,.06,.16,.16))
   const contact=new T.Mesh(new T.PlaneGeometry(4.05,1.9),new T.MeshBasicMaterial({transparent:true,color:0x12222e,opacity:.31,depthWrite:false}))
   contact.rotation.x=-Math.PI/2;contact.position.y=.024;obj.add(contact)
   cars.push(actor)
  }else{
   add(obj,sphere,0xaa704a,0,1.57,0,.145,.18,.145)
   add(obj,unit,[0x3fafab,0xe69337,0x557ace][index%3],0,1.09,0,.31,.6,.4)
   actor.limbs=[]
   for(const side of [-1,1])for(const leg of [true,false]){
    const pivot=new T.Group();pivot.position.set(0,leg?.84:1.31,side*(leg?.11:.25));obj.add(pivot)
    add(pivot,unit,leg?0x273043:0xae7455,0,leg?-.4:-.31,0,.13,leg?.8:.63,.12)
    actor.limbs.push({pivot,sign:leg?side:-side})
   }
   obj.userData.walker=actor;people.push(actor)
  }
  root.add(obj)
 }
 const normalCount=people.length
 for(const actor of people.slice()){
  const obj=new T.Group()
  for(const child of actor.obj.children)obj.add(child.clone())
  const copy={...actor,obj,pair:true,phase:actor.phase,limbs:actor.limbs.map(({pivot,sign})=>({pivot:obj.children[actor.obj.children.indexOf(pivot)],sign}))}
  obj.userData.walker=copy;people.push(copy);root.add(obj)
 }
 const wind={value:0},gust={value:1}
 for(const material of canopies){
  const prior=material.onBeforeCompile
  material.onBeforeCompile=function(shader,renderer){
   prior.call(this,shader,renderer)
   shader.uniforms.breeze=wind;shader.uniforms.gust=gust
   shader.vertexShader='uniform float breeze,gust;\n'+shader.vertexShader.replace('#include <project_vertex>',`
    #ifdef USE_INSTANCING
    transformed.x+=gust*.049*sin(breeze+instanceMatrix[3].x*.14+instanceMatrix[3].z*.17)*max(0.,position.y+.45);
    transformed.z+=gust*.024*sin(breeze*.82+instanceMatrix[3].z*.26+position.y*2.)*max(0.,position.y+.55);
    #endif
    #include <project_vertex>`)
  }
 }
 function animate(t,move){
  gust.value=state.v13?.wind?2+Math.sin(.9*t):1
  wind.value=move?t*1.6:0
  root.visible=!!state.traffic&&move
  const occupied=[]
  if(root.visible)for(const item of [...cars,...people]){
   const {obj,a,b,len,heading,phase,wheels,limbs}=item
   obj.visible=!state.hidden.has(wheels?'road':'paths')
   if(!wheels&&people.indexOf(item)>=(state.details17?.pairs?people.length:(state.v13?.crowd??normalCount)))obj.visible=false
   if(!obj.visible)continue
   const u=(t*(wheels?4.5:1.22)/(len-8)+phase)%2
   const angle=heading+(u>=1?Math.PI:0),f=1-Math.abs(u-1),pct=(4+(wheels?f*f*(3-2*f):f)*(len-8))/len
   obj.position.copy(vec(a,.13)).lerp(vec(b,.13),pct)
   obj.rotation.y=angle
   if(wheels){
    const turn=Math.min(1,(u%1-.88)/.12)
    if(turn>0)obj.rotation.y+=Math.PI*turn*turn*(3-2*turn)
    for(const lamp of item.signals)lamp.visible=u%1>.76&&Math.sin(t*11)>0
    item.beams.visible=!!state.night
    obj.translateZ(-1.38)
    wheels.forEach(w=>w.rotation.y=(Math.floor(u)+(f*f*(3-2*f)))*(len-8)/.34)
    occupied.push([obj.position,2.8])
   }else{
    if(item.pair){obj.translateX(-.96);obj.translateZ(.45)}
    const block=()=>occupied.some(([p,r])=>Math.hypot(obj.position.x-p.x,obj.position.z-p.z)<r)
    if(block()){
     const origin=obj.position.clone()
     for(const step of [.85,-.85,1.3,-1.3]){
      obj.position.copy(origin);obj.translateZ(step)
      const point=[obj.position.x,obj.position.z]
      if(!block()&&!data.places.some(p=>['building','fountain'].includes(p.kind)&&pointIn(point,p.pts)))break
      obj.position.copy(origin)
     }
     if(block()){obj.visible=false;continue}
    }
    occupied.push([obj.position,.69])
    limbs.forEach(({pivot,sign},i)=>pivot.rotation.z=i===3&&item.wave>t?2.6+.35*Math.sin(12*t):sign*Math.sin(t*5+phase)*.36)
   }
  }
  drops.visible=move
  if(move){
   jets.forEach(({curve,phase},i)=>{
    frame.position.copy(curve.getPoint((t*1.25+phase)%1))
    frame.scale.set(.058,.08,.058);frame.updateMatrix();drops.setMatrixAt(i,frame.matrix)
   })
   drops.instanceMatrix.needsUpdate=true
  }
 }
 animate.greet=ray=>{
  if(!root.visible)return false
  const hit=ray.intersectObjects(people.filter(p=>p.obj.visible).map(p=>p.obj),true)[0]
  let item=hit?.object
  while(item&&!item.userData.walker)item=item.parent
  if(!item)return false
  item.userData.walker.wave=performance.now()/1000+3
  return true
 }
 return animate
}
