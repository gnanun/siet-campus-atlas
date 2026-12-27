import assert from 'node:assert/strict'
import d from '../../explore-campus/maps/outdoor/campus.json' with {type:'json'}
import {routes,checkGates,accessNetwork,dist,apron,canWalk,clearLine,edges,journey,search,length} from '../../explore-campus/navigation/route.mjs'
assert(checkGates(d))
const gates=d.places.filter(p=>p.kind==='gate')
assert.equal(gates.length,2);assert.equal(d.openings.length,2)
assert.equal(new Set(d.openings.filter(o=>o.official).map(o=>o.edge)).size,1)
for(let o of d.openings){
 let a=o.point,b=apron(o)
 for(let t=1;t<=16;t++){
 let q=a.map((x,i)=>x+(b[i]-x)*t/16)
 assert(canWalk(a,q,d),o.name)
 }
}
for(let [a,b] of d.walls){
 let v=a.map((x,i)=>(x+b[i])/2),n=dist(a,b)
 let side=k=>[v[0]+k*(b[1]-a[1])/n,v[1]-k*(b[0]-a[0])/n]
 assert(!canWalk(side(1),side(-1),d))
}
assert.deepEqual(gates.map(p=>p.name),['Engineering Entrance','Medical Entrance'])
assert.equal(d.roadStarts.length,3)
for(let o of d.roadStarts){
 const outside=o.center.map((v,i)=>v+(v-o.point[i])*4)
 assert(!canWalk(o.point,outside,d))
}
console.log('PASS two same-side gates, three closed boundaries and collision checks across',d.walls.length,'solid wall segments')
let n=0
for(let q of d.places.filter(p=>p.gates))for(let i=0;i<q.gates.length;i++){
 let dest={...q,gateIndex:i},end=q.gates[i].path.at(-1)
 for(let o of [...d.openings,...d.roadStarts])for(let mode of ['walk','chair']){
 let trip=routes(d,o.point,dest,false,mode)
 assert(trip.paths.length,o.name+' -> '+q.name)
 for(let path of trip.paths){
 assert.deepEqual(path.at(-1),end)
 assert(edges([path]).every(([a,b])=>clearLine(a,b,d)),q.name)
 }
 assert(!routes(d,o.point,dest,true,mode).paths.length);n++
 }
}
console.log('PASS',n,'pedestrian and provisional wheelchair trips to every approach from two gates and three internal road ends including strict-mode exclusion')
let fixture=structuredClone(d),dest=fixture.places[8],g=dest.gates[0]
g.closed=true
assert(!routes(fixture,gates[0],dest).paths.length)
g.closed=false;g.kind='stairs';assert.throws(()=>checkGates(fixture));g.modes=['walk']
assert(!routes(fixture,gates[0],dest,false,'chair').paths.length)
g.path=[[519,264],[522,292],[520,300.85]];assert.throws(()=>checkGates(fixture))
assert.equal(search(d.places,'road').length,0)
for(let [name,id] of [['engg',8],['SIMSRH',3],['diploma',7],['girls hostel',20],['staff',22],['MBBS',21]])assert(search(d.places,name).some(p=>p.id===id))
console.log('PASS aliases, closures, wheelchair stair restriction and fountain collision')
