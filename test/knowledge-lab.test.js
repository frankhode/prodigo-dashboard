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
