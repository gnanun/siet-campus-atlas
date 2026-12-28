import {build} from 'esbuild'
import {readFileSync,mkdirSync,writeFileSync,existsSync} from 'node:fs'
import {dirname} from 'node:path'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
import release from '../config/release.json' with {type:'json'}
import {checkGates} from '../explore-campus/navigation/route.mjs'
import {campusGroups,buildings} from '../institutions/catalog.mjs'

process.chdir(fileURLToPath(new URL('..',import.meta.url)))
const read=p=>readFileSync(p,'utf8')
const campus=JSON.parse(read(release.outdoor))
checkGates(campus)
const publicPlaces=campus.places.filter(p=>!p.restricted&&!['road','boundary'].includes(p.kind))
const order=ids=>ids.sort((a,b)=>a-b)
assert.deepEqual(order(campusGroups.flatMap(g=>g[2])),order(publicPlaces.map(p=>p.id)))
assert.deepEqual(order(buildings.map(b=>b.placeId)),order(publicPlaces.filter(p=>p.kind==='building').map(p=>p.id)))
for(const b of buildings){
 const source=publicPlaces.find(p=>p.id===b.placeId)
 assert.equal(b.name,source.name)
 assert.deepEqual(b.photos,source.photos)
}
const write=(path,bytes)=>{
 if(existsSync(path)&&readFileSync(path).equals(Buffer.from(bytes)))return
 if(process.argv.includes('--check'))throw Error('Stale build file '+path)
 mkdirSync(dirname(path),{recursive:true});writeFileSync(path,bytes)
}
const emit=(name,data)=>write('assets/generated/'+name,data)
const code=async(entry,opts={})=>(await build({entryPoints:[entry],write:false,bundle:true,charset:'utf8',format:'iife',target:'es2020',...opts})).outputFiles[0].contents
emit('scene.js',await code('explore-campus/maps/3d/campus.js',{minify:true,charset:'ascii'}))
emit('app.mjs',await code('explore-campus/app.mjs'))
emit('admin.mjs',await code('frontend/admin/admin.mjs'))
write('backend/generated/google.mjs',await code('backend/auth/google.js',{minify:true,platform:'node',format:'esm',charset:'ascii',target:'esnext'}))
const gl='node_modules/maplibre-gl/'
for(const ext of ['js','css'])emit('streets.'+ext,readFileSync(gl+'dist/maplibre-gl.'+ext))
write('licenses/MapLibre.txt',readFileSync(gl+'LICENSE.txt'))
const layout=read(release.dashboard)
 .replace('{{entrance}}','data:image/webp;base64,'+readFileSync('frontend/dashboard/siet-entrance.webp').toString('base64'))
 .replace('{{flyover}}','data:video/webm;base64,'+readFileSync('frontend/dashboard/engineering.webm').toString('base64'))
 .replace('<!-- footer -->',()=>read('frontend/dashboard/footer.html'))
 .replace('<!-- dialogs -->',()=>read('frontend/dashboard/dialogs.html'))
 .replace('<!-- campus -->',()=>read(release.campus)).replaceAll('{{version}}',String(release.version))
emit('index.html',layout)
emit('style.css',read('explore-campus/styles.css')+'\n'+read('frontend/styles/dashboard.css')+'\n'+read('explore-campus/components/preview.css')+'\n'+read('frontend/styles/atlas16.css')+'\n'+read('frontend/styles/atlas17.css'))
console.log('Verified',buildings.length,'building records,',publicPlaces.length,'destinations and campus geometry. Compiled V'+release.version)
