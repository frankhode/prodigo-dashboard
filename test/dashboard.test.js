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
 assert.deepEqual([...w.document.querySelectorAll('.app-group')].map(el=>el.querySelectorAll('.card').length),[5,8]);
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

function add(w,title){
 w.document.getElementById('add-app').click();
 const details=[...w.document.querySelectorAll('.config-app')].at(-1);const id=details.dataset.app;
 set(w,'title-'+id,title);return id;
}
test('new apps save with existing edits and integrate with search, counters and favorites after reload',()=>{
 let dom=open();let w=dom.window;edit(w);set(w,'title-inventario','Patrimonio general');
 const id=add(w,'Conservación');assert.equal(w.document.getElementById('title-inventario').value,'Patrimonio general');
 set(w,'description-'+id,'Seguimiento de intervenciones');set(w,'group-'+id,'contenidos');set(w,'status-'+id,'active');w.document.getElementById('status-'+id).dispatchEvent(new w.Event('change'));set(w,'url-'+id,'https://example.com/conservacion/');submit(w);
 assert.equal(card(w,'Conservación').querySelector('a').href,'https://example.com/conservacion/');assert.equal(card(w,'Conservación').closest('section').querySelector('h2').textContent,'Contenidos y tienda');
 assert.equal(w.document.querySelector('.nav-count').textContent,'14');card(w,'Conservación').querySelector('.favorite').click();
 set(w,'search','intervenciones');w.document.getElementById('search').dispatchEvent(new w.Event('input'));assert.equal(w.document.querySelectorAll('.card').length,1);
 const config=JSON.parse(w.localStorage.getItem(key));const favorites=JSON.parse(w.localStorage.getItem('prodigo-hub-favorites-v1'));dom.window.close();
 dom=open({[key]:config,'prodigo-hub-favorites-v1':favorites});w=dom.window;
 assert.ok(card(w,'Patrimonio general'));assert.equal(card(w,'Conservación').querySelector('.favorite').getAttribute('aria-pressed'),'true');assert.equal(w.document.querySelector('.nav-count').textContent,'14');dom.window.close();
});
test('future apps can be pending without a URL and removed only when changes are saved',()=>{
 const dom=open();const w=dom.window;edit(w);const id=add(w,'Objetos digitales');submit(w);
 assert.ok(card(w,'Objetos digitales').querySelector('.pending-status'));assert.equal(card(w,'Objetos digitales').querySelector('a'),null);
 card(w,'Objetos digitales').querySelector('.favorite').click();edit(w);w.document.querySelector(`[data-app="${id}"] .remove-app`).click();w.document.getElementById('close-config').click();assert.ok(card(w,'Objetos digitales'));
 edit(w);w.document.querySelector(`[data-app="${id}"] .remove-app`).click();submit(w);assert.equal(card(w,'Objetos digitales'),undefined);assert.equal(w.document.querySelector('.nav-count').textContent,'13');assert.deepEqual(JSON.parse(w.localStorage.getItem('prodigo-hub-favorites-v1')),[]);dom.window.close();
});
test('canceling an addition discards it and restoring initial cards preserves custom apps',()=>{
 const dom=open();const w=dom.window;edit(w);add(w,'Sin guardar');w.document.getElementById('close-config').click();assert.equal(w.document.querySelectorAll('.card').length,13);
 edit(w);assert.equal(w.document.querySelectorAll('.config-app').length,13);add(w,'Agenda');submit(w);edit(w);w.document.getElementById('restore').click();submit(w);assert.ok(card(w,'Agenda'));assert.equal(w.document.querySelectorAll('.card').length,14);dom.window.close();
});
test('stored custom apps reject duplicate or unsafe IDs and cannot inject markup or executable links',()=>{
 const custom={id:'custom-test',title:'<img src=x onerror=alert(1)>',status:'active',url:'javascript:alert(1)',group:'invalid',icon:'<svg onload=alert(1)>'};
 const dom=open({[key]:{customApps:[custom,custom,{...custom,id:'inventario'},{...custom,id:'custom-<script>'}]}});const w=dom.window;
 assert.equal(w.document.querySelectorAll('.card').length,14);const c=card(w,custom.title);assert.equal(c.querySelector('img'),null);assert.equal(c.querySelector('a'),null);assert.equal(c.querySelector('.open-app').textContent,'Configurar acceso');dom.window.close();
});

test('research wiki and experimental board have distinct routes',()=>{const dom=open(),w=dom.window;assert.equal(card(w,'Biblioteca de investigaciones').querySelector('a').href,'https://frankhode.github.io/prodigo-dashboard/wiki/');assert.equal(card(w,'Pizarras de investigación').querySelector('a').href,'https://frankhode.github.io/prodigo-dashboard/lab/relations/?view=board');dom.window.close()});

test('Exposiciones opens the exhibition module',()=>{const dom=open(),w=dom.window;assert.equal(card(w,'Exposiciones').querySelector('a').href,'https://frankhode.github.io/prodigo-dashboard/exposiciones/');assert.equal(card(w,'Exposiciones').closest('section').querySelector('h2').textContent,'Contenidos y tienda');dom.window.close()});


test('Cubo de visualización opens its module from content',()=>{const dom=open(),w=dom.window;assert.equal(card(w,'Cubo de visualización').querySelector('a').href,'https://frankhode.github.io/prodigo-dashboard/cubo/');assert.equal(card(w,'Cubo de visualización').closest('section').querySelector('h2').textContent,'Contenidos y tienda');dom.window.close()});


test('Underwood opens its independent experimental deck viewer from content',()=>{const dom=open(),w=dom.window;assert.equal(card(w,'Underwood · Paneles').querySelector('a').href,'https://frankhode.github.io/prodigo-dashboard/underwood/');assert.equal(card(w,'Underwood · Paneles').closest('section').querySelector('h2').textContent,'Contenidos y tienda');dom.window.close()});

test('Gestor Underwood opens the authenticated curatorial interface',()=>{const dom=open(),w=dom.window;assert.equal(card(w,'Gestor Underwood').querySelector('a').href,'https://frankhode.github.io/prodigo-dashboard/underwood/?gestor=1');assert.equal(card(w,'Gestor Underwood').closest('section').querySelector('h2').textContent,'Contenidos y tienda');dom.window.close()});
