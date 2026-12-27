import assert from 'node:assert/strict'
import {fieldGuide,routeFactors,routeGPX} from '../../explore-campus/navigation/field.mjs'
import {floorPath} from '../../explore-campus/maps/indoor/floors.mjs'
import {indoorMeasure} from '../../explore-campus/maps/indoor/studio.mjs'
import {sunlight} from '../../explore-campus/maps/3d/environment.js'
import campus from '../../explore-campus/maps/outdoor/campus.json' with {type:'json'}
import {journey} from '../../explore-campus/navigation/route.mjs'
const sun=t=>sunlight(new Date('2026-03-20T'+t+':00+05:30'))
assert(sun('12:30').y>.95&&sun('00:30').y<0&&sun('07:30').x>0&&sun('17:30').x<0)
const plan={nodes:[{x:0,y:0,floor:0},{x:.5,y:0,floor:0,kind:'Stairs'},{x:.5,y:0,floor:1,kind:'Stairs',dir:'Up'}],links:[[0,1],[1,2]]}
assert.deepEqual(floorPath(plan,0,2),[0,1,2])
assert.deepEqual(floorPath(plan,2,0),[])
assert.equal(indoorMeasure(plan,[0,1,2]),null)
plan.guides={0:{width:50,height:3}}
assert.equal(indoorMeasure(plan,[0,1,2]),28)
const s={v12:{predict:true,trail:true},loc:[754,200]},field=fieldGuide(s,campus)
field.observe([760,200],0,4,true)
field.observe([754,200],5000,4,true)
assert.equal(field.state.motion,'Walking likely')
field.predict(8000)
assert(field.state.prediction)
assert.deepEqual(s.loc,[754,200])
field.predict(14000)
assert.equal(field.state.prediction,null)
field.observe([754,200],10000,4,true)
assert.equal(field.state.motion,'Stationary')
field.observe([650,200],11000,4,true)
assert.match(field.state.warning,/drift/)
const path=[[0,0],[100,0],[100,60]]
field.advance(60,65,path,false);field.advance(50,60,path,false)
assert.match(field.state.warning,/Wrong direction/)
field.advance(94,94,path,true);assert.match(field.state.warning,/missed/)
assert.equal(routeFactors(path,null,'walk').count,1)
assert.equal(routeGPX(path).split('<trkpt').length,4)
const closed={...campus,closed:Array.from({length:71},(_,i)=>i)}
assert(!journey(closed,campus.places[8],campus.places[3]).paths.length)
console.log('PASS V12 solar angles, stairs, calibration, GPS drift, prediction expiry, stationary, missed turns, wrong direction, GPX, closures')
