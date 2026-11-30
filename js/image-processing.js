// Same size, aspect-ratio and quality steps as Prodigo_inventario/src/photos.js.
// Editorial Storage accepts WebP; the inventory stores JPEG.
export const PHOTO_LIMIT = 150 * 1024;
export const PHOTO_MAX_SIDE = 1200;
export const SOURCE_LIMIT = 40 * 1024 * 1024;
export function validateImage(file) {
  if(!file || !['image/jpeg','image/png','image/webp'].includes(file.type))throw Error('Elegí una imagen JPG, PNG o WEBP.');
  if(file.size>SOURCE_LIMIT)throw Error('La imagen original supera los 40 MB. Elegí una más pequeña.');
}
export async function compressFrame(source,width,height) {
  if(!width||!height)throw Error('La imagen no tiene dimensiones válidas.');
  const canvas=document.createElement('canvas');
  try{
    let max=PHOTO_MAX_SIDE;
    for(let attempt=0;attempt<8;attempt++,max=Math.round(max*.78)){
      const scale=Math.min(1,max/Math.max(width,height));
      canvas.width=Math.max(1,Math.round(width*scale));canvas.height=Math.max(1,Math.round(height*scale));
      const ctx=canvas.getContext('2d');if(!ctx)throw Error('No hay memoria disponible para procesar la imagen.');
      ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);
      ctx.drawImage(source,0,0,width,height,0,0,canvas.width,canvas.height);
      for(const quality of [.82,.68,.54]){
        const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/webp',quality));
        if(blob?.type==='image/webp'&&blob.size<=PHOTO_LIMIT)return blob;
      }
    }
    throw Error('No se pudo reducir la imagen a 150 KB. Probá con otra imagen.');
  }finally{canvas.width=0;canvas.height=0;}
}
export async function compressImage(file) {
  validateImage(file);const url=URL.createObjectURL(file),image=new Image();
  try{image.src=url;try{await image.decode();}catch{throw Error('No se pudo abrir la imagen. Probá con otro JPG, PNG o WEBP.');}return await compressFrame(image,image.naturalWidth,image.naturalHeight);}
  finally{image.src='';URL.revokeObjectURL(url);}
}
export function blobDataURL(blob) {return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(Error('No se pudo leer la imagen.'));reader.readAsDataURL(blob);});}
