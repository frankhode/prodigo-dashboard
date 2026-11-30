import {test} from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {createImagePicker} from '../js/image-picker.js';
test('picker supports URL, cancellation, library selection, upload errors, and successful reduced upload',async()=>{
 const dom=new JSDOM('<body></body>',{url:'https://frankhode.github.io/prodigo-dashboard/editor/'});const win=dom.window;globalThis.document=win.document;
 win.HTMLDialogElement.prototype.showModal=function(){this.open=true};win.HTMLDialogElement.prototype.close=function(){this.open=false;this.dispatchEvent(new win.Event('close'));};
 let uploads=0,failUpload=false,prepared=0;const reduced=new Blob(['reduced'],{type:'image/webp'});const entry={id:'library-p1',path:'private/p1.jpg',source:'inventory',title:'P000001 · Underwood',detail:'Principal',alt:'Máquina Underwood',caption:'',search:'p000001 underwood'};
 const picker=createImagePicker({service:{signedIn:true,upload:async blob=>{assert.equal(blob,reduced);uploads++;if(failUpload)throw Error('Falló la carga');return 'https://example.com/editorial/public-copy.webp';}},library:{load:async()=>[entry],preview:async()=> 'https://example.com/temporary?token=private',prepare:async image=>{assert.equal(image,entry);prepared++;return reduced;},clear(){}},compress:async()=>reduced});
 const node=picker.element,$=id=>node.querySelector('#media-'+id);const tick=()=>new Promise(resolve=>setImmediate(resolve));
 let choice=picker.open();$('url').value='javascript:alert(1)';$('insert').click();assert.equal(node.open,true);assert.match(node.querySelector('[role=alert]').textContent,/URL válida/);
 $('url').value='https://example.com/photo.jpg';$('alt').value='Descripción';$('insert').click();assert.deepEqual(await choice,{url:'https://example.com/photo.jpg',alt:'Descripción',caption:''});assert.equal(uploads,0);
 choice=picker.open();node.querySelector('[data-close]').click();assert.equal(await choice,null);assert.equal(uploads,0);
 choice=picker.open({}, {mode:'library'});await tick();assert.equal(node.querySelectorAll('.media-card').length,1);$('search').value='olivetti';$('search').dispatchEvent(new win.Event('input'));assert.equal(node.querySelectorAll('.media-card').length,0);$('search').value='underwood';$('search').dispatchEvent(new win.Event('input'));
 node.querySelector('.media-card').click();await tick();failUpload=true;$('insert').click();await tick();assert.equal(node.open,true);assert.match(node.querySelector('[role=alert]').textContent,/Falló/);failUpload=false;$('insert').click();const result=await choice;assert.equal(result.url,'https://example.com/editorial/public-copy.webp');assert.doesNotMatch(result.url,/token=private/);assert.equal(prepared,2);
 const originalCreate=URL.createObjectURL,originalRevoke=URL.revokeObjectURL;URL.createObjectURL=()=> 'blob:sample';URL.revokeObjectURL=()=>{};
 choice=picker.open({}, {mode:'upload'});Object.defineProperty($('file'),'files',{value:[new win.File(['photo'],'imagen.jpg',{type:'image/jpeg'})],configurable:true});$('file').dispatchEvent(new win.Event('change'));$('insert').click();assert.equal((await choice).url,'https://example.com/editorial/public-copy.webp');
 URL.createObjectURL=originalCreate;URL.revokeObjectURL=originalRevoke;dom.window.close();
});
