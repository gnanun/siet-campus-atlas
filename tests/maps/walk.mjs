import {createRequire} from 'node:module'
import {writeFileSync} from 'node:fs'
import data from '../../explore-campus/maps/outdoor/campus.json' with {type:'json'}
import {scene,along} from '../../explore-campus/maps/outdoor/walk.mjs'
import {routes,length} from '../../explore-campus/navigation/route.mjs'
import assert from 'node:assert/strict'
let c=createRequire(import.meta.url)('@napi-rs/canvas').createCanvas(960,480)
let total=0
for(let p of data.places.filter(x=>x.gates)){
 let path=routes(data,[763,199],p).paths[0],n=length(path)
 assert.deepEqual(along(path,n+.1),p.gates[0].path.at(-1))
 for(let [at,yaw,eye] of [[0,0,1.65],[n/2,.45,6],[n-20,0,1.65]]){
 let t=performance.now()
 scene(c,data,path,Math.max(0,at),yaw,eye)
 total+=performance.now()-t
 assert(c.getContext('2d').getImageData(3,3,1,1).data[3]>0)
 }
 if(process.env.SHOTS&&p.id===8)writeFileSync('/tmp/eng.png',c.toBuffer('image/png'))
}
console.log('PASS 78 ground renders across 26 destinations · mean draw call ms', (total/78).toFixed(2))
