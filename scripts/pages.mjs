import sharp from 'sharp'
import {rmSync,mkdirSync,copyFileSync,readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
const hash=bytes=>createHash('sha256').update(bytes).digest('hex')
rmSync('site-dist',{recursive:true,force:true})
mkdirSync('site-dist',{recursive:true})
await sharp('explore-campus/assets/images/-14.jpg').resize(1200,630,{fit:'cover'}).jpeg({quality:87}).toFile('site-dist/campus-preview.jpg')
for(const name of ['app.webmanifest','192.png','512.png'])copyFileSync((name.endsWith('.png')?'assets/icons/':'frontend/pwa/')+name,'site-dist/'+name)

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

// Only the web build splits off optional assets. Keep their URLs stable across
// releases that change unrelated code. Subdirectory and custom domains both work.
mkdirSync(site+'media')
const files={}
function asset(label,ext,bytes){
 const digest=hash(bytes),path='media/'+label+'-'+digest.slice(0,16)+'.'+ext
 writeFileSync(site+path,bytes)
 files[path]=digest
 return path
}
const photos={}
for(const [name,data] of Object.entries(original.photos)){
 photos[name]=asset('photo'+name.slice(0,-4),'webp',Buffer.from(data.split(',')[1],'base64'))
}
const scene=asset('campus','js',readFileSync('assets/generated/scene.js'))
const video=asset('engineering','webm',readFileSync('frontend/dashboard/engineering.webm'))
const web={...original,photos,scene,video}
let shell=page.slice(0,start).replace(/data-clip="[^"]+"/,'data-clip="'+video+'"')+JSON.stringify(web)+page.slice(tail+3)
// Keep above-the-fold imagery available without extra network round trips.
for(const [path,width] of [['assets/branding/emblem.png',112],['assets/branding/shridevi.png',256],['assets/icons/192.png',64]]){
 const src=readFileSync(path)
 const smaller=await sharp(src).resize({width,withoutEnlargement:true}).webp({quality:88,effort:5}).toBuffer()
 shell=shell.replaceAll('data:image/png;base64,'+src.toString('base64'),'data:image/webp;base64,'+smaller.toString('base64'))
}
shell=shell.replace('type="image/png"','type="image/webp"')
writeFileSync(site+'index.html',shell)
const worker=readFileSync('frontend/pwa/offline.js','utf8')
 .replace('__BUILD__',hash(shell)).replace('/*ASSET_MAP*/{}',JSON.stringify(files))
writeFileSync(site+'offline.js',worker)
console.log('Pages core',Buffer.byteLength(shell),'bytes plus',Object.keys(files).length,'on-demand files')
