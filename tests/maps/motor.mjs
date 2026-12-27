import assert from 'node:assert/strict'
import {journey,edges,length,dist} from '../../explore-campus/navigation/route.mjs'
import d from '../../explore-campus/maps/outdoor/campus.json' with {type:'json'}
let n=0
for(let mode of ['car','bike','cycle'])for(let from of [...d.openings,...d.roadStarts].map(o=>o.point))for(let q of d.places.filter(p=>p.gates)){
 let r=journey(d,from,q,false,mode)
 assert(r.legs?.length,q.name);let {drive,walk}=r.legs[0]
 assert.deepEqual(drive.at(-1),d.places[4].gates[0].path.at(-1))
 if(q.id!==4)assert.deepEqual(drive.at(-1),walk[0])
 assert.deepEqual(r.paths[0].at(-1),q.gates[0].path.at(-1))
 assert(!journey(d,from,q,true,mode).paths.length)
 n++
}
let blocked=structuredClone(d);blocked.places[4].gates[0].closed=true
assert(!journey(blocked,[763,199],d.places[8],false,'car').paths.length)
console.log('PASS',n,'estimated drive-to-parking trips and pedestrian finishes, strict exclusion and parking closure')
