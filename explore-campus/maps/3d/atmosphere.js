import * as T from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'

export function environment13({scene,state,cam,groups,road,lawn,foliageMat,leafMat,network,vec,blocks}){
 const clock={value:0},dim={value:0}
 for(const mat of [lawn.material,...road]){
  mat.onBeforeCompile=shader=>{
   shader.uniforms.cloudTime=clock;shader.uniforms.shadeStrength=dim
   shader.vertexShader='varying vec3 skyCoord;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nskyCoord=(modelMatrix*vec4(position,1.)).xyz;')
   shader.fragmentShader='uniform float cloudTime,shadeStrength;varying vec3 skyCoord;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 uvSky=skyCoord.xz/41.+vec2(.05,.017)*cloudTime;
   float cloudShape=sin(uvSky.x+cos(uvSky.y))+cos(uvSky.y*1.9)+.25*cos(uvSky.x*4.);
   diffuseColor.rgb*=1.-shadeStrength*smoothstep(-.3,1.4,cloudShape);`)
  }
 }
 // Slices of a varying density field accumulate through the lower atmosphere.
 const haze=new T.Group();scene.add(haze)
 const mist=new T.ShaderMaterial({uniforms:{time:clock},transparent:true,side:T.DoubleSide,depthWrite:false,
 vertexShader:'varying vec3 p;void main(){vec4 v=modelMatrix*vec4(position,1.);p=v.xyz;gl_Position=projectionMatrix*viewMatrix*v;}',
 fragmentShader:`varying vec3 p;uniform float time;
 void main(){
  vec2 q=p.xz*.035+vec2(.012*time,p.y*.027);
  float density=.52+.17*sin(q.x+cos(q.y))+.17*cos(q.x*.6-q.y)+.11*sin(q.y*1.7);
  float falloff=exp(-p.y*.055)*smoothstep(1.,70.,distance(p,cameraPosition));
  gl_FragColor=vec4(.81,.9,.94,.115*falloff*density);
 }`})
 const plane=new T.PlaneGeometry(1600,1300)
 for(let i=0;i<14;i++){
  const layer=new T.Mesh(plane,mist);layer.rotation.x=-Math.PI/2;layer.position.set(430,.9+i*2.45,245);haze.add(layer)
 }
 const fauna=new T.Group();scene.add(fauna)
 const wing=new T.BufferGeometry()
 wing.setAttribute('position',new T.Float32BufferAttribute([0,0,0,1,0,-.24,.4,0,.25],3))
 const actors=Array.from({length:28},(_,i)=>{
  const bird=i<10,body=new T.Group()
  const material=new T.MeshBasicMaterial({color:bird?0x263d49:i%2?0xff8b1b:0xefe245,side:T.DoubleSide})
  for(const sign of [-1,1]){
   const mesh=new T.Mesh(wing,material)
   mesh.scale.set(sign,1,bird?1:1.9);body.add(mesh)
  }
  body.scale.setScalar(bird?.78:.135);fauna.add(body)
  return {body,bird,home:vec(blocks[i%blocks.length].pts[0])}
 })
 const lane=network.base.find(([a,b],i)=>!network.data.walkways.includes(i)&&Math.hypot(a[0]-b[0],a[1]-b[1])>40)
 let puddle
 if(lane){
  const shape=new T.Shape()
  for(let i=0;i<=38;i++){
   const a=i*Math.PI/19,r=1+.15*Math.cos(4*a)+.08*Math.sin(7*a)
   shape[i?'lineTo':'moveTo'](Math.cos(a)*r*1.64,Math.sin(a)*r*.58)
  }
  puddle=new Reflector(new T.ShapeGeometry(shape),{textureWidth:256,textureHeight:256,multisample:0,color:0x7695a3,clipBias:.003})
  puddle.rotation.x=-Math.PI/2;puddle.visible=false;groups.road.add(puddle)
 }
 const lanes=network.base.filter(([a,b],i)=>!network.data.walkways.includes(i)&&Math.hypot(a[0]-b[0],a[1]-b[1])>20).map(([a,b])=>vec(a,.105).lerp(vec(b,.105),.5))
 let season
 function animate13(t,move){
  const o=state.v13||{}
  clock.value=move?t:0;dim.value=o.wind?.27:0
  haze.visible=!!o.fog;fauna.visible=!!o.wild&&move
  if(season!==o.season){
   season=o.season
   for(const mat of [leafMat,foliageMat])mat.color.setHex(({Dry:0xffc983,Monsoon:0xa4f7cc,Autumn:0xff8554})[season]||0xffffff)
  }
  if(puddle){
   puddle.visible=!!o.puddles&&!state.eco
   if(puddle.visible)puddle.position.copy(lanes.reduce((a,b)=>a.distanceToSquared(cam.position)<b.distanceToSquared(cam.position)?a:b))
  }
  if(!fauna.visible)return
  actors.forEach(({body,bird,home},i)=>{
   const a=t*(bird?.17:.74)+i*2.1,r=bird?68:4
   body.position.copy(home).add(new T.Vector3(Math.sin(a)*r,(bird?35+i:2)+Math.sin(a*3)*.68,Math.cos(a)*r*.61))
   body.rotation.y=a
   body.children.forEach((m,j)=>m.rotation.z=(j?1:-1)*Math.sin(t*(bird?7:23)+i)*.87)
  })
 }
 return animate13
}
