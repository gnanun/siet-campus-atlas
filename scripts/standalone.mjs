import {readFileSync,writeFileSync,readdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {optimisePhoto} from './photos.mjs'
import {transform} from 'esbuild'
import {Script} from 'node:vm'
import release from '../config/release.json' with {type:'json'}
process.chdir(fileURLToPath(new URL('..',import.meta.url)))
const read=n=>readFileSync('assets/generated/'+n,'utf8')
const embed=(path,kind)=>'data:image/'+kind+';base64,'+readFileSync(path).toString('base64')
const photoDir='explore-campus/assets/images/'
const photos={}
for(const p of readdirSync(photoDir).filter(p=>/^-\d\d\.jpg$/.test(p)).sort()){
 const bytes=await optimisePhoto(photoDir+p)
 photos[p]='data:image/webp;base64,'+bytes.toString('base64')
}
const app=(await transform(read('app.mjs'),{minify:true,charset:'utf8',target:'es2020'})).code
const data=JSON.parse(readFileSync(release.outdoor))
const code='window.ATLAS='+JSON.stringify({data,photos})+';\n'+'window.loadAtlasScene=()=>{'+read('scene.js')+'\n};'+'\n;'+app
new Script(code)
const html=read('index.html').replace(/<link rel="manifest".*?>/,'').replace(/<link rel="stylesheet".*?>/,()=>'<style>'+read('style.css')+'</style>')
 .replaceAll('"/192.png"','"'+embed('assets/icons/192.png','png')+'"')
 .replace(/"\/(emblem|shridevi)\.png"/g,(_,name)=>'"'+embed('assets/branding/'+name+'.png','png')+'"')
 .replace(/<script type="module".*?<\/script>/,()=>'<script>\n'+code.replace(/<\/script/gi,'<\\/script')+'\n</script>')
writeFileSync(process.argv[2]||'SIET-V'+release.version+'.html',html)
