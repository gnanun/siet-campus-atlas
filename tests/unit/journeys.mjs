import assert from 'node:assert/strict'
import {closeNames,orderStops,clashes,routeCommand,calendarText,readCalendar,nextEntry} from '../../explore-campus/tools/planner.mjs'
import {components} from '../../explore-campus/maps/indoor/levels.mjs'
import {tripMonitor} from '../../explore-campus/navigation/trip.mjs'
import {journey,length,clearLine,available,dist} from '../../explore-campus/navigation/route.mjs'
import d from '../../explore-campus/maps/outdoor/campus.json' with {type:'json'}
const places=d.places.filter(p=>!p.restricted&&!['road','boundary'].includes(p.kind))
const at=id=>places.find(p=>p.id===id)
assert.equal(closeNames(d.places,'enginering')[0].id,8)
assert.equal(closeNames(d.places,'South Road').length,0)
assert.deepEqual(routeCommand('take me from Engineering to Hospital',q=>places.find(p=>p.name===q)),[at(8),at(3)])
const ordered=orderStops([3,8,5],[[0,5,1,4],[5,0,4,1],[1,4,0,3],[4,1,3,0]])
assert.deepEqual(ordered,[8,5,3])
assert.throws(()=>orderStops([1,2],Array.from({length:3},()=>[Infinity,Infinity,Infinity])))
assert.throws(()=>orderStops(Array(13),[]))
const event={date:'2027-01-15T09:40',time:'09:40',day:5,title:'Networks, A;B',repeat:true,place:8,type:'Class',duration:55}
const next={...event,date:'2027-01-22T10:10',time:'10:10',repeat:false}
assert.deepEqual([...clashes([event,next])].sort(),[0,1])
assert.equal(clashes([event,{...next,date:'2027-01-22T10:35'}]).size,0)
assert.equal(nextEntry(event,new Date('2026-12-01')).getFullYear(),2027)
assert.deepEqual(readCalendar(calendarText([event,next],at),places).events,[event,next])
assert.equal(readCalendar(calendarText([event],at).replace('LOCATION:Engineering','LOCATION:Unknown'),places).skipped,1)
assert.equal(components({nodes:[1,2,3],links:[[0,1]]}).length,2)
assert.equal(components({nodes:[1,2,3],links:[[0,1],[2,1]]}).length,1)
let n=0
for(const a of places)for(const b of places)if(a!==b)for(const mode of ['car','bike','cycle','walk','chair']){
 const r=journey(d,a,b,false,mode)
 assert(r.paths.length,a.name+' to '+b.name+' '+mode)
 assert(Number.isFinite(length(r.paths[0])));n++
}
console.log('PASS '+n+' ordered trips, five modes, calendar, scheduling, search, optimisation and floor components')
