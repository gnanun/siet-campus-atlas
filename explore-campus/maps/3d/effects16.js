// All accents are visual only. They never change access or route geometry.
export function accents({T,group,scene,data,state,vec,center,crossings,perimeter}){
 const make=(g,color,parent)=>{
  const m=new T.Mesh(g,new T.MeshBasicMaterial({color}));parent.add(m);return m
 }
 const boundary=new T.LineLoop(new T.BufferGeometry().setFromPoints(perimeter.pts.map(p=>vec(p,1.3))),new T.LineBasicMaterial({color:0xf4962b}))
 scene.add(boundary)
 const halo=make(new T.RingGeometry(.9,1,64),0x21f6c7,scene)
 halo.rotation.x=-Math.PI/2;halo.material.transparent=true;halo.material.depthWrite=false
 const hinges=[]
 for(const o of data.openings.filter(o=>o.official)){
  const r=-Math.atan2(o.right[1]-o.left[1],o.right[0]-o.left[0])
  for(const sign of [-1,1]){
   const frame=new T.Group(),arm=new T.Group(),len=Math.min(4,o.width*.33)
   frame.position.copy(vec(o.arch||o.center,1.08));frame.rotation.y=r
   arm.position.x=sign*len;frame.add(arm);group('gate').add(frame)
   make(new T.BoxGeometry(.19,1.2,.19),0x313e49,frame).position.set(sign*len,-.49,0)
   for(let i=0;i<8;i++)make(new T.BoxGeometry(len/8,.12,.1),i%2?0xfffaf0:0xe34230,arm).position.x=-sign*(i+.5)*len/8
   hinges.push({arm,sign})
  }
 }
 const drops=new T.BufferGeometry(),xyz=new T.BufferAttribute(new Float32Array(90*3),3)
 drops.setAttribute('position',xyz)
 const spray=new T.Points(drops,new T.PointsMaterial({size:.105,color:0xe1ffff}))
 const fountain=data.places.find(p=>p.kind==='fountain')
 if(fountain){spray.position.copy(vec(center(fountain),.8));group('fountain').add(spray)}
 spray.frustumCulled=false
 const people=crossings.map(([x,z,r],i)=>{
  const body=new T.Group();group('road').add(body)
  make(new T.CylinderGeometry(.23,.17,.66,7),i%2?0xe49534:0x2787ae,body).position.y=1
  make(new T.SphereGeometry(.17,8,6),0x704127,body).position.y=1.51
  const legs=[-1,1].map(k=>{
   const leg=make(new T.BoxGeometry(.145,.68,.14),0x1e3753,body);leg.position.set(k*.105,.38,0);return leg
  })
  return {body,x,z,r,legs}
 })
 return (time,move)=>{
  const p=state.scene16||{},t=move?time:0
  boundary.visible=!!p.border
  halo.visible=!!state.dest&&p.glow!==false&&!state.hidden.has(state.dest.kind)
  if(halo.visible){
   const c=center(state.dest)
   halo.position.copy(vec(c,.26));halo.scale.setScalar(Math.max(5,...state.dest.pts.map(([x,z])=>Math.hypot(x-c[0],z-c[1])))+1)
   halo.material.opacity=.53+.23*Math.sin(t*3)
  }
  for(const {arm,sign} of hinges)arm.rotation.z=-sign*(move&&p.gates!==false?.69+.69*Math.sin(t*.65):1.36)
  spray.visible=move&&p.splash!==false
  if(spray.visible){
   for(let i=0;i<90;i++){
    const u=(t*1.45+i*.618)%1,r=1.35+u*.9
    xyz.setXYZ(i,r*Math.sin(i*7),.045+u*(1-u)*(1+i%5*.39),r*Math.cos(i*7))
   }
   xyz.needsUpdate=true
  }
  people.forEach(({body,x,z,r,legs},i)=>{
   body.visible=move&&p.walkers!==false
   const u=3.7*Math.sin(t*.39+i)
   body.position.set(x+Math.sin(r)*u,.12,z+Math.cos(r)*u)
   body.rotation.y=r+(Math.cos(t*.39+i)<0?Math.PI:0)
   legs[0].rotation.x=.48*Math.sin(t*7);legs[1].rotation.x=-legs[0].rotation.x
  })
 }
}
