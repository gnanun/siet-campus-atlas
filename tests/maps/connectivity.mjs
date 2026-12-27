import assert from 'node:assert/strict'
import {journey,edges,length,dist,available,snap,routes} from '../../explore-campus/navigation/route.mjs'
import data from '../../explore-campus/maps/outdoor/campus.json' with {type:'json'}
const places=data.places.filter(p=>!p.restricted&&(p.point||p.gates))
assert.equal(places.length,28)
let blocked=data.places.find(p=>p.restricted)
assert(!routes(data,places[0],blocked).paths.length)
for(let mode of ['car','bike','cycle','chair']){
 let pairs=0,drives=0,fail=[]
 const allowed=available(data,mode)
 for(let a of places)for(let b of places)if(a!==b){
  let j=journey(data,a,b,false,mode)
  if(!j.paths.length){fail.push(a.name+' → '+b.name);continue}
  let path=j.paths[0]
  assert.deepEqual(path[0],a.point||a.gates[0].path.at(-1),a.name)
  assert.deepEqual(path.at(-1),b.point||b.gates[0].path.at(-1),b.name)
  if(j.legs)for(let l of j.legs){
   assert(Math.abs(length(l.path)-length(l.first)-length(l.drive)-length(l.walk))<1e-5)
   for(let [x,y] of edges([l.drive])){
    let mid=x.map((v,i)=>(v+y[i])/2)
    assert(snap(mid,allowed).d<1e-5)
   }
   drives++
  }
  pairs++
 }
 console.log(mode,pairs,'ordered pairs;',drives,'driving legs checked including alternatives;',fail.length,'unreachable',fail.slice(0,4))
 assert(!fail.length)
}
