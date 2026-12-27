import {optimisePhoto} from '../../scripts/photos.mjs'
import sharp from 'sharp'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync,readdirSync,existsSync} from 'node:fs'
import {staticFile} from '../../backend/public.mjs'
import {buildings,campusGroups} from '../../institutions/catalog.mjs'
import release from '../../config/release.json' with {type:'json'}

const read=p=>readFileSync(p,'utf8')
const hash=p=>createHash('sha256').update(readFileSync(p)).digest('hex')
const current=hash('index.html')
assert.equal(hash('html/SIET-V16.html'),'78a4a9fc30ff739bef2c7d1e14b024ef0df7901f196c2a14075b670e35360dd2')
assert.equal(hash('site-dist/v16/index.html'),hash('html/SIET-V16.html'))
assert.equal(hash('site-dist/SIET-V17.html'),current)
assert.equal(hash('html/SIET-V15.html'),'c820c718dd1de0b67b3fa9534a3505256d19f8ac49b44b2c8e75549844aac952')
assert.equal((await sharp('site-dist/campus-preview.jpg').metadata()).width,1200)
assert.equal(hash('html/SIET-V14.html'),'5a754829158d83e20030fe6e278d046f7a9d3609ca3102ba5208ac484ce57e92')
assert.equal(JSON.parse(read('node_modules/maplibre-gl/package.json')).version,'5.24.2')
assert.equal(hash('html/SIET-V'+release.version+'.html'),current)
assert.equal(hash('site-dist/index.html'),current)
assert.equal(hash('html/SIET-V13.html'),'b6553cf1be58827e42d78a725194314af180f366ae31ac8a8f471bba6a3d5ba2')
assert(read('site-dist/offline.js').includes(current))
assert.equal(JSON.parse(read('site-dist/app.webmanifest')).name,release.product+' V'+release.version)
assert.equal(hash('assets/icons/192.png'),hash('android/app/src/main/res/drawable-nodpi/shridevi.png'))
for(const n of [192,512]){
 const icon=readFileSync('site-dist/'+n+'.png')
 assert.equal(icon.readUInt32BE(16),n);assert.equal(icon.readUInt32BE(20),n)
}
const html=read('index.html')
const hero=readFileSync('frontend/dashboard/siet-entrance.webp')
for(const page of [html,read('assets/generated/index.html')]){
 assert(page.includes('id="heroPhoto" src="data:image/webp;base64,'+hero.toString('base64')+'"'))
}
for(const p of ['assets/icons/192.png','assets/branding/emblem.png','assets/branding/shridevi.png']){
 assert(html.includes('data:image/png;base64,'+readFileSync(p).toString('base64')))
}
const ids=[...html.split('<script>')[0].matchAll(/ id="([^"]+)"/g)].map(m=>m[1])
assert.equal(new Set(ids).size,ids.length)
assert.equal(buildings.length,19)
assert.equal(campusGroups.length,10)
assert.deepEqual(campusGroups[0][2],[8,7,9])
assert.equal(buildings.length,readdirSync('institutions',{recursive:true}).filter(n=>n.endsWith('/building.json')).length)
assert(buildings.every(b=>b.indoorStatus==='coming-soon'&&!b.floors.length))
for (const name of readdirSync('institutions',{recursive:true}).filter(n=>n.endsWith('/building.json'))){
 for(const folder of ['floors','departments','classrooms','labs','offices','entrances','navigation','photos','models'])
  assert(existsSync('institutions/'+name.replace(/building.json$/,folder)),name+' missing '+folder)
}
assert.equal(((read('frontend/dashboard/index.html')+read('frontend/dashboard/footer.html')).match(/{{version}}/g)||[]).length,2)
const payload=JSON.parse(html.split('window.ATLAS=')[1].split(';\n')[0])
assert.deepEqual(payload.data,JSON.parse(read(release.outdoor)))
for(const [name,data] of Object.entries(payload.photos)){
 const original=staticFile('/photos/'+name)
 assert.equal((await optimisePhoto(original)).toString('base64'),data.split(',')[1])
}
for(const name of ['/app.mjs','/style.css','/shridevi.png','/emblem.png','/streets.js','/admin.mjs'])assert(existsSync(staticFile(name)))
for(const path of ['/backend/server.mjs','/schema.sql','/photos/../backend/ops.mjs','/database/schema.sql','/store/atlas.db'])assert.equal(staticFile(path),undefined)
console.log('PASS V17, V16, V15 and V14 archive, standalone, site, dashboard, records, logo, photo integration and server boundaries')
