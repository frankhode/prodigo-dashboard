/* Wiki client: reads inventory, writes only research RPC and private research media. */
(function(root){
'use strict';
const base='https://wgtircsltokentekqgdq.supabase.co',key='sb_publishable_IiOilYnrWkqTHhvZSLeU_w_F2WS54gi';
const fields=root.ProdigoObjectSearch.fields;
function create(fetcher=fetch){
 let accountId=null;const shared=root.ProdigoSession;let session=null,refreshing=null,generation=0,member=null;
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
  async ensureThumbnail(path){
   const p=root.ProdigoThumbnails.pathFor(path);if(!p)throw Error('Ruta de foto incompatible');
   const target='/storage/v1/object/authenticated/inventory-thumbnails/'+storagePath(p);
   try{await read(target,{blob:true});return 'existing'}catch(e){if(![400,404].includes(e.status))throw e;}
   const original=await this.photo(path),blob=await root.ProdigoThumbnails.resize(original);
   try{await read('/storage/v1/object/inventory-thumbnails/'+storagePath(p),{method:'POST',body:blob,contentType:'image/webp'});}catch(e){if(![400,409].includes(e.status))throw e;}
   const verified=await read(target,{blob:true});if(verified.type!=='image/webp'||verified.size>15360)throw Error('Miniatura no válida');
   return 'created';
  },
  async resume(){if(!shared)return null;const m=await shared.resume();if(m){accountId=m.user_id;member=m;}return m},
  async login(username,password){if(shared){const m=await shared.login(username,password);accountId=m.user_id;member=m;return m}generation++;session=null;const identity=username.trim();try{const s=identity.includes('@')?await request('/auth/v1/token?grant_type=password',{method:'POST',body:{email:identity,password}}):await request('/functions/v1/super-responder',{method:'POST',body:{username:identity,password}});accept(s);const user=await read('/auth/v1/user');const members=await read('/rest/v1/inventory_members?'+new URLSearchParams({select:'user_id,display_name',user_id:'eq.'+user.id,limit:'1'}));if(!members?.length)throw Error('Tu cuenta no está habilitada en el inventario.');member=members[0];return member}catch(e){session=null;throw e}},
  async inventory(){const rows=[];for(let offset=0;;offset+=200){const page=await read('/rest/v1/inventory_items?'+new URLSearchParams({select:fields,order:'number.asc',limit:'200',offset:String(offset)}));if(!Array.isArray(page))throw Error('Respuesta de inventario inválida.');rows.push(...page);if(rows.length>25000)throw Error('El inventario excede el límite de este laboratorio.');if(page.length<200)return rows}},
  async photo(path){if(typeof path!=='string'||!path||path.split('/').some(p=>!p||p==='.'||p==='..'))throw Error('Ruta de imagen inválida.');return read('/storage/v1/object/authenticated/inventory-photos/'+path.split('/').map(encodeURIComponent).join('/'),{blob:true})},
  async texts(){return rows('research_texts','*','updated_at.desc,id.asc')},
  async links(){return rows('research_links','*','id.asc')},
  async save(id,revision,document,links){return read('/rest/v1/rpc/save_research_text',{method:'POST',body:{p_id:id,p_revision:revision,p_document:document,p_links:links}})},
  async upload(file){if(!member)throw Error('Ingresá primero.');const extensions={'image/webp':'webp','image/jpeg':'jpg','image/png':'png'},ext=extensions[file.type];if(!ext||file.size>8388608)throw Error('Usá JPG, PNG o WEBP de hasta 8 MB.');const path=member.user_id+'/'+crypto.randomUUID()+'.'+ext;await read('/storage/v1/object/research-media/'+path,{method:'POST',body:file,contentType:file.type});return path},
  async uploadPdf(file,id){
   if(!member)throw Error('Ingresá primero.');
   if(!file||file.size<5||file.size>10485760||!/^[0-9a-f-]{36}$/.test(id)||(!/\.pdf$/i.test(file.name)&&file.type!=='application/pdf'))throw Error('Seleccioná un PDF de hasta 10 MB.');
   const bytes=new Uint8Array(await file.arrayBuffer());
   if(String.fromCharCode(...bytes.slice(0,5))!=='%PDF-')throw Error('El archivo no es un PDF válido.');
   const path=member.user_id+'/'+id+'.pdf',target='/storage/v1/object/research-pdfs/'+storagePath(path);
   try{await read(target,{method:'POST',body:file,contentType:'application/pdf'})}
   catch(e){if(![400,409].includes(e.status))throw e;const old=new Uint8Array(await (await this.researchPdf(path)).arrayBuffer());if(old.length!==bytes.length||old.some((b,i)=>b!==bytes[i]))throw Error('Ya existe un PDF diferente para este TX.');}
   return {path,name:file.name.slice(0,255)};
  },
  async researchPdf(path){if(!/^[0-9a-f-]{36}\/[0-9a-f-]{36}\.pdf$/.test(path))throw Error('Ruta PDF inválida.');return read('/storage/v1/object/authenticated/research-pdfs/'+storagePath(path),{blob:true})},
  async researchPhoto(path){if(!/^[0-9a-f-]{36}\/[0-9a-f-]{36}\.(webp|jpg|png)$/.test(path))throw Error('Ruta inválida.');return read('/storage/v1/object/authenticated/research-media/'+path,{blob:true})},
  close(){thumbClient?.clear();generation++;session=null;member=null;accountId=null}
 };
}
const makeNodes=root.ProdigoObjectSearch.makeNodes;
root.ProdigoWiki={create,makeNodes};
})(globalThis);
