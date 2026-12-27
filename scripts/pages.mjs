import {mkdirSync,copyFileSync,readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
const digest=createHash('sha256').update(readFileSync('index.html')).digest('hex')
mkdirSync('site-dist')
copyFileSync('index.html','site-dist/index.html')
for(const name of ['app.webmanifest','192.png','512.png'])copyFileSync('SIET/web/'+name,'site-dist/'+name)
writeFileSync('site-dist/offline.js',readFileSync('SIET/web/offline.js','utf8').replace('__BUILD__',digest))
