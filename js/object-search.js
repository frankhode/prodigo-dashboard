/* Pródigo: contrato común de búsqueda de objetos vigentes. Sin datos ni credenciales. */
(function(root){
'use strict';
const fields='id,number,code,category,brand,model,manufacture_date,type,original_number,notes,guided_details,photo_path,extra_photos,revision,destination,catalog_source';
const norm=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const hidden=new Set(['src','thumb','photo_path','extra_photos','photo_crop','primaryImageId','id','created_by','updated_by','revision']);
function values(v){if(Array.isArray(v))return v.map(values).join(' ');if(v&&typeof v==='object')return Object.entries(v).filter(([k])=>!hidden.has(k)).map(([,x])=>values(x)).join(' ');return typeof v==='string'||typeof v==='number'?String(v):''}
function makeNodes(rows,{includeExternal=false}={}){const seen=new Set(),codePattern=includeExternal?/^[PE]\d{6}$/:/^P\d{6}$/;return rows.filter(r=>codePattern.test(r.code)&&!seen.has(r.code)&&seen.add(r.code)).map(r=>{
 const f=r.guided_details?.fields||{},name=['Título','Título o descripción','Nombre del objeto','Tema o retratado','Lugar o tema','Título o tema','Producto o servicio','Tema'].map(k=>f[k]).find(v=>typeof v==='string'&&v.trim());
 const title=[...new Set([r.brand,r.model,f['Versión'],name].filter(v=>typeof v==='string'&&v.trim()))].join(' · ')||r.category||r.code;
 return {id:r.code,kind:'object',title,type:String(r.category||'Objeto'),historicalDate:String(r.manufacture_date||f.Fecha||f['Año']||''),catalogSearch:values([r.code,r.category,r.brand,r.model,r.type,r.manufacture_date,r.original_number,r.notes,r.destination,r.guided_details,r.catalog_source]),catalogDetails:[r.type,r.notes].filter(Boolean).join(' · '),detail:[r.category,r.manufacture_date,r.original_number].filter(Boolean).join(' · ')};
}).sort((a,b)=>a.id.localeCompare(b.id,'es'))}
function matches(value,query){return norm(query).trim().split(/\s+/).filter(Boolean).every(t=>norm(value).includes(t))}
function nodeMatches(n,q){return matches([n.id,n.title,n.type,n.body,n.source,n.historicalDate,n.catalogSearch].join(' '),q)}
root.ProdigoObjectSearch=Object.freeze({fields,makeNodes,matches,nodeMatches});
})(globalThis);

