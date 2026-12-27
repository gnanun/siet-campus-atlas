import * as T from 'three'
// Decoration and lens effects are private to the renderer.
export function details17({scene,groups,state,data,unit,inside,center,vec,gpu,cam}){
 const park=data.places.find(p=>p.kind==='park')
 const garden=new T.Group();groups.green.add(garden)
 const positions=[]
 if(park){
  const [x,z]=center(park)
  for(let i=0;i<530;i++){
   const a=i*2.4,r=2+Math.sqrt(i)*.52,pt=[x+Math.cos(a)*r,z+Math.sin(a)*r]
   if(inside(pt,park.pts)&&!data.surfaces.road.some(([p])=>inside(pt,p))&&!data.surfaces.paths.some(([p])=>inside(pt,p)))positions.push(pt)
  }
 }
 const mesh=(geometry,material,n)=>{const m=new T.InstancedMesh(geometry,material,n);garden.add(m);return m}
 const flowers=mesh(new T.IcosahedronGeometry(.13,0),new T.MeshLambertMaterial(),positions.length)
 const grass=mesh(new T.ConeGeometry(.11,.6,4),new T.MeshLambertMaterial({color:0x619138}),positions.length)
 const leaves=mesh(new T.PlaneGeometry(.18,.085),new T.MeshBasicMaterial({color:0xc58d34,side:T.DoubleSide}),90)
 const tr=new T.Object3D()
 positions.forEach(([x,z],i)=>{
  tr.position.set(x,.57,z);tr.updateMatrix();flowers.setMatrixAt(i,tr.matrix)
  flowers.setColorAt(i,new T.Color([0xff6e68,0xe7c34d,0xeee5ff,0xbe5c88][i%4]))
  tr.position.y=.3;tr.updateMatrix();grass.setMatrixAt(i,tr.matrix)
 })
 const anchors=[]
 for(const obj of groups.green.children)if(obj.isInstancedMesh&&obj!==grass){
  for(let i=0;i<obj.count&&anchors.length<90;i++){
   obj.getMatrixAt(i,tr.matrix)
   const [x,y,z]=new T.Vector3().setFromMatrixPosition(tr.matrix).toArray()
   if(y>4&&y<13)anchors.push([x,y,z])
  }
 }
 leaves.count=anchors.length;leaves.frustumCulled=false
 const lot=data.places.find(p=>p.kind==='parking')
 const vehicle=new T.Group(),indicators=[]
 if(lot){
  const path=lot.pts,edge=path.map((a,i)=>[a,path[(i+1)%path.length]]).sort(([a,b],[c,d])=>Math.hypot(...d.map((v,i)=>v-c[i]))-Math.hypot(...b.map((v,i)=>v-a[i])))[0]
  const dock=new T.Group()
  dock.position.copy(vec(center(lot),.15))
  dock.rotation.y=-Math.atan2(edge[1][1]-edge[0][1],edge[1][0]-edge[0][0])
  scene.add(dock);dock.add(vehicle)
  function box(x,y,z,w,h,d,color){
   const m=new T.Mesh(unit,new T.MeshLambertMaterial({color}));m.position.set(x,y,z);m.scale.set(w,h,d);vehicle.add(m);return m
  }
  box(0,.6,0,3.8,.7,1.65,0x205666);box(-.15,1.16,0,2.2,.5,1.49,0x143244)
  box(-.15,1.45,0,2.2,.1,1.54,0x2a798a)
  for(const x of [-1,1]){
   indicators.push(box(1.92*x,.68,.59,.065,.19,.3,0xffac37))
   for(const z of [-1,1]){
    const wheel=new T.Mesh(new T.CylinderGeometry(.32,.32,.2,12),new T.MeshLambertMaterial({color:0x1f2933}))
    wheel.rotation.x=Math.PI/2;wheel.position.set(1.24*x,.33,.78*z);vehicle.add(wheel)
   }
  }
  const shadow=box(0,.015,0,4.12,.01,1.91,0x0b1721);shadow.material.transparent=true;shadow.material.opacity=.38
 }
 let lens,wire=false
 function effects(t,move){
  const o=state.details17||{}
  if(!!o.wire!==wire){
   wire=!!o.wire
   for(const type of ['building','roofs'])groups[type]?.traverse(obj=>{if(obj.isMesh&&obj.material)obj.material.wireframe=wire})
  }
  garden.visible=o.garden!==false
  leaves.visible=move&&!!o.leaves
  if(leaves.visible){
   anchors.forEach(([x,y,z],i)=>{
    const u=(t*.19+i*.26)%1
    tr.position.set(x+u*1.6+Math.sin(8*u+i),y*(1-u)+.15,z+Math.cos(11*u+i));tr.rotation.set(6*u,8*u+i,12*u);tr.updateMatrix();leaves.setMatrixAt(i,tr.matrix)
   })
   leaves.instanceMatrix.needsUpdate=true
  }
  if(move&&garden.visible&&!state.eco){
   positions.forEach(([x,z],i)=>{tr.position.set(x,.3,z);tr.rotation.set(0,0,.17*Math.sin(t*2+x+z));tr.updateMatrix();grass.setMatrixAt(i,tr.matrix)})
   grass.instanceMatrix.needsUpdate=true
  }
  vehicle.visible=!!o.parking&&move&&!state.hidden.has('parking')
  if(vehicle.visible){
   const u=Math.min(1,Math.max(0,(1-Math.cos(t*.39))*.65)),j=u*u*(3-2*u)
   vehicle.position.set(-8+14*u,0,-1.24+2.48*j)
   vehicle.rotation.y=-Math.atan2(2.48*6*u*(1-u),14)
   for(const l of indicators)l.visible=u<.98&&Math.sin(t*10)>0
  }
 }
 function render(){
  const f=+state.details17?.focus
  if(!f||state.eco){gpu.render(scene,cam);return}
  if(!lens){
   const rt=new T.WebGLRenderTarget(1,1,{depthTexture:new T.DepthTexture(1,1)})
   const pass=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,0,2)
   const mat=new T.ShaderMaterial({uniforms:{image:{value:rt.texture},depth:{value:rt.depthTexture},focus:{value:f},pixel:{value:new T.Vector2()},nearFar:{value:new T.Vector2(cam.near,cam.far)}},
   vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
   fragmentShader:`uniform sampler2D image,depth;uniform float focus;uniform vec2 pixel,nearFar;varying vec2 u;
    void main(){
     float z=texture2D(depth,u).x;float d=nearFar.x*nearFar.y/(nearFar.y-z*(nearFar.y-nearFar.x));
     float r=clamp(abs(d-focus)/max(d,1.)*5.,0.,4.);
     vec3 c=texture2D(image,u).rgb;
     for(int j=0;j<12;j++){float a=float(j)*2.4;c+=texture2D(image,u+pixel*r*sqrt((float(j)+1.)/12.)*vec2(cos(a),sin(a))).rgb;}
     gl_FragColor=vec4(c/13.,1.);
     #include <colorspace_fragment>
    }`})
   pass.add(new T.Mesh(new T.PlaneGeometry(2,2),mat));lens={rt,pass,camera,mat}
  }
  const {rt,pass,camera,mat}=lens
  const size=gpu.getDrawingBufferSize(new T.Vector2())
  rt.setSize(size.x,size.y);mat.uniforms.pixel.value.set(1/size.x,1/size.y);mat.uniforms.focus.value=f
  try{gpu.setRenderTarget(rt);gpu.render(scene,cam)}finally{gpu.setRenderTarget(null)}
  gpu.render(pass,camera)
 }
 return {effects,render}
}
