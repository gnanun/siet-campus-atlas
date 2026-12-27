import QRCode from '../frontend/components/QRCode/index.js'
import {writeFileSync} from 'node:fs'
import data from '../explore-campus/maps/outdoor/campus.json' with {type:'json'}
import assert from 'node:assert/strict'
const places=data.places.filter(p=>!p.restricted&&!['road','boundary'].includes(p.kind))
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function card(p){
 const code='SIET:'+p.id,q=new QRCode(-1,1)
 q.addData(code);q.make()
 const n=q.getModuleCount(),s=n+8
 assert(n>=21&&Number.isSafeInteger(p.id))
 let line=''
 for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(q.isDark(y,x))line+='M'+(x+4)+' '+(y+4)+'h1v1h-1z'
 return `<article><div>SIET &nbsp; / &nbsp; CAMPUS ATLAS</div><h2>${escape(p.name)}</h2><p lang="kn">${escape(p.kn)}</p><svg role="img" aria-label="${code}" viewBox="0 0 ${s} ${s}" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="white"/><path d="${line}" fill="#08151d"/></svg><b>${code}</b><small>Open Tools → Scan QR in Campus Atlas.<br>Scan or type this code. Confirm the place.</small></article>`
}
assert.equal(places.length,28)
assert.equal(new Set(places.map(p=>p.id)).size,places.length)
const pages=[]
for(let i=0;i<places.length;i+=4)pages.push('<section>'+places.slice(i,i+4).map(card).join('')+'</section>')
writeFileSync('docs/SIET-QR-Sheet.html',`<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>SIET · 28 place codes</title>
<style>
@page{size:A4;margin:10mm}*{box-sizing:border-box}body{margin:0;font-family:system-ui,Arial,sans-serif;color:#102638;background:#e6eff1}
section{margin:7mm auto;display:grid;width:min(100%,189mm);grid-template-columns:1fr 1fr;gap:5mm;break-inside:avoid;break-after:page}section:last-child{break-after:auto}
article{background:white;border:1px dashed #739199;padding:8mm 2mm;display:flex;align-items:center;flex-direction:column;justify-content:center;min-height:125mm;text-align:center}
article div{font-size:10px;letter-spacing:1.4px;color:#066857;font-weight:800}
h2{margin:5mm 0 0;font-size:20px;line-height:1.2}p{margin:1mm 0;font-size:14px}svg{width:min(100%,53mm);height:53mm}
b{font:700 17px monospace;letter-spacing:1px}small{margin-top:4mm;font-size:12px;line-height:1.5}
@media print{section{margin:0 auto;height:272mm}body{background:white}}@media screen and (max-width:620px){section{grid-template-columns:1fr}}
</style><body>${pages.join('\n')}</body></html>`)
console.log('PASS 28 unique offline place IDs, seven sheets of four, no road labels')
