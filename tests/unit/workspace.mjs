import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {draftLevel,auditDraft} from '../../explore-campus/maps/indoor/workshop.mjs'
import {floorPath} from '../../explore-campus/maps/indoor/floors.mjs'
import {frame,junctions} from '../../explore-campus/navigation/desk.mjs'
import {journey,dist} from '../../explore-campus/navigation/route.mjs'
const data=JSON.parse(readFileSync('explore-campus/maps/outdoor/campus.json'))
for(const rows of [1,2])for(const level of [-5,0,1,60]){
 const draft=draftLevel(level,rows)
 assert(draft.nodes.every(n=>n.floor===level))
 assert.equal(draft.nodes.filter(n=>n.kind==='Room').length,rows*3)
 assert(Object.values(auditDraft(draft)).every(x=>x===0))
 for(let i=1;i<draft.nodes.length;i++)assert(floorPath(draft,0,i).length>1)
 draft.links.pop()
 assert.equal(auditDraft(draft)['Unreachable from entrances'],1)
 const [r,s]=draft.nodes.filter(n=>n.kind==='Room')
 r.x=s.x;r.y=s.y
 assert(auditDraft(draft)['Room overlaps (bounding boxes)']>0)
}
const pts=data.lines.flat()
for(const [w,h] of [[400,220],[940,520],[730,440]]){
 const v=frame(pts,w,h)
 for(const p of pts){
  const [x,y]=v.xy(p)
  assert(x>0&&x<w&&y>0&&y<h)
  assert(dist(v.world([x,y]),p)<1e-6)
 }
}
const places=data.places.filter(p=>p.id===32||p.id===8)
const path=journey(data,...places,false,'walk').paths[0]
assert(junctions(data,path).length>0)
console.log('PASS templates, disconnected stairs, overlaps, inverse marker positions and junctions')
