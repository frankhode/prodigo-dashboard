import {api} from './editorial-api.js';
import {safeURL} from './editorial-content.js';
import {compressImage} from './image-processing.js';
export const PHOTO_CATALOG='https://frankhode.github.io/prodigo-catalogador/';
export const mediaSources=[['inventory','Inventario general'],['machines','Catalogador de máquinas'],['photographs','Colecciones fotográficas'],['editorial','Estudio editorial']];
export function searchable(value){
  if(value==null)return '';
  const text=typeof value==='object'?Object.entries(value).filter(([key])=>!['src','thumb','images','documents','inventorySource'].includes(key)).map(([,v])=>searchable(v)).join(' '):String(value);
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
}
export function inventoryEntries(rows){
  return rows.flatMap(row=>[...new Set([row.photo_path,...(row.extra_photos||[])].filter(Boolean))].map((path,index)=>({id:'inventory:'+row.id+':'+path,source:'inventory',path,title:[row.code,row.brand,row.model].filter(Boolean).join(' · ')||row.category,detail:[row.category,row.manufacture_date,index?'Imagen '+(index+1):'Principal'].filter(Boolean).join(' · '),alt:[row.category,row.brand,row.model].filter(Boolean).join(' '),caption:'',search:searchable(row)})));
}
function rasterSource(value){return safeURL(value)||(/^data:image\/(?:jpeg|png|webp);base64,[a-z0-9+/=\s]+$/i.test(value||'')?value:'');}
export function machineEntries(rows){
  return rows.flatMap(row=>{const record=row.payload||{};return(record.images||[]).flatMap((image,index)=>{const url=rasterSource(image.src);if(!url)return [];return[{id:'machine:'+row.inventory_code+':'+(image.id||index),source:'machines',url,thumb:rasterSource(image.thumb)||url,title:[row.inventory_code,record.brand,record.model].filter(Boolean).join(' · '),detail:[image.view,image.name].filter(Boolean).join(' · '),alt:[record.brand,record.model,image.view].filter(Boolean).join(' '),caption:image.caption||'',search:searchable([row.inventory_code,record,image.name,image.view,image.caption])}];});});
}
export function photoEntries(collection){
  return Object.values(collection.images||{}).flatMap(image=>{
    if(image.withdrawn||image.omitted||['withdrawn','omitted','removed'].includes(image.status)||!image.media?.src)return [];
    const url=new URL(image.media.src,PHOTO_CATALOG),thumb=new URL(image.media.thumb||image.media.src,PHOTO_CATALOG);
    if(url.origin!==new URL(PHOTO_CATALOG).origin||!url.pathname.startsWith('/prodigo-catalogador/media/'))return [];
    const record=image.record||{};
    return[{id:'photo:'+collection.id+':'+image.id,source:'photographs',url:url.href,thumb:thumb.origin===url.origin?thumb.href:url.href,title:[collection.name,record.number||image.relative].filter(Boolean).join(' · '),detail:[record.side,record.author,record.date].filter(Boolean).join(' · '),alt:[record.kind,record.author,record.date,record.side].filter(Boolean).join(' '),caption:'',search:searchable([collection.name,image.relative,record])}];
  });
}
export function editorialEntries(rows){
  const unique=new Map();
  for(const row of rows){const doc=row.document||{};const pictures=[{img:doc.cover,alt:doc.coverAlt},...(doc.blocks||[])];
    for(const image of pictures){const url=safeURL(image.img);if(!url||unique.has(url))continue;unique.set(url,{id:'editorial:'+url,source:'editorial',url,thumb:url,title:doc.title||'Sin título',detail:image.caption||image.alt||'Imagen editorial',alt:image.alt||'',caption:image.caption||'',search:searchable([doc.title,doc.author,doc.section,image.alt,image.caption])});}
  }
  return [...unique.values()];
}
export async function fetchImageBlob(url){
  const source=rasterSource(url);if(!source)throw Error('La imagen no tiene una dirección válida.');
  let response;
  try{response=await fetch(source,{credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(25000)});}catch{throw Error('No se pudo descargar esta imagen. Probá con otra o subila desde tu equipo.');}
  if(!response.ok)throw Error('No se pudo descargar esta imagen.');
  return response.blob();
}
export function createMediaLibrary(service=api,fetchImpl=fetch){
  const cache=new Map(),previews=new Map(),pendingPreviews=new Map();
  async function json(url){const r=await fetchImpl(url,{cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(25000)});if(!r.ok)throw Error('No se pudo cargar el catalogador fotográfico.');return r.json();}
  return {
    clear(){cache.clear();previews.clear();pendingPreviews.clear();},
    async load(source,{refresh=false}={}){
      if(!refresh&&cache.has(source))return cache.get(source);
      let entries;
      if(source==='inventory')entries=inventoryEntries(await service.inventoryMedia());
      else if(source==='machines')entries=machineEntries(await service.machineMedia());
      else if(source==='editorial')entries=editorialEntries(await service.list());
      else if(source==='photographs'){
        const index=await json(PHOTO_CATALOG+'data/index.json');entries=[];
        for(const collection of index.collections||[]){const url=new URL(collection.path,PHOTO_CATALOG);if(url.origin!==new URL(PHOTO_CATALOG).origin||!url.pathname.startsWith('/prodigo-catalogador/data/collections/'))continue;entries.push(...photoEntries(await json(url.href)));}
      }else throw Error('Fuente de imágenes desconocida.');
      cache.set(source,entries);return entries;
    },
    async preview(entry){
      if(!entry.path)return entry.thumb||entry.url;
      const cached=previews.get(entry.path);if(cached?.until>Date.now())return cached.url;
      if(pendingPreviews.has(entry.path))return pendingPreviews.get(entry.path);
      const pending=service.inventoryPhotoURL(entry.path).then(url=>{previews.set(entry.path,{url,until:Date.now()+45*60000});return url;}).finally(()=>pendingPreviews.delete(entry.path));pendingPreviews.set(entry.path,pending);return pending;
    },
    async prepare(entry){return compressImage(entry.path?await service.inventoryPhotoBlob(entry.path):await fetchImageBlob(entry.url));}
  };
}
