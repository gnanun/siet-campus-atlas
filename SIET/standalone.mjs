import {checkGates} from './web/route.mjs'
import {readFileSync,writeFileSync,readdirSync} from 'node:fs'
import {Script} from 'node:vm'
const read=n=>readFileSync('web/'+n,'utf8')
let photos=Object.fromEntries(readdirSync('web/photos').map(n=>[n,'data:image/jpeg;base64,'+readFileSync('web/photos/'+n).toString('base64')]))
const data=JSON.parse(read('campus.json'))
checkGates(data)
const bundle=['route','portal','outdoor','learning','design','next','field','life','profile','suite','studio','planner','trip','translate','install','extras','strings','locale','levels','floors','tools','guidance','walk','map','app'].map(x=>read(x+'.mjs').replace(/^import .*$/gm,'').replace(/^export /gm,'')).join('\n')
const code='window.ATLAS='+JSON.stringify({data,photos})+';\n'+read('scene.js')+'\n;(()=>{\n'+bundle+'\n})();'
new Script(code)
const html=read('index.html').replace(/<link rel="manifest".*?>/,'').replace(/<link rel="stylesheet".*?>/,()=>'<style>'+read('style.css')+'</style>').replace(/<script src="\/scene.js".*?[\s\S]*?<\/script>\s*<script type="module".*?<\/script>/,()=>'<script>\n'+code.replace(/<\/script/gi,'<\\/script')+'\n</script>')
writeFileSync(process.argv[2]||'SIET-V13.html',html)
