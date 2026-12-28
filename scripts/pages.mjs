import sharp from 'sharp'
import {mkdirSync,copyFileSync,readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
const digest=createHash('sha256').update(readFileSync('index.html')).digest('hex')
mkdirSync('site-dist',{recursive:true})
await sharp('explore-campus/assets/images/-14.jpg').resize(1200,630,{fit:'cover'}).jpeg({quality:87}).toFile('site-dist/campus-preview.jpg')
copyFileSync('index.html','site-dist/index.html')
for(const name of ['app.webmanifest','192.png','512.png'])copyFileSync((name.endsWith('.png')?'assets/icons/':'frontend/pwa/')+name,'site-dist/'+name)
writeFileSync('site-dist/offline.js',readFileSync('frontend/pwa/offline.js','utf8').replace('__BUILD__',digest))

// Keep the release aliases and optional downloads byte-reproducible.
const site='site-dist/'
copyFileSync('index.html',site+'SIET-V17.html')
mkdirSync(site+'v16',{recursive:true})
copyFileSync('html/SIET-V16.html',site+'v16/index.html')
for(const n of [192,512])copyFileSync(site+n+'.png',site+'v16/'+n+'.png')
writeFileSync(site+'v16/app.webmanifest',readFileSync(site+'app.webmanifest','utf8').replace('V17','V16'))
writeFileSync(site+'v16/offline.js',readFileSync('frontend/pwa/offline.js','utf8').replace('__BUILD__',createHash('sha256').update(readFileSync('html/SIET-V16.html')).digest('hex')))
const page=readFileSync('index.html','utf8')
const start=page.indexOf('window.ATLAS=')+'window.ATLAS='.length
const end=page.indexOf(';\nwindow.loadAtlasScene=',start)
const tail=page.indexOf('\n};\n;',end)
if(start<15||end<start||tail<end)throw Error('Cannot locate portable components')
const original=JSON.parse(page.slice(start,end))
for(const [filename,photos,model] of [['lite',false,false],['gallery',true,false],['model',false,true]]){
 const pack={...original,edition:filename,lite:!model,photos:photos?original.photos:{}}
 writeFileSync(site+'SIET-V17-'+filename+'.html',(photos?page.slice(0,start):page.slice(0,start).replace(/data-clip="[^"]+"/,'data-clip=""'))+JSON.stringify(pack)+(model?page.slice(end):page.slice(tail+3)))
}
