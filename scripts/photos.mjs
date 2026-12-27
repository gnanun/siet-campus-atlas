import sharp from 'sharp'
export async function optimisePhoto(file){
 const meta=await sharp(file).metadata()
 const quality=meta.width<640?78:meta.width>1400?69:72
 return sharp(file).resize({width:580,withoutEnlargement:true}).webp({quality,effort:4}).toBuffer()
}
