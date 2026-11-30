import {test} from 'node:test';
import assert from 'node:assert/strict';
test('existing member permissions fetch inventory, full gallery and machine payloads; preview signing never becomes a saved URL',async()=>{
 globalThis.sessionStorage={getItem:()=>JSON.stringify({access_token:'test-member-token',refresh_token:'test-refresh',expires_at:Date.now()/1000+3600,user:{id:'test-user'}}),setItem(){},removeItem(){}};
 const requests=[];
 globalThis.fetch=async(url,options)=>{
  requests.push({url,options});assert.equal(options.headers.Authorization,'Bearer test-member-token');
  const path=new URL(url).pathname;
  if(path.includes('/object/sign/'))return Response.json({signedURL:'/object/sign/inventory-photos/user/id/photo.jpg?token=temporary'});
  if(path.includes('/object/authenticated/'))return new Response(new Blob(['original'],{type:'image/jpeg'}));
  if(path.endsWith('/inventory_items'))return Response.json([{id:'id',code:'P000001',photo_path:'user/id/photo.jpg',extra_photos:['user/id/reverse.jpg']}]);
  if(path.endsWith('/machine_catalog_records'))return Response.json([{inventory_code:'P000001',payload:{images:[]}}]);
  if(path.includes('/storage/v1/object/editorial-media/')){assert.equal(options.headers['Content-Type'],'image/webp');return Response.json({Key:'uploaded'});}
  throw Error('Unexpected request '+url);
 };
 const {api}=await import('../js/editorial-api.js');
 assert.equal((await api.inventoryMedia())[0].extra_photos.length,1);assert.equal((await api.machineMedia())[0].inventory_code,'P000001');
 assert.equal(await api.inventoryPhotoURL('user/id/photo.jpg'),'https://wgtircsltokentekqgdq.supabase.co/storage/v1/object/sign/inventory-photos/user/id/photo.jpg?token=temporary');
 const blob=await api.inventoryPhotoBlob('user/id/photo.jpg');assert.equal(blob.type,'image/jpeg');
 const stable=await api.upload(new Blob(['reduced'],{type:'image/webp'}));assert.match(stable,/\/storage\/v1\/object\/public\/editorial-media\/test-user\/.*\.webp$/);assert.doesNotMatch(stable,/token=/);
 await assert.rejects(()=>api.inventoryPhotoBlob('../secret.jpg'),/ruta/);
 assert.equal(requests.filter(r=>r.options.method==='POST'&&!r.url.includes('/sign/')).length,1);
});
