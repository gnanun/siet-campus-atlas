import * as r from '../../explore-campus/navigation/route.mjs'
import d from '../../explore-campus/maps/outdoor/campus.json' with {type:'json'}
import {hindiPlaces} from '../../frontend/i18n/locale.mjs'
import assert from 'node:assert/strict'
let ps=d.places.filter(p=>!p.restricted&&!['boundary','road'].includes(p.kind)),count=0,alts=0,zero=0
const directory=ps.map(p=>({...p,hindi:hindiPlaces[p.id]}))
for(const p of directory)for(const term of [p.name,p.kn,p.hindi]){
 assert.equal(r.search(directory,term)[0]?.id,p.id,term)
}
for(const [query,ids] of [['N B H',[12]],['MBA',[9]],['---',[]],['S.I.E.T. gate',[32]],['medical gate',[33]],['ಬಾಸ್ಕೆಟ್ಬಾಲ್',[6]]]){
 assert.deepEqual(r.search(d.places,query).map(p=>p.id),ids,query)
}
console.log('PASS 84 exact multilingual top matches and six abbreviation, punctuation and entrance checks')
for(let p of ps){
 assert(r.search(ps,p.name).includes(p));assert(r.search(ps,p.kn).includes(p))
 assert(r.dist(r.local(...r.gps(r.center(p))),r.center(p))<.001)
 for(let q of ps)if(q!==p){
 let {paths,a,b}=r.routes(d,p,q)
 assert(paths.length>0,p.name+' -> '+q.name)
 assert.deepEqual(paths[0][0],a.point);assert.deepEqual(paths[0].at(-1),b.point)
 if(paths[1]){alts++;assert(r.length(paths[1])>=r.length(paths[0]))}
 if(r.length(paths[0])<1)zero++
 count++
 }}
console.log('PASS',count,'ordered pairs;',alts,'with alternatives;',zero,'shared or sub-metre stops; 56 searches, 28 coordinate round trips')
for(let mode of ['cycle','car','bike'])assert.equal(r.routes(d,ps[0],ps[1],false,mode).paths.length,0)
assert.equal(r.routes(d,[69,166],[763,199],true).paths.length,0)
assert.equal(r.length([[0,0],[3,4]]),5)
assert.equal(r.turns([[0,0],[3,0],[3,4]])[0][1],'Right')
console.log('PASS mode restrictions, strict junctions, distance and turn')
