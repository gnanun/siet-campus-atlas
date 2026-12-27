import assert from 'node:assert/strict'
import {journey,checkGates} from '../../explore-campus/navigation/route.mjs'
import source from '../../explore-campus/maps/outdoor/campus.json' with {type:'json'}
// Never write this test fixture back to the campus file.
const d=structuredClone(source),p=id=>d.places.find(place=>place.id===id)
const a=p(8),b=p(2),c=p(5)
assert.equal(journey(d,a,b,true).paths.length,0)
for(const place of [a,b,c])Object.assign(place.gates[0],{status:'surveyed',surveyor:'synthetic-test',surveyDate:'2020-01-01'})
assert(checkGates(d))
assert(journey(d,a,b,true).paths.length>0)
assert.equal(journey(d,a,c,true).paths.length,0)
b.gates[0].closed=true
assert.equal(journey(d,a,b,true).paths.length,0)
assert(source.places.flatMap(p=>p.gates||[]).every(g=>g.status==='estimated'))
console.log('PASS synthetic survey permits connected walk, rejects estimated junctions and closed approaches, production unchanged')
