/* Read-only experimental client. No inventory/editorial RPCs or data writes. */
(function(root){
'use strict';
const base='https://wgtircsltokentekqgdq.supabase.co',key='sb_publishable_IiOilYnrWkqTHhvZSLeU_w_F2WS54gi';
const fields='id,number,code,category,brand,model,manufacture_date,type,notes,guided_details,photo_path';
function create(fetcher=fetch){
 let session=null,refreshing=null,generation=0;
 async function request(path,{method='GET',body,token,blob=false}={}){
  const r=await fetcher(base+path,{method,cache:'no-store',credentials:'omit',headers:{apikey:key,...(token?{Authorization:'Bearer '+token}:{}),...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{})});
  if(r.ok&&blob)return r.blob();
  const value=await r.json().catch(()=>null);
  if(!r.ok){const e=Error(value?.message||value?.msg||value?.error_description||'No se pudo consultar Pródigo.');e.status=r.status;throw e}return value;
 }
 function accept(s){if(!s?.access_token||!s?.refresh_token)throw Error('Sesión inválida.');session={...s,expires_at:s.expires_at||Math.floor(Date.now()/1000)+(s.expires_in||0)}}
 async function refresh(){if(!session?.refresh_token)throw Error('Ingresá nuevamente.');if(!refreshing){const g=generation;refreshing=request('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:{refresh_token:session.refresh_token}}).then(s=>{if(g!==generation)throw Error('Sesión cerrada.');accept(s)}).finally(()=>refreshing=null)}return refreshing}
 async function read(path,opts={}){
  if(!session)throw Error('Ingresá para continuar.');if(session.expires_at<Date.now()/1000+60)await refresh();
  try{return await request(path,{...opts,token:session.access_token})}catch(e){if(e.status!==401)throw e;await refresh();return request(path,{...opts,token:session.access_token})}
 }
 return {
  async login(username,password){generation++;session=null;const identity=username.trim();try{const s=identity.includes('@')?await request('/auth/v1/token?grant_type=password',{method:'POST',body:{email:identity,password}}):await request('/functions/v1/super-responder',{method:'POST',body:{username:identity,password}});accept(s);const user=await read('/auth/v1/user');const members=await read('/rest/v1/inventory_members?'+new URLSearchParams({select:'user_id,display_name',user_id:'eq.'+user.id,limit:'1'}));if(!members?.length)throw Error('Tu cuenta no está habilitada en el inventario.');return members[0]}catch(e){session=null;throw e}},
  async inventory(){const rows=[];for(let offset=0;;offset+=200){const page=await read('/rest/v1/inventory_items?'+new URLSearchParams({select:fields,order:'number.asc',limit:'200',offset:String(offset)}));if(!Array.isArray(page))throw Error('Respuesta de inventario inválida.');rows.push(...page);if(rows.length>25000)throw Error('El inventario excede el límite de este laboratorio.');if(page.length<200)return rows}},
  async photo(path){if(typeof path!=='string'||!path||path.split('/').some(p=>!p||p==='.'||p==='..'))throw Error('Ruta de imagen inválida.');return read('/storage/v1/object/authenticated/inventory-photos/'+path.split('/').map(encodeURIComponent).join('/'),{blob:true})},
  close(){generation++;session=null}
 };
}
function makeNodes(rows){
 return rows.filter(r=>/^P\d{6}$/.test(r.code)).map(r=>{
 const f=r.guided_details?.fields||{},name=['Título','Título o descripción','Nombre del objeto','Tema o retratado','Lugar o tema','Título o tema','Producto o servicio','Tema'].map(k=>f[k]).find(v=>typeof v==='string'&&v.trim());
 const title=[r.brand,r.model,f['Versión'],name].filter(v=>typeof v==='string'&&v.trim()).join(' · ')||r.category||r.code;
 return {id:r.code,kind:'object',title,type:String(r.category||'Objeto'),historicalDate:String(r.manufacture_date||f.Fecha||f['Año']||''),catalogSearch:JSON.stringify([r.code,r.category,r.brand,r.model,r.type,r.manufacture_date,r.notes,f]),catalogDetails:[r.type,r.notes].filter(Boolean).join(' · ')};
 });
}
root.ProdigoLabLive={create,makeNodes};
})(globalThis);
