import {details17} from './details17.js'
import {accents} from './effects16.js'
import {environment13} from './atmosphere.js'
import {effects,traveller} from './environment.js'
import {motionLayer} from './motion.js'
// World axes are east, height and south in the KML's local metric frame.
import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'



window.startCampus=function(data,state,select,photoURL,geometry,onFailure){
 const {center,edges,inside,dist,accessNetwork,snap,clearLine,canWalk}=geometry
 const perimeter=data.places.find(p=>p.kind==='boundary')
 const scenery=data.places.filter(p=>p!==perimeter)
 const park=scenery.find(p=>p.appearance?.shrubs)
 const $=id=>document.getElementById(id),canvas=$('world'),view=$('viewport'),V=T.Vector3
 // Limit graphics memory on WebKit and touch devices. Avoid a second GPU
 // allocation for multisampling and do not force a discrete GPU on laptops.
 const compact=matchMedia('(pointer:coarse)').matches||/AppleWebKit/.test(navigator.userAgent)&&!/Chrome|Chromium|Edg\//.test(navigator.userAgent)
 const attrs={antialias:!compact,alpha:false,powerPreference:compact?'default':'high-performance'}
 const context=canvas.getContext('webgl2',attrs)||canvas.getContext('webgl2',{antialias:false,alpha:false})
 if(!context||context.isContextLost())throw Error('WebGL 2 unavailable')
 const gpu=new T.WebGLRenderer({canvas,context,...attrs})
 const gl=gpu.getContext(),hardware=gl.getExtension('WEBGL_debug_renderer_info')
 const software=hardware&&/swiftshader|llvmpipe/i.test(gl.getParameter(hardware.UNMASKED_RENDERER_WEBGL))
 const cam=new T.PerspectiveCamera(47,1,.16,3600),scene=new T.Scene(),orbit=new OrbitControls(cam,canvas)
 const groups={},targets=[],tags=[],batches=new Map(),blocks=data.places.filter(p=>p.kind==='building')
 const group=k=>groups[k]??=(function(){let g=new T.Group();scene.add(g);return g})()
 const vec=([x,z],y=0)=>new V(x,y,z)
 let dirty=true,ground=false,yaw=0,pitch=.04,drag,keys=new Set(),lastRoute,flight,previous=performance.now(),lastFrame=0
 let seed=46921
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 // Horizon haze and high cloud, entirely local.
 const road=[],lamps=[],glow={value:0}
 let fullOrbit=false,water,drone=false,owner=null,avatar=0,stride=0,arrival=0,focusPoint,solarTick=0
 const person=traveller(scene)
 const sky=new T.Mesh(new T.SphereGeometry(2100,36,18),new T.ShaderMaterial({
  uniforms:{drift:{value:0}},side:T.BackSide,depthWrite:false,
  vertexShader:'varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);}',
  fragmentShader:`uniform float drift;varying vec3 ray;
   float hash(vec2 c){return fract(sin(dot(c,vec2(12.9898,78.233)))*43758.5453);}
   float cloud(vec2 c){vec2 i=floor(c),f=fract(c);f=f*f*(3.-2.*f);
   return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
   void main(){vec3 d=normalize(ray);float h=max(.001,d.y);
   vec2 u=1.6*d.xz/max(h,.035)+vec2(drift,0.);
   float v=.5*cloud(u)+.25*cloud(u*2.1)+.15*cloud(u*4.3)+.1*cloud(u*9.);
   vec3 col=mix(vec3(.93,.96,.97),vec3(.19,.50,.78),pow(h,.53));
   gl_FragColor=vec4(mix(col,vec3(1.),smoothstep(.47,.78,v)*smoothstep(.03,.21,h)*.85),1.);}`
 }))
 sky.frustumCulled=false;scene.add(sky)
 scene.fog=new T.FogExp2(0xe2eef5,.00086)
 const hemi=new T.HemisphereLight(0xf1f7ff,0xd6c3b0,1.51);scene.add(hemi)
 const sun=new T.DirectionalLight(0xffefd7,2.32)
 sun.position.set(196,380,65);sun.target.position.set(460,0,260);scene.add(sun,sun.target)
 gpu.shadowMap.enabled=innerWidth>760&&!software&&!compact;gpu.shadowMap.type=T.PCFSoftShadowMap;gpu.shadowMap.autoUpdate=false;gpu.shadowMap.needsUpdate=true
 sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-400,right:400,bottom:-330,top:330,near:1,far:1000});sun.shadow.camera.updateProjectionMatrix();sun.shadow.mapSize.set(software?2048:4096,software?2048:4096);sun.shadow.radius=2;sun.shadow.bias=-.00035;sun.shadow.normalBias=.16
 const arcs=[]
 const unit=new T.BoxGeometry(),round=new T.CylinderGeometry(1,1,1,12),leaf=new T.IcosahedronGeometry(1,0)
 function instance(k,geo,color,x,y,z,w,h,d,ry=0,rz=0){
 // Tile the dense instance lists so ground cameras cull distant blocks.
 let size=k==='green'?185:132
 let id=k+geo.uuid+(['green','building','wall','road'].includes(k)&&geo!==round?':'+Math.floor(x/size)+':'+Math.floor(z/size):'')
 if(!batches.has(id))batches.set(id,{k,geo,items:[]})
 let obj=new T.Object3D();obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.set(0,ry,rz);obj.updateMatrix()
 batches.get(id).items.push([obj.matrix,new T.Color(color),owner])
 }
 function box(k,col,...args){instance(k,unit,col,...args)}
 function strip(k,a,b,w,color,y=.07,h=.05){
 let [x,z]=a,[u,v]=b
 box(k,color,(x+u)/2,y,(z+v)/2,dist(a,b)+.03,h,w,-Math.atan2(v-z,u-x))
 }
 function surface(p,col,y,depth=0){
 const shape=new T.Shape(p.pts.map(([x,z])=>new T.Vector2(x,-z)))
 let geo=depth?new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false}):new T.ShapeGeometry(shape)
 geo.rotateX(-Math.PI/2)
 let mesh=new T.Mesh(geo,new T.MeshStandardMaterial({color:col,roughness:.86,side:T.DoubleSide}))
 mesh.position.y=y;mesh.receiveShadow=true;mesh.castShadow=!!depth;group(p.kind).add(mesh)
 if(!p.restricted&&!['boundary','road'].includes(p.kind)){mesh.userData.place=p;targets.push(mesh)}
 return mesh
 }
 // Boundary panels and piers are split using the same five intervals as the plan.
 for(let [a,b] of data.walls){
  let n=dist(a,b),sections=Math.ceil(n/4.4),r=-Math.atan2(b[1]-a[1],b[0]-a[0])
  strip('wall',a,b,.38,0xd2ae82,1.02,2.04)
  strip('wall',a,b,.52,0x865339,.23,.46)
  strip('wall',a,b,.52,0xffe3bc,2.06,.15)
  for(let j=0;j<=sections;j++){
   let x=a[0]+(b[0]-a[0])*j/sections,z=a[1]+(b[1]-a[1])*j/sections
   box('wall',0xf6dfb6,x,1.13,z,.59,2.26,.6,r)
   box('wall',0x9e593c,x,2.29,z,.72,.14,.72,r)
  }
 }
 const boards=[],textures=new T.TextureLoader()
 const stone=0xf3cc77,bronze=0x985126
 // Page 8 crest detail, reused on both faces of each arch.
 const crest=textures.load(photoURL(8),()=>{dirty=true})
 crest.colorSpace=T.SRGBColorSpace;crest.offset.set(.46,.626);crest.repeat.set(.112,.073)
 const crestMat=new T.MeshBasicMaterial({map:crest})
 const petal=new T.IcosahedronGeometry(1,0)
 function makeSign(k,x,y,z,angle,w,h,title,kannada,background='#132e54',institution='SHRIDEVI   •   TUMAKURU'){
  let c=document.createElement('canvas');c.width=1024;c.height=192
  const ctx=c.getContext('2d'),tex=new T.CanvasTexture(c)
  tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
  let plate=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex}))
  plate.rotation.y=angle;plate.position.set(x,y,z);group(k).add(plate)
  boards.push(()=>{
   ctx.fillStyle=background;ctx.fillRect(0,0,1024,192)
   ctx.strokeStyle='#edc183';ctx.lineWidth=6;ctx.strokeRect(10,10,1004,172)
   ctx.textAlign='center';ctx.fillStyle='#ffe1a5';ctx.font='bold 41px sans-serif'
   ctx.fillText(state.kn?'ಶ್ರೀದೇವಿ  •  ತುಮಕೂರು':institution,512,62,954)
   ctx.font='bold 72px sans-serif';ctx.fillStyle='#fff8ea'
   ctx.fillText(state.kn?kannada:title.toUpperCase(),512,147,954);tex.needsUpdate=true
  })
 }
 // Photo 7 supplies the pier/crown silhouette, photo 8 the tiled eaves and lettering.
 for(let o of data.openings){
  let [x,z]=o.arch||o.center,dx=(o.right[0]-o.left[0])/o.width,dz=(o.right[1]-o.left[1])/o.width,r=-Math.atan2(dz,dx)
  let k=o.official?'gate':'road'
  let part=(t,y,w,h,d,color,off=0)=>box(k,color,x+t*dx-off*dz,y,z+t*dz+off*dx,w,h,d,r)
  strip('road',o.point,[o.center[0]-dz*12,o.center[1]+dx*12],6,0x52595f,.08,.04)
  if(!o.official)continue
  const entrance=data.places.find(p=>p.kind==='gate'&&data.openings[p.opening]===o)
  if(!entrance)continue
  const engGate=entrance.appearance?.style==='engineering'
  let accent=engGate?0x9c4226:0x216264
  for(let j of [-1,1]){
   let t=j*5.55
   for(let face of [-1,1]){
    for(let i=0;i<6;i++)part(t,1.62+i*.52,.33,.043,.045,0xf7ca75,face*.722)
    part(t,4.62,.34,.51,.14,0x392617,face*.72)
    part(t,4.62,.26,.36,.16,0xffedb0,face*.75)
   }
   part(t,.43,1.65,.86,1.85,0x894529)
   part(t,3.11,1.12,4.72,1.27,0xffda8f)
   for(let s of [-1,1])for(let f of [-1,1]){
    part(t+.45*s,3.05,.19,4.3,.2,0xe39a45,.61*f)
    part(t,3.05,.47,3.65,.12,bronze,.64*f)
   }
   for(let [h,w] of [[.9,1.45],[1.14,1.31],[5,1.34],[5.23,1.62],[5.47,1.96]])part(t,h,w,.24,w+.1,0xf2b95e)
  }
  for(let j of [-1,1]){
   let t=j*5.55
   for(let face of [-1,1]){
    for(let i=0;i<6;i++)part(t,1.62+i*.52,.33,.043,.045,0xf7ca75,face*.722)
    part(t,4.62,.34,.51,.14,0x392617,face*.72)
    part(t,4.62,.26,.36,.16,0xffedb0,face*.75)
   }
   for(let f of [-1,1]){
    for(let l=-3;l<=3;l++)part(t+l*.128,3.07,.087,3.67,.16,stone,.728*f)
    for(let l=-2;l<=2;l++)instance(k,petal,stone,x+dx*(t+l*.29)-dz*.89*f,5.19,z+dz*(t+l*.29)+dx*.89*f,.148,.245,.148,r)
    for(let y of [1.27,4.92,5.41])part(t,y,1.46,.055,.16,bronze,.812*f)
   }
   // Side portals, smaller pilasters and red tile caps.
   part(j*7.45,1.49,.78,2.98,.93,stone)
   part(j*7.45,.34,1,.68,1.04,bronze)
   part(j*6.55,3.08,2.85,.27,1.15,accent)
   for(let i=0;i<3;i++)part(j*7.45,3.3+i*.18,1.12-.23*i,.2,1.12-.23*i,stone)
   instance(k,petal,stone,x+dx*j*7.45,3.91,z+dz*j*7.45,.2,.3,.2)
   for(let i=0;i<6;i++)part(j*(4.45+.18*i),5.56-i*.08,.24,.16*i+.12,1.14,stone)
  }
  part(0,5.78,14,.48,1.9,accent)
  part(0,6.76,13.65,1.64,1.38,0xe4ad53)
  for(let side of [-1,1]){
   makeSign(k,x-dz*.71*side,6.77,z+dx*.71*side,r+(side===1?0:Math.PI),12.8,1.56,entrance.name,entrance.kn,engGate?'#162e56':'#104953',entrance.appearance?.sign)
   for(let i=-27;i<=27;i++)part(i*.26,7.72,.25,.28,.25,i%2?0xffefc5:0xb53c22,side*1.06)
   for(let j of [-1,1]){
    for(let i=0;i<5;i++)part(j*(1.1+i*.49),8.51+.053*(4-i)**2,.46,.13,.19,0xffdc8a,side*.54)
    for(let y of [1.17,4.81,5.13])part(j*5.55,y,1.58,.082,.18,0x9e5624,side*.87)
   }
  }
  for(let i=0;i<4;i++)part(0,7.88+i*.17,14.7-i*.7,.18,2.38-i*.4,i%2?0xc35d31:0x96371f)
  for(let f of [-1,1]){
   part(0,7.86,14.9,.095,.19,stone,1.19*f)
   for(let i=-35;i<=35;i++)part(i*.205,8.17,.082,.57,.81,0xce673a,.658*f)
   for(let j of [-1,1])for(let i=0;i<3;i++){
    let t=(1.14+i*.61)*j
    let trim=new T.Mesh(new T.TorusGeometry(.32-i*.052,.074,6,18),new T.MeshStandardMaterial({color:stone}))
    trim.position.set(x+dx*t-dz*.43*f,8.91-i*.154,z+dz*t+dx*.43*f);trim.rotation.y=r;group(k).add(trim)
   }
   const badge=new T.Mesh(new T.CircleGeometry(.704,40),crestMat)
   badge.position.set(x-dz*.56*f,8.92,z+dx*.56*f);badge.rotation.y=r+(f===1?0:Math.PI);group(k).add(badge)
  }
  for(let j of [-1,1])for(let i=0;i<6;i++)part(j*(.9+i*.45),8.5+.032*(5-i)**2,.52,.42,.62,0xe8a648)
  for(let [rad,col,depth] of [[1.1,0xffc566,.92],[.84,accent,1],[.41,0xffd478,1.08]]){
   let med=new T.Mesh(new T.CylinderGeometry(rad,rad,depth,36),new T.MeshStandardMaterial({color:col}))
   med.position.set(x,8.92,z);med.rotation.order='YXZ';med.rotation.set(Math.PI/2,r,0);group(k).add(med)
  }
  let hit=new T.Mesh(new T.BoxGeometry(13,3,2),new T.MeshBasicMaterial({visible:false}))
  hit.position.set(x,7,z);hit.rotation.y=r;hit.userData.place=entrance;group(k).add(hit);targets.push(hit)
 }
 // Local procedural grass and aggregate. No map imagery or texture downloads.
 function grain(seedColor,repeat,pavers=false){
  let c=document.createElement('canvas');c.width=c.height=256
  let ctx=c.getContext('2d');ctx.fillStyle=seedColor;ctx.fillRect(0,0,256,256)
  for(let i=0;i<29000;i++){
   ctx.fillStyle=i%2?'rgba(0,0,0,.085)':'rgba(255,255,255,.11)'
   ctx.fillRect(rand()*256,rand()*256,1+rand()*2,1+rand()*2)
  }
  if(seedColor==='#789554'){
   for(let i=0;i<8000;i++){
    const x=i*97.8%256,y=(i*i*1.71)%256
    ctx.strokeStyle=i%3?'#334f1926':'#d4ec8844';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+Math.sin(i)*2,y-4);ctx.stroke()
   }
  }
  if(seedColor==='#f1ede5'){
   ctx.strokeStyle='#73655338'
   for(let y=0;y<256;y+=32)for(let x=y%64?-32:0;x<256;x+=64)ctx.strokeRect(x,y,64,32)
  }
  if(seedColor==='#626363'){
   for(let i=0;i<1200;i++){ctx.fillStyle=i%4?'#161f2321':'#eee7d833';ctx.fillRect(i*23.73%256,i*i*.0693%256,2,1.5)}
   ctx.strokeStyle='#29252255';ctx.beginPath()
   for(let x=0;x<=256;x+=2)ctx.lineTo(x,55+Math.sin(x*.141)*4+Math.sin(x*1.4)*2)
   ctx.stroke()
  }
  if(seedColor==='#f1ede5'){
   for(let i=0;i<60;i++){
    const x=i*17.1%256,y=i*i*2.37%256
    const streak=ctx.createLinearGradient(x,y,x,y+36)
    streak.addColorStop(0,'#674e3626');streak.addColorStop(1,'#73542700')
    ctx.fillStyle=streak;ctx.fillRect(x,y,2+i%7,36)
   }
  }
  if(pavers){
   for(let y=0;y<256;y+=16)for(let x=(y%32?-16:0);x<256;x+=32){
    ctx.fillStyle=rand()>.5?'#8a432326':'#fff3dd2b';ctx.fillRect(x,y,32,16)
    ctx.strokeStyle='#613a2788';ctx.strokeRect(x,y,32,16);ctx.fillStyle='#ffdfa077';ctx.fillRect(x+1,y+1,30,1);ctx.fillStyle='#57301944';ctx.fillRect(x+2,y+14,29,1)
   }
  }
  let t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(repeat,repeat);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
 }
 box('land',0x76915a,410,-.46,250,3400,.7,3400)
 let lawn=surface(perimeter,0xffffff,0)
 lawn.material.map=grain('#789554',.13)
 for(let p of data.places){
 if(p.kind==='boundary')continue
 let [x,z]=center(p)
 if(p.kind==='road')continue
 if(p.kind==='sports'||p.kind==='parking'||p.kind==='park'){
 surface(p,p.kind==='parking'?0x747980:p.appearance?.style==='basketball'?0xca7653:p.kind==='park'?0x59a568:0x65a06a,.055)
 let pts=p.pts.map(([a,b])=>[x+(a-x)*.92,z+(b-z)*.92])
 if(p.kind==='sports'){
 for(let [a,b] of edges([[...pts,pts[0]]]))strip('sports',a,b,.22,0xf5f1d9,.11)
 const mid=(a,b)=>a.map((q,i)=>(q+b[i])/2)
 let [a,b,c,d]=pts
 if(dist(a,b)>dist(b,c))[a,b,c,d]=[b,c,d,a]
 strip('sports',mid(b,c),mid(d,a),.2,0xffffff,.11)
 let ring=new T.Mesh(new T.RingGeometry(dist(a,b)*.14,dist(a,b)*.14+.2,40),new T.MeshBasicMaterial({color:0xffffff}));ring.rotation.x=-Math.PI/2;ring.position.set(x,.13,z);group('sports').add(ring)
 for(let [u,v] of [[a,b],[c,d]]){
 let [gx,gz]=mid(u,v),rot=-Math.atan2(v[1]-u[1],v[0]-u[0])
 if(p.appearance?.style==='basketball'){box('sports',0x455366,gx,1.6,gz,.14,3.2,.14);box('sports',0xffffff,gx,3.2,gz,1.9,1,.12,rot)}
 else{box('sports',0xffffff,gx,2.5,gz,6,.13,.14,rot);for(let j of [-3,3])box('sports',0xffffff,gx+j*Math.cos(rot),1.25,gz-j*Math.sin(rot),.13,2.5,.13)}
 }
 }
 if(p.kind==='parking'){
 for(let i=0;i<10;i++){
 let q=(i-4.5)*2.56
 box('parking',0xf7f5dd,x+.26*q,.11,z+.96*q,5.3,.04,.1,.26)
 if(i%3===1){
 box('parking',i===4?0x3376aa:0xe7e6d6,x+.26*q+.35,.65,z+.96*q+1.2,4.2,1,1.8,.26)
 box('parking',0x374b57,x+.26*q+.35,1.31,z+.96*q+1.2,2.45,.6,1.6,.26)
 }}
 }
 }
 if(p.restricted)continue
 if(p.kind==='fountain'){
 water=center(p)
 // Concentric red and green beds from page 2, with blue pool and arcing jets.
 surface(p,0x9b6146,0,.29)
 const disk=new T.CylinderGeometry(1,1,1,72)
 // Shallow brick-red coping and planted rings seen in the court photos.
 for(let i=0;i<88;i++){
  const a=i*Math.PI/44
  box('fountain',i%3===0?0xb25d43:0xa44832,x+3.41*Math.cos(a),.31,z+3.41*Math.sin(a),.235,.12,.17,Math.PI/2-a)
 }
 for(let i=0;i<60;i++){
  let a=i*Math.PI/30
  box('fountain',i%2?0xfde7c1:0xddad78,x+2.44*Math.cos(a),.772,z+2.44*Math.sin(a),.247,.044,.173,Math.PI/2-a)
 }
 for(const radius of [1.1,1.56,2.08]){
  const ripple=new T.Mesh(new T.TorusGeometry(radius,.012,4,64),new T.MeshBasicMaterial({color:0xabebed}))
  ripple.rotation.x=Math.PI/2;ripple.position.set(x,.769,z);group('fountain').add(ripple)
 }
 for(let [radius,y,h,col] of [[3.5,.28,.12,0xe1b887],[3.39,.35,.09,0x6b4235],[2.52,.46,.45,0xbc8853],[2.54,.71,.1,0xffdfae],[2.32,.751,.04,0x2d99aa],[.64,.82,.16,0xe2d6bd],[.34,1.07,.44,0xa87442],[.58,1.32,.12,0xf9e3b8]])
  instance('fountain',disk,col,x,y,z,radius,h,radius)
 for(let i=0;i<136;i++){
  let a=i*Math.PI/68,r=i%2?2.73:3.15
  let u=x+r*Math.cos(a),v=z+r*Math.sin(a)
  instance('fountain',petal,i%2?0x668231:0x8c263b,u,.47,v,.26,.22+rand()*.1,.27)
  instance('fountain',petal,i%3?0xe54945:0xffb84e,u,.7,v,.069,.066,.075)
 }
 let jetMat=new T.MeshBasicMaterial({color:0xcbf5ff,transparent:true,opacity:.8})
 for(let i=0;i<16;i++){
  let a=i*Math.PI/8,pt=(r,y)=>new V(x+r*Math.cos(a),y,z+r*Math.sin(a))
  let arc=new T.QuadraticBezierCurve3(pt(.35,1.38),pt(1.28,i%2?2.45:3.04),pt(1.92,.78))
  arcs.push(arc);group('fountain').add(new T.Mesh(new T.TubeGeometry(arc,16,.029,5,false),jetMat))
  for(let l=0;l<6;l++){
   let v=arc.getPoint(.63+.36*rand())
   instance('fountain',petal,0xdeffff,v.x+rand()*.15,v.y-rand()*.18,v.z,.023,.054,.024)
  }
  let ring=new T.Mesh(new T.TorusGeometry(.23,.018,4,24),jetMat)
  ring.rotation.x=Math.PI/2;ring.position.copy(pt(1.92,.79));group('fountain').add(ring)
 }
 }
 const tag=document.createElement('button');tag.className='placeTag';tag.onclick=()=>state.scene16?.info?state.info16(p):select(p);view.append(tag);tags.push({p,tag,point:vec([x,z],p.kind==='building'?15:p.kind==='gate'?12:2)})
 }
 // Merged paving has true cutouts around buildings, playing fields and the fountain.
 for(let [kind,parts] of Object.entries(data.surfaces||{})){
  let tex=grain(kind==='road'?'#626363':'#cfac87',.34,kind==='paths')
  // Trace the actual road surface, leaving paths and gate crossings unobstructed.
  if(kind==='road')for(let rings of parts)for(let ring of rings){
   for(let [a,b] of edges([[...ring,ring[0]]])){
    let n=Math.ceil(dist(a,b)/2.1),at=i=>a.map((v,k)=>v+(b[k]-v)*i/n)
    for(let i=0;i<n;i++){
     let q=at(i+.5)
     if(data.openings.some(o=>dist(o.center,q)<8)||data.surfaces.paths.some(([r,...holes])=>inside(q,r)&&!holes.some(h=>inside(q,h))))continue
     let len=dist(a,b)
     if(len<.02)continue
     let vx=(a[1]-b[1])/len,vz=(b[0]-a[0])/len
     const inset=(t,d)=>[at(t)[0]+vx*d,at(t)[1]+vz*d]
     const side=inside(inset(i+.5,.37),rings[0])&&!rings.slice(1).some(r=>inside(inset(i+.5,.37),r))?1:-1
     strip(kind,inset(i,side*.42),inset(i+1,side*.42),.103,0xf6ede0,.092,.012)
     if(i%6===0&&len>14)for(let l=0;l<7;l++)strip(kind,inset(i+l*.057,side*.24),inset(i+l*.057+.039,side*.24),.17,0x283135,.093,.015)
     strip(kind,at(i),at(i+1),.24,i%2?0xf4edda:0x41464b,.111,.16)
    }
   }
  }
  let points=ring=>ring.map(([x,z])=>new T.Vector2(x,-z))
  for(let [ring,...holes] of parts){
   let shape=new T.Shape(points(ring));shape.holes=holes.map(h=>new T.Path(points(h)))
   let geo=new T.ShapeGeometry(shape);geo.rotateX(-Math.PI/2)
   let mesh=new T.Mesh(geo,new T.MeshStandardMaterial({map:tex,side:T.DoubleSide}))
   if(kind==='road')road.push(mesh.material)
   mesh.position.y=kind==='road'?.075:.125;mesh.receiveShadow=true;group(kind).add(mesh)
  }
 }
 const network=accessNetwork(data)
 const isOn=(q,parts)=>parts.some(([outer,...holes])=>inside(q,outer)&&!holes.some(h=>inside(q,h)))
 const paved=q=>isOn(q,data.surfaces.road)
 const poles=[]
 // Offset from the actual tarmac boundary, never a fixed lane width.
 function verge(origin,dx,dz){
  for(let side of [1,-1]){
   let pt=m=>[origin[0]+side*dx*m,origin[1]+side*dz*m]
   for(let step=1;step<=32;step++){
    if(paved(pt(step*.5)))continue
    let q=pt(step*.5+.4)
    if(step<5||paved(q)||isOn(q,data.surfaces.paths)||!inside(q,perimeter.pts)||snap(q,data.walls).d<1||
      data.openings.some(o=>dist(o.center,q)<18)||snap(q,network.all).d<2.25||
      !clearLine(q,q,data)||poles.some(pt=>dist(pt,q)<12)||
      network.links.some(l=>dist(l.path.at(-1),q)<9))break
    poles.push(q)
    return [...q,side*dx,side*dz]
   }
  }
 }

 for(let [i,[a,b]] of network.base.entries()){
 if(data.walkways.includes(i))continue
 if(!data.surfaces)for(let [width,y,col] of [[6.8,.04,0xb5b8b3],[6.15,.07,0x4b5158]]){
  strip('road',a,b,width,col,y,.02)
  for(let [x,z] of [a,b])instance('road',round,col,x,y,z,width/2,.02,width/2)
 }
 if(dist(a,b)>38&&!data.closed.includes(i)){
   const r=-Math.atan2(b[1]-a[1],b[0]-a[0])
   for(let side of [-1,1]){
    const at=(u,v)=>[(a[0]+b[0])/2+side*(u*Math.cos(r)+v*Math.sin(r)),(a[1]+b[1])/2+side*(-u*Math.sin(r)+v*Math.cos(r))]
    if([at(-2,-1.6),at(2,-1.6),at(0,-2.3)].every(paved)){
     for(let x of [-.57,.57])strip('road',at(1.7,-1.6),at(.35,-1.6+x),.18,0xfff9e2,.101,.016)
     strip('road',at(-1.7,-1.6),at(1.6,-1.6),.19,0xfff9e2,.101,.016)
    }
   }
  }
 if(data.closed.includes(i))strip('road',a,b,1,0xcc3828,.12)
 
 for(let m=1;m<dist(a,b)-2.5;m+=6){
 let at=t=>a.map((v,j)=>v+(b[j]-v)*t/dist(a,b))
 strip('road',at(m),at(m+2),.14,data.gaps.includes(i)?0xffbf48:0xefece1,.1,.02)
 if((m-13)%30===0&&dist(a,b)>24){
 let pole=verge(at(m),(b[1]-a[1])/dist(a,b),(a[0]-b[0])/dist(a,b))
 if(!pole)continue
 let [x,z,dx,dz]=pole;lamps.push([x-dx*1.25,z-dz*1.25])
 box('road',0x414c55,x,2.85,z,.1,5.7,.1)
 let r=-Math.atan2(dz,dx)
 instance('road',round,0x363c40,x,.41,z,.155,.82,.155)
 box('road',0x333941,x-dx*.61,5.67,z-dz*.61,1.32,.096,.1,r)
 box('road',0x242e34,x-dx*1.25,5.68,z-dz*1.25,.83,.16,.35,r)
 box('road',0xffefbf,x-dx*1.25,5.585,z-dz*1.25,.69,.04,.27,r)
 }}
 }
 // Painted crossing approaching the engineering court, following the road tangent.

 const crossings=[]
 for(let q of [[522,264],[641,242],[718,217],[601,137]]){
  let {point:[x,z],e:[a,b]}=snap(q,network.base)
  let r=-Math.atan2(b[1]-a[1],b[0]-a[0])
  crossings.push([x,z,r])
  for(let i=-14;i<=14;i++){
   let u=x+Math.sin(r)*i*.82,v=z+Math.cos(r)*i*.82
   if([-1.6,0,1.6].every(t=>paved([u+t*Math.cos(r),v-t*Math.sin(r)])))box('road',0xebe7d7,u,.109,v,3.15,.018,.44,r)
  }
 }
 for(let {gate,path} of network.links){
 // Only an edited approach may need a live overlay. Built-in approaches
 // are already in the path layer, trimmed to the kerb by the data builder.
 if(gate.status==='surveyed')for(let [a,b] of edges([path])){
 let drive=gate.kind==='drive',k=drive?'road':'paths',w=drive?4.4:1.95,y=drive?.118:.15,col=drive?0x555b60:0xdbc8aa
 strip(k,a,b,w,col,y,.03)
 for(let [x,z] of [a,b])instance(k,round,col,x,y,z,w/2,.03,w/2)
 }
 let [x,z]=path.at(-1)
 instance('entrances',round,gate.closed?0xdc4141:gate.status==='estimated'?0xffb435:0x09bca2,x,.23,z,.85,.14,.85)
 }

 const facades=group('building')
 // Each entry is a local frame on a KML edge. Pull its back wall into
 // the footprint while keeping the public route stop at the outer threshold.
 const glass=unit.clone(),masonry=unit.clone(),detail=unit.clone()
 const glassMat=new T.MeshBasicMaterial()
 glassMat.onBeforeCompile=shader=>{
  shader.uniforms.afterDark=glow
  shader.vertexShader='varying vec3 worldP; varying vec3 faceN;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   worldP=(instanceMatrix*vec4(position,1.)).xyz;faceN=normalize(mat3(instanceMatrix)*normal);`)
  shader.fragmentShader='uniform float afterDark;varying vec3 worldP; varying vec3 faceN;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec3 r=reflect(normalize(worldP-cameraPosition),normalize(faceN));
   float h=smoothstep(-.17,.32,r.y);
   float band=sin(r.x*21.+r.z*6.)*.035;
   float edge=pow(1.-abs(dot(normalize(worldP-cameraPosition),normalize(faceN))),4.);
   float haze=smoothstep(.6,1.,sin(11.*r.x+sin(6.*r.z))*cos(18.*r.y));
   vec3 sight=normalize(cameraPosition-worldP);
   vec3 back=worldP-1.7*sight/max(.23,abs(dot(sight,normalize(faceN))));
   vec2 tile=fract(vec2(dot(back.xz,vec2(-faceN.z,faceN.x))/3.6,back.y/3.2));
   float interior=step(.05,tile.x)*step(.13,tile.y)*step(tile.y,.93);
   diffuseColor.rgb*=.46+.87*h+band;
   diffuseColor.rgb+=vec3(.08,.067,.043)*interior*(1.-edge)*smoothstep(.14,.7,tile.y);
   diffuseColor.rgb+=vec3(.21,.28,.32)*(edge+.35*haze*h)*(1.-afterDark);
   diffuseColor.rgb+=vec3(.08,.135,.19)*smoothstep(.08,.5,r.y);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.66,.28),afterDark*step(.15,fract(sin(dot(floor(worldP/3.),vec3(12.3,23.3,31.1)))*4523.)));`)
 }
 const preRoofSeed=seed
 const roofMat=new T.MeshLambertMaterial({map:grain('#cfc9bb',.071),side:T.DoubleSide})
 seed=preRoofSeed
 const ivory=0xf6f4ea,steel=0x465358,cream=0xe6dfce
 for(let p of blocks){
 owner=p.id
 const initial={building:group('building').children.length,roofs:group('roofs').children.length}
 const rim=edges([[...p.pts,p.pts[0]]]),gate=p.gates?.[0]?.path.at(-1),near=gate&&snap(gate,rim)
 const style=p.appearance?.style
 const eng=style==='engineering',med=style==='hospital',clinic=style==='medical',hostel=style==='hostel',major=eng||med||clinic
 const pale=p.appearance?.paint??(hostel?0xf6efe1:0xedece1)
 let [cx,cz]=center(p),shell=[]
 for(let extra of p.gates?.slice(1)||[]){
 let {e:[a,b],point:[x,z]}=snap(extra.path.at(-1),rim)
 let r=-Math.atan2(b[1]-a[1],b[0]-a[0])
 box('building',0x173d52,x,1.45,z,2.65,2.9,.62,r)
 box('building',ivory,x,3.05,z,3.3,.22,2,r)
 }
 for(let edge of rim){
 let [a,b]=edge,n=dist(a,b)
 if(n<.01)continue
 let dx=(b[0]-a[0])/n,dz=(b[1]-a[1])/n
 let sign=inside([a[0]+dx*n/2-dz*.1,a[1]+dz*n/2+dx*.1],p.pts)?-1:1
 let nx=-dz*sign,nz=dx*sign,rot=-Math.atan2(dz,dx)
 const pos=(t,o)=>[a[0]+dx*t+nx*o,a[1]+dz*t+nz*o]
 function bay(t,y,o,w,h,d,color,geo=unit){
  let [x,z]=pos(t,o);instance('building',geo,color,x,y,z,w,h,d,rot)
 }
 const entry=edge===near?.e,door=entry?dist(a,near.point):-1
 const width=Math.min(eng?19:med?22:clinic?15:hostel?8:6,n*.88)
 const mid=Math.min(n-width/2,Math.max(width/2,door))
 const half=Math.min(major?5.2:2.1,door-.25,n-door-.25)
 const depth=half>1.1?(major?3.3:1.3):0
 shell.push(a)
 if(depth)shell.push(pos(door-half,0),pos(door-half,-depth),pos(door+half,-depth),pos(door+half,0))
 // Deep horizontal window bands alternate with projecting stair towers.
 function wing(start,end){
  let span=end-start,t=(end+start)/2
  if(span<.25)return
  bay(t,.29,.07,span,.58,.29,0x797871)
  bay(t,12.78,.19,span,.24,1.12,ivory)
  bay(t,13.08,-.06,span,.48,.24,cream)
  bay(t,13.35,-.06,span,.09,.36,ivory)
  let count=Math.max(1,Math.round(span/(med?4.25:hostel?3.22:eng?4.12:3.75))),step=span/count
  if(step<1)return
  for(let f=0;f<4;f++){
   let y=3.2*f
   bay(t,y+3.05,.15,span,.32,.54,ivory)
   if(hostel&&f){
    for(let i=0;i<count;i++)bay(start+(i+.5)*step,y+1.52,1.28,.21,3.03,.32,ivory)
    for(let i=0;i<count*3;i++)bay(start+(i+.5)*step/3,y+.59,1.54,.045,.91,.05,0x625646,detail)
    bay(t,y+.09,.75,span,.18,1.6,cream)
    bay(t,y+.54,1.45,span,.92,.13,0xc7ad8c)
    bay(t,y+1.1,1.45,span,.08,.16,steel)
   }
  }
  for(let i=0;i<count;i++){
   let u=start+step*(i+.5),tower=count>=6&&(i===1||i===count-2)&&!hostel
   if(tower){
    bay(u,6.97,.52,step,13.94,1.26,ivory)
    bay(u,14, .45,step+.15,.16,1.66,cream)
    for(let j=0;j<4;j++){
     let y=j*3.18+2.13
     bay(u,y,1.19,step*.72,med?2.93:1.4,.14,0x184368,glass)
     for(let q of [-1,1])bay(u+q*step*.13,y,1.28,.068,med?2.98:1.42,.1,ivory,detail)
    }
    continue
   }
   if(i%3===0||hostel)bay(u-step*.46,6.42,hostel?.72:.26,.31,12.65,hostel?1.58:.76,hostel?0xc49660:ivory)
   for(let j=0;j<4;j++){
    let y=j*3.2,band=eng||clinic,ww=step*(band?.86:.68),wh=hostel&&j?2.32:1.64
    let c=med?[0x3c8ea9,0x38738a,0x477e91]:band?[0x123854,0x174866,0x1b5474]:[0x45525b,0x334b56,0x334356]
    bay(u,y+1.75,.08,ww,wh,.14,c[(i+j)%3],glass)
    if(hostel&&j>0&&i%3===1){
     bay(u,y+.23,.72,ww+.52,.19,1.42,cream)
     for(const h of [.62,1.1,1.26])bay(u,y+h,1.35,ww+.48,.054,.066,steel,detail)
     for(let k=-2;k<=2;k++)bay(u+k*(ww+.42)/4,y+.73,1.35,.047,1.06,.049,steel,detail)
     for(const side of [-1,1])bay(u+side*(ww+.42)/2,y+1.26,.79,.049,.066,1.12,steel,detail)
    }
    bay(u,y+2.69,.37,ww+.27,.15,.92,ivory)
    bay(u,y+.88,.2,ww+.15,.13,.55,0x948e81,detail)
    bay(u,y+1.76,.17,.056,wh,.08,0x9aafad,detail)
    bay(u,y+2.24,.18,ww,.057,.08,steel,detail)
    for(let s of [-1,1])bay(u+s*ww*.5,y+1.75,.22,.12,wh+.09,.55,cream,detail)
   }
  }
 }
 if(!entry){wing(0,n);continue}
 wing(0,mid-width/2);wing(mid+width/2,n)
 const h=width/2,over=med?7.25:eng?2.94:clinic?3.6:hostel?2.72:2.1
 const opening=depth?2*half:width*.72
 // Door leaves at the back of the recessed lobby, with bronze pull handles.
 const axis=depth?door:mid
 bay(axis,.105,-depth*.5,opening,.21,depth+.56,0xad9983)
 bay(axis,1.74,.08-depth,opening,3.39,.13,0x152b32,glass)
 for(let i=-3;i<=3;i++)bay(axis+i*opening/6,1.76,.2-depth,.081,3.25,.093,0xb6aca0)
 for(let j of [-1,1])bay(axis+j*.18,1.58,.29-depth,.055,.85,.1,0xe3b271)
 bay(axis,2.78,.22-depth,opening,.095,.11,0xa28869)
 if(depth)for(let j of [-1,1])bay(axis+j*(half-.055),1.84,-depth*.51,.1,3.68,depth,0x736258)
 const ceiling=med?6.2:eng?4.7:3.58
 if(major){
  bay(axis,(3.37+ceiling)/2,.12-depth,opening,ceiling-3.35,.12,0x183a40,glass)
  for(let i=-3;i<=3;i++)bay(axis+i*opening/6,(3.37+ceiling)/2,.21-depth,.084,ceiling-3.35,.1,0x8f7c5e)
  bay(axis,3.4,.23-depth,opening,.18,.18,0x57412c)
  for(let j of [-1,1])bay(axis+j*(half-.065),ceiling/2,-depth*.51,.126,ceiling-.15,depth,0x664e3b)
 }
 bay(mid,ceiling-.12,(over-depth)/2,width,.28,depth+over,0x634d39)
 bay(mid,ceiling+.12,over/2,width+.28,.29,over+.19,ivory)
 for(let i=-3;i<=3;i++)bay(mid+i*width/8,ceiling-.29,over*.6,.23,.04,.23,0xffe0a4,detail)
 if(major){
  // Engineering photo 25 shows green sidelights, a blue ribbon and
  // twin masonry returns. Photo 17 shows the higher hospital portico.
  let top=med?15.65:13.73,low=ceiling+.22
  bay(mid,(top+low)/2,.32,width,top-low,.89,pale)
  for(let side of [-1,1]){
   let pil=mid+side*(h-1.13)
   bay(pil,6.48,1.02,2.24,12.96,2.3,med?ivory:0xb4a697,masonry)
   for(let i=0;i<15;i++)bay(pil,.47+i*.835,2.185,2.21,.035,.052,med?0xd4d4cf:0x8a8177,detail)
   bay(pil+side*1.07,6.65,1.33,.23,13.3,2.47,ivory)
   let sideWidth=h-half-2.35
   if(sideWidth>0){
    let t=mid+side*(half+sideWidth/2)
    bay(t,4.61,.98,sideWidth,8.88,.24,med?0x3698b2:0x123737,glass)
    for(let j=0;j<6;j++)bay(t,1.5+j*1.42,1.14,sideWidth,.06,.09,steel,detail)
   }
   // Doubled supports and a cantilevered fascia.
   let col=mid+side*(half+.23)
   bay(col,ceiling/2,over-.79,.66,ceiling,.95,med?0xdedbd4:0x78513b)
   bay(col,.45,over-.79,.84,.9,1.12,0x64625c)
   if(med)bay(col,ceiling/2,1.66,.64,ceiling,.9,0xc9bda9)
  }
  let glassWidth=width-4.65
  for(let j=0;j<2;j++){
   const y=med?7.63+j*2.53:6.65+j*3.56
   const height=med?2.35:2.7
   for(let i=0;i<12;i++){
    let q=mid+(i-5.5)*glassWidth/12
    bay(q,y,1.21,glassWidth/12-.034,height,.18,[0x1c5574,0x236f95,0x1c608c,0x2b7eaa][(i+3*j)%4],glass)
   }
   bay(mid,y+.32,1.343,glassWidth,.053,.11,0x789fae)
   bay(mid,y-height/2-.16,1.01,glassWidth,.31,1.16,ivory)
  }
  if(med){
   // Broad portico and panel joints visible in the hospital photographs.
   bay(mid,12.28,2.28,12.14,6.79,4.92,ivory)
   for(let sign of [-1,1]){
    const x=mid+sign*7.34
    bay(x,4.27,3.5,2.55,8.54,3.6,0xe5e3da)
    for(let i=1;i<8;i++)bay(x,i*1.06,5.324,2.56,.035,.06,0x989490,detail)
    bay(x,4.27,5.325,.043,8.54,.07,0x989490,detail)
    bay(mid+sign*9.45,6.57,2.5,.95,11.8,.14,0x268ca6,glass)
   }
   bay(mid,6.52,6.9,15.05,.62,1.95,0x444b50)
   for(let k=-9;k<=9;k++)bay(mid+k*.755,5.94,4.01,.055,.095,7.4,0x978e7e,detail)
   bay(mid,15.74,2.27,12.67,.22,5.67,cream)
   for(let i=0;i<4;i++)bay(mid,ceiling+.31+i*.19,over/2,20-i*1.15,.21,over+.6-i*.44,0xd7d9d4)
   const seal=new T.Mesh(new T.CircleGeometry(1.43,36),crestMat)
   let [x,z]=pos(mid,4.77);seal.position.set(x,13.27,z);seal.rotation.y=Math.atan2(nx,nz);facades.add(seal)
  }else{
   bay(mid,12.43,.97,width,1.96,2.15,ivory)
   if(eng){
    // Two continuous blue ribbons with a masonry portal and dark sidelights.
    for(let side of [-1,1]){
     let t=mid+side*(h-1.25)
     bay(t,4.98,2.03,2.46,9.96,.64,0x817d73,masonry)
     for(let i=1;i<17;i++)bay(t,i*.58,2.367,2.46,.027,.035,0x555553,detail)
     bay(mid+side*6.39,4.71,2.04,2.32,9.36,.125,0x123c3d,glass)
     for(let i=1;i<5;i++)bay(mid+side*6.39,i*1.89,2.14,2.36,.057,.07,0x597d79,detail)
    }
    for(let i=0;i<5;i++)bay(mid,5.42+i*.27,2.43,10.55,.25,.34,0x693923,masonry)
    for(let i=-7;i<=7;i++)bay(mid+i*.65,4.34,1.25,.092,.11,3.73,0x995736,detail)
    bay(mid,8.27,1.71,14.8,.63,.83,ivory)
    for(let i=-5;i<=5;i++)bay(mid+i*1.19,10.19,1.46,.044,2.59,.12,0x547988,detail)
   }
   bay(mid,13.53,.92,width+.5,.25,2.65,cream)
   for(let i=-3;i<=3;i++)bay(mid+i*1.48,3.92,.35,1.47,1.19,.7,0x123339,glass)
  }
 }else{
  bay(mid,8.28,.32,width,9.24,.82,hostel?cream:pale)
  for(let i=0;i<3;i++){
   bay(mid,5.03+i*3.18,.78,width*.72,1.97,.24,0x23516a,glass)
   bay(mid,6.14+i*3.18,.79,width,.18,1.28,ivory)
  }
  for(let j of [-1,1])bay(mid+j*h*.83,1.78,over-.4,.39,3.56,.44,ivory)
 }
 if(hostel){
  for(let i=-6;i<=6;i++)bay(mid+i*.53,4.39,over-.04,.09,.6,.21,0x968168,detail)
  bay(mid,4.34,over-.22,width,.97,.28,ivory)
  for(let j of [-1,1])bay(mid+j*h*.9,1.87,over-.18,.2,3.74,.2,ivory)
 }
 let signAt=med?4.78:over+.15,sy=med?10.43:eng?5.96:ceiling+.55,sw=Math.min(width*.85,med?10.6:10.35)
 bay(mid,sy,signAt-.15,sw+.21,sw*.18+.11,.26,med?0x163950:0x633b26)
 let [sx,sz]=pos(mid,signAt)
 makeSign('building',sx,sy,sz,Math.atan2(nx,nz),sw,sw*.18,p.name,p.kn,med?'#103c55':eng?'#523024':hostel?'#1d3773':'#153654',p.appearance?.sign)
 }
 // Seal the roof over the recessed entrance, leaving the lobby void below.
 const core=surface({...p,pts:shell},pale,0,12.8)
 const trim=new T.LineLoop(new T.BufferGeometry().setFromPoints(p.pts.map(pt=>vec(pt,12.97))),new T.LineBasicMaterial({color:0x32fff1,depthTest:false,transparent:true}))
 trim.renderOrder=8;trim.visible=false;facades.add(trim);core.userData.trim=trim
 const roof=new T.Shape(p.pts.map(([x,z])=>new T.Vector2(x,-z)))
 const deck=new T.Mesh(new T.ShapeGeometry(roof).rotateX(-Math.PI/2),roofMat)
 deck.position.y=12.812;deck.receiveShadow=true;group('roofs').add(deck)
 core.userData.place=p;core.userData.height=12.8
 if(inside([cx,cz],p.pts)&&snap([cx,cz],rim).d>8){
 // Staggered service penthouses, shade frames and roof vents.
 const [ra,rb]=rim.slice().sort((a,b)=>dist(...b)-dist(...a))[0]
 let angle=-Math.atan2(rb[1]-ra[1],rb[0]-ra[0])
 for(let x=-26;x<=26;x+=13)for(let z of [-9,9]){
  let X=cx+x*Math.cos(angle)+z*Math.sin(angle),Z=cz-x*Math.sin(angle)+z*Math.cos(angle)
  if(!inside([X,Z],shell)||snap([X,Z],rim).d<6||dist([X,Z],[cx,cz+5])<10)continue
  if(x===0||z>0&&x>0){
   box('roofs',0xe6e3d5,X,13.52,Z,6.2,1.38,3.15,angle)
   box('roofs',0xfffcf0,X,14.26,Z,6.55,.15,3.47,angle)
   for(let side of [-1,1])box('roofs',0x546978,X+side*Math.sin(angle)*1.6,13.55,Z+side*Math.cos(angle)*1.6,4.85,.67,.08,angle)
  }else{
   box('roofs',0x9a9f9a,X,13.04,Z,8,.41,4,angle)
   for(let l=-2;l<=2;l++)box('roofs',0x334e68,X+1.6*l*Math.cos(angle),13.3,Z-1.6*l*Math.sin(angle),1.52,.14,3.92,angle)
  }
 }
 for(let i=-2;i<=2;i++)box('roofs',0x334f67,cx+i*2.1,12.96,cz,2,.14,4)
 box('roofs',0xe2dcd1,cx,13.86,cz+5,5,2.15,3.3)
 box('roofs',0xfaefe6,cx,15,cz+5,5.34,.17,3.65)
 for(let i of [-1,1])instance('roofs',round,0x425259,cx+3.8*i,13.72,cz+5,.87,1.84,.87)
 }
 for(const k in initial)for(const obj of groups[k].children.slice(initial[k]))obj.userData.owner=p.id
 owner=null
 }
 // Curved palm fronds with paired leaflets.
 const frond=new T.BufferGeometry(),verts=[]
 for(let i=0;i<16;i++){
  let v=i/16,y=.31*Math.sin(2.94*v)-.41*v*v,w=.18*Math.pow(Math.sin(Math.PI*v),.66)
  for(let side of [-1,1])verts.push(v,y,0,v+.117,y-.067,w*side,v+.086,y+.001,0)
 }
 frond.setAttribute('position',new T.Float32BufferAttribute(verts,3));frond.computeVertexNormals()
 // Branching crowns use a local alpha-cut foliage texture on intersecting
 // clusters. Their silhouettes remain irregular from above and on foot.
 const sprig=document.createElement('canvas');sprig.width=sprig.height=256
 const pen=sprig.getContext('2d')
 for(let i=0;i<93;i++){
  const a=rand()*6.28,r=rand()**.58*93,u=128+Math.cos(a)*r,v=127+Math.sin(a)*r
  const l=.38+(1-v/256)*.42+rand()*.23
  for(let j=0;j<79;j++){
   let t=rand()*6.283,d=rand()*28
   let q=l*(.67+rand()*.49)
   pen.fillStyle='rgb('+[211*q,242*q,166*q].map(Math.floor).join(',')+')'
   pen.beginPath();pen.ellipse(u+d*Math.cos(t),v+d*Math.sin(t),2+rand()*4,1.8+rand()*2,t,0,6.29);pen.fill()
  }
 }
 const leafTexture=new T.CanvasTexture(sprig);leafTexture.colorSpace=T.SRGBColorSpace
 const foliage=new T.PlaneGeometry(1,1),topLeaf=foliage.clone().rotateX(-Math.PI/2)
 const foliageMat=new T.MeshBasicMaterial({map:leafTexture,side:T.DoubleSide,alphaTest:.38})
 const crown=leaf,stem=new T.CylinderGeometry(.66,1,1,6,1,true)
 const shadeGeo=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2)
 const shade=document.createElement('canvas');shade.width=shade.height=64
 const ctx=shade.getContext('2d'),fade=ctx.createRadialGradient(32,32,1,32,32,32)
 fade.addColorStop(0,'rgba(14,24,15,.55)');fade.addColorStop(1,'rgba(14,24,15,0)')
 ctx.fillStyle=fade;ctx.fillRect(0,0,64,64)
 const shadeMat=new T.MeshBasicMaterial({map:new T.CanvasTexture(shade),transparent:true,depthWrite:false})
 function tree(x,z,h,palm=false){
  instance('green',stem,palm?0x978677:0x684839,x,h*.42,z,h*(palm?.032:.041),h*.84,h*(palm?.032:.041))
  instance('green',shadeGeo,0xffffff,x,.084,z,h*.95,1,h*.95)
  if(palm){
   for(let j=0;j<15;j++){
    let a=j*2.4,l=h*(.37+.1*rand())
    instance('green',frond,[0x255839,0x558330,0x719934][j%3],x,h*.84,z,l,l,l,a,(j%3)*.32-.28)
   }
   instance('green',foliage,0x668440,x,h*.84,z,h*.29,h*.24,1)
  }else {
   const tone=[0x8eb450,0x759949,0x98b760,0xa1ba68,0x608f55][Math.floor(rand()*5)]
   for(let j=0;j<3;j++){
    let a=j*Math.PI/3+rand()*.26
    instance('green',foliage,tone,x,h*.78,z,h*(.73+rand()*.23),h*.74,1,a)
    instance('green',stem,0x704e36,x+h*.098*Math.cos(2*a),h*.48,z-h*.098*Math.sin(2*a),h*.021,h*.37,h*.021,2*a,-.62)
   }
   instance('green',topLeaf,tone,x,h*.9,z,h*.83,1,h*.83,rand()*3)
  }
 }
 for(let i=0;i<1760;i++){
 let x=rand()*1000-80,z=rand()*640-65,v=[x,z],on=inside(v,perimeter.pts)
 if(on&&Object.values(data.surfaces||{}).some(parts=>parts.some(([outer,...holes])=>inside(v,outer)&&!holes.some(h=>inside(v,h)))))continue
 if((v[0]>500&&v[0]<545&&v[1]>263&&v[1]<302))continue
 if(on&&x>390&&x<530&&z>89&&z<173)continue
 if(on&&(scenery.some(p=>p.kind!=='park'&&inside(v,p.pts))||snap(v,network.all).d<6))continue
 if(poles.some(pt=>dist(pt,v)<2.7)||dist(v,[546,271])<13||snap(v,data.walls).d<3||data.openings.some(o=>dist(o.center,v)<15)||!on&&rand()>.72)continue
 tree(x,z,4+rand()*7)
 }
 // Front gardens follow each facade rather than the world axes.
 for(const p of blocks){
  const i=p.appearance?.gardenEdge
  if(!Number.isInteger(i)||!p.pts[i+1]||!p.gates?.[0])continue
  let a=p.pts[i],b=p.pts[i+1]
  let n=dist(a,b),dx=(b[0]-a[0])/n,dz=(b[1]-a[1])/n
  let door=p.gates[0].path.at(-1),q=(t,o)=>[a[0]+t*dx-o*dz,a[1]+t*dz+o*dx]
  for(let t=1.8;t<n-1.7;t+=.56){
   let [x,z]=q(t,1.04)
   if(dist([x,z],door)<3.8)continue
   instance('green',crown,t%3<1.5?0x55853b:0x487132,x,.39,z,.43,.42,.43)
   instance('green',petal,t%2<1?0xf5b432:0xd95147,x,.79,z,.105,.092,.105)
  }
  for(let t=6;t<n-3;t+=11){
   let v=q(t,4.45)
   if(dist(v,door)<6||snap(v,network.all).d<4.7||paved(v)||isOn(v,data.surfaces.paths)||!clearLine(v,v,data)||poles.some(p=>dist(p,v)<3))continue
   tree(...v,4.2+rand())
  }
 }
 // Clipped shrubs and grass near the hospital portico, outside the visitor paths.
 for(let i=0;i<44;i++){
  let x=592+(i%5)*1.86,z=158+Math.floor(i/5)*4.9
  let v=[x,z]
  if(!park||!inside(v,park.pts)||snap(v,network.all).d<2.25||paved(v)||isOn(v,data.surfaces.paths))continue
  instance('green',stem,0x674c36,x,.53,z,.1,1.1,.1)
  instance('green',crown,i%2?0x789444:0x649449,x,1.17,z,.72,.74,.72)
 }
 // Paired palms and the fountain court are visible in photos 1, 2, 4, 6 and 25.
 for(let x of [508,538])for(let z of [276,285,295])tree(x,z,9.5,true)
 for(let x of [511,532])for(let z of [280,293])tree(x,z,8.4,true)
 for(let x of [511,532])for(let z of [280,293]){
  for(let j=0;j<22;j++){
   let a=j*Math.PI/11,u=x+1.1*Math.cos(a),v=z+1.1*Math.sin(a)
   instance('green',crown,j%2?0x53913a:0x426424,u,.37,v,.34,.36,.34)
   instance('green',petal,j%2?0xe8693b:0xffbd43,u,.71,v,.085,.11,.085)
  }
 }
 // The campus aerial shows denser tree belts than the original scattered planting.
 for(let i=0;i<950;i++){
  let v=[rand()*840,rand()*520]
  if(!inside(v,perimeter.pts)||snap(v,network.all).d<9||snap(v,data.walls).d<2.7||poles.some(p=>dist(p,v)<4))continue
  if(v[0]>390&&v[0]<550&&v[1]>85&&v[1]<175||v[0]>495&&v[0]<550&&v[1]>263&&v[1]<304)continue
  if(scenery.some(p=>inside(v,p.pts)||p.kind==='building'&&snap(v,edges([[...p.pts,p.pts[0]]])).d<4.5)||isOn(v,data.surfaces.paths))continue
  tree(...v,5+rand()*6,i%7===0)
 }
 // Roadside planting stays outside the paved union and walkable links.
 for(let [a,b] of network.base){
  let n=dist(a,b)
  if(n<38)continue
  for(let m=9;m<n-5;m+=14)for(let side of [-1,1]){
   let dx=(b[0]-a[0])/n,dz=(b[1]-a[1])/n
   for(let off of [5.3,8,11,14]){
    let x=a[0]+m*dx-side*dz*off,z=a[1]+m*dz+side*dx*off,q=[x,z]
    if(x>390&&x<530&&z>89&&z<173)continue
    if(poles.some(pt=>dist(pt,q)<2.5)||!inside(q,perimeter.pts)||snap(q,network.all).d<4||snap(q,data.walls).d<1.3||data.openings.some(o=>dist(o.arch||o.center,q)<13))continue
    if(scenery.some(p=>!['park','boundary'].includes(p.kind)&&inside(q,p.pts))||Object.values(data.surfaces).some(parts=>parts.some(([r,...hs])=>inside(q,r)&&!hs.some(h=>inside(q,h)))))continue
    tree(x,z,6+rand()*3,m%3!==0)
    for(let i=-3;i<=3;i++)instance('green',crown,i%2?0x457635:0x688736,x+dx*i*.66,.44,z+dz*i*.66,.54,.46,.55)
    break
   }
  }
 }
 for(let x of [508,538])for(let i=0;i<56;i++){
  let z=273+i*.46
  instance('green',crown,i%3?0x427332:0x739639,x,.47,z,.72,.52,.43)
  for(let k=0;k<3;k++)instance('green',petal,k?0xef7751:0xf8bf43,x+rand()-.5,.93,z+rand()*.32,.094,.1,.1)
 }
 // Low garden retaining walls, benches and planting at the engineering court.
 for(let x of [508,538]){
  for(let s of [-1,1]){
   box('green',0xa38965,x+s*.82,.225,285,.21,.45,26)
   box('green',0xf6e1ba,x+s*.82,.49,285,.29,.09,26)
  }
  for(let z of [280,290]){
   const u=x+(x<520?1.55:-1.55)
   for(let j of [-1,1])box('green',0x383e42,u,.3,z+j*.84,.53,.6,.095)
   for(let i=0;i<4;i++)box('green',0x994d2e,u-.23+i*.15,.62,z,.128,.09,2.2)
   for(let j of [-1,1])box('green',0x383e42,u+(x<520?-.29:.29),.85,z+j*.84,.08,.8,.08)
   for(let i=0;i<3;i++)box('green',0x90462a,u+(x<520?-.29:.29),.89+i*.135,z,.09,.11,2.2)
  }
 }
 const leafMat=new T.MeshLambertMaterial({side:T.DoubleSide})
 const baseMat=software||compact?new T.MeshLambertMaterial():new T.MeshStandardMaterial({roughness:.82})
 const stoneMat=baseMat.clone();stoneMat.map=grain('#f1ede5',2)
 const fine=[],midRange=[]
 const roadMat=baseMat.clone();roadMat.map=grain('#eeeeee',3)
 for(let {k,geo,items} of batches.values()){
 const mat=geo===foliage||geo===topLeaf?foliageMat:geo===shadeGeo?shadeMat:geo===glass?glassMat:geo===masonry?stoneMat:geo===frond?leafMat:k==='road'&&geo===unit?roadMat:baseMat
 let inst=new T.InstancedMesh(geo,mat,items.length)
 if(['building','roofs'].includes(k))inst.userData.batched=items
 items.forEach(([m,col],i)=>{inst.setMatrixAt(i,m);inst.setColorAt(i,col)})
 if(geo===detail||geo===petal||k==='green'&&geo===leaf)fine.push(inst)
 if(geo===frond||geo===stem||geo===shadeGeo)midRange.push(inst)
 inst.castShadow=geo!==stem&&geo!==frond&&geo!==shadeGeo&&geo!==detail&&geo!==petal&&['green','building','road','gate','wall'].includes(k);inst.receiveShadow=true;group(k).add(inst)
 }
 batches.clear()
 if(!gpu.shadowMap.enabled){
 // Ground contact shading on software-rendered and small displays.
 const mat=new T.MeshBasicMaterial({color:0x182d39,transparent:true,opacity:.19,depthWrite:false})
 for(let p of blocks){
 let shape=new T.Shape(p.pts.map(([x,z])=>new T.Vector2(x,-z)))
 let geo=new T.ShapeGeometry(shape);geo.rotateX(-Math.PI/2)
 let shadow=new T.Mesh(geo,mat);shadow.position.set(4,.18,2.8);shadow.userData.owner=p.id;group('building').add(shadow)
 }
 }
 const animate=motionLayer({scene,groups,data,state,network,paved,dist,vec,unit,arcs,canopies:[foliageMat,leafMat]})
 const details=details17({scene,groups,state,data,unit,inside,center,vec,gpu,cam})
 const accents16=accents({T,group,scene,data,state,vec,center,crossings,perimeter})
 const sky13=environment13({scene,state,cam,groups,road,lawn,leafMat,foliageMat,blocks,vec,network:{base:network.base,data}})
 let bench=null,detailQueue=[],progressive=false
 const climate=effects({groups,scene,cam,sky,hemi,sun,gpu,state,lamps,water,road,glow,network:{base:network.base,data}})
 gpu.localClippingEnabled=true
 const slice=new T.Plane(new V(0,-1,0),7)
 let lastKn,lastStyle='',hovered,panStart=0,quality=1,lastAnim=0,sampleTime=0,samples=0
 const skins=[]
 for(let groupName of ['building','roofs'])groups[groupName].traverse(obj=>{
  if(!obj.isMesh||obj.material===shadeMat)return
  const opaque=obj.material,ghost=opaque.clone()
  ghost.onBeforeCompile=opaque.onBeforeCompile
  ghost.transparent=true;ghost.opacity=.20;ghost.depthWrite=false
  skins.push({obj,opaque,ghost})
 })
 const altInk=new T.MeshBasicMaterial({color:0xffbb38})
 function light(){
  const hour=new Date().getHours()
  const preset=state.sky==='auto'?(hour===6?'sunrise':hour===18?'sunset':'day'):state.sky
  const warm=['sunrise','sunset'].includes(preset)
  sun.color.setHex(warm?0xffaf70:0xffefd7)
  sun.position.set(warm?(preset==='sunrise'?810:90):196,warm?190:380,warm?320:65)
  scene.fog.color.setHex(state.night?0x14233a:warm?0xf6bea3:0xe2eef5)
  hemi.color.setHex(state.night?0x93b9ff:warm?0xffdaca:0xf1f7ff)
  const o=state.v12||{}
  const style=[state.details17?.wire,o.opacity,o.soloId,o.cut,o.isolate,o.cutAt,preset,state.night,state.noRoof,(state.fade||state.scene16?.clear)&&!!state.path].join()
  if(style!==lastStyle){
   lastStyle=style;gpu.shadowMap.needsUpdate=true
   slice.constant=o.cutAt||7
   for(const {obj,opaque,ghost} of skins){
    const id=obj.userData.owner,items=obj.userData.batched
    if(items){
     let n=0
     for(const [matrix,col,owner] of items)if(!o.isolate||owner===o.soloId){
      obj.setMatrixAt(n,matrix);obj.setColorAt(n++,col)
     }
     obj.count=n;obj.instanceMatrix.needsUpdate=true;obj.instanceColor.needsUpdate=true;obj.computeBoundingSphere()
    }
    if(id!=null)obj.visible=!o.isolate||id===o.soloId
    ghost.opacity=(state.fade||state.scene16?.clear)&&state.path ? .2 : (o.opacity||100)/100
    ghost.clippingPlanes=o.cut?[slice]:null
    obj.material=ghost.opacity<1||o.cut?ghost:opaque
   }
   for(const obj of targets)if(obj.userData.trim)obj.visible=!state.noRoof&&(!o.isolate||obj.userData.place.id===o.soloId)
  }
 }
 function highlight(){
  for(const obj of targets)if(obj.userData.trim){
   obj.userData.trim.visible=(!state.v12?.isolate||obj.userData.place.id===state.v12.soloId)&&(hovered===obj.userData.place||state.dest===obj.userData.place)
   obj.userData.trim.material.color.setHex(state.dest===obj.userData.place?0xffbb38:0x45fff0)
  }
  dirty=true
 }
 function flyover(){
  if(panStart){panStart=0;home();return}
  ground=false;orbit.enabled=true;flight=null;panStart=performance.now();dirty=true
 }
 canvas.addEventListener('pointermove',e=>{
  if(ground||drag||e.pointerType!=='mouse')return
  const r=canvas.getBoundingClientRect(),ray=new T.Raycaster()
  ray.setFromCamera({x:(e.clientX-r.left)*2/r.width-1,y:1-(e.clientY-r.top)*2/r.height},cam)
  const p=ray.intersectObjects(targets.filter(m=>m.parent.visible),false)[0]?.object.userData.place
  if(hovered!==p){hovered=p;highlight()}
 })
 canvas.addEventListener('pointerleave',()=>{hovered=null;highlight()})
 canvas.addEventListener('pointerdown',()=>{panStart=arrival=0})

 const routes=new T.Group();scene.add(routes)
 const pin=document.createElement('span')
 pin.id='gpsPin';pin.hidden=true;view.append(pin)
 const marker=new T.Mesh(new T.SphereGeometry(1.65,10,8),new T.MeshBasicMaterial({color:0x0879ff}));scene.add(marker)
 const cursor=new T.Mesh(new T.TorusGeometry(1.6,.2,8,32),new T.MeshBasicMaterial({color:0xff982a}));cursor.rotation.x=Math.PI/2;scene.add(cursor)
 const motor=new T.MeshBasicMaterial({color:0x923cff})
 const travelled=new T.MeshBasicMaterial({color:0x758498})
 const blue=new T.MeshBasicMaterial({color:0x0669ff})
 const outline=new T.MeshBasicMaterial({color:0xffffff})
 function sync(){
 const o=state.v13||{}
 routes.position.y=state.scene16?.raised?3:0
 blue.color.set(({blue:'#005dbf',purple:'#7529af',mono:'#111111'})[state.colors16]||'#0669ff')
 motor.color.set(({blue:'#be4700',purple:'#b78400',mono:'#333333'})[state.colors16]||'#923cff')
 const fov=+o.fov||47
 if(fov!==cam.fov){cam.fov=fov;cam.updateProjectionMatrix()}
 if(progressive!==!!o.progressive){
  progressive=!!o.progressive
  detailQueue=groups.building.children.filter(m=>m.isInstancedMesh&&m.userData.batched).sort((a,b)=>{
   for(const m of [a,b])if(!m.boundingSphere)m.computeBoundingSphere()
   return a.boundingSphere.center.distanceTo(cam.position)-b.boundingSphere.center.distanceTo(cam.position)
  })
  for(const obj of detailQueue)obj.userData.waiting=progressive
  if(!progressive)detailQueue=[]
 }
 sky13(performance.now()*.001,!state.eco&&!state.reduced)
 
 sky.visible=!state.night;scene.background=state.night?new T.Color(0x081832):null
 hemi.intensity=state.night?.79:1.51;hemi.color.setHex(state.night?0x93b9ff:0xf1f7ff)
 sun.intensity=state.night?.33:state.cloudy?1.21:2.32
 scene.fog.color.setHex(state.night?0x14233a:0xe2eef5)

 if(lastKn!==state.kn){lastKn=state.kn;boards.forEach(draw=>draw())}
 for(let k in groups){
 let vis=!state.hidden.has(k)&&(k!=='gate'||!state.hidden.has('entrances'))
 if(groups[k].visible!==vis)gpu.shadowMap.needsUpdate=true
 groups[k].visible=vis
 }
 groups.roofs.visible=groups.building.visible&&!state.noRoof
 light();highlight();climate(performance.now()/1000,false,true)
 marker.visible=!!state.position&&ground
 if(state.position){
 marker.position.copy(vec(state.position,1.5))
 marker.material.color.setHex(state.accuracy>25?0xa55200:0x0879ff)
 }
 let tip=state.dest?.point||state.dest?.gates?.[state.dest.gateIndex||0]?.path.at(-1)
 cursor.visible=!!tip&&groups.entrances?.visible
 if(tip)cursor.position.copy(vec(tip,.44))
 for(let obj of targets)obj.material.emissive?.set(obj.userData.place===state.dest?0x135379:state.matches.has(obj.userData.place)?0x8b5317:0)
 if(lastRoute!==state.path||state.completed!==routes.userData.done){
 routes.userData.done=state.completed;
 lastRoute=state.path;routes.clear()
 if(state.path)for(const path of state.alternatives||[])for(const [a,b] of edges([path])){
  const line=new T.Mesh(unit,altInk);line.scale.set(dist(a,b),.06,1.3)
  line.position.copy(vec(a,.21).lerp(vec(b,.21),.5));line.rotation.y=-Math.atan2(b[1]-a[1],b[0]-a[0]);routes.add(line)
 }
 for(let [i,[a,b]] of edges([state.path||[]]).entries()){
 let piece=new T.Mesh(unit,i>=(state.offset||0)&&i<(state.offset||0)+(state.drive?.length||0)-1?motor:blue);piece.scale.set(dist(a,b)+1.1,.08,1.9)
 piece.position.copy(vec(a,.39).lerp(vec(b,.39),.5));piece.rotation.y=-Math.atan2(b[1]-a[1],b[0]-a[0]);routes.add(piece)
 let rim=new T.Mesh(unit,outline)
 rim.position.copy(piece.position);rim.position.y=.30;rim.rotation.y=piece.rotation.y
 rim.scale.set(dist(a,b)+1.65,.055,2.7);routes.add(rim)
 }
 for(let [a,b] of edges([state.completed||[]])){
 let piece=new T.Mesh(unit,travelled);piece.scale.set(dist(a,b),.05,1.95);piece.position.copy(vec(a,.47).lerp(vec(b,.47),.5));piece.rotation.y=-Math.atan2(b[1]-a[1],b[0]-a[0]);routes.add(piece)
 }
 }
 dirty=true
 }
 orbit.maxPolarAngle=1.43;orbit.minDistance=14;orbit.maxDistance=2400
 orbit.screenSpacePanning=false
 orbit.addEventListener('change',()=>{dirty=true})
 orbit.addEventListener('start',()=>{flight=null;panStart=arrival=0})
 function resize(){
 const w=canvas.clientWidth,h=canvas.clientHeight
 if(!w||!h||gl.isContextLost())return
 const requested=(Number(state.scene16?.quality)||Math.min(quality,state.v13?.quality||1))*(software?Math.min(1,900/w):Math.min(1.5,devicePixelRatio))
 const ratio=compact?Math.min(requested,Math.sqrt(1400000/(w*h)),gpu.capabilities.maxTextureSize/Math.max(w,h)):requested
 // One drawing-buffer update per actual size change, including rotation.
 if(canvas.width!==Math.floor(w*ratio)||canvas.height!==Math.floor(h*ratio))gpu.setDrawingBufferSize(w,h,ratio)
 cam.aspect=w/h;cam.updateProjectionMatrix();dirty=true
 }
 function fly(target,eye,instant=false){
 panStart=0;drone=false;avatar=arrival=0
 ground=false;orbit.enabled=true;$('foot').textContent=state.kn?'ನಡೆ':'Walk'
 if(instant||state.reduced||software){flight=null;orbit.target.copy(target);cam.position.copy(eye);orbit.update()}
 else flight={start:performance.now(),target,eye,a:cam.position.clone(),b:orbit.target.clone()}
 dirty=true
 }
 function home(instant=false,opening=false){
 if(opening&&innerWidth<760&&cam.aspect<.87){
  const t=new V(430,0,220),r=Math.max(915,515/cam.aspect)
  fly(t,t.clone().add(new V(.42,.91,0).normalize().multiplyScalar(r)),instant)
  return
 }
 let t=new V(429,0,241),r=Math.max(620,1070/(cam.aspect||1))
 fly(t,t.clone().add(new V(.06,.79,.61).multiplyScalar(r)),instant)
 }
 function fit(pts,routeView=false){
 if(view.hidden)return
 let bounds=new T.Box3().setFromPoints(pts.map(p=>vec(p))),t=bounds.getCenter(new V()),size=bounds.getSize(new V())
 let r=Math.max(68,size.x*1.6/cam.aspect,size.z*1.7)
 let dir=new V(.16,.71,.7)
 // Fit the route into the viewport left of the floating map controls.
 if(routeView){
  const w=canvas.clientWidth,h=canvas.clientHeight
  const side=innerWidth<760?64:85,pad=Math.min(46,w*.1)
  const focal=h/(2*Math.tan(cam.fov*Math.PI/360))
  dir.set(0,.95,.31225).normalize()
  r=Math.min(2380,Math.max(80,size.x*focal/Math.max(90,w-side-2*pad),size.z*focal/Math.max(95,h-88))+size.z*.16+13)
  t.x+=side*.5*r/focal
  fly(t,t.clone().addScaledVector(dir,r))
  return
 }
 if(state.dest?.kind==='gate'&&pts.length===state.dest.pts.length+1){
 dir.set(-.94,.42,.25);r=48;t.y=3
 }
 let gate=state.dest?.gates?.[state.dest.gateIndex||0]
 if(gate&&pts.length===state.dest.pts.length+1){
 let towards=vec(gate.path.at(-2)).sub(vec(gate.path.at(-1))).normalize()
 dir.set(towards.x*.84+.14,.63,towards.z*.84);r=Math.max(90,r*1.2);t.y=5
 }
 fly(t,t.clone().add(dir.multiplyScalar(r)))
 }
 function look(){cam.rotation.order='YXZ';cam.rotation.set(pitch,yaw,0);dirty=true}
 function enter(chosen){
 drone=false;avatar=0;arrival=0;panStart=0
 let p=chosen||state.dest||scenery.find(p=>p.appearance?.home)||blocks[0]||perimeter,path=p.gates?.[p.gateIndex||0]?.path
 let a=path?.at(-2)||[534,263],b=path?.at(-1)||[534,300]
 if(p.kind==='gate'){
 let o=data.openings[p.opening];b=o.arch;a=[b[0]-22,b[1]+8]
 }
 if(p.appearance?.viewFrom&&!p.gateIndex)a=p.appearance.viewFrom
 let dir=vec(a).sub(vec(b)).normalize(),eye=vec(b)
 for(let m=.5;m<=(p.appearance?.viewDistance??24);m+=.5){
 let pt=vec(b).addScaledVector(dir,m)
 if(!clearLine([pt.x,pt.z],[pt.x,pt.z],data))break
 eye=pt
 }
 dir=eye.sub(vec(b))
 cam.position.copy(vec(b,1.7).add(dir))
 flight=null;orbit.enabled=false;ground=true;pitch=p.appearance?.pitch??.185;yaw=Math.atan2(dir.x,dir.z)
 $('foot').textContent=state.kn?'ಮೇಲಿನಿಂದ':'Aerial';look();canvas.focus()
 }
 function step(fwd,side){
 let q=cam.position.clone()
 q.x+=-Math.sin(yaw)*fwd+Math.cos(yaw)*side
 q.z+=-Math.cos(yaw)*fwd-Math.sin(yaw)*side
 let pos=[q.x,q.z]
 if(canWalk([cam.position.x,cam.position.z],pos,data)){stride+=Math.hypot(fwd,side);cam.position.copy(q)}
 dirty=true
 }
 function flip(){
 if(ground)fit(state.dest?[...state.dest.pts,state.dest.point||state.dest.gates?.[0]?.path.at(-1)||center(state.dest)]:[[494,300],[559,345]])
 else enter()
 view.classList.toggle('walking',ground)
 }
 $('foot').onclick=flip
 canvas.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,a:yaw,b:pitch};canvas.focus();if(ground)canvas.setPointerCapture(e.pointerId)})
 canvas.addEventListener('pointermove',e=>{
 if(ground&&drag){yaw=drag.a-(e.clientX-drag.x)*.005;pitch=T.MathUtils.clamp(drag.b-(e.clientY-drag.y)*.005,-1.35,1.35);look()}
 })
 canvas.addEventListener('pointerup',e=>{
 if(!drag)return
 let tap=Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<5;drag=null
 if(!tap)return
 let r=canvas.getBoundingClientRect(),ray=new T.Raycaster()
 ray.setFromCamera({x:(e.clientX-r.left)*2/r.width-1,y:1-(e.clientY-r.top)*2/r.height},cam)
 if(animate.greet(ray)||ground)return
 let hit=ray.intersectObjects(targets.filter(m=>m.parent.visible&&(!state.v12?.isolate||m.userData.place?.id===state.v12.soloId)),false)[0]
 if(hit)select(hit.object.userData.place)
 })
 canvas.onpointercancel=()=>drag=null
 canvas.onkeydown=e=>{if(!ground&&e.key.startsWith('Arrow')){
 e.preventDefault();flight=null;let m=new V(e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0,0,e.key==='ArrowUp'?-1:e.key==='ArrowDown'?1:0)
 m.applyAxisAngle(new V(0,1,0),orbit.getAzimuthalAngle()).multiplyScalar(cam.position.distanceTo(orbit.target)*.05)
 orbit.target.add(m);cam.position.add(m);orbit.update()
 }if(ground||drone){keys.add(e.key.toLowerCase());if(e.key.startsWith('Arrow'))e.preventDefault()}}
 canvas.onkeyup=e=>keys.delete(e.key.toLowerCase());canvas.onblur=()=>keys.clear()
 view.querySelectorAll('[data-move]').forEach(b=>{
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys.add(b.dataset.move)}
 b.onlostpointercapture=b.onpointercancel=b.onpointerup=()=>keys.delete(b.dataset.move)
 })
 function labels(){
 let boxes=[]
 // Keep the aerial marker visible even when the position is under a modelled roof.
 pin.hidden=true
 if(state.position&&!ground){
 let v=vec(state.position).project(cam)
 if(v.z>=0&&v.z<1&&Math.abs(v.x)<1&&Math.abs(v.y)<1){
 let x=(v.x+1)*canvas.clientWidth/2,y=(1-v.y)*canvas.clientHeight/2
 pin.style.left=x+'px';pin.style.top=y+'px';pin.hidden=false
 pin.classList.toggle('estimate',state.accuracy>25);boxes.push([x,y,18])
 }
 }
 const priority=p=>p===state.dest?100:state.matches.has(p)?90:p.kind==='gate'?85:(p.appearance?.priority??0)
 for(let {p,tag,point} of tags.slice().sort((a,b)=>priority(b.p)-priority(a.p))){
 let v=point.clone().project(cam),x=(v.x+1)*canvas.clientWidth/2,y=(1-v.y)*canvas.clientHeight/2
 if(state.v12?.isolate&&p.id!==state.v12.soloId||state.hidden.has('labels')||!group(p.kind).visible||ground||v.z>=1||v.z<0||x<16||x>canvas.clientWidth-16||y<12||y>canvas.clientHeight-25){tag.hidden=true;continue}
 let text=state.name(p)+(state.scene16?.distances?' · '+Math.round(dist(state.position||data.openings.find(o=>o.official).center,center(p)))+' m':''),width=text.length*(state.kn?6:innerWidth<600?3.85:4.2)+(innerWidth<600?12:15)
 if(p.kind==='gate'||(p===state.dest&&state.path))x=Math.max(width+2,Math.min(x,canvas.clientWidth-width-68))
 tag.hidden=(x+width>canvas.clientWidth-57&&y<(innerWidth<760?374:385))||x<width||x+width>canvas.clientWidth||boxes.some(([a,b,w])=>Math.abs(y-b)<(innerWidth<760?36:29)&&Math.abs(x-a)<w+width)
 if(tag.hidden)continue
 boxes.push([x,y,width]);tag.textContent=text;tag.style.left=x+'px';tag.style.top=y+'px'
 tag.classList.toggle('chosen',p===state.dest||state.matches.has(p))
 }
 }
 let frame,failed=false
 function tick(time){
  if(gl.isContextLost()||failed)return
  try{renderFrame(time)}catch(error){
   failed=true
   if(onFailure)onFailure(error)
   else throw error
   return
  }
  frame=requestAnimationFrame(tick)
 }
 canvas.addEventListener('webglcontextlost',()=>cancelAnimationFrame(frame))
 canvas.addEventListener('webglcontextrestored',()=>{
  if(failed)return
  cancelAnimationFrame(frame)
  previous=performance.now();dirty=true;gpu.shadowMap.needsUpdate=true
  frame=requestAnimationFrame(tick)
 })
 function renderFrame(time){
 let dt=Math.min(.1,(time-previous)/1000);previous=time
 if(view.hidden||document.hidden||document.body.classList.contains('atHome'))return
 const wet=!!state.v12?.rain||!!document.querySelector('#weatherFx.rain:not([hidden])')
 if(stoneMat.userData.wet!==wet){
  stoneMat.userData.wet=wet
  stoneMat.color.setHex(wet?0xbab6ac:0xffffff)
  dirty=true
 }
 if(bench)dirty=true
 if(detailQueue.length){
  for(const obj of detailQueue.splice(0,3))obj.userData.waiting=false
  dirty=true
 }
 
 if(arrival){
  const f=Math.min(1,(time-arrival)/(fullOrbit?13000:4300))
  const a=.78-(fullOrbit?2*Math.PI:1.65)*f
  orbit.target.copy(focusPoint);cam.position.copy(focusPoint).add(new V(87*Math.sin(a),fullOrbit?48:54-20*f,87*Math.cos(a)))
  orbit.update();dirty=true;if(f===1)arrival=0
 }
 if(panStart){
  const u=Math.min(1,(time-panStart)/26000),phase=(1-Math.cos(Math.PI*u))*.5
  const focus=new V(760-645*phase,4,217+42*Math.sin(phase*Math.PI*2))
  cam.position.copy(focus).add(new V(124*Math.sin(phase*6.28),106+62*Math.cos(phase*6.28),143*Math.cos(phase*6.28)))
  orbit.target.copy(focus);orbit.update();dirty=true
  if(u===1||state.reduced){panStart=0;home()}
 }
 if(time-lastAnim>(software?170:45)){
  lastAnim=time
  const move=!state.eco&&!state.reduced&&state.motion!==false
  if(move||dirty||time-solarTick>30000){animate(time/1000,move);sky13(time/1000,move);climate(time/1000,move);accents16(time/1000,move);sky.material.uniforms.drift.value=move&&state.scene16?.sky!==false?time*.000024:0;dirty=true;solarTick=time}
 }
 if(flight){
 let t=Math.min(1,(time-flight.start)/760),u=t*t*t*(10+t*(-15+6*t))
 cam.position.lerpVectors(flight.a,flight.eye,u);orbit.target.lerpVectors(flight.b,flight.target,u)
 orbit.update();if(t===1)flight=null
 }
 if(drone&&keys.size){
  const step=new V(Number(keys.has('d'))-Number(keys.has('a')),Number(keys.has('e'))-Number(keys.has('q')),Number(keys.has('s'))-Number(keys.has('w')))
  step.applyAxisAngle(new V(0,1,0),orbit.getAzimuthalAngle()).multiplyScalar(dt*32)
  cam.position.add(step);cam.position.y=Math.max(20,Math.min(450,cam.position.y));step.y=0;orbit.target.add(step);orbit.update();dirty=true
 }
 if(ground&&keys.size){
 let down=(a,b)=>Number(keys.has(a)||keys.has(b))
 const speed=avatar===2?8:4.5
 step((down('w','arrowup')-down('s','arrowdown'))*dt*speed,(down('d','arrowright')-down('a','arrowleft'))*dt*6)
 }
 if(!dirty||time-lastFrame<(state.eco?95:software?55:22))return
 lastFrame=time;dirty=false
 if(!ground){
 let pos=[cam.position.x,cam.position.z]
 if(cam.position.y<26){
  for(const block of blocks){
   const top=Math.max(14.4,(block.height||13)+1.6)
   if(cam.position.y<top&&(inside(pos,block.pts)||snap(pos,edges([[...block.pts,block.pts[0]]])).d<.85))cam.position.y=top
  }
 }
 cam.lookAt(orbit.target)
 }
 view.classList.toggle('walking',ground||drone)
 // Cull sub-pixel detail by distance. Trees keep their canopy at long range.
 for(let list of [fine,midRange])for(let obj of list){
  if(!obj.boundingSphere)obj.computeBoundingSphere()
  let b=obj.boundingSphere
  obj.visible=cam.position.distanceTo(b.center)-b.radius<(list===fine?108:265)
 }
 scene.fog.density=ground?.00124:.00039

 marker.visible=!!state.position&&ground
 const pose=cam.position.clone(),rot=cam.quaternion.clone()
 if(avatar&&ground){
  person(pose,yaw,avatar===2,stride)
  const behind=new V(Math.sin(yaw)*4.2,1.24,Math.cos(yaw)*4.2)
  while(behind.length()>1&&!clearLine([pose.x,pose.z],[pose.x+behind.x,pose.z+behind.z],data))behind.multiplyScalar(.75)
  cam.position.add(behind);cam.lookAt(pose.clone().add(new V(-Math.sin(yaw)*1.7,-.55,-Math.cos(yaw)*1.7)))
 }else person(null)
 for(const item of groups.building.children)if(item.userData.batched&&!fine.includes(item)&&!midRange.includes(item))item.visible=!item.userData.waiting
 for(const item of detailQueue)item.visible=false
 details.effects(time/1000,!state.eco&&!state.reduced&&state.motion!==false);details.render();labels()
 if(bench&&++bench.frames>=18){const r=bench;bench=null;r.done(Math.max(1,Math.round(18000/Math.max(1,time-r.start))))}
 if(capture){
  capture=false
  canvas.toBlob(blob=>{if(!blob)return;const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='SIET-view.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)})
  resize()
 }
 cam.position.copy(pose);cam.quaternion.copy(rot)
 if(!sampleTime)sampleTime=time
 if(++samples>=30){
  const ms=(time-sampleTime)/samples
  const next=state.eco?.7:ms>90?.65:ms>65?.82:1
  if(quality!==next){quality=next;resize()}
  samples=0;sampleTime=time
 }
 $('north').style.transform='rotate('+ (ground?yaw:orbit.getAzimuthalAngle()) +'rad)'
 }
 function rotate(n){
 if(ground){yaw=n==null?0:yaw+n;look();return}
 flight=null
 let diff=cam.position.clone().sub(orbit.target)
 diff.applyAxisAngle(new V(0,1,0),n==null?-orbit.getAzimuthalAngle():n)
 cam.position.copy(orbit.target).add(diff);orbit.update()
 }
 resize();home(true,true)
 if(!state.reduced&&!software){cam.position.multiplyScalar(1.14);home(false,true)}
 sync();frame=requestAnimationFrame(tick)
 addEventListener('resize',resize)
 function pose(){
 let v=ground?cam.position:orbit.target
 return {x:v.x,y:v.z,angle:ground?yaw:orbit.getAzimuthalAngle(),ppm:canvas.clientHeight/(.87*(ground?66:cam.position.distanceTo(orbit.target)))}
 }
 function restore(v){
 let t=new V(v.x,0,v.y),r=canvas.clientHeight/(.87*v.ppm)
 fly(t,t.clone().add(new V(Math.sin(v.angle)*.61,.79,Math.cos(v.angle)*.61).multiplyScalar(r)),true)
 }
 function follow(a,b){
 $('foot').textContent=state.kn?'ಮೇಲಿನಿಂದ':'Aerial'
 ground=true;orbit.enabled=false;flight=null;cam.position.copy(vec(a,1.75))
 yaw=Math.atan2(a[0]-b[0],a[1]-b[1]);pitch=.08;look()
 }
 function lens(id,p){
  fullOrbit=id===6;if(fullOrbit)id=5
  avatar=arrival=panStart=0;flight=null;keys.clear()
  if(id<3){enter(p);avatar=id;return}
  const t=vec(center(p),4)
  if(id===3){fly(t,t.clone().add(new V(42,92,76)),true);drone=true;canvas.focus()}
  if(id===4){const target=new V(427,0,250);fly(target,target.clone().add(new V(0,Math.min(2399,Math.max(670,1050/cam.aspect)),1)),true)}
  if(id===5){fly(t,t.clone().add(new V(62,48,65)),true);if(!state.reduced){focusPoint=t;arrival=performance.now()}}
 }
 function bookmark(){return {eye:cam.position.toArray(),target:orbit.target.toArray(),ground,yaw,pitch,avatar}}
 function recall(v){
  fly(new V().fromArray(v.target),new V().fromArray(v.eye),true)
  if(v.ground){ground=true;orbit.enabled=false;cam.position.fromArray(v.eye);yaw=v.yaw;pitch=v.pitch;avatar=v.avatar;look()}
 }
 function snapshot(){
  const w=canvas.clientWidth,h=canvas.clientHeight,ratio=Math.min(3,3840/Math.max(w,h))
  gpu.setPixelRatio(ratio);gpu.setSize(w,h,false);dirty=true
  capture=true
 }
 let capture=false
 function speedTilt(speed){
  if(ground||flight||panStart||arrival)return
  const arm=cam.position.clone().sub(orbit.target)
  const target= new T.Spherical().setFromVector3(arm)
  target.phi=.32+Math.min(.74,speed*.095)
  cam.position.copy(orbit.target).add(arm.setFromSpherical(target));orbit.update();dirty=true
 }
 function benchmark(done){bench={start:performance.now(),frames:0,done};dirty=true}
 return {still16(){gpu.render(scene,cam);return canvas.toDataURL('image/jpeg',.87)},frame16(p,k){
  const t=vec(center(p),4)
  arrival=panStart=0;drone=false
  fly(t,t.clone().add(new V(...[[56,34,79],[0,155,1],[-74,19,-58]][k])),state.reduced)
 },benchmark,speedTilt,lens,bookmark,recall,snapshot,flyover,pose,restore,follow,sync,resize,home:()=>home(),fit,rotate,heading(h){rotate(null);rotate(-h*Math.PI/180)},zoom(k){if(ground)step(k>1?1:-1,0);else{flight=null;cam.position.sub(orbit.target).divideScalar(k).add(orbit.target);orbit.update()}},get angle(){return ground?yaw:orbit.getAzimuthalAngle()},get ground(){return ground}}
}
