import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {JSDOM} from 'jsdom';

const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
const source=await readFile(new URL('../app.js',import.meta.url),'utf8');
const key='prodigo-hub-apps-v2';
function open(saved={}){
 const dom=new JSDOM(html,{url:'https://frankhode.github.io/prodigo-dashboard/',runScripts:'outside-only'});
 const w=dom.window;w.matchMedia=()=>({matches:false,addEventListener(){}});
 w.HTMLDialogElement.prototype.showModal=function(){this.open=true;};
 w.HTMLDialogElement.prototype.close=function(){this.open=false;};
 for(const [k,v] of Object.entries(saved))w.localStorage.setItem(k,JSON.stringify(v));
 w.eval(source);return dom;
}
function card(w,title){return [...w.document.querySelectorAll('.card')].find(el=>el.querySelector('h3').textContent===title);}
function edit(w){w.document.getElementById('settings').click();}
function submit(w){w.document.getElementById('config-form').dispatchEvent(new w.Event('submit',{cancelable:true,bubbles:true}));}
function set(w,id,value){w.document.getElementById(id).value=value;}

test('requested defaults put three cataloging apps in heritage and the viewer in content; store stays pending',()=>{
 const dom=open({'prodigo-hub-urls-v1':{tienda:'http://localhost/old-shop/'}});const w=dom.window;
 assert.equal(card(w,'Inventario general').querySelector('p').textContent,'Registrar/editar/gestionar objetos y sus campos básicos');
 assert.equal(card(w,'Máquinas de escribir').querySelector('p').textContent,'Catalogar las máquinas en detalle y sus documentos relacionados.');
 assert.deepEqual([...w.document.querySelectorAll('.app-group')].map(el=>el.querySelectorAll('.card').length),[3,4]);
 assert.equal(card(w,'Colecciones fotográficas').closest('section').querySelector('h2').textContent,'Contenidos y tienda');
 assert.equal(card(w,'Tienda').querySelector('.pending-status').textContent,'Pendiente de implementación');
 assert.equal(card(w,'Tienda').querySelector('.open-app'),null);
 assert.ok(!w.document.querySelector('a[href*="localhost"],a[href*="tienda-prodigo"]'));
 dom.window.close();
});
test('custom names, descriptions, sections, labels and URLs survive reload and preserve favorites',()=>{
 let dom=open({'prodigo-hub-favorites-v1':['inventario']});let w=dom.window;edit(w);
 set(w,'title-inventario','Inventario de objetos');set(w,'description-inventario','Registrar y editar el patrimonio');set(w,'group-inventario','contenidos');set(w,'kind-inventario','Objetos');set(w,'url-inventario','https://example.com/inventario/');submit(w);
 const settings=JSON.parse(w.localStorage.getItem(key));assert.equal(w.document.getElementById('config').open,false);
 assert.equal(card(w,'Inventario de objetos').querySelector('a').href,'https://example.com/inventario/');
 assert.equal(card(w,'Inventario de objetos').closest('section').querySelector('h2').textContent,'Contenidos y tienda');
 assert.deepEqual(JSON.parse(w.localStorage.getItem('prodigo-hub-favorites-v1')),['inventario']);dom.window.close();
 dom=open({[key]:settings,'prodigo-hub-favorites-v1':['inventario']});w=dom.window;
 assert.equal(card(w,'Inventario de objetos').querySelector('p').textContent,'Registrar y editar el patrimonio');
 assert.equal(card(w,'Inventario de objetos').querySelector('.card-kind').textContent,'Objetos');
 assert.equal(card(w,'Inventario de objetos').querySelector('.favorite').getAttribute('aria-pressed'),'true');dom.window.close();
});
test('pending status disables the link and changing back to available restores it',()=>{
 const dom=open();const w=dom.window;edit(w);set(w,'status-maquinas','pending');w.document.getElementById('status-maquinas').dispatchEvent(new w.Event('change'));
 assert.equal(w.document.getElementById('url-maquinas').disabled,true);submit(w);assert.equal(card(w,'Máquinas de escribir').querySelector('a'),null);
 edit(w);set(w,'status-maquinas','active');submit(w);assert.equal(card(w,'Máquinas de escribir').querySelector('a').href,'https://frankhode.github.io/prodigo-catalogador-maquinas/');dom.window.close();
});
test('cancel discards edits and restore clears old links while preserving favorites',()=>{
 const dom=open({'prodigo-hub-urls-v1':{inventario:'https://example.com/custom/'},'prodigo-hub-favorites-v1':['inventario']});const w=dom.window;edit(w);set(w,'title-inventario','Sin guardar');w.document.getElementById('close-config').click();
 assert.ok(card(w,'Inventario general'));edit(w);assert.equal(w.document.getElementById('title-inventario').value,'Inventario general');
 w.document.getElementById('restore').click();submit(w);assert.equal(card(w,'Inventario general').querySelector('a').href,'https://frankhode.github.io/Prodigo_inventario/');
 assert.equal(w.localStorage.getItem('prodigo-hub-urls-v1'),null);assert.deepEqual(JSON.parse(w.localStorage.getItem('prodigo-hub-favorites-v1')),['inventario']);dom.window.close();
});
test('unsafe links are rejected, corrupt preferences fall back safely, and custom text stays literal',()=>{
 const dom=open({[key]:{inventario:{title:'<img src=x onerror=alert(1)>',url:'javascript:alert(1)',group:'invalid',status:'invalid'},maquinas:null}});const w=dom.window;
 const c=card(w,'<img src=x onerror=alert(1)>');assert.ok(c);assert.equal(c.querySelector('img'),null);assert.equal(c.querySelector('a').href,'https://frankhode.github.io/Prodigo_inventario/');
 edit(w);set(w,'url-inventario','https://user:password@example.com/');submit(w);assert.equal(w.document.getElementById('config').open,true);assert.match(w.document.getElementById('config-error').textContent,/sin credenciales/);assert.equal(w.document.getElementById('url-inventario').closest('details').open,true);dom.window.close();
});
