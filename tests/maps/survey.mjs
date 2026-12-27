import assert from 'node:assert/strict'
import {survey} from '../../frontend/admin/survey.mjs'
import {createRequire} from 'node:module'
import data from '../../explore-campus/maps/outdoor/campus.json' with {type:'json'}
const canvas=createRequire(import.meta.url)('@napi-rs/canvas').createCanvas(960,540)
let nodes={canvas},root={replaceChildren(){},querySelector(q){return nodes[q]??={replaceChildren(){}}}}
globalThis.Option=class{}
globalThis.confirm=()=>true
const place=data.places[8],edit={value:JSON.stringify(place)}
survey(root,data,place,edit)
const el=id=>root.querySelector('#'+id)
el('stage').onclick()
assert.match(el('feedback').textContent,/Walking connection/)
el('existing').value='new'
el('existing').onchange({target:el('existing')})
el('label').value='Synthetic'
el('source').value='Test'
function add(x,y){el('coords').value=[13.378-y/110635,77.092+x/108320].join(',');el('addPoint').onclick()}
add(534,263);add(534,280);el('undo').onclick();add(534,300)
el('stage').onclick()
assert.equal(JSON.parse(edit.value).gates.length,3,el('feedback').textContent)
console.log('PASS survey editor replay, manual coordinate entry, undo and staging under simulated controls')

el('status').value='surveyed'
el('stage').onclick()
assert.match(el('feedback').textContent,/surveyor/)
el('surveyor').value='TEST-FIXTURE'
el('surveyDate').value='2020-02-30'
el('stage').onclick()
assert.match(el('feedback').textContent,/survey date/)
el('surveyDate').value='2020-02-29'
el('stage').onclick()
assert.equal(JSON.parse(edit.value).gates.at(-1).status,'surveyed')
assert.equal(data.places[8].gates[0].status,'estimated')
console.log('PASS missing survey evidence rejected, invalid calendar date rejected, test fixture accepted, production data unchanged')

const {center}=await import('../../explore-campus/navigation/route.mjs')
const focus=center(place),pointer=([x,y])=>({clientX:480+2*(x-focus[0]),clientY:270+2*(y-focus[1]),pointerId:2})
canvas.getBoundingClientRect=()=>({width:960,height:540,left:0,top:0})
canvas.setPointerCapture=()=>{}
const before=JSON.parse(edit.value).gates.at(-1).path.at(-1)
canvas.onpointerdown(pointer(before))
canvas.onpointermove(pointer([before[0]+1,before[1]]))
canvas.onpointerup()
assert.equal(el('status').value,'estimated')
el('stage').onclick()
const after=JSON.parse(edit.value).gates.at(-1)
assert.notDeepEqual(after.path.at(-1),before)
assert.equal(after.status,'estimated')
console.log('PASS dragging a draft entrance updates the coordinates and invalidates earlier verification')
