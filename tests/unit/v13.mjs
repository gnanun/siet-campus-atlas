import assert from 'node:assert/strict'
import {campusGroups} from '../../frontend/dashboard/portal.mjs'
import {directoryMatch} from '../../explore-campus/tools/next.mjs'
import {attendancePlan} from '../../explore-campus/tools/learning.mjs'
import {gpsSummary} from '../../explore-campus/navigation/outdoor.mjs'
import {permittedLink,splitCrossings,outlineArea,candidates} from '../../explore-campus/maps/indoor/design.mjs'
import {floorPath} from '../../explore-campus/maps/indoor/floors.mjs'
import data from '../../explore-campus/maps/outdoor/campus.json' with {type:'json'}
const ids=campusGroups.flatMap(g=>g[2])
assert.equal(ids.length,28)
assert.equal(new Set(ids).size,28)
assert.deepEqual(campusGroups[0][2],[8,7,9])
const places=data.places.filter(p=>ids.includes(p.id))
assert.equal(places.length,28)
assert.deepEqual(places.filter(p=>p.name.endsWith('Entrance')).map(p=>p.id),[32,33])
for(const p of places)assert.equal(directoryMatch(places,p.name)[0].p.id,p.id)
assert.equal(directoryMatch(places,'enginering')[0].p.id,8)
assert.equal(directoryMatch(places,'ಬೇರೆxxx').length,0)
assert.equal(attendancePlan(10,7,75).need,2)
assert.equal(attendancePlan(10,7,100).need,Infinity)
assert.throws(()=>attendancePlan(2,3,90))
assert.equal(gpsSummary([]).score,null)
assert.equal(gpsSummary(Array(3).fill({p:[10,10],accuracy:40})).weak[0].n,3)
const pt=(x,y)=>({x,y,floor:0,kind:'Corridor'})
const a=pt(.1,.5),b=pt(.9,.5),c=pt(.5,.1),d=pt(.5,.9)
const plan={nodes:[a,b,c,d],links:[[0,1],[2,3]]}
assert.deepEqual(floorPath(plan,0,3),[])
splitCrossings(plan,0)
assert.deepEqual(floorPath(plan,0,3),[0,4,3])
assert.equal(plan.links.length,4)
assert.equal(permittedLink({walls:[{floor:0,a:c,b:d}]},a,b),false)
assert.equal(permittedLink({minWidth:90},{...a,kind:'Door',widthCm:89},b),false)
assert.equal(permittedLink({zones:[{restricted:true,floor:0,pts:[pt(.2,.1),pt(.6,.9),pt(.6,.1)]}]},a,b),false)
plan.nodes[4].kind='Stairs'
assert.deepEqual(floorPath(plan,0,3,true),[])
assert.equal(outlineArea([pt(0,0),pt(1,0),pt(1,1)]),.5)
const img=new Uint8Array(32*32*4)
for(let i=5;i<25;i++)for(let j=5;j<25;j++)img[(i*32+j)*4]=255
assert.equal(candidates(img,32,32,120).length,1)
assert.equal(candidates(img.fill(255),32,32,120).length,0)
console.log('V13 directory, attendance, GPS, ink detection, intersections, access and routing passed')
