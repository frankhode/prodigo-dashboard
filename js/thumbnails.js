/* Shared private thumbnail cache, keyed by immutable source path. */
(function(root){
'use strict';
const pathFor=p=>typeof p==='string'&&/^[a-f0-9-]{36}\/[a-f0-9-]{36}\/[a-f0-9]{64}\.jpg$/.test(p)?p.replace(/\.jpg$/,'.webp'):null;
async function resize(blob){
 const bitmap=await createImageBitmap(blob),canvas=document.createElement('canvas');
 try{const scale=Math.min(1,256/Math.max(bitmap.width,bitmap.height));canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));
 canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);
 for(const quality of [.78,.65,.50,.35]){const b=await new Promise(r=>canvas.toBlob(r,'image/webp',quality));if(b?.type==='image/webp'&&b.size<=15360)return b;}
 throw Error('No se pudo generar una miniatura WebP de hasta 15 KB');
 }finally{bitmap.close();canvas.width=canvas.height=0}
}
function create({readThumb,readOriginal,writeThumb}){
 const cache=new Map(),queue=[];let running=0;
 function pump(){while(running<4&&queue.length){const j=queue.shift();running++;Promise.resolve().then(j.work).then(j.resolve,j.reject).finally(()=>{running--;pump()})}}
 function get(path){if(cache.has(path))return cache.get(path);const target=pathFor(path);const promise=new Promise((resolve,reject)=>{queue.push({resolve,reject,work:async()=>{
 if(!target)return readOriginal(path);
 try{return await readThumb(target)}catch{}
 const source=await readOriginal(path);let thumbnail;
 try{thumbnail=await resize(source)}catch{return source}
 try{await writeThumb(target,thumbnail)}catch{/* duplicate or unavailable: still display derivative */}
 return thumbnail;
 }});pump()});cache.set(path,promise);promise.catch(()=>cache.delete(path));return promise;}
 return {get,clear(){cache.clear()}};
}
root.ProdigoThumbnails=Object.freeze({pathFor,resize,create});
})(globalThis);
