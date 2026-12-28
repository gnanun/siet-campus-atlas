import sharp from 'sharp'
import {rmSync,mkdirSync,copyFileSync,readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
const digest=createHash('sha256').update(readFileSync('index.html')).digest('hex')
rmSync('site-dist',{recursive:true,force:true})
mkdirSync('site-dist',{recursive:true})
await sharp('explore-campus/assets/images/-14.jpg').resize(1200,630,{fit:'cover'}).jpeg({quality:87}).toFile('site-dist/campus-preview.jpg')
copyFileSync('index.html','site-dist/index.html')
for(const name of ['app.webmanifest','192.png','512.png'])copyFileSync((name.endsWith('.png')?'assets/icons/':'frontend/pwa/')+name,'site-dist/'+name)
writeFileSync('site-dist/offline.js',readFileSync('frontend/pwa/offline.js','utf8').replace('__BUILD__',digest))

// Keep the release aliases and optional downloads byte-reproducible.
const site='site-dist/'
copyFileSync('index.html',site+'SIET-V1.html')
const page=readFileSync('index.html','utf8')
const start=page.indexOf('window.ATLAS=')+'window.ATLAS='.length
const end=page.indexOf(';\nwindow.loadAtlasScene=',start)
const tail=page.indexOf('\n};\n;',end)
if(start<15||end<start||tail<end)throw Error('Cannot locate portable components')
const original=JSON.parse(page.slice(start,end))
for(const [filename,photos,model] of [['lite',false,false],['gallery',true,false],['model',false,true]]){
 const pack={...original,edition:filename,lite:!model,photos:photos?original.photos:{}}
 writeFileSync(site+'SIET-V1-'+filename+'.html',(photos?page.slice(0,start):page.slice(0,start).replace(/data-clip="[^"]+"/,'data-clip=""'))+JSON.stringify(pack)+(model?page.slice(end):page.slice(tail+3)))
}
