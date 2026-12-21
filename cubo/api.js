/* Cubos privados: autenticación compartida de Pródigo, solo lectura de inventario/TX. */
(function(root){
'use strict';
const base='https://wgtircsltokentekqgdq.supabase.co',key='sb_publishable_IiOilYnrWkqTHhvZSLeU_w_F2WS54gi';
const positions=['front','right','back','left','top','bottom'];
const uuid=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const blankFaces=()=>Object.fromEntries(positions.map(p=>[p,{kind:'blank',title:''}]));
function create(fetcher=fetch,session=root.ProdigoSession){
 let account=null;
 async function request(path,{method='GET',body,token,blob=false,representation=false}={}){
  const r=await fetcher(base+path,{method,cache:'no-store',credentials:'omit',headers:{apikey:key,Authorization:'Bearer '+token,...(body!==undefined?{'Content-Type':'application/json'}:{}),...(representation?{Prefer:'return=representation'}:{})},...(body!==undefined?{body:JSON.stringify(body)}:{})});
  if(r.ok&&blob)return r.blob();
  const value=await r.json().catch(()=>null);
  if(!r.ok){const err=Error(value?.message||'No se pudo consultar Pródigo.');err.status=r.status;throw err;}
  return value;
 }
 async function read(path,options={}){
  if(!account)throw Error('Ingresá a Pródigo.');
  const s=await session.session();
  if(!s||s.user?.id!==account.user_id)throw Error('La sesión cambió. Volvé al dashboard.');
  try{return await request(path,{...options,token:s.access_token})}
  catch(err){if(err.status!==401)throw err;const fresh=await session.session(s.access_token);if(!fresh||fresh.user?.id!==account.user_id)throw Error('La sesión cambió. Volvé al dashboard.');return request(path,{...options,token:fresh.access_token});}
 }
 const path=(table,params)=>'/rest/v1/'+table+'?'+new URLSearchParams(params);
 async function all(table,fields,order){
  const rows=[];for(let offset=0;offset<25000;offset+=300){const page=await read(path(table,{select:fields,order,limit:'300',offset:String(offset)}));if(!Array.isArray(page))throw Error('Respuesta inválida.');rows.push(...page);if(page.length<300)return rows}throw Error('El inventario supera el límite de esta consulta.');
 }
 const checkId=id=>{if(!uuid.test(id))throw Error('Identificador inválido.');return id};
 async function storage(bucket,file){if(typeof file!=='string'||!file||file.split('/').some(x=>!x||x==='.'||x==='..'))throw Error('Ruta de imagen inválida.');return read('/storage/v1/object/authenticated/'+bucket+'/'+file.split('/').map(encodeURIComponent).join('/'),{blob:true});}
 return {
  async resume(){account=await session.resume();return account},
  async login(identity,password){account=await session.login(identity,password);return account},
  async list(){return all('visualizer_cubes','id,name,revision,updated_at','name.asc,id.asc')},
  async cube(id){const rows=await read(path('visualizer_cubes',{select:'id,name,faces,revision,updated_at',id:'eq.'+checkId(id),limit:'1'}));if(!rows?.length)throw Error('No se encontró el cubo.');return rows[0]},
  async newCube(name){const faces=blankFaces();faces.front={kind:'cover',title:name,body:''};const rows=await read(path('visualizer_cubes',{select:'id,name,faces,revision,updated_at'}),{method:'POST',body:{name,faces,updated_by:account.user_id},representation:true});if(!rows?.length)throw Error('No se pudo crear el cubo.');return rows[0]},
  async save(cube,faces){const rows=await read(path('visualizer_cubes',{select:'id,name,faces,revision,updated_at',id:'eq.'+checkId(cube.id),revision:'eq.'+cube.revision}),{method:'PATCH',body:{faces,revision:cube.revision+1,updated_by:account.user_id,updated_at:new Date().toISOString()},representation:true});if(!rows?.length)throw Error('Otra persona modificó el cubo. Cerrá la edición y volvé a abrirlo antes de guardar.');return rows[0]},
  async inventory(){return all('inventory_items',root.ProdigoObjectSearch.fields+',current_code','number.asc,id.asc')},
  async texts(){return all('research_texts','id,code,title,kind','code.asc')},
  async text(id){const rows=await read(path('research_texts',{select:'id,code,title,body',id:'eq.'+checkId(id),limit:'1'}));return rows?.[0]||null},
  async photo(file,thumbnail=false){
   if(thumbnail&&/^[a-f0-9-]{36}\/[a-f0-9-]{36}\/[a-f0-9]{64}\.jpg$/i.test(file)){
    try{return await storage('inventory-thumbnails',file.replace(/\.jpg$/i,'.webp'))}catch(e){if(![400,404].includes(e.status))throw e;}
   }
   return storage('inventory-photos',file);
  }
 };
}
root.ProdigoCubes=Object.freeze({create,blankFaces});
})(globalThis);
