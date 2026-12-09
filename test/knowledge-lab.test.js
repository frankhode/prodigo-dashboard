import {readFileSync} from 'node:fs';
import {Script,createContext} from 'node:vm';
import test from 'node:test';
import assert from 'node:assert/strict';
const html=readFileSync(new URL('../lab/relations/index.html',import.meta.url),'utf8');
const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
test('laboratorio: JavaScript sintácticamente válido',()=>assert.doesNotThrow(()=>new Script(script)));
test('laboratorio: demo, validación, navegación bidireccional y profundidad',()=>{
  const declarations=script.slice(0,script.indexOf('let data;'));
  const graph=script.slice(script.indexOf('function neighborhood()'),script.indexOf('function svg('));
  const context=createContext({document:{getElementById:()=>({value:'2'})}});
  new Script(declarations+'\n'+graph+'\nlet data=demo(),focus="P900001";const node=id=>data.nodes.find(n=>n.id===id);globalThis.result={demo:valid(data),neighbors:[...neighborhood()],validate:valid};').runInContext(context);
  const {demo,neighbors,validate}=context.result;
  assert.equal(demo.nodes.length,7);
  assert.ok(neighbors.some(([id,d])=>id==='TX000001'&&d===1));
  assert.ok(neighbors.some(([id,d])=>id==='TX000002'&&d===2));
  assert.throws(()=>validate({...demo,edges:[...demo.edges,{from:'P900001',to:'TX000001',type:'Cita'}]}),/duplicada/);
  assert.throws(()=>validate({...demo,edges:[...demo.edges,{from:'P900001',to:'P999999',type:'Cita'}]}),/inválida/);
});
test('laboratorio: almacenamiento aislado y sin conexiones remotas',()=>{
 assert.match(script,/prodigo-knowledge-graph-experimental-v1/);
 assert.doesNotMatch(script,/\bfetch\s*\(|XMLHttpRequest|createClient\s*\(/);
});


test('laboratorio: buscador en el grafo enlaza sin cambiar el centro y evita duplicados',async()=>{
 const {JSDOM}=await import('jsdom');
 const dom=new JSDOM(html,{url:'https://lab.example/',runScripts:'dangerously'});
 try{
  const d=dom.window.document, get=id=>d.getElementById(id);
  const q=get('graphQuery');
  q.value='estudio de soportes';q.dispatchEvent(new dom.window.Event('input'));
  assert.equal(get('graphResults').hidden,false);
  const add=get('graphResults').querySelector('.addlink');
  assert.ok(add);assert.equal(add.disabled,false);add.click();
  assert.match(get('graphContext').textContent,/TX000001/);
  const stored=JSON.parse(dom.window.localStorage.getItem('prodigo-knowledge-graph-experimental-v1'));
  assert.equal(stored.edges.filter(e=>e.from==='TX000001'&&e.to==='TX000003').length,1);
  assert.equal(get('graphResults').querySelector('.addlink').disabled,true);
  assert.equal(get('graphResults').hidden,false);
  get('graphResults').querySelector('.resultname').click();
  assert.match(get('graphContext').textContent,/TX000003/);
  assert.equal(get('graphResults').hidden,true);
  q.value='TX000001';q.dispatchEvent(new dom.window.Event('input'));
  assert.equal(get('graphResults').querySelector('.addlink').disabled,true);
  get('graphKind').value='object';get('graphKind').dispatchEvent(new dom.window.Event('change'));
  assert.equal(get('graphResults').querySelectorAll('.addlink').length,0);
 }finally{dom.window.close()}
});


test('laboratorio: mesas independientes, incorporación sin relación y conexión libre',async()=>{
 const {JSDOM}=await import('jsdom');
 const dom=new JSDOM(html,{url:'https://lab.example/',runScripts:'dangerously',beforeParse(w){w.HTMLDialogElement.prototype.showModal=function(){this.open=true};w.HTMLDialogElement.prototype.close=function(){this.open=false}}});
 try{
 const d=dom.window.document,get=id=>d.getElementById(id), stored=()=>JSON.parse(dom.window.localStorage.getItem('prodigo-knowledge-graph-experimental-v1'));
 get('spaceNew').click();get('fields').querySelector('input').value='Mesa Bixio';get('form').dispatchEvent(new dom.window.Event('submit',{cancelable:true}));
 let a=stored(),id=a.activeSpace;assert.ok(id);assert.equal(a.spaces[0].name,'Mesa Bixio');
 const count=a.edges.length;
 get('graphQuery').value='P900003';get('graphQuery').dispatchEvent(new dom.window.Event('input'));
 get('graphResults').querySelector('.spaceadd').click();a=stored();assert.equal(a.edges.length,count);assert.ok(a.spaces[0].members.includes('P900003'));
 get('spaceLink').click();
 const target=get('graph').querySelector('[data-node-id="P900003"]');
 target.dispatchEvent(new dom.window.KeyboardEvent('keydown',{key:'Enter'}));
 a=stored();assert.equal(a.edges.length,count+1);assert.ok(a.edges.some(e=>e.from==='TX000001'&&e.to==='P900003'));
 get('spaceSelect').value='';get('spaceSelect').dispatchEvent(new dom.window.Event('change'));assert.equal(stored().activeSpace,'');
 get('spaceSelect').value=id;get('spaceSelect').dispatchEvent(new dom.window.Event('change'));assert.equal(stored().spaces[0].members.length,2);
 get('graph').querySelector('[data-node-id="P900003"]').dispatchEvent(new dom.window.KeyboardEvent('keydown',{key:'Enter'}));
 get('spaceRemove').click();a=stored();assert.equal(a.spaces[0].members.length,1);assert.equal(a.edges.length,count+1);assert.ok(a.nodes.some(n=>n.id==='P900003'));
 }finally{dom.window.close()}
});


test('laboratorio: fechas históricas y cronologías independientes de la ficha',async()=>{
 const {JSDOM}=await import('jsdom');
 const dom=new JSDOM(html,{url:'https://lab.example/',runScripts:'dangerously',beforeParse(w){w.HTMLDialogElement.prototype.showModal=function(){this.open=true};w.HTMLDialogElement.prototype.close=function(){this.open=false}}});
 try{
 const d=dom.window.document,get=id=>d.getElementById(id), stored=()=>JSON.parse(dom.window.localStorage.getItem('prodigo-knowledge-graph-experimental-v1'));
 const submit=()=>get('form').dispatchEvent(new dom.window.Event('submit',{cancelable:true}));
 get('spaceNew').click();get('fields').querySelector('input').value='Cronología de prueba';submit();
 get('timelineNew').click();get('fields').querySelector('input').value='1880–1920';submit();
 let a=stored();assert.equal(a.spaces[0].axes.length,1);assert.equal(a.spaces[0].members.length,1);
 get('graphQuery').value='P900001';get('graphQuery').dispatchEvent(new dom.window.Event('input'));
 [...get('graphResults').querySelectorAll('button')].find(b=>b.textContent==='A línea').click();
 const f=get('fields').querySelector('input');assert.equal(f.value,'ca. 1890');f.value='1891–1893';submit();
 a=stored();assert.equal(a.spaces[0].placements.P900001.date,'1891–1893');
 assert.equal(a.nodes.find(n=>n.id==='P900001').historicalDate,'ca. 1890');
 assert.ok(get('graph').querySelector('.timeline-axis'));
 get('thumbToggle').click();assert.equal(get('thumbToggle').getAttribute('aria-pressed'),'false');
 get('spaceRemove').click();a=stored();assert.equal(a.spaces[0].placements.P900001,undefined);assert.ok(a.nodes.some(n=>n.id==='P900001'));
 }finally{dom.window.close()}
});
