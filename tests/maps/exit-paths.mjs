import {journey,clearLine,dist,edges,length} from '../../explore-campus/navigation/route.mjs'
import data from '../../explore-campus/maps/outdoor/campus.json' with {type:'json'}
import assert from 'node:assert/strict'
const all=data.places.filter(x=>!x.restricted&&!['road','boundary'].includes(x.kind))
let n=0,legs=0,d=0
for(const place of all.filter(p=>p.kind==='building')){
 for(const [gateIndex,g] of place.gates.entries()){
  d++
  for(const dest of all.filter(p=>p.id!==place.id)){
   const j=journey(data,{...place,gateIndex},dest)
   assert(j.paths.length)
   for(const path of j.paths){
    assert(length(path)>0)
    assert(dist(path[0],g.path.at(-1))<.001)
    assert(dist(path.at(-1),j.b.point)<.001)
    assert(edges([path]).every(([a,b])=>clearLine(a,b,data)),[place.name,dest.name])
    legs++
   }
   n++
  }
 }
}
console.log('PASS',d,'exits;',n,'walking pairs;',legs,'routes checked for endpoints and exterior clearance')
