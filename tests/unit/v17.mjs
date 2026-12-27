import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {sunVector} from '../../explore-campus/maps/3d/sun.mjs'
import {shadow17} from '../../explore-campus/maps/3d/studio17.mjs'
import {report17} from '../../explore-campus/navigation/signals17.mjs'
import {shortestTour,walkPlan,overlap} from '../../explore-campus/navigation/journeys17.mjs'
import {edges,dist,snap,available,length} from '../../explore-campus/navigation/route.mjs'
import {draftLevel} from '../../explore-campus/maps/indoor/workshop.mjs'
import {doorPoint,transformLevel} from '../../explore-campus/maps/indoor/work17.mjs'
const data=JSON.parse(readFileSync('explore-campus/maps/outdoor/campus.json'))
const at=id=>data.places.find(p=>p.id===id)
const base=JSON.stringify(data)
const surface=available(data)
for(const id of [8,3,7,9,20,11,17,18,19,35,4,33])for(const style of ['short','wide','quiet','landmarks']){
 const [p]=walkPlan(data,at(32),at(id),false,style)
 assert(p&&p.length>1)
 assert(Math.abs(overlap(p,p).common-length(p))<.0001)
 for(const [a,b] of edges([p]))assert(snap(a.map((v,i)=>(v+b[i])/2),surface).d<.00001)
 assert.equal(walkPlan(data,at(32),at(id),true,style).length,0)
}
const via=data.lines[0][0]
const [custom]=walkPlan(data,at(32),at(8),false,'short',via)
assert(custom.some(x=>dist(x,via)<.0001))
assert.equal(JSON.stringify(data),base)
assert.deepEqual(shortestTour([[0,4,1],[2,0,7],[3,1,0]]),[0,2,1,0])
assert.deepEqual(shortestTour([[0,Infinity],[2,0]]),[])
assert.equal(overlap([[1,1],[101,1]],[[51,1],[1,1]]).common,50)
console.log('PASS V17 route preferences on 48 walks, strict exclusions, waypoint, overlap, optimal round trip')
const p=draftLevel(0,2),n=structuredClone(p)
for(let i=0;i<2;i++)transformLevel(n,0,'mirror')
p.nodes.forEach((v,i)=>assert(Math.abs(v.x-n.nodes[i].x)<1e-8))
const d=doorPoint({x:.3,y:.25,w:80,h:20},{x:.8,y:.25})
assert.equal(d.x,.35)
const noon=new Date('2026-12-28T12:00:00+05:30')
assert(sunVector(noon)[1]>0&&shadow17(noon,10).every(Number.isFinite))
assert.equal(shadow17(new Date('2026-12-28T01:00:00+05:30'),15),null)
const report=report17([{pt:[1,0],shift:0,offset:null,accuracy:6},{pt:[4,4],shift:1,offset:41,accuracy:28}])
assert.equal(report.meanStep,5);assert.equal(report.weak,1);assert.equal(report.offPath,1);assert(!('pt' in report))
console.log('PASS V17 floor transforms, door suggestion, solar shadow and coordinate-free GPS report')
