import {test} from 'node:test';
import assert from 'node:assert/strict';
import {inventoryEntries,machineEntries,photoEntries,editorialEntries,createMediaLibrary,searchable} from '../js/media-library.js';
test('library includes all inventory photos, machine extras, front/reverse photos and editorial covers',()=>{
 const inv=inventoryEntries([{id:'id',code:'P001234',category:'Máquina',brand:'Olivetti',notes:'Número privado',photo_path:'user/id/one.jpg',extra_photos:['user/id/one.jpg','user/id/two.jpg']}]);
 assert.equal(inv.length,2);assert.ok(inv[0].search.includes('numero privado'));assert.doesNotMatch(inv[0].alt,/privado/);assert.equal(inv[1].detail,'Máquina · Imagen 2');
 const machines=machineEntries([{inventory_code:'P000001',payload:{brand:'Underwood',images:[{id:'a',src:'data:image/webp;base64,YQ==',view:'Reverso'},{src:'javascript:alert(1)'},{src:'data:image/svg+xml;base64,YQ=='}]}}]);assert.equal(machines.length,1);assert.match(machines[0].alt,/Reverso/);
 const photos=photoEntries({id:'bixio',name:'F. Bixio y Cía.',images:{a:{id:'a',relative:'img001.tif',record:{side:'Reverso',number:'123',author:'Bixio'},media:{src:'media/bixio/a-b.webp',thumb:'media/bixio/a-b-thumb.webp'}},b:{id:'b',omitted:true,media:{src:'media/bixio/b.webp'}},c:{id:'c',media:{src:'https://example.com/private.webp'}}}});assert.equal(photos.length,1);assert.equal(photos[0].url,'https://raw.githubusercontent.com/frankhode/prodigo-catalogador/main/media/bixio/a-b.webp');assert.match(photos[0].search,/reverso/);
 const existing=editorialEntries([{document:{title:'Nota',cover:'https://example.com/a.webp',blocks:[{img:'https://example.com/a.webp'},{img:'https://example.com/b.webp',caption:'Epígrafe'}]}}]);assert.equal(existing.length,2);assert.equal(existing[1].caption,'Epígrafe');assert.equal(searchable('Máquina'),'maquina');
});
test('authenticated library reuses short-lived previews only in the picker, not the saved image',async()=>{
 let requests=0;const service={inventoryMedia:async()=>[{id:'x',code:'P000001',photo_path:'u/id/a.jpg'}],inventoryPhotoURL:async path=>{requests++;return 'https://example.com/signed?token=temporary';}};
 const library=createMediaLibrary(service);const entries=await library.load('inventory');assert.equal(entries.length,1);
 assert.equal(await library.preview(entries[0]),'https://example.com/signed?token=temporary');await library.preview(entries[0]);assert.equal(requests,1);assert.equal(entries[0].url,undefined);assert.equal(entries[0].path,'u/id/a.jpg');
});

test('photo picker reads full collections for a signed-in member, including draft image views',async()=>{
 const source={id:'bixio',name:'Bixio',images:{a:{id:'a',status:'draft',relative:'draft.tif',record:{},media:{src:'supabase/bixio/00000000-0000-0000-0000-000000000001.webp'}}}};
 const library=createMediaLibrary({signedIn:true,photoMedia:async()=>[source]},async()=>{throw Error('Anonymous reads are unnecessary')});
 const entries=await library.load('photographs');assert.equal(entries.length,1);assert.match(entries[0].url,/storage\/v1\/object\/public\/photo-catalog-media/);
});
