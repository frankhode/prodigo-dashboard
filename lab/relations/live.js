/* Read-only experimental client. No inventory/editorial RPCs or data writes. */
(function(root){
'use strict';
const base='https://wgtircsltokentekqgdq.supabase.co',key='sb_publishable_IiOilYnrWkqTHhvZSLeU_w_F2WS54gi';
const fields=root.ProdigoObjectSearch.fields;
function create(fetcher=fetch){
 let accountId=null;const shared=root.ProdigoSession;let session=null,refreshing=null,generation=0;
 async function request(path,{method='GET',body,token,blob=false,contentType}={}){
  const r=await fetcher(base+path,{method,cache:'no-store',credentials:'omit',headers:{apikey:key,...(token?{Authorization:'Bearer '+token}:{}),...(body?{'Content-Type':contentType||'application/json'}:{})},...(body?{body:contentType?body:JSON.stringify(body)}:{})});
  if(r.ok&&blob)return r.blob();
  const value=await r.json().catch(()=>null);
  if(!r.ok){const e=Error(value?.message||value?.msg||value?.error_description||'No se pudo consultar Pródigo.');e.status=r.status;e.code=value?.code;throw e}return value;
 }
 function accept(s){if(!s?.access_token||!s?.refresh_token)throw Error('Sesión inválida.');session={...s,expires_at:s.expires_at||Math.floor(Date.now()/1000)+(s.expires_in||0)}}
 async function refresh(){if(!session?.refresh_token)throw Error('Ingresá nuevamente.');if(!refreshing){const g=generation;refreshing=request('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:{refresh_token:session.refresh_token}}).then(s=>{if(g!==generation)throw Error('Sesión cerrada.');accept(s)}).finally(()=>refreshing=null)}return refreshing}
 async function read(path,opts={}){
  if(shared){const token=await shared.session();if(!token||accountId&&token.user?.id!==accountId)throw Error('La sesión cambió. Volvé al dashboard.');try{return await request(path,{...opts,token:token.access_token})}catch(e){if(e.status!==401)throw e;const fresh=await shared.session(token.access_token);if(!fresh||accountId&&fresh.user?.id!==accountId)throw Error('La sesión cambió. Volvé al dashboard.');return request(path,{...opts,token:fresh.access_token})}}
  if(!session)throw Error('Ingresá para continuar.');if(session.expires_at<Date.now()/1000+60)await refresh();
  try{return await request(path,{...opts,token:session.access_token})}catch(e){if(e.status!==401)throw e;await refresh();return request(path,{...opts,token:session.access_token})}
 }
 async function rows(table,select,order){const all=[];for(let offset=0;;offset+=200){const p=await read('/rest/v1/'+table+'?'+new URLSearchParams({select,order,limit:'200',offset:String(offset)}));if(!Array.isArray(p))throw Error('Respuesta inválida.');all.push(...p);if(p.length<200)return all}}
 const storagePath=p=>p.split('/').map(encodeURIComponent).join('/');
 const thumbClient=root.ProdigoThumbnails?.create({
  readThumb:p=>read('/storage/v1/object/authenticated/inventory-thumbnails/'+storagePath(p),{blob:true}),
  readOriginal:p=>read('/storage/v1/object/authenticated/inventory-photos/'+storagePath(p),{blob:true}),
  writeThumb:(p,b)=>read('/storage/v1/object/inventory-thumbnails/'+storagePath(p),{method:'POST',body:b,contentType:'image/webp'})
 });
 return {
  async thumbnail(path){return thumbClient?thumbClient.get(path):this.photo(path)},
  async resume(){if(!shared)return null;const m=await shared.resume();if(m){accountId=m.user_id;}return m},
  async login(username,password){if(shared){const m=await shared.login(username,password);accountId=m.user_id;return m}generation++;session=null;const identity=username.trim();try{const s=identity.includes('@')?await request('/auth/v1/token?grant_type=password',{method:'POST',body:{email:identity,password}}):await request('/functions/v1/super-responder',{method:'POST',body:{username:identity,password}});accept(s);const user=await read('/auth/v1/user');const members=await read('/rest/v1/inventory_members?'+new URLSearchParams({select:'user_id,display_name',user_id:'eq.'+user.id,limit:'1'}));if(!members?.length)throw Error('Tu cuenta no está habilitada en el inventario.');return members[0]}catch(e){session=null;throw e}},
  async inventory(){const rows=[];for(let offset=0;;offset+=200){const page=await read('/rest/v1/inventory_items?'+new URLSearchParams({select:fields,order:'number.asc',limit:'200',offset:String(offset)}));if(!Array.isArray(page))throw Error('Respuesta de inventario inválida.');rows.push(...page);if(rows.length>25000)throw Error('El inventario excede el límite de este laboratorio.');if(page.length<200)return rows}},
  async photo(path){if(typeof path!=='string'||!path||path.split('/').some(p=>!p||p==='.'||p==='..'))throw Error('Ruta de imagen inválida.');return read('/storage/v1/object/authenticated/inventory-photos/'+path.split('/').map(encodeURIComponent).join('/'),{blob:true})},
  async texts(){return rows('research_texts','id,code,title,kind,author,body,sources,historical_date,images,revision','code.asc')},
  async links(){return rows('research_links','id,text_id,object_code,related_text_id,relation,note','id.asc')},
  async itemRelations(){return rows('inventory_item_relations','source_id,target_id,relation','source_id.asc,target_id.asc,relation.asc')},
  async machineDocuments(){return rows('machine_catalog_records','inventory_code,documents:payload->documents','inventory_code.asc')},
  async researchPhoto(path){if(!/^[0-9a-f-]{36}\/[0-9a-f-]{36}\.(webp|jpg|png)$/.test(path))throw Error('Ruta inválida.');return read('/storage/v1/object/authenticated/research-media/'+path,{blob:true})},
  close(){thumbClient?.clear();generation++;session=null;accountId=null}
 };
}
const makeNodes=rows=>root.ProdigoObjectSearch.makeNodes(rows,{includeExternal:true});
root.ProdigoLabLive={create,makeNodes};
})(globalThis);

