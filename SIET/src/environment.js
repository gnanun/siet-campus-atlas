import * as T from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'

// Solar direction in local east, up and south axes. Angles are in radians.
export function sunlight(date,latitude=13.376,longitude=77.096){
 const rad=Math.PI/180,days=date.getTime()/86400000-10957.5
 const mean=(357.529+.98560028*days)*rad
 const lambda=(280.459+.98564736*days+1.915*Math.sin(mean)+.020*Math.sin(2*mean))*rad
 const tilt=(23.439-.00000036*days)*rad
 const ra=Math.atan2(Math.cos(tilt)*Math.sin(lambda),Math.cos(lambda))
 const dec=Math.asin(Math.sin(tilt)*Math.sin(lambda)),lat=latitude*rad
 const hour=(280.46061837+360.98564736629*days+longitude)*rad-ra
 return new T.Vector3(-Math.cos(dec)*Math.sin(hour),Math.sin(lat)*Math.sin(dec)+Math.cos(lat)*Math.cos(dec)*Math.cos(hour),Math.sin(lat)*Math.cos(dec)*Math.cos(hour)-Math.cos(lat)*Math.sin(dec))
}
export function effects({groups,scene,cam,sky,hemi,sun,gpu,state,lamps,water,road,glow,network}){
 const lights=new T.Group();groups.road.add(lights)
 const lamp=new T.MeshBasicMaterial({color:0xffedb1}),bulb=new T.SphereGeometry(.24,6,6)
 const wash=new T.MeshBasicMaterial({color:0xffcc64,transparent:true,opacity:.12,depthWrite:false})
 const disk=new T.CircleGeometry(2.2,16)
 for(const [x,z] of lamps){
  const head=new T.Mesh(bulb,lamp);head.position.set(x,5.5,z);lights.add(head)
  const spill=new T.Mesh(disk,wash);spill.position.set(x,.14,z);spill.rotation.x=-Math.PI/2;lights.add(spill)
 }
 let mirror
 if(water){
  mirror=new Reflector(new T.CircleGeometry(2.29,48),{color:0x4dabbc,textureWidth:256,textureHeight:256,clipBias:.003,multisample:0})
  mirror.rotation.x=-Math.PI/2;mirror.position.set(water[0],.774,water[1]);groups.fountain.add(mirror)
 }
 const splashes=new T.InstancedMesh(new T.RingGeometry(.73,1,10),new T.MeshBasicMaterial({color:0xd5f7ff,transparent:true,opacity:.5,depthWrite:false}),240)
 groups.road.add(splashes)
 const tmp=new T.Object3D();tmp.rotation.x=-Math.PI/2
 const lanes=network.base.filter((_,i)=>!network.data.walkways.includes(i))
 const sites=Array.from({length:splashes.count},(_,i)=>{
  const [a,b]=lanes[i%lanes.length],k=(i*.618)%1
  return [a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k]
 })
 let last=0,prior
 return function update(time,move,force=false){
  if(move)sky.material.uniforms.drift.value=time*.002
  const rain=!!state.v12?.rain||!!document.querySelector('#weatherFx.rain:not([hidden])')
  if(mirror)mirror.visible=cam.position.distanceTo(mirror.position)<105&&!state.eco
  splashes.visible=rain&&move
  if(splashes.visible){
   sites.forEach(([x,z],i)=>{
    tmp.position.set(x,.14,z);tmp.scale.setScalar(.04+((time*2+i*.737)%1)*.24);tmp.updateMatrix();splashes.setMatrixAt(i,tmp.matrix)
   })
   splashes.instanceMatrix.needsUpdate=true
  }
  if(!force&&time-last<30&&prior===rain)return
  prior=rain;last=time
  for(const m of road){m.roughness=rain?.14:.95;m.metalness=rain?.35:0;m.color.setHex(rain?0x879da6:0xffffff)}
  const real=state.v12?.solar
  if(real){
   const v=sunlight(new Date())
   state.night=v.y<-.06
   sun.position.copy(sun.target.position).addScaledVector(v,465)
   sun.intensity=Math.max(0,v.y)*2.7
   sun.color.setHex(v.y<.35?0xffba79:0xfff0dc)
   hemi.intensity=.55+Math.min(1,Math.max(0,v.y+.13))
   scene.fog.color.setHex(state.night?0x142339:v.y<.2?0xe2afa1:0xe2eef5)
   sky.visible=!state.night;scene.background=state.night?new T.Color(0x081832):null
   gpu.shadowMap.needsUpdate=true
  }
  glow.value=state.night?1:0;lights.visible=!!state.night
 }
}
export function traveller(scene){
 const body=new T.Group(),bike=new T.Group(),wheels=[],feet=[]
 scene.add(body);body.add(bike)
 function part(g,col,x,y,z,group=body){
  const m=new T.Mesh(g,new T.MeshLambertMaterial({color:col}));group.add(m);m.position.set(x,y,z);return m
 }
 part(new T.SphereGeometry(.17,14,10),0xb47752,0,1.59,0)
 part(new T.CapsuleGeometry(.205,.35,4,9),0x2eb6b0,0,1.12,0)
 part(new T.BoxGeometry(.32,.43,.16),0x243e64,0,1.15,.2)
 for(const side of [-1,1]){
  const limb=part(new T.CapsuleGeometry(.075,.6),0x27385d,.11*side,.5,0)
  feet.push(limb)
  part(new T.CapsuleGeometry(.057,.48),0xb47752,side*.245,1.15,-.17).rotation.x=.6
  const wheel=part(new T.TorusGeometry(.33,.04,6,28),0x17232a,0,.39,.61*side,bike)
  wheel.rotation.y=Math.PI/2
  for(let i=0;i<5;i++)part(new T.BoxGeometry(.64,.012,.012),0xcccccc,0,0,0,wheel).rotation.z=i*Math.PI/5
  wheels.push(wheel)
  part(new T.BoxGeometry(.065,.073,.94),0xe9853c,0,.58,.31*side,bike).rotation.x=side*.66
 }
 part(new T.BoxGeometry(.05,.82,.05),0x23414b,0,.81,-.59,bike)
 part(new T.BoxGeometry(.55,.04,.05),0x1f2937,0,1.22,-.59,bike)
 body.visible=false
 return (pos,yaw,ride,move)=>{
  if(!pos){body.visible=false;return}
  body.visible=true;body.position.set(pos.x,.11,pos.z);body.rotation.y=yaw;bike.visible=ride
  feet.forEach((m,i)=>{m.rotation.x=(i?1:-1)*Math.sin(move*3.2)*.43+(ride?.38:0)})
  wheels.forEach(m=>m.rotation.z=-move/.33)
 }
}
