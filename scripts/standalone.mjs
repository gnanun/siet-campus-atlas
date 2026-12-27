import {readFileSync,writeFileSync,readdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {Script} from 'node:vm'
import release from '../config/release.json' with {type:'json'}
process.chdir(fileURLToPath(new URL('..',import.meta.url)))
const read=n=>readFileSync('assets/generated/'+n,'utf8')
const embed=(path,kind)=>'data:image/'+kind+';base64,'+readFileSync(path).toString('base64')
const photoDir='explore-campus/assets/images/'
const photos=Object.fromEntries(readdirSync(photoDir).filter(p=>/^-\d\d\.jpg$/.test(p)).sort().map(p=>[p,embed(photoDir+p,'jpeg')]))
const data=JSON.parse(readFileSync(release.outdoor))
const code='window.ATLAS='+JSON.stringify({data,photos})+';\n'+read('scene.js')+'\n;'+read('app.mjs')
new Script(code)
const html=read('index.html').replace(/<link rel="manifest".*?>/,'').replace(/<link rel="stylesheet".*?>/,()=>'<style>'+read('style.css')+'</style>')
 .replaceAll('"/192.png"','"'+embed('assets/icons/192.png','png')+'"')
 .replace(/"\/(emblem|shridevi)\.png"/g,(_,name)=>'"'+embed('assets/branding/'+name+'.png','png')+'"')
 .replace(/<script src="\/scene.js".*?[\s\S]*?<\/script>\s*<script type="module".*?<\/script>/,()=>'<script>\n'+code.replace(/<\/script/gi,'<\\/script')+'\n</script>')
writeFileSync(process.argv[2]||'SIET-V'+release.version+'.html',html)
