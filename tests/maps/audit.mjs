import {journey,snap,edges,dist,checkGates,length,available} from '../../explore-campus/navigation/route.mjs'
import d from '../../explore-campus/maps/outdoor/campus.json' with {type:'json'}
import assert from 'node:assert/strict'
const places=d.places.filter(x=>!x.restricted&&(x.point||x.gates))
const all=d.places.flatMap(p=>p.gates||[])
assert.equal(all.length,30);assert(all.every(g=>g.status==='estimated'))
assert(checkGates(d))
const shuffled=structuredClone(d)
shuffled.places.reverse();shuffled.places.forEach(x=>x.name='Renamed '+x.id)
assert(checkGates(shuffled))
const alt=id=>shuffled.places.find(x=>x.id===id)
assert.deepEqual(journey(shuffled,alt(8),alt(5)).paths,journey(d,d.places[8],d.places[5]).paths)
const closed=structuredClone(d)
closed.places[4].gates[0].closed=true
for(const m of ['car','bike','cycle']){
 const a=journey(closed,[760,200],closed.places[33],false,m)
 assert(a.legs?.length&&a.legs.every(l=>l.drive.length&&l.walk.length===0))
 assert(!journey(closed,[760,200],closed.places[8],false,m).paths.length)
 const noRoad=structuredClone(d)
 noRoad.closed=edges(d.lines).map((e,i)=>i)
 assert(!journey(noRoad,[760,200],noRoad.places[33],false,m).paths.length)
}
console.log('PASS gate verification, renamed and reversed data, closed parking and closed driving roads across 3 vehicle modes')
for(const m of ['walk','chair','car','bike','cycle']){
 let normal=0,strict=0,w=0,n=0
 for(const a of places)for(const b of places)if(a!==b){
  const r=journey(d,a,b,false,m)
  assert(r.paths.length&&length(r.paths[0])>0)
  normal++
  if(journey(d,a,b,true,m).paths.length)strict++
  const l=r.legs?.[0]
  if(l?.walk.length){n++;if(l.walk.some(p=>snap(p,edges([l.drive])).d>10))w++}
 }
 assert.equal(normal,756);assert.equal(strict,0)
 console.log('PASS',m,normal,'connected;',strict,'strict pairs with no surveyed doors;',w,'of',n,'first-choice final walks exceed 10m from drive')
}
