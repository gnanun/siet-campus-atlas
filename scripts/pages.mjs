import sharp from 'sharp'
import {mkdirSync,copyFileSync,readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
const digest=createHash('sha256').update(readFileSync('index.html')).digest('hex')
mkdirSync('site-dist',{recursive:true})
await sharp('explore-campus/assets/images/-14.jpg').resize(1200,630,{fit:'cover'}).jpeg({quality:87}).toFile('site-dist/campus-preview.jpg')
copyFileSync('index.html','site-dist/index.html')
for(const name of ['app.webmanifest','192.png','512.png'])copyFileSync((name.endsWith('.png')?'assets/icons/':'frontend/pwa/')+name,'site-dist/'+name)
writeFileSync('site-dist/offline.js',readFileSync('frontend/pwa/offline.js','utf8').replace('__BUILD__',digest))
