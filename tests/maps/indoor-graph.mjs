import {floorPath} from '../../explore-campus/maps/indoor/floors.mjs'
import assert from 'node:assert/strict'
const d={nodes:['Room','Stairs','Stairs','Lift','Lift','Corridor','Room'].map(kind=>({kind})),links:[[0,1],[1,2],[2,6],[0,3],[3,4],[4,5],[5,6]]}
assert.deepEqual(floorPath(d,0,6),[0,1,2,6])
assert.deepEqual(floorPath(d,0,6,true),[0,3,4,5,6])
assert.deepEqual(floorPath(d,6,0,true),[6,5,4,3,0])
d.links.pop()
assert.deepEqual(floorPath(d,0,6,true),[])
assert.deepEqual(floorPath(d,1,1),[1])
console.log('PASS synthetic indoor graph with competing paths, stair exclusion, reverse direction, disconnection and zero length')
