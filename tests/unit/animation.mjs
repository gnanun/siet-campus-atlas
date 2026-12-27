import assert from 'node:assert/strict'
import * as T from 'three'
import {motionLayer} from '../../explore-campus/maps/3d/motion.js'
import {accessNetwork,dist,inside} from '../../explore-campus/navigation/route.mjs'
import data from '../../explore-campus/maps/outdoor/campus.json' with {type:'json'}

const scene = new T.Scene(), fountain = new T.Group()
const state = {traffic:true,hidden:new Set()}
const paved = q=>data.surfaces.road.some(([outer,...holes])=>inside(q,outer)&&!holes.some(h=>inside(q,h)))
const obstacles = data.places.filter(p=>['building','fountain'].includes(p.kind))
const jet = new T.LineCurve3(new T.Vector3(0,2,0),new T.Vector3(1,0,0))
const frame = motionLayer({data,scene,groups:{fountain},state,network:accessNetwork(data),
  paved,dist,vec:([x,z],y)=>new T.Vector3(x,y,z),unit:new T.BoxGeometry(),arcs:[jet],canopies:[]})
const actors = scene.children[0]
assert(actors.children.length>0)
for(let i=0;i<200;i++){
 frame(i*.25,true)
 for(const {position:{x,z}} of actors.children){
  assert(Number.isFinite(x+z))
  assert(!obstacles.some(p=>inside([x,z],p.pts)))
 }
}
assert.equal(fountain.children[0].count,5)
state.hidden.add('road')
frame(0,true)
const people=actors.children.filter(p=>p.visible).length
const vehicles=actors.children.filter(p=>!p.userData.walker).length
assert(vehicles>0 && people>0)
frame(1,false)
assert(!actors.visible && !fountain.children[0].visible)
state.traffic=false
frame(2,true)
assert(!actors.visible && fountain.children[0].visible)
console.log('PASS 200 motion frames with '+vehicles+' vehicles and '+people+' pedestrians, hidden layers, fountain and reduced motion')
