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
assert.equal(release.version,1)
assert.equal(hash('site-dist/SIET-V1.html'),current)
assert.deepEqual(readdirSync('html').filter(f=>f.endsWith('.html')),['SIET-V1.html'])
assert.deepEqual(readdirSync('site-dist').filter(f=>/^v\d+|^SIET-V(?!1[-.])/i.test(f)),[])
assert(!/Earlier release|Release timeline|Open previous release|\bV(?:[2-9]|\d{2,})\b/.test(read('index.html').split('<script>')[0].replace(/data:[^"]+;base64,[^"]+/g,'').replace(/<style>[\s\S]*?<\/style>|<svg[\s\S]*?<\/svg>/g,'')))
assert.equal((await sharp('site-dist/campus-preview.jpg').metadata()).width,1200)
assert.equal(JSON.parse(read('node_modules/maplibre-gl/package.json')).version,'5.24.2')
assert.equal(hash('html/SIET-V'+release.version+'.html'),current)
const webPage=read('site-dist/index.html')
const web=JSON.parse(webPage.split('window.ATLAS=')[1].split('\n;')[0])
const sw=read('site-dist/offline.js')
assert(sw.includes(hash('site-dist/index.html')))
assert(!webPage.includes('data:video/')&&!webPage.includes('window.loadAtlasScene='))
assert(Buffer.byteLength(webPage)<950000)
for(const path of [web.scene,web.video,...Object.values(web.photos)]){
 assert(path.startsWith('media/'))
 const digest=hash('site-dist/'+path)
 assert(path.includes(digest.slice(0,16))&&sw.includes(digest))
}
assert.equal(hash('site-dist/'+web.scene),hash('assets/generated/scene.js'))
assert.equal(hash('site-dist/'+web.video),hash('frontend/dashboard/engineering.webm'))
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
assert.deepEqual(web.data,payload.data)
assert.equal(Object.keys(web.photos).length,23)
for(const [name,data] of Object.entries(payload.photos)){
 assert.equal(readFileSync('site-dist/'+web.photos[name]).toString('base64'),data.split(',')[1])
 const original=staticFile('/photos/'+name)
 assert.equal((await optimisePhoto(original)).toString('base64'),data.split(',')[1])
}
for(const name of ['/app.mjs','/style.css','/shridevi.png','/emblem.png','/streets.js','/admin.mjs'])assert(existsSync(staticFile(name)))
for(const path of ['/backend/server.mjs','/schema.sql','/photos/../backend/ops.mjs','/database/schema.sql','/store/atlas.db'])assert.equal(staticFile(path),undefined)
console.log('PASS single V1 publication, standalone, site, dashboard, records, logo, photo integration and server boundaries')
